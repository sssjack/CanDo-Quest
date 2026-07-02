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

const DISCUSSION_TOPICS = [
  { topic: "电影和剧集", scene: "线上娱乐", icon: "Play", detail: "最近看过的一部电影或剧集" },
  { topic: "音乐和演唱会", scene: "兴趣分享", icon: "Headphones", detail: "你常听的一种音乐风格" },
  { topic: "游戏和电竞", scene: "游戏社群", icon: "MessageCircle", detail: "你喜欢的一款游戏" },
  { topic: "旅行计划", scene: "跨文化旅行", icon: "Plane", detail: "你想去的一个城市" },
  { topic: "城市生活", scene: "日常聊天", icon: "Map", detail: "你所在城市的生活节奏" },
  { topic: "学习语言", scene: "语言交换", icon: "BookOpen", detail: "你学习英语的一个方法" },
  { topic: "AI 工具", scene: "科技讨论", icon: "Bot", detail: "你最近用过的一个 AI 工具" },
  { topic: "社交媒体", scene: "网络观点", icon: "UsersRound", detail: "你常用的一个社交平台" },
  { topic: "健康习惯", scene: "生活方式", icon: "Target", detail: "你想坚持的一个健康习惯" },
  { topic: "运动健身", scene: "兴趣交流", icon: "Route", detail: "你喜欢或想尝试的运动" },
  { topic: "食物和餐厅", scene: "文化分享", icon: "FileText", detail: "你推荐的一道本地食物" },
  { topic: "工作和职业", scene: "职业交流", icon: "PackageCheck", detail: "你感兴趣的一种工作方式" },
  { topic: "学校和专业", scene: "校园讨论", icon: "GraduationCap", detail: "你喜欢或不喜欢的一门课" },
  { topic: "远程办公", scene: "现代生活", icon: "LayoutDashboard", detail: "你对在家办公的看法" },
  { topic: "环保选择", scene: "公共议题", icon: "BookmarkPlus", detail: "一个你愿意做的环保行动" },
  { topic: "宠物和动物", scene: "轻松聊天", icon: "Circle", detail: "你喜欢的一种宠物或动物" },
  { topic: "书籍和阅读", scene: "深度讨论", icon: "LibraryBig", detail: "一本影响过你的书" },
  { topic: "节日和传统", scene: "文化交流", icon: "Sparkles", detail: "你喜欢的一个节日" },
  { topic: "购物和消费", scene: "生活选择", icon: "Archive", detail: "你最近买过的一个实用物品" },
  { topic: "未来目标", scene: "个人成长", icon: "Target", detail: "你今年想完成的一个目标" },
];

const DISCUSSION_MOVES = [
  {
    label: "开启话题",
    level: "A2+",
    goal: "自然开启一个聊天话题",
    criteria: ["开场自然", "说明背景", "提出问题", "语气友好"],
    chunks: ["I was wondering what you think about...", "Have you ever tried...", "What is it like in your country?"],
  },
  {
    label: "表达观点",
    level: "B1",
    goal: "表达观点并给出一个理由",
    criteria: ["观点明确", "理由具体", "连接自然", "留出互动"],
    chunks: ["In my opinion...", "The main reason is that...", "What do you think?"],
  },
  {
    label: "追问细节",
    level: "A2+",
    goal: "追问对方的经历和细节",
    criteria: ["问题具体", "承接对方", "避免审问感", "回应友好"],
    chunks: ["That sounds interesting.", "Could you tell me more about...", "How did you feel when...?"],
  },
  {
    label: "分享经历",
    level: "B1",
    goal: "分享自己的真实经历",
    criteria: ["时间清楚", "细节具体", "感受明确", "结尾能继续聊"],
    chunks: ["Last time I...", "What surprised me was...", "Have you had a similar experience?"],
  },
  {
    label: "礼貌不同意",
    level: "B1",
    goal: "礼貌表达不同意见",
    criteria: ["先认可对方", "提出不同点", "给出理由", "语气尊重"],
    chunks: ["I see your point, but...", "I partly agree with you.", "From my experience..."],
  },
  {
    label: "比较选择",
    level: "B1",
    goal: "比较两个选择并说明偏好",
    criteria: ["比较清楚", "偏好明确", "理由完整", "词块准确"],
    chunks: ["Compared with...", "I would rather...", "It depends on..."],
  },
  {
    label: "给出建议",
    level: "B1",
    goal: "给外国网友一个实用建议",
    criteria: ["建议具体", "解释原因", "语气不强硬", "有后续问题"],
    chunks: ["You might want to...", "It may help to...", "If I were you, I would..."],
  },
  {
    label: "澄清误会",
    level: "B1",
    goal: "澄清自己的意思",
    criteria: ["指出误会", "重新解释", "举例说明", "保持礼貌"],
    chunks: ["What I mean is...", "Sorry, I did not mean that...", "For example..."],
  },
  {
    label: "总结对方观点",
    level: "B1+",
    goal: "总结对方观点并继续讨论",
    criteria: ["总结准确", "回应观点", "提出延伸", "衔接自然"],
    chunks: ["So you mean that...", "That makes sense because...", "Another thing I wonder is..."],
  },
  {
    label: "深入讨论",
    level: "B1+",
    goal: "把聊天推进到更深入的层次",
    criteria: ["问题有深度", "观点有层次", "例子具体", "互动开放"],
    chunks: ["One thing I find interesting is...", "This makes me think about...", "Do you think this will change in the future?"],
  },
];

