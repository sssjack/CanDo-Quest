import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  BadgeCheck,
  BookOpen,
  BookmarkPlus,
  Bot,
  ChevronLeft,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Clock3,
  FileText,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  LibraryBig,
  MailCheck,
  Map,
  Menu,
  MessageCircle,
  PackageCheck,
  Plane,
  Play,
  RefreshCw,
  RotateCcw,
  Route,
  Send,
  Sparkles,
  Target,
  UserRound,
  UsersRound,
  WandSparkles,
  X,
} from "lucide-react";

const iconOf = (name, fallback = "Circle") =>
  ICONS[name] || ICONS[fallback] || (() => null);

const ICONS = {
  Archive,
  BadgeCheck,
  BookOpen,
  BookmarkPlus,
  Bot,
  ChevronLeft,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Clock3,
  FileText,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  LibraryBig,
  MailCheck,
  Map,
  Menu,
  MessageCircle,
  PackageCheck,
  Plane,
  Play,
  RefreshCw,
  RotateCcw,
  Route,
  Send,
  Sparkles,
  Target,
  UserRound,
  UsersRound,
  WandSparkles,
  X,
};

const NAV_ITEMS = [
  { id: "dashboard", label: "工作台", icon: "LayoutDashboard" },
  { id: "map", label: "任务地图", icon: "Map" },
  { id: "input", label: "输入流", icon: "BookOpen" },
  { id: "history", label: "历史档案", icon: "Clock3" },
  { id: "portfolio", label: "作品档案", icon: "Archive" },
];

const ABILITY_NODES = [
  {
    id: "intro",
    level: "A1",
    title: "介绍自己",
    canDo: "我能用简单句介绍自己和身边的人。",
    icon: "UserRound",
    tone: "mint",
    status: "已复盘",
    progress: 100,
    x: "18%",
    y: "20%",
  },
  {
    id: "request",
    level: "A2",
    title: "礼貌请求",
    canDo: "我能用礼貌语言提出请求并说明原因。",
    icon: "MailCheck",
    tone: "sky",
    status: "进行中",
    progress: 72,
    x: "63%",
    y: "34%",
  },
  {
    id: "travel",
    level: "A2",
    title: "旅行咨询",
    canDo: "我能询问价格、时间、地点并确认信息。",
    icon: "Plane",
    tone: "coral",
    status: "可挑战",
    progress: 48,
    x: "22%",
    y: "63%",
  },
  {
    id: "opinion",
    level: "B1",
    title: "表达观点",
    canDo: "我能解释一个决定的原因并表达偏好。",
    icon: "MessageCircle",
    tone: "sun",
    status: "下一步",
    progress: 28,
    x: "66%",
    y: "68%",
  },
];

const MISSIONS = [
  {
    id: "extension-email",
    level: "A2",
    scene: "校园沟通",
    title: "给老师写一封申请延期的邮件",
    subtitle: "先读两个同水平样例，再写 80-120 词。AI 会聚焦礼貌程度、原因清晰度和词块使用。",
    icon: "MailCheck",
    tone: "coral",
    criteria: ["请求明确", "原因清楚", "语气礼貌", "结尾得体"],
    chunks: ["I was wondering if...", "Would it be possible to...", "because of..."],
    draft:
      "Dear Ms. Chen,\n\nI was wondering if it would be possible to hand in my history report two days later. I had a fever this week and could not finish the research on time.\n\nThank you for understanding.\nBest regards,\nKiki",
  },
  {
    id: "travel-story",
    level: "A2",
    scene: "过去经历",
    title: "讲述一次旅行经历",
    subtitle: "用时间线讲清楚出发、途中和印象最深的一个时刻，录音或写作都可以。",
    icon: "Plane",
    tone: "mint",
    criteria: ["时间顺序", "动词过去式", "地点细节", "感受明确"],
    chunks: ["First, we arrived at...", "The best part was...", "I felt nervous but excited."],
    draft:
      "Last month I went to Hangzhou with my cousin. We arrived at the train station at 9 a.m. The best part was walking near the lake in the evening.",
  },
  {
    id: "product-intro",
    level: "B1",
    scene: "展示表达",
    title: "做一次 60 秒产品介绍",
    subtitle: "围绕目标用户、核心卖点和使用场景组织表达，练习观点和理由的连接。",
    icon: "PackageCheck",
    tone: "sky",
    criteria: ["目标用户", "功能描述", "理由连接", "收尾号召"],
    chunks: ["This product is designed for...", "The reason why it helps is that...", "Compared with..."],
    draft:
      "This product is designed for students who want to practice English every day. The reason why it helps is that each task is connected with a real situation.",
  },
];

const INPUT_ASSETS = [
  {
    id: "mail-sample",
    title: "邮件样例",
    level: "A2",
    time: "3 min",
    icon: "MailCheck",
    tone: "coral",
    chunk: "Would it be possible to...",
    detail: "延期、请假、预约变更的礼貌请求样例。",
  },
  {
    id: "short-story",
    title: "短故事",
    level: "A2",
    time: "5 min",
    icon: "BookOpen",
    tone: "mint",
    chunk: "because, so, however",
    detail: "过去经历微故事，适合复述和改写。",
  },
  {
    id: "listening",
    title: "对话听力",
    level: "A2+",
    time: "4 min",
    icon: "Headphones",
    tone: "sky",
    chunk: "I was wondering if...",
    detail: "师生沟通场景，带文本稿和关键词。",
  },
  {
    id: "reading-note",
    title: "活动说明阅读",
    level: "B1",
    time: "6 min",
    icon: "FileText",
    tone: "sun",
    chunk: "Please make sure that...",
    detail: "从说明中提取时间、地点和行动要求。",
  },
];

