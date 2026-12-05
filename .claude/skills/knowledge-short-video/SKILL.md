---
name: knowledge-short-video
description: 批量生产横屏知识类短视频。用户说一个题材即视为完整 brief，自动完成查证、分镜、Remotion 渲染、QA、成片，不逐步追问风格/分镜/时长。适用于「做一期 XX」「做一期 X/Y/Z」「批量做几条」，也适用于修改已有成片（改文案、改节奏、改配色、换 BGM）。
---

# 知识短视频流水线

项目根目录：本仓库根目录（以下命令均在根目录执行）

## 自动生产模式（默认）

用户说「做一期 X」「来个 X」「批量做 X / Y / Z」时，**题材就是 brief**，直接进入全流程，不要先问风格、分镜、时长、配色。

默认决策：
- 16:9 / 30fps / 当前 BGM（按实际时长）/ 16 镜 / 拍数 = `beats.json` 长度
- **内容先定**：一句话钩子 + 三条结论 + 分镜表，再写文案和代码
- 视觉：**图像优先**，每期换一套画面语言；代码图保底，生图只做背景/场景底图
- 事实：制作当天往前 6–12 个月，写 `notes.md`；不沿用上一期数字
- 自动执行：内容结构 → 建骨架 → 查证 → 填内容 → `--check` → `--draft` → 时间总览 + 100% 抽帧 → 正式渲染 → 交付
- 交付：成片路径 + 时长/大小 + 3 个关键来源 + 口径说明

只有三种情况停下问：
1. 题材本身有歧义（比如只说「AI」）
2. 关键数据查不到或来源互相矛盾
3. 用户明确指定风格 / BGM / 时长

`motion-craft` 只作为风格和组件参考，不执行它的 brief 问答流程。

## 目录结构

```
knowledge-video-pipeline/
├── episodes/                    每一期一个文件夹
│   └── example/                 演示期（可直接渲染）
│       ├── content.json         分镜文案（唯一需要写的内容文件）
│       ├── notes.md             事实来源、叙事结构
│       ├── qa/                  时间总览、抽帧、QA 记录
│       ├── out/                 成片
│       └── archive/             历史版本
├── remotion-app/                渲染引擎（代码、字体、音效、BGM）
│   ├── src/                     React 组件
│   ├── public/                  fonts / audio / blender
│   └── src/data/current.json    当前渲染的内容（由脚本复制）
├── templates/                  结构骨架（briefing_skeleton.json）
├── tools/                       流水线脚本
│   ├── new_episode.py           建新一期骨架 / 校验
│   ├── new_bgm.py               换 BGM：分析节拍 + 重写 beats.json
│   ├── render_episode.py        渲染 + 限幅
│   ├── qa_overview.py           时间总览 + 黑场/静止检测
│   └── blender/                 3D 场景生成
├── docs/                        预览图、风格拆解
└── .claude/skills/              技能
```

## 固定参数

| 项 | 值 |
|---|---|
| 画幅 | 1920×1080 横屏 |
| 帧率 | 30fps |
| 字体 | `STZhongsong → 华文中宋 → STSong → SimSun` |
| 配色 | `remotion-app/src/theme.ts` 的 `C` 常量 |
| 字幕 | classic：底部居中 52px；briefing：左下 44px |
| 地图 | `d3-geo` + `topojson-client` + `world-atlas` |

## 平台适配

- **所有平台统一 1920×1080 横屏（含抖音）**。抖音按竖屏中间的横屏小窗展示，实际宽度接近 1080：字幕 56–64px、关键数字 64–80px、正文 ≥36px；去掉 11–18px 小标签；底部留 ≥100px。前 3 秒给结论；60–90 秒；16:9 封面。详见 `references/douyin-profile.md`。

## 每期默认规范（不需要用户重复）

### 内容结构（留人优先）

每期先写「一句话钩子 + 三条结论」，再排分镜；不要先写概念。

| 时间 | 任务 | 要求 |
|---|---|---|
| 0–3s | 钩子 | 第二人称问句 + 一个具体生活场景（旧照片 / 请柬 / 车票 / 街角 / 旧日记）+ 反常识答案；第一句就让观众觉得「说的是我」；手机、聊天框已连用多期，不要再画 |
| 3–8s | 反常识 | 「不是 X，是 Y」的一句话结论，配一个数字或对照 |
| 8–40s | 机制 1–2 | 每个机制 15–20s，一个可视对象 + 一条数据，必须有出处 |
| 40–75s | 机制 3–4 | 至少一个反例 / 复制失败，避免全片都是「研究证明」 |
| 75–100s | 回到人 | 具体人物/关系场景，把机制落回观众自己 |
| 100–112s | 收尾 | 一句金句 + 一个可做的动作，不做总结式复述 |

- 第 1 镜不要用 7 秒纯题卡；标题、钩子字幕、具体画面要在前 3 秒同时出现。
- **多学科配比**：每期至少 3 个视角——①实证（心理学 / 社会学，带数字与出处）②一个哲学概念（巴迪欧、萨特、克尔凯郭尔、列维纳斯等，用人话讲）③具体生活场景。推荐结构：生活钩子 → 实证 → 哲学解释 → 回到生活。哲学只用一个概念讲透，不做名词罗列。
- **文案口语优先**：字幕少用「可测量」「偏差」「效应」这类术语，改成人话；术语和文献口径只放画面小注与 `notes.md`。每 15 秒至少一个「这说的是我」的具体场景；开头第一句必须是问题或判断，不是概念介绍。
- **每镜至少两个视觉事件**：前 1/3 给主画面，后 2/3 必须再出现一次变化（新标注、数字滚动、气泡弹出、局部放大、线条绘制）。连续 3 秒画面不动，就会被划走。
- **第 0 帧就要完整**：标题、主体、钩子字幕不要从透明渐入；用位移/缩放入场，不要空场。
- 例子优先用爱情、亲情、职场这类人人有经验的具体场景；任务清单、抽象名词只作机制示意。
- 全片只回答一个问题，机制控制在 4–5 个，多了会散。

### 留人检查表（视频策划视角）

每期开写前，先用策划的眼睛过一遍这 8 条；交付前再核对一次。

1. **首帧一个焦点**：第 0 帧只放一个主体 + 一句判断，不做 logo/片头；主体要有视觉事件（绳线在长、遮罩在开、数字在跳），不是静态标题卡。
2. **3 秒内给 Δ**：让观众「看到」变化——两个数字对比、前后状态翻转、一条线从无到有；不要只靠字幕说「今天讲…」。
3. **每 15 秒一个「这说的是我」**：具体到动作/物件（翻到一张旧照片、闻到某种味道、走到那条街），不要抽象概念堆叠。
4. **运动预算 80/20**：观众读字幕时文字完全静止；运动交给背景、光、微粒、图形。不要字和镜头一起晃。
5. **节奏曲线**：开场信息密度最高 → 中段每个机制一个可视对象 → 中后段放一个反例/失败 → 结尾回收金句 + 一个可做的动作。
6. **转场就是标点**：结论用光圈/光漏，断裂用灼烧，流动用液体，翻阅用纸溶解；不要全片同一种转场。
7. **声音只给真实动作**：数字落定、节点出现、印章落下才出声；不要给字幕逐字配音，不要定时器盲放。
8. **结尾别总结**：一句金句 + 一个观众今天就能做的小动作；不做「综上所述」。

### 事实与时效
- 以**制作当天**为基准重新查数据；优先用最近 6–12 个月的数据，年度报告要区分「报告年份 / 数据年份」。
- 画面上的年份标签必须是最新口径；历史节点（2017 Transformer、2025 DeepSeek 等）除外。
- **不沿用上一期的数字**；每个核心结论至少有一个当年（如 2026）的数据点。
- 估算值写「估算」，示意值写「示意」。

