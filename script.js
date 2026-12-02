/* ═══════════════════════════════════════════════════════
   PREDITOR BRASILEIRÃO — script.js (Enhanced Edition)
   ═══════════════════════════════════════════════════════

   ⚙️  CONFIGURAÇÃO:
   Substitua API_BASE_URL pela URL real do seu HF Space.
   ═══════════════════════════════════════════════════════ */

// Para testar localmente sem editar o arquivo: abra a página com ?api=http://localhost:8000
const API_BASE_URL =
  new URLSearchParams(window.location.search).get("api") ||
  "https://fmenegottobr-preditor-brasileirao.hf.space";

// ─── Cache (preenchido por GET /opcoes) ──────────────────
let allTeams      = [];
let estadioPadrao = {};

// ─── Refs DOM ─────────────────────────────────────────────
const mandanteEl  = document.getElementById("mandante");
const visitanteEl = document.getElementById("visitante");
const dataEl      = document.getElementById("data");
const horaEl      = document.getElementById("hora");
const estadioEl   = document.getElementById("estadio");
const rodadaEl    = document.getElementById("rodada");
const modelInfoEl     = document.getElementById("modelInfo");
const modelPill       = document.getElementById("modelPill");
const wakeupBanner    = document.getElementById("wakeupBanner");
const wakeupElapsedEl = document.getElementById("wakeupElapsed");
const submitBtn       = document.getElementById("submitBtn");
const resultCard      = document.getElementById("resultCard");
const errorToast      = document.getElementById("errorToast");
const errorMsgEl      = document.getElementById("errorMsg");
const retryBtn        = document.getElementById("retryBtn");
const langToggle      = document.getElementById("langToggle");

// ═══════════════════════════════════════════════════════════
// 0. I18N (PT-BR / EN)
// ═══════════════════════════════════════════════════════════
const LANG_STORAGE_KEY = "preditor_lang";

