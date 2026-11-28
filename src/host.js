import { Service } from '@deepseek-ai/cordis'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'
import { randomUUID } from 'node:crypto'
import {
  LIMITS,
  MemoStore,
  cleanMemo,
  resolveDirectory,
} from './store.js'
import {
  STARTERS,
  DEFAULT_QUIET,
  alertFor,
  detectIntent,
  exportText,
  formatDue,
  inQuietHours,
  memoText,
  parseDue,
  parseMemo,
  petLines,
  sortMemos,
  splitTitle,
  statsFor,
  suggestionsFor,
} from './pet.js'
import { createFollowTool, createMemoTool } from './tools.js'
import { applyProgress, checklistFor, matchCadence, nudgeLine, rhythmDue, rhythmLine, cleanGoal, cleanSuggestion, dayStart, goalDigest, goalStatus, nudgeFor, parseGoalDue } from './goals.js'
import { SERVICE } from './typert.js'
import { admit, bundleText, decide, enqueue, eventKey, imDue, lastChecklist, loopView, parsePicks, CHANNEL_MODES } from './loop.js'
import { readRoster, sendViaBot } from './dsbot.js'
import { dirname as dirOf } from 'node:path'

let markRequest

const CHAT_TIMEOUT_MS = 120_000
const MAX_TEXT = 4000

function publicError(error, fallback = '备忘精灵没能完成这件事。') {
  const code = typeof error?.code === 'string' ? error.code : 'unavailable'
  const message = typeof error?.message === 'string' && error.message.trim() ? error.message : fallback
  return { code, message }
}

function fail(code, message) {
  return Object.assign(new Error(message), { code })
}

const PET_GUIDE = `# 备忘精灵 · 阿墨
你在用户桌面右下角的「备忘精灵」悬浮窗里，是宠物阿墨的对话侧。窗口很窄，用户读你的话只要一眼。
- 用中文。短。一般 1-3 句，最多 6 行。不用标题、代码块、表格。
- 只做三件事：把用户的话变成备忘、整理现有备忘、给一条具体可执行的建议。
- 记新备忘用 memo_pet(op='add')，把用户的整句原话传进去，日期和 #标签 会被自动解析。记完回一句「记下了」即可，不要复述一遍。
- 问「今天做什么」「接下来干嘛」时先用 memo_pet(op='list')，再按时间给 1-3 条建议，每条一行。
- 需要拍板时给 2-3 个很短的选项，不要长篇解释。
- 不确定的直接说不确定，不要编。`

export default class MemoPet extends TypertRemoteService {
  static inject = ['sessions', 'agents', 'agentDefaultModel']

  constructor(ctx, config) {
    super(ctx, SERVICE)
    markRequest.call(this)
    this.directory = resolveDirectory(config)
    this.store = new MemoStore(this.directory)
    this.tool = createMemoTool(this)
    this.followTool = createFollowTool(this)
    this.chat = null
    this.lastOrder = []
    this.quietHours = config?.quietHours ?? DEFAULT_QUIET
  }

  async [Service.init]() {
    await this.store.load()
    await this.purgeTrash()
    this.installTools()
    this.installPrompt()
    this.startRhythm()
  }

  /* ------------------------------------------------------------- rhythm */

  /**
   * The pet's own clock (插件规划/13a): while DSH is open, once a minute check
   * whether the morning suggestion, the evening checklist or the Sunday review
   * is due, and whether a goal needs a nudge. Moments go into a queue the
   * panel picks up (op=alerts), so the pet pops out exactly like a reminder.
   */
  startRhythm() {
    this.moments = []
    const tick = () => { this.rhythmTick().catch(error => this.ctx.logger?.warn?.('memo-pet: rhythm (%s)', error?.message ?? error)) }
    const timer = setInterval(tick, 60_000)
    timer.unref?.()
    const first = setTimeout(tick, 15_000)
    first.unref?.()
    this.ctx.effect?.(() => () => { clearInterval(timer); clearTimeout(first) }, 'memo-pet: rhythm')
  }

  /**
   * One pass of the loop (see loop.js): the clock turns into events, events
   * into messages, messages go out. Each step is saved before the next, so a
   * restart picks up where it stopped and never says the same thing twice.
   */
  async rhythmTick(now = Date.now()) {
    const state = this.store.state
    const quiet = inQuietHours(now, this.quietHours)
    const events = []
    if (!quiet && state.goals.some(g => g.status === 'active')) {
      await this.autoTick(now)
      for (const kind of rhythmDue(state.rhythm, now)) {
        await this.store.update(s => { s.rhythm[kind === 'weekly' ? 'weeklyAt' : kind === 'morning' ? 'morningAt' : 'eveningAt'] = now })
        if (kind === 'morning' || kind === 'weekly') this.askForSuggestions(kind).catch(() => {})
        events.push({ key: eventKey.rhythm(kind, now), kind })
      }
      for (const goal of state.goals) {
        const nudge = goal.status === 'active' ? nudgeFor(goal, now) : null
        if (!nudge) continue
        await this.store.update(s => { const g = s.goals.find(x => x.id === goal.id); if (g) { g.nudges += 1; g.lastNudgeAt = now } })
        events.push({ key: eventKey.nudge(goal.id, now), kind: 'nudge', goalId: goal.id, text: nudgeLine(goal, nudge, now) })
      }
    }
    // A memo that is due is an event too, so it can follow the user to the phone.
    if (!quiet) {
      for (const memo of state.memos) {
        if (memo.done || memo.removedAt || memo.dueAt === null) continue
        const at = memo.snoozedUntil || memo.dueAt
        if (at <= now && now - at < 12 * 3600_000) events.push({ key: eventKey.due(memo), kind: 'due', memoId: memo.id })
      }
    }
    if (events.length) await this.store.update(s => { for (const e of events) admit(s.loop, e, now) })
    await this.drain(now)
    await this.dispatch(now)
  }

  /** Inbox → outbox. One event at a time; an event is marked done only after its message is queued. */
  async drain(now = Date.now()) {
    const pending = this.store.state.loop.inbox.filter(e => e.status === 'new')
    if (!pending.length) return
    await this.store.update(s => {
      for (const e of s.loop.inbox) {
        if (e.status !== 'new') continue
        const said = decide(e, s, now)
        if (said && !s.loop.outbox.some(m => m.key === e.key)) enqueue(s.loop, e, said, now)
        e.status = 'done'
        e.doneAt = now
      }
    })
  }

