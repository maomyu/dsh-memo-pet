import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyProgress, checklistFor, cleanGoal, cleanSuggestion, goalDigest, goalStatus, nudgeFor, weekStart } from '../src/goals.js'

const day = 86_400_000
// Wednesday noon, local time.
const now = (() => { const d = new Date(2026, 10, 18, 12, 0, 0); return d.getTime() })()

const ip = (extra = {}) => cleanGoal({
  title: '个人 IP · 三个月 1 万粉', why: '按《个人 IP 方案》', status: 'active',
  metric: { label: '粉丝', unit: '粉', target: 10000, start: 1000, current: 2140 },
  cadence: [{ action: '发 1 条抖音口播', times: 5, per: 'week' }, { action: '回复 10 条评论', times: 1, per: 'day' }],
  startAt: now - 21 * day, dueAt: now - 21 * day + 90 * day, ...extra,
}, now)

test('goals are cleaned: bad metric and cadence dropped, status defaults to active', () => {
  const g = cleanGoal({ title: '  写书  ', metric: { label: '字数', target: -1 }, cadence: [{ action: '', times: 3 }, { action: '写 1000 字', times: 99 }] }, now)
  assert.equal(g.title, '写书')
  assert.equal(g.metric, null)
  assert.equal(g.cadence.length, 0)
  assert.equal(g.status, 'active')
  assert.equal(cleanGoal({ title: '' }), null)
})

test('status: metric vs time, weekly pace, stall after 7 quiet days', () => {
  const g = ip({ lastProgressAt: now - 2 * day })
  const s = goalStatus(g, now)
  assert.ok(Math.abs(s.timeRatio - 21 / 90) < 0.01)
  assert.ok(Math.abs(s.metricRatio - 1140 / 9000) < 0.01)
  assert.equal(s.stalled, false)
  assert.equal(s.weekNo, 4)
  const quiet = goalStatus(ip({ lastProgressAt: now - 8 * day }), now)
  assert.equal(quiet.stalled, true)
  assert.equal(quiet.idleDays, 8)
})

test('checking an item counts toward this week and resets the stall clock and nudges', () => {
  const g = ip({ lastProgressAt: now - 9 * day, nudges: 2 })
  applyProgress(g, { kind: 'check', item: '发 1 条抖音口播' }, now)
  applyProgress(g, { kind: 'metric', value: 2300 }, now)
  const s = goalStatus(g, now)
  assert.equal(s.counts[0].done, 1)
  assert.equal(g.metric.current, 2300)
  assert.equal(s.stalled, false)
  assert.equal(g.nudges, 0)
  // Last week's checks do not count this week.
  const old = ip(); old.log.push({ at: weekStart(now) - day, kind: 'check', item: '发 1 条抖音口播', text: '', value: null })
  assert.equal(goalStatus(old, now).counts[0].done, 0)
})

test('checklist: short cadence items plus todos saved for the goal; done-today items stay ticked', () => {
  const g = ip()
  applyProgress(g, { kind: 'check', item: '回复 10 条评论' }, now)
  const memos = [
    { id: 'm1', title: '写「冷萃 3 个参数」口播', goalId: g.id, done: false },
    { id: 'm2', title: '别的事', done: false },
    { id: 'm3', title: '昨天做完的', goalId: g.id, done: true, doneAt: now - 2 * day },
  ]
  const list = checklistFor(g, memos, now)
  assert.deepEqual(list.map((i) => i.label), ['发 1 条抖音口播', '回复 10 条评论', '写「冷萃 3 个参数」口播'])
  assert.equal(list[1].checked, true)
  assert.equal(list[0].note, '本周 0/5')
})

test('nudges: stalled or behind; then after 2 days; then weekly', () => {
  const g = ip({ lastProgressAt: now - 8 * day })
  const first = nudgeFor(g, now)
  assert.equal(first.kind, 'stalled')
  g.nudges = 1; g.lastNudgeAt = now
  assert.equal(nudgeFor(g, now + day), null)
  assert.ok(nudgeFor(g, now + 2 * day + 1))
  g.nudges = 2; g.lastNudgeAt = now
  assert.equal(nudgeFor(g, now + 3 * day), null)
  assert.ok(nudgeFor(g, now + 7 * day + 1))
  const paused = ip({ lastProgressAt: now - 30 * day, status: 'paused' })
  assert.equal(nudgeFor(paused, now), null)
})

