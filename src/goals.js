/**
 * 推动者：用户交给阿墨跟进的长期目标（插件规划/13a）。
 *
 * Pure functions only: the host stores goals in state.json, the panel and the
 * tool render them, the scheduled check-ins (step 2) read the same shape.
 *
 * A goal is something the user does over days or weeks. It is never the DSH
 * conversation goal (create_goal), which makes an AI keep working in one chat.
 */

export const GOAL_LIMITS = { goals: 30, title: 120, plan: 6000, items: 12, log: 400, note: 300 }
export const STALL_DAYS = 7
export const BEHIND_RATIO = 0.2

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const num = (v) => (Number.isFinite(v) ? Number(v) : null)
const day = 86_400_000

/** A measurable target: "10000 粉", "每周 5 条". Optional. */
export function cleanMetric(raw) {
  if (!raw || typeof raw !== 'object') return null
  const label = str(raw.label, 40)
  const target = num(raw.target)
  if (!label || target === null || target <= 0) return null
  return { label, unit: str(raw.unit, 12), target, start: num(raw.start) ?? 0, current: num(raw.current) ?? num(raw.start) ?? 0 }
}

/** A recurring action the evening checklist asks about: "发 1 条抖音" × 5 / 周. */
export function cleanCadence(raw) {
  if (!raw || typeof raw !== 'object') return null
  const action = str(raw.action, 60)
  const times = Math.round(num(raw.times) ?? 0)
  const per = raw.per === 'day' ? 'day' : 'week'
  if (!action || times < 1 || times > 50) return null
  return { action, times, per }
}

export function cleanGoal(raw, now = Date.now()) {
  if (!raw || typeof raw !== 'object') return null
  const title = str(raw.title, GOAL_LIMITS.title)
  if (!title) return null
  const id = str(raw.id, 64) || `g_${now.toString(36)}_${Math.random().toString(36).slice(2, 7)}`
  const status = ['active', 'paused', 'done', 'archived'].includes(raw.status) ? raw.status : 'active'
  const cadence = (Array.isArray(raw.cadence) ? raw.cadence : []).map(cleanCadence).filter(Boolean).slice(0, 6)
  const origin = raw.origin && typeof raw.origin === 'object' ? {
    sessionId: str(raw.origin.sessionId, 120), projectId: str(raw.origin.projectId, 120), projectTitle: str(raw.origin.projectTitle, 80),
  } : { sessionId: '', projectId: '', projectTitle: '' }
  const log = (Array.isArray(raw.log) ? raw.log : []).map((e) => e && typeof e === 'object' ? {
    at: num(e.at) ?? now, kind: ['check', 'metric', 'note', 'plan', 'status'].includes(e.kind) ? e.kind : 'note',
    text: str(e.text, GOAL_LIMITS.note), value: num(e.value), item: str(e.item, 60),
  } : null).filter(Boolean).slice(-GOAL_LIMITS.log)
  return {
    id, title, status,
    why: str(raw.why, 300),
    plan: str(raw.plan, GOAL_LIMITS.plan),
    planSources: (Array.isArray(raw.planSources) ? raw.planSources : []).map((s) => s && typeof s === 'object' ? {
      projectId: str(s.projectId, 120), path: str(s.path, 300), title: str(s.title, 120),
    } : null).filter((s) => s && s.path).slice(0, 8),
    keywords: (Array.isArray(raw.keywords) ? raw.keywords : []).map((k) => str(k, 30)).filter(Boolean).slice(0, 8),
    metric: cleanMetric(raw.metric),
    cadence,
    startAt: num(raw.startAt) ?? now,
    dueAt: num(raw.dueAt),
    origin,
    log,
    lastProgressAt: num(raw.lastProgressAt) ?? num(raw.startAt) ?? now,
    nudges: Math.max(0, Math.round(num(raw.nudges) ?? 0)),
    lastNudgeAt: num(raw.lastNudgeAt) ?? 0,
    archivedAt: status === 'archived' ? (num(raw.archivedAt) ?? now) : null,
    createdAt: num(raw.createdAt) ?? now,
    updatedAt: num(raw.updatedAt) ?? now,
  }
}

/** Monday 00:00 of the week containing `now`, local time. */
export function weekStart(now = Date.now()) {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  const back = (d.getDay() + 6) % 7
  return d.getTime() - back * day
}
export function dayStart(now = Date.now()) {
  const d = new Date(now); d.setHours(0, 0, 0, 0); return d.getTime()
}