### 视觉
- **图像优先，文字点睛**：每镜以具象图像为主体（人物 / 场景 / 实物 / 3D / 图表），文字只做标题、一句字幕、一个数字；文字面积 ≤ 画面 25%，不要 5 行以上小字、满屏图注或纯文字排版镜。
- **硬指标**：每期至少 4–6 个「图像主体镜头」（画面 60% 以上是场景/实物/人物/3D/图表）；纯文字排版镜 ≤ 全片 20%（约 2–3 镜），而且必须挂一个大图形或实物。
- **文字最多三层**：标题、一句字幕、一个数字；不要标题 + 副标题 + 图注 + 标签 + 数据带同时堆。
- **数据用图形讲**：柱、曲线、地图、点阵、剖面、实物堆叠优先；不要用文字列表代替图。
- **每镜至少一个具象元素**：手机、聊天记录、照片、请柬、车票、戒指、门、月亮、人影、建筑、晶体——让观众先看到东西，再读字。
- **不依赖生图也能图像化**：SVG 线描（`LineScene.tsx`）、Blender 3D（`tools/blender/`）、图表/地图/小票/照片卡、人物剪影、场景线稿、UI 截图。先想「观众看到什么物体」，再想字。
- **禁止全片复用同一图像主体**：人物剪影全片 ≤ 2 镜，且必须在不同场景；其余每镜各自一个实物 / 场景 / 图表主体。同一图标、同一构图不得跨镜重复。
- **每期建一个插画库**：`src/lib/<本期>Illustrations.tsx`，统一线宽（2px）、光位（左上）、弱填充（≤ 8%），至少 10 个图标 / 插画供组合；写分镜时增加「图像主体」一列，逐镜检查不重复。
- **精美优先于省事**：插画要画到能单独当帧看（透视、遮挡、材质、高光）；用户明确说过为多样化 SVG 增加工作量没关系。数据镜头也要图像化（接触印相表、胶片轴、照片对照），不要停在条形图/文字列表。

- **每期换一套画面语言**：背景、构图、字体、核心图形至少换两项；不要复用上一期的场景组合。
- **每镜可按内容换色彩基调，不再全片近黑**：默认近黑 + 1–2 种融合色，但允许按分镜内容用暖教室、黄昏、米白、咖啡、奶油、月白、浅灰画廊、冷白便利店、黎明等底色，在同一期内形成有计划的色彩叙事（如「深夜 → 黎明」）。浅底分镜字幕自动切深色字 + 浅色底衬，保证可读。不要高饱和色块、彩虹渐变或整屏纯色堆叠；同一期内仍要有一个统一的色彩体系。
- **分镜 8–24 个**，按内容定；唯一硬约束是总拍数 = `beats.json` 的长度。
- **信息密度优先**：一期至少有一个新呈现方式（地图 / 时间轴 / 流程图 / 小票 / 雷达 / 网络图等），不要整期只有大数字和条形图。
- **题卡**：一镜一个焦点；数据用一条数据带/四等分栏，不要卡片矩阵；避免左右对称圆、齿轮/发光球、中心放射纹（会像眼睛/显廉价）；标题可用衬线。
- 所有数字有出处；示意数据在画面标注「示意」。


### 声音
- **不配旁白**：信息由画面字幕承载，只保留 BGM + 关键音效。
- 使用 `public/audio/sfx` 的**完整 68 个音效库**，不要只反复用 4–6 个。
- **9 种 `transition-*` 按镜头语义分配**（maximize / swipe / scroll / whoosh / swoosh / glitch / chop / minimize / cinematic），禁止只轮流两种。
- **SFX 绑真实动作帧**（数字落定、节点出现、切断、盖章）；禁止给字幕逐字配音，禁止定时器盲放。
- 每个关键动作至少两层：低频/冲击 + 中高频/材质（纸张 `k1–k5`、机械 `m1`、玻璃 `confirm-glass`、和弦 `u9`、低音 `u7`）。
- **BGM 原声直取**：用户指定视频/歌时直接用原声，不做 HPSS（谐波分离会削掉鼓点和高频瞬态，听感发闷）；要换 BGM 跑 `new_bgm.py`。
- **每期换音色**：基础 80 个库会导致跨期重复。每期先跑
  `python tools/make_sfx_episode.py <slug> --theme dark|warm|tech|paper --seed <日期>`
  生成 8–12 个本期专属音效到 `public/audio/sfx/ep_<slug>/`，在 `content.json` 写 `"sfxDir": "ep_<slug>"`，SFX 用 `"@tick"` / `"@whoosh-a"` 引用；专属音效至少占全片事件音的 50%。
- **开头不加重音**：第 1 镜不要 `x-hybrid-impact` / `impact-*` / `x-deep-boom` 这类砸下来的音效；用 riser、玻璃泛音、低频 ambient 让画面自己进场。重音只留给真正的内容转折。
- **同一素材全片 ≤ 2 次**（转场音除外）；unique 来源 ≥ 18，其中本期新生成 ≥ 6。
- 混音：BGM 0.5–0.6（sketch）、0.75（classic）、0.95（letter）；limiter 0.72–0.80；成片平均 −13.5 ~ −14dB，峰值 ≤ −1dB。

### 动效
- 用 `BurstFX` 的 **ring / spark / shard / dust / comet**；禁止全片只用一种 `Burst`。
- 关键拍：**全屏 ring + 40–64 颗 spark**；切断/碎裂用 `shard`；地图/纸张用 `dust`；时间轴/扫描线用 `comet`。
- **范围要跨出主体**：冲击环最大 800–900px，不要只在元素内部炸一下。
- **不再加全片 `BeatRim`**：避免每个镜头都有边缘光；**不要逐拍震动**（nocturne 已把 `beatImpact` 置零），冲击只在关键内容出现时给一次。
- 粒子只给全片 2–4 个关键镜头（开场、最高潮、破坏性动作）；其余镜头用计数、扫描线、线路绘制，不铺粒子。
- **转场形态 ≥ 8 种**：用 `TransitionsFX` 的材质转场（LiquidWipe / IrisOpen / LightLeak / FilmBurn / DepthPush / SilkCross / InkSpread / PaperDissolve）+ Sweep / WipeBars / GlitchSlices 轮换；全片每种 ≤2 次、相邻两镜不得相同；浅底镜用浅色遮罩、不用 MosaicReveal。标题入场也用「遮罩上升 / 横向推入 / 淡入带模糊」轮换。
- **SVG 图形必须动**：静态插画至少加 `Reveal`（从一侧擦出）、`Float`（呼吸浮动）、`LightSweep`（光扫）之一；线描主体优先 `Trace`（描边生长）。组件在 `src/lib/SvgFX.tsx`。
- **插画质感**：主轮廓 2–2.5px、细节 1.2–1.6px，局部弱填充 ≤ 8%，统一左上光位，线描加 `drop-shadow` 柔光；不要纯色块堆叠。

## 规则沉淀

用户提出的建议，凡是**能用于后续视频创作的方法或偏好**（封面规格、音效密度、字幕位置、背景基调、动效克制程度等），要更新到本 skill 或项目 `CLAUDE.md`，让下一期直接遵守。只属于某一条片子的个别修正（某个字、某帧重叠）不改规则。

### 每期交付后必须复盘（固定流程）

每期视频发布/交付后，花 5 分钟做一次「复盘 → 改规则」，不要跳过：

1. **记录本期踩过的坑**：用户当场指出的问题、QA 发现的重叠/裁切/跳动、返工超过一次的地方。
2. **判断是否通用**：
   - 会影响下一期 → 更新本 skill 或 `CLAUDE.md`（一条可执行的规则，不写空话）。
   - 只属于本期 → 记进 `episodes/<slug>/notes.md` 的「本期修正」，不改规则。
3. **检查已知坑清单**：本期是否有新坑；有就补进「已知坑」。
4. **沉淀到记忆**：通用偏好写进 memory（feedback 类型），并在回复里说明改了哪条规则。
5. **下期开工前先读**：新一期开始时先看「已知坑」和最近三期的复盘，不要重复犯错。

## QA：时间总览 + 独立看片

交付前除了 100% 抽帧，必须跑：

```bash
python tools/qa_overview.py <slug> --step 1.5 --cols 10
```

- 看 `qa/overview.png`：0–15 秒是否每 1.5–2 秒有变化；有没有连续 3 秒不动。
- 看 `qa/overview.txt`：黑场 >0.25s、静止 >1.2s 都要处理。
- 独立看片：先不看设计说明，只看成片/总览，像观众一样找「哪里想划走」；再对照分镜表。
- 评审只看 brief + 像素，不用「我设计得很好」解释画面。

## 做一期新的

以下步骤默认由 agent 连续执行，不要把每一步抛给用户确认。

### 0. 先写内容结构（不写代码）