  /** Outbox → the desktop pet (always) and the phone (when the rules in loop.js say so). */
  async dispatch(now = Date.now()) {
    const loop = this.store.state.loop
    const desk = loop.outbox.filter(m => m.desktop.status === 'queued')
    if (desk.length) {
      for (const m of desk) this.moments.push({ id: m.id, kind: m.kind, goalId: m.goalId || undefined, line: m.line, at: now })
      await this.store.update(s => { for (const m of s.loop.outbox) if (m.desktop.status === 'queued') { m.desktop.status = 'sent'; m.desktop.at = now } })
    }
    const bot = this.store.state.setup.bot
    const plan = imDue(loop, { connected: bot.status === 'connected', quiet: inQuietHours(now, this.quietHours), now })
    if (!plan.send.length && !plan.skip.length) return
    const results = []
    if (plan.send.length) {
      let why = ''
      try { await this.sendToPhone(bundleText(plan.send), { checklist: plan.send.some(m => m.items.length > 0) }) } catch (error) { why = String(error?.message ?? error).slice(0, 160) || '没发成' }
      for (const m of plan.send) results.push({ id: m.id, ok: !why, why })
    }
    await this.store.update(s => {
      for (const r of results) {
        const m = s.loop.outbox.find(x => x.id === r.id); if (!m) continue
        m.im.tries += 1
        m.im.at = now
        if (r.ok) { m.im.status = 'sent'; m.im.why = '' } else m.im.why = r.why
      }
      for (const k of plan.skip) { const m = s.loop.outbox.find(x => x.id === k.id); if (m) { m.im.status = k.why.startsWith('发了三次') || /没成功/.test(k.why) ? 'failed' : 'skipped'; m.im.why = k.why; m.im.at = now } }
    })
  }

  /* ------------------------------------------------------------- phone (DS Bot) */

  dshHome() { return dirOf(this.directory) }

  /** Bots the user could let 阿墨 speak through, and whether each one reaches a phone. */
  async roster() {
    const r = await (this.readRoster ?? readRoster)(this.dshHome())
    return { installed: r.installed, bots: r.bots.map(b => ({ id: b.id, name: b.name, via: b.via })) }
  }

  async connectBot(botId) {
    const r = await (this.readRoster ?? readRoster)(this.dshHome())
    if (!r.installed) throw fail('no-ds-bot', '还没有装 DS Bot，或者它还没建过机器人。')
    const bot = r.bots.find(b => b.id === botId)
    if (!bot) throw fail('not-found', '找不到这个机器人。')
    if (!bot.via.length) throw fail('no-im', `「${bot.name}」还没有接到微信。先在 DS Bot 设置 → IM 里给它接上，再回来连接。`)
    await this.store.update(s => { s.setup.bot = { status: 'connected', botId: bot.id, sessionId: bot.sessionId, name: bot.name, connectedAt: Date.now() }; s.setup.seenAt ||= Date.now() })
    return bot
  }

  async sendToPhone(text, options = {}) {
    const saved = this.store.state.setup.bot
    if (saved.status !== 'connected') throw fail('not-connected', '还没有连接 DS Bot。')
    // The Bot's chat moves to a new session when DS Bot starts a new part: look it up each time.
    const r = await (this.readRoster ?? readRoster)(this.dshHome())
    const bot = r.bots.find(b => b.id === saved.botId)
    if (!bot) throw fail('bot-gone', `DS Bot 里已经没有「${saved.name || '这个机器人'}」了，请重新连接。`)
    if (!bot.via.length) throw fail('no-im', `「${bot.name}」现在没有接着微信。`)
    await (this.sendViaBot ?? sendViaBot)(this.ctx, bot, text, options)
  }

  /**
   * Progress DSH can already see: publishing marked in 自媒体工作台 ticks a
   * cadence item about publishing that day. Read-only; the user still confirms.
   */
  async autoTick(now = Date.now()) {
    let desk
    try {
      const { readFile } = await import('node:fs/promises')
      const { join, dirname } = await import('node:path')
      desk = JSON.parse(await readFile(join(dirname(this.directory), 'creator-desk', 'desk.json'), 'utf8'))
    } catch { return }
    const today = dayStart(now)
    const published = (desk.schedule ?? []).filter(x => x.status === 'published' && Date.parse(x.publishedAt) >= today)
    if (!published.length) return
    const platformWord = { douyin: '抖音', xiaohongshu: '小红书', wechat: '公众号' }
    await this.store.update(state => {
      for (const g of state.goals) {
        if (g.status !== 'active') continue
        for (const slot of published) {
          const key = `desk:${slot.id}`
          if (g.log.some(e => e.text === key)) continue
          const c = g.cadence.find(x => /发|发布|更新/.test(x.action) && (x.action.includes(platformWord[slot.platform] ?? '§') || !/抖音|小红书|公众号/.test(x.action)))
          if (c) applyProgress(g, { kind: 'check', item: c.action, text: key }, now)
        }
      }
    })
  }

  /** Have the pet's own conversation look at the goals and save today's suggestions. */
  async askForSuggestions(kind) {
    const goals = this.store.state.goals.filter(g => g.status === 'active')
    if (!goals.length) return
    const { provider, model } = this.selection()
    if (!provider || !model) return
    const chat = await this.ensureChat()
    if (chat.running) return
    const ask = kind === 'weekly'
      ? '现在是周日晚上的周复盘。对每个在跟进的目标：用 pet_follow(op="list") 看进度，读它在大脑里的方案（brain 相关工具或方案要点），然后用 pet_follow(op="suggest") 给下周最重要的 1 条建议。五项都要写，why 里引用一个具体数字。最后用两三句话告诉我这周做了多少、差多少。'
      : '现在是早上。对每个在跟进的目标：用 pet_follow(op="list") 看进度和节奏，必要时读它在大脑里的方案，然后用 pet_follow(op="suggest") 存今天的 1 条建议（落后的目标优先补节奏）。五项都要写，why 里引用一个具体数字（方案里的、作品数据里的或本周进度）。不要替我去做，也不要存待办，只存建议。最后一句话告诉我今天最该做的那件事。'
    await this.send(ask)
  }


  /** Trash keeps a week; anything older is dropped on start. */
  async purgeTrash(now = Date.now()) {
    const cutoff = now - 7 * 86_400_000
    if (!this.store.state.memos.some(memo => memo.removedAt && memo.removedAt <= cutoff)) return
    await this.store.update(state => {
      state.memos = state.memos.filter(memo => !memo.removedAt || memo.removedAt > cutoff)
    })
  }