/** How many times each cadence item was checked in its current period. */
export function cadenceCounts(goal, now = Date.now()) {
  return goal.cadence.map((c) => {
    const from = c.per === 'day' ? dayStart(now) : weekStart(now)
    const done = goal.log.filter((e) => e.kind === 'check' && e.item === c.action && e.at >= from).length
    return { ...c, done, from }
  })
}

/**
 * Where a goal stands. Everything the panel shows and the nudges decide on.
 *   timeRatio   share of the planned time used (needs dueAt)
 *   metricRatio share of the metric reached
 *   weekRatio   cadence done this period vs. how much of the period has passed
 */
export function goalStatus(goal, now = Date.now()) {
  const span = goal.dueAt && goal.dueAt > goal.startAt ? goal.dueAt - goal.startAt : null
  const timeRatio = span ? Math.min(1, Math.max(0, (now - goal.startAt) / span)) : null
  const m = goal.metric
  const metricRatio = m ? Math.max(0, Math.min(1, (m.current - m.start) / Math.max(1e-9, m.target - m.start))) : null
  const counts = cadenceCounts(goal, now)
  // Pace only counts from when following started: a goal set on Sunday is not behind for that week.
  const wk = Math.max(weekStart(now), goal.startAt), dy = Math.max(dayStart(now), goal.startAt)
  const weekElapsed = Math.min(1, Math.max(0, (now - wk) / (weekStart(now) + 7 * day - wk || 1)) * ((weekStart(now) + 7 * day - wk) / (7 * day)))
  const dayElapsed = Math.min(1, Math.max(0, (now - dy) / day))
  let need = 0, got = 0
  for (const c of counts) { const share = c.per === 'day' ? dayElapsed : weekElapsed; need += c.times * share; got += Math.min(c.done, c.times) }
  const cadenceRatio = counts.length ? got / Math.max(1e-9, counts.reduce((n, c) => n + c.times, 0)) : null
  const paceGap = counts.length ? (need - got) / Math.max(1e-9, counts.reduce((n, c) => n + c.times, 0)) : null
  const metricGap = timeRatio !== null && metricRatio !== null ? timeRatio - metricRatio : null
  const idleDays = Math.floor((now - (goal.lastProgressAt || goal.startAt)) / day)
  const stalled = goal.status === 'active' && idleDays >= STALL_DAYS
  const young = now - goal.startAt < day
  const behind = goal.status === 'active' && !young && ((paceGap !== null && paceGap > BEHIND_RATIO) || (metricGap !== null && metricGap > BEHIND_RATIO))
  const weekNo = Math.floor((now - weekStart(goal.startAt)) / (7 * day)) + 1
  return { timeRatio, metricRatio, cadenceRatio, paceGap, metricGap, idleDays, stalled, behind, weekNo, counts }
}

/** Record that something happened. Any real progress resets the stall clock. */
export function applyProgress(goal, entry, now = Date.now()) {
  const e = { at: now, kind: entry.kind, text: str(entry.text, GOAL_LIMITS.note), value: num(entry.value), item: str(entry.item, 60) }
  goal.log.push(e)
  if (goal.log.length > GOAL_LIMITS.log) goal.log.splice(0, goal.log.length - GOAL_LIMITS.log)
  if (e.kind === 'metric' && goal.metric && e.value !== null) goal.metric.current = e.value
  if (e.kind === 'check' || e.kind === 'metric' || (e.kind === 'note' && entry.progress)) {
    goal.lastProgressAt = now
    goal.nudges = 0
  }
  goal.updatedAt = now
  return goal
}

/**
 * Tonight's checklist for one goal: each cadence item still short this period,
 * plus todos saved from suggestions that belong to the goal. Items already
 * checked today are pre-ticked so the user only confirms.
 */
export function checklistFor(goal, memos = [], now = Date.now()) {
  const today = dayStart(now)
  const items = []
  for (const c of cadenceCounts(goal, now)) {
    const doneToday = goal.log.some((e) => e.kind === 'check' && e.item === c.action && e.at >= today)
    if (c.done >= c.times && !doneToday) continue
    items.push({ key: `c:${c.action}`, kind: 'cadence', label: c.action, note: `${c.per === 'day' ? '今天' : '本周'} ${c.done}/${c.times}`, checked: doneToday })
  }
  for (const m of memos) {
    if (m.goalId !== goal.id || m.removedAt) continue
    if (m.done && (m.doneAt ?? 0) < today) continue
    items.push({ key: `m:${m.id}`, kind: 'todo', label: m.title, note: m.dueAt ? '待办' : '待办', checked: m.done, memoId: m.id })
  }
  return items.slice(0, GOAL_LIMITS.items)
}

