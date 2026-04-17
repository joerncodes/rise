const API_BASE = "https://readwise.io/api/v2";
const TOKEN_KEY = "readwise_token";

interface Tag {
  id: number;
  name: string;
}

interface Highlight {
  id: number;
  text: string;
  title: string | null;
  author: string | null;
  url: string | null;
  source_url: string | null;
  category: string;
  note: string | null;
  image_url: string | null;
  tags: Tag[];
}

interface ReviewResponse {
  highlights: Highlight[];
  review_url: string;
}

// ── DOM refs ──────────────────────────────────────────────────────────────────

const tokenScreen = document.getElementById("token-screen")!;
const tokenInput = document.getElementById("token-input") as HTMLInputElement;
const tokenSubmit = document.getElementById("token-submit")!;

const reviewScreen = document.getElementById("review-screen")!;
const highlightText = document.getElementById("highlight-text")!;
const highlightTitle = document.getElementById("highlight-title")!;
const highlightAuthor = document.getElementById("highlight-author")!;
const highlightNote = document.getElementById("highlight-note")!;
const btnKeep = document.getElementById("btn-keep")!;
const btnDismiss = document.getElementById("btn-dismiss")!;
const btnPrev = document.getElementById("btn-prev")!;
const btnNext = document.getElementById("btn-next")!;
const progressEl = document.getElementById("progress")!;

const doneScreen = document.getElementById("done-screen")!;
const errorEl = document.getElementById("error")!;

// ── State ─────────────────────────────────────────────────────────────────────

let highlights: Highlight[] = [];
let currentIndex = 0;
let token = "";
const reviewed = new Set<number>();

// ── API ───────────────────────────────────────────────────────────────────────

async function fetchReview(): Promise<ReviewResponse> {
  const res = await fetch(`${API_BASE}/review/`, {
    headers: { Authorization: `Token ${token}` },
  });
  if (!res.ok) throw new Error(`Readwise returned ${res.status}`);
  return res.json() as Promise<ReviewResponse>;
}

async function tagHighlight(id: number, tagName: string): Promise<void> {
  // Readwise tag endpoint: POST /highlights/{id}/tags/
  await fetch(`${API_BASE}/highlights/${id}/tags/`, {
    method: "POST",
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name: tagName }),
  });
}

// ── UI helpers ────────────────────────────────────────────────────────────────

function show(el: HTMLElement) {
  el.hidden = false;
}

function hide(el: HTMLElement) {
  el.hidden = true;
}

function showError(msg: string) {
  errorEl.textContent = msg;
  show(errorEl);
}

function clearError() {
  errorEl.textContent = "";
  hide(errorEl);
}

function setButtonsDisabled(disabled: boolean) {
  (btnKeep as HTMLButtonElement).disabled = disabled;
  (btnDismiss as HTMLButtonElement).disabled = disabled;
  (btnPrev as HTMLButtonElement).disabled = disabled || currentIndex === 0;
  (btnNext as HTMLButtonElement).disabled = disabled || currentIndex >= highlights.length - 1;
}

// ── Screens ───────────────────────────────────────────────────────────────────

function showTokenScreen() {
  hide(reviewScreen);
  hide(doneScreen);
  show(tokenScreen);
  tokenInput.focus();
}

function showDoneScreen() {
  hide(reviewScreen);
  hide(tokenScreen);
  show(doneScreen);
}

function renderHighlight() {
  if (currentIndex >= highlights.length) {
    showDoneScreen();
    return;
  }

  const h = highlights[currentIndex];

  highlightText.textContent = h.text;

  highlightTitle.textContent = h.title ?? "";
  highlightAuthor.textContent = h.author ?? "";

  if (h.note) {
    highlightNote.textContent = `Note: ${h.note}`;
    show(highlightNote);
  } else {
    hide(highlightNote);
  }

  progressEl.innerHTML = highlights
    .map((_, i) => {
      const cls = i === currentIndex ? "dot dot-current" : reviewed.has(i) ? "dot dot-reviewed" : "dot";
      return `<span class="${cls}"></span>`;
    })
    .join("");

  clearError();
  setButtonsDisabled(false);
  hide(tokenScreen);
  hide(doneScreen);
  show(reviewScreen);
}

// ── Actions ───────────────────────────────────────────────────────────────────

async function handleKeep() {
  setButtonsDisabled(true);
  const h = highlights[currentIndex];
  try {
    await tagHighlight(h.id, "keep");
  } catch {
    // tagging failed — silently continue so the user isn't blocked
  }
  reviewed.add(currentIndex);
  currentIndex++;
  renderHighlight();
}

function handleDismiss() {
  setButtonsDisabled(true);
  reviewed.add(currentIndex);
  currentIndex++;
  renderHighlight();
}

async function handleTokenSubmit() {
  const value = tokenInput.value.trim();
  if (!value) return;

  clearError();
  (tokenSubmit as HTMLButtonElement).disabled = true;
  (tokenSubmit as HTMLButtonElement).textContent = "Checking…";

  try {
    token = value;
    const data = await fetchReview();
    highlights = data.highlights;
    currentIndex = 0;
    reviewed.clear();
    localStorage.setItem(TOKEN_KEY, token);
    renderHighlight();
  } catch (err) {
    token = "";
    showError(err instanceof Error ? err.message : "Could not reach Readwise.");
  } finally {
    (tokenSubmit as HTMLButtonElement).disabled = false;
    (tokenSubmit as HTMLButtonElement).textContent = "Continue";
  }
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

async function init() {
  tokenSubmit.addEventListener("click", handleTokenSubmit);
  tokenInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleTokenSubmit();
  });
  btnKeep.addEventListener("click", handleKeep);
  btnDismiss.addEventListener("click", handleDismiss);
  btnPrev.addEventListener("click", () => { currentIndex--; renderHighlight(); });
  btnNext.addEventListener("click", () => { currentIndex++; renderHighlight(); });

  const saved = localStorage.getItem(TOKEN_KEY);
  if (saved) {
    token = saved;
    try {
      const data = await fetchReview();
      highlights = data.highlights;
      currentIndex = 0;
      renderHighlight();
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      showTokenScreen();
    }
  } else {
    showTokenScreen();
  }
}

document.addEventListener("DOMContentLoaded", init);
