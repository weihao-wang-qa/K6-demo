# k6 Performance Testing Framework

This repository contains a small, modular k6 performance-testing framework.
It is designed to keep test scenarios readable while separating environment
configuration, service actions, request helpers, test data, metrics, and reports.

> 中文备注：这是一个便于学习和展示的 k6 压测框架。测试脚本负责描述业务流程，公共能力放在对应模块中，避免脚本重复。

## Project layout

```text
K6-demo/
├── script.js                 # Standalone k6 example
└── k6-framework/
    ├── config/               # Environment settings and shared options
    ├── data/                 # Test users and other input data
    ├── reports/              # Generated HTML and JSON reports (ignored by Git)
    ├── scripts/              # Executable test scenarios
    ├── services/             # Business-level API actions
    └── utils/                # Requests, checks, metrics, and reporting helpers
```

## Prerequisites

- Install [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/).
- Use PowerShell on Windows, or translate the environment-variable commands for your shell.
- Keep secrets out of source control. Use environment variables or a local `.env` file that is not committed.

> 中文备注：当前项目不需要 npm 依赖。安装 k6 后即可运行；账号、token、地址等敏感配置不要写进仓库。

## Quick start

Run commands from `k6-framework`:

```powershell
cd k6-framework
k6 run scripts/smoke.js
```

Select one of the configured target environments when needed:

```powershell
$env:ENV = 'dev'
k6 run scripts/smoke.js
```

> 中文备注：`config/env.js` currently provides `dev` and `prod` presets. 要使用新的目标地址，请在该文件中新增或修改环境配置。

## HTTP test design

HTTP scenarios live in `scripts/`. They call reusable functions from `services/`,
which in turn use helpers from `utils/request.js`.

- `get()`, `post()` — HTTP helpers with cookie-based token support.
- `batchRequest()` — sends multiple HTTP requests concurrently.
- `checkStatus()` and `tryParseJson()` — reusable response checks.
- `group()` — groups related steps, such as login and rating retrieval.
- Request tags, such as `interface=get_rating`, allow per-endpoint thresholds.

Example:

```powershell
k6 run scripts/testGetRatingsWithTag.js
```

> 中文备注：推荐将接口调用放在 `services/`，将压测模型、业务编排和阈值放在 `scripts/`。这样面试时也能清楚说明分层思路。

## Metrics and thresholds

k6 provides built-in performance metrics, including `http_req_duration`,
`http_req_failed`, and `group_duration`. This framework adds:

- `business_tps` (`Counter`) for successful business transactions per second.
- `business_success` (`Rate`) for end-to-end business success rate.

Thresholds can target a metric and tags together:

```js
'http_req_duration{interface:get_rating}': ['p(95)<800'],
'group_duration{group:::Rating}': ['p(95)<800'],
'business_success{business:Rating}': ['rate>0.99'],
```

> 中文备注：单接口耗时优先使用 k6 内置的 `http_req_duration` 加 tag；整段业务流程用 `group_duration`；只有自定义业务维度才需要额外指标。

## gRPC demo

`scripts/testGrpcDemo.js` is a configurable unary gRPC example. Provide the
proto definition, server address, RPC method, and request body at runtime:

```powershell
$env:GRPC_PROTO = '.\proto\helloworld.proto'
$env:GRPC_HOST = 'localhost:50051'
$env:GRPC_METHOD = 'helloworld.Greeter/SayHello'
$env:GRPC_REQUEST = '{"name":"k6"}'
k6 run scripts/testGrpcDemo.js
```

For imported proto dependencies, set `GRPC_IMPORT_PATHS` as a comma-separated list.
The framework loads proto definitions during k6's init phase, connects inside the
test function, invokes a unary RPC, and closes the connection afterward.

> 中文备注：替换为实际 `.proto`、服务地址、`package.Service/Method` 和请求字段即可。该 demo 主要展示调用流程，暂未加入业务断言。

## WebSocket helper

`webSocketRequest()` in `utils/request.js` converts the configured HTTP base URL
to `ws://` or `wss://` and exposes `onOpen`, `onMessage`, `onError`, `onClose`,
`onPing`, and `onPong` callbacks. Close the socket after receiving the expected
message so that the iteration can finish.

> 中文备注：目前只封装了 WebSocket 公共能力，尚未绑定具体业务地址；拿到实际接口后可在 `scripts/` 新建对应场景。

## Reports

Some scenarios use `utils/report.js` to generate HTML summaries. Generated files
belong under `k6-framework/reports/` and are ignored by Git; the `.gitkeep` file
preserves the directory in the repository.

## Jenkins CI

The root `Dockerfile` packages the framework with the official k6 image. The
root `Jenkinsfile` checks out the repository, builds that image, runs
`scripts/testGetRatingsWithTag.js`, copies its generated report files, and
archives them in the Jenkins build.

The Jenkins agent must run Linux, have access to a Docker daemon, and be allowed
to execute `docker build`, `docker run`, `docker cp`, and `docker rm`. Create a
Pipeline job that reads the `Jenkinsfile` from source control; choose `dev` or
`prod` with the `TARGET_ENV` build parameter.

> 中文备注：Jenkins 节点需要安装 Docker，并且运行 Jenkins 的用户要有 Docker 权限。k6 阈值失败时构建会标记失败，但流水线仍会先归档 HTML 和 JSON 报告，方便排查。

## Interview presentation notes

When presenting this project, focus on the design decisions rather than only the
commands:

1. The framework separates scenario orchestration, service actions, and transport helpers.
2. Tags and thresholds make endpoint-level and business-level SLAs explicit.
3. Test data and environment settings are externalised from scenarios.
4. HTTP, gRPC, and WebSocket utilities demonstrate protocol-aware test design.
5. Generated artifacts and sensitive local configuration are excluded from Git.

> 中文备注：德国 QA 面试展示时，可以用“可维护性、可观测性、可扩展性、测试数据与环境隔离”四个关键词讲解。建议再准备一个真实或公开 API 的完整场景，包含正常路径、异常路径、阈值和报告截图，会比单纯 demo 更有说服力。