/**
 * Should the pet speak up about this goal now? Stalled or behind; once on the
 * day, once more after 2 days without a response, then weekly. Quiet hours are
 * the caller's business (same as memo reminders).
 */
export function nudgeFor(goal, now = Date.now()) {
  const s = goalStatus(goal, now)
  if (!(s.stalled || s.behind)) return null
  const since = now - (goal.lastNudgeAt || 0)
  const wait = goal.nudges === 0 ? 0 : goal.nudges === 1 ? 2 * day : 7 * day
  if (since < wait) return null
  const kind = s.stalled ? 'stalled' : 'behind'
  return { goalId: goal.id, kind, idleDays: s.idleDays, status: s }
}

/** One plain-text block per goal for prompts and the tool. */
export function goalDigest(goal, now = Date.now()) {
  const s = goalStatus(goal, now)
  const pct = (r) => (r === null ? '—' : `${Math.round(r * 100)}%`)
  const lines = [`【${goal.title}】${goal.status === 'active' ? '' : `（${{ paused: '暂停', done: '已完成', archived: '已停止跟进' }[goal.status]}）`} id: ${goal.id}`]
  if (goal.why) lines.push(`为什么：${goal.why}`)
  if (goal.metric) lines.push(`指标：${goal.metric.label} ${goal.metric.current}/${goal.metric.target}${goal.metric.unit}（${pct(s.metricRatio)}）`)
  if (goal.dueAt) lines.push(`时间：已过 ${pct(s.timeRatio)}，截止 ${new Date(goal.dueAt).toLocaleDateString('zh-CN')}`)
  for (const c of s.counts) lines.push(`节奏：${c.action} ${c.per === 'day' ? '今天' : '本周'} ${c.done}/${c.times}`)
  lines.push(`第 ${s.weekNo} 周 · ${s.idleDays} 天没有新进展${s.stalled ? ' · 停滞' : s.behind ? ' · 落后' : ''}`)
  if (goal.origin.projectTitle) lines.push(`方案出自项目「${goal.origin.projectTitle}」`)
  if (goal.planSources.length) lines.push(`大脑里的方案：${goal.planSources.map((p) => p.title || p.path).join('、')}`)
  const recent = goal.log.slice(-5).map((e) => `${new Date(e.at).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })} ${e.kind === 'check' ? '做了' : e.kind === 'metric' ? '数值' : '记'}：${e.item || e.text}${e.value !== null ? ` = ${e.value}` : ''}`)
  if (recent.length) lines.push('最近：' + recent.join('；'))
  return lines.join('\n')
}

/** A suggestion is only shown when it carries all five parts. */
export function cleanSuggestion(raw) {
  if (!raw || typeof raw !== 'object') return null
  const s = {
    what: str(raw.what, 120), amount: str(raw.amount, 60), why: str(raw.why, 200),
    expect: str(raw.expect, 120), doneWhen: str(raw.doneWhen, 120),
  }
  return Object.values(s).every(Boolean) ? s : null
}

const CN = { 零: 0, 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 半: 0.5 }
const cnNum = (t) => {
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t)
  if (t === '十') return 10
  if (t.startsWith('十')) return 10 + (CN[t[1]] ?? 0)
  if (t.endsWith('十')) return (CN[t[0]] ?? 0) * 10
  if (t.length === 3 && t[1] === '十') return (CN[t[0]] ?? 0) * 10 + (CN[t[2]] ?? 0)
  return CN[t] ?? null
}

