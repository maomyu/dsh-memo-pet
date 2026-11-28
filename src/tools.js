import { defineTool } from '@deepseek-ai/dsh-tools'

const textOutput = {
  schema: { type: 'string' },
  render: (args, value) => [{ type: 'text', text: String(value ?? '') }],
}

const OPS = ['list', 'add', 'done', 'reopen', 'update', 'remove', 'export']

/**
 * One tool, seven operations. It is reachable from the pet conversation and
 * from every ordinary conversation, so "记一下…" works wherever the user is.
 */
export function createMemoTool(pet) {
  return defineTool({
    name: 'memo_pet',
    description:
      '读写用户的备忘（备忘录住在「备忘精灵」插件里，宠物阿墨负责提醒）。op=list 查看，add 新增，done 完成，reopen 恢复，update 改标题/标签/时间，remove 删除，export 导出成可复制的清单。用户说「记一下」「备忘」「提醒我」「把这件事记上」「我今天要做完什么」时用它。新增前不需要再问一遍，写完回一句记下了即可。',
    parameters: {
      op: {
        type: 'string',
        enum: OPS,
        description: '要做的操作。',
      },
      text: {
        type: 'string',
        description: 'op=add 时的原始句子，例如「周五前把方案发出去 #工作」。日期和 #标签 会从这句话里读出来。',
      },
      id: {
        type: 'string',
        description: 'op=done/reopen/update/remove 时的备忘 id；也可以用序号（从 1 开始）代替，序号取自最近一次 list。',
      },
      title: {
        type: 'string',
        description: 'op=update 时的新标题。',
      },
      tags: {
        type: 'array',
        items: { type: 'string' },
        description: 'op=update/add 时的标签，最多 6 个。',
      },
      due: {
        type: 'string',
        description: 'op=update 时的截止时间，写中文即可，例如「明天 18:00」「3月14日」。留空表示去掉时间。',
      },
      done: {
        type: 'boolean',
        description: 'op=list 时只看已完成（true）或只看未完成（false）。',
      },
      query: {
        type: 'string',
        description: 'op=list 时的搜索词。',
      },
    },
    output: textOutput,
    async execute(args) {
      try {
        return await pet.runTool(args ?? {})
      } catch (error) {
        return `没能完成：${error?.message ?? error}`
      }
    },
  })
}

const FOLLOW_OPS = ['list', 'follow', 'update', 'progress', 'pause', 'resume', 'stop', 'restore', 'suggest', 'todo', 'tick']

/**
 * 交给阿墨跟进：长期目标，由用户本人在之后几天几周里完成。
 * Deliberately not called "goal": DSH's own create_goal makes the AI in this
 * conversation keep working. The descriptions say which is which.
 */
export function createFollowTool(pet) {
  return defineTool({
    name: 'pet_follow',
    description: [
      '「交给阿墨跟进」：管理用户本人要在之后几天、几周、几个月里完成的长期目标（例如「三个月涨到 1 万粉」「每周发 5 条」），由备忘精灵阿墨每天看进度、给建议、问用户做了没有。',
      '用户说「交给阿墨跟进」「让阿墨盯着」「这个持续跟进」「不用跟了」「今天做了……」时用它。',
      '和对话目标（create_goal）不是一回事：create_goal 是让 AI 在这个对话里一口气做完的事；人自己去做、要长期提醒的事用 pet_follow。拿不准时先问用户是谁去做。',
      'op=follow 新建：title 必填；有可量化指标填 metric，有固定节奏填 cadence，有截止时间填 due；方案正文（或要点）填 plan，并在 keywords 里写 2–5 个能在大脑里找到这份方案的词。',
      'op=progress 记进度：item 写做了哪一项（对应 cadence 的 action），或 value 写指标当前值，或 text 记一句。',
      'op=suggest 保存今天的建议：每条必须有 what/amount/why/expect/doneWhen 五项，缺一项不会显示。why 里要引用一个具体数字作依据。',
      'op=tick 用户在手机上回复勾选单时用：reply 填用户的原话（「1 3」「全做了」「都没做」）。',
      'op=todo 把一条建议存成待办（不替用户去做）。op=pause/resume/stop/restore 暂停、恢复、停止跟进、恢复已停止的。',
    ].join(''),
    parameters: {
      op: { type: 'string', enum: FOLLOW_OPS, description: '要做的操作。' },
      reply: { type: 'string', description: 'tick：用户回复勾选单的原话。' },
      id: { type: 'string', description: '目标 id；只有一个在跟的目标时可省略，也可以写目标标题里的几个字。' },
      title: { type: 'string', description: 'follow/update：目标一句话，例如「个人 IP · 三个月 1 万粉」。' },
      why: { type: 'string', description: 'follow/update：为什么做、出自哪个方案。' },
      plan: { type: 'string', description: 'follow/update：方案正文或要点（里程碑、节奏、选题方向）。' },
      keywords: { type: 'array', items: { type: 'string' }, description: 'follow/update：在大脑里找这份方案用的关键词。' },
      metric: {
        type: 'object', additionalProperties: false, description: 'follow/update：可量化指标。',
        properties: { label: { type: 'string', description: '例如「粉丝」' }, unit: { type: 'string', description: '例如「粉」' }, target: { type: 'number', description: '目标值' }, start: { type: 'number', description: '起点值' }, current: { type: 'number', description: '当前值' } },
      },
      cadence: {
        type: 'array', description: 'follow/update：固定节奏，晚上的勾选单按它来问。',
        items: { type: 'object', additionalProperties: false, properties: { action: { type: 'string', description: '做一次是什么，数量写进动作里，例如「发 1 条抖音口播」「回复 10 条评论」' }, times: { type: 'number', description: '每个周期做几次这个动作。「每天回复 10 条评论」是 action=回复 10 条评论、times=1、per=day；「每周发 5 条」是 action=发 1 条、times=5、per=week' }, per: { type: 'string', enum: ['day', 'week'], description: '每天或每周' } } },
      },
      due: { type: 'string', description: 'follow/update：截止时间，中文即可，例如「2027年2月15日」「三个月后」。' },
      item: { type: 'string', description: 'progress：做了哪一项。' },
      value: { type: 'number', description: 'progress：指标当前值。' },
      text: { type: 'string', description: 'progress：一句话进展；todo：待办的标题。' },
      suggestions: {
        type: 'array', description: 'suggest：今天的建议，最多 3 条。',
        items: { type: 'object', additionalProperties: false, properties: {
          what: { type: 'string', description: '做什么，一个具体动作' }, amount: { type: 'string', description: '多少：数量、时长或截止时间' },
          why: { type: 'string', description: '为什么，引用一个数字作依据' }, expect: { type: 'string', description: '做完后目标的哪个数变成多少' }, doneWhen: { type: 'string', description: '怎么算做完' },
        } },
      },
    },
    output: textOutput,
    async execute(args, exec) {
      try {
        return await pet.runFollow(args ?? {}, exec)
      } catch (error) {
        return `没能完成：${error?.message ?? error}`
      }
    },
  })
}
