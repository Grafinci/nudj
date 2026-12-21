/* =========================================================
   توّه، الجزار والشيف: الشخصية الكاملة في أسفل الشاشة
   الشخصية تقف في الركن (يسار في العربية، يمين في الإنجليزية)، وأسئلة المستشار
   في فقاعة كلام بجانبها. واحدة فقط على المسرح: الجزار ثم يسلّم للشيف.
   الحالات: peek (واقف ينتظر) · open (يكلّمك) · mini (يطل من الركن) · off (العميل قفله بـ ×: يبقى زر صغير بوجهه يرجّعه)
   ========================================================= */
window.NUDJ_CMP = (function () {
  "use strict";
  const D = window.NUDJ, U = window.NUDJ_UI;
  const L = D.L || (ar => ar), R = D.R || "";
  const KEY = "nudj_cmp";
  const file = (document.body && document.body.dataset.file) || "";
  const OFF = { "admin.html": 1, "advisor.html": 1, "cart.html": 1, "checkout.html": 1, "login.html": 1, "order.html": 1 };
  let hi = "", el = null, view = null, state = "peek", who = "butcher", idleT = null;

  /* صفحة قطعة لحم: الجزار بدأ الشغل، فيلبس لبس التقطيع الكامل (كمامة وقفازات وغطاء شعر) */
  const prod = D.byId(document.body && document.body.dataset.product), WORK = !!(prod && prod.sold !== "piece");
  const img = (p, talk) => U.site(p + (WORK && p === "butcher" ? "-work-pose" : "-pose" + (talk ? "-talk" : "")));
  const ch = p => `<figure class="cmp__ch cmp__ch--${p}${p === who ? " is-on" : ""}" data-ch="${p}" aria-hidden="true"><img src="${img(p)}" alt="" decoding="async">${WORK && p === "butcher" ? "" : `<img class="o" src="${img(p, 1)}" alt="" decoding="async">`}</figure>`;
  /* النصوص والتوقيت من لوحة التحكم ← «الملحمة والشخصيات» (D.COMPANION) */
  const CF = D.COMPANION || {};
  const HINT = {
    butcher: [(CF.butcher || {}).t || "", (CF.butcher || {}).s || ""],
    chef: [(CF.chef || {}).t || "", (CF.chef || {}).s || ""]
  };

  const OFFKEY = "nudj_cmp_off";
  const isOff = () => { try { return localStorage.getItem(OFFKEY) === "1"; } catch (e) { return false; } };
  const markOff = v => { try { v ? localStorage.setItem(OFFKEY, "1") : localStorage.removeItem(OFFKEY); } catch (e) { } };
  function ok() { return !!el; }
  /* صفحة المستشار تفتحه إجبارياً: لا نحفظ هالحالة عشان ما يطلع مفتوح فوق الصفحات الثانية */
  function save() { if (document.body.classList.contains("page-advisor")) return; try { sessionStorage.setItem(KEY, state); } catch (e) { } }
  function set(s) {
    state = s; el.dataset.state = s; save();
    document.documentElement.classList.toggle("cmp-open", s === "open");
    if (s === "open") mountAdvisor();
    hint();
  }
  function hint() {
    const h = el.querySelector(".cmp__hint"); if (!h) return;
    const t = hi && who === "butcher" ? [hi, ""] : HINT[who];
    h.innerHTML = `<b>${U.esc(t[0])}</b>${t[1] ? `<small>${U.esc(t[1])}</small>` : ""}`; h.hidden = !t[0] && !t[1];
  }
  function mountAdvisor() {
    if (view || !window.NUDJ_ADVISOR) return;
    const host = el.querySelector(".cmp__panel");
    view = window.NUDJ_ADVISOR.mount(host, { cls: "adv--cmp", close: true, scroll: true, onClose: () => set(isOff() ? "off" : "peek") });
  }
  /* تبديل الشخصية: الحالية تنزل، والثانية تطلع */
  function speaker(p) {
    if (!el || p === who) return;
    who = p; el.dataset.who = p;
    el.querySelectorAll("[data-ch]").forEach(f => f.classList.toggle("is-on", f.dataset.ch === p));
    hint();
  }
  function talk(p, dur) {
    if (!el) return;
    speaker(p);
    const f = el.querySelector(`[data-ch="${p}"]`); if (!f) return;
    f.classList.add("is-talking");
    clearTimeout(f._t); f._t = setTimeout(() => f.classList.remove("is-talking"), dur || 1000);
  }
  /* لو العميل وقف عن التفاعل: تلويحة صغيرة مرة واحدة */
  function idle() {
    clearTimeout(idleT);
    if (CF.nudge === false) return;
    idleT = setTimeout(() => { if (state === "peek") el.classList.add("is-nudge"); setTimeout(() => el && el.classList.remove("is-nudge"), 1800); }, (+CF.nudgeAfter > 0 ? +CF.nudgeAfter : 20) * 1000);
  }

  function init() {
    const page = (location.pathname.split("/").pop() || "index.html");
    if (el || CF.on === false || OFF[file] || OFF[page] || /cart|checkout/.test(document.body.className) || document.querySelector("[data-no-fab]")) return;
    el = document.createElement("div");
    el.className = "cmp"; el.dataset.who = who;
    el.innerHTML = `<div class="cmp__panel" role="dialog" aria-label="${L("مستشار توّه: الجزار والشيف", "Tawwah advisor: the butcher and the chef")}"></div>
  <button type="button" class="cmp__hint" data-cmp-open></button>
  <button type="button" class="cmp__cast" data-cmp-open aria-label="${L("اسأل الجزار والشيف", "Ask the butcher and the chef")}"><span class="cmp__disc" aria-hidden="true"></span><span class="cmp__mask">${ch("butcher")}${ch("chef")}</span></button>
  <button type="button" class="cmp__min" data-cmp-min aria-label="${L("إخفاء الجزار", "Hide the butcher")}">${U.icon("x", "", 2.4)}</button>
  <button type="button" class="cmp__back" data-cmp-back aria-label="${L("رجّع الجزار", "Bring the butcher back")}"><img src="${U.site("butcher")}" alt=""><span>${L("المستشار", "Advisor")}</span></button>`;
    document.body.appendChild(el);
    let s0 = "peek"; try { s0 = sessionStorage.getItem(KEY) || "peek"; } catch (e) { }
    if (document.body.classList.contains("page-advisor")) s0 = "open";
    if (s0 === "open" && !document.body.classList.contains("page-advisor") && window.innerWidth < 760 && !CF.openOnMobile) s0 = "peek";
    /* المتجر على الجوال: للي عارف وش يبغى، فالجزار يطل براسه بس وما يغطي المنتجات */
    if (s0 === "peek" && (document.body.classList.contains("page-product") || document.body.classList.contains("page-shop") && window.innerWidth < 760)) s0 = "mini";
    /* جاي من الثلاجة: الجزار يستلم القطعة بجملة، وبعدها يوقف على جنب */
    try { if (WORK && sessionStorage.getItem("nudj_from_scene") === prod.id && !isOff() && s0 !== "open") {
      const ls = ((D.SCENE || {}).lines || {}).butcherHi || []; hi = (ls[Math.floor(Math.random() * ls.length)] || "").replace("{name}", prod.name);
      if (hi) { s0 = "peek"; setTimeout(() => { hi = ""; if (state === "peek") set("mini"); }, 7000); }
    } } catch (e) { }
    if (isOff()) s0 = "off";
    el.dataset.state = "enter";
    setTimeout(() => set(s0), 450);
    el.addEventListener("click", e => {
      if (e.target.closest("[data-cmp-min]")) { markOff(true); set("off"); if (window.NUDJ_APP) window.NUDJ_APP.toast(L("تمام، أخفيته. اضغط صورته الصغيرة تحت ويرجع لك.", "Hidden. Tap his small photo below to bring him back."), { icon: "check" }); return; }
      if (e.target.closest("[data-cmp-back]")) { markOff(false); set("open"); return; }
      if (e.target.closest("[data-cmp-open]")) { set(state === "open" ? (isOff() ? "off" : "peek") : "open"); }
    });
    drag(el.querySelector(".cmp__cast"));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && state === "open") set(isOff() ? "off" : "peek"); });
    document.addEventListener("nudj:speaker", e => speaker(e.detail));
    document.addEventListener("nudj:talk", e => talk(e.detail.p, e.detail.dur));
    ["click", "keydown", "scroll"].forEach(t => document.addEventListener(t, idle, { passive: true }));
    idle();
    /* وقت التصفّح يدخل للجنب عشان ما يغطي الكلام، ويرجع لما توقف */
    let tuck = 0;
    window.addEventListener("scroll", () => { if (state !== "peek") return; el.classList.add("is-tuck"); clearTimeout(tuck); tuck = setTimeout(() => el.classList.remove("is-tuck"), 700); }, { passive: true });
  }
  /* يتحرّك بالسحب لأي مكان ويلصق في أقرب جنب (مثل زر الآيفون العائم)، والمكان ينحفظ */
  const POS = "nudj_cmp_pos";
  function place(x, y) { el.style.setProperty("--dx", x + "px"); el.style.setProperty("--dy", y + "px"); el.classList.toggle("is-moved", !!(x || y)); }
  function drag(c) {
    let s = null, x = 0, y = 0, moved = false;
    const fit = (nx, ny) => { const r = c.getBoundingClientRect(), bx = r.left - x, by = r.top - y; return [Math.max(4 - bx, Math.min(innerWidth - r.width - 4 - bx, nx)), Math.max(100 - by, Math.min(0, ny)), bx, r.width]; };
    try { const p = JSON.parse(localStorage.getItem(POS)); if (p && p.w === innerWidth) { x = p.x; y = p.y; place(x, y); } } catch (e) { }
    window.addEventListener("resize", () => { if (s) return; x = y = 0; place(0, 0); });
    c.addEventListener("pointerdown", e => { if (state === "open" || (e.button || 0) > 0) return; s = { px: e.clientX, py: e.clientY, x, y, id: e.pointerId }; moved = false; });
    window.addEventListener("pointermove", e => {
      if (!s || e.pointerId !== s.id) return;
      const dx = e.clientX - s.px, dy = e.clientY - s.py;
      if (!moved && Math.hypot(dx, dy) < 7) return;
      if (!moved) { moved = true; if (state === "mini") set("peek"); el.classList.add("is-drag"); }
      const f = fit(s.x + dx, s.y + dy); x = f[0]; y = f[1]; place(x, y);
    });
    const end = e => {
      if (!s || e.pointerId !== s.id) return; s = null; if (!moved) return;
      el.classList.remove("is-drag");
      const f = fit(x, y), mid = f[2] + x + f[3] / 2; x = mid < innerWidth / 2 ? 4 - f[2] : innerWidth - f[3] - 4 - f[2]; place(x, y);
      try { localStorage.setItem(POS, JSON.stringify({ x, y, w: innerWidth })); } catch (z) { }
    };
    window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
    c.addEventListener("click", e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    c.addEventListener("dragstart", e => e.preventDefault());
  }
  function open() { markOff(false); if (!el) init(); if (el) set("open"); }
  return { init, open, ok, set: s => el && set(s) };
})();