const I18N = {
  pt: {
    htmlLang: "pt-BR",
    locale: "pt-BR",
    pageTitle: "Preditor Brasileirão ⚽",
    metaDesc: "Estimador de público pagante para partidas do Campeonato Brasileiro Série A, powered por Machine Learning.",
    brandTitle: "Preditor Brasileirão",
    brandSub: "Série A — Estimador por ML",
    langToggleAria: "Switch language to English",
    heroTitle: 'Estime o jogo antes de <span class="highlight">ele acontecer</span>',
    heroSub: "Insira os dados da partida e o modelo prevê o público pagante, considerando a fase dos times no campeonato.",
    wakeupTitle: "Acordando o servidor…",
    wakeupSub: "O backend hiberna quando fica sem uso. Isso costuma levar de 15 a 45 segundos — a página carrega sozinha assim que ele ficar pronto.",
    pillConnecting: "Conectando à API…",
    pillWaking: "Acordando servidor…",
    pillConnected: "Modelo conectado",
    pillModelInfo: (versao, jogos) => `Modelo ${versao} · ${jogos} jogos`,
    pillOffline: "API offline",
    formAria: "Formulário de predição",
    formTitle: "Dados da Partida",
    labelHome: "🏠 Time Mandante",
    labelAway: "✈️ Time Visitante",
    labelDate: "📅 Data do Jogo",
    labelTime: "🕐 Horário",
    labelStadium: "🏟️ Estádio",
    labelRound: "🔢 Rodada (opcional)",
    roundPlaceholder: "Automática",
    submitBtn: "🔮 Calcular Estimativa",
    loadingTeams: "Carregando times…",
    chooseHome: "Escolha o mandante…",
    selectHomeFirst: "Selecione o mandante primeiro",
    chooseAway: "Escolha o visitante…",
    loadingStadiums: "Carregando estádios…",
    stadiumNotInformed: "Não informado",
    resultAria: "Resultado da predição",
    resultTitle: "Estimativa do Jogo",
    metricAttendanceLabel: "Público Estimado",
    metricAttendanceUnit: "pagantes",
    metricRangeLabel: "Faixa Típica",
    metricRangeUnit: "metade dos jogos cai nessa faixa",
    atTime: "às",
    roundLabel: "Rodada",
    retryBtn: "Tentar novamente",
    perfAria: "Performance do modelo",
    perfTitle: "Performance do Modelo",
    perfBadge: "Jogos não vistos",
    perfDesc: "Medido em jogos que o modelo não tinha visto no treino.",
    perfExplainer: 'Modelo v2: média de dois modelos <strong>CatBoost</strong> que usam a situação dos times na tabela, a forma recente, o estádio e o histórico de público. O <strong>erro médio</strong> é quantos pagantes a previsão erra, em média, por jogo; o <strong>erro típico</strong> é o erro percentual de um jogo comum; o <strong>R²</strong> indica quanto da variação de público o modelo explica (mais perto de 1 é melhor).',
    perfModelLabel: (jogos) => `👥 Público Pagante · ${jogos} jogos testados`,
    perfMeanErrLabel: "Erro médio",
    perfMeanErrUnit: "pagantes por jogo",
    perfTypicalErrLabel: "Erro típico",
    perfTypicalErrUnit: "metade dos jogos erra menos que isso",
    footerLine1: "Preditor Brasileirão · Modelo treinado com dados históricos do Brasileirão Série A",
    footerLine2: 'Desenvolvido com ❤️ · <a href="https://huggingface.co" target="_blank" rel="noopener">API no Hugging Face Spaces</a>',
    errOffline: "Não foi possível conectar à API após várias tentativas. O Space no Hugging Face pode estar fora do ar.",
    errMissingFields: "Preencha mandante, visitante e data antes de calcular.",
    errSameTeam: "O time mandante e visitante não podem ser iguais.",
    errInvalidRound: "A rodada deve ser um número de 1 a 38 (ou deixe em branco).",
    errApiStatus: (status) => `Erro ${status} da API.`,
    errCalc: (msg) => `Erro ao calcular: ${msg}`,
  },
  en: {
    htmlLang: "en",
    locale: "en-US",
    pageTitle: "Brasileirão Predictor ⚽",
    metaDesc: "Paid attendance predictor for Brasileirão Série A football matches, powered by Machine Learning.",
    brandTitle: "Brasileirão Predictor",
    brandSub: "Série A — ML Estimator",
    langToggleAria: "Mudar idioma para Português",
    heroTitle: 'Predict the match before <span class="highlight">kick-off</span>',
    heroSub: "Enter the match details and the model predicts paid attendance, taking into account both teams' current form in the league.",
    wakeupTitle: "Waking up server…",
    wakeupSub: "The backend sleeps when idle. This usually takes 15 to 45 seconds — the page will load automatically as soon as it's ready.",
    pillConnecting: "Connecting to API…",
    pillWaking: "Waking up server…",
    pillConnected: "Model connected",
    pillModelInfo: (versao, jogos) => `Model ${versao} · ${jogos} matches`,
    pillOffline: "API offline",
    formAria: "Prediction form",
    formTitle: "Match Details",
    labelHome: "🏠 Home Team",
    labelAway: "✈️ Away Team",
    labelDate: "📅 Match Date",
    labelTime: "🕐 Kick-off Time",
    labelStadium: "🏟️ Stadium",
    labelRound: "🔢 Matchday (optional)",
    roundPlaceholder: "Auto",
    submitBtn: "🔮 Predict Attendance",
    loadingTeams: "Loading teams…",
    chooseHome: "Choose home team…",
    selectHomeFirst: "Select home team first",
    chooseAway: "Choose away team…",
    loadingStadiums: "Loading stadiums…",
    stadiumNotInformed: "Not specified",
    resultAria: "Prediction result",
    resultTitle: "Match Estimate",
    metricAttendanceLabel: "Predicted Attendance",
    metricAttendanceUnit: "paid spectators",
    metricRangeLabel: "Typical Range",
    metricRangeUnit: "half of matches fall within this range",
    atTime: "at",
    roundLabel: "Matchday",
    retryBtn: "Try again",
    perfAria: "Model performance",
    perfTitle: "Model Performance",
    perfBadge: "Unseen matches",
    perfDesc: "Measured on matches the model had never seen during training.",
    perfExplainer: 'Model v2: average of two <strong>CatBoost</strong> models using league table standings, recent form, stadium, and attendance history. <strong>Mean error</strong> is how many spectators the prediction misses by on average per match; <strong>typical error</strong> is the percentage error of a typical match; <strong>R²</strong> indicates how much attendance variance the model explains (closer to 1 is better).',
    perfModelLabel: (jogos) => `👥 Paid Attendance · ${jogos} matches tested`,
    perfMeanErrLabel: "Mean error",
    perfMeanErrUnit: "spectators per match",
    perfTypicalErrLabel: "Typical error",
    perfTypicalErrUnit: "half of matches have less error than this",
    footerLine1: "Brasileirão Predictor · Model trained on historical Brasileirão Série A data",
    footerLine2: 'Built with ❤️ · <a href="https://huggingface.co" target="_blank" rel="noopener">API on Hugging Face Spaces</a>',
    errOffline: "Could not connect to the API after multiple attempts. The Hugging Face Space may be unavailable.",
    errMissingFields: "Please fill in home team, away team, and date before predicting.",
    errSameTeam: "Home and away teams cannot be the same.",
    errInvalidRound: "Matchday must be a number from 1 to 38 (or leave blank).",
    errApiStatus: (status) => `API error ${status}.`,
    errCalc: (msg) => `Prediction error: ${msg}`,
  },
};