- **一句话钩子**：0–3 秒，具体场景 + 观众自己的问题，例如「你有没有一个人，没在一起，却记了很多年？」
- **三条结论**：反常识句（不是 X，是 Y）、机制句、落回人的句子。
- **分镜表**：每镜一行「时间 / 画面主体 / 作用 / 字幕 / 数据与出处」；先确保每镜有具象主体，再写代码。
- 全片只回答一个问题，机制 4–5 个；写不出钩子就先别建骨架。

### 1. 建骨架

```bash
python tools/new_episode.py <slug>
python tools/new_episode.py <slug> --briefing   # 战略简报 16 镜结构骨架（推荐）
```

`--briefing` 会复制 `templates/briefing_skeleton.json`，保留 16 镜和所有字段形状，文案全是 `{{ 占位符 }}`；拍数以 `beats.json` 为准（当前 266），先换本期视觉语言，再填内容。

生成 `episodes/<slug>/content.json` 骨架（默认 17 镜，可自由增删）。唯一硬约束是**总拍数等于 `beats.json` 的长度**，镜头数按内容定，8–24 镜皆可。

### 2. 查证 + 填文案

用 WebSearch 核实事实，区分「已确认 / 宣称待核验 / 流行说法」。**视频里每个具体数字都要有出处，不要编造。** 先搜最近 6–12 个月，再搜年度报告；在 `notes.md` 标注每条数据的年份与口径。

然后改 `content.json`：
- `title` / `heading` / `sub` 写文案
- `items` / `rows` / `code` 填列表和代码
- 颜色名：`white` `gold` `cyan` `red` `dim` `paper`

同时在 `episodes/<slug>/notes.md` 记录事实来源和叙事结构。


### 3. 校验

```bash
python tools/new_episode.py <slug> --check
```

检查拍数、必填字段、镜头类型、未填占位符。

### 4. 渲染 + QA

```bash
python tools/render_episode.py <slug>
```

自动完成：复制 content → `src/data/current.json` → Remotion 渲染 → 限幅 → 输出 `episodes/<slug>/out/<slug>_final.mp4`。约 10 分钟。

加 `--draft` 出低码率预览，然后跑：

```bash
python tools/qa_overview.py <slug> --step 1.5 --cols 10
python tools/qa_frames.py <slug>
```

- 时间总览看 0–15s 变化密度、黑场/静止；抽帧看重叠/裁切/压字。
- 修完再正式渲染；正式渲染后 `ffmpeg -af volumedetect` 确认平均 −13.5 ~ −14dB、峰值 ≤ −1dB。

封面（**只出抖音竖屏 3:4 一张**；视频仍 16:9，但不做 16:9 / 4:3 横版封面）：

```bash
python tools/render_cover.py <slug>
```

只输出 `cover_portrait.png`（3:4，1080×1440）。composition 取 `content.json` 的 `cover.compPortrait`；文案在 `coverNote` / `coverData`。**只渲染竖版、只上传竖版**；抖音信息流的横版槽位不回填、会回落到默认截帧，不要再补 4:3 横版。

## 批量生产

- 可以复用 `--briefing` 的结构骨架和音效/粒子规则，但**每条视频必须换视觉主题**：背景、构图、字体、核心图形至少换两项。
- 每条单独查证、单独写 `notes.md`、单独抽 100% 原图 QA；不要复制上一条的数字或画面组合。
- 批量推荐顺序：`--briefing` 骨架 → 换本期题卡/正文视觉 → 填内容 → `--check` → `--draft` → 抽帧看重叠/裁切/压字 → 正式渲染。
- 用户一次给多个题材时，按顺序逐个做完再汇报；每条单独选视觉主题、查证、notes、QA，不要把所有条套成同一个模板，也不要做完一条就停下问下一条。

## 换 BGM

```bash
python tools/new_bgm.py <新音频>                    # 自动选 100 秒最佳片段
python tools/new_bgm.py <新音频> --duration 120     # 指定时长
python tools/new_bgm.py <新音频> --start 30 --duration 90  # 手动指定起点
```

**BGM 原时长不是约束**：
- 比目标长 → 自动找「平均能量最高」的窗口裁剪，起点对齐到节拍
- 比目标短 → 循环拼接，**必须做到听不出循环**（见下）
- 默认目标 100 秒，可按题材调整

**短音频循环必须无缝（硬规则）**：
- 先用 `librosa` 找音乐真正结束的位置（跳过尾部连续静音），不要循环整段含静音的文件——那会造成「放完停 1–2 秒再重来」的断裂感。
- 在两段接缝处做 **2–3 秒交叉淡化**（`acrossfade`），不要用 `-stream_loop` 硬拼。
- 循环后的总长以实际输出为准，重新分析拍数并重排 `content.json` 的 `beats`，不要假设还是原来的拍数。
- QA：抽 50–60 秒的 RMS 曲线，接缝处不能出现接近 0 的静音谷；交付前自己听一遍接缝。

脚本会：分析节拍 → 写入 `src/data/beats.json` → 生成 `public/audio/bgm.m4a` → 打印按模板比例的建议拍数。

然后按打印的表更新 `episodes/<slug>/content.json` 的 `beats` 字段，总和必须等于新拍数。

注意：
- 不同 BGM 拍数不同，以分析结果为准
- 音效 cue 的时间轴从 `SCENES` 自动算，换 BGM 不用改 `Main.tsx`
- 节奏比例可调 `new_bgm.py` 里的 `TEMPLATE_BEATS`
- 循环拼接处可能有节奏断点，尽量选能被 8 拍整除的片段时长

## 分镜骨架（参考，不固定）

> **每一期必须换一套画面语言。** 不要直接复用上一期的背景、构图和场景组合——同样的组件换字就是套壳。先定这期的视觉主题（配色、字体、背景、核心图形），再选镜头；镜头数按内容定，8–24 镜都可，只要总拍数等于 BGM 拍数。
>
> 目前有两套可参考的语言：
> - `classic`：深空 / 金色中轴 / 宋体居中（`episodes/riemann`）
> - `briefing`：深蓝网格 / 雷达扫描 / 无衬线左下字幕（`episodes/ai_two`）
> - `observatory`：墨黑 + 靛紫斜网格 / 琥珀信号色 / 宋体左下字幕 / 信号点与刻度尺（`episodes/agi_signals`）
> - `sketch`：近黑 + 冷青灰工程图纸网格 / 香槟金 + 珊瑚红 / 虚线断口、尺寸线、剖面填充、图号与图签 / 左下引注字幕（`episodes/what_if`）
> - `darkroom`：近黑 + 琥珀安全灯与青蓝显影液 / 胶片条、齿孔、显影盘、唱机、站台、相册 / 底部居中 56px 字幕 / 独立插画库 `src/lib/DarkIllustrations.tsx`（`episodes/first_love`）
> - `nocturne`：夜行城市 + **每个分镜独立色彩基调**（夜黑、暖教室、黄昏吊桥、米白 T 恤、咖啡棕、奶油咖啡馆、月白阳台、浅灰画廊、冷白便利店、黎明浅金）/ 底部居中 56px 字幕按底色自动切深/浅字 / 插画库 `src/lib/NightIllustrations.tsx`（`episodes/like_reasons`）

### classic 17 镜（黎曼基准，仅作参考）

| # | 类型 | 作用 | 拍数 |
|---|---|---|---|
| 1 | `title` | 标题 + 右上角数字滚动 | 16 |
| 2 | `hook` | 日期流 → 人影追逐 | 12 |
| 3 | `papers` | 原始文献/纸张展开 | 16 |
| 4 | `primes` | 基础概念网格 | 12 |
| 5 | `zeta` | 核心可视化（ζ 曲线） | 20 |
| 6 | `zeros` | 关键数据/列表 | 12 |
| 7 | `millennium` | 对照清单（带图标） | 16 |
| 8 | `claims` | 历次失败 + 印章 | 16 |
| 9 | `collapse` | 卡片墙红色蔓延 | 12 |
| 10 | `lamp` | 3D 台灯（情绪停顿） | 12 |
| 11 | `news` | 关键事件卡 | 24 |
| 12 | `lean` | 终端打字机 | 16 |
| 13 | `void` | 留白/质疑 | 8 |
| 14 | `human` | 人物/年份 | 16 |
| 15 | `board` | 3D 黑板（收束） | 12 |
| 16 | `earth` | 拉远/升华 | 12 |
| 17 | `end` | 结尾金句 | 14 |

### briefing 16 镜（战略简报，`episodes/ai_two`）