const DISCUSSION_TONES = ["mint", "sky", "coral", "sun"];

const MISSIONS = DISCUSSION_TOPICS.flatMap((topic, topicIndex) =>
  DISCUSSION_MOVES.map((move, moveIndex) => ({
    id: `online-discussion-${topicIndex + 1}-${moveIndex + 1}`,
    level: move.level,
    scene: topic.scene,
    title: `${move.label}: ${topic.topic}`,
    subtitle: `目标是能跟外国网友围绕「${topic.topic}」${move.goal}。写 90-130 words，先回应对方，再补充自己的观点，并留下一个能继续聊的问题。`,
    icon: topic.icon,
    tone: DISCUSSION_TONES[(topicIndex + moveIndex) % DISCUSSION_TONES.length],
    criteria: move.criteria,
    chunks: move.chunks,
    draft:
      `Hi! I have been thinking about ${topic.detail}. ` +
      `${move.chunks[0]} I want to share my idea and also hear your experience. ` +
      `For me, this topic is interesting because it connects with daily life. What do you think?`,
  })),
);

const INPUT_ASSETS = [
  {
    id: "mail-sample",
    title: "网友回复样例",
    level: "A2+",
    time: "3 min",
    icon: "MessageCircle",
    tone: "coral",
    chunk: "What do you think about...?",
    detail: "学习如何自然开场、回应对方观点，并留下一个继续聊的问题。",
  },
  {
    id: "short-story",
    title: "观点短帖",
    level: "B1",
    time: "5 min",
    icon: "BookOpen",
    tone: "mint",
    chunk: "In my opinion..., because...",
    detail: "围绕生活、兴趣和文化话题表达观点，并用 because / however 连接理由。",
  },
  {
    id: "listening",
    title: "追问句库",
    level: "B1",
    time: "4 min",
    icon: "Headphones",
    tone: "sky",
    chunk: "Could you tell me more about...?",
    detail: "积累让聊天继续下去的追问、澄清和回应句式。",
  },
  {
    id: "reading-note",
    title: "文化讨论短文",
    level: "B1",
    time: "6 min",
    icon: "FileText",
    tone: "sun",
    chunk: "I see your point, but...",
    detail: "阅读不同文化视角的短文，练习礼貌同意、不同意和补充观点。",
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
  const phraseErrorRows = correctionRows(feedback?.phraseCorrections, feedback?.phraseSuggestions);
  const wordErrorRows = correctionRows(feedback?.wordCorrections, feedback?.vocabularyCorrections);
  const sentenceErrorRows = correctionRows(feedback?.sentencePatternCorrections, feedback?.grammarCorrections || feedback?.languageNotes);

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
              <p>{wordCount} words / 建议 90-130 words</p>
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

        {isSubmitting ? <FeedbackLoading /> : null}
        {feedbackReady ? (
          <FeedbackStudio
            feedback={feedback}
            phraseRows={phraseErrorRows}
            wordRows={wordErrorRows}
            sentenceRows={sentenceErrorRows}
          />
        ) : null}
      </section>
    </main>
  );
}

