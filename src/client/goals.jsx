/**
 * 推动者 · 面板里的「目标」页签和首次打开的环境检查（插件规划/13a）。
 */
import React, { useEffect, useState } from 'react'
import { Icon } from './shared.jsx'

const pct = (r) => (r === null || r === undefined ? null : Math.round(r * 100))
const fmt = (n) => (Number.isFinite(n) ? (Math.abs(n) >= 10000 ? `${(n / 10000).toFixed(n % 10000 ? 1 : 0)} 万` : n.toLocaleString('zh-CN')) : '—')

/** First open: what is installed, what each piece adds, and the DS Bot choice. */
export function SetupCard({ env, onDone, onDecline }) {
  const rows = [
    ['brain', '大脑', '从项目里读方案和资料，建议有依据', '没装：你把方案贴给阿墨，它只用贴过来的内容'],
    ['desk', '自媒体工作台 · 爆款雷达', '已发布的排期、作品数据、选题自动算作进度', '没装：进度靠勾选单和你报的数'],
      ]
  return (
    <div className="mp-setup" role="group" aria-label="阿墨的准备">
      <div className="mp-setup-head">
        <b>阿墨可以帮你跟进长期目标</b>
        <small>在任何对话里说「这个交给阿墨跟进」。先看看你装了什么：</small>
      </div>
      <ul className="mp-setup-list">
        {rows.map(([key, label, yes, no]) => {
          const on = key === 'desk' ? env.desk || env.radar : env[key]
          return (
            <li key={key} data-on={on ? '1' : '0'}>
              <span className="mp-setup-mark">{on ? <Icon name="check" size={11} /> : '·'}</span>
              <div><b>{label}</b><small>{on ? yes : no}</small></div>
            </li>
          )
        })}
      </ul>
      <p className="mp-setup-note">早上给建议、晚上问你做了没有、停滞了会来催。连上 DS Bot 后，你不在电脑前时这些会发到微信，在微信里回数字就能勾选。</p>
      <div className="mp-setup-acts"><button type="button" className="mp-setup-primary" onClick={() => onDone('ok')}>知道了</button></div>
    </div>
  )
}