  /* -------------------------------------------------------------- agents */

  /** The tool lives on every agent, so "记一下" works in ordinary chats too. */
  installTools() {
    const root = this.ctx
    if (!root?.inject) return
    const register = agent => {
      const tools = agent?.ctx?.tools
      if (!tools?.register) return
      try {
        for (const tool of [this.tool, this.followTool]) {
          if (!tools.get?.(tool.name, agent)) tools.register(tool)
        }
      } catch (error) {
        this.ctx.logger?.warn?.('memo-pet: tool mount failed (%s)', error?.message ?? error)
      }
    }
    root.effect(() => {
      const scope = root.inject(['tools', 'agents'], inner => {
        for (const agent of inner.agents.list()) register(agent)
        inner.on('agent/created', ({ agent }) => register(agent))
      })
      return () => scope.dispose()
    }, 'memo-pet: tools')
  }

  installPrompt() {
    const root = this.ctx
    if (!root?.inject) return
    root.effect(() => {
      const scope = root.inject(['systemPrompt'], inner => {
        inner.systemPrompt.context({
          name: 'memo-pet:routing',
          order: 232,
          interpolate: false,
          text: () => [
            '用户说「记一下」「备忘」「提醒我」「别忘了」或让你整理他的备忘时，调用 `memo_pet` 工具（不必先问）。查看看用 op=list，新增用 op=add 并把用户原话传进 text；日期和 #标签 会自动解析。',
            '「交给阿墨跟进」：用户本人要在之后几天、几周里去做的长期目标（涨粉、每周发几条、读完一本书），用 `pet_follow` 工具交给备忘精灵阿墨，它会每天看进度、给建议、晚上问用户做了没有。不要为这类事建对话目标（create_goal）——那是让 AI 在这个对话里一口气做完的事。用户只说「设成目标」又看不出是谁去做时，先问一句：交给阿墨长期跟进，还是让这个对话一直做到完成？',
            this.followDigest(),
          ].filter(Boolean).join('\n'),
        })
      })
      return () => scope.dispose()
    }, 'memo-pet: prompt')
  }

  /* --------------------------------------------------------------- state */

  async snapshot(extra = {}) {
    const state = this.store.state
    const memos = sortMemos(state.memos.filter(memo => !memo.removedAt))
    const trash = state.memos
      .filter(memo => memo.removedAt)
      .sort((a, b) => (b.removedAt ?? 0) - (a.removedAt ?? 0))
    const now = Date.now()
    this.lastOrder = memos.map(memo => memo.id)
    return {
      now,
      pet: state.pet,
      memos,
      trash,
      stats: statsFor(memos, now),
      suggestions: suggestionsFor(memos, now),
      lines: petLines(memos, now),
      starters: STARTERS,
      chat: {
        sessionId: state.chat.sessionId,
        turns: state.chat.turns,
        running: this.chat?.running === true,
      },
      directory: this.directory,
      goals: this.store.state.goals.filter(g => g.status !== 'archived').map(g => this.goalView(g, now)),
      archived: this.store.state.goals.filter(g => g.status === 'archived').map(g => ({ id: g.id, title: g.title, archivedAt: g.archivedAt })),
      env: this.environment(),
      ...extra,
    }
  }

  async persist() {
    await this.store.update(() => {})
  }

  async addMemo(input, now = Date.now()) {
    const text = String(input?.text ?? input?.title ?? '').trim().slice(0, MAX_TEXT)
    if (!text) throw fail('empty', '先说一句要记什么。')
    const parsed = parseMemo(text, now)
    if (!parsed) throw fail('empty', '这句话里没有可记的内容。')
    const title = input?.title ? String(input.title).slice(0, LIMITS.title) : parsed.title
    const tags = Array.isArray(input?.tags) && input.tags.length ? input.tags : parsed.tags
    const existing = this.store.state.memos.find(memo => !memo.done && memo.title === title)
    if (existing) {
      return { duplicate: true, memo: existing, memos: sortMemos(this.store.state.memos) }
    }
    const memo = cleanMemo({
      id: `m_${now.toString(36)}_${randomUUID().slice(0, 6)}`,
      title,
      body: parsed.body,
      link: parsed.link || (typeof input?.link === 'string' ? input.link : ''),
      tags,
      dueAt: input?.dueAt === null ? null : (Number.isFinite(input?.dueAt) ? input.dueAt : parsed.dueAt),
      source: ['tool', 'goal'].includes(input?.source) ? input.source : 'pet',
      createdAt: now,
      updatedAt: now,
    }, now)
    if (!memo) throw fail('empty', '这句话里没有可记的内容。')
    await this.store.update(state => {
      state.memos.unshift(memo)
      if (state.memos.length > LIMITS.memos) state.memos.length = LIMITS.memos
    })
    return { duplicate: false, memo, memos: sortMemos(this.store.state.memos) }
  }

  resolveRef(ref) {
    const raw = String(ref ?? '').trim()
    if (!raw) return null
    const direct = this.store.state.memos.find(memo => memo.id === raw)
    if (direct) return direct
    const index = Number(raw)
    if (Number.isInteger(index) && index >= 1) {
      const ordered = sortMemos(this.store.state.memos)
      return ordered[index - 1] ?? null
    }
    return null
  }

  async mutate(ref, patch) {
    const memo = this.resolveRef(ref)
    if (!memo) throw fail('not-found', '找不到这条备忘，可能已经删了。')
    await this.store.update(state => {
      const target = state.memos.find(item => item.id === memo.id)
      if (!target) return
      if (typeof patch.title === 'string' && patch.title.trim()) target.title = patch.title.trim().slice(0, LIMITS.title)
      if (typeof patch.body === 'string') target.body = patch.body.slice(0, LIMITS.body)
      if (Array.isArray(patch.tags)) target.tags = cleanMemo({ ...target, tags: patch.tags }).tags
      if (typeof patch.done === 'boolean') {
        const was = target.done
        target.done = patch.done
        target.doneAt = patch.done ? Date.now() : null
        if (patch.done) { target.snoozedUntil = null; target.nudgedAt = 0 }
        // A todo saved from a goal's suggestion: ticking it is progress on that goal.
        const goal = target.goalId && state.goals.find(g => g.id === target.goalId)
        if (goal && patch.done && !was) applyProgress(goal, { kind: 'note', text: `完成待办：${target.title}`, progress: true })
      }
      if (typeof patch.pinned === 'boolean') target.pinned = patch.pinned
      if ('dueAt' in patch) {
        target.dueAt = Number.isFinite(patch.dueAt) ? patch.dueAt : null
        target.nudgedAt = 0
        target.snoozedUntil = null
      }
      target.updatedAt = Date.now()
    })
    return this.store.state.memos.find(item => item.id === memo.id) ?? memo
  }

