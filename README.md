# classical_translate

一个偏娱乐向的 AI 小工具。

输入中文白话文，调用 DeepSeek 把它改写成文言文；也支持把文言文再转回白话文。项目里还加了回译检查和几种体裁模板，目标不是做学术级古文工具，而是做一个“整活但尽量不跑偏”的转换器。

## 能做什么

- 白话 -> 文言
- 文言 -> 白话
- 支持 `V4 Flash` / `V4 Pro` 模型切换
- 支持体裁模板
  - 自然体
  - 诏令体
  - 奏章体
  - 史传体
  - 檄文体
- 做一次回译检查，尽量保证语义还在

## 适合拿来玩什么

- 疯狂星期四
- 发疯文学
- 抽象文案
- 吐槽改檄文
- 热点段子古文化

## 技术栈

- Next.js
- TypeScript
- DeepSeek API
- Zod

## 本地运行

先装依赖：

```bash
npm install
```

启动开发环境：

```bash
npm run dev
```

然后打开：

```txt
http://localhost:3000
```

## 使用说明

- API Key 不写死在代码里
- 直接在页面里填写你自己的 DeepSeek Key
- 浏览器会本地缓存这个 Key，方便下次继续用

## 说明

这是一个 AI coding 产物，目标是先把想法做出来，再慢慢修细节。  
所以它更偏“好玩、可用、方便继续改”，不是那种特别重工程包装的项目。

## 截图

![screenshot-1](./assets/screenshot-1.png)

![screenshot-2](./assets/screenshot-2.png)

![screenshot-3](./assets/screenshot-3.png)
