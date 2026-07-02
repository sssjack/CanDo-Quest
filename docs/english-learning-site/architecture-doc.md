# 趣味英语学习网站架构文档

## 1. 架构目标

系统要支持三件事：

- 用 CEFR can-do 能力节点组织学习路径。
- 用任务型学习闭环承载输入、输出、反馈、修订和证据沉淀。
- 用 AI 提供安全、可控、可追踪的个性化陪练和反馈。

## 2. 推荐技术栈

### 前端

- Next.js 或 Remix。
- React。
- TypeScript。
- Tailwind CSS 加组件库。
- Zustand 或 Redux Toolkit 管理局部学习状态。
- Web Audio API 支持录音和播放。

### 后端

- Node.js NestJS 或 Python FastAPI。
- PostgreSQL 存储核心业务数据。
- pgvector 存储内容和用户作品向量，用于推荐和相似任务检索。
- Redis 用于会话缓存、任务队列和限流。
- Object Storage 存储录音、图片和长文本附件。

### AI 服务

- LLM Gateway：统一封装不同模型供应商。
- Speech-to-Text：口语转写。
- Text-to-Speech：角色对话朗读，MVP 可暂缓。
- Safety Layer：敏感内容过滤、年龄策略、提示词注入防护。
- Evaluation Engine：基于 rubric 的任务反馈。

## 3. 系统上下文

```mermaid
flowchart LR
    User["Learner / Teacher"] --> Web["Web App"]
    Web --> API["Application API"]
    API --> Auth["Auth Service"]
    API --> Learning["Learning Orchestrator"]
    API --> Content["Content Service"]
    API --> Portfolio["Portfolio Service"]
    Learning --> AI["AI Gateway"]
    Learning --> Assessment["Assessment Engine"]
    Content --> DB["PostgreSQL"]
    Portfolio --> Storage["Object Storage"]
    Assessment --> DB
    AI --> Safety["Safety Layer"]
    AI --> Model["LLM / Speech Services"]
    API --> Analytics["Analytics Pipeline"]
```

## 4. 核心服务

### 4.1 Auth Service

职责：

- 用户注册、登录、权限。
- 学习者、老师、管理员角色。
- 未成年人模式和监护人/老师关联。

### 4.2 Learning Orchestrator

职责：

- 根据用户等级、目标和历史表现推荐任务。
- 管理任务状态：未开始、输入中、输出中、反馈中、修订中、已完成。
- 把任务输出交给 AI Gateway 和 Assessment Engine。
- 更新能力节点状态。

### 4.3 Content Service

职责：

- 管理分级输入材料。
- 管理任务模板、场景、词块、rubric。
- 支持内容标签：CEFR 等级、场景、技能、话题、词块、文本长度。
- 支持内容版本管理。

### 4.4 AI Gateway

职责：

- 统一处理 prompt 模板、模型调用、重试、成本控制。
- 对输入输出进行安全检查。
- 记录模型版本、prompt 版本和反馈结果，便于追溯。
- 支持不同场景：角色扮演、写作反馈、口语转写、材料改写、词块提取。

### 4.5 Assessment Engine

职责：

- 按任务 rubric 评估表现。
- 输出结构化反馈。
- 映射到 can-do 目标和证据等级。
- 控制反馈粒度，避免一次指出过多问题。

### 4.6 Portfolio Service

职责：

- 保存用户作品、修订版本、录音和反馈。
- 生成能力证据卡。
- 支持教师批注和分享。

### 4.7 Analytics Pipeline

职责：

- 记录学习行为事件。
- 计算输入量、二次提交率、任务完成率、词块复用率。
- 支持 A/B 测试和学习路径优化。

## 5. 数据模型

### User

- id
- role
- name
- email
- age_band
- locale
- created_at

### LearnerProfile

- user_id
- current_cefr_level
- learning_goal
- interests
- preferred_practice_mode
- safety_mode

### CanDoDescriptor

- id
- cefr_level
- skill_type
- scenario
- descriptor_text
- prerequisite_ids

### Mission

- id
- title
- scenario
- cefr_level
- can_do_descriptor_id
- task_prompt
- success_criteria
- estimated_minutes
- status

### InputAsset

- id
- title
- type
- cefr_level
- text_or_transcript
- media_url
- word_count
- duration_seconds
- chunk_ids
- tags

### Chunk

- id
- expression
- meaning
- usage_note
- cefr_level
- scenarios
- example_sentence

### TaskAttempt

- id
- user_id
- mission_id
- attempt_number
- mode
- raw_output
- transcript
- audio_url
- created_at

### Feedback

- id
- task_attempt_id
- rubric_scores
- task_completion_summary
- top_issues
- suggested_chunks
- revised_example
- model_version
- prompt_version