| 类型 | 作用 | 关键字段 |
|---|---|---|
| `table` | 牌桌/座位题卡，`mode: open/close` 首尾呼应 | `lines` `cards` `corner` `foot` |
| `scoreboard` | 三栏计分板 | `items` `note` |
| `file` | 档案纸 + 扫描线 + 元数据 | `title` `meta` |
| `scope` | 示波器屏里的指数曲线 | `tl` `tr` `note` |
| `halls` | 双机房蓝图（密集格 / 稀疏格） | `left` `right` `note` |
| `pulse` | 全屏心电波形 + 比值 | `big` `label` `side` `sideNote` |
| `chips` | 赌桌筹码堆对比 | `left` `right` `note` |
| `talent_radar` | 100 人瓦片图 | `items` `note` |
| `gates` | 六边形雷达（六项能力） | `axes` `note` |
| `runway` | 各国落后月数跑道 | `items` `note` |
| `routes` | 电路板式六条路线 | `items` `note` |
| `controls` | 芯片被红线切断 + 管制新闻 | `rows` `note` |
| `receipt` | 小票逐行打印 | `lines` `stamp` |
| `nets` | 双网络图（两张 AI 网） | `left` `right` `note` |
| `worldmap` | 世界地图：中美高亮 + 各国落后月数（Natural Earth / d3-geo） | `items` `note` |
| `timeline` | 时间轴：年份节点 + 事件名 + 一行细节 | `points` `note` |

地图依赖已装在 `remotion-app`：`world-atlas`（数据）、`topojson-client`、`d3-geo`；数据副本在 `src/data/world-110m.json`。

### 通用数据镜头（`src/scenes/ScenesE.tsx`）

| 类型 | 作用 | 关键字段 |
|---|---|---|
| `scaling` | 指数曲线 / 趋势图 | `tl` `tr` `note` |
| `compute` | 两栏大数字对比（带机柜网格） | `left` `right` `note` |
| `power` | 单一比值 + 柱状对比 | `big` `bigLabel` `side` `sideNote` |
| `bars` | 通用条形对比，可复用 2–7 行 | `items` `max` `unit` `note` |
| `market` | 双球体 / 两个规模对比 | `left` `right` `note` |

`content.json` 顶层加 `"substyle": "briefing"` 才会用左下角无衬线字幕；不加则走 classic。

示例：`episodes/ai_two`（为什么 AI 只剩中美，16 镜 / 246 拍简报式 + 参考片增强动效 / 104 秒，沿用原 BGM；初版在 `archive/`）。

## 文学影像线（cinematic，2026-12）

用户指定"模仿这种风格"时（《百年孤独》《变形记》《悲惨世界》《了不起的盖茨比》一类），走这条线，不要套 classic/briefing 的数据面板结构。完整拆解见 `docs/cinematic-style.md`。

**核心公式**：一个世界 + 一个色彩锚点 + 一个关键物件 + 小剪影 + 大留白 + 雾/颗粒 + 单一光源。

**四选一的世界**（全片不换）：

| 世界 | 画面 | 组件 |
|---|---|---|
| 宇宙场 | 星尘、散景、发光巨字、符号环/关系网 | `CosmicField.tsx` |
| 皮影剧场 | 暖光房间、门缝光、吊灯、剪影群像、前景实物 | `ShadowTheatre.tsx` |
| 雾原版画 | 灰白雾、荒原/山脊、铁栏、小人物、暖色物件 | `MinimalStage.tsx` |
| 夜湖寓言 | 夜湖、豪宅剪影、码头、绿色锚点、倒影 | `MinimalStage.tsx` |

**必须做到**：
- 人物高度 25–35% 画面；纯黑轮廓、不要写实五官，但要有可辨认的差异（发型 / 帽子 / 围裙 / 裙摆 / 围巾）；后段不要小到看不出动作。
- 天空/雾/暗部 ≥60%；加 `StageFinish` 或 `FinishFX` 的颗粒 + 暗角。
- 关键物件单独上色（暖橙 / 绿灯绿 / 冰蓝），其余近单色。
- 灯光只从一个方向来；剪影加极细逆光边，不要粗发光描边。
- 标题/金句 80–200px 衬线字 + 光晕；字幕宋体、底部 1–2 行、56–64px。
- 1–4 秒一个视觉事件；硬切 ≤3 次；用慢推/慢拉/雾移。

**基调**：不要全片黑。`ToneStudy.tsx` 的 `TONES` 提供夜黑 / 暖教室 / 黄昏 / 米白 / 咖啡 / 月白 / 黎明；同一期内按情绪换底色，保持同一构图与人物，形成色彩叙事。浅底字幕用深色，暗底用浅色。

**声音**（四条参考实测）：全部无旁白；平均 −19~−24dB；每 5–10 秒一个瞬态音效；转场留 0.2–0.5s 静音。不要连续满铺，不要逐拍加音效。

**特写**：全身剪影只放中远景（10–30%），情绪镜头用 `SideProfile.tsx` 的半屏侧脸；不要硬把全身剪影放大到 50% 以上。

**多样**：每期至少 3 种场景（皮影房间/星尘/雾原/夜湖/雨窗/夜街/书房/教堂/台阶，`SceneLibrary.tsx`）+ 2 种人物表现（全身/侧脸/背影/手部/影子，`FigureDetails.tsx`）。不要 16 镜同一个房间、同一种站姿。

**后期**：统一套 `FilmLook`（bloom 0.22–0.34 / halation 0.10–0.18 / paper 0.10–0.16 / grain 0.055–0.075）。没有后期层的画面会显得"干净得像 PPT"。

**真实光影**：需要房间/门/灯/地板/景深时，用 `tools/blender/` 的 Blender 场景渲染静态背景（或短序列帧），Remotion 叠 SVG 人物、图形、字幕。不接视频生成模型。

**已知坑**：
- 人物画太大（>40% 画面）会暴露造型简化，看起来像卡通；先缩小再调。
- 粗发光描边会变成"霓虹光环"；逆光只留 1–2px 细边 + 极弱外发光。
- 手势/袖管与身体同色时会被吞掉；袖管要略宽出大衣轮廓。
- 字幕两行间距 <60px 会重叠；底部两行用 y=900 / y=958。
- 浅灰雾景字幕用深色，暗景用浅色；不要一律白字。
- **渲染性能**：`FilmLook` 会把整棵场景 DOM 每帧画 2–3 遍（本体 + bloom + halation），`feTurbulence` 全屏生成还会再慢 5–8 倍。纸纹/颗粒用 `viewBox="0 0 480 270"` 生成后放大；halation 用暖色叠加代替整幅 `blur` 副本；两条合计把单帧从约 1.1s 降到约 0.35s。
- **渲染性能（2026-12 实测）**：纸纹 filter 的 seed 固定（真实纸张不会逐帧变），颗粒只在 3 个 seed 间循环，避免每帧重建 `feTurbulence`；雾光保留 2 层即可，第 3 层大尺寸径向渐变会显著拖慢；分块用 250 帧/块、`--concurrency=8`，32 核上比 650 帧/块或 16 并发更快（内存累积更少），崩溃只重试该块；`--gl` 默认不传（auto）：本期实测显式指定 `angle` 或 `swangle` 都会慢数十倍（250 帧块从约 30 秒变 4 分钟），让 Remotion 自己选最快后端。 单进程的 `--concurrency` 在本机只跑满少数 tab，`render_episode.py` 默认 `--parallel 3`（3 个进程各 2–3 tab），比单进程快得多。
- **并发**：32 线程机器用 `--concurrency=20`（默认约 10），比默认快 1.5–2 倍。全片前先跑 `--frames=233-465 --muted` 计时，确认速率再开全片。

## 动画与镜头语言（2026-12 起）

**目标是动画，不是「插图 + 运镜」。** 每镜至少三层运动：主体表演 + 两条环境运动 + 镜头运动。三层缺一层就重做该镜。

### 组件