/** The phone channel: pick the DS Bot that 阿墨 speaks through, when to use it, and what went out. */
export function PhoneCard({ env, api, onChanged }) {
  const bot = env.bot ?? {}
  const loop = env.loop ?? { im: { mode: 'away' }, sentToday: 0, waiting: 0, recent: [] }
  const [roster, setRoster] = useState(null)
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState('')
  const connected = bot.status === 'connected'
  const load = () => api({ op: 'bot/roster' }).then(setRoster).catch(() => setRoster({ installed: false, bots: [] }))
  useEffect(() => { if (open && !roster) load() }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const act = async (key, input, done) => {
    setBusy(key); setNote('')
    try { await api(input); if (done) setNote(done); onChanged?.() } catch (e) { setNote(e?.message || '没有成功。') } finally { setBusy('') }
  }
  const MODES = [['away', '没看到再发', `电脑上 ${loop.im.awayMinutes ?? 10} 分钟没理会，才发到微信`], ['always', '每次都发', '电脑和微信同时收到'], ['off', '先不发', '保持连接，但不往微信发']]
  return (
    <section className="mp-phone" data-on={connected ? '1' : '0'}>
      <header className="mp-phone-head">
        <span className="mp-phone-dot" aria-hidden="true" />
        <div>
          <b>{connected ? `已连到微信 · 经「${bot.name || 'DS Bot'}」` : '发到微信'}</b>
          <small>{connected ? `今天发了 ${loop.sentToday} 条${loop.waiting ? `，${loop.waiting} 条在等` : ''} · 一天最多 ${loop.im.perDay ?? 4} 条，夜里不发` : '不在电脑前也能收到提醒，在微信里回数字就能勾选。需要 DS Bot 里有一个接了微信的机器人。'}</small>
        </div>
        <button type="button" className="mp-phone-toggle" onClick={() => setOpen(v => !v)}>{open ? '收起' : connected ? '设置' : '连接'}</button>
      </header>
      {open ? (
        <div className="mp-phone-body">
          {connected ? (
            <>
              <div className="mp-phone-modes" role="radiogroup" aria-label="什么时候发到微信">
                {MODES.map(([id, label, hint]) => (
                  <button key={id} type="button" role="radio" aria-checked={loop.im.mode === id} data-on={loop.im.mode === id ? '1' : '0'} disabled={Boolean(busy)} onClick={() => act('mode', { op: 'bot/mode', mode: id })}>
                    <b>{label}</b><small>{hint}</small>
                  </button>
                ))}
              </div>
              {loop.recent?.length ? (
                <ul className="mp-phone-log">
                  {loop.recent.map(m => (
                    <li key={m.id}><span>{m.line}</span><small data-s={m.im}>{{ sent: '已发微信', queued: '等着发', skipped: m.why || '没发', failed: m.why || '没发成' }[m.im]}</small></li>
                  ))}
                </ul>
              ) : null}
              <div className="mp-phone-acts">
                <button type="button" disabled={Boolean(busy)} onClick={() => act('test', { op: 'bot/test' }, '已交给机器人，看看微信有没有收到。')}>{busy === 'test' ? '正在发…' : '发一条测试'}</button>
                <button type="button" className="mp-phone-quiet" disabled={Boolean(busy)} onClick={() => act('off', { op: 'bot/disconnect' })}>断开</button>
              </div>
            </>
          ) : !roster ? <p className="mp-phone-note">正在看 DS Bot 里有哪些机器人…</p>
            : !roster.installed ? <p className="mp-phone-note">还没有装 DS Bot，或者它还没建过机器人。装好并接上微信后再来连接。</p>
              : (
                <>
                  <p className="mp-phone-note">选一个机器人替阿墨传话。只有接了微信的才能选；阿墨的消息会出现在它和你的对话里。</p>
                  <ul className="mp-phone-bots">
                    {roster.bots.map(b => (
                      <li key={b.id}>
                        <div><b>{b.name}</b><small>{b.via.length ? `已接 ${b.via.join('、')}` : '还没接微信'}</small></div>
                        <button type="button" disabled={!b.via.length || Boolean(busy)} onClick={() => act('connect', { op: 'bot/connect', botId: b.id }, `已连接「${b.name}」。`)}>{b.via.length ? '用它' : '不能用'}</button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
          {note ? <p className="mp-phone-note" role="status">{note}</p> : null}
        </div>
      ) : null}
    </section>
  )
}

function Bar({ ratio, behind }) {
  const p = Math.max(0, Math.min(100, pct(ratio) ?? 0))
  return <span className="mp-goal-bar" data-behind={behind ? '1' : '0'}><i style={{ width: `${p}%` }} /></span>
}

function Suggestion({ s, onTodo, saved }) {
  return (
    <div className="mp-sug">
      <p className="mp-sug-what"><b>{s.what}</b>，{s.amount}。</p>
      <p className="mp-sug-why">依据：{s.why}；做完{s.expect}。</p>
      <div className="mp-sug-foot">
        <small>做完的标准：{s.doneWhen}</small>
        <button type="button" disabled={saved} onClick={() => onTodo(`${s.what}（${s.amount}）`)}>{saved ? '已存成待办' : '存成待办'}</button>
      </div>
    </div>
  )
}

function Checklist({ goal, onCheck, busy }) {
  const [picked, setPicked] = useState(() => new Set(goal.checklist.filter((i) => i.checked).map((i) => i.key)))
  const [value, setValue] = useState('')
  useEffect(() => { setPicked(new Set(goal.checklist.filter((i) => i.checked).map((i) => i.key))) }, [goal.checklist.map((i) => i.key + i.checked).join()]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!goal.checklist.length && !goal.metric) return null
  const changed = goal.checklist.some((i) => picked.has(i.key) !== i.checked) || value.trim() !== ''
  return (
    <div className="mp-tick">
      <span className="mp-eyebrow">今天做了吗</span>
      <ul>
        {goal.checklist.map((i) => (
          <li key={i.key}>
            <label data-on={picked.has(i.key) ? '1' : '0'}>
              <input type="checkbox" checked={picked.has(i.key)} disabled={i.checked}
                onChange={(e) => setPicked((p) => { const n = new Set(p); e.target.checked ? n.add(i.key) : n.delete(i.key); return n })} />
              <span className="mp-tick-box" aria-hidden="true"><Icon name="check" size={10} /></span>
              <span className="mp-tick-label">{i.label}</span>
              <small>{i.note}</small>
            </label>
          </li>
        ))}
      </ul>
      {goal.metric ? (
        <div className="mp-tick-metric">
          <span>{goal.metric.label}现在是</span>
          <input inputMode="numeric" placeholder={String(goal.metric.current)} value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d.]/g, ''))} />
          <span>{goal.metric.unit}</span>
        </div>
      ) : null}
      <button type="button" className="mp-tick-save" disabled={!changed || busy}
        onClick={() => onCheck(goal.id, [...picked].filter((k) => !goal.checklist.find((i) => i.key === k)?.checked), value ? Number(value) : undefined).then(() => setValue(''))}>
        记下进度
      </button>
    </div>
  )
}

function GoalCard({ goal, now, busy, onCheck, onTodo, onStatus, todos }) {
  const p = goal.progress
  const [menu, setMenu] = useState(false)
  const flag = goal.status === 'paused' ? '暂停中' : p.stalled ? `已停 ${p.idleDays} 天` : p.behind ? (p.paceGap !== null && p.paceGap > 0.2 ? `本周节奏落后 ${pct(p.paceGap)}%` : `进度落后时间 ${pct(p.metricGap)}%`) : `第 ${p.weekNo} 周`
  const savedTitles = new Set(todos.map((m) => m.title))
  return (
    <article className="mp-goal" data-state={goal.status === 'paused' ? 'paused' : p.stalled ? 'stalled' : p.behind ? 'behind' : 'ok'}>
      <header className="mp-goal-head">
        <div>
          <b>{goal.title}</b>
          <small>{goal.origin?.projectTitle && goal.origin.projectTitle !== 'default-workspace' ? `项目：${goal.origin.projectTitle} · ` : ''}{flag}</small>
        </div>
        <button type="button" className="mp-icon" aria-label="更多" onClick={() => setMenu((v) => !v)}><Icon name="more" size={14} /></button>
        {menu ? (
          <div className="mp-goal-menu" onMouseLeave={() => setMenu(false)}>
            {goal.status === 'paused'
              ? <button type="button" onClick={() => { setMenu(false); onStatus(goal.id, 'resume') }}>继续跟进</button>
              : <button type="button" onClick={() => { setMenu(false); onStatus(goal.id, 'pause') }}>先暂停</button>}
            <button type="button" onClick={() => { setMenu(false); onStatus(goal.id, 'stop') }}>不再跟进</button>
          </div>
        ) : null}
      </header>
      {goal.metric ? (
        <div className="mp-goal-metric">
          <Bar ratio={p.metricRatio} behind={p.behind} />
          <span><b>{fmt(goal.metric.current)}</b> / {fmt(goal.metric.target)} {goal.metric.unit}</span>
          {p.timeRatio !== null ? <small>时间已过 {pct(p.timeRatio)}%</small> : null}
        </div>
      ) : null}
      {p.counts.length ? (
        <ul className="mp-goal-cadence">
          {p.counts.map((c) => (
            <li key={c.action}><span>{c.action}</span><b data-done={c.done >= c.times ? '1' : '0'}>{c.done}/{c.times}</b><small>{c.per === 'day' ? '今天' : '本周'}</small></li>
          ))}
        </ul>
      ) : null}
      {goal.nudge ? (
        <p className="mp-goal-nudge">
          {goal.nudge.kind === 'stalled'
            ? `已经 ${goal.nudge.idleDays} 天没有进展了。今天只做最小的一步也算数。`
            : `比计划慢了一些。今天补上一项，本周还来得及。`}
        </p>
      ) : null}
      {goal.suggestions?.length ? (
        <div className="mp-goal-sugs">
          <span className="mp-eyebrow">今天建议</span>
          {goal.suggestions.map((s, i) => <Suggestion key={i} s={s} saved={savedTitles.has(`${s.what}（${s.amount}）`)} onTodo={(text) => onTodo(goal.id, text)} />)}
        </div>
      ) : (
        <p className="mp-goal-hint">今天的建议还没出。在对话里说「阿墨，看看这个目标的进度」就会给你一条带数字的建议。</p>
      )}
      <Checklist goal={goal} busy={busy} onCheck={onCheck} />
    </article>
  )
}

export function GoalsView({ data, busy, onCheck, onTodo, onStatus, onSetupDone, onSetupDecline, api, onChanged }) {
  const goals = data.goals ?? []
  const now = data.now ?? Date.now()
  const env = data.env ?? {}
  const firstTime = !env.seenAt
  return (
    <div className="mp-goals">
      {firstTime ? <SetupCard env={env} onDone={onSetupDone} onDecline={onSetupDecline} /> : null}
      {api ? <PhoneCard env={env} api={api} onChanged={onChanged} /> : null}
      {goals.length ? goals.map((g) => (
        <GoalCard key={g.id} goal={g} now={now} busy={busy} onCheck={onCheck} onTodo={onTodo} onStatus={onStatus}
          todos={(data.memos ?? []).filter((m) => m.goalId === g.id)} />
      )) : (
        <div className="mp-empty mp-goals-empty">
          <p>还没有交给阿墨跟进的目标。</p>
          <p className="mp-goals-how">在任何对话里聊完方案后说一句：<br /><b>「这个方案交给阿墨跟进，三个月涨到 1 万粉，每周发 5 条」</b></p>
          <small>阿墨会记住是在哪个项目里聊的，以后从那里读方案、看进度。</small>
        </div>
      )}
      {(data.archived ?? []).length ? (
        <details className="mp-goals-archived">
          <summary>已停止跟进 {data.archived.length}</summary>
          <ul>{data.archived.map((g) => <li key={g.id}><span>{g.title}</span><button type="button" onClick={() => onStatus(g.id, 'restore')}>恢复</button></li>)}</ul>
        </details>
      ) : null}
    </div>
  )
}