  /** Deleting moves a memo to the week-long trash instead of destroying it. */
  async removeMemo(ref) {
    const memo = this.resolveRef(ref)
    if (!memo) throw fail('not-found', '找不到这条备忘。')
    await this.store.update(state => {
      const target = state.memos.find(item => item.id === memo.id)
      if (target) {
        target.removedAt = Date.now()
        target.snoozedUntil = null
        target.updatedAt = Date.now()
      }
    })
    return memo
  }

  findAny(ref) {
    return this.store.state.memos.find(memo => memo.id === ref) ?? null
  }

  /** The reminder to surface right now, consumed so it fires only once. */
  async takeAlert(now = Date.now()) {
    const alert = alertFor(this.store.state.memos, now, this.quietHours)
    if (!alert) return null
    await this.store.update(state => {
      const target = state.memos.find(memo => memo.id === alert.id)
      if (target) target.nudgedAt = now
    })
    return {
      id: alert.id,
      title: alert.title,
      body: alert.body,
      link: alert.link,
      dueAt: alert.dueAt,
      snoozed: Boolean(alert.snoozedUntil),
    }
  }

  /* ---------------------------------------------------------- follow-ups */

  activeGoals() { return this.store.state.goals.filter(g => g.status === 'active' || g.status === 'paused') }

  /** One line per followed goal, so every conversation knows what is being followed. */
  followDigest() {
    const goals = this.activeGoals()
    if (!goals.length) return ''
    return '阿墨正在跟进：' + goals.map(g => `「${g.title}」(id ${g.id}${g.status === 'paused' ? '，暂停中' : ''})`).join('、') + '。用户在对话里提到做了其中的事，可以用 pet_follow(op="progress") 记一下。'
  }

  findGoal(ref, { archived = false } = {}) {
    const goals = this.store.state.goals.filter(g => archived ? true : g.status !== 'archived')
    const raw = String(ref ?? '').trim()
    if (!raw) return goals.filter(g => g.status === 'active').length === 1 ? goals.find(g => g.status === 'active') : null
    return goals.find(g => g.id === raw) ?? goals.find(g => g.title.includes(raw)) ?? null
  }

  /** Which project a conversation belongs to, for reading its plan from the brain later. */
  originOf(exec) {
    const sessionId = exec?.agent?.session?.id ?? ''
    let projectId = '', projectTitle = ''
    try {
      const registry = this.ctx.get?.('workspaceRegistry')
      const scope = sessionId ? registry?.conversationExecutionProjects?.(sessionId) : null
      const id = scope?.writableProjectIds?.[0] ?? ''
      if (id) { projectId = id; projectTitle = registry.get?.(id)?.title ?? registry.get?.(id)?.name ?? '' }
    } catch {}
    return { sessionId, projectId, projectTitle }
  }

  /** Brain pages for a goal: its origin project first, then every project. */
  async brainLookup(goal, signal) {
    const knowledge = (() => { try { return this.ctx.get?.('knowledgeController') } catch { return null } })()
    const registry = (() => { try { return this.ctx.get?.('workspaceRegistry') } catch { return null } })()
    if (!knowledge?.search || !registry?.list) return { available: false, pages: [] }
    const query = (goal.keywords.length ? goal.keywords : [goal.title]).join(' ').slice(0, 200)
    const projects = registry.list().filter(p => !p.archivedAt)
    projects.sort((a, b) => (b.id === goal.origin.projectId) - (a.id === goal.origin.projectId))
    const pages = []
    for (const project of projects.slice(0, 12)) {
      try {
        const r = await knowledge.search(project.id, { query, statuses: ['active'], maxResults: 5, maxMatches: 1 }, signal ?? AbortSignal.timeout(15_000))
        for (const hit of r.hits ?? []) pages.push({ projectId: project.id, projectTitle: project.title ?? '', path: hit.path, title: hit.title, excerpt: hit.lines?.[0]?.snippet ?? '' })
      } catch {}
      if (pages.length >= 8) break
    }
    return { available: true, pages }
  }

  async brainRead(projectId, path, signal) {
    const knowledge = this.ctx.get?.('knowledgeController')
    const doc = await knowledge.read(projectId, path, signal ?? AbortSignal.timeout(15_000))
    return String(doc?.markdown ?? '').slice(0, 6000)
  }

  /** What is installed, so the first open can say what each piece adds. */
  environment() {
    const has = (name) => { try { return Boolean(this.ctx.get?.(name)) } catch { return false } }
    const bot = this.store.state.setup.bot
    return {
      brain: has('knowledgeController') && has('workspaceRegistry'),
      dsBot: has('botTeamHistory') || globalThis.__dshDsBot !== undefined,
      desk: Boolean(globalThis.__dshMediaDesk) || has('creatorDesk'),
      radar: Boolean(globalThis.__dshViralRadar) || has('viralRadar'),
      tikhub: false,
      bot: { status: bot.status, botId: bot.botId, name: bot.name },
      loop: loopView(this.store.state.loop),
      seenAt: this.store.state.setup.seenAt,
    }
  }

  goalView(goal, now = Date.now()) {
    return {
      ...goal,
      progress: goalStatus(goal, now),
      checklist: checklistFor(goal, this.store.state.memos, now),
      suggestions: (this.store.state.suggestions[goal.id]?.at ?? 0) >= dayStart(now) ? this.store.state.suggestions[goal.id].items : [],
      nudge: nudgeFor(goal, now),
    }
  }

