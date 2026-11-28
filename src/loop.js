/**
 * 阿墨的常驻回路（插件规划/13a 第三步）。
 *
 * Everything the pet does on its own goes through the same three steps:
 *
 *   event  →  inbox   what happened (a clock moment, a stalled goal, a due memo,
 *                     a reply from WeChat). Saved before anything acts on it and
 *                     deduplicated by key, so a restart neither loses nor repeats it.
 *   decide            plain rules first: say something, or stay quiet.
 *   message → outbox  what to say and where: the desktop pet always; WeChat (through
 *                     a DS Bot) only when the user did not react on the desktop,
 *                     inside a daily cap, never in quiet hours.
 *
 * Pure functions only. The host owns the clock, the store and the channels.
 */
import { checklistFor, nudgeLine, rhythmLine } from './goals.js'

export const LOOP_LIMITS = { inbox: 200, outbox: 200, perDay: 4, awayMinutes: 10, tries: 3, staleHours: 12 }
const day = 86_400_000
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '')
const num = (v, d = 0) => (Number.isFinite(v) ? Number(v) : d)
const dayKey = (now) => { const d = new Date(now); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }
const id = (p, now) => `${p}_${now.toString(36)}_${Math.random().toString(36).slice(2, 7)}`

export const CHANNEL_MODES = ['away', 'always', 'off']
export const emptyLoop = () => ({ inbox: [], outbox: [], im: { mode: 'away', perDay: LOOP_LIMITS.perDay, awayMinutes: LOOP_LIMITS.awayMinutes } })

export function cleanLoop(raw) {
  const loop = emptyLoop()
  if (!raw || typeof raw !== 'object') return loop
  for (const e of Array.isArray(raw.inbox) ? raw.inbox : []) {
    if (!e || typeof e !== 'object' || !str(e.key, 200)) continue
    loop.inbox.push({ id: str(e.id, 60) || id('ev', Date.now()), key: str(e.key, 200), kind: str(e.kind, 30), at: num(e.at), goalId: str(e.goalId, 64), memoId: str(e.memoId, 64), text: str(e.text, 600), status: e.status === 'done' ? 'done' : 'new', doneAt: num(e.doneAt) })
  }
  for (const m of Array.isArray(raw.outbox) ? raw.outbox : []) {
    if (!m || typeof m !== 'object' || !str(m.line, 1400)) continue
    const ch = (c) => ({ status: ['queued', 'sent', 'skipped', 'failed'].includes(c?.status) ? c.status : 'queued', at: num(c?.at), tries: num(c?.tries), why: str(c?.why, 200) })
    loop.outbox.push({
      id: str(m.id, 60) || id('msg', Date.now()), key: str(m.key, 200), kind: str(m.kind, 30), goalId: str(m.goalId, 64), memoId: str(m.memoId, 64),
      line: str(m.line, 1400), createdAt: num(m.createdAt), ackAt: num(m.ackAt),
      items: (Array.isArray(m.items) ? m.items : []).map((i) => (i && typeof i === 'object' ? { n: num(i.n), goalId: str(i.goalId, 64), key: str(i.key, 120), label: str(i.label, 120) } : null)).filter(Boolean).slice(0, 20),
      desktop: ch(m.desktop), im: ch(m.im),
    })
  }
  const im = raw.im && typeof raw.im === 'object' ? raw.im : {}
  loop.im = {
    mode: CHANNEL_MODES.includes(im.mode) ? im.mode : 'away',
    perDay: Math.max(1, Math.min(12, Math.round(num(im.perDay, LOOP_LIMITS.perDay)))),
    awayMinutes: Math.max(1, Math.min(120, Math.round(num(im.awayMinutes, LOOP_LIMITS.awayMinutes)))),
  }
  loop.inbox = loop.inbox.slice(-LOOP_LIMITS.inbox)
  loop.outbox = loop.outbox.slice(-LOOP_LIMITS.outbox)
  return loop
}

/** Put an event in the inbox once. Returns the event, or null when the key was seen before. */
export function admit(loop, event, now = Date.now()) {
  if (loop.inbox.some((e) => e.key === event.key)) return null
  const e = { id: id('ev', now), key: event.key, kind: event.kind, at: now, goalId: event.goalId || '', memoId: event.memoId || '', text: str(event.text, 600), status: 'new', doneAt: 0 }
  loop.inbox.push(e)
  if (loop.inbox.length > LOOP_LIMITS.inbox) loop.inbox.splice(0, loop.inbox.length - LOOP_LIMITS.inbox)
  return e
}

/** Keys the clock produces, so the same moment is one event however many times the minute timer fires. */
export const eventKey = {
  rhythm: (kind, now) => `${kind}:${dayKey(now)}`,
  nudge: (goalId, now) => `nudge:${goalId}:${dayKey(now)}`,
  due: (memo) => `due:${memo.id}:${memo.snoozedUntil || memo.dueAt}`,
}

/**
 * What to say about one event, or null to stay quiet.
 * The evening checklist is numbered so a reply of "1 3" on a phone ticks items 1 and 3.
 */
