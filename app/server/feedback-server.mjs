import http from "node:http";
import https from "node:https";

const PORT = Number(process.env.CANDO_QUEST_PORT || process.env.PORT || 8092);
const MAX_DRAFT_LENGTH = 6000;

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    "Cache-Control": "no-store",
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 128_000) {
        reject(new Error("request body too large"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(raw));
    req.on("error", reject);
  });
}

function extractJsonObject(text) {
  const source = String(text || "").trim();
  if (!source) return null;

  const fenceMatch = source.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1] : source.slice(source.indexOf("{"), source.lastIndexOf("}") + 1);
  if (!candidate || !candidate.includes("{")) return null;

  try {
    const parsed = JSON.parse(candidate);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function normalizeFeedback(raw, fallbackText) {
  const data = raw && typeof raw === "object" ? raw : {};
  const list = (value) => (Array.isArray(value) ? value.map((item) => String(item).trim()).filter(Boolean).slice(0, 5) : []);
  const correctionList = (value) =>
    Array.isArray(value)
      ? value
          .filter((item) => item && typeof item === "object")
          .slice(0, 5)
          .map((item) => ({
            original: String(item.original || item.issue || item.wrong || "").trim(),
            correction: String(item.correction || item.better || item.suggestion || "").trim(),
            explanationZh: String(item.explanationZh || item.explanation || item.reason || item.suggestion || "").trim(),
            exampleEn: String(item.exampleEn || item.example || "").trim(),
            exampleZh: String(item.exampleZh || item.translationZh || item.translation || "").trim(),
            priority: String(item.priority || item.priorityZh || item.severity || "").trim(),
          }))
      : [];
  const phraseList = (value) =>
    Array.isArray(value)
      ? value
          .filter((item) => item && typeof item === "object")
          .slice(0, 6)
          .map((item) => ({
            phraseEn: String(item.phraseEn || item.phrase || item.english || "").trim(),
            phraseZh: String(item.phraseZh || item.chinese || item.meaning || "").trim(),
            useCaseZh: String(item.useCaseZh || item.useCase || item.scene || "").trim(),
            exampleEn: String(item.exampleEn || item.example || "").trim(),
            exampleZh: String(item.exampleZh || item.translation || "").trim(),
          }))
      : [];
  const translationList = (value) =>
    Array.isArray(value)
      ? value
          .filter((item) => item && typeof item === "object")
          .slice(0, 6)
          .map((item) => ({
            zh: String(item.zh || item.chinese || item.cn || "").trim(),
            en: String(item.en || item.english || "").trim(),
          }))
      : [];
  const notes = Array.isArray(data.languageNotes)
    ? data.languageNotes
        .filter((item) => item && typeof item === "object")
        .slice(0, 4)
        .map((item) => ({
          issue: String(item.issue || "").trim(),
          suggestion: String(item.suggestion || "").trim(),
          example: String(item.example || "").trim(),
        }))
    : [];

  const taskCompletion = data.taskCompletion && typeof data.taskCompletion === "object" ? data.taskCompletion : {};
  const score = Number(taskCompletion.score ?? data.score ?? 0);
  const modelEssaySource = data.modelEssay && typeof data.modelEssay === "object" ? data.modelEssay : {};
  const modelEssay = {
    en: String(modelEssaySource.en || modelEssaySource.english || data.betterVersion || data.rewrite || "").trim(),
    zh: String(modelEssaySource.zh || modelEssaySource.chinese || data.betterVersionZh || data.rewriteZh || "").trim(),
  };
  const chatNaturalnessSource = data.chatNaturalness && typeof data.chatNaturalness === "object" ? data.chatNaturalness : {};
  const naturalRewriteSource = data.naturalRewrite && typeof data.naturalRewrite === "object" ? data.naturalRewrite : {};
  const microExerciseSource = data.microExercise && typeof data.microExercise === "object" ? data.microExercise : {};

  return {
    summary: String(data.summary || fallbackText || "AI 已完成反馈。").trim(),
    taskCompletion: {
      score: Number.isFinite(score) ? Math.max(0, Math.min(100, Math.round(score))) : 0,
      reason: String(taskCompletion.reason || data.reason || "").trim(),
    },
    strengths: list(data.strengths),
    priorities: list(data.priorities),
    languageNotes: notes,
    phraseCorrections: correctionList(data.phraseCorrections || data.phraseErrors || data.wrongPhrases || data.phraseSuggestions),
    wordCorrections: correctionList(data.wordCorrections || data.wordErrors || data.wrongWords || data.vocabularyCorrections || data.wordChoiceCorrections || data.vocabulary),
    sentencePatternCorrections: correctionList(data.sentencePatternCorrections || data.sentencePatternErrors || data.sentenceCorrections || data.grammarCorrections || data.grammar || data.languageNotes),
    grammarCorrections: correctionList(data.grammarCorrections || data.grammar || data.languageNotes),
    vocabularyCorrections: correctionList(data.vocabularyCorrections || data.wordChoiceCorrections || data.vocabulary),
    phraseSuggestions: phraseList(data.phraseSuggestions || data.suggestedPhrases || data.chunksToReuse),
    translations: translationList(data.translations || data.bilingualExamples || data.translationPairs),
    modelEssay,
    betterVersion: String(data.betterVersion || data.rewrite || "").trim(),
    chunksToReuse: list(data.chunksToReuse || data.reusableChunks),
    chatNaturalness: {
      score: Number.isFinite(Number(chatNaturalnessSource.score)) ? Math.max(0, Math.min(100, Math.round(Number(chatNaturalnessSource.score)))) : 0,
      statusZh: String(chatNaturalnessSource.statusZh || chatNaturalnessSource.summary || "").trim(),
      checks: list(chatNaturalnessSource.checks || chatNaturalnessSource.notes),
    },
    naturalRewrite: {
      original: String(naturalRewriteSource.original || naturalRewriteSource.before || "").trim(),
      rewrite: String(naturalRewriteSource.rewrite || naturalRewriteSource.after || naturalRewriteSource.better || "").trim(),
      reasonZh: String(naturalRewriteSource.reasonZh || naturalRewriteSource.reason || "").trim(),
    },
    errorPatterns: list(data.errorPatterns || data.patterns),
    nextReplies: list(data.nextReplies || data.followUpReplies || data.nextLines),
    microExercise: {
      instructionZh: String(microExerciseSource.instructionZh || microExerciseSource.instruction || "").trim(),
      prompt: String(microExerciseSource.prompt || "").trim(),
      answerHint: String(microExerciseSource.answerHint || microExerciseSource.hint || "").trim(),
    },
    nextStep: String(data.nextStep || "").trim(),
  };
}

function getAiConfig() {
  const apiKey = (process.env.DEEPSEEK_API_KEY || process.env.LLM_API_KEY || "").trim();
  return {
    apiKey,
    apiUrl: (process.env.DEEPSEEK_API_URL || process.env.LLM_API_URL || "https://api.deepseek.com/chat/completions").trim(),
    model: (process.env.DEEPSEEK_MODEL || process.env.LLM_MODEL || "deepseek-chat").trim(),
    timeoutMs: Number(process.env.CANDO_QUEST_AI_TIMEOUT_MS || process.env.AI_HTTP_TIMEOUT_SEC || 45) * 1000,
  };
}

function postJson(url, payload, headers, timeoutMs) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const body = JSON.stringify(payload);
    const client = target.protocol === "https:" ? https : http;
    const req = client.request(
      target,
      {
        method: "POST",
        headers: {
          ...headers,
          "Content-Length": Buffer.byteLength(body),
        },
      },
      (res) => {
        let raw = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          raw += chunk;
        });
        res.on("end", () => {
          if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
            const error = new Error(`AI request failed: ${res.statusCode || 0} ${raw.slice(0, 180)}`);
            error.status = 502;
            reject(error);
            return;
          }
          try {
            resolve(JSON.parse(raw));
          } catch {
            const error = new Error("AI response is not valid JSON");
            error.status = 502;
            reject(error);
          }
        });
      },
    );

    req.setTimeout(timeoutMs, () => {
      const error = new Error("AI request timed out");
      error.status = 504;
      req.destroy(error);
    });
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function callAi({ mission, draft }) {
  const config = getAiConfig();
  if (!config.apiKey) {
    const error = new Error("AI key is not configured");
    error.status = 503;
    throw error;
  }

  const systemPrompt = `你是 CanDo Quest 的英语学习 AI Coach。你的任务是基于 CEFR can-do 目标和任务成功标准，给学习者真实、具体、可修改的英语反馈。

要求：
1. 用中文反馈，但英文示例必须自然准确。
2. 只指出学习者回答里的错误短语、错误单词、错误句式，并给出正确表达和正确英文示例。
3. 每个错误必须标注优先级：必改：影响理解 / 建议改：不自然但能懂 / 进阶改：更像自然聊天。
4. 额外给出聊天自然度检查、1-2 句自然聊天改写、常犯错误模式、下一句接法、一个小练习。
5. 不要输出大段范文，不要输出整篇汉英互译，不要泛泛鼓励。
6. 纠正要适合学习者当前等级，不要把文本改成过难的学术表达。
7. 如果用户文本很短，也要给出可执行的下一步。
8. 只输出 JSON，不要 Markdown，不要代码块。`;

  const userPrompt = {
    mission: {
      title: mission?.title,
      level: mission?.level,
      scene: mission?.scene,
      criteria: mission?.criteria,
      suggestedChunks: mission?.chunks,
    },
    learnerDraft: draft,
    outputSchema: {
      summary: "一句中文总评",
      taskCompletion: { score: "0-100", reason: "为什么" },
      phraseCorrections: [
        {
          original: "学习者使用的错误短语",
          correction: "正确短语",
          explanationZh: "为什么这个短语错",
          exampleEn: "包含正确短语的英文例句",
          exampleZh: "例句中文意思",
          priority: "必改：影响理解 / 建议改：不自然但能懂 / 进阶改：更像自然聊天"
        }
      ],
      wordCorrections: [
        {
          original: "学习者使用的错误单词",
          correction: "正确单词",
          explanationZh: "为什么这个词错",
          exampleEn: "包含正确单词的英文例句",
          exampleZh: "例句中文意思",
          priority: "必改：影响理解 / 建议改：不自然但能懂 / 进阶改：更像自然聊天"
        }
      ],
      sentencePatternCorrections: [
        {
          original: "学习者使用的错误句式或整句",
          correction: "正确句式或整句",
          explanationZh: "为什么这个句式错",
          exampleEn: "正确英文示例",
          exampleZh: "示例中文意思",
          priority: "必改：影响理解 / 建议改：不自然但能懂 / 进阶改：更像自然聊天"
        }
      ],
      chatNaturalness: {
        score: "0-100",
        statusZh: "一句话说明这段话像不像真实网友聊天",
        checks: ["是否回应对方", "是否表达观点", "是否留下继续聊的问题", "语气是否自然友好"]
      },
      naturalRewrite: {
        original: "学习者最需要改的一句",
        rewrite: "1-2句更自然的聊天版，不要写成长范文",
        reasonZh: "为什么这样更自然"
      },
      errorPatterns: ["本次暴露出的常犯错误模式，1-3条"],
      nextReplies: ["可以继续接话的一句英文，2-3条"],
      microExercise: {
        instructionZh: "一个很短的修正练习",
        prompt: "让学习者重写的一小句",
        answerHint: "答案提示，不要太长"
      },
      nextStep: "下一次修订动作",
    },
  };

  const payload = {
    model: config.model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: JSON.stringify(userPrompt, null, 2) },
    ],
    temperature: 0.2,
    max_tokens: 2400,
  };

  const data = await postJson(
    config.apiUrl,
    payload,
    {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
    },
    config.timeoutMs,
  );

  const content = data?.choices?.[0]?.message?.content || "";
  const parsed = extractJsonObject(content);
  return {
    feedback: normalizeFeedback(parsed, content),
    model: config.model,
    usage: data?.usage || null,
  };
}

async function handleFeedback(req, res) {
  let payload;
  try {
    payload = JSON.parse(await readBody(req));
  } catch {
    sendJson(res, 400, { error: "Invalid JSON request body" });
    return;
  }

  const draft = String(payload?.draft || "").trim();
  if (!draft) {
    sendJson(res, 400, { error: "Draft is required" });
    return;
  }
  if (draft.length > MAX_DRAFT_LENGTH) {
    sendJson(res, 400, { error: "Draft is too long" });
    return;
  }

  try {
    const result = await callAi({ mission: payload?.mission || {}, draft });
    sendJson(res, 200, result);
  } catch (error) {
    console.error("[cando-quest] feedback failed:", error?.message || error);
    sendJson(res, error.status || 500, { error: "AI feedback failed. Please retry later." });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);

  if (req.method === "GET" && url.pathname === "/health") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/feedback") {
    await handleFeedback(req, res);
    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[cando-quest] feedback server listening on 127.0.0.1:${PORT}`);
});