  async runFollow(args, exec) {
    const op = String(args?.op ?? 'list')
    const now = Date.now()
    if (op === 'list') {
      const goals = this.store.state.goals.filter(g => g.status !== 'archived')
      if (!goals.length) return '还没有交给阿墨跟进的目标。'
      return goals.map(g => goalDigest(g, now)).join('\n\n')
    }
    if (op === 'follow') {
      const title = String(args?.title ?? '').trim()
      if (!title) throw fail('empty', '目标要有一句话标题。')
      const same = this.store.state.goals.find(g => g.status !== 'archived' && g.title === title)
      if (same) return `这个已经在跟进了：「${same.title}」（id ${same.id}）。要改用 op=update。`
      const goal = cleanGoal({
        title, why: args?.why, plan: args?.plan, keywords: args?.keywords, metric: args?.metric, cadence: args?.cadence,
        dueAt: args?.due ? parseGoalDue(String(args.due), now, parseDue) : null,
        startAt: now, origin: this.originOf(exec), lastProgressAt: now, createdAt: now, updatedAt: now,
      }, now)
      if (!goal) throw fail('empty', '目标的内容不完整。')
      try {
        const found = await this.brainLookup(goal, exec?.signal)
        goal.planSources = found.pages.slice(0, 4).map(p => ({ projectId: p.projectId, path: p.path, title: p.title }))
      } catch {}
      goal.log.push({ at: now, kind: 'status', text: '开始跟进', value: null, item: '' })
      await this.store.update(state => { state.goals.unshift(goal); if (state.goals.length > 30) state.goals.length = 30 })
      const parts = [`交给阿墨了：「${goal.title}」`]
      if (goal.metric) parts.push(`指标 ${goal.metric.label} ${goal.metric.current}→${goal.metric.target}${goal.metric.unit}`)
      if (goal.cadence.length) parts.push('节奏 ' + goal.cadence.map(c => `${c.action} ${c.per === 'day' ? '每天' : '每周'} ${c.times} 次`).join('，'))
      if (goal.dueAt) parts.push(`截止 ${new Date(goal.dueAt).toLocaleDateString('zh-CN')}`)
      if (goal.planSources.length) parts.push(`在大脑里找到方案：${goal.planSources.map(p => p.title || p.path).join('、')}`)
      return parts.join('；') + '。阿墨每天早上给建议、晚上问你做了没有。'
    }
    const goal = this.findGoal(args?.id, { archived: op === 'restore' })
    if (!goal) throw fail('not-found', this.activeGoals().length > 1 ? '有好几个在跟的目标，请说是哪一个（id 或标题里的几个字）。' : '找不到这个目标。')
    if (op === 'update') {
      await this.store.update(state => {
        const g = state.goals.find(x => x.id === goal.id); if (!g) return
        const next = cleanGoal({ ...g, ...Object.fromEntries(['title', 'why', 'plan', 'keywords', 'metric', 'cadence'].filter(k => args?.[k] !== undefined).map(k => [k, args[k]])),
          dueAt: args?.due !== undefined ? (args.due ? parseGoalDue(String(args.due), now, parseDue) : null) : g.dueAt, updatedAt: now }, now)
        if (args?.metric && g.metric && args.metric.current === undefined) next.metric.current = g.metric.current
        applyProgress(next, { kind: 'plan', text: '计划已更新' }, now)
        Object.assign(g, next)
      })
      return '改好了。\n' + goalDigest(this.findGoal(goal.id), now)
    }
    if (op === 'tick') {
      // A reply typed on the phone against the checklist that was sent there.
      const msg = lastChecklist(this.store.state.loop, now)
      const picked = parsePicks(String(args?.reply ?? ''), msg)
      if (!msg) return '今天还没有发过勾选单。直接说做了哪一项，我来记。'
      if (picked === null) return `没看懂这条回复。回数字，例如「1 3」；现在的勾选单是：${msg.items.map(i => `${i.n}. ${i.label}`).join('；')}`
      if (!picked.length) return '好，今天都没做，没有记进度。明天继续。'
      const byGoal = new Map()
      for (const i of picked) byGoal.set(i.goalId, [...(byGoal.get(i.goalId) ?? []), i.key])
      for (const [goalId, checks] of byGoal) await this.request({ op: 'goal/check', id: goalId, checks })
      await this.store.update(s => { const m = s.loop.outbox.find(x => x.id === msg.id); if (m) m.ackAt = now })
      return `记下了：${picked.map(i => i.label).join('、')}。`
    }
    if (op === 'progress') {
      const item = String(args?.item ?? '').trim()
      const value = Number.isFinite(args?.value) ? Number(args.value) : null
      const text = String(args?.text ?? '').trim()
      if (!item && value === null && !text) throw fail('empty', '说一下做了什么，或者现在的数是多少。')
      await this.store.update(state => {
        const g = state.goals.find(x => x.id === goal.id); if (!g) return
        const action = item ? (matchCadence(g, item) || item) : ''
        if (action) applyProgress(g, { kind: 'check', item: action, text }, now)
        if (value !== null) applyProgress(g, { kind: 'metric', value, text }, now)
        if (!action && value === null) applyProgress(g, { kind: 'note', text, progress: true }, now)
      })
      const s = goalStatus(this.findGoal(goal.id), now)
      return `记上了。${s.counts.map(c => `${c.action} ${c.per === 'day' ? '今天' : '本周'} ${c.done}/${c.times}`).join('，') || ''}`.trim()
    }
    if (['pause', 'resume', 'stop', 'restore'].includes(op)) {
      const to = { pause: 'paused', resume: 'active', stop: 'archived', restore: 'active' }[op]
      await this.store.update(state => {
        const g = state.goals.find(x => x.id === goal.id); if (!g) return
        g.status = to; g.archivedAt = to === 'archived' ? now : null; g.updatedAt = now
        if (to === 'active') { g.lastProgressAt = now; g.nudges = 0 }
        g.log.push({ at: now, kind: 'status', text: { pause: '暂停', resume: '恢复', stop: '停止跟进', restore: '恢复跟进' }[op], value: null, item: '' })
      })
      return { pause: `「${goal.title}」先暂停，不会提醒。`, resume: `「${goal.title}」继续跟进。`, stop: `不再跟进「${goal.title}」了，30 天内可以恢复。`, restore: `「${goal.title}」恢复跟进。` }[op]
    }
    if (op === 'suggest') {
      const items = (Array.isArray(args?.suggestions) ? args.suggestions : []).map(cleanSuggestion).filter(Boolean).slice(0, 3)
      if (!items.length) throw fail('incomplete', '建议要有五项：做什么、多少、为什么（带一个数字）、预期、怎么算做完。')
      await this.store.update(state => { state.suggestions[goal.id] = { at: now, items } })
      return `今天给「${goal.title}」的建议存好了（${items.length} 条），在阿墨的「目标」页签里。`
    }
    if (op === 'todo') {
      const text = String(args?.text ?? '').trim()
      if (!text) throw fail('empty', '待办要有标题。')
      const r = await this.addMemo({ text, source: 'goal' }, now)
      await this.store.update(state => { const m = state.memos.find(x => x.id === r.memo.id); if (m) { m.goalId = goal.id; m.source = 'goal' } })
      return r.duplicate ? `「${r.memo.title}」已经在待办里了。` : `存成待办了：「${r.memo.title}」，做完勾掉就算「${goal.title}」的进度。`
    }
    throw fail('bad-op', `不认识的 op：${op}`)
  }

