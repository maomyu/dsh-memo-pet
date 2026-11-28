import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, readdir, symlink, mkdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

/**
 * The host half imports the Harness packages the app provides. This test wires
 * minimal stand-ins into node_modules, then imports src/host.js for real and
 * drives the remote service end to end (store, memos, suggestions, chat guard).
 */
async function loadHost() {
  const scope = join(root, 'node_modules/@deepseek-ai')
  await mkdir(scope, { recursive: true })
  const links = {
    'cordis': 'cordis',
    'dsh-typert-protocol': 'typert-protocol',
    'dsh-tools': 'dsh-tools',
    'dsh-llm': 'dsh-llm',
  }
  for (const [name, stub] of Object.entries(links)) {
    const link = join(scope, name)
    if (!existsSync(link)) await symlink(join(root, 'test/stubs', stub), link, 'dir')
  }
  const { default: MemoPet } = await import('../src/host.js')
  const { Service } = await import('@deepseek-ai/cordis')
  return { MemoPet, Service }
}

function makeContext() {
  const registered = []
  const prompts = []
  const agent = {
    id: 'agent-1',
    ctx: { tools: { register(tool) { registered.push(tool); return () => {} }, get() { return undefined } } },
  }
  const ctx = {
    logger: { warn() {}, info() {} },
    effect(fn) {
      const dispose = fn()
      return () => { if (typeof dispose === 'function') dispose() }
    },
    inject(names, fn) {
      const scope = {
        agents: { list: () => [agent], create: async () => {} },
        on() { return () => {} },
        systemPrompt: { context(section) { prompts.push(section) } },
        dispose() {},
      }
      const result = fn(scope)
      return { dispose: typeof result === 'function' ? result : () => {} }
    },
    get() { return undefined },
    agentDefaultModel: { currentSelection: () => ({}) },
    sessions: { flush: async () => true },
    agents: {
      async create() { throw Object.assign(new Error('no factory'), { code: 'test' }) },
      async resume() { throw Object.assign(new Error('no factory'), { code: 'test' }) },
      list: () => [],
    },
    tools: {
      register(tool) { registered.push(tool); return () => {} },
      get() { return undefined },
    },
  }
  return { ctx, registered, prompts }
}

