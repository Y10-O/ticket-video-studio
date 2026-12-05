# Ticket Video Studio

票务短视频批量生产流水线：一条 JSON 出竖屏成片（1080×1920），基于 Remotion + Python。
面向演出/体育/剧场票务的"信息型转化"内容，也可用来做知识类横屏视频。

> 本项目只负责"出片"。发布、账号、票源资质、平台合规由使用者自行负责。

> ⚠️ **使用前请先读 [NOTICE.md](NOTICE.md)**：版权与素材授权、票务与广告合规、平台账号规则、技术注意事项、开源发布前自查清单都在里面。

## 能做什么

- **票务模板**：单 SKU 一条视频，约 28 秒，8 个镜头
  - 开场：城市 + 演出名 + 票价起 + 开票时间
  - 为什么值得看：三条卖点 + 想看人数
  - 怎么选：座位图 + 三条选座建议
  - 时间地点：日期 / 场馆 / 地址
  - 票价档位：在售 / 紧张 / 售罄
  - 余票与倒计时
  - 站内购买路径 + 退改说明
  - 购票须知（含"官方渠道"印章）
- **批量渲染**：`tickets/` 下放 N 个 JSON，一条命令出 N 条视频
- **知识视频模板**：保留原有的 16 镜横屏流水线（`episodes/`），可转竖屏
- **本地发布（可选）**：对接 AiToEarn 本地频道 worker，多账号发布

## 快速开始

需要 Node.js 18+、Python 3.10+、FFmpeg。

```bash
# 1. 安装渲染依赖
cd remotion-app
npm install

# 2. 渲染一条示例票务视频
cd ..
python tools/render_ticket.py tickets/concert.json

# 3. 批量渲染
python tools/render_ticket.py tickets/
# 输出：tickets/out/<id>.mp4 + manifest.json
```

冒烟检查：

```bash
python tools/render_ticket.py tickets/ --dry-run   # 只校验字段，不渲染
```

## 一条票务 JSON 长什么样

完整字段见 `tickets/concert.json`。最小可用：

```json
{
  "id": "my-show",
  "city": "上海",
  "show": "某演出",
  "dateText": "7 月 18 日 19:30",
  "venue": "某体育馆",
  "priceFrom": 380,
  "tiers": [
    { "name": "看台", "price": 380, "status": "在售" },
    { "name": "内场", "price": 880, "status": "紧张" }
  ]
}
```

建议补全的字段：

| 字段 | 作用 |
|---|---|
| `showLines` | 首屏两行标题，避免自动断词 |
| `decision` / `decisionTitle` | 选座建议（Q/A 三条） |
| `why` / `whyTitle` / `socialProof` | 卖点与社会证明 |
| `refundText` | 退改说明 |
| `captions` | 每个镜头的硬字幕，关键词自动高亮 |
| `accent` | 主题色：`gold` / `red` / `cyan` |
| `poster` | 海报图路径（放在 `remotion-app/public/` 下） |

## 目录结构

```
ticket-video-studio/
├── remotion-app/          # Remotion 渲染工程
│   ├── src/Ticket.tsx     # 票务竖屏模板
│   ├── src/Main.tsx       # 知识视频横屏模板
│   └── public/audio/      # BGM 与音效
├── tools/
│   ├── render_ticket.py   # 票务批量渲染
│   ├── portrait.py        # 横屏转竖屏
│   ├── publish_local.py   # 本地频道发布（可选）
│   ├── make_and_publish.py# 一键渲染 + 发布
│   └── ...                # 知识视频流水线脚本
├── tickets/               # 票务 SKU 数据（示例）
├── episodes/              # 知识视频各期
└── templates/             # 分镜骨架
```

## 内置 AiToEarn Flow 源码（`flow/`）

`flow/` 是 [AiToEarn](https://github.com/yikart/AiToEarn)（MIT 许可证）的源码副本，用于本机发布链路与账号管理的参考实现。

- 已排除：`node_modules`、构建产物、`.local` 本地数据、`local.config.yaml` 个人配置、登录 token、日志、数据库文件
- 目录内保留原项目的 `LICENSE` 与版权声明，使用时请遵守其 MIT 条款
- 需要运行它时，按 `flow/README.md` 自行安装依赖，并复制 `config.yaml` 为你自己的配置（不要提交个人密钥）

## 音乐与素材

- 仓库内的 `remotion-app/public/audio/ticket-bgm.m4a` 是**静音占位**，请替换成你有权使用的音乐。
- 知识视频的 `audio/bgm.m4a` 与 `audio/sfx/` 为项目自带音效，使用时请自行确认授权范围。
- 海报、剧照、现场视频必须取得书面授权；不要在未授权时用于商业发布。

## 接 AiToEarn 本地发布（可选）

`tools/publish_local.py` 会把成片提交到本机的 AiToEarn 本地频道 worker（默认 `127.0.0.1:3086`）。
需要先在本机跑起 AiToEarn 本地环境，并提供登录 token：

```bash
export AITOEARN_TOKEN_FILE=/path/to/login-token   # 或 --token-file
python tools/publish_local.py <slug> --account <本地账号UUID> --title "标题"
```

不使用 AiToEarn 时，直接把 `tickets/out/*.mp4` 手动上传即可，其余功能不受影响。

## 合规提醒

票务内容涉及平台与法律风险，发布前请确认：

- **资质**：营业性演出许可证、票务代理合同、生活服务类目报白（挂团购必需）
- **信息真实**：票价、场次、余票必须来自票务系统，不得编造
- **广告法**：避免"最好""第一""秒空""内部票""保证有票"等表述
- **站外导流**：不要在视频里放微信、二维码、外链；用站内搜索词或团购入口
- **AI 标识**：使用 AI 生成画面或配音时，按《人工智能生成合成内容标识办法》加标识

## 已知限制

- 知识视频模板的 letter 系列组件是"纸张 / 文学"视觉，部分装饰文案未参数化
- 票务模板目前是数据驱动的图形排版，没有接入真实海报素材时以版式取胜
- 批量渲染为串行执行；需要更高吞吐可自行加并发调度

## 许可证

MIT，见 `LICENSE`。