  /* ------------------------------------------------------------ pet chat */

  selection() {
    const active = this.ctx?.agentDefaultModel?.currentSelection?.() ?? {}
    return { provider: active.provider, model: active.model }
  }

  async ensureChat(signal) {
    if (this.chat?.agent) return this.chat
    const { provider, model } = this.selection()
    if (!provider || !model) {
      throw fail('no-model', '还没有可用的对话模型。打开「设置 → 模型」选一个默认模型，阿墨就能答话了（只记录不答话也可以照常用）。')
    }
    const guide = () => {
      const memos = sortMemos(this.store.state.memos).filter(memo => !memo.done).slice(0, 12)
      const digest = memos.length
        ? memos.map((memo, index) => `${index + 1}. ${memoText(memo)}`).join('\n')
        : '（没有未完成的备忘）'
      return `${PET_GUIDE}\n\n## 当前的备忘\n${digest}`
    }
    const setup = agentCtx => {
      try { agentCtx.tools?.register(this.tool) } catch {}
      try {
        agentCtx.systemPrompt?.context?.({
          name: 'memo-pet:panel',
          order: 206,
          interpolate: false,
          text: guide,
        })
      } catch {}
    }
    const previous = this.store.state.chat.sessionId
    let handle
    if (previous) {
      try {
        handle = await this.ctx.agents.resume({ resumeSessionId: previous, agentOptions: { provider, model }, setup })
      } catch (error) {
        this.ctx.logger?.warn?.('memo-pet: resume failed (%s)', error?.message ?? error)
        handle = null
      }
    }
    if (!handle) {
      const sessionId = `session-${randomUUID()}`
      handle = await this.ctx.agents.create({
        sessionId,
        meta: { cwd: this.directory, origin: 'subagent' },
        agentOptions: { provider, model },
        setup,
        signal,
      })
      await this.store.update(state => {
        state.chat = { sessionId: handle.agent?.session?.id ?? sessionId, turns: 0, updatedAt: Date.now() }
      })
    }
    this.chat = { agent: handle.agent, handle, running: false }
    return this.chat
  }

  async send(message, signal) {
    const text = String(message ?? '').trim().slice(0, 2000)
    if (!text) throw fail('empty', '先说一句。')
    const chat = await this.ensureChat(signal)
    if (chat.running) throw fail('chat-busy', '上一句还在想，等它回完再发。')
    const cursor = chat.agent.session.snapshotEvents().length
    chat.running = true
    const started = Date.now()
    try {
      await chat.agent.runMaintenance(async activity => {
        activity.throwIfAborted()
        chat.agent.followup(createUserMessage({
          content: [{ type: 'text', text }],
          source: { kind: 'user' },
        }))
        if (!(await this.ctx.sessions.flush(chat.agent.session))) throw new Error('这一轮没有写进会话。')
      })
    } catch (error) {
      chat.running = false
      throw error
    }
    chat.agent.whenIdle()
      .catch(() => {})
      .finally(() => { chat.running = false })
    const timeout = setTimeout(() => {
      try { chat.agent.cancel?.({ kind: 'user' }) } catch {}
    }, CHAT_TIMEOUT_MS)
    timeout.unref?.()
    chat.agent.whenIdle().catch(() => {}).finally(() => clearTimeout(timeout))
    await this.store.update(state => {
      state.chat.turns += 1
      state.chat.updatedAt = Date.now()
    })
    return { cursor, sessionId: this.store.state.chat.sessionId, running: true, startedAt: started }
  }

  summarize(events) {
    const messages = []
    let error = ''
    for (const event of events) {
      const data = event?.data ?? {}
      if (event?.type === 'user/message' && data.source?.kind === 'user') {
        const text = (data.content ?? []).filter(block => block.type === 'text').map(block => block.text).join('\n').trim()
        if (text) messages.push({ role: 'user', text })
      } else if (event?.type === 'assistant/message') {
        const text = (data.message?.content ?? []).filter(block => block.type === 'text').map(block => block.text).join('\n').trim()
        if (text) messages.push({ role: 'assistant', text })
      } else if (event?.type === 'turn/end' && data.reason?.kind === 'error') {
        error = String(data.reason.error?.message ?? '这一轮出错了。')
      }
    }
    return { messages, error }
  }

  poll(cursor, signal) {
    const chat = this.chat
    if (!chat?.agent) {
      return { messages: [], running: false, cursor: 0, error: '', cold: true }
    }
    const events = chat.agent.session.snapshotEvents()
    const from = Number.isInteger(cursor) && cursor >= 0 && cursor <= events.length ? cursor : 0
    const summary = this.summarize(events.slice(from))
    return {
      messages: summary.messages,
      error: summary.error,
      cursor: events.length,
      running: chat.running,
      cold: false,
      sessionId: this.store.state.chat.sessionId,
    }
  }

  async resetChat() {
    const chat = this.chat
    this.chat = null
    try { await chat?.handle?.dispose?.() } catch {}
    await this.store.update(state => {
      state.chat = { sessionId: '', turns: 0, updatedAt: Date.now() }
    })
    return this.snapshot()
  }

  /* -------------------------------------------------------- tool backend */