const PORTFOLIO_ITEMS = [
  {
    id: "p1",
    title: "申请延期邮件",
    level: "A2 礼貌请求",
    icon: "MailCheck",
    tone: "coral",
    trail: "初稿 -> AI反馈 -> 修订稿",
    tag: "已复盘",
  },
  {
    id: "p2",
    title: "旅行经历讲述",
    level: "A2 过去故事",
    icon: "Route",
    tone: "mint",
    trail: "录音 + 转写 + 二次复述",
    tag: "已复盘",
  },
  {
    id: "p3",
    title: "产品介绍",
    level: "B1 观点表达",
    icon: "PackageCheck",
    tone: "sky",
    trail: "结构建议 + 词块迁移",
    tag: "已复盘",
  },
  {
    id: "p4",
    title: "活动说明阅读",
    level: "B1 信息提取",
    icon: "ClipboardCheck",
    tone: "sun",
    trail: "阅读报告 + 摘要改写",
    tag: "已复盘",
  },
];

const SCORE_BARS = [
  { label: "任务完成度", value: 82, tone: "mint" },
  { label: "清晰度", value: 76, tone: "sky" },
  { label: "准确性", value: 62, tone: "coral" },
  { label: "词块迁移", value: 70, tone: "sun" },
];

const getFeedbackEndpoint = () => `${import.meta.env.BASE_URL}api/feedback`;
const HISTORY_STORAGE_KEY = "cando-quest-history-records";

const readHistoryRecords = () => {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(HISTORY_STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter(Boolean).slice(0, 50) : [];
  } catch {
    return [];
  }
};

const buildHistoryRecord = ({ mission, draft, feedback }) => {
  const words = String(draft || "").trim().split(/\s+/).filter(Boolean);
  return {
    id: `${Date.now()}-${mission?.id || "mission"}`,
    missionId: mission?.id || "",
    missionTitle: mission?.title || "未命名任务",
    level: mission?.level || "A2",
    scene: mission?.scene || "真实任务",
    criteria: Array.isArray(mission?.criteria) ? mission.criteria : [],
    chunks: Array.isArray(mission?.chunks) ? mission.chunks : [],
    draft: String(draft || ""),
    feedback,
    wordCount: words.length,
    createdAt: new Date().toISOString(),
  };
};

const formatArchiveDate = (date) => {
  if (!date) return "刚刚";
  return new Date(date).toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const cleanLines = (items, fallback = []) => {
  const source = Array.isArray(items) && items.length ? items : fallback;
  return source.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 4);
};

const correctionRows = (items, fallback = []) => {
  const source = Array.isArray(items) && items.length ? items : fallback;
  return source.filter(Boolean).slice(0, 4);
};

const phraseRows = (items, fallback = []) => {
  const source = Array.isArray(items) && items.length ? items : fallback;
  return source.filter(Boolean).slice(0, 5);
};

const translationRows = (items, fallback = []) => {
  const source = Array.isArray(items) && items.length ? items : fallback;
  return source.filter(Boolean).slice(0, 4);
};

function Icon({ name, size = 20, strokeWidth = 2 }) {
  const LucideIcon = iconOf(name);
  return <LucideIcon size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}

function IconTile({ icon, tone, label }) {
  return (
    <div className={`icon-tile tone-${tone}`} aria-label={label}>
      <Icon name={icon} size={30} strokeWidth={2.2} />
      <span className="icon-tile__spark" />
      <span className="icon-tile__line icon-tile__line--one" />
      <span className="icon-tile__line icon-tile__line--two" />
    </div>
  );
}