test('a suggestion needs all five parts; the digest carries numbers', () => {
  assert.equal(cleanSuggestion({ what: '写口播', amount: '1 条 45 秒', why: '收藏率 2.4 倍', expect: '本周 3/5' }), null)
  assert.ok(cleanSuggestion({ what: '写口播', amount: '1 条 45 秒', why: '收藏率 2.4 倍', expect: '本周 3/5', doneWhen: '发出去' }))
  const text = goalDigest(ip(), now)
  assert.match(text, /粉丝 2140\/10000粉/)
  assert.match(text, /发 1 条抖音口播 本周 0\/5/)
})

test('long-horizon dates', async () => {
  const { parseGoalDue } = await import('../src/goals.js')
  const base = new Date(2026, 10, 15, 10).getTime()
  const d = (t) => new Date(parseGoalDue(t, base)).toLocaleDateString('zh-CN')
  assert.equal(d('三个月后'), '2027/2/15')
  assert.equal(d('3个月'), '2027/2/15')
  assert.equal(d('100天'), '2027/2/23')
  assert.equal(d('半年'), '2027/5/15')
  assert.equal(d('两周内'), '2026/11/29')
  assert.equal(d('年底'), '2026/12/31')
  assert.equal(parseGoalDue('看情况', base), null)
})

test('what the user says matches the cadence item they meant', async () => {
  const { matchCadence } = await import('../src/goals.js')
  const g = ip()
  assert.equal(matchCadence(g, '发了一条抖音口播'), '发 1 条抖音口播')
  assert.equal(matchCadence(g, '回复了十条评论'), '回复 10 条评论')
  assert.equal(matchCadence(g, '去健身房'), '')
})

test('a goal set today is not behind; pace counts only from the start', () => {
  const fresh = ip({ startAt: now - 3_600_000, lastProgressAt: now - 3_600_000 })
  const s = goalStatus(fresh, now)
  assert.equal(s.behind, false)
  assert.ok(s.paceGap <= 0.2)
  // Started Monday, it is Wednesday noon, nothing done: behind.
  const monday = ip({ startAt: weekStart(now), lastProgressAt: weekStart(now) })
  assert.equal(goalStatus(monday, now).behind, true)
})

test('rhythm: morning once between 9 and 21, evening once after 21, weekly on Sunday evening', async () => {
  const { rhythmDue, nudgeLine } = await import('../src/goals.js')
  const r = { morningAt: 0, eveningAt: 0, weeklyAt: 0, times: { morning: 9, evening: 21 } }
  const at = (h, dayOffset = 0) => new Date(2026, 10, 15 + dayOffset, h, 5).getTime() // 15 Nov 2026 is a Sunday
  assert.deepEqual(rhythmDue(r, at(7)), [])
  assert.deepEqual(rhythmDue(r, at(11)), ['morning'])
  assert.deepEqual(rhythmDue({ ...r, morningAt: at(11) }, at(15)), [])
  assert.deepEqual(rhythmDue({ ...r, morningAt: at(11) }, at(21)), ['evening', 'weekly'])
  assert.deepEqual(rhythmDue({ ...r, morningAt: at(11), eveningAt: at(21), weeklyAt: at(21) }, at(22)), [])
  assert.deepEqual(rhythmDue({ ...r, morningAt: at(11), eveningAt: at(21), weeklyAt: at(21) }, at(21, 1)), ['evening'])
  const g = ip({ lastProgressAt: now - 9 * 86_400_000 })
  applyProgress(g, { kind: 'check', item: '发 1 条抖音口播' }, now - 10 * 86_400_000)
  g.lastProgressAt = now - 9 * 86_400_000
  const line = nudgeLine(g, { kind: 'stalled', idleDays: 9, status: goalStatus(g, now) }, now)
  assert.match(line, /已经 9 天没动了/)
  assert.match(line, /你之前已经做到过 1 次/)
})
