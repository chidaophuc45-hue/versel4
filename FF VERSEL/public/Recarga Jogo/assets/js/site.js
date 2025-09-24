(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const backdrop = $("#modal-backdrop");
  const modals = { terms: $("#modal-terms"), privacy: $("#modal-privacy") };

  function openModal(key) {
    const m = modals[key]; if (!m) return;
    backdrop?.classList.remove("hidden"); m.classList.remove("hidden");
    m.querySelector("[data-close-modal]")?.focus(); document.body.style.overflow = "hidden";
  }
  function closeModal(key) {
    const m = modals[key]; if (!m) return;
    m.classList.add("hidden");
    const anyOpen = Object.values(modals).some(x => !x.classList.contains("hidden"));
    if (!anyOpen) { backdrop?.classList.add("hidden"); document.body.style.overflow = ""; }
  }
  $$("[data-open-modal]").forEach(b => b.addEventListener("click", () => openModal(b.getAttribute("data-open-modal"))));
  $$("[data-close-modal]").forEach(b => b.addEventListener("click", () => closeModal(b.getAttribute("data-close-modal"))));
  backdrop?.addEventListener("click", () => Object.keys(modals).forEach(closeModal));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") Object.keys(modals).forEach(closeModal); });

  const CONSENT_KEY = "site_consent_v1";
  const banner = $("#consent-banner");
  $("#consent-accept")?.addEventListener("click", () => {
    try { localStorage.setItem(CONSENT_KEY, "granted"); } catch { }
    banner?.classList.add("hidden");
    if (typeof gtag === "function") {
      gtag('consent', 'update', {
        ad_storage: 'granted',
        analytics_storage: 'granted',
        functionality_storage: 'granted',
        security_storage: 'granted'
      });
    }
  });
  $("#consent-reject")?.addEventListener("click", () => {
    try { localStorage.setItem(CONSENT_KEY, "denied"); } catch { }
    banner?.classList.add("hidden");
    if (typeof gtag === "function") {
      gtag('consent', 'update', {
        ad_storage: 'denied',
        analytics_storage: 'denied',
        functionality_storage: 'denied',
        security_storage: 'granted'
      });
    }
  });
  (function () {
    let s = null; try { s = localStorage.getItem(CONSENT_KEY); } catch { }
    if (!s) banner?.classList.remove("hidden");
  })();

  const TRACK = ["gclid", "wbraid", "gbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  const savedParams = (function () {
    const u = new URL(window.location.href); const o = {};
    TRACK.forEach(k => { const v = u.searchParams.get(k); if (v) o[k] = v; });
    try { if (Object.keys(o).length) localStorage.setItem("campaign_params", JSON.stringify(o)); } catch { }
    try {
      const raw = localStorage.getItem("campaign_params");
      if (raw) return { ...JSON.parse(raw), ...o };
    } catch { }
    return o;
  })();
  $$("a[data-keep-params='true']").forEach(a => {
    const href = a.getAttribute("href"); if (!href) return;
    try {
      const u = new URL(href, location.origin);
      Object.entries(savedParams).forEach(([k, v]) => { if (v) u.searchParams.set(k, v); });
      a.setAttribute("href", u.toString());
    } catch { }
  });

  const step1 = $("#step-1");
  const step2 = $("#step-2");

  const dot1 = $("#step-dot-1");
  const dot2 = "#step-dot-2" ? $("#step-dot-2") : null;
  const badge1 = $("#badge-step-1");
  const badge2 = $("#badge-step-2");

  const btnResgatar = $("#btn-resgatar");
  const btnVoltar = $("#btn-voltar");

  function animateIn(el) {
    if (!el) return;
    el.classList.remove("hidden");
    el.classList.add("fade-in-enter");
    requestAnimationFrame(() => {
      el.classList.add("fade-in-enter-active");
      el.classList.remove("fade-in-enter");
      setTimeout(() => el.classList.remove("fade-in-enter-active"), 250);
    });
  }

  function paintIndicators(active) {
    if (dot1 && dot2) {
      const dotActive = "h-9 w-9 grid place-items-center rounded-full border-2 border-red-600 bg-red-600 text-white font-semibold shadow";
      const dotIdle = "h-9 w-9 grid place-items-center rounded-full border-2 border-zinc-700 bg-zinc-800 text-zinc-300 font-semibold shadow";
      if (active === 1) { dot1.className = dotActive; dot2.className = dotIdle; }
      else { dot1.className = dotIdle; dot2.className = dotActive; }
    }
    if (badge1 && badge2) {
      const bActive = "inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-600/15 text-red-300 border border-red-600/30";
      const bIdle = "inline-flex items-center gap-1 px-2 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700";
      if (active === 1) { badge1.className = bActive; badge2.className = bIdle; }
      else { badge1.className = bIdle; badge2.className = bActive; }
    }
  }

  function applyStep(n) {
    if (n === 2) {
      step1?.classList.add("hidden");
      step2?.classList.remove("hidden");
      animateIn(step2);
      paintIndicators(2);
      $("#game_id")?.focus();
      if (typeof gtag === "function") gtag('event', 'step_view', { step: 2 });
    } else {
      step2?.classList.add("hidden");
      step1?.classList.remove("hidden", "fade-in-enter", "fade-in-enter-active");
      animateIn(step1);
      paintIndicators(1);
      if (typeof gtag === "function") gtag('event', 'step_view', { step: 1 });
    }
  }

  function detectInitialStep() {
    if (step2 && !step2.classList.contains("hidden")) return 2;
    const u = new URL(window.location.href);
    if (u.searchParams.get("step") === "2") return 2;
    const h = (u.hash || "").toLowerCase();
    if (["#step-2", "#id", "#jogo", "#resgate"].includes(h)) return 2;
    const active = document.activeElement;
    if (active && step2 && step2.contains(active)) return 2;
    return 1;
  }

  applyStep(detectInitialStep());
  btnResgatar?.addEventListener("click", () => applyStep(2));
  btnVoltar?.addEventListener("click", () => applyStep(1));

  const formResgate = $("#form-resgate");
  const gameIdInput = $("#game_id");

  if (gameIdInput) {
    try { gameIdInput.type = "tel"; } catch { }
    gameIdInput.setAttribute("inputmode", "numeric");
    gameIdInput.setAttribute("pattern", "[0-9]*");

    const ctrl = new Set(["Backspace", "Delete", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "Tab", "Escape", "Enter"]);
    gameIdInput.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey) return; 
      if (ctrl.has(e.key)) return;        
      if (/^[0-9]$/.test(e.key)) return;    
      e.preventDefault();                 
    });

    const onlyDigits = () => {
      const a = gameIdInput.value.replace(/\D+/g, "");
      if (gameIdInput.value !== a) {
        gameIdInput.value = a;
        const pos = a.length; gameIdInput.setSelectionRange(pos, pos);
      }
    };
    gameIdInput.addEventListener("input", onlyDigits);

    gameIdInput.addEventListener("paste", (e) => {
      e.preventDefault();
      const t = (e.clipboardData || window.clipboardData)?.getData("text") || "";
      const d = t.replace(/\D+/g, "");
      if (document.execCommand) { document.execCommand("insertText", false, d); }
      else {
        const s = gameIdInput.selectionStart || 0, t2 = gameIdInput.selectionEnd || 0, v = gameIdInput.value;
        gameIdInput.value = v.slice(0, s) + d + v.slice(t2);
      }
      onlyDigits();
    });

    gameIdInput.addEventListener("focus", () => gameIdInput.select());
  }

  function validGameId(v) { return /^\d{3,32}$/.test(v); }

  formResgate?.addEventListener("submit", (e) => {
    e.preventDefault();
    const gid = (gameIdInput?.value || "").trim();

    if (!validGameId(gid)) {
      gameIdInput?.focus();
      gameIdInput?.setAttribute("aria-invalid", "true");
      gameIdInput?.classList.add("ring-2", "ring-red-500");
      setTimeout(() => gameIdInput?.classList.remove("ring-2", "ring-red-500"), 700);
      return;
    }

    if (typeof gtag === "function") {
      gtag('event', 'promotion_rescue_submit', { game_id_length: gid.length });
    }

    window.location.href = "home.php";
  });
})();