test('host service records, reads back and survives a restart', async () => {
  const { MemoPet, Service } = await loadHost()
  const dir = await mkdtemp(join(tmpdir(), 'memo-pet-host-'))
  try {
    const { ctx, registered } = makeContext()
    const pet = new MemoPet(ctx, { directory: dir })
    await pet[Service.init]()
    assert.deepEqual(registered.map(t => t.name).sort(), ['memo_pet', 'pet_follow'], 'both tools mount on every agent')

    const boot = await pet.request({ op: 'bootstrap' })
    assert.equal(boot.memos.length, 0)
    assert.ok(Array.isArray(boot.lines) && boot.lines.length)
    assert.equal(boot.stats.open, 0)

    const added = await pet.request({ op: 'say', text: '明天下午三点 牙医复查 #生活' })
    assert.equal(added.kind, 'memo')
    assert.equal(added.memo.title, '牙医复查')
    assert.deepEqual(added.memo.tags, ['生活'])
    assert.equal(added.stats.open, 1)
    assert.match(added.reply, /记下了/)

    const duplicate = await pet.request({ op: 'say', text: '明天下午三点 牙医复查 #生活' })
    assert.equal(duplicate.duplicate, true)
    assert.equal(duplicate.memos.length, 1)

    const toggled = await pet.request({ op: 'memo/toggle', id: added.memo.id })
    assert.equal(toggled.stats.done, 1)
    assert.equal(toggled.stats.open, 0)

    const updated = await pet.request({ op: 'memo/update', id: added.memo.id, patch: { title: '牙医（改约）', pinned: true } })
    assert.equal(updated.memos[0].title, '牙医（改约）')
    assert.equal(updated.memos[0].pinned, true)

    const exported = await pet.request({ op: 'memo/export' })
    assert.match(exported.text, /牙医（改约）/)

    const positioned = await pet.request({ op: 'pet/update', patch: { position: { x: 900, y: 700 }, edge: 'right' } })
    assert.deepEqual(positioned.pet.position, { x: 900, y: 700 })

    // a new process must read the same file
    const { ctx: ctx2 } = makeContext()
    const again = new MemoPet(ctx2, { directory: dir })
    await again[Service.init]()
    const reborn = await again.request({ op: 'bootstrap' })
    assert.equal(reborn.memos.length, 1)
    assert.equal(reborn.memos[0].title, '牙医（改约）')
    assert.deepEqual(reborn.pet.position, { x: 900, y: 700 })

    const removed = await again.request({ op: 'memo/remove', id: reborn.memos[0].id })
    assert.equal(removed.memos.length, 0)

    const saved = JSON.parse(await readFile(join(dir, 'state.json'), 'utf8'))
    assert.equal(saved.memos.length, 1, 'the deleted memo is kept in the trash')
    assert.ok(saved.memos[0].removedAt > 0)
    const backups = (await readdir(dir)).filter(name => name.includes('broken'))
    assert.equal(backups.length, 0, 'a healthy file is never renamed')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('host tool ops work from an ordinary conversation', async () => {
  const { MemoPet, Service } = await loadHost()
  const dir = await mkdtemp(join(tmpdir(), 'memo-pet-tool-'))
  try {
    const { ctx } = makeContext()
    const pet = new MemoPet(ctx, { directory: dir })
    await pet[Service.init]()
    const tool = pet.tool
    assert.equal(tool.name, 'memo_pet')

    assert.match(await tool.execute({ op: 'add', text: '周五前把方案发出去 #工作' }), /记下了/)
    const list = await tool.execute({ op: 'list' })
    assert.match(list, /把方案发出去/)
    assert.match(list, /\d{1,2}月\d{1,2}日\s\d{2}:\d{2}/, 'the due time is shown')

    const again = await tool.execute({ op: 'add', text: '周五前把方案发出去 #工作' })
    assert.match(again, /已经在清单里/)

    assert.match(await tool.execute({ op: 'done', id: '1' }), /标成做完了/)
    assert.match(await tool.execute({ op: 'list', done: true }), /\[x\]/)
    assert.match(await tool.execute({ op: 'reopen', id: '1' }), /放回清单/)
    assert.match(await tool.execute({ op: 'update', id: '1', title: '把方案提前发出去' }), /改好了/)
    assert.match(await tool.execute({ op: 'export' }), /备忘清单/)
    assert.match(await tool.execute({ op: 'remove', id: '1' }), /删掉了/)
    assert.match(await tool.execute({ op: 'list' }), /还没有/)
    assert.match(await tool.execute({ op: 'nope' }), /没能完成/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('asking a question without a model fails with a useful message', async () => {
  const { MemoPet, Service } = await loadHost()
  const dir = await mkdtemp(join(tmpdir(), 'memo-pet-chat-'))
  try {
    const { ctx } = makeContext()
    const pet = new MemoPet(ctx, { directory: dir })
    await pet[Service.init]()
    await assert.rejects(
      () => pet.request({ op: 'say', text: '我今天先做什么？' }),
      error => /模型/.test(error.message) && error.code === 'no-model',
    )
    assert.equal((await pet.request({ op: 'bootstrap' })).memos.length, 0, 'a question is not stored as a memo')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('a corrupt state file is set aside instead of crashing', async () => {
  const { MemoPet, Service } = await loadHost()
  const dir = await mkdtemp(join(tmpdir(), 'memo-pet-corrupt-'))
  try {
    const { writeFile } = await import('node:fs/promises')
    await writeFile(join(dir, 'state.json'), '{ not json')
    const { ctx } = makeContext()
    const pet = new MemoPet(ctx, { directory: dir })
    await pet[Service.init]()
    const boot = await pet.request({ op: 'bootstrap' })
    assert.equal(boot.memos.length, 0)
    const files = await readdir(dir)
    assert.ok(files.some(name => name.startsWith('state.json.broken-')), 'the broken file is kept for inspection')
    assert.match(await pet.request({ op: 'say', text: '重新开始' }).then(r => r.reply), /记下了/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('a relative directory resolves under home, an absolute one is kept', async () => {
  const { MemoPet, Service } = await loadHost()
  const { ctx, registered } = makeContext()
  const relative = new MemoPet(ctx, { directory: 'memo-pet-test/notes' })
  assert.equal(relative.directory, join(process.env.HOME, 'memo-pet-test/notes'))
  const absolute = new MemoPet(ctx, { directory: '/tmp/memo-pet-absolute' })
  assert.equal(absolute.directory, '/tmp/memo-pet-absolute')
  assert.equal(registered.length, 0, 'tools mount during init, not construction')
  await relative[Service.init]()
  assert.equal(registered.length, 2, 'both tools land on every live agent once initialised')
  await rm('/tmp/memo-pet-absolute', { recursive: true, force: true })
  await rm(join(process.env.HOME, 'memo-pet-test'), { recursive: true, force: true })
})

test('a due memo is nudged once, snoozed, rescheduled and restored from trash', async () => {
  const { MemoPet, Service } = await loadHost()
  const dir = await mkdtemp(join(tmpdir(), 'memo-pet-remind-'))
  try {
    const { ctx } = makeContext()
    const pet = new MemoPet(ctx, { directory: dir, quietHours: { from: 0, to: 0 } })
    await pet[Service.init]()
    const added = await pet.request({ op: 'memo/add', text: '交季度报表' })
    const id = added.memo.id
    await pet.request({ op: 'memo/update', id, patch: { dueAt: Date.now() - 60_000 } })

    const first = await pet.request({ op: 'alerts' })
    assert.equal(first.alert?.id, id, 'the overdue memo is surfaced')
    assert.equal((await pet.request({ op: 'alerts' })).alert, null, 'and only once')

    await pet.request({ op: 'memo/snooze', id, minutes: 10 })
    assert.equal((await pet.request({ op: 'alerts' })).alert, null, 'snoozed memos stay quiet')

    const scheduled = await pet.request({ op: 'memo/schedule', id, text: '明天 09:00' })
    const memo = scheduled.memos.find(item => item.id === id)
    assert.ok(memo.dueAt > Date.now(), 'the new time is in the future')

    await pet.request({ op: 'memo/remove', id })
    const trashed = await pet.request({ op: 'bootstrap' })
    assert.equal(trashed.memos.length, 0)
    assert.equal(trashed.trash.length, 1, 'deleting keeps it in the trash')

    const restored = await pet.request({ op: 'memo/restore', id })
    assert.equal(restored.memos.length, 1)
    assert.equal(restored.trash.length, 0)

    await pet.request({ op: 'memo/remove', id })
    const purged = await pet.request({ op: 'memo/purge' })
    assert.equal(purged.trash.length, 0, 'purge empties the trash')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('bulk rescheduling moves several memos at once', async () => {
  const { MemoPet, Service } = await loadHost()
  const dir = await mkdtemp(join(tmpdir(), 'memo-pet-bulk-'))
  try {
    const { ctx } = makeContext()
    const pet = new MemoPet(ctx, { directory: dir, quietHours: { from: 0, to: 0 } })
    await pet[Service.init]()
    const a = await pet.request({ op: 'memo/add', text: '甲' })
    const b = await pet.request({ op: 'memo/add', text: '乙' })
    await pet.request({ op: 'memo/update', id: a.memo.id, patch: { dueAt: Date.now() - 3_600_000 } })
    const moved = await pet.request({
      op: 'memo/bulk-due',
      ids: [a.memo.id, b.memo.id],
      text: '明天 18:00',
    })
    for (const memo of moved.memos) assert.ok(memo.dueAt > Date.now(), `${memo.title} moved`)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('交给阿墨跟进: follow from a project chat, find the plan in the brain, record progress, tick tonight', async () => {
  const { MemoPet, Service } = await loadHost()
  const dir = await mkdtemp(join(tmpdir(), 'memo-pet-follow-'))
  try {
    const { ctx, registered, prompts } = makeContext()
    const searched = []
    const services = {
      workspaceRegistry: {
        list: () => [{ id: 'p-media', title: '自媒体' }, { id: 'p-other', title: '别的' }],
        get: (id) => ({ id, title: id === 'p-media' ? '自媒体' : '别的' }),
        conversationExecutionProjects: (sid) => (sid === 's-chat' ? { writableProjectIds: ['p-media'] } : undefined),
      },
      knowledgeController: {
        search: async (projectId, req) => { searched.push(projectId); return { hits: projectId === 'p-media' ? [{ path: 'plans/ip.md', title: '个人 IP 方案', lines: [{ snippet: '每周 5 条' }] }] : [] } },
        read: async () => ({ markdown: '# 个人 IP 方案' }),
      },
    }
    ctx.get = (name) => services[name]
    const pet = new MemoPet(ctx, { directory: dir })
    await pet[Service.init]()
    const follow = registered.find((t) => t.name === 'pet_follow')
    const exec = { agent: { session: { id: 's-chat' } } }
    const made = await follow.execute({ op: 'follow', title: '个人 IP · 三个月 1 万粉', keywords: ['个人 IP'], metric: { label: '粉丝', unit: '粉', target: 10000, start: 1000 }, cadence: [{ action: '发 1 条抖音口播', times: 5, per: 'week' }], due: '三个月后' }, exec)
    assert.match(made, /交给阿墨了/)
    assert.match(made, /在大脑里找到方案：个人 IP 方案/)
    assert.equal(searched[0], 'p-media', 'the project the plan was discussed in is searched first')
    let boot = await pet.request({ op: 'bootstrap' })
    const goal = boot.goals[0]
    assert.equal(goal.origin.projectTitle, '自媒体')
    assert.ok(goal.dueAt > Date.now() + 80 * 86_400_000)
    // Every conversation knows what is being followed.
    assert.ok(prompts.some((p) => typeof p.text === 'function' && /阿墨正在跟进：「个人 IP/.test(p.text())))

    assert.match(await follow.execute({ op: 'progress', item: '发了一条抖音口播' }, exec), /本周 1\/5/)
    assert.match(await follow.execute({ op: 'suggest', suggestions: [{ what: '写口播', amount: '1 条' }] }, exec), /没能完成.*五项/)
    assert.match(await follow.execute({ op: 'suggest', suggestions: [{ what: '写「冷萃 3 个参数」口播', amount: '1 条 45 秒', why: '参数型收藏率 31%，是均值 2.4 倍', expect: '本周发布 2/5', doneWhen: '发出去' }] }, exec), /存好了/)
    boot = await pet.request({ op: 'goal/todo', id: goal.id, text: '写「冷萃 3 个参数」口播' })
    const todo = boot.memos.find((m) => m.goalId === goal.id)
    assert.ok(todo)
    let g = boot.goals[0]
    assert.equal(g.suggestions.length, 1)
    assert.deepEqual(g.checklist.map((i) => i.key), ['c:发 1 条抖音口播', `m:${todo.id}`])

    boot = await pet.request({ op: 'goal/check', id: goal.id, checks: ['c:发 1 条抖音口播', `m:${todo.id}`], value: 2300 })
    g = boot.goals[0]
    assert.equal(g.progress.counts[0].done, 1, 'already checked today: not counted twice')
    assert.equal(g.metric.current, 2300)
    assert.equal(boot.memos.find((m) => m.id === todo.id).done, true)

    assert.match(await follow.execute({ op: 'stop' }, exec), /30 天内可以恢复/)
    boot = await pet.request({ op: 'bootstrap' })
    assert.equal(boot.goals.length, 0)
    assert.equal(boot.archived.length, 1)
    assert.match(await follow.execute({ op: 'restore', id: goal.id }, exec), /恢复跟进/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('常驻回路：晚上的勾选单先到桌面，没理会才经 DS Bot 发到微信；微信里回数字就勾选', async () => {
  const { MemoPet, Service } = await loadHost()
  const dir = await mkdtemp(join(tmpdir(), 'memo-pet-loop-'))
  try {
    const { ctx, registered } = makeContext()
    const pet = new MemoPet(ctx, { directory: dir, quietHours: null })
    await pet[Service.init]()
    const sent = []
    pet.readRoster = async () => ({ installed: true, bots: [{ id: 'bot-1', name: '总管', sessionId: 'sess-9', via: ['微信'] }, { id: 'bot-2', name: '没接微信的', sessionId: 'sess-2', via: [] }] })
    pet.sendViaBot = async (_ctx, bot, text, options) => { sent.push({ session: bot.sessionId, text, checklist: options.checklist }) }
    const follow = registered.find((t) => t.name === 'pet_follow')
    await follow.execute({ op: 'follow', title: '个人 IP', cadence: [{ action: '发 1 条抖音口播', times: 5, per: 'week' }] }, {})
    await pet.store.update((s) => { s.goals[0].startAt -= 2 * 86_400_000 })

    await assert.rejects(pet.request({ op: 'bot/connect', botId: 'bot-2' }), /还没有接到微信/)
    const boot = await pet.request({ op: 'bot/connect', botId: 'bot-1' })
    assert.equal(boot.env.bot.status, 'connected')
    assert.equal(boot.env.bot.name, '总管')

    const evening = new Date(); evening.setHours(21, 10, 0, 0)
    await pet.rhythmTick(evening.getTime())
    assert.equal(pet.moments.filter((m) => m.kind === 'evening').length, 1, 'the desktop gets it at once')
    assert.equal(sent.length, 0, 'the phone waits for the away window')
    await pet.rhythmTick(evening.getTime() + 60_000)
    assert.equal(pet.moments.filter((m) => m.kind === 'evening').length, 1, 'the same evening is never said twice')
    await pet.rhythmTick(evening.getTime() + 11 * 60_000)
    assert.equal(sent.length, 1)
    assert.equal(sent[0].session, 'sess-9')
    assert.equal(sent[0].checklist, true)
    assert.match(sent[0].text, /1\. 发 1 条抖音口播/)
    await pet.rhythmTick(evening.getTime() + 12 * 60_000)
    assert.equal(sent.length, 1, 'sent once')

    // A reply typed on the phone reaches the Bot, which calls the tool.
    assert.match(await follow.execute({ op: 'tick', reply: '1' }, {}), /记下了：发 1 条抖音口播/)
    assert.equal((await pet.request({ op: 'bootstrap' })).goals[0].progress.counts[0].done, 1)

    // Reacting on the desktop keeps a later message off the phone.
    pet.moments.length = 0
    await pet.store.update((s) => { s.loop.inbox.push({ id: 'e', key: 'nudge:x', kind: 'nudge', goalId: s.goals[0].id, text: '该推一把了', at: 1, status: 'new', doneAt: 0 }) })
    const later = evening.getTime() + 20 * 60_000
    await pet.drain(later); await pet.dispatch(later)
    const nudge = pet.moments.find((m) => m.kind === 'nudge')
    await pet.request({ op: 'moment/ack', id: nudge.id })
    await pet.dispatch(later + 30 * 60_000)
    assert.equal(sent.length, 1)
    assert.equal(pet.store.state.loop.outbox.find((m) => m.id === nudge.id).im.status, 'skipped')

    await pet.request({ op: 'bot/disconnect' })
    await assert.rejects(pet.request({ op: 'bot/test' }), /还没有连接/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('rhythm: the evening moment pops the checklist, a stalled goal gets one nudge, then waits', async () => {
  const { MemoPet, Service } = await loadHost()
  const dir = await mkdtemp(join(tmpdir(), 'memo-pet-rhythm-'))
  try {
    const { ctx, registered } = makeContext()
    const pet = new MemoPet(ctx, { directory: dir, quietHours: null })
    await pet[Service.init]()
    const follow = registered.find((t) => t.name === 'pet_follow')
    await follow.execute({ op: 'follow', title: '公众号连载', cadence: [{ action: '写完 1 篇连载', times: 1, per: 'week' }] }, {})
    // Pretend it was set up 10 days ago and nothing happened since.
    await pet.store.update((s) => { s.goals[0].startAt -= 10 * 86_400_000; s.goals[0].lastProgressAt -= 10 * 86_400_000 })
    const evening = new Date(); evening.setHours(21, 10, 0, 0)
    await pet.rhythmTick(evening.getTime())
    const kinds = pet.moments.map((m) => m.kind)
    assert.ok(kinds.includes('evening'))
    assert.ok(kinds.includes('nudge'))
    assert.match(pet.moments.find((m) => m.kind === 'nudge').line, /已经 10 天没动了/)
    const r = await pet.request({ op: 'alerts' })
    assert.ok(r.moment)
    pet.moments.length = 0
    await pet.rhythmTick(evening.getTime() + 60_000)
    assert.equal(pet.moments.length, 0, 'once a day; the next nudge waits two days')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