function detectInitialLang() {
  const param = new URLSearchParams(window.location.search).get("lang");
  if (param === "en" || param === "pt") return param;
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "en" || saved === "pt") return saved;
  } catch (_) {}
  return "pt";
}

let currentLang = detectInitialLang();
let apiStatus = "connecting"; // "connecting" | "waking" | "online" | "offline"
let lastHealth = null;
let lastMetricas = null;
let lastResult = null;
let lastErrorState = null;

function t(key, ...args) {
  const val = I18N[currentLang][key];
  return typeof val === "function" ? val(...args) : val;
}

// ═══════════════════════════════════════════════════════════
// 1. PARTICLE SYSTEM
// ═══════════════════════════════════════════════════════════
const canvas = document.getElementById("particleCanvas");
const ctx    = canvas.getContext("2d");

const COLORS = ["#FDB913", "#009B3A", "#002776", "#ffffff"];

let particles = [];

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}

function randomBetween(a, b) { return a + Math.random() * (b - a); }

function createParticle() {
  return {
    x: randomBetween(0, canvas.width),
    y: randomBetween(0, canvas.height),
    r: randomBetween(0.8, 2.5),
    dx: randomBetween(-0.25, 0.25),
    dy: randomBetween(-0.4, -0.1),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    alpha: randomBetween(0.15, 0.55),
  };
}

function initParticles(count = 90) {
  particles = Array.from({ length: count }, createParticle);
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p) => {
    p.x += p.dx;
    p.y += p.dy;
    // Wrap around
    if (p.y < -4) p.y = canvas.height + 4;
    if (p.x < -4) p.x = canvas.width + 4;
    if (p.x > canvas.width + 4) p.x = -4;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.alpha;
    ctx.fill();
    ctx.globalAlpha = 1;
  });
  requestAnimationFrame(animateParticles);
}

window.addEventListener("resize", () => { resizeCanvas(); initParticles(); });
resizeCanvas();
initParticles();
animateParticles();

// ═══════════════════════════════════════════════════════════
// 2. 3D TILT ON METRIC CARDS
// ═══════════════════════════════════════════════════════════
function initTilt() {
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2);  // -1 to 1
      const dy   = (e.clientY - cy) / (rect.height / 2);  // -1 to 1
      const rotX = (-dy * 12).toFixed(2);
      const rotY = ( dx * 12).toFixed(2);
      card.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.04)`;
      card.style.boxShadow = `${-dx * 12}px ${-dy * 12}px 40px rgba(0,0,0,0.35)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
      card.style.boxShadow = "";
      card.style.transition = "transform 0.4s ease, box-shadow 0.4s ease";
      setTimeout(() => { card.style.transition = ""; }, 400);
    });
  });
}