| 组件 | 用途 |
|---|---|
| `src/lib/ShotGrammar.tsx` | `FramingOverlay kind="pov"`（第一人称甲虫前肢）/ `otsL` `otsR`（越肩）/ `low`（低机位）/ `behind`（背后跟随）/ `wide`；`DriftFog`、`LightFlicker`、`Sway` |
| `src/lib/Living.tsx` | `CurtainSway`、`CandleFlame`、`Steam`、`FallingPapers`、`SwingLamp`、`DropsOnGlass`、`SmokePuff`、`IdleMotion` |
| `src/lib/Ambience.tsx` | `<Ambience name="rain" />`，可传数组叠加；`AMB_GAIN` 给稀疏音（钟/水滴/房间）补增益 |
| `src/lib/Camera.tsx` | 运镜池：pushIn / pullOut / panL / panR / tiltUp / tiltDown / diagTL / diagBR / dollyIn / dollyOut / craneUp / craneDown / zoomPunch / swayWide / arcL / arcR / lowPush / handheld / orbit / breath |
| `src/lib/Actor.tsx` | 分层骨骼人物：`clip` = idle / walk / run / sit / standUp / reach / point / carry / throw / play / cower / fall / climb / look；`kind` = man / woman / girl / clerk / elder；`phase` 错峰；琴随人物 |
| `src/lib/Puppet.tsx` | 旧版剪纸人，仅作兼容 |
| `src/ShotLab.tsx` | ShotLab / ActorLab / LivingLab / AmbTest 四个回归台 |

### 硬规则

1. **三层运动**：主体 + 环境（至少两条）+ 镜头。环境运动从 `Living`、`DriftFog`、`PaperDust`、`LightFlicker`、雨雪、烟、水痕里选，不能用静态背景顶替。
2. **机位 ≥3 种**，相邻两镜不同：POV / OTS / 低机位 / 背后 / 客观。POV 只在角色正在看/正在经历时用；前景遮挡头径 ≤ 画面高 24%，blur 3–5px。
3. **运镜可测**：3–8 秒内缩放 ≥5% 或位移 ≥40px；基础 scale 从 1.10 起，保证 ±70px 平移不露边；相邻两镜不同运镜，转场遮住重置，不要逐拍震动。
4. **环境声对位**：雨 `rain` / 窗雨 `rain-window`、火车 `train`、钟 `clock`、室内 `room`、街道 `street`、火 `fire`、水 `water`、风 `wind`。用 `<Ambience>` 或 `scene.amb`。跑 `python tools/make_ambience.py` 生成/补齐。
5. **事件音绑动作**：`scene.fx = [{ "t": 1.2, "src": "@whoosh-b", "v": 0.2 }]`（t 为镜头内秒数）；每镜 3–5 个，关键动作两层（低频 + 材质）；同一素材全片 ≤2 次。
6. **贴合原著**：改编题材先做原文场景表（物件 / 动作 / 原文句），分镜加「原文依据」列；现代研究/解读单独标注；无依据的象征画面不用。
7. **回归**：改组件后先渲染 `ShotLab`、`ActorLab`、`LivingLab`、`AmbTest` 抽帧检查，再动正式片。
8. **人物优先用 Actor**：群像（一家四口、房客、站台）用 `<Actor>` 各自 `clip` + `phase` 错峰；坐姿用 `sit`，起身用 `standUp`，拉琴用 `play`，倒下用 `fall`。

### 写法示例

```tsx
<Shell scene={scene} tone="night" cam="dollyIn" frame="otsL">
  <PaperWindow x={1180} y={160} w={380} h={440} moon city rain />
  <DropsOnGlass x={1194} y={174} w={352} h={412} />
  <SwingLamp x={520} y={0} len={220} />
  <Puppet x={820} y={820} f={f} scale={1} mode="play" kind="girl" />
  <Ambience name={["rain-window", "room"]} />
</Shell>
```

## 参考片增强线（2026-11，用于优化、不替换结构）

默认保留 8–24 个分镜与镜头切换。用户要的是分镜 + 震动 + 动效；参考片只用来增强，不把整期改成一条连续长镜头。

从 7 条 Vibe知识大赏学到的、可复用的增强项：

- **镜头运动**：每个镜头都有自己的运动（推近 / 拉远 / 横移 / 斜移 / 升降），一期里不要所有镜头都走同一条路径。相机 zoom 上限 1.065，四角 HUD 边距 ≥150px，先查推边再渲染。
- **切点**：硬切换本来保留；切点加 16 帧光扫 + 6 帧轻提亮，再配语义转场音效，切得利落但不生硬。
- **冲击**：冲击只给关键内容出现（数字落定、切断、结论落地），不要逐拍整帧跳动；字幕不参与冲击。画面靠镜头运动、光扫和后段事件保持变化。
- **数据变实物**：点阵（1 点 = N）、机柜块、筹码、路线、收据、地图；对象要落在对应的国家/位置，不要漂在海上或别国境内。
- **短句旁白**：底部 10–20 字，2–3 秒一行；无配音；BGM + 物体音效，SFX 绑真实动作帧。
- **粒子**：全片 2–4 镜；关键拍全屏 ring + 40–64 spark；其余镜头用计数、扫描线、线路绘制。
- **每期自己的色调/材质**，不套参考片的棕/蓝/白。

地图论文式（一张地图贯穿全片、0 硬切）只作为地缘/宏观题材的**可选**方案，见 `references/vibe-map-essay.md`；默认不要用它替换分镜结构。

需要更高阶的视觉方向时，从 `references/film-style-library.md` 选的 lemo-opuscar 风格（99 种，含材料/色彩/字体/运动/相机语法）取技法和规范，落到本项目 Remotion 组件里实现；不安装它的插件接管流程。节奏、镜头、声音、交付检查按 `references/directing-notes.md`（中文阅读时间 = 字数/4.5+1.5s；关键动作对齐 BGM 拍点；响度约 -14 LUFS）。

## 空间与动态图形（2026-11 升级）

风格锚点不变：近黑底 + 香槟金/琥珀强调 + 靛紫辅助；只增加表现手段，不换设计体系。**禁止**高饱和彩色、卡通、手绘涂鸦。

### 组件库

`src/lib/Spatial.tsx`（3D / 人物 / 场景）

| 组件 | 用途 | 关键参数 |
|---|---|---|
| `Solid3D` | 3D 实体文字（厚度 + 金属面） | `text` `size` `depth` `rotY` `rotX` `face` |
| `Crystal` | 多面晶体（金/玻璃） | `x` `y` `size` `spin` |
| `Monoliths` | 金属碑柱群 | `count` `start` `height` |
| `DepthFloor` | 透视网格地面 + 雾 | `horizon` `speed` `opacity` |
| `Silhouette` / `Crowd` | 人物剪影 + 金色轮廓光（只用剪影，不做写实脸） | `x` `y` `scale` `rim` `lean` |
| `ServerAisle` | 数据中心走廊（透视机柜 + 指示灯） | `f` `start` |
| `Skyline` | 城市天际线（楼体 + 窗灯） | `y` `start` |
| `DataStream` | 沿贝塞尔曲线流动的光点 | `paths` `speed` `width` |
| `BeamSweep` | 金色光线扫过 | `start` `dur` `angle` |
| `DotField` | 视差点阵 | `count` `depth` `speed` |
| `LightPool` | 场景光源（呼吸） | `x` `y` `r` `intensity` |
| `Ruler3D` | 空间刻度尺 | `progress` `ticks` `tilt` |
| `FinishFX` | 成片质感层：bloom + 暖金调色 + 颗粒 + 暗角 | `bloom` `grade` `vignette` |

`src/lib/Motion.tsx`（动态图形 / 排版 / 转场）

| 组件 | 用途 |
|---|---|
| `KineticTitle` | 逐行遮罩上升的标题 |
| `NumberRoller3D` | 3D 数字滚轮 |
| `MorphShape` | 六边形→菱形→方形变换 |
| `WipeBars` / `GlitchSlices` / `MosaicReveal` | 条带 / 切片 / 马赛克转场 |
| `WireGrow` | 线框生长 |
| `RibbonFlow` | 光带流动 |
| `CharStagger` | 字符错峰出现 |
| `FrameHUD` | 四角取景框 + 左上角标签 |
| `DepthText` | 景深文字 |

### 高质量动效层（2026-12，优先使用）

新组件在 `src/lib/RefinedFX.tsx`、`src/lib/TransitionsFX.tsx`、`src/lib/Camera.tsx`、`src/lib/palette.ts`。**做新一期时每镜至少用 2 个动效层**（笔触 / 光 / 微粒 / 视差），不要只放静态插画。