function FeedbackLoading() {
  const stages = ["定位错误短语", "检查错误单词", "整理错误句式"];

  return (
    <section className="panel feedback-loading" aria-live="polite">
      <div className="feedback-loading__icon">
        <Icon name="Bot" size={28} />
      </div>
      <div>
        <span className="eyebrow">Live AI Coach</span>
        <h2>正在整理纠错报告</h2>
        <p>AI 会只保留本次回答里的短语、单词和句式错误，并给出正确示例。</p>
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

function FeedbackStudio({ feedback, phraseRows, wordRows, sentenceRows }) {
  const summary = feedback?.summary || "反馈已生成，可以按模块修订。";

  return (
    <section className="panel feedback-studio">
      <div className="feedback-report-head">
        <IconTile icon="ClipboardCheck" tone="mint" label="AI 纠错报告" />
        <div>
          <span className="eyebrow">AI Correction Report</span>
          <h2>本次回答纠错报告</h2>
          <p>{summary}</p>
        </div>
      </div>

      <FeedbackAdvice feedback={feedback} />

      <div className="feedback-report-stack">
        <CorrectionPanel
          title="错误短语"
          icon="Sparkles"
          tone="mint"
          rows={phraseRows}
          emptyText="这次没有明显的错误短语。"
        />
        <CorrectionPanel
          title="错误单词"
          icon="BookOpen"
          tone="sky"
          rows={wordRows}
          emptyText="这次没有明显的错误单词。"
        />
        <CorrectionPanel
          title="错误句式"
          icon="ClipboardCheck"
          tone="coral"
          rows={sentenceRows}
          emptyText="这次没有明显的错误句式。"
        />
      </div>
    </section>
  );
}

function FeedbackAdvice({ feedback }) {
  const naturalness = feedback?.chatNaturalness || {};
  const naturalChecks = cleanLines(naturalness.checks, ["是否回应对方", "是否表达观点", "是否留下继续聊的问题", "语气是否自然友好"]);
  const rewrite = feedback?.naturalRewrite || {};
  const patterns = cleanLines(feedback?.errorPatterns, ["AI 会归纳本次最明显的错误模式"]);
  const nextReplies = cleanLines(feedback?.nextReplies, ["What do you think about this?", "Have you had a similar experience?"]);
  const exercise = feedback?.microExercise || {};

  return (
    <div className="feedback-advice-stack">
      <section className="feedback-advice-card">
        <div className="feedback-advice-card__title">
          <Icon name="MessageCircle" size={20} />
          <h3>聊天自然度</h3>
          {naturalness.score ? <span>{naturalness.score}/100</span> : null}
        </div>
        <p>{naturalness.statusZh || "检查这段话是否像真实网友聊天，而不只是语法正确。"}</p>
        <div className="feedback-mini-list">
          {naturalChecks.map((item) => <span key={item}>{item}</span>)}
        </div>
      </section>

      <section className="feedback-advice-card">
        <div className="feedback-advice-card__title">
          <Icon name="WandSparkles" size={20} />
          <h3>一句话自然改写</h3>
        </div>
        {rewrite.original ? (
          <div className="rewrite-pair">
            <span>原句</span>
            <p>{rewrite.original}</p>
          </div>
        ) : null}
        <div className="rewrite-pair rewrite-pair--better">
          <span>更自然聊天版</span>
          <p>{rewrite.rewrite || "AI 会把最需要修改的一句话改成更自然的聊天表达。"}</p>
        </div>
        {rewrite.reasonZh ? <small>{rewrite.reasonZh}</small> : null}
      </section>

      <section className="feedback-advice-card">
        <div className="feedback-advice-card__title">
          <Icon name="Target" size={20} />
          <h3>本次错误模式</h3>
        </div>
        <div className="feedback-mini-list">
          {patterns.map((item) => <span key={item}>{item}</span>)}
        </div>
      </section>

      <section className="feedback-advice-card">
        <div className="feedback-advice-card__title">
          <Icon name="Send" size={20} />
          <h3>下一句可以这样接</h3>
        </div>
        <div className="next-reply-list">
          {nextReplies.map((item) => <p key={item}>{item}</p>)}
        </div>
      </section>

      <section className="feedback-advice-card">
        <div className="feedback-advice-card__title">
          <Icon name="RotateCcw" size={20} />
          <h3>小练习</h3>
        </div>
        <p>{exercise.instructionZh || "用报告里的正确表达，重写一个更自然的聊天句子。"}</p>
        {exercise.prompt ? <strong>{exercise.prompt}</strong> : null}
        {exercise.answerHint ? <small>{exercise.answerHint}</small> : null}
      </section>
    </div>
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
            const original = data.original || data.issue || data.wrong || data.wrongPhrase || data.wrongWord || data.wrongPattern || "原表达";
            const correction = data.correction || data.suggestion || data.better || data.correctPhrase || data.correctWord || data.correctPattern || data.phraseEn || "建议表达";
            const explanation = data.explanationZh || data.explanation || data.reason || data.useCaseZh || "";
            const exampleEn = data.exampleEn || data.example || data.correctExample || "";
            const exampleZh = data.exampleZh || data.translationZh || data.translation || "";
            const priority = data.priority || data.priorityZh || data.severity || "";

            return (
              <article className="correction-item" key={`${title}-${index}`}>
                {priority ? <span className="correction-priority">{priority}</span> : null}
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
  const phraseRowsData = correctionRows(feedback.phraseCorrections, feedback.phraseSuggestions);
  const wordRows = correctionRows(feedback.wordCorrections, feedback.vocabularyCorrections);
  const sentenceRows = correctionRows(feedback.sentencePatternCorrections, feedback.grammarCorrections || feedback.languageNotes);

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
        </section>
      </div>

      <FeedbackAdvice feedback={feedback} />

      <div className="history-mini-grid">
        <div><strong>{phraseRowsData.length}</strong><span>错误短语</span></div>
        <div><strong>{wordRows.length}</strong><span>错误单词</span></div>
        <div><strong>{sentenceRows.length}</strong><span>错误句式</span></div>
      </div>

      <div className="history-report-stack">
        <CorrectionPanel
          title="错误短语"
          icon="Sparkles"
          tone="mint"
          rows={phraseRowsData}
          emptyText="这条记录没有明显的错误短语。"
        />
        <CorrectionPanel
          title="错误单词"
          icon="BookOpen"
          tone="sky"
          rows={wordRows}
          emptyText="这条记录没有明显的错误单词。"
        />
        <CorrectionPanel
          title="错误句式"
          icon="ClipboardCheck"
          tone="coral"
          rows={sentenceRows}
          emptyText="这条记录没有明显的错误句式。"
        />
      </div>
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
