// Self-Reflection Journal Assistant
// This file tries to use Chrome's built-in AI if available.
// It also includes safe fallbacks so the page still works if APIs are unavailable.

const $ = (id) => document.getElementById(id);
const entry = $("entry");
const tone = $("tone");
const targetLang = $("targetLang");
const btnProcess = $("btnProcess");
const btnSummarize = $("btnSummarize");
const btnClear = $("btnClear");
const rewritten = $("rewritten");
const promptOut = $("prompt");
const translated = $("translated");
const status = $("status");

// Detection helpers. Implementations may evolve. We keep them isolated here.
function hasBuiltInAI() {
  // In some Chrome builds, APIs may be exposed on navigator.ai or window.ai or chrome.ai.
  return !!(navigator.ai || window.ai || (window.chrome && window.chrome.ai));
}

// Facade to call specific capabilities if present, else return predictable fallbacks.
const AI = {
  async proofread(text) {
    try {
      // Example shapes. Replace with exact calls available in your Chrome build.
      if (navigator.ai?.proofreader?.proofread) {
        const res = await navigator.ai.proofreader.proofread(text);
        return res.text || res.result || text;
      }
      if (window.ai?.proofreader?.proofread) {
        const res = await window.ai.proofreader.proofread(text);
        return res.text || res.result || text;
      }
    } catch (e) {
      console.warn("Proofreader failed", e);
    }
    // Fallback: simple cleanup
    return text.replace(/\s+/g, " ").trim();
  },

  async rewrite(text, requestedTone) {
    const instruction = `Rewrite this journal entry in a ${requestedTone} tone. Keep meaning and key details. Avoid judgmental language.`;
    try {
      if (navigator.ai?.rewriter?.rewrite) {
        const res = await navigator.ai.rewriter.rewrite(text, { instruction });
        return res.text || res.result || text;
      }
      if (window.ai?.rewriter?.rewrite) {
        const res = await window.ai.rewriter.rewrite(text, { instruction });
        return res.text || res.result || text;
      }
      // Some builds route rewrite via a generic prompt API
      if (navigator.ai?.prompt?.generate) {
        const res = await navigator.ai.prompt.generate({
          prompt: `${instruction}\n\nOriginal:\n${text}`,
        });
        return res.text || res.result || text;
      }
    } catch (e) {
      console.warn("Rewriter failed", e);
    }
    // Fallback: prefix with a kind framing
    return `A kinder take: ${text}`;
  },

  async followUpQuestion(text) {
    const prompt = `Read the following journal entry, identify the main emotion and challenge, then ask ONE compassionate, specific follow-up question that helps the writer reflect and grow. Do not answer the question.\nEntry:\n${text}`;
    try {
      if (navigator.ai?.prompt?.generate) {
        const res = await navigator.ai.prompt.generate({ prompt });
        return res.text || res.result || "What is one small step you can take tomorrow?";
      }
      if (window.ai?.prompt?.generate) {
        const res = await window.ai.prompt.generate({ prompt });
        return res.text || res.result || "What is one small step you can take tomorrow?";
      }
    } catch (e) {
      console.warn("Prompt failed", e);
    }
    return "What is one small step you can take tomorrow?";
  },

  async translate(text, langCode) {
    if (!langCode) return "";
    try {
      if (navigator.ai?.translator?.translate) {
        const res = await navigator.ai.translator.translate(text, { to: langCode });
        return res.text || res.result || "";
      }
      if (window.ai?.translator?.translate) {
        const res = await window.ai.translator.translate(text, { to: langCode });
        return res.text || res.result || "";
      }
    } catch (e) {
      console.warn("Translator failed", e);
    }
    return ""; // No translation fallback to avoid bogus output
  },

  async summarizeWeek(entries) {
    const joined = entries.join("\n---\n");
    const prompt = `Summarize these short daily reflections into three parts: Key Emotions, Highlights, Lessons. Keep it under 120 words.\n${joined}`;
    try {
      if (navigator.ai?.summarizer?.summarize) {
        const res = await navigator.ai.summarizer.summarize(joined, { style: "bullets" });
        return res.text || res.result || "";
      }
      if (navigator.ai?.prompt?.generate) {
        const res = await navigator.ai.prompt.generate({ prompt });
        return res.text || res.result || "";
      }
    } catch (e) {
      console.warn("Summarizer failed", e);
    }
    return "";
  }
};

// Local storage for simple weekly summary demo
function saveToday(text) {
  const key = "srja:entries";
  const list = JSON.parse(localStorage.getItem(key) || "[]");
  const today = new Date().toISOString().slice(0, 10);
  list.push(`${today}: ${text}`);
  // Keep last 7 entries
  const trimmed = list.slice(-7);
  localStorage.setItem(key, JSON.stringify(trimmed));
  return trimmed;
}

async function processEntry() {
  const raw = entry.value.trim();
  if (!raw) {
    status.textContent = "Please write something first.";
    return;
  }
  status.textContent = hasBuiltInAI()
    ? "Running on-device AI..."
    : "AI not detected. Running safe fallbacks.";

  rewritten.textContent = "";
  promptOut.textContent = "";
  translated.textContent = "";

  const cleaned = await AI.proofread(raw);
  const kind = await AI.rewrite(cleaned, tone.value);
  const q = await AI.followUpQuestion(kind);
  const t = await AI.translate(kind, targetLang.value);

  rewritten.textContent = kind;
  promptOut.textContent = q;
  translated.textContent = t || "(no translation)";
  saveToday(kind);

  status.textContent = "Done.";
}

async function summarizeWeek() {
  const key = "srja:entries";
  const list = JSON.parse(localStorage.getItem(key) || "[]");
  if (list.length === 0) {
    status.textContent = "No saved entries yet.";
    return;
  }
  status.textContent = "Summarizing recent entries...";
  const summary = await AI.summarizeWeek(list);
  rewritten.textContent = summary || "Summary unavailable.";
  promptOut.textContent = "";
  translated.textContent = "";
  status.textContent = "Done.";
}

btnProcess.addEventListener("click", processEntry);
btnSummarize.addEventListener("click", summarizeWeek);
btnClear.addEventListener("click", () => {
  entry.value = "";
  rewritten.textContent = "";
  promptOut.textContent = "";
  translated.textContent = "";
  status.textContent = "";
});

window.addEventListener("load", () => {
  if (!hasBuiltInAI()) {
    status.textContent = "Tip. Enable Chrome built-in AI flags for full functionality.";
  }
});