| 组件 | 用途 | 关键参数 |
|---|---|---|
| `DrawPaths` | 多条路径错峰描边生长，可带笔尖 | `paths[]` `stagger` `penTip` |
| `HandDrawn` | 手绘线条微抖（boiling），每 3 帧换偏移 | `amp` `every` |
| `MaskReveal` | 圆形 / 斜切揭示 | `shape` `x` `y` |
| `RippleRings` | 同心涟漪（水面/情绪） | `x` `y` `max` `squash` |
| `GodRays` | 体积光 / 丁达尔光束（screen） | `x` `y` `spread` `length` |
| `BokehField` | 散景光斑（景深/空气感） | `count` `minR` `maxR` |
| `DustMotes` | 空气尘埃（更细） | `count` `speed` |
| `GlowTrail` | 沿路径流动的光点 + 拖尾 | `d` `dur` `trail` `loop` |
| `StaggerIn` | 语义错峰入场（最重要元素先出） | `items` `stagger` |
| `SpringPop` | 弹性弹出（数字/印章落地） | `start` `over` |
| `TickerNumber` | 数字滚动 + 轻微运动模糊 | `from` `to` `decimals` |
| `PulseRing` | 单次脉冲环（关键拍） | `x` `y` `max` |
| `InkBloom` | 墨晕扩散（记忆/气味触发） | `x` `y` `max` |
| `FilmGrain` | 动态胶片颗粒（每帧换 seed） | `opacity` `blend` |
| `SoftGlow` | 柔性光晕（光源） | `r` `intensity` `breathe` |
| `SketchMark` | 手绘圈选 / 下划线 / 箭头 | `kind` `x` `y` `w` `h` |
| `HighlightSweep` | 荧光笔扫过（两端渐隐） | `x` `y` `w` `color` |
| `ChromaticEdge` | RGB 色散（少量） | `amount` `opacity` |

**转场**（`TransitionsFX`，8 种材质转场，16–22 帧）：

| 转场 | 材质 | 适合 |
|---|---|---|
| `LiquidWipe` | 液体波浪推进 | 情感、记忆、水面 |
| `IrisOpen` | 圆形光圈从焦点打开 | 结论揭晓、聚焦 |
| `LightLeak` | 暖光漏扫入 | 怀旧、情绪升温 |
| `FilmBurn` | 胶片灼烧 | 强转折、章节断裂 |
| `DepthPush` | 景深推进（scale+blur） | 进入新章节、空间切换 |
| `SilkCross` | 丝绸光带交叉 | 梦境、柔和过渡 |
| `InkSpread` | 墨晕吸入/扩散 | 记忆涌上来 |
| `PaperDissolve` | 纸纤维溶解 | 翻阅、档案、来信 |

**运镜**（`Camera`）：

- `CameraRig` 支持 `pushIn / pullOut / panL / panR / tiltUp / tiltDown / diagTL / diagBR / orbit / handheld / breath / none`；幅度 scale 1.00–1.06、位移 ≤24px。
- `DollyLayer` 做图层视差（depth 0→1），前景动、背景慢。
- `FocusPull` 做焦点转移（前景模糊→清晰）。
- `DepthVignette` 大光圈暗角。
- 每镜按内容选一种运动，不要全片同一条推近；切镜用转场遮住重置。

**色彩**（`palette`）：`theme(base, accent?)` 生成主色 9 级明度 + 互补点缀；`scale / shade / mix / alpha / rotateHue`。原则：暗端用带色相深色，点缀色小面积，避免等明度互补相邻。

**新组件回归**：`src/MotionLab.tsx`（40s，composition `MotionLab`）覆盖全部新动效与转场。改组件后先渲染它，抽 10 帧确认没有回归；交付片不要用 MotionLab 的简陋演示场景。

### 使用规则

- **每期至少 1 个人物/场景镜头 + 1 个 3D 物体镜头**；连续两镜不得同构图、同动效、同转场。
- **SVG 必须动**：静态插画至少加 `DrawPaths`（描边生长）、`HandDrawn`（手抖）、`SketchMark`（圈选/下划线）之一；关键主体优先 `DrawPaths` + `GlowTrail`。
- **每镜两个动效层**：主运动（运镜/生长/揭示）+ 辅助层（光扫/微粒/视差/呼吸），不要只有入场淡入。
- `FinishFX` 每镜加：`bloom 0.25–0.38`，`grade [255,196,130,0.05–0.08]`，`vignette 0.5–0.6`。字幕层不参与。
- 人物只用剪影 + 轮廓光；不要写实五官（恐怖谷）。群像分前后排，后排更小更暗。
- 3D 用 CSS 3D（`preserve-3d` + `translateZ`），**不引入 Three.js**，保证 Remotion 渲染稳定。
- 粒子仍守原规则：全片 2–4 镜；Bokeh/Dust 属于背景空气层，不算「粒子镜头」。
- 转场按情绪选材质，不要全片光扫：结论→光圈/光漏，断裂→灼烧，流动→液体，翻阅→纸溶解。
- 每镜先定「视觉目的」，再选组件；不要为了用组件而用。

### 回归样例

`src/UpgradeTest.tsx`（15s / 450 帧，composition `UpgradeTest`）覆盖 3D 数字、人物群像、数据中心、晶体变换、城市、收束题卡与 12 种新音效。改组件后先跑它，抽 10 帧确认没有回归。

`src/MotionLab.tsx`（40s，composition `MotionLab`）覆盖全部新动效与转场；`src/MotionDemo.tsx`（15s，composition `MotionDemo`）是真实知识镜头示例（潮位曲线 + 手绘圈选 + 数据带 + 退潮灯塔）。新组件改完先渲染这两个，再用于正式片。

### 扩展音效

`tools/make_sfx_extended.py` 生成 `x-*` 共 12 个：`x-riser-long` `x-sub-drop` `x-deep-boom` `x-metallic-hit` `x-hybrid-impact` `x-reverse-swell` `x-glass-shimmer` `x-data-scan` `x-mechanical-lock` `x-ambient-drone` `x-air-whoosh` `x-tense-pulse`。

### 材质转场音效（2026-12）

`tools/make_sfx_cinematic.py` 生成 8 个材质音效，放在 `public/audio/sfx/cine/`，用 `"cine/<name>"` 引用（不带 @）：

| 音效 | 材质 | 配什么转场 |
|---|---|---|
| `cine/water-wave` | 水波 + 气泡 | `LiquidWipe` |
| `cine/film-crackle` | 胶片噼啪 + 低频灼烧 | `FilmBurn` |
| `cine/silk-rustle` | 丝绸摩擦 | `SilkCross` |
| `cine/paper-tear` | 纸纤维撕裂 | `PaperDissolve` |
| `cine/ink-drop` | 墨滴 + 余韵 | `InkSpread` |
| `cine/glass-ring` | 玻璃共鸣 | `IrisOpen` |
| `cine/metal-brush` | 金属拉丝 | 转场前摇 / 机械动作 |
| `cine/air-pop` | 轻爆点 | 标签弹出 / 印章 |

材质音效和转场成对使用，每个 ≥1 次即可；同素材全片 ≤2 次。

- 冲击分三层：`x-hybrid-impact`（主击）+ `x-sub-drop`（低频）+ `x-metallic-hit`（材质）。
- 上升段落用 `x-riser-long` / `x-reverse-swell`；场景切换用 `x-air-whoosh`。
- 长镜头铺 `x-ambient-drone`（音量 ≤0.2）。
- 同一素材 15 秒内不要重复；单镜不超过 3 个事件音。

## 题卡（通用）

- 开场/收尾用同一套题卡语言做书挡，但**每期换样式**，不要连续两期用同一套。
- 一镜一个焦点；数据用一条数据带/四等分栏，不要卡片矩阵。
- 如果题目有“玩家/席位”，用斜向矩形名牌；通用上不要左右两个对称圆、齿轮/发光球、中心放射纹（会像眼睛）。
- 需要 Art Deco 具体配方时看 `references/title-card-art-deco.md` 和 `src/scenes/ScenesTable.tsx`。

## 组件地图

