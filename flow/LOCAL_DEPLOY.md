# Flow 本地部署说明

本机没有 Docker / WSL，因此采用**源码模式**部署：Node 服务直接运行，MongoDB、Redis、S3 兼容存储以本地进程方式启动。

## 访问地址

- Web：<http://127.0.0.1:6061/zh-CN/accounts>
- 主服务健康检查：<http://127.0.0.1:3002/health>
- AI 服务健康检查：<http://127.0.0.1:3010/health>
- 本地 S3：<http://127.0.0.1:9100>

首次打开会自动登录默认账号 `admin@aitoearn.local`，登录令牌在 `.local/login-token`。

## 服务与端口

| 服务 | 端口 | 说明 |
| --- | --- | --- |
| Web (Next.js dev) | 6061 | 前端界面 |
| aitoearn-server | 3002 | 主 API |
| aitoearn-ai | 3010 | AI 服务 |
| MongoDB | 27018 | 单节点副本集 `rs0`，数据在 `.local/mongo` |
| Redis | 6380 | 数据在 `.local/redis` |
| S3 (SeaweedFS) | 9100 | 本地对象存储，数据落盘在 `.local/seaweed-data`，重启不丢 |

## 启动 / 停止

```powershell
# 在 Flow 根目录
powershell -ExecutionPolicy Bypass -File .local\start-local.ps1

# 只停应用服务（保留数据库）
powershell -ExecutionPolicy Bypass -File .local\stop-local.ps1

# 连 MongoDB / Redis / S3 一起停
powershell -ExecutionPolicy Bypass -File .local\stop-local.ps1 -All
```

日志在 `.local/logs/`：

- `server.out.log` / `server.err.log`
- `ai.out.log` / `ai.err.log`
- `web.out.log` / `web.err.log`
- `mongod.log`
- `seaweed.out.log` / `seaweed.err.log`

## 已安装的依赖

- Node.js 24.19.0（系统已有）
- pnpm 10.33.0（全局安装）
- MongoDB 8.0.6（解压在 `.local/bin/mongodb-win32-x86_64-windows-8.0.6`）
- Redis 5.0.14（系统已有，使用独立配置 `.local/redis.conf`）
- SeaweedFS 4.56（`.local/bin/seaweedfs/weed.exe`，提供持久化 S3 API；内部端口 9333/8080/8888 仅本机监听）

## 重要说明

1. **这是本地开发模式**，不是生产部署。生产环境建议使用仓库自带的 `docker-compose.yml`，并把 S3 换成 RustFS / MinIO / 云对象存储。
2. **S3 由 SeaweedFS 提供，数据落盘在 `.local/seaweed-data`**，重启不丢。要清空素材直接删除该目录（需先停服务）。旧的 moto 环境保留在 `.local/moto-venv`，已不再使用。
3. MongoDB 是无认证的本地副本集，只监听 `127.0.0.1:27018`，不要暴露到公网。
4. 两个服务的本地配置在：
   - `project/aitoearn-backend/apps/aitoearn-server/config/local.config.yaml`
   - `project/aitoearn-backend/apps/aitoearn-ai/config/local.config.yaml`
   这两个文件包含 JWT 密钥，已被 Git 忽略，不要提交。
5. 抖音等平台的发布授权需要在「配置管理 → 发布渠道 / Relay」里配置。本机发布执行器（social-auto-upload）是可选项，见 `docs/local-source.md`。
6. Web 当前是 `next dev`，首次访问某个路由会编译，可能等十几秒；生产构建请用仓库的 Docker 方案。
