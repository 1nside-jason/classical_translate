"use client";

import { FormEvent, useEffect, useState } from "react";

type TransformDirection = "modern-to-classical" | "classical-to-modern";
type StylePreset = "conservative" | "balanced" | "playful";
type ModelPreset = "deepseek-v4-flash" | "deepseek-v4-pro";
type TemplatePreset =
  | "default"
  | "edict"
  | "memorial"
  | "chronicle"
  | "proclamation";

type TransformSuccess = {
  ok: true;
  direction: TransformDirection;
  style: StylePreset;
  model: ModelPreset;
  template: TemplatePreset;
  sourceText: string;
  transformedText: string;
  roundtripText: string;
  consistencyScore: number;
  consistencyComment: string;
  semanticFrame: {
    topic: string;
    intent: string;
    tone: string;
    facts: string[];
    constraints: string[];
  };
};

type TransformError = {
  ok: false;
  error: string;
};

const API_KEY_STORAGE = "wenyan-transformer.deepseek-api-key";

const directionLabel: Record<TransformDirection, string> = {
  "modern-to-classical": "白话 -> 文言",
  "classical-to-modern": "文言 -> 白话",
};

const styleLabel: Record<StylePreset, string> = {
  conservative: "保守",
  balanced: "均衡",
  playful: "整活",
};

const modelLabel: Record<ModelPreset, string> = {
  "deepseek-v4-flash": "V4 Flash",
  "deepseek-v4-pro": "V4 Pro",
};

