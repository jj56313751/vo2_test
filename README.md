# Taro 用户管理系统

面向微信小程序的移动端用户管理前端，使用 Taro React DSL、TypeScript strict、Zustand、React Hook Form + Zod 和 SCSS CSS Modules。内置 json-server Mock API，实现六字段用户创建、无限滚动目录、关键词搜索、姓名排序、详情、编辑和二次确认删除，并提供暗色主题与测试骨架。

## 功能

- 完整 CRUD：创建、列表、详情、编辑、删除；操作后刷新相关状态。
- 目录查询：每页 6 条，触底自动追加；支持姓名/邮箱/手机号关键词和姓名 A–Z/Z–A 排序，条件变化重置第一页。
- 用户卡片：头像、姓名、性别图标、生日、电话图标和 Email 图标；空头像或加载失败时使用本地默认图。
- 表单校验：姓名、可选头像 URL、性别单选、原生日期选择、手机号/常见电话、Email；失焦与提交时校验，服务端字段错误就近展示。
- 健壮性：首屏加载/错误/空态，追加载入/失败重试/没有更多三态，重复触发防护、搜索防抖、过期响应丢弃和追加拿去重。
- 反馈：操作 Toast、详情弹窗、删除二次确认；CRUD 后刷新第一页，编辑同步详情，追加失败保留已有列表。
- 主题：明暗模式，本地持久化。
- Mock：18 条确定性种子、统一响应体、字段校验、邮箱冲突、基础安全头与 IP 限流。

界面按提供的参考截图实现移动优先单列卡片、资料层级、性别分段选择与底部加载反馈，保留项目既有主题变量和足够触控区域。H5 用于辅助回归，微信小程序是主目标端。

## 技术栈

- Taro 4.3.3、React 18、Webpack 5
- TypeScript `strict: true`
- Zustand、React Hook Form、Zod
- SCSS CSS Modules
- json-server 0.17
- Jest、React Testing Library、Playwright

## 环境要求

- Node.js 20 或 22（本项目使用 Node.js 22 验证）
- npm 10+
- 微信开发者工具（小程序预览必需）
- 可选：Playwright Chromium（仅 E2E 需要）

所有命令均在项目根目录执行，无需全局安装 Taro CLI。

## 安装与启动

### 1. 安装依赖

```bash
npm ci
```

### 2. 启动 Mock API

```bash
npm run mock
```

服务地址：`http://127.0.0.1:3000/api/v1`。首次启动会自动生成 `mock/db.json`。

需要恢复 18 条初始数据时，在另一个终端执行：

```bash
npm run mock:seed
```

该命令会覆盖运行数据，请勿在需要保留修改时使用。

### 3A. 微信小程序

```bash
npm run dev:weapp
```

1. 打开微信开发者工具并导入项目根目录。
2. `project.config.json` 已将 `miniprogramRoot` 指向 `dist/weapp`。
3. 本地开发时在“详情 → 本地设置”中开启“不校验合法域名、web-view、TLS 版本以及 HTTPS 证书”。
4. 编译并预览。

生产或真机环境不能使用 localhost 作为公开 API；必须将 `TARO_APP_API_BASE_URL` 改为已备案的 HTTPS 合法域名，并在微信公众平台配置 request 合法域名。

### 3B. H5 辅助预览

```bash
npm run dev:h5
```

打开 `http://127.0.0.1:10086`。Mock 服务需同时运行。

## 环境配置

默认配置可直接运行，无需复制环境文件。需要覆盖 API 地址时，可参考 `.env.example` 创建 `.env.local`：

```dotenv
TARO_APP_API_BASE_URL=https://api.example.com/api/v1
```

Taro 编译命令会读取 `TARO_APP_*` 变量。修改后需重新启动编译。API 版本号包含在 BaseURL 中。

Mock 进程不依赖 dotenv；其可选参数通过 shell 环境变量传入：

```bash
MOCK_PORT=3000 MOCK_RATE_LIMIT_MAX=120 MOCK_RATE_LIMIT_WINDOW_MS=60000 npm run mock
```

## 测试与质量检查

```bash
npm run typecheck       # TypeScript strict 检查
npm run lint            # ESLint
npm run format:check    # Prettier 检查
npm test                # Jest + React Testing Library
npm run test:api        # 真实 Mock 分页、六字段 CRUD、409、404；需先启动 Mock
npm run build:weapp     # 微信小程序生产构建
npm run build:h5        # H5 生产构建
```

### Playwright E2E

首次运行需要安装浏览器：

```bash
npx playwright install chromium
npm run test:e2e
```

Playwright 会在需要时启动或复用本地 Mock/H5 服务。用例覆盖“创建 → 搜索 → 详情 → 编辑 → 二次确认删除”和空表单校验。若浏览器下载受限，可保留用例并先使用 H5 手工回归；这不等同于 E2E 已通过。

## 常用命令

| 命令                  | 用途                          |
| --------------------- | ----------------------------- |
| `npm run dev:weapp`   | 小程序 watch 编译             |
| `npm run dev:h5`      | H5 watch 编译与开发服务       |
| `npm run build:weapp` | 小程序生产构建到 `dist/weapp` |
| `npm run build:h5`    | H5 生产构建到 `dist/h5`       |
| `npm run mock`        | 启动 Mock API                 |
| `npm run mock:seed`   | 重置确定性种子数据            |
| `npm run format`      | 格式化源码与测试              |

## 目录结构

