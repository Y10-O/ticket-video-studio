# 从源码启动 AiToEarn

在仓库根目录运行以下命令。准备 Git、Node.js 24、pnpm 10.33.0 和带 Compose v2 的 Docker。Docker 仅运行 MongoDB 单节点副本集、Redis 和 RustFS，前后端直接使用源码。首次安装 pnpm 可运行 `npm install --global pnpm@10.33.0`。

```sh
pnpm --dir project/aitoearn-backend install --frozen-lockfile
pnpm --dir project/aitoearn-web install --frozen-lockfile
docker compose -f scripts/compose.source.yml up -d --wait
node scripts/source-dev.cjs setup
```

首次初始化会在两个后端应用的 `config/local.config.yaml` 生成配套的随机密钥，准备本地存储桶、开发账号及专用于本机的自动登录令牌。配置与令牌由 Git 忽略。重跑会沿用现有配置。依赖服务只监听本机的 27018、6380、9100 端口，使用独立的 Compose 数据卷。

在三个终端各运行一条命令，等待后台编译完成。

```sh
node scripts/source-dev.cjs server
node scripts/source-dev.cjs ai
node scripts/source-dev.cjs web
```

打开 [本地账号页](http://127.0.0.1:6061/zh-CN/accounts)。[主服务健康检查](http://127.0.0.1:3002/health) 和 [AI 服务健康检查](http://127.0.0.1:3010/health) 均应返回 `OK`。每个终端按 Ctrl+C 结束源码服务，运行 `docker compose -f scripts/compose.source.yml stop` 可停止基础服务并保留数据。若端口已有开发实例占用，在新检出首次执行 setup 前设置 `AITO_SOURCE_SERVER_PORT`、`AITO_SOURCE_AI_PORT`，启动 web 前设置 `AITO_SOURCE_WEB_PORT`。使用本地频道时，请在启动主服务和 Web 的终端传入一致的端口环境变量；可用 `AITO_SOURCE_WORKER_PORT` 更改执行器端口。

### 虚拟主播（Windows x64）

安装 Git 和 uv，然后在 `project/virtual-host` 运行 `.\scripts\restore.ps1`。首次安装后重启源码主服务，在「矩阵直播 → 主播设置」填写 OpenAI 兼容接口地址、模型名和自己的 API Key。可选 Chat Completions 或 Responses。默认语音使用在线 Edge TTS，也可选系统中文语音。启动和聊天均无需本地推理模型。[虚拟主播与独立排练说明](../project/virtual-host/README.md)

### 本地频道发布（Windows x64，可选）

扫码和桌面发布使用独立的 social-auto-upload 执行器。以下 PowerShell 命令在 AiToEarn 根目录执行，准备 Python 3.12、浏览器和参考配置。请保留首次创建的 `.local/data/douyin-local`，其中包含本机 Windows 用户保护的凭据密钥。

```powershell
git clone https://github.com/dreammis/social-auto-upload.git .local/social-auto-upload
git -C .local/social-auto-upload checkout ea113097bd14956975129f0008ecccd221d02218
Push-Location .local/social-auto-upload
Copy-Item conf.example.py conf.py
uv sync --frozen --extra web --python 3.12
uv pip install --python .venv/Scripts/python.exe playwright==1.58.0 tinycss2==1.5.1
.\.venv\Scripts\python.exe -m playwright install chromium
.\.venv\Scripts\python.exe -m patchright install chromium
Pop-Location
```

启动 AI 服务的方式同上。在主服务终端运行 `.\scripts\source-channels.ps1 -SauRoot .local/social-auto-upload`，它会同时启动主服务与本机执行器（3086）。在 Web 终端设置 `$env:NEXT_PUBLIC_LOCAL_DOUYIN='1'` 和 `$env:NEXT_PUBLIC_LOCAL_CHANNEL_STORAGE='mongo'` 后启动 Web。账号页即可绑定自己的平台账号。执行器日志位于 `.local/channels.err.log`。原有 SQLite 数据的迁移操作见 `scripts/douyin-local/storage.ps1`，新检出可直接使用空数据库。