// ═══════════════════════════════════════════════════════════
// 3. RIPPLE EFFECT ON BUTTON
// ═══════════════════════════════════════════════════════════
function rippleEffect(e) {
  const btn  = e.currentTarget;
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 1.5;
  const x    = e.clientX - rect.left - size / 2;
  const y    = e.clientY - rect.top  - size / 2;

  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;`;
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
}

// ═══════════════════════════════════════════════════════════
// 4. NUMBER COUNTER ANIMATION
// ═══════════════════════════════════════════════════════════
function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }

function animateCounter(el, targetValue, formatter, duration = 1600) {
  const start = performance.now();
  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = easeOutExpo(progress);
    const current  = targetValue * eased;
    el.textContent = formatter(current);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = formatter(targetValue);
  }
  requestAnimationFrame(step);
}

// ═══════════════════════════════════════════════════════════
// 5. CONFETTI BURST
// ═══════════════════════════════════════════════════════════
const confettiContainer = document.getElementById("confettiContainer");
const CONFETTI_COLORS   = ["#FDB913", "#009B3A", "#002776", "#ffffff", "#ff6b6b", "#74c0fc"];

function burstConfetti(count = 60) {
  confettiContainer.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";

    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    const left  = randomBetween(5, 95);
    const dur   = randomBetween(1.8, 3.2);
    const delay = randomBetween(0, 0.8);
    const size  = randomBetween(6, 14);
    const isCircle = Math.random() > 0.5;

    piece.style.cssText = `
      left: ${left}%;
      background: ${color};
      width: ${size}px;
      height: ${size}px;
      border-radius: ${isCircle ? "50%" : "2px"};
      --dur: ${dur}s;
      --delay: ${delay}s;
    `;
    confettiContainer.appendChild(piece);
  }
  // Auto-cleanup
  setTimeout(() => { confettiContainer.innerHTML = ""; }, 4000);
}

// ═══════════════════════════════════════════════════════════
// 6. UTILITIES
// ═══════════════════════════════════════════════════════════
function fmtInt(n) {
  return new Intl.NumberFormat(t("locale")).format(Math.round(n));
}

function fmtDec(n, digits = 1) {
  return new Intl.NumberFormat(t("locale"), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

function formatMatchDate(isoDate) {
  if (currentLang === "en") {
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeZone: "UTC",
    }).format(new Date(`${isoDate}T00:00:00Z`));
  }
  return isoDate.split("-").reverse().join("/");
}

function populateSelect(el, items, placeholder = "Selecione…") {
  el.innerHTML = `<option value="" disabled selected>${placeholder}</option>`;
  items.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = item;
    opt.textContent = item;
    el.appendChild(opt);
  });
}

function showError(msg, { showRetry = false, errorKey = null, errorArgs = [] } = {}) {
  lastErrorState = errorKey ? { errorKey, errorArgs, showRetry } : null;
  errorMsgEl.textContent = msg;
  retryBtn.hidden = !showRetry;
  errorToast.hidden = false;
  resultCard.hidden  = true;
}
function hideError() {
  lastErrorState = null;
  errorToast.hidden = true;
  retryBtn.hidden = true;
}

function setLoading(active) {
  submitBtn.disabled = active;
  submitBtn.classList.toggle("loading", active);
}

function setPillState(state, text) {
  modelPill.classList.remove("model-pill--waking", "model-pill--offline");
  if (state === "waking") modelPill.classList.add("model-pill--waking");
  if (state === "offline") modelPill.classList.add("model-pill--offline");
  modelInfoEl.textContent = text;
}

function refreshPill() {
  if (apiStatus === "connecting") {
    setPillState("waking", t("pillConnecting"));
  } else if (apiStatus === "waking") {
    setPillState("waking", t("pillWaking"));
  } else if (apiStatus === "offline") {
    setPillState("offline", t("pillOffline"));
  } else if (apiStatus === "online") {
    const m = (lastHealth && lastHealth.modelo) || {};
    if (m.jogos_treino != null) {
      setPillState("online", t("pillModelInfo", m.versao || "", fmtInt(m.jogos_treino)));
    } else {
      setPillState("online", t("pillConnected"));
    }
  }
}

function setFormReady(ready) {
  mandanteEl.disabled  = !ready;
  visitanteEl.disabled = !ready;
  estadioEl.disabled   = !ready;
  submitBtn.disabled   = !ready;
}

function updateSelectPlaceholder(el, text) {
  if (el.options.length > 0 && el.options[0].value === "") {
    el.options[0].textContent = text;
  }
}

function applyLanguage(lang) {
  currentLang = lang === "en" ? "en" : "pt";
  try {
    localStorage.setItem(LANG_STORAGE_KEY, currentLang);
  } catch (_) {}

  document.documentElement.lang = t("htmlLang");
  document.title = t("pageTitle");
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", t("metaDesc"));

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (I18N[currentLang][key] != null) el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (I18N[currentLang][key] != null) el.innerHTML = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (I18N[currentLang][key] != null) el.placeholder = t(key);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.dataset.i18nAria;
    if (I18N[currentLang][key] != null) el.setAttribute("aria-label", t(key));
  });

  if (langToggle) {
    langToggle.setAttribute("aria-label", t("langToggleAria"));
    langToggle.querySelectorAll("[data-lang-opt]").forEach((opt) => {
      opt.classList.toggle("is-active", opt.dataset.langOpt === currentLang);
    });
  }

  refreshPill();

  if (allTeams.length) {
    updateSelectPlaceholder(mandanteEl, t("chooseHome"));
    updateSelectPlaceholder(
      visitanteEl,
      mandanteEl.value ? t("chooseAway") : t("selectHomeFirst")
    );
    updateSelectPlaceholder(estadioEl, t("stadiumNotInformed"));
  } else {
    updateSelectPlaceholder(mandanteEl, t("loadingTeams"));
    updateSelectPlaceholder(visitanteEl, t("selectHomeFirst"));
    updateSelectPlaceholder(estadioEl, t("loadingStadiums"));
  }

  if (lastMetricas) {
    renderMetricas(lastMetricas, { animate: false });
  }

  if (lastResult && !resultCard.hidden) {
    renderResult(lastResult.res, lastResult.jogo, { animate: false });
  }

  if (!errorToast.hidden && lastErrorState) {
    errorMsgEl.textContent = t(lastErrorState.errorKey, ...lastErrorState.errorArgs);
  }
}

// ═══════════════════════════════════════════════════════════
// 7. API INIT (com wake-up automático para HF Spaces)
// ═══════════════════════════════════════════════════════════
const WAKE_SHOW_DELAY_MS = 1500;
const ATTEMPT_TIMEOUT_MS = 15000;
const RETRY_DELAY_MS     = 3500;
const MAX_WAKE_MS        = 90000;

let isInitializing = false;

function hojeISO() {
  const d = new Date();
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d - off).toISOString().slice(0, 10);
}

function preencherEstadio() {
  const padrao = estadioPadrao[mandanteEl.value];
  estadioEl.value = padrao || "";
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function init() {
  if (isInitializing) return;
  isInitializing = true;

  dataEl.value = hojeISO();
  hideError();
  setFormReady(false);
  apiStatus = "connecting";
  refreshPill();

  const startedAt = Date.now();
  let bannerShown = false;
  let elapsedInterval = null;

  const updateElapsed = () => {
    const s = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
    wakeupElapsedEl.textContent = `(${s}s)`;
  };

  const showWakeupBanner = () => {
    if (bannerShown) return;
    bannerShown = true;
    wakeupBanner.hidden = false;
    apiStatus = "waking";
    refreshPill();
    updateElapsed();
    elapsedInterval = setInterval(updateElapsed, 1000);
  };

  const clearWakeupUI = () => {
    clearTimeout(showBannerTimer);
    if (elapsedInterval) clearInterval(elapsedInterval);
    wakeupBanner.hidden = true;
    wakeupElapsedEl.textContent = "";
  };

  const showBannerTimer = setTimeout(showWakeupBanner, WAKE_SHOW_DELAY_MS);

  try {
    while (Date.now() - startedAt < MAX_WAKE_MS) {
      try {
        const [health, opcoes] = await Promise.all([
          fetchJsonWithTimeout(`${API_BASE_URL}/`, ATTEMPT_TIMEOUT_MS),
          fetchJsonWithTimeout(`${API_BASE_URL}/opcoes`, ATTEMPT_TIMEOUT_MS),
        ]);

        if (!Array.isArray(opcoes.clubes)) {
          throw new Error("Resposta inválida da API.");
        }

        clearWakeupUI();

        allTeams      = opcoes.clubes;
        estadioPadrao = opcoes.estadio_padrao || {};
        lastHealth    = health;
        apiStatus     = "online";
        refreshPill();

        populateSelect(mandanteEl, allTeams, t("chooseHome"));
        visitanteEl.innerHTML = `<option value="" disabled selected>${t("selectHomeFirst")}</option>`;
        populateSelect(estadioEl, opcoes.estadios, t("stadiumNotInformed"));
        estadioEl.options[0].disabled = false;   // estádio é opcional
        estadioEl.value = "";
        setFormReady(true);

        // Busca métricas de performance (silencioso — não bloqueia o init)
        fetchMetricas();
        return;
      } catch (err) {
        console.warn("[init] Aguardando API acordar:", err.message);
        showWakeupBanner();

        const remaining = MAX_WAKE_MS - (Date.now() - startedAt);
        if (remaining <= 0) break;
        await sleep(Math.min(RETRY_DELAY_MS, remaining));
      }
    }

    clearWakeupUI();
    apiStatus = "offline";
    refreshPill();
    showError(t("errOffline"), { showRetry: true, errorKey: "errOffline" });
  } finally {
    clearWakeupUI();
    isInitializing = false;
  }
}

// ═══════════════════════════════════════════════════════════
// 8. FETCH & RENDER MÉTRICAS
// ═══════════════════════════════════════════════════════════
async function fetchMetricas() {
  try {
    const res = await fetch(`${API_BASE_URL}/metricas`);
    if (!res.ok) return;
    const data = await res.json();
    if (data.testes && Object.keys(data.testes).length) renderMetricas(data);
  } catch (_) {
    // Falha silenciosa — métricas são opcionais
  }
}

function renderMetricas(data, { animate = true } = {}) {
  lastMetricas = data;
  const perfCard = document.getElementById("perfCard");
  const grid     = document.getElementById("perfGrid");
  const testes   = Object.values(data.testes);

  // Um número geral, sem separar por temporada: média dos testes ponderada pelo nº de jogos
  const jogos = testes.reduce((s, t) => s + t.jogos, 0);
  const mae   = testes.reduce((s, t) => s + t.mae * t.jogos, 0) / jogos;
  const r2    = testes.reduce((s, t) => s + t.r2  * t.jogos, 0) / jogos;
  // Erro % típico: o mesmo valor que a API usa para calcular a faixa típica
  const erroPct = data.erro_pct_mediano != null
    ? data.erro_pct_mediano
    : Math.max(...testes.map((t) => t.erro_pct_mediano));

  grid.innerHTML = "";
  const item = document.createElement("div");
  item.className = "perf-item";
  item.style.gridColumn = "1 / -1";
  item.innerHTML = `
    <div class="perf-model-label">${t("perfModelLabel", fmtInt(jogos))}</div>
    <div class="perf-row">
      <div class="perf-stat">
        <span class="perf-stat-label">${t("perfMeanErrLabel")}</span>
        <span class="perf-stat-value">${fmtInt(mae)}</span>
        <span class="perf-stat-unit">${t("perfMeanErrUnit")}</span>
      </div>
      <div class="perf-stat">
        <span class="perf-stat-label">${t("perfTypicalErrLabel")}</span>
        <span class="perf-stat-value">${fmtDec(erroPct, 1)}%</span>
        <span class="perf-stat-unit">${t("perfTypicalErrUnit")}</span>
      </div>
      <div class="perf-stat">
        <span class="perf-stat-label">R²</span>
        <span class="perf-stat-value">${fmtDec(r2, 2)}</span>
        <div class="perf-bar-wrap"><div class="perf-bar perf-bar-green" data-w="${Math.max(0, r2 * 100).toFixed(1)}"></div></div>
      </div>
    </div>`;
  grid.appendChild(item);

  perfCard.hidden = false;

  // Anima barras de R² (com pequeno delay para o CSS transition funcionar)
  if (animate) {
    setTimeout(() => {
      grid.querySelectorAll(".perf-bar").forEach((b) => { b.style.width = `${b.dataset.w}%`; });
    }, 120);
  } else {
    grid.querySelectorAll(".perf-bar").forEach((b) => { b.style.width = `${b.dataset.w}%`; });
  }
}

// ═══════════════════════════════════════════════════════════
// 9. EVENT LISTENERS
// ═══════════════════════════════════════════════════════════
mandanteEl.addEventListener("change", () => {
  const mandante  = mandanteEl.value;
  const anterior  = visitanteEl.value;
  const filtrados = allTeams.filter((t) => t !== mandante);
  populateSelect(visitanteEl, filtrados, t("chooseAway"));
  if (anterior && anterior !== mandante) visitanteEl.value = anterior;
  preencherEstadio();
  resultCard.hidden = true;
  hideError();
});

document.getElementById("predictionForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  hideError();

  const mandante  = mandanteEl.value;
  const visitante = visitanteEl.value;
  const data      = dataEl.value;
  const hora      = horaEl.value || null;
  const estadio   = estadioEl.value || null;
  const rodadaTxt = rodadaEl.value.trim();
  const rodada    = rodadaTxt ? parseInt(rodadaTxt, 10) : null;

  if (!mandante || !visitante || !data) {
    showError(t("errMissingFields"), { errorKey: "errMissingFields" });
    return;
  }
  if (mandante === visitante) {
    showError(t("errSameTeam"), { errorKey: "errSameTeam" });
    return;
  }
  if (rodada !== null && (isNaN(rodada) || rodada < 1 || rodada > 38)) {
    showError(t("errInvalidRound"), { errorKey: "errInvalidRound" });
    return;
  }

  setLoading(true);
  resultCard.hidden = true;

  try {
    const response = await fetch(`${API_BASE_URL}/prever`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mandante, visitante, data, hora, estadio, rodada }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const detail  = Array.isArray(errData.detail)
        ? errData.detail.map((d) => d.msg).join("; ")
        : errData.detail;
      throw new Error(detail || t("errApiStatus", response.status));
    }

    const resultado = await response.json();
    renderResult(resultado, { mandante, visitante, data, hora, estadio, rodada });

  } catch (err) {
    console.error("[prever]", err);
    showError(t("errCalc", err.message), { errorKey: "errCalc", errorArgs: [err.message] });
  } finally {
    setLoading(false);
  }
});

// ═══════════════════════════════════════════════════════════
// 10. RENDER RESULT — with all effects
// ═══════════════════════════════════════════════════════════
function renderResult(res, jogo, { animate = true } = {}) {
  lastResult = { res, jogo };

  // Cabeçalho (só com o que o usuário informou)
  document.getElementById("matchTitle").textContent = `${jogo.mandante} × ${jogo.visitante}`;
  const dataFmt = formatMatchDate(jogo.data);
  const partes = [dataFmt + (jogo.hora ? ` ${t("atTime")} ${jogo.hora}` : "")];
  if (jogo.estadio) partes.push(jogo.estadio);
  if (jogo.rodada != null) partes.push(`${t("roundLabel")} ${jogo.rodada}`);
  document.getElementById("matchMeta").textContent = partes.join(" — ");

  // Métricas
  const publEl  = document.getElementById("metricPublico");
  const faixaEl = document.getElementById("metricFaixa");
  const [faixaMin, faixaMax] = res.faixa_tipica;
  faixaEl.textContent = `${fmtInt(faixaMin)} – ${fmtInt(faixaMax)}`;

  if (!animate) {
    publEl.textContent = fmtInt(res.publico_previsto);
    return;
  }

  publEl.textContent = "0";

  // Mostra card com animação
  resultCard.hidden = false;
  resultCard.scrollIntoView({ behavior: "smooth", block: "nearest" });

  // 🎊 Confetti
  burstConfetti(65);

  // 🔢 Contador animado — público
  animateCounter(publEl, res.publico_previsto, (v) => fmtInt(v), 1600);
  setTimeout(() => {
    publEl.classList.add("glow-green");
    setTimeout(() => publEl.classList.remove("glow-green"), 1900);
  }, 1650);
  setTimeout(() => {
    faixaEl.classList.add("glow-yellow");
    setTimeout(() => faixaEl.classList.remove("glow-yellow"), 1900);
  }, 1850);

  // Ativa tilt nos cards recém-exibidos
  initTilt();
}

// ─── Bootstrap ────────────────────────────────────────────
if (langToggle) {
  langToggle.addEventListener("click", () => {
    applyLanguage(currentLang === "pt" ? "en" : "pt");
  });
}
retryBtn.addEventListener("click", () => { init(); });
applyLanguage(currentLang);
init();
