# example

**这是格式示例，不是事实陈述。** 里面的数字是流程参数（16 镜、200 拍、100 秒）
或明确标注的示意值；画面组件里也有少量为演示写死的文案，正式使用前请按题材替换。

## 这一期演示什么

- 一期 = 一个 `content.json` + 一个 `notes.md`
- 每镜声明 `kind`（组件）与 `beats`（占几拍），总和等于 `remotion-app/src/data/beats.json` 的长度
- `sub` 是字幕；`heading` 是标题/金句（每段 `[文本, 颜色]` 横向拼接成一句）
- 数据镜头用 `items` / `lines` / `rows` / `axes` 等字段

## 替换顺序

1. 换 BGM：`python tools/new_bgm.py <音频> --duration 100`
2. 按打印的建议拍数重排 `scenes[].beats`（或新建时加 `--fit`）
3. 替换 `title` / `tl` / `tr` / `sub` / 数据结构里的示例文案
4. `python tools/new_episode.py example --check`
5. `python tools/preview_shot.py example 1,8,16` 看单镜
6. `python tools/render_episode.py example` 出成片

## 组件内置文案

部分 `src/scenes/ScenesBriefing.tsx` / `ScenesTable.tsx` 的镜头是为某期题材写的，
内部有写死的标签（如座位牌、论文摘要、年份轴）。复用这些镜头时，先在组件里把
常量改成字段或删掉，再用。通用性较好的镜头：`title`、`end`、`scoreboard`、
`bars`、`compute`、`power`、`scaling`、`chips`、`gates`、`talent_radar`、
`worldmap`、`routes`、`controls`、`receipt`、`nets`、`lean`。

## 素材与版权

示例的 BGM 由 `tools/make_demo_bgm.py` 合成；字体为 Noto Serif SC（OFL）。
