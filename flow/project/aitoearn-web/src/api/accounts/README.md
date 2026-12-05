# accounts API

## 模块边界

渠道账号、账号分组与排序。MongoDB 模式下，本地账号、任务和日历的读取通过主服务 `local-channels` 接口。扫码、上传和查询平台作品由本机执行器处理。

## 文件清单

- `live.api.ts`、`live.types.ts` 对接主服务 `v2/channels/live`，读取抖音账号、保存主播配置、启停指定场次并记录人工关播确认。

- `account.api.ts`
- `account.types.ts`
- 本地频道使用同一鉴权客户端连接本机服务。按频道请求 `GET /state?platform={platform}`，通过 `POST /login` 绑定账号，`GET /social/{platform}/forms` 提供该平台支持的表单。即时发布通过 `POST /accounts/{account}/posts/{requestId}/{mode}` 提交，重复请求沿用同一任务编号。
- 本地抖音工作台复用 `douyin-local.api.ts` 的登录会话。商品视频使用独立路径 `/accounts/{account}/product-videos/{requestId}`，商品核对使用 `/jobs/{jobId}/product-review`，返回字段见 `douyin-product.types.ts`。
- 本地抖音赛事门票请求使用 `ticket-videos`（定时使用 `scheduled-ticket-videos`）。`ticket` 包含挂载类型、购买目标、赛事和日期，`intent=preview` 只核对发布页。草稿通过 `PUT material/info/{id}/douyin-ticket` 保存或清除票务配置。
- 抖音账号详情使用 `douyin-video.api.ts`。本机执行器通过 `GET /accounts/{account}/works` 读取一页创作者视频，接收状态和平台游标。账号任务走 `GET /account-video-tasks?account=…&page=1`，Mongo 模式经主服务读取。平台授权账号使用渠道发布记录接口。
- 草稿发布弹窗与抖音工作台共用 `postLocalDouyinVideo()`。带货视频提交商品链接、短标题和 `intent`；演练使用 `preview`，确认发布使用 `publish`，两者使用独立的请求编号。
- 抖音频道卡片调用 `startDouyinLogin()`，使用返回的任务 ID 跟踪扫码。绑定成功后在「我的抖音账号」显示平台昵称，再次进入工作台可以查看已登录账号。

## 接口清单

发布渠道目录通过本机服务 `GET /accounts` 获取当前用户跨平台的账号 ID、备注、平台和登录状态。

本地「任务记录 → 本地抖音发布」按当前用户分页读取 `GET /publish-history?page=1`。通过 `POST /publish-history/{jobId}/check` 查询该账号在创作者中心的作品列表，本地提交状态与平台查询结果分别保存。

发布日历通过 `GET /calendar-records?start=…&end=…` 读取可见日期内的本地发布和定时任务。MongoDB 模式支持用 `account` 或 `space` 筛选。起止参数为 Unix 秒，包含起点、不含终点。`time_source` 区分平台发布时间、本地提交时间、计划时间和旧任务创建时间。

MongoDB 模式下，定时上传使用单独的 `scheduled-` 路径（例如 `/accounts/{account}/scheduled-videos/{requestId}`），并传入 Unix 秒 `scheduledAt`。执行器保存媒体并在到期后认领任务。`GET /job?job=…` 按当前用户查询任务进度，`POST /jobs/{jobId}/cancel-schedule` 取消尚未认领的任务。

| 方法                            | 请求                                         | 说明         |
| ------------------------------- | -------------------------------------------- | ------------ |
| `apiUpdateAccountGroupSortRank` | `PATCH v2/channels/account-groups/{param}`   | 更新分组排序 |
| `createAccountGroupApi`         | `POST v2/channels/account-groups`            | 创建账号分组 |
| `createChannelAccountApi`       | `POST v2/channels/accounts`                  | 创建账号     |
| `deleteAccountApi`              | `DELETE v2/channels/accounts/{param}`        | 删除账号     |
| `deleteAccountGroupApi`         | `DELETE v2/channels/account-groups`          | 删除账号分组 |
| `getAccountDetailApi`           | `GET v2/channels/accounts/{param}`           | 账号详情     |
| `getAccountGroupApi`            | `GET v2/channels/account-groups`             | 账号分组列表 |
| `getAccountListApi`             | `GET v2/channels/accounts`                   | 账号列表     |
| `refreshAccountFansApi`         | `GET v2/channels/accounts/{param}/analytics` | 账号数据     |
| `updateAccountGroupApi`         | `PATCH v2/channels/account-groups/{param}`   | 更新账号分组 |

## 类型清单

| 名称                         | 类型        | 说明                                  |
| ---------------------------- | ----------- | ------------------------------------- |
| `AccountGroupItem`           | `interface` | AccountGroupItem 数据结构。           |
| `AccountListData`            | `interface` | AccountListData 数据结构。            |
| `CreateChannelAccountParams` | `interface` | CreateChannelAccountParams 请求参数。 |
| `SocialAccount`              | `interface` | SocialAccount 类型。                  |
| `SortRankItem`               | `interface` | SortRankItem 数据结构。               |
| `SortRankRequest`            | `interface` | SortRankRequest 请求参数。            |

## 常量清单

| 名称 | 类型 | 说明 |
| ---- | ---- | ---- |