### PortfolioEvidence

- id
- user_id
- mission_id
- can_do_descriptor_id
- best_attempt_id
- evidence_type
- teacher_comment
- visible_to_teacher
- created_at

## 6. API 草案

### 学习路径

- `GET /api/me/profile`
- `PATCH /api/me/profile`
- `GET /api/can-do-map`
- `GET /api/missions/recommended`
- `GET /api/missions/{missionId}`

### 任务流程

- `POST /api/missions/{missionId}/start`
- `GET /api/missions/{missionId}/input-assets`
- `POST /api/missions/{missionId}/attempts`
- `POST /api/attempts/{attemptId}/feedback`
- `POST /api/attempts/{attemptId}/revise`
- `POST /api/missions/{missionId}/complete`

### AI 角色练习

- `POST /api/roleplays`
- `POST /api/roleplays/{roleplayId}/messages`
- `POST /api/roleplays/{roleplayId}/finish`

### 作品档案

- `GET /api/portfolio`
- `GET /api/portfolio/{evidenceId}`
- `PATCH /api/portfolio/{evidenceId}`

### 教师端

- `GET /api/classes`
- `POST /api/classes/{classId}/assignments`
- `GET /api/classes/{classId}/progress`
- `POST /api/evidence/{evidenceId}/teacher-comment`

## 7. AI 反馈流程

```mermaid
sequenceDiagram
    participant Learner
    participant Web
    participant API
    participant Safety
    participant AI
    participant Assessment
    participant DB
    Learner->>Web: Submit spoken or written attempt
    Web->>API: Create TaskAttempt
    API->>Safety: Check content and age policy
    Safety-->>API: Safe or blocked
    API->>AI: Generate structured feedback
    AI-->>API: Feedback JSON
    API->>Assessment: Validate rubric and map evidence
    Assessment-->>API: Scores and next actions
    API->>DB: Save attempt and feedback
    API-->>Web: Show feedback and revision task
```

## 8. AI 反馈 JSON 结构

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
      "type": "grammar",
      "message": "Past tense is inconsistent in two sentences.",
      "exampleFix": "I went to the library after lunch."
    }
  ],
  "usefulChunks": [
    {
      "expression": "I was wondering if...",
      "reason": "Useful for polite requests."
    }
  ],
  "revisionInstruction": "Revise your answer and use at least one polite request chunk."
}
```

## 8.1 AI 对话和生图对接

AI 能力建议统一走 AI Gateway，不让前端直接调用模型 provider。对话、反馈、材料改写、生图、语音转写都使用统一调用日志和安全层。

参考 PixelForge 的现有模式，前端可只调用业务接口，例如：

- `POST /api/ai/chat`
- `POST /api/ai/images`
- `POST /api/attempts/{attemptId}/feedback`
- `GET /ws?token=<jwt>`

服务端需要记录 `provider`、`model`、`operation`、`request_json`、`response_json`、`prompt_tokens`、`completion_tokens`、`total_tokens`、`cost_cents` 和 `latency_ms`，便于成本、质量和问题追踪。

详见 [ai-integration-notes.md](./ai-integration-notes.md)。

## 9. 内容生成和教研工作流

内容不应完全依赖 AI 即时生成。推荐采用“教研审核 + AI 辅助”的混合流程：

1. 教研配置任务模板和成功标准。
2. AI 生成多个输入材料和角色对话样例。
3. 教研审核等级、准确性、文化适配和安全性。
4. 内容发布到 Content Service。
5. 用户反馈和完成数据回流，指导内容迭代。

## 10. 安全和合规

- 未成年人默认启用严格安全模式。
- AI 对话不请求敏感个人信息。
- 保存录音前明确提示用途和可删除方式。
- 模型调用日志不保存不必要的个人身份信息。
- 教师只能查看自己班级学生的作品。
- 所有 AI 反馈要标记为辅助建议，不作为唯一正式评价。

## 11. 性能目标

- 首页首屏加载小于 2.5 秒。
- AI 文本反馈 P95 小于 8 秒。
- 口语转写加反馈 P95 小于 15 秒。
- 输入材料列表支持分页和本地缓存。
- 大文件录音走直传 object storage。

## 12. 可观测性

关键日志：

- AI 调用成功率、延迟、成本。
- 任务提交和反馈生成错误。
- 内容难度切换行为。
- 二次提交转化。
- 用户退出任务的步骤。

关键告警：

- AI 反馈失败率升高。
- 安全拦截异常升高。
- 录音上传失败。
- 推荐服务超时。

## 13. 部署建议

MVP 可采用单体后端加模块化服务边界，避免过早微服务化。AI Gateway、内容服务、学习编排在代码层隔离，后续按流量和团队边界拆分。
