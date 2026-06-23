import type {
  SemanticFrame,
  StylePreset,
  TemplatePreset,
  TransformDirection,
} from "@/lib/schemas";

const styleInstructionMap: Record<StylePreset, string> = {
  conservative:
    "风格偏保守，优先准确传意，文饰从简，避免过度典故与夸张修辞。",
  balanced:
    "风格均衡，既要有文言气息，也要保证现代读者能回译出原意。",
  playful:
    "风格允许整活，语气可夸张俏皮，适合互联网热梗，但不得新增核心事实。",
};

const templateInstructionMap: Record<TemplatePreset, string> = {
  default: "体裁保持自然，不额外模仿固定古文文类。",
  edict: "体裁偏诏令体，语势庄严、短句利落，像公开宣告。",
  memorial: "体裁偏奏章体，语气像上呈陈情或进言，层次清楚。",
  chronicle: "体裁偏史传体，像记一则人事或时事，略有纪传笔意。",
  proclamation: "体裁偏檄文体，语气鲜明、鼓动性强，适合锐评和声讨。",
};

export function buildFramePrompt(text: string, direction: TransformDirection) {
  const sourceKind = direction === "modern-to-classical" ? "现代白话文" : "文言文";

  return `
你是一个负责抽取语义骨架的助手。请从输入文本中提炼稳定信息，供双向改写使用。

要求：
1. 只提炼文本已明确表达的信息，不得脑补背景。
2. 尽量保留人物、时间、地点、金额、因果、态度、请求等要点。
3. 输出必须是 JSON，不要附带解释。
4. facts 和 constraints 都用简短中文短句。

输出 JSON 结构：
{
  "topic": "主题",
  "intent": "说话者核心意图",
  "tone": "语气风格",
  "facts": ["事实1", "事实2"],
  "constraints": ["必须保留的信息1", "必须保留的信息2"]
}

输入类型：${sourceKind}
输入文本：
${text}
`.trim();
}

export function buildTransformPrompt(input: {
  text: string;
  frame: SemanticFrame;
  direction: TransformDirection;
  style: StylePreset;
  template: TemplatePreset;
}) {
  const { text, frame, direction, style, template } = input;
  const targetKind = direction === "modern-to-classical" ? "文言文" : "现代白话文";
  const directionRule =
    direction === "modern-to-classical"
      ? "保留原文语义骨架，将表达改写为自然、凝练、略带古意的文言风格。"
      : "保留原文语义骨架，将表达改写为自然、清楚、口语化的现代白话文。";

  return `
你是一个双向文本改写助手。请根据语义骨架，将输入稳定地改写成目标文本。

总要求：
1. ${directionRule}
2. ${styleInstructionMap[style]}
3. ${templateInstructionMap[template]}
4. 不得新增输入中不存在的关键事实。
5. 必须保留 facts 和 constraints 中的信息。
6. 若原文存在网络梗，可保留其玩笑感，但不要让语义失真。
7. 输出必须是 JSON，不要附带解释。

语义骨架：
${JSON.stringify(frame, null, 2)}

原文：
${text}

输出 JSON 结构：
{
  "transformedText": "${targetKind}",
  "notes": "若有必要，简述你如何保留稳定性；否则留空"
}
`.trim();
}

export function buildEvaluationPrompt(input: {
  sourceText: string;
  transformedText: string;
  roundtripText: string;
  direction: TransformDirection;
}) {
  const sourceKind = input.direction === "modern-to-classical" ? "原始白话文" : "原始文言文";

  return `
你是一个语义一致性评估助手。请比较原文与回译文本的语义一致程度。

评分规则：
1. 100 分表示核心语义、人物、时间、金额、态度几乎都保留。
2. 70-89 分表示整体一致，但有少量语气或细节偏移。
3. 40-69 分表示主要意思还在，但存在明显遗漏、弱化或改写。
4. 0-39 分表示语义偏差较大。

只输出 JSON：
{
  "consistencyScore": 0,
  "consistencyComment": "一句中文说明"
}

${sourceKind}：
${input.sourceText}

转换结果：
${input.transformedText}

回译文本：
${input.roundtripText}
`.trim();
}
