/* =========================================================
   توّه: جولة في الملحمة (صفحة المتجر)
   الثلاجة: القطع معلّقة على خطّافات وفي ثلاجة العرض، والجزار واقف يعلّق
   على ما تمرّ عليه. أي قطعة تنضغط: الجزار يلبس لبس التقطيع ويوصلك لصفحتها
   (مكان واحد لكل المعلومات والتقطيع والإضافة للسلة). الرجوع يعيدك لنفس الثلاجة.
   ========================================================= */
(function () {
  "use strict";
  const host = document.getElementById("scene");
  const D = window.NUDJ, U = window.NUDJ_UI, S = window.NUDJ_STORE, A = window.NUDJ_APP;
  if (!host || !D || !U || !S) return;
  if (D.SCENE && D.SCENE.on === false) { host.hidden = true; host.innerHTML = ""; return; }
  const L = D.L || (a => a), R = D.R || "", esc = U.esc;
  const EN = D.lang === "en";
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = a => a && a.length ? a[Math.floor(Math.random() * a.length)] : "";
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] != null ? o[k] : "");

  const animals = D.activeAnimals().filter(a => D.cutsOf(a.k).some(p => p.sold !== "piece"));
  if (!animals.length) return;
  /* آخر ماشية اختارها العميل تبقى لما يرجع من صفحة القطعة */
  let last = ""; try { last = sessionStorage.getItem("nudj_scene_a") || ""; } catch (e) { }
  const st = { a: animals.some(a => a.k === last) ? last : animals[0].k, busy: false, idleN: 0 };

  /* ---------------- الكلام: من لوحة التحكم ← «الملحمة والشخصيات» (D.SCENE) ---------------- */
  const SC = D.SCENE || {};
  const LINES = SC.lines || {};
  const secs = (v, d) => (v = +v) > 0 ? v * 1000 : d;

  /* ---------------- المنتجات ---------------- */
  const pool = () => D.live(D.cutsOf(st.a)).filter(p => p.sold === "kg" || p.sold === "carcass");
  const hangs = p => p.sold === "carcass" || p.bone;
  const curT = n => U.cur(n).replace(/<[^>]+>/g, "");
  const price = p => p.sold === "carcass" ? L("من ", "from ") + curT(Math.min.apply(null, p.sizes.map(s => s.p))) : curT(p.price) + " / " + L("كجم", "kg");
  const usesTxt = p => (p.uses || []).map(u => (D.USES[u] || {}).n).filter(Boolean).slice(0, 2).join(L(" و", " and "));
  const vars = p => ({ name: p.name, short: (p.short || "").replace(/[.،]$/, ""), price: price(p), uses: usesTxt(p) || L("أي طبخة", "anything"), use: ((D.USES[(p.uses || [])[0]] || {}).n) || L("طبخة", "a cook") });
  const imgOf = p => p.img || (p.gallery && p.gallery[0]) || "";
  const pic = (p, cls) => { const s = imgOf(p); return s ? `<img class="${cls}" src="${esc(s)}" alt="" loading="lazy" decoding="async">` : `<span class="${cls} is-ph"></span>`; };


  /* ---------------- الهيكل ---------------- */
  const hook = '<svg class="sc-hook" viewBox="0 0 24 60" aria-hidden="true"><path d="M12 2v6M12 8c6 0 7 9 0 9s-6 9 0 13c6 4 6 12 0 13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const cast = (k, on) => `<figure class="sc-ch sc-ch--${k}${on ? " is-on" : ""}" data-ch="${k}" aria-hidden="true"><img src="${U.site(k + "-pose")}" alt="" decoding="async"></figure>`;
  const RTL = document.documentElement.dir === "rtl";
  const arrow = d => `<button type="button" class="sc-arrow sc-arrow--${d > 0 ? "next" : "prev"}" data-slide="${d}" aria-label="${d > 0 ? L("التالي", "Next") : L("السابق", "Previous")}">${U.icon((d > 0) === RTL ? "chevL" : "chevR", "", 2.4)}</button>`;

  host.innerHTML = `
  <div class="sc-head">
    <div><span class="kicker"><b>●</b> ${esc(SC.kicker || "")}</span>
      <h2>${esc(SC.title || "")}</h2></div>
    <div class="sc-head__r">
      <div class="chips-row chips-row--sm sc-animals" role="radiogroup" aria-label="${L("الماشية", "Animal")}">${animals.map((a, i) => `<button type="button" role="radio" aria-checked="${a.k === st.a}" data-sc-a="${a.k}">${esc(a.n)}</button>`).join("")}</div>
      ${SC.browse ? `<a class="seeall" href="${document.getElementById("grid") ? "#grid" : "shop.html#grid"}">${esc(SC.browse)}</a>` : ""}
    </div>
  </div>
  <div class="sc-stage tone-dark" >
    <div class="sc-track">
      <section class="sc-room sc-room--wall" aria-label="${L("ثلاجة العرض", "The display fridge")}">
        <div class="sc-lights" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="sc-wall"><div class="sc-rail" aria-hidden="true"></div><div class="sc-hooks" data-hooks></div></div>
        <div class="sc-case" data-open="false">
          <div class="sc-case__in">${arrow(-1)}<div class="sc-case__row" data-case></div>${arrow(1)}</div>
          <button type="button" class="sc-doors" data-fridge aria-label="${L("افتح الثلاجة", "Open the fridge")}"><i class="sc-glass"><b></b></i></button>
          <div class="sc-case__base"><span aria-hidden="true">${L("ثلاجة العرض", "Display fridge")} · <bdi dir="ltr">2°C</bdi></span><button type="button" class="sc-case__btn" data-fridge data-fridge-lbl>${L("افتح", "Open")}</button></div>
        </div>
      </section>

    </div>
    <div class="sc-host">
      <div class="sc-bub" role="status" aria-live="polite"><p data-say></p><div class="sc-bub__act" data-act></div></div>
      <div class="sc-cast">${cast("butcher", true)}${cast("butcher-work", false)}</div>
    </div>
  </div>`;

  const stage = host.querySelector(".sc-stage");
  const $ = s => host.querySelector(s), $$ = s => Array.from(host.querySelectorAll(s));

  /* ---------------- الثلاجة ---------------- */
  function renderWall() {
    const list = pool(), wall = list.filter(hangs).slice(0, 6);
    /* لو القطع بالعظم قليلة نكمّل الخطّافات من الثلاجة، ونخلّي في الثلاجة 4 على الأقل */
    list.filter(p => !hangs(p)).forEach(p => { if (wall.length < 4 && list.length - wall.length > 4) wall.push(p); });
    const rest = list.filter(p => wall.indexOf(p) < 0);
    $("[data-hooks]").innerHTML = wall.map((p, i) => `<a href="${U.url.product(p.id)}" class="sc-hang" data-id="${p.id}" style="--i:${i};--sw:${(1.2 + Math.random() * 1.6).toFixed(2)}deg;--dl:${(-Math.random() * 3).toFixed(2)}s" aria-label="${esc(p.name + "، " + price(p))}">
      ${hook}<span class="sc-hang__meat">${pic(p, "sc-hang__img")}</span>
      <span class="sc-tag"><b>${esc(p.name)}</b><i class="num">${esc(price(p))}</i></span></a>`).join("");
    const row = $("[data-case]");
    row.innerHTML = rest.map((p, i) => `<a href="${U.url.product(p.id)}" class="sc-tray" data-id="${p.id}" style="--i:${i}" aria-label="${esc(p.name + "، " + price(p))}">
      <span class="sc-tray__in">${pic(p, "sc-tray__img")}<span class="sc-flag"><b>${esc(p.name)}</b><i class="num">${esc(price(p))}</i></span></span></a>`).join("");
    row.scrollLeft = 0;
    fit(); flow();
  }

  /* ---------------- الثلاجة: أبواب تنفتح وتنقفل + سلايدر بالسحب والأسهم ---------------- */
  const caseEl = () => $(".sc-case");
  const isOpen = () => caseEl().dataset.open === "true";
  function fridge(open) {
    const c = caseEl(); if (!c || isOpen() === open) return;
    c.dataset.open = open ? "true" : "false";
    if (open) { c.classList.remove("is-shown"); void c.offsetWidth; c.classList.add("is-shown"); }
    const lbl = $("[data-fridge-lbl]"); if (lbl) lbl.textContent = open ? L("اقفل", "Close") : L("افتح", "Open");
    $(".sc-doors").setAttribute("aria-label", open ? L("اقفل الثلاجة", "Close the fridge") : L("افتح الثلاجة", "Open the fridge"));
    $(".sc-doors").tabIndex = open ? -1 : 0;
    setTimeout(flow, 60);
  }
  /* تغيير المعروض: الأبواب تنقفل، تتبدّل البضاعة، وتنفتح */
  function restock(cb) {
    if (!isOpen() || reduce) { cb(); fridge(true); return; }
    fridge(false); setTimeout(() => { cb(); fridge(true); }, 520);
  }
  /* حركة ديناميكية: القطعة في النص أكبر، واللي على الأطراف تميل وتصغر */
  let flowR = 0;
  function flow() {
    cancelAnimationFrame(flowR);
    flowR = requestAnimationFrame(() => {
      const row = $("[data-case]"); if (!row) return;
      const r = row.getBoundingClientRect(), mid = r.left + r.width / 2, half = Math.max(160, r.width / 2);
      row.querySelectorAll(".sc-tray").forEach(t => {
        const b = t.getBoundingClientRect(), d = Math.max(-1, Math.min(1, (b.left + b.width / 2 - mid) / half));
        t.style.setProperty("--d", d.toFixed(3)); t.style.setProperty("--ad", Math.abs(d).toFixed(3));
      });
      const max = row.scrollWidth - row.clientWidth, x = Math.abs(row.scrollLeft);
      $(".sc-arrow--prev").disabled = x < 4; $(".sc-arrow--next").disabled = x > max - 4;
      caseEl().classList.toggle("is-scroll", max > 4);
    });
  }
  function slide(dir) {
    const row = $("[data-case]"), t = row.querySelector(".sc-tray"); if (!t) return;
    const step = (t.offsetWidth + 14) * 2 * dir * (RTL ? -1 : 1);
    row.scrollBy({ left: step, behavior: reduce ? "auto" : "smooth" });
  }
  (function drag() {
    const row = $("[data-case]"); let x0 = 0, s0 = 0, on = false, moved = 0;
    row.addEventListener("scroll", flow, { passive: true });
    row.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button) return; on = true; moved = 0; x0 = e.clientX; s0 = row.scrollLeft; row.classList.add("is-drag"); });
    window.addEventListener("pointermove", e => { if (!on) return; const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx)); row.scrollLeft = s0 - dx; });
    window.addEventListener("pointerup", () => { if (!on) return; on = false; row.classList.remove("is-drag"); });
    row.addEventListener("click", e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
    row.addEventListener("dragstart", e => e.preventDefault());
  })();

  /* ---------------- الشخصيات والفقاعة ---------------- */
  let typeT = 0, who = "butcher", hovT = 0, lastHov = "";
  function speaker(k) {
    if (k === who) return; who = k;
    $$(".sc-ch").forEach(f => f.classList.toggle("is-on", f.dataset.ch === k));
    stage.dataset.who = k;
  }
  function say(text, act) {
    /* الشخصية ثابتة، النص بس اللي يتغير */
    const p = $("[data-say]"), a = $("[data-act]");
    clearInterval(typeT);
    a.innerHTML = act || "";
    const bub = $(".sc-bub"); bub.classList.remove("pop"); void bub.offsetWidth; bub.classList.add("pop");
    if (reduce || SC.typing === false) { p.textContent = text; return; }
    let i = 0; p.textContent = "";
    typeT = setInterval(() => { i += 2; p.textContent = text.slice(0, i); if (i >= text.length) clearInterval(typeT); }, 28);
  }

  /* ---------------- الخمول: نكتة أو اقتراح ---------------- */
  let idleT = 0, seen = false, came = false;
  function poke() { clearTimeout(idleT); if (!seen || document.hidden || st.busy || SC.idle === false) return; idleT = setTimeout(idle, st.idleN > 6 ? secs(SC.idleLater, 20000) : secs(SC.idleFirst, 9000)); }
  function idle() {
    st.idleN++;

    /* الاقتراح من اللي ظاهر بس: السلايدر ما يتحرك لحاله أبداً */
    const all = $$(".sc-hang, .sc-tray"), rowR = $("[data-case]").getBoundingClientRect();
    const items = all.filter(x => {
      if (!x.classList.contains("sc-tray")) return true;
      if (!isOpen()) return false;
      const b = x.getBoundingClientRect(); return b.left >= rowR.left - 4 && b.right <= rowR.right + 4;
    });
    const askNow = +SC.advisorAt > 0 && st.idleN === +SC.advisorAt;
    if (!askNow && st.idleN % 2 === 0 && items.length) {
      const b = rnd(items), p = D.byId(b.dataset.id);
      all.forEach(x => x.classList.remove("is-sugg")); b.classList.add("is-sugg");
      setTimeout(() => b.classList.remove("is-sugg"), 4500);
      say(fill(rnd(LINES.sugg), vars(p)));
    } else {
      say(rnd(LINES.jokes), askNow ? `<button type="button" class="sc-mini" data-advisor="open">${L("خلّ المستشار يحسبها لي", "Let the advisor plan it")}</button>` : "");
    }
    poke();
  }

  function fit() { stage.style.height = window.innerWidth < 760 ? $(".sc-room--wall").scrollHeight + "px" : ""; }

  /* ---------------- اختيار قطعة: الجزار يستعد، ثم صفحة القطعة ---------------- */
  function pick(id, el) {
    const p = D.byId(id); if (!p || st.busy) return;
    st.busy = true; clearTimeout(idleT); clearTimeout(hovT);
    try { sessionStorage.setItem("nudj_from_scene", id); } catch (e) { }
    if (el) el.classList.add("is-taken");
    say(rnd(LINES.pickChef));
    setTimeout(() => speaker("butcher-work"), reduce ? 0 : 350);
    setTimeout(() => { location.href = U.url.product(p.id); }, reduce ? 250 : 1700);
  }
  /* الرجوع من صفحة القطعة: نفس المكان ونفس الماشية، والجزار يرحّب من جديد */
  function reset() { st.busy = false; st.idleN = 0; $$(".is-taken").forEach(x => x.classList.remove("is-taken")); speaker("butcher"); }
  window.addEventListener("pageshow", e => { if (!e.persisted) return; reset(); say(rnd(LINES.back)); poke(); });

  /* ---------------- الأحداث ---------------- */
  host.addEventListener("pointerover", e => {
    const b = e.target.closest(".sc-hang, .sc-tray"); if (!b || st.busy || e.pointerType === "touch") return;
    if (b.dataset.id === lastHov) return; lastHov = b.dataset.id;
    clearTimeout(hovT); hovT = setTimeout(() => { st.idleN = 0; say(fill(rnd(LINES.hover), vars(D.byId(b.dataset.id)))); poke(); }, 280);
  });
  host.addEventListener("focusin", e => {
    const b = e.target.closest(".sc-hang, .sc-tray"); if (!b || b.dataset.id === lastHov) return;
    lastHov = b.dataset.id; say(fill(rnd(LINES.hover), vars(D.byId(b.dataset.id))));
  });
  host.addEventListener("click", e => {
    const t = e.target;
    const a = t.closest("[data-sc-a]");
    if (a) {
      st.a = a.dataset.scA; try { sessionStorage.setItem("nudj_scene_a", st.a); } catch (z) { } $$("[data-sc-a]").forEach(x => x.setAttribute("aria-checked", x === a ? "true" : "false"));
      restock(renderWall);
      say(fill(rnd(LINES.animal), { n: EN ? a.textContent.toLowerCase() : a.textContent })); poke(); return;
    }
    if (t.closest("[data-fridge]")) { const o = !isOpen(); fridge(o); if (o) say(rnd(LINES.open)); st.idleN = 0; poke(); return; }
    const sl = t.closest("[data-slide]"); if (sl) { slide(+sl.dataset.slide); st.idleN = 0; poke(); return; }
    const it = t.closest(".sc-hang, .sc-tray"); if (it) { if (it.classList.contains("sc-tray") && !isOpen()) { e.preventDefault(); fridge(true); return; } if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); pick(it.dataset.id, it); return; }
  });
  document.addEventListener("visibilitychange", poke);
  window.addEventListener("resize", () => { fit(); flow(); });

  /* الشخصية العائمة تختفي ما دام المشهد ظاهر، عشان ما يصير عندنا شيفين */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(es => es.forEach(en => {
      const on = en.isIntersecting && en.intersectionRatio > .25;
      document.documentElement.classList.toggle("scene-in", on);
      if (on && !seen) { seen = true; say(rnd(came ? LINES.back : LINES.hello)); if (SC.autoOpen !== false) setTimeout(() => fridge(true), reduce ? 0 : 900); }
      seen = seen && true; if (on) poke(); else clearTimeout(idleT);
    }), { threshold: [0, .25, .5] }).observe(stage);
  } else { seen = true; say(rnd(came ? LINES.back : LINES.hello)); if (SC.autoOpen !== false) fridge(true); poke(); }

  try { if (sessionStorage.getItem("nudj_from_scene")) { sessionStorage.removeItem("nudj_from_scene"); came = true; } } catch (e) { }
  renderWall();
})();