```text
├── config/                  # Taro 双端编译、CSS Modules、路径别名、环境常量
├── mock/
│   ├── server.js            # json-server 启动入口
│   ├── middleware.js        # 查询映射、响应包装、校验、安全头、限流
│   ├── routes.json          # /api/v1 路由重写
│   └── seed.js              # 18 条确定性 seed
├── src/
│   ├── components/
│   │   ├── ui/              # Button、Card、Modal、ConfirmDialog 等
│   │   ├── form/            # FormInput、AvatarField、GenderRadio、BirthdayPicker
│   │   ├── feedback/        # Loading、EmptyState、ErrorMessage
│   │   └── users/           # 搜索、排序、卡片、无限加载、详情、复用表单
│   ├── assets/icons/        # 本地默认头像与性别/电话/Email PNG 图标
│   ├── config/api.ts        # BaseURL、10 秒超时、客户端版本
│   ├── hooks/               # 防抖 Hook
│   ├── pages/users/         # 用户目录
│   ├── pages/user-form/     # 创建/编辑复用页
│   ├── schemas/             # Zod 表单 schema
│   ├── services/            # Taro.request 封装与用户 API
│   ├── store/               # 用户与主题 Zustand store
│   ├── styles/              # 全局主题变量
│   ├── types/               # API、User、DTO、查询严格类型
│   └── utils/               # 查询序列化、本地日期
├── scripts/test-api.mjs     # 真实 API 冒烟
├── tests/unit/              # 单元与组件测试
├── tests/e2e/               # Playwright H5 测试
├── docs/components.md       # 组件文档
└── playwright.config.ts
```

## 架构与数据流

```text
页面/组件
  → Zustand action
  → userService
  → 统一 http（请求/响应拦截器、超时、错误归一化）
  → Taro.request
  → /api/v1 → json-server middleware
  ← ApiSuccess<T> / ApiErrorBody
  ← store 同步列表、详情、查询、loading、error
  ← 页面渲染 Loading / Error / Empty / Data
```

组件不直接调用 `Taro.request`。页面通过 `useReachBottom` 调用 `loadMore`，store 分别管理首屏与追加请求；只有 `hasMore` 且不在加载时才请求下一页，追加时按技术 ID 去重。搜索/排序变化会清空列表并重置第一页，请求序号会丢弃过期响应；创建、编辑、删除后均刷新第一页，编辑同时同步详情。

## API 契约

### 用户字段

| 字段       | 类型                            | 说明                                                       |
| ---------- | ------------------------------- | ---------------------------------------------------------- |
| `name`     | `string`                        | trim 后非空，最长 30 字                                    |
| `avatar`   | `string`                        | 可选图片 URL；空值或加载失败时前端展示本地默认头像         |
| `gender`   | `male \| female \| unknown`     | 男/女/未知；新建和编辑表单必须明确选择男或女               |
| `birthday` | `string`                        | 合法的 `YYYY-MM-DD` 日期，不晚于今天                       |
| `phone`    | `string`                        | 中国大陆手机号或常见座机/分机格式                          |
| `email`    | `string`                        | 合法 Email，最长 100 字，大小写不敏感唯一                  |

资料模型 `User` 只含以上六字段。Mock 和前端 store 使用 `UserRecord extends User` 增加技术主键 `id: string`，用于路由、详情和增删改；`id` 不属于资料表单或详情信息。

### 路由

| 操作 | 方法与路径                                                                           | 成功状态 |
| ---- | ------------------------------------------------------------------------------------ | -------- |
| 列表 | `GET /api/v1/users?page=1&pageSize=6&keyword=&sortBy=name&sortOrder=asc`            | 200      |
| 详情 | `GET /api/v1/users/:id`                                                              | 200      |
| 创建 | `POST /api/v1/users`                                                                 | 201      |
| 更新 | `PATCH /api/v1/users/:id`                                                            | 200      |
| 删除 | `DELETE /api/v1/users/:id`                                                           | 200      |

成功响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [],
    "total": 18,
    "page": 1,
    "pageSize": 6,
    "hasMore": true
  }
}
```

列表的 `hasMore` 表示是否还有下一页。详情、创建和更新的 `data` 为 `UserRecord`；删除的 `data` 为 `null`。错误保留 HTTP 状态，并返回：

```json
{
  "code": 409,
  "message": "Email already exists",
  "details": { "email": ["Email already exists"] }
}
```

## 限流、安全与 API 版本

- 前端已有搜索 300ms 防抖、提交按钮 loading、防重复提交和 10 秒超时；不会因失败自动重复写入。
- Mock 默认按客户端 IP 限制 120 次/60 秒，超限返回 429、`Retry-After` 和统一错误体；仅用于本地演示。
- 生产建议在 API 网关或服务端按用户 + IP 使用令牌桶/滑动窗口，并以 Redis 共享计数；客户端读取 `Retry-After`，仅对幂等请求做指数退避。
- Mock 设置 `X-Content-Type-Options`、`X-Frame-Options`、`Referrer-Policy` 和 `Cache-Control: no-store`。本地安全头不能替代生产鉴权、授权、HTTPS、审计和输入安全策略。
- 当前契约为 `/api/v1`。新增可选字段等向后兼容变化留在 v1；破坏性字段/语义变化应新增 `/api/v2`，在迁移期保留 v1，并通过 BaseURL 切换版本。

## 验收边界

- H5 构建可能存在 Taro 运行时入口体积提示，不是编译失败。
- 小程序最终 UI、原生 Picker、Toast 和真机网络需在微信开发者工具中人工确认；H5 通过不代表微信小程序已验收。
- 组件使用文档见 [docs/components.md](docs/components.md)，未引入 Storybook。