| 文件 | 内容 |
|---|---|
| `src/scenes/ScenesTable.tsx` | Art Deco 开场/收尾牌桌（`table`） |
| `src/Cover.tsx` | 16:9 封面（`Cover` composition） |
| `src/scenes/ScenesBriefing.tsx` | 简报镜头：scoreboard / file / scope / halls / pulse / chips / talent / gates / worldmap / timeline / routes / controls / receipt / nets |
| `src/scenes/ScenesE.tsx` | 通用数据镜头：scaling / compute / power / bars / market |
| `src/scenes/ScenesObservatory.tsx` | 观测台风格：obs_title / obs_clock / obs_define / obs_lineup / obs_bench / obs_divide / obs_arc3 / obs_metr / obs_capex / obs_open / obs_china / obs_gaps / obs_field / obs_silence / obs_close / obs_end |
| `src/scenes/ScenesSketch.tsx` | 未完成图纸风格：sketch_title / sketch_hook / sketch_zeigarnik / sketch_revisit / sketch_dopamine / sketch_uncertainty / sketch_compare / sketch_build / sketch_regret / sketch_loss / sketch_romeo / sketch_memory / sketch_moon / sketch_self / sketch_steps / sketch_end |
| `src/scenes/ScenesNight.tsx` | 夜行城市风格：nt_title / nt_hook / nt_triad / nt_exposure / nt_distance / nt_bridge / nt_scent / nt_similar / nt_disclose / nt_fail / nt_romeo / nt_five / nt_numbers / nt_lastbus / nt_steps / nt_end |
| `src/lib/NightIllustrations.tsx` | nocturne 多基调背景 `NightBg` / `TONES` / 人物 `NFigure` / 街灯 / 雨 / 窗格 |
| `src/CoverNight.tsx` | 竖版 3:4 夜行城市封面（`CoverNightPortrait`） |
| `src/lib/ParticlesFX.tsx` | `BurstFX`：ring / spark / shard / dust / comet |
| `src/lib/Spatial.tsx` | 3D / 人物 / 场景：Solid3D / Crystal / Monoliths / DepthFloor / Silhouette / Crowd / ServerAisle / Skyline / DataStream / BeamSweep / DotField / FinishFX / LightPool / Ruler3D |
| `src/lib/Motion.tsx` | 动态排版与转场：KineticTitle / NumberRoller3D / MorphShape / WipeBars / GlitchSlices / WireGrow / RibbonFlow / MosaicReveal / CharStagger / FrameHUD / DepthText |
| `src/lib/RefinedFX.tsx` | 精细 SVG 动效：DrawPaths / HandDrawn / MaskReveal / RippleRings / GodRays / BokehField / DustMotes / GlowTrail / StaggerIn / SpringPop / TickerNumber / PulseRing / ChromaticEdge / InkBloom / FilmGrain / SoftGlow / SketchMark / HighlightSweep |
| `src/lib/TransitionsFX.tsx` | 材质转场：LiquidWipe / IrisOpen / LightLeak / FilmBurn / DepthPush / SilkCross / InkSpread / PaperDissolve |
| `src/lib/Camera.tsx` | 运镜：CameraRig / moveByIndex / DollyLayer / FocusPull / DepthVignette / BreathCam |
| `src/lib/palette.ts` | 主题色：theme / scale / shade / mix / alpha / rotateHue / colorPlan |
| `src/MotionLab.tsx` | 40 秒动效回归片（composition `MotionLab`） |
| `src/MotionDemo.tsx` | 15 秒真实知识镜头示例（composition `MotionDemo`） |
| `src/UpgradeTest.tsx` | 15 秒能力回归片（composition `UpgradeTest`） |
| `src/lib/Stage.tsx` | `Impact` / `Fade` / `Subtitle` |
| `src/data/world-110m.json` | Natural Earth 110m 地图数据 |

## 动效与声音（briefing）

- **粒子**：`src/lib/ParticlesFX.tsx` 的 `BurstFX` 有 5 种形态：`ring` / `spark` / `shard` / `dust` / `comet`。全片只用 2–4 个镜头；开场/最高潮用 `ring + spark`，切断用 `shard`，其余镜头不要铺粒子。
- **全屏节拍**：`BeatRim` 已移除，不要给每个镜头加边缘光；`beatImpact` 在 briefing 下 1.5×，`Impact` 白闪是径向光。
- **音效**：`public/audio/sfx` 已接入 motion-craft 的 68 个 CC0/合成音效。
- **转场分配**：scoreboard → `maximize`；file → `swipe`；timeline → `scroll`；scope/pulse/gates → `whoosh-soft`；chips/nets → `swoosh`；worldmap → `swipe`；routes → `scroll`；controls → `glitch`；receipt → `minimize`；table → `cinematic`。
- **事件音**：计分板三次落定 → `tick-soft`；时间轴六节点 → `m1`；论文/小票 → `k1`/`k2`；盖章 → `k4`；筹码 → `pop-pluck`；六道门 → `u9`；切断 → `glitch` + `chop` + `u7`；地图 → `u10` + `confirm-glass`。
- **规则**：每个 SFX 必须绑到真实动作帧（计数落定、节点出现、切断、盖章），不要给字幕逐字配音，也不要用定时器盲放。

## 交付前自检

1. `npx tsc --noEmit`
2. `python tools/new_episode.py <slug> --check`
3. `python tools/render_episode.py <slug> --draft`，然后**抽 100% 原图**看以下四项，不要只看缩略图：
   - 面板/卡片是否重叠（重点查 `flex gap` + `margin` 双算）
   - 右侧 HUD / 注释是否被相机推边裁掉
   - 字幕是否压住主体
   - 关键数字是否在动画结束后真的到达目标值
3b. `python tools/qa_overview.py <slug>`：看时间总览，确认无黑场/静止段，前 15 秒每 2–3 秒有视觉变化。
3c. `python tools/qa_episode.py <slug>`：一次跑完静态 + 动态 QA——拍数/镜头类型/字号长度/小注压字幕/专属音效数/转场种类/封面，黑场/冻结/响度 LUFS/每镜运动能量/相邻镜重复；输出 `qa/report.txt`、按镜编号的 `qa/shots_contact.png`、360p 小窗检查图。FAIL 非 0 退出。
3d. `python tools/preview_shot.py <slug> 4,7`：只渲指定镜头，30–60 秒出单镜视频 + 首/中/尾对照；改一镜不必重渲全片。
4. `ffmpeg -i <final> -af volumedetect -f null -`：平均 ≈ -13dB，峰值 ≤ -1dB。
5. 声音自检：unique source ≥ 15；transition 种类 ≥ 6；同一 transition 不要连续出现 3 次。
6. 动效自检：粒子镜头 2–4 个；至少 3 种 `BurstFX` variant；关键拍有全屏 `ring`；不要连续 3 镜同一种效果。
7. 年份自检：非历史节点不得出现上一年的旧标签；年度报告要标注「报告年份 / 数据年份」。
8. 封面自检：`cover_portrait.png`（1080×1440）存在，标题和两个数字在缩略图下可读。
8b. 图像多样性自检：并排看 16 帧缩略图，同一人物剪影 / 构图 / 图标出现 ≥3 次就要换主体；人物剪影全片 ≤2 镜。
9. 交付：`episodes/<slug>/out/<slug>_final.mp4` + `cover_portrait.png` + `notes.md`。

## 已知坑

