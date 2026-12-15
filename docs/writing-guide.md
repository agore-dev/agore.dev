# Agore 写作风格与术语指南（全站统一）

本指南适用于 Agore 旗下全部公开站点与文档：`agore.dev`（官网与博客）、`skill.agore.dev`（`agore-skill` 文档）和 `eval.agore.dev`（`agore-eval` 文档）。

## 1. 声音与语域（Engineer-to-Engineer）

把读者当成正在解决实际问题的同行工程师，用结对编程的口吻写作：

- **直接使用第二人称（你 / you）**：教程、操作指南和官网文案优先用“你 / you”起句，动作清晰、短句优先，不为了“正式感”而强行绕成无人称被动句。
- **结论和命令先行**：先告诉读者能做到什么、怎么跑起来，再展开背景与取舍。删掉“本页介绍……”“参考文档只陈述事实”这类自我解说（meta-talk）。
- **说具体名词，不说抽象空话**：直接写 `CLI`、`SKILL.md`、`git tag`、`YAML`、`矩阵评测`、`MCP Server`；避免“能力原语”“生态基石”“功能面收敛”“直达一线源头”等官腔或营销套话。
- **不硬套模板**：只有存在真实先后顺序的流程才使用 `第 1 步…第 N 步`；并列选项（如多种评分器、多种安装方式）直接用功能标题或列表。

## 2. 双语协作原则（母语重写，禁止逐句硬翻）

- **结构同步，表达独立**：中英文页面保持相同的页面路径、章节结构和事实基线，但各自按母语工程师习惯组织句式，禁止逐词直译。
- **中文标点与排版**：
  - 使用全角中文标点；中英文/数字之间保持清晰间距。
  - 禁止把英文行内粗体句号照搬进中文（写成 `**放置位置**：…`，不要写成 `**放置。** …`）。
  - 中文正文不使用英文破折号 `—`（也不滥用 `——`）；需要停顿或补充时优先拆成短句或使用冒号、括号。
- **避免括号术语轰炸**：不再要求“每页首次出现概念必须挂 `[中文名（English）](glossary)`”。只有读者可能陌生或易混淆的新概念，首次出现时顺手解释或链一次即可。

## 3. 统一术语表

### 保留英文、不强译的词

`Agent`、`Skill`、`SKILL.md`、`Benchmark`、`Evaluation`、`MCP`、`CLI`、`PR`、`CI`、`YAML`、`JSON`、`SARIF`、`Git`、`Tag`、`Monorepo`、`Homebrew Formula`、`Driver`、`Model`、`Mock`、`TUI`

> 注意：`agore.dev`、`agore-skill`、`agore-eval` 三个站点中统一使用 **`Agent`**，不再在同一站点里混用“Agent”与“智能体”（仅在自然中文语义需要泛指时才使用“智能体”，且不与同一段落里的 `Agent` 混排）。

### 常见易翻错词对照

| 英文原词 | 统一中文写法 | 禁用写法（翻译腔 / 误译） |
|---|---|---|
| flag / option | 选项 / 参数 / flag | 旗标 |
| working tree | 工作区 | 工作树 |
| Homebrew formula | Homebrew Formula | 公式 |
| pull request | PR / Pull Request | 拉取请求 |
| happy path | 正常路径 / 主流程 | 顺利路径 |
| secret / API key | 密钥 / API Key | 秘钥 |
| script hygiene | 脚本安全检查 | 脚本卫生 |
| package map | 包结构 / 目录结构 | 包地图 |
| testing posture | 测试策略 | 测试姿态 |
| command surface | 命令概览 / 命令列表 | 命令面 |
| subject under test | 被测对象（日常表述可直接写“测谁”） | 受测对象（避免全文官腔化） |
| failure context | 失败现场 / 错误上下文（EN: failure context） | EN 禁用 `failure scene` |
| converge / narrow scope | 聚焦 / 收敛范围（EN: stays focused） | EN 禁用 `stays convergent` |

## 4. 代码块、示例与事实基线

- **配置示例必须可校验**：完整 YAML 示例需可通过当前 CLI 校验；片段示例首行注明所属文件（如 `# eval.yaml`）。
- **不留空白占位符**：禁止在已发布页面中留下空的 `<Terminal>...</Terminal>`。优先放真实运行输出；若某一步没有值得展示的输出（如 `go build` 退出 0），直接用一句话说明预期结果即可。
- **只描述当前版本**：不泄漏内部排期标签（如 `P0`），不保留过时的“仅中文文档”“尚未发布”等历史说明。
- **三站事实一致**：
  - Agore 旗下项目统一采用 `Apache-2.0` 开源协议。
  - `agore.dev` 是官网、设计原则与博客入口，不单独维护产品文档页，直接引导至各项目独立文档站（如 `skill.agore.dev`、`eval.agore.dev`）。