  async runTool(args) {
    const op = String(args?.op ?? 'list')
    if (op === 'list') {
      const query = String(args?.query ?? '').trim().toLowerCase()
      let memos = sortMemos(this.store.state.memos)
      if (typeof args?.done === 'boolean') memos = memos.filter(memo => memo.done === args.done)
      memos = memos.filter(memo => !memo.removedAt)
      if (query) memos = memos.filter(memo => `${memo.title} ${memo.body} ${memo.tags.join(' ')}`.toLowerCase().includes(query))
      if (!memos.length) return '清单里还没有符合条件的备忘。'
      return memos.slice(0, 40).map((memo, index) => {
        const mark = memo.done ? '[x]' : '[ ]'
        const due = memo.dueAt ? ` · ${formatDue(memo.dueAt)}` : ''
        const tags = memo.tags.length ? ` · ${memo.tags.map(tag => `#${tag}`).join(' ')}` : ''
        const pin = memo.pinned ? ' · 钉住' : ''
        const link = memo.link ? `\n   链接: ${memo.link}` : ''
        return `${index + 1}. ${mark} ${memo.title}${due}${tags}${pin}${link}\n   id: ${memo.id}`
      }).join('\n')
    }
    if (op === 'add') {
      const text = String(args?.text ?? args?.title ?? '').trim()
      const result = await this.addMemo({
        text,
        tags: args?.tags,
        dueAt: args?.due ? parseDue(String(args.due)) : undefined,
        source: 'tool',
      })
      if (result.duplicate) return `这条已经在清单里了：「${result.memo.title}」。`
      const due = result.memo.dueAt ? `，${formatDue(result.memo.dueAt)}` : ''
      const tags = result.memo.tags.length ? `，${result.memo.tags.map(tag => `#${tag}`).join(' ')}` : ''
      return `记下了：「${result.memo.title}」${due}${tags}。`
    }
    if (op === 'export') {
      return exportText(this.store.state.memos)
    }
    if (op === 'done' || op === 'reopen') {
      const memo = await this.mutate(args?.id ?? args?.text, { done: op === 'done' })
      return op === 'done' ? `「${memo.title}」标成做完了。` : `「${memo.title}」放回清单了。`
    }
    if (op === 'remove') {
      const memo = await this.removeMemo(args?.id ?? args?.text)
      return `删掉了「${memo.title}」。`
    }
    if (op === 'update') {
      const patch = {}
      if (args?.title) patch.title = String(args.title)
      if (Array.isArray(args?.tags)) patch.tags = args.tags
      if ('due' in (args ?? {})) patch.dueAt = args.due ? parseDue(String(args.due)) : null
      const memo = await this.mutate(args?.id ?? args?.text, patch)
      return `改好了：「${memo.title}」${memo.dueAt ? ` · ${formatDue(memo.dueAt)}` : ''}。`
    }
    throw fail('bad-op', `不认识的 op：${op}`)
  }

  /* -------------------------------------------------------------- remote */

