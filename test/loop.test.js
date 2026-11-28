import { test } from 'node:test'
import assert from 'node:assert/strict'
import { admit, bundleText, cleanLoop, decide, emptyLoop, enqueue, eventKey, imDue, lastChecklist, parsePicks, phoneText } from '../src/loop.js'
import { cleanGoal } from '../src/goals.js'
import { courierPrompt, readRoster } from '../src/dsbot.js'

const at = (h, m = 0) => { const d = new Date(2026, 10, 16, h, m, 0, 0); return d.getTime() }
const state = () => ({ memos: [], goals: [cleanGoal({ id: 'g1', title: '个人 IP', cadence: [{ action: '发 1 条抖音口播', times: 5, per: 'week' }, { action: '回复 10 条评论', times: 1, per: 'day' }], startAt: at(9) - 3 * 86_400_000 }, at(9))] })

test('the same clock moment is one event, and survives being saved and loaded', () => {
  const loop = emptyLoop()
  const now = at(21, 5)
  assert.ok(admit(loop, { key: eventKey.rhythm('evening', now), kind: 'evening' }, now))
  assert.equal(admit(loop, { key: eventKey.rhythm('evening', now + 60_000), kind: 'evening' }, now + 60_000), null)
  const again = cleanLoop(JSON.parse(JSON.stringify(loop)))
  assert.equal(again.inbox.length, 1)
  assert.equal(again.inbox[0].status, 'new', 'an event not yet handled is still waiting after a restart')
})

test('the evening checklist is numbered; a phone reply ticks by number; nothing to ask means silence', () => {
  const s = state(), loop = emptyLoop(), now = at(21, 5)
  const e = admit(loop, { key: eventKey.rhythm('evening', now), kind: 'evening' }, now)
  const said = decide(e, s, now)
  assert.deepEqual(said.items.map(i => `${i.n}. ${i.label}`), ['1. 发 1 条抖音口播', '2. 回复 10 条评论'])
  const msg = enqueue(loop, e, said, now)
  assert.match(phoneText(msg), /1\. 发 1 条抖音口播\n2\. 回复 10 条评论\n\n回复数字就算勾选/)
  assert.deepEqual(parsePicks('2', msg).map(i => i.key), ['c:回复 10 条评论'])
  assert.equal(parsePicks('1 2', msg).length, 2)
  assert.equal(parsePicks('全做了', msg).length, 2)
  assert.deepEqual(parsePicks('都没做', msg), [])
  assert.equal(parsePicks('7', msg), null, 'a number that is not on the list is not a tick')
  assert.equal(parsePicks('明天再说', msg), null)
  assert.equal(lastChecklist(loop, now + 3600_000).id, msg.id)
  // Ready together, sent as one: the plain line first, the checklist last.
  const nudge = { ...msg, id: 'n', kind: 'nudge', line: '「个人 IP」比计划慢了一点。', items: [] }
  assert.match(bundleText([msg, nudge]), /^「个人 IP」比计划慢了一点。\n\n[\s\S]*1\. 发 1 条抖音口播/)
  assert.equal(decide({ kind: 'evening' }, { memos: [], goals: [] }, now), null)
})

test('phone delivery: only when connected, after the away window, not in quiet hours, capped per day', () => {
  const s = state(), loop = emptyLoop(), now = at(9, 0)
  const e = admit(loop, { key: 'nudge:g1:x', kind: 'nudge', goalId: 'g1', text: '「个人 IP」已经 8 天没动了。' }, now)
  const msg = enqueue(loop, e, decide(e, s, now), now)
  assert.equal(imDue(loop, { connected: false, quiet: false, now: now + 3600_000 }).send.length, 0)
  assert.equal(imDue(loop, { connected: true, quiet: false, now: now + 5 * 60_000 }).send.length, 0, 'give the desktop ten minutes first')
  assert.equal(imDue(loop, { connected: true, quiet: true, now: now + 20 * 60_000 }).send.length, 0, 'quiet hours wait')
  assert.equal(imDue(loop, { connected: true, quiet: false, now: now + 20 * 60_000 }).send[0].id, msg.id)
  loop.im.mode = 'always'
  assert.equal(imDue(loop, { connected: true, quiet: false, now: now + 1000 }).send.length, 1)
  msg.ackAt = now + 2000
  assert.equal(imDue(loop, { connected: true, quiet: false, now: now + 20 * 60_000 }).skip[0].why, '已在电脑上看过')
  // the daily cap
  msg.ackAt = 0
  for (let i = 0; i < 4; i++) loop.outbox.push({ ...msg, id: 'sent' + i, key: 'k' + i, im: { status: 'sent', at: now + i, tries: 1, why: '' } })
  const capped = imDue(loop, { connected: true, quiet: false, now: now + 20 * 60_000 })
  assert.equal(capped.send.length, 0)
  assert.match(capped.skip[0].why, /今天已经发了 4 条/)
})

test('DS Bot roster: only bots with a paired chat can carry messages; the prompt asks for a word-for-word relay', async () => {
  const file = JSON.stringify({
    bots: { a: { id: 'a', name: '总管', sessionId: 's-a2' }, b: { id: 'b', name: '备忘' }, c: { id: 'c', name: '旧的', archivedAt: 1 } },
    im: { connections: { x: { platform: 'weixin', botId: 'a', paired: [{ id: 'u' }], chats: { k: { kind: 'direct' } } }, y: { platform: 'weixin', botId: 'b', paired: [], chats: { k: { kind: 'direct' } } } } },
  })
  const r = await readRoster('/home', async () => file)
  assert.deepEqual(r.bots, [{ id: 'a', name: '总管', sessionId: 's-a2', via: ['微信'] }, { id: 'b', name: '备忘', sessionId: 'b', via: [] }])
  assert.equal((await readRoster('/home', async () => { throw new Error('ENOENT') })).installed, false)
  const p = courierPrompt('今天做了吗？', { checklist: true })
  assert.match(p, /原样发给用户/)
  assert.match(p, /---\n今天做了吗？\n---/)
  assert.match(p, /pet_follow\(op="tick"/)
})
