/**
 * 微信通道：经 DS Bot 发到手机。
 *
 * DS Bot has no sending interface for other plugins. What it does do: every
 * reply a Bot writes in its own chat is forwarded to the IM chats bound to that
 * Bot, and whatever the user types there comes back into the same chat. So the
 * pet hands its message to a Bot the user picked and asks it to pass it on
 * word for word; a reply on the phone reaches that Bot, which has the pet's
 * tools (pet_follow / memo_pet) like every other conversation.
 *
 * Read-only on DS Bot's side: its roster file is only read to list Bots and
 * to see which of them has a connected IM chat. Nothing of DS Bot is changed.
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

const PLATFORM = { weixin: '微信', wecom: '企业微信', feishu: '飞书', lark: '飞书', telegram: 'Telegram', slack: 'Slack', discord: 'Discord', dingtalk: '钉钉' }

/** Bots and the IM chats that reach them. `home` is DSH_HOME. */
export async function readRoster(home, read = readFile) {
  let raw
  try { raw = JSON.parse(await read(join(home, 'bot', 'state.json'), 'utf8')) } catch { return { installed: false, bots: [] } }
  const list = Array.isArray(raw?.bots) ? raw.bots : Object.values(raw?.bots ?? {})
  const reach = new Map()
  for (const conn of Object.values(raw?.im?.connections ?? {})) {
    if (!(conn?.paired ?? []).length) continue
    for (const chat of Object.values(conn.chats ?? {})) {
      const botId = chat?.target?.botId ?? (chat?.kind === 'direct' ? conn.botId : undefined)
      if (!botId) continue
      const at = reach.get(botId) ?? []
      const label = PLATFORM[conn.platform] ?? String(conn.platform ?? 'IM')
      if (!at.includes(label)) at.push(label)
      reach.set(botId, at)
    }
  }
  const bots = list.filter((b) => b && typeof b.id === 'string' && !b.archivedAt).map((b) => ({
    id: b.id, name: String(b.name ?? '').slice(0, 40), sessionId: typeof b.sessionId === 'string' ? b.sessionId : b.id, via: reach.get(b.id) ?? [],
  }))
  return { installed: true, bots }
}

/** The message handed to the Bot. It is told to pass the text on unchanged and how to treat the answer. */
export function courierPrompt(text, { checklist = false } = {}) {
  return [
    '〔阿墨托你转告用户〕下面两条横线之间的文字，请原样发给用户：不改写、不加称呼、不加解释、不调用任何工具，你的整条回复就是这段文字。',
    '---',
    text,
    '---',
    checklist
      ? '用户之后如果只回数字（如「1 3」）、「全做了」或「都没做」，那是在回答上面的勾选单：用 pet_follow(op="tick", reply=用户的原话) 记下，再用一句话告诉用户记了什么。'
      : '用户之后如果回复和这条提醒有关的话（做完了、晚点再说、今天做了什么），用 memo_pet 或 pet_follow 记下，再用一句话确认。',
  ].join('\n')
}

/**
 * Hand one message to the Bot's chat. Uses the host's own session entry, the
 * same one DS Bot uses for a message typed by the user.
 */
export async function sendViaBot(ctx, bot, text, options = {}) {
  const controller = ctx.get?.('sessionController') ?? ctx.sessionController
  if (typeof controller?.prompt !== 'function') throw Object.assign(new Error('这个版本的 DSH 不能替插件往会话里发消息。'), { code: 'no-controller' })
  await controller.prompt({
    requestId: `memo-pet:${randomUUID()}`,
    sessionId: bot.sessionId,
    mode: 'queue',
    content: [{ type: 'text', text: courierPrompt(text, options) }],
  }, options.signal ?? AbortSignal.timeout(30_000))
}
