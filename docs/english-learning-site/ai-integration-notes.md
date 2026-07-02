# CanDo Quest AI 对接说明

## 1. 参考对象

参考项目：PixelForge AI，公开站点 `http://www.clockwise.asia/`。

本说明只记录从公开前端资源可确认的接口模式，不写入服务器账号、密码、密钥或私有配置。

## 2. PixelForge 可复用模式

PixelForge 的前端采用统一 API 调用封装：

- 本地开发默认后端：`http://localhost:8000`。
- 线上后端基地址：`http://www.clockwise.asia`。
- API 请求通过统一函数拼接 `baseUrl + path`。
- JSON 请求默认设置 `Content-Type: application/json`。
- 登录后请求附带 `Authorization: Bearer <token>`。
- 401 会清理本地 token 并触发登录过期事件。
- WebSocket 使用同一基地址转换协议：`/ws?token=<token>`。

这套模式适合 CanDo Quest 复用为 `AI Gateway + Task Orchestrator`。

## 3. PixelForge 暴露出的接口类型

### 认证和用户

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/credits/balance`

### Prompt 和模板

- `GET /api/templates`
- `GET /api/admin/templates`
- `POST /api/admin/templates`
- `PUT /api/admin/templates/{id}`
- `DELETE /api/admin/templates/{id}`

### 生图任务

- `GET /api/tasks`
- `POST /api/tasks`
- `GET /api/tasks/{id}`
- `POST /api/tasks/{id}/retry`
- `GET /api/tasks/{id}/outputs`
- `POST /api/tasks/{id}/merge`
- `GET /api/tasks/{id}/download/...`

### 素材上传和绑定

- `POST /api/assets/upload?kind=image`
- `POST /api/tasks/{id}/assets/link?asset_id={assetId}&role=input`

### 输出精修

- `POST /api/tasks/{id}/outputs/{outputId}/refine`
- `POST /api/tasks/{id}/outputs/{outputId}/refine/decision`

### AI 预览

- `POST /api/agent/preview`

### 管理和观测

- `GET /api/admin/provider-calls`
- `GET /api/admin/provider-calls/stats`
- `GET /api/admin/provider-calls/{id}`
- `GET /api/admin/configs`
- `PUT /api/admin/configs/{key}`

Provider 调用日志里可见字段思路：

- `provider`
- `model`
- `operation`
- `request_json`
- `response_json`
- `prompt_tokens`
- `completion_tokens`
- `total_tokens`
- `cost_cents`

## 4. CanDo Quest 对接设计

CanDo Quest 建议保留同样的后端模式，但把图像任务和语言任务都归到统一 AI Gateway。

### 前端只调用业务 API

- `POST /api/ai/chat`
- `POST /api/ai/images`
- `POST /api/attempts/{attemptId}/feedback`
- `POST /api/roleplays/{roleplayId}/messages`
- `GET /api/ai/jobs/{jobId}`
- `GET /ws?token=<token>`

前端不直接暴露任何模型 provider、密钥、base URL 或 prompt 模板细节。

### 服务端 AI Gateway 职责

- 读取用户、年龄段、任务、CEFR 等级、输入材料和安全策略。
- 按 operation 路由到不同模型能力：chat、feedback、rewrite、image、stt、tts。
- 加载 prompt 模板并插入任务上下文。
- 执行敏感内容和提示词注入检查。
- 记录 provider 调用日志。
- 返回结构化结果给业务服务。

## 5. 对话能力

### 角色对话

接口草案：

```http
POST /api/ai/chat
```

请求：

```json
{
  "operation": "roleplay_message",
  "missionId": "mission-email-extension-a2",
  "role": "teacher",
  "cefrLevel": "A2",
  "messages": [
    { "role": "user", "content": "Can I submit my homework late?" }
  ],
  "safetyMode": "minor_strict"
}
```

响应：

```json
{
  "message": "Could you explain why you need more time?",
  "taskSignals": {
    "requestMade": true,
    "reasonProvided": false,
    "politeTone": "needs_work"
  },
  "suggestedChunks": [
    "I was wondering if...",
    "Would it be possible to..."
  ]
}
```

### 输出反馈

接口草案：

```http
POST /api/attempts/{attemptId}/feedback
```

响应必须是结构化 JSON，便于作品档案和教师面板复用。

```json
{
  "taskCompletion": "mostly_complete",
  "cefrSignal": "A2+",
  "scores": {
    "clarity": 3,
    "accuracy": 2,
    "appropriacy": 3,
    "chunkUse": 2
  },
  "topIssues": [
    {
      "type": "tone",
      "message": "The request is clear, but the tone is too direct.",
      "exampleFix": "I was wondering if I could submit it on Friday."
    }
  ],
  "revisionInstruction": "Revise your email and use one polite request chunk."
}
```

## 6. 生图能力

CanDo Quest 不应把生图作为玩具功能，而应服务学习场景。

### 适用场景

- 任务场景图：酒店前台、咖啡店、课堂、办公室、展会等。
- 分级故事插图：帮助低水平学习者理解语境。
- 词块卡配图：为高频表达建立记忆线索。
- 教师自定义任务封面。

### 接口草案

```http
POST /api/ai/images
```

请求：

```json
{
  "operation": "mission_scene_image",
  "missionId": "mission-hotel-booking-a2",
  "cefrLevel": "A2",
  "scene": "hotel_front_desk",
  "prompt": "A clear educational illustration of a hotel front desk conversation...",
  "style": "clean_learning_product_illustration",
  "ratio": "16:9"
}
```

响应：

```json
{
  "jobId": "img_job_123",
  "status": "queued"
}
```

进度：

```http
GET /api/ai/jobs/{jobId}
```

完成：

```json
{
  "status": "done",
  "assets": [
    {
      "url": "https://cdn.example.com/assets/mission-hotel-front-desk.png",
      "width": 1280,
      "height": 720,
      "reviewStatus": "approved"
    }
  ]
}
```

## 7. WebSocket 事件

复用 PixelForge 的任务进度模式，CanDo Quest 可以统一推送：

- `ai.feedback.started`
- `ai.feedback.done`
- `ai.image.queued`
- `ai.image.progress`
- `ai.image.done`
- `mission.attempt.saved`
- `portfolio.evidence.created`

客户端连接：

```text
ws(s)://<host>/ws?token=<jwt>
```

## 8. 数据表建议

### ai_provider_calls

- id
- user_id
- provider
- model
- operation
- request_json
- response_json
- prompt_tokens
- completion_tokens
- total_tokens
- cost_cents
- latency_ms
- status
- created_at

### ai_prompt_templates

- id
- operation
- name
- template
- version
- locale
- cefr_level
- safety_mode
- enabled
- created_at
- updated_at

### ai_jobs

- id
- user_id
- operation
- status
- input_json
- output_json
- error_json
- progress
- created_at
- updated_at

## 9. 需要后续确认

- 最终使用的模型 provider 和模型列表。
- 是否复用 PixelForge 后端代码，还是只复用接口思想。
- 生图结果是否需要人工审核后才进入学习内容。
- 未成年人模式的数据留存和删除策略。
- 是否需要把教师端的 AI 调用成本按班级或学校统计。