1. **字体**：`@font-face` 在这个 Chromium 环境不生效，只能用系统字体栈。
1b. **整片渲染会 Page crash**：本期在 281 / 1358 帧两次崩溃，整片重来。`render_episode.py` 现在默认 >1500 帧分块（650 帧/块，`--muted`），失败块重试并自动降并发 16→8→4，块完成即保留；音频单独 `--codec=wav` 渲染后做 EBU R128 两遍法再合并。崩溃只需重跑，已完成的块会 skip。
1c. **单镜预览替代人工抽帧**：`preview_shot.py` 按 `content.json` 的 beats 自动算帧区间；QA 的按镜抽帧按镜号命名，不再用 f/g/n/p 前缀散落。
1d. **渲染前先清残留 headless**：被中断的 Remotion 任务会留下 `chrome-headless-shell` 进程，和新任务一起抢 CPU，实测能让渲染慢 10 倍（250 帧从 20 秒变 4 分钟）。重渲前 `Get-Process chrome-headless-shell | Stop-Process -Force`，或确认没有旧渲染在跑。
2. **3D 镜头**（`lamp`/`board`）画面里是黎曼的公式，新题材要么重跑 Blender 传新公式（`tools/blender/*.py` 支持命令行参数），要么换类型（非数学题材建议直接用 `ScenesE` 的镜头）。
3. **`RollingNumber` 需要显式宽度**，否则容器塌陷、数字不显示。
4. **日期列滚动**终点是 `len-2`，不是 `len-1`。
5. **音频峰值**：BGM 0.5–0.6（sketch）/ 0.75（classic）+ 多层 SFX 仍可能顶到 0dB，必须跑 limiter（`render_episode.py` 内置 0.80；峰值仍接近 0dB 时用 0.72）；sketch 实测 −1.6dB。
6. **网格间距**：flex `gap` 和子元素 `marginRight` 不能同时用，否则横向间距双算、面板会溢出并互相重叠。只保留一种。
7. **相机推边**：`Impact` 的 camera zoom 会把 `right: 64` 的 HUD/注释推出画面；右侧安全边距至少 100px。
8. **卡片矩阵**：4 张 286px 小卡 + 30px 数字在 1080p 会视觉重叠；改用一条数据带 / 四等分栏。
9. **齿轮/发光球**：齿纹、霓虹圆容易显得廉价；题卡玩家用斜向矩形座位名牌。
10. **缩略图 QA**：缩略图看不出重叠/裁切；必须抽 100% 原图看。
11. **眼睛构图**：横椭圆 + 左右对称圆、或中心放射纹，会被看成一张脸；题卡用长圆角桌 + 斜向名牌。
12. **新增 substyle 的注册点**：在 `Main.tsx` 要同时改 5 处——`renderScene`、`Fade`（硬切判断）、`Sweep` 颜色、`Subs` 分支、`EndFade`；再在 `theme.ts` 的 `beatImpact` 里给强度倍率。漏一处会出现黑场或字幕不显示。
13. **新镜头必须登记**：`tools/new_episode.py` 的 `KINDS` 要加类型，否则 `--check` 报「未知镜头类型」；`title/end/hook/table` 之外若允许无字幕，也要加进第 90 行的例外列表。
14. **`Silhouette` 的 `breathe` 不是帧数**：组件内部是 `scale(1 + breathe * 0.012)`，要传 `Math.sin(f / 24)` 这类 -1..1 的呼吸值。直接传 `f` 会把人物放大到 5 倍以上，头盖标题、脚压字幕。
15. **新 substyle 注册点仍是 5 处**：`renderScene`、`Fade`、`Sweep`、`Subs`、`EndFade`；`sketch` 还额外改了 `MainVideo` 的 `paperBg`、`Impact` 的 `flashColor`、`bgmVolume` 的 base/duck。漏改会黑场或字幕不显示。
16. **MiniScene 与 MiniIcon 是两套图形**：`MiniScene` 只认 window/bus/desk/roof/sea/class，其余 kind 必须回退 `MiniIcon`；`MiniPhoto` 内部要用 `MiniScene`，直接用 `MiniIcon` 遇到 window/class 会空白。
17. **相机每镜重置会「跳」**：`Impact` 默认 camera 路径每镜从 1.035 推到 1.072，切镜瞬间跳回起点，画面会突然缩一下。新 substyle 要么传固定 camera（`camera={[[0,1,0,0],[1,1,0,0]]}`），要么让路径首尾一致；不要每镜都推近后重置。
18. **字幕不要在镜头中途切换**：`sub` 在 0.48 处淡出、`sub2` 淡入，两段长度不同时字幕框会上下跳。tide 的做法是 sub/sub2 同时显示（最多两行）；长文案拆句但同屏，不要中途换行。
19. **轴/刻度要渐显**：时间轴、潮位尺的刻度用 `if (p > shown) return null` 会一个个突然出现，看起来像跳。改成按 `shown - p` 算透明度渐入；曲线末点用连续插值位置，不要按点索引跳。
20. **同一图像主体不要跨期复用**：手机/聊天界面/深夜房间在 like_reasons、first_love、what_if、proust 都出现过；再出现会被观众认成「同一个壳」。hook 和反例镜头必须换具象主体（日记本、旧照片、唱片店、卡片墙等）。
21. **浅底上不要用块状转场**：MosaicReveal 的浅色方块在米白/黎明镜头上像白屏卡死；深色主题才用马赛克。浅底/情感题材优先光扫（Sweep）+ 细条带（WipeBars）。
22. **短 BGM 的尾部静音**：用户给的抖音 MV 音轨常在最后 1–2 秒静音，`-stream_loop` 硬循环会「放完停一下再重来」。必须跳过尾部静音 + 2.5s acrossfade（`new_bgm.py` 的 `loop_to` 已改）。
23. **默认音量偏小**：BGM base 0.70 时成片平均约 −18.6dB，抖音会显得轻。渲染后在 `content.json` 写 `"master": "gain", "gainDb": 4.5–5"`，`render_episode.py` 会做增益 + limiter；目标平均 −13.5～−14dB、峰值 ≤ −1dB。
24. **底部小注会压双行字幕**：字幕 `sub + sub2` 同屏时高度约 150px，顶部在 y≈866；画面小注（note）必须放在 y≤800，或收窄到不进入字幕横向范围。交付前抽帧专门看有 `sub2` 的镜头。
25. **循环第二段不要回到 0 秒**：很多歌开头 3–5 秒是安静前奏，整曲循环会让接缝掉 10dB 以上。第二段应从第一拍（或主歌起点）进入，两段等长再做 acrossfade。

## 质量基线

参考 `episodes/riemann/out/riemann_final.mp4`：

- 每镜头持续推近/漂移（`Impact` 的 camera 路径）
- 镜头持续推近/漂移（`Impact` 的 camera 路径），但不逐拍震动
- 关键节点粒子（classic 用 `Burst`；briefing 用 `BurstFX` 的 ring/spark/shard/dust/comet）
- 场景切换音效（`transition-*`，按语义分配，不要两种轮流）
- 字幕不参与冲击和相机
- 背景公式碎片、胶片颗粒、卡片图标
- 题卡：一个焦点；数据带四等分；无对称圆、齿轮、放射纹
- `episodes/what_if` 作为当前基准：第 0 帧完整钩子、3 秒内反常识、每镜两个视觉事件、时间总览无黑场/静止。

## 外部参考与工具（2026-11 调研）

只读、隔离在 `.ref/external_skills/`，不直接运行外部脚本；确认许可证后只借鉴做法。

| 来源 | 可吸收的点 |
|---|---|
| `zhuyansen/awesome-claude-video-skills` | 180 个开源视频 skill 索引，按导演/分镜/动效/QA 分类；找方向时先查这里 |
| `Zane-0x5a/remotion-director`（MIT） | **批评环**：评审只看 brief + 像素，不看设计稿；**时间总览 + 定态帧**。已吸收为 `tools/qa_overview.py` 和「QA 独立看片」原则 |
| `remotion-dev/skills` | 官方 Remotion 最佳实践路由（字幕/地图/3D/渲染/交互），组件写法以它为准 |
| `Zane-0x5a/remotion-director`（本地 `.ref/external_skills/`） | 已吸收：critic loop「只看像素、按时间总览 + 定态帧」，`qa_episode.py` 的按镜抽帧和运动能量检查按它做 |
| `lxgw/LxgwWenKai`（OFL 1.1） | 可接入字体：手写感衬线，适合引文/小注；当前未接，主标题仍用系统宋体 |
| `@remotion/lottie` + LottieFiles | 可接入：雨/烟/尘/鸟等循环环境动画；需逐帧 seek，风格要筛，当前未接 |
| Rive | 不接：无稳定 Remotion 逐帧 seek 集成，状态机对帧率敏感 |
| PySceneDetect / imagehash | 可选 QA：更准的镜头切分/重复构图检测；当前用 ffmpeg + 灰度差足够 |
| `SallyRS/video-director` | 59 部电影的导演规则、brief→render 的验收流程 |
| `mileson/chaojifeng-video-design` | 叙事骨架、声画节奏、交付验收 |
| `mattypark/Motion-graphics-skill` | 运动图形、字幕、声音设计的分工 |

**生图与 3D 的定位**

- **ComfyUI**（本地，RTX 5060 8GB 可跑 SDXL / Flux 量化）：适合批量生成背景、材质、场景图，再用 Remotion 叠加代码图。主流程之外的「素材工厂」，安装独立，不替代分镜。
- **Blender**：已有 `tools/blender/`，用于 3D 物体/场景镜头；不引入 Three.js。
- 原则：代码图保底、生图只做背景/材质、3D 只做物体镜头；任何外部素材都要在 `notes.md` 记来源。