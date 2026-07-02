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

  return {
    summary: String(data.summary || fallbackText || "AI 已完成反馈。").trim(),
    taskCompletion: {
      score: Number.isFinite(score) ? Math.max(0, Math.min(100, Math.round(score))) : 0,
      reason: String(taskCompletion.reason || data.reason || "").trim(),
    },
    strengths: list(data.strengths),
    priorities: list(data.priorities),
    languageNotes: notes,
    betterVersion: String(data.betterVersion || data.rewrite || "").trim(),
    chunksToReuse: list(data.chunksToReuse || data.reusableChunks),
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

  const systemPrompt = `你是 CanDo Quest 的英语学习 AI Coach。你的任务是基于 CEFR can-do 目标和任务成功标准，给学习者真实、具体、可修改的反馈。

要求：
1. 用中文反馈，但英文示例必须自然准确。
2. 先判断任务是否完成，再指出最值得修改的 2-3 个点。
3. 不要泛泛鼓励，不要只纠语法；必须覆盖任务完成度、礼貌程度/语篇结构、可迁移词块。
4. 如果用户文本很短，也要给出可执行的下一步。
5. 只输出 JSON，不要 Markdown。`;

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
      strengths: ["做得好的地方，1-3条"],
      priorities: ["最值得修改的点，2-3条"],
      languageNotes: [{ issue: "问题", suggestion: "修改建议", example: "英文示例" }],
      betterVersion: "保留学习者原意的改写版本",
      chunksToReuse: ["下次可复用词块"],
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
    max_tokens: 1400,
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