/** Long-horizon dates for goals: "三个月后", "半年", "100 天", "月底", "年底"; else the memo parser. */
export function parseGoalDue(text, now = Date.now(), fallback = () => null) {
  const raw = String(text ?? '').trim()
  if (!raw) return null
  const m = /(\d+(?:\.\d+)?|[零一两二三四五六七八九十半]{1,3})\s*个?\s*(天|日|周|星期|礼拜|月|年)(?:后|以后|之后|内)?/.exec(raw)
  if (m) {
    const n = cnNum(m[1])
    if (n !== null && n > 0) {
      const d = new Date(now); d.setHours(23, 59, 0, 0)
      if (m[2] === '天' || m[2] === '日') d.setDate(d.getDate() + Math.round(n))
      else if (/周|星期|礼拜/.test(m[2])) d.setDate(d.getDate() + Math.round(n * 7))
      else if (m[2] === '月') { d.setMonth(d.getMonth() + Math.floor(n)); if (n % 1) d.setDate(d.getDate() + 15) }
      else { d.setFullYear(d.getFullYear() + Math.floor(n)); if (n % 1) d.setMonth(d.getMonth() + 6) }
      return d.getTime()
    }
  }
  if (/月底|这个月底|本月底/.test(raw)) { const d = new Date(now); d.setMonth(d.getMonth() + 1, 0); d.setHours(23, 59, 0, 0); return d.getTime() }
  if (/年底|今年底/.test(raw)) { const d = new Date(now); d.setMonth(11, 31); d.setHours(23, 59, 0, 0); return d.getTime() }
  return fallback(raw, now)
}

/** "发了一条抖音口播" ≈ "发 1 条抖音口播": the cadence item the user meant, or ''. */
export function matchCadence(goal, said) {
  const norm = (t) => String(t ?? '').replace(/[一壹]/g, '1').replace(/[两二]/g, '2').replace(/三/g, '3').replace(/[了过完好已\s，。,.!！]/g, '').toLowerCase()
  const s = norm(said)
  if (!s) return ''
  let best = '', score = 0
  for (const c of goal.cadence) {
    const a = norm(c.action)
    if (a === s || s.includes(a) || a.includes(s)) return c.action
    const set = new Set(a)
    const common = [...new Set(s)].filter((ch) => set.has(ch)).length
    const ratio = common / Math.max(set.size, 1)
    if (ratio > score) { score = ratio; best = c.action }
  }
  return score >= 0.6 ? best : ''
}

/**
 * What the daily rhythm should do now. Called every minute by the host while
 * DSH is open; each moment fires at most once a day (weekly once a week).
 * Missed moments are not replayed: if DSH opens at 11:00, the morning still
 * runs once; the evening only after its hour.
 */
export function rhythmDue(rhythm, now = Date.now()) {
  const d = new Date(now)
  const today = dayStart(now)
  const hour = d.getHours()
  const out = []
  if (hour >= rhythm.times.morning && hour < rhythm.times.evening && rhythm.morningAt < today) out.push('morning')
  if (hour >= rhythm.times.evening && rhythm.eveningAt < today) out.push('evening')
  if (d.getDay() === 0 && hour >= rhythm.times.evening && rhythm.weeklyAt < weekStart(now)) out.push('weekly')
  return out
}

/** What the pet says when it pops up for a moment. Short; the panel has the detail. */
export function rhythmLine(kind, goals, now = Date.now()) {
  const active = goals.filter((g) => g.status === 'active')
  if (!active.length) return ''
  if (kind === 'morning') return active.length === 1 ? `「${active[0].title}」今天的建议好了，看一眼？` : `${active.length} 个目标今天的建议好了。`
  if (kind === 'evening') {
    const open = active.reduce((n, g) => n + checklistFor(g, [], now).filter((i) => !i.checked).length, 0)
    return open ? `今天做了吗？有 ${open} 项等你勾。` : '今天的都勾完了，干得好。'
  }
  if (kind === 'weekly') return '这周复盘好了：做了多少、差多少、下周重点。'
  return ''
}

/** The pep line for a nudge: specific, never generic. */
export function nudgeLine(goal, nudge, now = Date.now()) {
  const s = nudge.status
  const best = goal.log.filter((e) => e.kind === 'check').length
  const left = s.counts.map((c) => Math.max(0, c.times - c.done)).reduce((a, b) => a + b, 0)
  const step = goal.cadence[0]?.action ? `今天只要${goal.cadence[0].action}` : '今天只做最小的一步'
  if (nudge.kind === 'stalled') return `「${goal.title}」已经 ${nudge.idleDays} 天没动了。${step}，就算重新上路${best ? `——你之前已经做到过 ${best} 次` : ''}。`
  return `「${goal.title}」${left ? `本周还差 ${left} 项` : '比计划慢了一点'}。${step}，这周还来得及。`
}
