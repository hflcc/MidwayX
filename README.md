# SSE Enterprise Express Backend

企业级 Express + TypeScript 后端模板，提供现代化工程基建（安全中间件、环境校验、结构化日志、测试与质量工具）。

## 主要特性

- ⚙️ **TypeScript + Express 5**：模块化架构，默认 API 前缀与健康检查
- 🛡️ **安全与可观测性**：Helmet、CORS、Compression、结构化 Pino 日志
- ✅ **环境配置校验**：`zod` 校验 `.env`，集中管理所有配置
- 🧪 **Vitest + Supertest**：自带端点示例测试
- 🧹 **ESLint + Prettier + Husky**：pre-commit 校验，统一代码风格
- 📖 **OpenAPI + Swagger UI**：Zod Schema 自动生成 `/openapi.json` 与 `/docs`

## 快速开始

1. 根据需要调整 `env/.env.*` 中的连接信息（尤其是 `DATABASE_URL`）。
2. 安装依赖并启动本地热更新：

```bash
npm install
npm run dev
```

访问 `http://localhost:4000/api/health` 可查看健康检查信息；本地模式下会自动加载 `env/.env.local`。

## API 文档

- Swagger UI：`http://localhost:4000/docs`
- OpenAPI JSON：`http://localhost:4000/openapi.json`

所有接口文档由 Zod schema 生成，扩展路由时只需维护 schema 与控制器逻辑即可。部署其他环境时，请以对应 `.env` 中的 `PORT` 为准。

## SSE 事件推送

- 订阅：`GET /api/events/stream`（返回 `text/event-stream`，可用浏览器或 `curl` 直接监听）
- 推送：`POST /api/events`，示例：

```bash
curl -X POST http://localhost:4000/api/events \
  -H "Content-Type: application/json" \
  -d '{"event":"announcement","data":{"message":"Hello SSE"}}'
```

所有在线订阅者都会立即收到该事件，服务端默认每 30 秒发送一次 `heartbeat` 维持连接。

## 可用脚本

- `npm run dev` / `npm run dev:local`：本地热更新开发模式（读取 `env/.env.local`）
- `npm run build`：输出 `dist` 产物
- `npm run start:<env>`：以不同环境变量运行编译产物（需先 `npm run build`），可选 `dev`、`fat`、`uat`、`prod`、`prd`
- `npm run lint` / `npm run lint:fix`：静态检查
- `npm run test` / `npm run test:watch`：Vitest 测试
- `npm run typecheck`：TypeScript 严格类型检查
- `npm run check`：一次性执行 lint + typecheck + test

## 多环境支持

| 环境         | 说明             | 配置文件         | 启动命令（需先 `npm run build`，local 除外） |
| ------------ | ---------------- | ---------------- | -------------------------------------------- |
| local        | 本地开发，热更新 | `env/.env.local` | `npm run dev` / `npm run dev:local`          |
| dev          | 日常测试环境     | `env/.env.dev`   | `npm run start:dev`                          |
| fat          | FAT 测试环境     | `env/.env.fat`   | `npm run start:fat`                          |
| uat          | UAT 验收环境     | `env/.env.uat`   | `npm run start:uat`                          |
| prod（灰度） | 灰度 / 预发布    | `env/.env.prod`  | `npm run start:prod`                         |
| prd          | 生产环境         | `env/.env.prd`   | `npm run start:prd` / `npm run start`        |

如需自定义额外环境，可复制 `env/*.env` 并在 `package.json` 中新增对应脚本。

## 项目结构

```
src
├── app.ts                 # Express App 配置
├── server.ts              # HTTP 服务器与优雅退出
├── config                 # 环境与应用配置
├── lib                    # 公共工具（例：logger）
├── middleware             # 全局中间件
├── modules                # 功能模块（health、user 示例）
├── routes                 # API 路由聚合
└── utils                  # 辅助函数
```

## 下一步建议

1. 将 `UserService` 接入真实数据库（Prisma、Drizzle 或 TypeORM）
2. 扩展 `env` schema，覆盖更多外部服务凭证
3. 添加 OpenAPI/Swagger、自动化部署脚本与 CI/CD