export function decide(event, state, now = Date.now()) {
  const goals = state.goals.filter((g) => g.status === 'active')
  if (['morning', 'evening', 'weekly'].includes(event.kind)) {
    const line = rhythmLine(event.kind, state.goals, now)
    if (!line) return null
    let items = []
    if (event.kind === 'evening') {
      for (const g of goals) for (const i of checklistFor(g, state.memos, now)) if (!i.checked) items.push({ n: items.length + 1, goalId: g.id, key: i.key, label: i.label })
      if (!items.length) return null // everything is ticked: nothing to ask
    }
    return { kind: event.kind, line, items }
  }
  if (event.kind === 'nudge') {
    const goal = goals.find((g) => g.id === event.goalId)
    return goal && event.text ? { kind: 'nudge', goalId: goal.id, line: event.text, items: [] } : null
  }
  if (event.kind === 'due') {
    const memo = state.memos.find((m) => m.id === event.memoId)
    if (!memo || memo.done || memo.removedAt) return null
    return { kind: 'due', memoId: memo.id, line: `到时间了：${memo.title}`, items: [] }
  }
  return null
}

/** Queue a message for both channels. The desktop copy of a due memo is the existing reminder card. */
export function enqueue(loop, event, said, now = Date.now()) {
  const msg = {
    id: id('msg', now), key: event.key, kind: said.kind, goalId: said.goalId || '', memoId: said.memoId || '',
    line: said.line, items: said.items || [], createdAt: now, ackAt: 0,
    desktop: { status: said.kind === 'due' ? 'skipped' : 'queued', at: 0, tries: 0, why: '' },
    im: { status: 'queued', at: 0, tries: 0, why: '' },
  }
  loop.outbox.push(msg)
  if (loop.outbox.length > LOOP_LIMITS.outbox) loop.outbox.splice(0, loop.outbox.length - LOOP_LIMITS.outbox)
  return msg
}

/** How many times the phone was messaged today. A bundle shares one send time. */
export function sentToday(loop, now = Date.now()) {
  const today = dayKey(now)
  return new Set(loop.outbox.filter((m) => m.im.status === 'sent' && dayKey(m.im.at) === today).map((m) => m.im.at)).size
}

/** Several messages as one phone text: plain lines first, the numbered checklist last. */
export function bundleText(msgs) {
  const plain = msgs.filter((m) => !m.items.length).map((m) => (m.kind === 'due' ? phoneText(m) : m.line))
  const lists = msgs.filter((m) => m.items.length).map(phoneText)
  return [...plain, ...lists].join('\n\n')
}

/** The text that goes to the phone: the line, then the numbered checklist and how to answer. */
export function phoneText(msg) {
  const lines = [msg.line]
  if (msg.items.length) {
    lines.push('', ...msg.items.map((i) => `${i.n}. ${i.label}`), '', '回复数字就算勾选，例如「1 3」；全做了回「全做了」。')
  } else if (msg.kind === 'due') lines.push('', '做完了回「做完了」，想晚点再说回「一小时后」。')
  return lines.join('\n')
}

/**
 * Which queued messages go to the phone now.
 *   - off / not connected / quiet hours: none (quiet hours wait, they are not dropped)
 *   - away: only when the user has not reacted on the desktop for `awayMinutes`
 *   - at most `perDay` phone messages a day (messages ready at the same time count as one);
 *     anything older than 12 hours is no longer news
 */
export function imDue(loop, { connected, quiet, now = Date.now() }) {
  const out = { send: [], skip: [] }
  if (!connected || loop.im.mode === 'off') return out
  // Messages that are ready together go out as one, so the phone buzzes once.
  const sent = sentToday(loop, now)
  for (const m of loop.outbox) {
    if (m.im.status !== 'queued') continue
    if (now - m.createdAt > LOOP_LIMITS.staleHours * 3600_000) { out.skip.push({ id: m.id, why: '过时了' }); continue }
    if (m.ackAt) { out.skip.push({ id: m.id, why: '已在电脑上看过' }); continue }
    if (quiet) continue
    if (loop.im.mode === 'away' && now - m.createdAt < loop.im.awayMinutes * 60_000) continue
    if (m.im.tries >= LOOP_LIMITS.tries) { out.skip.push({ id: m.id, why: m.im.why || '发了三次都没成功' }); continue }
    if (sent >= loop.im.perDay) { out.skip.push({ id: m.id, why: `今天已经发了 ${loop.im.perDay} 条` }); continue }
    out.send.push(m)
  }
  return out
}

/**
 * A reply typed on the phone against the latest numbered checklist.
 * "1 3" → those items; "全做了" → all; "都没做" → none. Returns null when it is not such a reply.
 */
export function parsePicks(text, msg) {
  const raw = String(text ?? '').trim()
  if (!msg?.items?.length || !raw) return null
  if (/^(全|都)(做了|完成了|搞定了|做完了)[。！!]?$/.test(raw)) return msg.items
  if (/^(都|全)?没做[。！!]?$/.test(raw)) return []
  if (!/^[\d\s,，、]+$/.test(raw)) return null
  const picked = [...new Set(raw.split(/[\s,，、]+/).filter(Boolean).map(Number))]
  if (!picked.every((n) => msg.items.some((i) => i.n === n))) return null
  return msg.items.filter((i) => picked.includes(i.n))
}

/** The newest checklist that went out, for matching a phone reply (same day only). */
export function lastChecklist(loop, now = Date.now()) {
  return [...loop.outbox].reverse().find((m) => m.items.length && now - m.createdAt < day) || null
}

/** What the panel shows about the phone channel. */
export function loopView(loop, now = Date.now()) {
  const recent = [...loop.outbox].reverse().slice(0, 6).map((m) => ({ id: m.id, kind: m.kind, line: m.line.slice(0, 80), at: m.createdAt, desktop: m.desktop.status, im: m.im.status, why: m.im.why }))
  return { im: loop.im, sentToday: sentToday(loop, now), waiting: loop.outbox.filter((m) => m.im.status === 'queued').length, recent }
}