function Header({ activeView, onViewChange, menuOpen, setMenuOpen }) {
  return (
    <header className="topbar">
      <button className="brand" onClick={() => onViewChange("dashboard")} aria-label="回到工作台">
        <span className="brand-mark">
          <Icon name="Sparkles" size={18} />
        </span>
        <span>CanDo Quest</span>
      </button>

      <nav className={`nav ${menuOpen ? "is-open" : ""}`} aria-label="主导航">
        {NAV_ITEMS.map((item) => (
          <button
            className={`nav-item ${activeView === item.id ? "is-active" : ""}`}
            key={item.id}
            onClick={() => {
              onViewChange(item.id);
              setMenuOpen(false);
            }}
            title={item.label}
          >
            <Icon name={item.icon} size={16} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="top-actions">
        <span className="level-pill">A2+</span>
        <button className="avatar" aria-label="用户中心">K</button>
        <button
          className="icon-button menu-button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
        >
          <Icon name={menuOpen ? "X" : "Menu"} size={20} />
        </button>
      </div>
    </header>
  );
}

function AbilityMap({ selectedNode, onSelectNode, compact = false }) {
  return (
    <section className={`panel ability-panel ${compact ? "ability-panel--compact" : ""}`}>
      <div className="section-heading">
        <div>
          <h2>Can-do 能力地图</h2>
          <p>A1 到 B2 的真实任务城市</p>
        </div>
        <Icon name="Map" size={22} />
      </div>

      <div className="city-map" role="list" aria-label="能力节点">
        <div className="city-zone city-zone--school">School</div>
        <div className="city-zone city-zone--travel">Travel</div>
        <div className="city-zone city-zone--work">Work</div>
        {ABILITY_NODES.map((node) => (
          <button
            key={node.id}
            className={`map-node tone-${node.tone} ${selectedNode.id === node.id ? "is-selected" : ""}`}
            style={{ "--x": node.x, "--y": node.y }}
            onClick={() => onSelectNode(node)}
          >
            <span className="map-node__badge">{node.level}</span>
            <Icon name={node.icon} size={22} />
            <span className="map-node__label">{node.title}</span>
          </button>
        ))}
      </div>

      <div className="map-detail">
        <div className="map-detail__head">
          <IconTile icon={selectedNode.icon} tone={selectedNode.tone} label={selectedNode.title} />
          <div>
            <span className="eyebrow">{selectedNode.level} / {selectedNode.status}</span>
            <h3>{selectedNode.title}</h3>
          </div>
        </div>
        <p>{selectedNode.canDo}</p>
        <div className="meter" aria-label={`${selectedNode.title}进度 ${selectedNode.progress}%`}>
          <span style={{ width: `${selectedNode.progress}%` }} />
        </div>
      </div>
    </section>
  );
}

function MissionCard({ mission, onStart, onNext }) {
  return (
    <section className="panel mission-card">
      <div className="mission-card__copy">
        <span className="tag tag-coral">今日任务</span>
        <div className="mission-title-row">
          <IconTile icon={mission.icon} tone={mission.tone} label={mission.title} />
          <div>
            <h2>{mission.title}</h2>
            <p>{mission.subtitle}</p>
          </div>
        </div>
      </div>

      <div className="mission-card__footer">
        <div className="criteria-box">
          <strong>Success criteria</strong>
          <span>{mission.criteria.join(" / ")}</span>
        </div>
        <div className="action-row">
          <button className="primary-button" onClick={onStart}>
            <Icon name="Play" size={17} />
            开始任务
          </button>
          <button className="secondary-button" onClick={onNext}>
            <Icon name="RefreshCw" size={16} />
            换一个
          </button>
        </div>
      </div>
    </section>
  );
}

function FeedbackPanel({ feedbackReady, feedback, onOpenMission }) {
  const completionScore = feedback?.taskCompletion?.score || (feedbackReady ? 88 : 82);
  const feedbackSummary = feedback?.summary || (feedbackReady ? "真实 AI 反馈已生成。" : "过去时一致性 + 礼貌请求词块。");

  return (
    <aside className="panel feedback-panel">
      <div className="section-heading">
        <div>
          <h2>最近反馈</h2>
          <p>{feedbackReady ? "新反馈已生成" : "等待下一次提交"}</p>
        </div>
        <Icon name="Bot" size={22} />
      </div>

      <div className="feedback-bars">
        <Progress label="任务完成度" value={completionScore} tone="mint" />
        <Progress label="本周输入量" value={feedbackReady ? 72 : 64} tone="sky" meta="38 min" />
      </div>

      <div className="coach-note">
        <IconTile icon={feedbackReady ? "BadgeCheck" : "WandSparkles"} tone={feedbackReady ? "mint" : "sky"} label="AI Coach" />
        <div>
          <strong>{feedbackReady ? "修订方向已锁定" : "下次优先改进"}</strong>
          <p>{feedbackSummary}</p>
        </div>
      </div>

      <button className="ghost-button" onClick={onOpenMission}>
        <Icon name="Sparkles" size={16} />
        AI Coach
      </button>
    </aside>
  );
}

function Progress({ label, value, tone, meta }) {
  return (
    <div className="progress-row">
      <div>
        <span>{label}</span>
        {meta ? <strong>{meta}</strong> : <strong>{value}%</strong>}
      </div>
      <div className={`progress-track tone-${tone}`}>
        <span style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function InputStream({ selectedInput, onSelectInput, expanded = false }) {
  return (
    <section className={`input-stream ${expanded ? "input-stream--expanded" : ""}`}>
      <div className="section-heading">
        <div>
          <h2>可理解输入流</h2>
          <p>按当前任务和水平推荐</p>
        </div>
        <Icon name="LibraryBig" size={22} />
      </div>

      <div className="input-grid">
        {INPUT_ASSETS.map((asset) => (
          <button
            className={`input-card panel ${selectedInput.id === asset.id ? "is-selected" : ""}`}
            key={asset.id}
            onClick={() => onSelectInput(asset)}
          >
            <IconTile icon={asset.icon} tone={asset.tone} label={asset.title} />
            <div>
              <h3>{asset.title}</h3>
              <span>{asset.level} / {asset.time}</span>
              <p>{asset.chunk}</p>
            </div>
          </button>
        ))}
      </div>

      {expanded ? (
        <div className="panel input-preview">
          <IconTile icon={selectedInput.icon} tone={selectedInput.tone} label={selectedInput.title} />
          <div>
            <span className="eyebrow">{selectedInput.level} / {selectedInput.time}</span>
            <h3>{selectedInput.title}</h3>
            <p>{selectedInput.detail}</p>
            <div className="chunk-row">
              <span>{selectedInput.chunk}</span>
              <button className="secondary-button">
                <Icon name="BookmarkPlus" size={16} />
                收藏词块
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function Dashboard({ mission, selectedNode, selectedInput, feedbackReady, feedback, onStart, onNext, onSelectNode, onSelectInput }) {
  return (
    <main className="page-shell">
      <section className="hero-copy">
        <h1>早上好，今天完成一个真实任务。</h1>
        <p>目标不是多刷一课，而是留下一个可以展示的能力证据。</p>
      </section>

      <section className="dashboard-grid">
        <AbilityMap selectedNode={selectedNode} onSelectNode={onSelectNode} />
        <MissionCard mission={mission} onStart={onStart} onNext={onNext} />
        <FeedbackPanel feedbackReady={feedbackReady} feedback={feedback} onOpenMission={onStart} />
        <InputStream selectedInput={selectedInput} onSelectInput={onSelectInput} />
      </section>
    </main>
  );
}

function MissionRoom({ mission, feedback, setFeedback, onBack, onSaveHistory }) {
  const [draft, setDraft] = useState(mission.draft);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const wordCount = useMemo(() => draft.trim().split(/\s+/).filter(Boolean).length, [draft]);
  const feedbackReady = Boolean(feedback);
  const feedbackLines = cleanLines(feedback?.priorities, ["提交后会对照成功标准给出建议"]);
  const coachFeedbackLines = feedbackReady
    ? feedbackLines.slice(0, 2).map((line) => (line.length > 54 ? `${line.slice(0, 54)}...` : line))
    : feedbackLines;
  const feedbackChunks = cleanLines(feedback?.chunksToReuse, mission.chunks.slice(0, 2));
  const grammarRows = correctionRows(feedback?.grammarCorrections, feedback?.languageNotes);
  const vocabularyRows = correctionRows(feedback?.vocabularyCorrections);
  const phraseFallback = feedbackChunks.map((phrase) => ({
    phraseEn: phrase,
    phraseZh: "可复用表达",
    useCaseZh: "下次完成类似任务时复用",
  }));
  const phraseRowsData = phraseRows(feedback?.phraseSuggestions, phraseFallback);
  const translations = translationRows(feedback?.translations);
  const modelEssay = feedback?.modelEssay || {};

  const submitFeedback = async () => {
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch(getFeedbackEndpoint(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mission: {
            id: mission.id,
            title: mission.title,
            level: mission.level,
            scene: mission.scene,
            criteria: mission.criteria,
            chunks: mission.chunks,
          },
          draft,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "AI feedback failed");
      }
      setFeedback(data.feedback);
      onSaveHistory?.(buildHistoryRecord({ mission, draft, feedback: data.feedback }));
    } catch (error) {
      setSubmitError(error.message || "AI feedback failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-shell mission-room">
      <div className="room-header">
        <button className="secondary-button" onClick={onBack}>
          <Icon name="ChevronLeft" size={16} />
          返回工作台
        </button>
        <div>
          <span className="eyebrow">{mission.level} / {mission.scene}</span>
          <h1>{mission.title}</h1>
        </div>
      </div>

      <section className="room-grid">
        <aside className="panel step-panel">
          {["输入", "尝试", "反馈", "整理"].map((step, index) => (
            <div className={`step-item ${index <= (feedbackReady ? 2 : 1) ? "is-active" : ""}`} key={step}>
              <span>{index + 1}</span>
              <strong>{step}</strong>
            </div>
          ))}
        </aside>

        <section className="panel writing-panel">
          <div className="section-heading">
            <div>
              <h2>先完成任务，再整理语言</h2>
              <p>{wordCount} words / 建议 80-120 words</p>
            </div>
            <IconTile icon={mission.icon} tone={mission.tone} label={mission.title} />
          </div>
          <textarea value={draft} onChange={(event) => setDraft(event.target.value)} aria-label="任务输出草稿" />
          <div className="writing-actions">
            <div className="chunk-list">
              {mission.chunks.map((chunk) => <span key={chunk}>{chunk}</span>)}
            </div>
            <button className="primary-button" onClick={submitFeedback} disabled={isSubmitting}>
              <Icon name="Send" size={17} />
              {isSubmitting ? "AI 反馈生成中" : "提交给 AI 反馈"}
            </button>
          </div>
          {submitError ? <p className="inline-error">{submitError}</p> : null}
        </section>

        <aside className="panel coach-panel">
          <div className="section-heading">
            <div>
              <h2>AI Coach</h2>
              <p>{feedbackReady ? "完整反馈已整理到下方工作台。" : "提交后会生成结构化反馈。"}</p>
            </div>
            <Icon name="Bot" size={22} />
          </div>
          <CoachCard tone="sky" title="建议词块" lines={mission.chunks.slice(0, 2)} icon="Sparkles" />
          <CoachCard tone="sun" title="成功标准" lines={mission.criteria} icon="ClipboardCheck" />
          <CoachCard
            tone="coral"
            title={feedbackReady ? "反馈摘要" : "反馈等待中"}
            lines={coachFeedbackLines}
            icon={feedbackReady ? "BadgeCheck" : "Clock3"}
          />
          {feedbackReady ? (
            <CoachCard
              tone="mint"
              title="反馈目录"
              lines={["语法纠正 / 用词升级", "短语建议 / 汉英互译", "优质范文 / 中文译文"]}
              icon="FileText"
            />
          ) : null}
          {feedbackChunks.length && feedbackReady ? (
            <CoachCard tone="sky" title="下次复用" lines={feedbackChunks} icon="RotateCcw" />
          ) : null}
        </aside>

        {isSubmitting ? <FeedbackLoading /> : null}
        {feedbackReady ? (
          <FeedbackStudio
            feedback={feedback}
            grammarRows={grammarRows}
            vocabularyRows={vocabularyRows}
            phraseRows={phraseRowsData}
            translations={translations}
            modelEssay={modelEssay}
          />
        ) : null}
      </section>
    </main>
  );
}

function FeedbackLoading() {
  const stages = ["理解任务目标", "检查语法与用词", "生成互译和范文"];

  return (
    <section className="panel feedback-loading" aria-live="polite">
      <div className="feedback-loading__icon">
        <Icon name="Bot" size={28} />
      </div>
      <div>
        <span className="eyebrow">Live AI Coach</span>
        <h2>正在整理一份可修改的反馈</h2>
        <p>AI 会同时检查语法、用词、短语迁移、汉英互译和优质范文。</p>
      </div>
      <div className="feedback-loading__steps">
        {stages.map((stage, index) => (
          <span key={stage} style={{ "--delay": `${index * 140}ms` }}>
            {stage}
          </span>
        ))}
      </div>
    </section>
  );
}

function FeedbackStudio({ feedback, grammarRows, vocabularyRows, phraseRows, translations, modelEssay }) {
  const score = feedback?.taskCompletion?.score ?? 0;
  const reason = feedback?.taskCompletion?.reason || "AI 已对照任务目标完成检查。";
  const summary = feedback?.summary || "反馈已生成，可以按模块修订。";
  const priorities = cleanLines(feedback?.priorities, ["先把请求说清楚", "再补充原因和礼貌结尾"]);
  const strengths = cleanLines(feedback?.strengths, ["已经完成基本任务"]);
  const essay = {
    en: modelEssay?.en || feedback?.betterVersion || "",
    zh: modelEssay?.zh || "",
  };

  return (
    <section className="panel feedback-studio">
      <div className="feedback-studio__hero">
        <div className="feedback-score" aria-label={`任务完成度 ${score}%`}>
          <strong>{score || 0}</strong>
          <span>/100</span>
        </div>
        <div className="feedback-studio__intro">
          <span className="eyebrow">AI Feedback Studio</span>
          <h2>把反馈变成下一版草稿</h2>
          <p>{summary}</p>
          <small>{reason}</small>
        </div>
        <div className="feedback-next">
          <Icon name="Target" size={20} />
          <div>
            <strong>下一步</strong>
            <span>{feedback?.nextStep || "先修正最影响理解的句子，再补上自然的请求短语。"}</span>
          </div>
        </div>
      </div>

      <div className="feedback-strip">
        <div>
          <strong>优先修改</strong>
          <div className="feedback-chip-row">
            {priorities.map((item) => <span key={item}>{item}</span>)}
          </div>
        </div>
        <div>
          <strong>已经做对</strong>
          <div className="feedback-chip-row">
            {strengths.map((item) => <span key={item}>{item}</span>)}
          </div>
        </div>
      </div>

      <div className="feedback-section-grid">
        <CorrectionPanel
          title="语法纠正"
          icon="ClipboardCheck"
          tone="coral"
          rows={grammarRows}
          emptyText="这次没有明显语法问题，继续保持句子结构完整。"
        />
        <CorrectionPanel
          title="用词纠正"
          icon="BookOpen"
          tone="sky"
          rows={vocabularyRows}
          emptyText="暂未发现必须替换的用词，下一版可以尝试更礼貌的表达。"
        />
      </div>

      <PhrasePanel rows={phraseRows} />
      <TranslationPanel rows={translations} />
      <ModelEssayPanel modelEssay={essay} />
    </section>
  );
}

function CorrectionPanel({ title, icon, tone, rows, emptyText }) {
  return (
    <section className={`feedback-block tone-${tone}`}>
      <div className="feedback-block__title">
        <Icon name={icon} size={21} />
        <h3>{title}</h3>
      </div>
      {rows.length ? (
        <div className="correction-list">
          {rows.map((row, index) => {
            const data = typeof row === "object" && row ? row : { original: String(row || "") };
            const original = data.original || data.issue || data.wrong || "原表达";
            const correction = data.correction || data.suggestion || data.better || "建议表达";
            const explanation = data.explanationZh || data.explanation || data.reason || "";
            const exampleEn = data.exampleEn || data.example || "";
            const exampleZh = data.exampleZh || data.translationZh || data.translation || "";

            return (
              <article className="correction-item" key={`${title}-${index}`}>
                <div className="correction-pair">
                  <div>
                    <span className="correction-label">原表达</span>
                    <p className="correction-text">{original}</p>
                  </div>
                  <div>
                    <span className="correction-label">正确表达</span>
                    <p className="correction-text correction-text--strong">{correction}</p>
                  </div>
                </div>
                {explanation ? <p className="correction-reason">{explanation}</p> : null}
                {exampleEn || exampleZh ? (
                  <div className="example-card">
                    {exampleEn ? <p>{exampleEn}</p> : null}
                    {exampleZh ? <span>{exampleZh}</span> : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="feedback-empty">{emptyText}</p>
      )}
    </section>
  );
}

function PhrasePanel({ rows }) {
  return (
    <section className="feedback-block tone-mint">
      <div className="feedback-block__title">
        <Icon name="Sparkles" size={21} />
        <h3>建议短语与正确用例</h3>
      </div>
      {rows.length ? (
        <div className="phrase-grid">
          {rows.map((row, index) => {
            const data = typeof row === "object" && row ? row : { phraseEn: String(row || "") };
            return (
              <article className="phrase-card" key={`${data.phraseEn || index}-${index}`}>
                <strong>{data.phraseEn || "Useful phrase"}</strong>
                <span>{data.phraseZh || "建议短语"}</span>
                {data.useCaseZh ? <p>{data.useCaseZh}</p> : null}
                {data.exampleEn ? <p className="ai-text">{data.exampleEn}</p> : null}
                {data.exampleZh ? <small>{data.exampleZh}</small> : null}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="feedback-empty">提交后会把可迁移的短语和正确用例放在这里。</p>
      )}
    </section>
  );
}

function TranslationPanel({ rows }) {
  return (
    <section className="feedback-block tone-sun">
      <div className="feedback-block__title">
        <Icon name="RefreshCw" size={21} />
        <h3>汉英互译</h3>
      </div>
      {rows.length ? (
        <div className="translation-grid">
          {rows.map((row, index) => (
            <article className="translation-card" key={`${row.en || row.zh || index}-${index}`}>
              <div>
                <span>中文意思</span>
                <p>{row.zh || "中文表达"}</p>
              </div>
              <div>
                <span>English</span>
                <p>{row.en || "English expression"}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="feedback-empty">AI 会把关键意思整理成中英对照，方便你迁移到下一次表达。</p>
      )}
    </section>
  );
}

function ModelEssayPanel({ modelEssay }) {
  return (
    <section className="feedback-block tone-sky model-essay-block">
      <div className="feedback-block__title">
        <Icon name="FileText" size={21} />
        <h3>优质范文与中文译文</h3>
      </div>
      {modelEssay.en || modelEssay.zh ? (
        <div className="essay-grid">
          <article>
            <span>Model essay</span>
            <p className="ai-text">{modelEssay.en || "AI 正在准备英文范文。"}</p>
          </article>
          <article>
            <span>中文译文</span>
            <p className="ai-text">{modelEssay.zh || "下一次反馈会补充对应中文译文。"}</p>
          </article>
        </div>
      ) : (
        <p className="feedback-empty">提交反馈后，这里会生成一版适合当前等级的优质范文和中文译文。</p>
      )}
    </section>
  );
}

function CoachCard({ title, lines, icon, tone }) {
  return (
    <div className={`coach-card tone-${tone}`}>
      <Icon name={icon} size={22} />
      <div>
        <strong>{title}</strong>
        {lines.map((line) => <span key={line}>{line}</span>)}
      </div>
    </div>
  );
}

function MapView({ selectedNode, onSelectNode }) {
  return (
    <main className="page-shell split-page">
      <AbilityMap selectedNode={selectedNode} onSelectNode={onSelectNode} compact />
      <section className="panel detail-panel">
        <IconTile icon={selectedNode.icon} tone={selectedNode.tone} label={selectedNode.title} />
        <span className="eyebrow">{selectedNode.level} / {selectedNode.status}</span>
        <h1>{selectedNode.title}</h1>
        <p>{selectedNode.canDo}</p>
        <div className="detail-list">
          <div><Icon name="Target" size={18} />真实任务：写邮件、咨询、复述或表达观点</div>
          <div><Icon name="FileText" size={18} />证据类型：初稿、修订稿、录音、AI 反馈</div>
          <div><Icon name="RotateCcw" size={18} />下一步：完成后用反馈做二次提交</div>
        </div>
      </section>
    </main>
  );
}

function InputView({ selectedInput, onSelectInput }) {
  return (
    <main className="page-shell">
      <section className="hero-copy">
        <h1>输入不是刷题，是持续接触可理解材料。</h1>
        <p>材料会围绕当前任务推荐，保留轻量理解确认和词块收藏。</p>
      </section>
      <InputStream selectedInput={selectedInput} onSelectInput={onSelectInput} expanded />
    </main>
  );
}

function HistoryView({ records, onStartMission }) {
  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    [records],
  );
  const [selectedId, setSelectedId] = useState(sortedRecords[0]?.id || "");

  useEffect(() => {
    if (!sortedRecords.length) {
      setSelectedId("");
      return;
    }
    if (!sortedRecords.some((record) => record.id === selectedId)) {
      setSelectedId(sortedRecords[0].id);
    }
  }, [selectedId, sortedRecords]);

  const selectedRecord = sortedRecords.find((record) => record.id === selectedId) || sortedRecords[0];
  const totalWords = sortedRecords.reduce((sum, record) => sum + Number(record.wordCount || 0), 0);
  const scoredRecords = sortedRecords.filter((record) => Number.isFinite(Number(record.feedback?.taskCompletion?.score)));
  const averageScore = scoredRecords.length
    ? Math.round(scoredRecords.reduce((sum, record) => sum + Number(record.feedback.taskCompletion.score), 0) / scoredRecords.length)
    : 0;
  const latestDate = sortedRecords[0] ? formatArchiveDate(sortedRecords[0].createdAt) : "暂无";

  return (
    <main className="page-shell history-page">
      <section className="hero-copy">
        <h1>历史档案</h1>
        <p>回看每一次答题记录和 AI 批改记录，把一次反馈变成下一次表达的证据。</p>
      </section>

      <section className="history-summary">
        <div className="panel history-stat">
          <IconTile icon="Archive" tone="mint" label="提交次数" />
          <div><strong>{sortedRecords.length}</strong><span>次提交</span></div>
        </div>
        <div className="panel history-stat">
          <IconTile icon="BadgeCheck" tone="sky" label="平均完成度" />
          <div><strong>{averageScore || "--"}</strong><span>平均完成度</span></div>
        </div>
        <div className="panel history-stat">
          <IconTile icon="FileText" tone="sun" label="累计字数" />
          <div><strong>{totalWords}</strong><span>累计 words</span></div>
        </div>
        <div className="panel history-stat">
          <IconTile icon="Clock3" tone="coral" label="最近记录" />
          <div><strong>{latestDate}</strong><span>最近一次</span></div>
        </div>
      </section>

      {sortedRecords.length ? (
        <section className="history-layout">
          <aside className="panel history-list-panel">
            <div className="section-heading">
              <div>
                <h2>答题时间线</h2>
                <p>点击记录查看草稿和批改。</p>
              </div>
              <Icon name="Clock3" size={22} />
            </div>
            <div className="history-record-list">
              {sortedRecords.map((record) => (
                <button
                  className={`history-record-item ${selectedRecord?.id === record.id ? "is-active" : ""}`}
                  key={record.id}
                  onClick={() => setSelectedId(record.id)}
                >
                  <span className="history-record-item__date">{formatArchiveDate(record.createdAt)}</span>
                  <strong>{record.missionTitle}</strong>
                  <small>{record.level} / {record.scene} / {record.wordCount || 0} words</small>
                  <span className="history-record-item__score">
                    {record.feedback?.taskCompletion?.score ?? "--"} 分
                  </span>
                </button>
              ))}
            </div>
          </aside>

          {selectedRecord ? <HistoryDetail record={selectedRecord} /> : null}
        </section>
      ) : (
        <section className="panel history-empty">
          <IconTile icon="Archive" tone="mint" label="历史档案" />
          <div>
            <h2>还没有答题记录</h2>
            <p>完成一次真实任务并提交 AI 反馈后，这里会自动保存你的原始答案、AI 批改和范文。</p>
            <button className="primary-button" onClick={onStartMission}>
              <Icon name="Send" size={17} />
              去完成一次任务
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

function HistoryDetail({ record }) {
  const feedback = record.feedback || {};
  const score = feedback.taskCompletion?.score ?? "--";
  const priorities = cleanLines(feedback.priorities, ["继续补充更清楚的请求、原因和礼貌结尾"]);
  const strengths = cleanLines(feedback.strengths, ["已经完成一次真实表达"]);
  const chunks = cleanLines(feedback.chunksToReuse, record.chunks || []);
  const phraseFallback = chunks.map((phrase) => ({
    phraseEn: phrase,
    phraseZh: "可复用表达",
    useCaseZh: "下次完成类似任务时复用",
  }));
  const grammarRows = correctionRows(feedback.grammarCorrections, feedback.languageNotes);
  const vocabularyRows = correctionRows(feedback.vocabularyCorrections);
  const phraseRowsData = phraseRows(feedback.phraseSuggestions, phraseFallback);
  const translations = translationRows(feedback.translations);
  const modelEssay = feedback.modelEssay || { en: feedback.betterVersion || "", zh: "" };

  return (
    <article className="panel history-detail">
      <div className="history-detail__head">
        <div>
          <span className="eyebrow">{record.level} / {record.scene}</span>
          <h2>{record.missionTitle}</h2>
          <p>{formatArchiveDate(record.createdAt)} / {record.wordCount || 0} words</p>
        </div>
        <div className="history-score">
          <strong>{score}</strong>
          <span>AI 评分</span>
        </div>
      </div>

      <div className="history-detail-grid">
        <section className="history-section">
          <div className="history-section__title">
            <Icon name="FileText" size={20} />
            <h3>答题记录</h3>
          </div>
          <p className="history-draft-text">{record.draft}</p>
        </section>

        <section className="history-section">
          <div className="history-section__title">
            <Icon name="Bot" size={20} />
            <h3>AI 批改摘要</h3>
          </div>
          <p>{feedback.summary || "AI 已完成批改。"}</p>
          <small>{feedback.taskCompletion?.reason || "已按任务目标检查完成度。"}</small>
          <div className="history-chip-row">
            {priorities.map((item) => <span key={item}>{item}</span>)}
          </div>
        </section>
      </div>

      <div className="history-mini-grid">
        <div><strong>{grammarRows.length}</strong><span>语法点</span></div>
        <div><strong>{vocabularyRows.length}</strong><span>用词点</span></div>
        <div><strong>{phraseRowsData.length}</strong><span>建议短语</span></div>
        <div><strong>{translations.length}</strong><span>互译条目</span></div>
      </div>

      <div className="history-chip-section">
        <strong>做得好的地方</strong>
        <div className="history-chip-row">
          {strengths.map((item) => <span key={item}>{item}</span>)}
        </div>
      </div>

      <div className="history-feedback-grid">
        <CorrectionPanel
          title="语法纠正"
          icon="ClipboardCheck"
          tone="coral"
          rows={grammarRows}
          emptyText="这条记录没有明显语法问题。"
        />
        <CorrectionPanel
          title="用词纠正"
          icon="BookOpen"
          tone="sky"
          rows={vocabularyRows}
          emptyText="这条记录没有必须替换的用词。"
        />
      </div>
      <PhrasePanel rows={phraseRowsData} />
      <TranslationPanel rows={translations} />
      <ModelEssayPanel modelEssay={modelEssay} />
    </article>
  );
}

function PortfolioView() {
  return (
    <main className="page-shell portfolio-page">
      <section className="hero-copy">
        <h1>作品档案</h1>
        <p>每个作品都是一次真实任务的能力证据，保留初稿、反馈和修订稿。</p>
      </section>

      <section className="portfolio-summary">
        <div className="panel growth-card">
          <h2>本月成长</h2>
          <div className="growth-numbers">
            <strong>12</strong><span>完成并修订任务</span>
            <strong>38</strong><span>分钟可理解输入</span>
          </div>
        </div>

        <div className="panel score-card">
          <h2>能力雷达摘要</h2>
          {SCORE_BARS.map((bar) => <Progress key={bar.label} {...bar} />)}
        </div>

        <div className="panel teacher-card">
          <IconTile icon="GraduationCap" tone="sky" label="教师可见" />
          <div>
            <h2>教师可见</h2>
            <p>教师能按 can-do 目标查看学生作品，AI 反馈和教师评语明确区分。</p>
            <button className="primary-button">
              <Icon name="UsersRound" size={17} />
              查看班级
            </button>
          </div>
        </div>
      </section>

      <section className="portfolio-grid">
        {PORTFOLIO_ITEMS.map((item) => (
          <article className="panel portfolio-card" key={item.id}>
            <IconTile icon={item.icon} tone={item.tone} label={item.title} />
            <div>
              <div className="portfolio-card__head">
                <div>
                  <h2>{item.title}</h2>
                  <span>{item.level}</span>
                </div>
                <span className="tag">{item.tag}</span>
              </div>
              <p>{item.trail}</p>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

export function App() {
  const [activeView, setActiveView] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [missionIndex, setMissionIndex] = useState(0);
  const [selectedNode, setSelectedNode] = useState(ABILITY_NODES[1]);
  const [selectedInput, setSelectedInput] = useState(INPUT_ASSETS[0]);
  const [feedback, setFeedback] = useState(null);
  const [historyRecords, setHistoryRecords] = useState(readHistoryRecords);
  const mission = MISSIONS[missionIndex];
  const feedbackReady = Boolean(feedback);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(historyRecords));
    } catch {
      // Local storage can be unavailable in private browsing; the current session still works.
    }
  }, [historyRecords]);

  const handleNextMission = () => {
    setMissionIndex((index) => (index + 1) % MISSIONS.length);
    setFeedback(null);
  };

  const handleSaveHistory = (record) => {
    setHistoryRecords((records) => [record, ...records].slice(0, 50));
  };

  return (
    <div className="app">
      <Header
        activeView={activeView}
        onViewChange={setActiveView}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      {activeView === "dashboard" ? (
        <Dashboard
          mission={mission}
          selectedNode={selectedNode}
          selectedInput={selectedInput}
          feedbackReady={feedbackReady}
          feedback={feedback}
          onStart={() => setActiveView("mission")}
          onNext={handleNextMission}
          onSelectNode={setSelectedNode}
          onSelectInput={setSelectedInput}
        />
      ) : null}

      {activeView === "mission" ? (
        <MissionRoom
          mission={mission}
          feedback={feedback}
          setFeedback={setFeedback}
          onBack={() => setActiveView("dashboard")}
          onSaveHistory={handleSaveHistory}
        />
      ) : null}

      {activeView === "map" ? <MapView selectedNode={selectedNode} onSelectNode={setSelectedNode} /> : null}
      {activeView === "input" ? <InputView selectedInput={selectedInput} onSelectInput={setSelectedInput} /> : null}
      {activeView === "history" ? <HistoryView records={historyRecords} onStartMission={() => setActiveView("mission")} /> : null}
      {activeView === "portfolio" ? <PortfolioView /> : null}
    </div>
  );
}
