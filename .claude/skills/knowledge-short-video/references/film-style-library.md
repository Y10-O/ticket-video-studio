# 影片风格库（lemo-opuscar）

本项目的视觉风格参考库，来源：[lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)（99 种纯代码影片风格）。
本地路径：`reference/tool_reviews/lemo-opuscar/`。

## 怎么用

1. 选题确定后，从下表挑 1–2 个风格做候选，读 `styles/<目录>/STYLE.md`。
2. 只取它的**视觉规范**：材料、色彩逻辑、字体角色、运动质量、相机语法、声音调色板、忌讳。
3. 落到本项目自己的 Remotion 组件里实现；分镜、叙事结构、16 镜节奏仍按 `SKILL.md`，不搬它的故事和镜头表。
4. 需要看风格样片帧时，在库根目录跑：
   ```bash
   node core/render/still.mjs styles/<目录>/demo 1.5 3
   ```
   样片素材不在 git 里；先跑 demo 的 `kit/tools/fetch_fonts.py`（Windows 需 `PYTHONUTF8=1`），完整重建还要源图和模型，通常不必做。

## 与知识视频最相关的风格

| 风格 | 目录 | 适合 |
|---|---|---|
| 工程简报板 Engineering Briefing Board | `briefing-board` | 工程对比、方案评审、参数说明 |
| 数据叙事 Data Storytelling | `dataviz` | 数据趋势、排名、比例 |
| 数据实物化 Data Physicalization | `data-physical` | 把数字变成堆叠/长度/重量 |
| 等距信息图 Isometric Infographic | `iso-infographic` | 系统结构、层级、流程 |
| 工程蓝图 Blueprint | `blueprint` | 原理、结构剖面、技术解释 |
| 产品拆解 Exploded Teardown | `teardown` | 硬件、组件、成本构成 |
| 地铁线路图 Transit Map | `transit-map` | 路线、演化、分支 |
| 立体地图解说 3D Map Explainer | `map-explainer` | 地理、产业分布 |
| 卫星简报 Satellite Briefing | `satellite-briefing` | 地理、遥感、宏观数据 |
| 表格动画 Spreadsheet Film | `spreadsheet` | 财务、对比表、账本 |
| 暗色科技发布 Dark Tech Keynote | `dark-keynote` | 发布会式结论、产品介绍 |
| 瑞士动态排版 Swiss Motion Graphics | `swiss-motion` | 强排版、数字标题、观点 |
| 象形运动图形 Pictogram Motion | `pictogram-motion` | 抽象关系、人群、比例 |
| 扁平尺度漫游 Scale Zoom Explainer | `flat-space-explainer` | 尺度对比、量级解释 |
| 分色机械图解 Color-Coded Mechanism | `precise-mechanism` | 机械、流程、因果 |
| 流水线图解 Assembly-Line Diagram | `assembly-line-diagram` | 产业链、步骤、分工 |
| 白模投影 Projection-Mapped Model | `white-model` | 建筑、模型、空间 |
| 示波器数学 Oscilloscope Math | `oscilloscope-math` | 数学、物理、曲线 |
| 电路板 Circuit Board | `circuit-board` | 芯片、硬件、算力 |
| 萤火光点 Firefly Pointillism | `firefly-pointillism` | 氛围、夜景、情绪收尾 |
| 流场风线 Flow-field Wind Lines | `flow-field` | 流动、趋势、网络 |
| 硬核信息 Hardcore Info | `hardcore-info` | 高密度信息、技术向 |

完整索引见 `styles/README.md`（英文/中文名 + 目录 + 样片名）。

## 边界

- 不要把 lemo 的 skill/插件装进本项目接管流程；它自己的 99 种风格是"整片一种风格"，本项目是"每期换画面语言 + 16 镜结构"。
- 不复制它的样片故事、台词、镜头表；只学技法。
- 它的 `core/` 工具（still/video/mix/TTS）可以单独用，但默认不接入主流水线。
- 许可：库内素材各有 CC/OFL 说明，见各风格目录的 `CREDITS`；字体为 OFL。