const templateLabel: Record<TemplatePreset, string> = {
  default: "自然体",
  edict: "诏令体",
  memorial: "奏章体",
  chronicle: "史传体",
  proclamation: "檄文体",
};

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [text, setText] = useState("");
  const [direction, setDirection] = useState<TransformDirection>(
    "modern-to-classical",
  );
  const [style, setStyle] = useState<StylePreset>("balanced");
  const [model, setModel] = useState<ModelPreset>("deepseek-v4-flash");
  const [template, setTemplate] = useState<TemplatePreset>("default");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TransformSuccess | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showApiKey, setShowApiKey] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "done" | "error">("idle");

  useEffect(() => {
    const savedApiKey = window.localStorage.getItem(API_KEY_STORAGE);

    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!apiKey.trim()) {
      setError("请先填写 DeepSeek API Key。");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setCopyState("idle");

    try {
      window.localStorage.setItem(API_KEY_STORAGE, apiKey.trim());

      const response = await fetch("/api/transform", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          text,
          direction,
          style,
          model,
          template,
        }),
      });

      const data = (await response.json()) as TransformSuccess | TransformError;

      if (!response.ok || !data.ok) {
        setError(data.ok ? "请求失败" : data.error);
        return;
      }

      setResult(data);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "请求失败，请稍后再试",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyResult() {
    if (!result?.transformedText) {
      return;
    }

    try {
      await navigator.clipboard.writeText(result.transformedText);
      setCopyState("done");
      window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("error");
      window.setTimeout(() => setCopyState("idle"), 1800);
    }
  }

  return (
    <main className="page-shell">
      <section className="hero-card">
        <div className="hero-grid">
          <div className="hero-copy-wrap">
            <p className="eyebrow">Imperial Meme Office</p>
            <h1>白话一转，即成古文。</h1>
            <p className="hero-copy">
              输入白话或文言，生成可复制的整活文案，并附一次回译检查，尽量保住原意。
            </p>
            <a
              className="github-link"
              href="https://github.com/1nside-jason/classical_translate"
              target="_blank"
              rel="noreferrer"
            >
              开源地址在此，若觉有趣，烦请点个 star
            </a>
          </div>
        </div>
      </section>

      <section className="workspace-card">
        <form className="control-panel" onSubmit={handleSubmit}>
          <div className="section-intro">
            <p className="section-code">启卷</p>
            <h2>先备密钥，再出文稿</h2>
          </div>

          <div className="field-group">
            <div className="field-head">
              <label htmlFor="apiKey">DeepSeek API Key</label>
              <label className="mini-label" htmlFor="model">
                模型
              </label>
            </div>
            <div className="key-row">
              <div className="key-input-group">
                <input
                  id="apiKey"
                  name="apiKey"
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  placeholder="在此填写你的 DeepSeek API Key"
                  autoComplete="off"
                  required
                />
                <button
                  className="utility-button"
                  type="button"
                  onClick={() => setShowApiKey((value) => !value)}
                >
                  {showApiKey ? "隐藏" : "显示"}
                </button>
              </div>
              <select
                id="model"
                className="model-select"
                value={model}
                onChange={(event) => setModel(event.target.value as ModelPreset)}
              >
                {(Object.keys(modelLabel) as ModelPreset[]).map((item) => (
                  <option key={item} value={item}>
                    {modelLabel[item]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="text">输入文本</label>
            <textarea
              id="text"
              name="text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="例如：今日疯狂星期四，若君愿施五十金，吾当铭感五内。"
              rows={10}
              required
            />
          </div>

          <div className="triple-grid">
            <div className="field-group">
              <label htmlFor="direction">转换方向</label>
              <select
                id="direction"
                value={direction}
                onChange={(event) =>
                  setDirection(event.target.value as TransformDirection)
                }
              >
                {Object.entries(directionLabel).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="style">风格强度</label>
              <select
                id="style"
                value={style}
                onChange={(event) => setStyle(event.target.value as StylePreset)}
              >
                {Object.entries(styleLabel).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field-group">
              <label htmlFor="template">体裁模板</label>
              <select
                id="template"
                value={template}
                onChange={(event) => setTemplate(event.target.value as TemplatePreset)}
              >
                {Object.entries(templateLabel).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button className="submit-button" type="submit" disabled={loading}>
            {loading ? "转换中..." : "开始转换"}
          </button>

          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              window.localStorage.removeItem(API_KEY_STORAGE);
              setApiKey("");
            }}
            disabled={loading || !apiKey}
          >
            清除本地缓存的 Key
          </button>
        </form>

        <div className="result-panel">
          <div className="section-intro">
            <p className="section-code">成卷</p>
            <h2>文稿、回译与骨架</h2>
          </div>

          {error ? <div className="error-box">{error}</div> : null}

          {!result && !error ? (
            <div className="placeholder-box">
              <p className="placeholder-title">此处暂未落墨</p>
              <p>
                输入一句白话、吐槽、热梗或时评，右侧将依次呈现成品文稿、回译结果和语义骨架。
              </p>
            </div>
          ) : null}

          {result ? (
            <div className="result-stack">
              <article className="result-card featured-result">
                <div className="result-heading">
                  <p className="result-label">转换结果</p>
                  <div className="result-actions">
                    <span className="result-badge">
                      {modelLabel[result.model]} · {directionLabel[result.direction]} ·{" "}
                      {styleLabel[result.style]} · {templateLabel[result.template]}
                    </span>
                    <button
                      className="utility-button copy-button"
                      type="button"
                      onClick={handleCopyResult}
                    >
                      {copyState === "done"
                        ? "已复制"
                        : copyState === "error"
                          ? "复制失败"
                          : "复制结果"}
                    </button>
                  </div>
                </div>
                <div className="result-text">{result.transformedText}</div>
              </article>

              <article className="result-card">
                <div className="result-heading">
                  <p className="result-label">回译检查</p>
                  <span className="score-pill">{result.consistencyScore}/100</span>
                </div>
                <div className="result-text">{result.roundtripText}</div>
                <div
                  className="score-bar"
                  aria-label={`一致性评分 ${result.consistencyScore} 分`}
                >
                  <div
                    className="score-bar-fill"
                    style={{ width: `${result.consistencyScore}%` }}
                  />
                </div>
                <p className="comment-line">{result.consistencyComment}</p>
              </article>

              <article className="result-card">
                <p className="result-label">语义骨架</p>
                <pre className="json-block">
                  {JSON.stringify(result.semanticFrame, null, 2)}
                </pre>
              </article>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