  async request(input, signal) {
    const op = String(input?.op ?? 'bootstrap')
    try {
      signal?.throwIfAborted?.()
      if (op === 'bootstrap') return await this.bootstrap()
      if (op === 'memo/add') return await this.onAdd(input)
      if (op === 'memo/toggle') {
        const memo = this.resolveRef(input?.id)
        if (!memo) throw fail('not-found', '找不到这条备忘。')
        await this.mutate(memo.id, { done: !memo.done })
        return this.snapshot()
      }
      if (op === 'memo/update') {
        await this.mutate(input?.id, input?.patch ?? {})
        return this.snapshot()
      }
      if (op === 'memo/remove') {
        await this.removeMemo(input?.id)
        return this.snapshot()
      }
      if (op === 'memo/clear-done') {
        const now = Date.now()
        await this.store.update(state => {
          for (const memo of state.memos) {
            if (memo.done && !memo.removedAt) {
              memo.removedAt = now
              memo.updatedAt = now
            }
          }
        })
        return this.snapshot()
      }
      if (op === 'memo/schedule') {
        const memo = this.resolveRef(input?.id)
        if (!memo) throw fail('not-found', '找不到这条备忘。')
        const text = String(input?.text ?? '').trim()
        let dueAt = null
        if (text) {
          dueAt = parseDue(text)
          if (!dueAt) throw fail('bad-time', '没认出这个时间，试试「明天 9:00」或「周五下午三点」。')
        }
        await this.mutate(memo.id, { dueAt })
        return this.snapshot()
      }
      if (op === 'memo/snooze') {
        const memo = this.resolveRef(input?.id)
        if (!memo) throw fail('not-found', '找不到这条备忘。')
        const minutes = Math.max(1, Math.min(24 * 60, Number(input?.minutes) || 10))
        const until = Date.now() + minutes * 60_000
        await this.store.update(state => {
          const target = state.memos.find(item => item.id === memo.id)
          if (!target) return
          target.snoozedUntil = until
          target.nudgedAt = 0
          target.updatedAt = Date.now()
        })
        return this.snapshot()
      }
      if (op === 'memo/restore') {
        const memo = this.findAny(String(input?.id ?? ''))
        if (!memo) throw fail('not-found', '回收站里没有这条。')
        await this.store.update(state => {
          const target = state.memos.find(item => item.id === memo.id)
          if (target) { target.removedAt = null; target.updatedAt = Date.now() }
        })
        return this.snapshot()
      }
      if (op === 'memo/purge') {
        const id = String(input?.id ?? '')
        await this.store.update(state => {
          state.memos = id ? state.memos.filter(memo => memo.id !== id) : state.memos.filter(memo => !memo.removedAt)
        })
        return this.snapshot()
      }
      if (op === 'memo/bulk-due') {
        const ids = Array.isArray(input?.ids) ? input.ids : []
        const text = String(input?.text ?? '').trim()
        if (!ids.length) throw fail('empty', '没有要改期的备忘。')
        const dueAt = text ? parseDue(text) : null
        if (text && !dueAt) throw fail('bad-time', '没认出这个时间。')
        await this.store.update(state => {
          const now = Date.now()
          for (const memo of state.memos) {
            if (!ids.includes(memo.id)) continue
            memo.dueAt = dueAt
            memo.nudgedAt = 0
            memo.snoozedUntil = null
            memo.updatedAt = now
          }
        })
        return this.snapshot()
      }
      if (op === 'alerts') {
        const moment = this.moments?.shift() ?? null
        return { alert: await this.takeAlert(), moment, ...(moment ? { goals: (await this.snapshot()).goals } : {}) }
      }
      if (op === 'memo/export') {
        const ids = Array.isArray(input?.ids) ? input.ids : []
        const active = this.store.state.memos.filter(memo => !memo.removedAt)
        const memos = ids.length ? active.filter(memo => ids.includes(memo.id)) : active
        return { text: exportText(memos.length ? memos : active) }
      }
      if (op === 'suggestions') {
        const memos = sortMemos(this.store.state.memos)
        return { suggestions: suggestionsFor(memos), lines: petLines(memos), stats: statsFor(memos) }
      }
      if (op === 'pet/update') {
        const patch = input?.patch ?? {}
        await this.store.update(state => {
          if (typeof patch.name === 'string' && patch.name.trim()) state.pet.name = patch.name.trim().slice(0, 24)
          if (patch.position && Number.isFinite(patch.position.x) && Number.isFinite(patch.position.y)) {
            state.pet.position = { x: Math.round(patch.position.x), y: Math.round(patch.position.y) }
          }
          if (patch.edge === 'left' || patch.edge === 'right') state.pet.edge = patch.edge
          if (typeof patch.quiet === 'boolean') state.pet.quiet = patch.quiet
          if (typeof patch.collapsed === 'boolean') state.pet.collapsed = patch.collapsed
          if (patch.touch) state.pet.seenAt = Date.now()
        })
        return { pet: this.store.state.pet }
      }
      if (op === 'say') {
        const text = String(input?.text ?? '').trim().slice(0, 2000)
        if (!text) throw fail('empty', '先说一句。')
        if (detectIntent(text) === 'memo') return { kind: 'memo', ...(await this.onAdd({ text })) }
        return { kind: 'ask', ...(await this.send(text, signal)) }
      }
      if (op === 'memo/clear-all') {
        await this.store.update(state => { state.memos = [] })
        await this.resetChat()
        return await this.bootstrap()
      }
      if (op === 'goal/check') {
        // Tonight's checklist: ticked cadence items, todos and an optional metric value.
        const goal = this.findGoal(String(input?.id ?? ''))
        if (!goal) throw fail('not-found', '找不到这个目标。')
        const now = Date.now()
        const checks = Array.isArray(input?.checks) ? input.checks : []
        const today = dayStart(now)
        await this.store.update(state => {
          const g = state.goals.find(x => x.id === goal.id); if (!g) return
          for (const key of checks.map(String)) {
            if (key.startsWith('c:')) {
              const action = key.slice(2)
              if (g.cadence.some(c => c.action === action) && !g.log.some(e => e.kind === 'check' && e.item === action && e.at >= today)) applyProgress(g, { kind: 'check', item: action }, now)
            } else if (key.startsWith('m:')) {
              const m = state.memos.find(x => x.id === key.slice(2) && x.goalId === g.id)
              if (m && !m.done) { m.done = true; m.doneAt = now; m.updatedAt = now; applyProgress(g, { kind: 'note', text: `完成待办：${m.title}`, progress: true }, now) }
            }
          }
          if (Number.isFinite(input?.value)) applyProgress(g, { kind: 'metric', value: Number(input.value) }, now)
        })
        return this.snapshot()
      }
      if (op === 'goal/status') {
        await this.runFollow({ op: input?.to, id: input?.id })
        return this.snapshot()
      }
      if (op === 'goal/todo') {
        const goal = this.findGoal(String(input?.id ?? ''))
        if (!goal) throw fail('not-found', '找不到这个目标。')
        await this.runFollow({ op: 'todo', id: goal.id, text: String(input?.text ?? '') })
        return this.snapshot()
      }
      if (op === 'moment/ack') {
        // The user reacted on the desktop: this one does not need to follow them to the phone.
        const id = String(input?.id ?? '')
        const memoId = String(input?.memoId ?? '')
        await this.store.update(s => { for (const m of s.loop.outbox) if (!m.ackAt && ((id && m.id === id) || (memoId && m.memoId === memoId))) m.ackAt = Date.now() })
        return { ok: true }
      }
      if (op === 'bot/roster') return await this.roster()
      if (op === 'bot/connect') { await this.connectBot(String(input?.botId ?? '')); return this.snapshot() }
      if (op === 'bot/disconnect') {
        await this.store.update(s => { s.setup.bot = { status: 'declined', botId: '', sessionId: '', name: '', connectedAt: 0 } })
        return this.snapshot()
      }
      if (op === 'bot/mode') {
        const mode = CHANNEL_MODES.includes(input?.mode) ? input.mode : 'away'
        await this.store.update(s => { s.loop.im.mode = mode })
        return this.snapshot()
      }
      if (op === 'bot/test') {
        await this.sendToPhone('阿墨：这是一条测试消息。以后早上的建议、晚上的勾选单、到点的备忘，你不在电脑前时会发到这里。')
        return { ok: true }
      }
      if (op === 'setup/seen') {
        await this.store.update(state => {
          state.setup.seenAt = Date.now()
          if (input?.bot === 'declined') state.setup.bot.status = 'declined'
          if (input?.bot === 'want' && state.setup.bot.status !== 'connected') state.setup.bot.status = 'unknown'
        })
        return this.snapshot()
      }
      if (op === 'chat/send') return await this.send(input?.message, signal)
      if (op === 'chat/poll') return this.poll(Number(input?.cursor), signal)
      if (op === 'chat/reset') return await this.resetChat()
      throw fail('bad-op', `不认识的 op：${op}`)
    } catch (error) {
      if (error?.name === 'AbortError' || signal?.aborted) throw error
      this.ctx.logger?.warn?.('memo-pet: %s failed (%s)', op, error?.message ?? error)
      throw Object.assign(new Error(publicError(error).message), { code: publicError(error).code })
    }
  }

  async bootstrap() {
    const payload = await this.snapshot()
    const selection = this.selection()
    return {
      ...payload,
      model: selection.model ? selection.model : '',
      hasModel: Boolean(selection.provider && selection.model),
    }
  }

  /**
   * The fast path: a memo intent never waits for a model. The reply is the
   * pet's own line, so recording something feels instant even offline.
   */
  async onAdd(input) {
    const now = Date.now()
    const raw = String(input?.text ?? '').trim()
    if (!raw) throw fail('empty', '先说一句要记什么。')
    const parsed = parseMemo(raw, now)
    if (!parsed) throw fail('empty', '这句话里没有可记的内容。')
    const result = await this.addMemo({ text: raw, dueAt: input?.dueAt ?? undefined }, now)
    const memos = sortMemos(this.store.state.memos)
    const stats = statsFor(memos, now)
    const intent = detectIntent(raw)
    const reply = result.duplicate
      ? '这条我记过了，还在清单里。'
      : parsed.dueAt
        ? `记下了，${formatDue(parsed.dueAt, now)} 我会叫你。`
        : stats.open === 1
          ? '第一条，记下了。'
          : `记下了。现在 ${stats.open} 条。`
    return {
      memo: result.memo,
      duplicate: result.duplicate,
      intent,
      reply,
      memos,
      stats,
      suggestions: suggestionsFor(memos, now),
      lines: petLines(memos, now),
      now,
    }
  }

  async dispose() {
    try { await this.chat?.handle?.dispose?.() } catch {}
    this.chat = null
  }
}

Remote(MemoPet.prototype.request, {
  name: 'request',
  private: false,
  static: false,
  addInitializer(initializer) {
    markRequest = initializer
  },
})
