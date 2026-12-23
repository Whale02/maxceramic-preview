/* MaxCeramic homepage behaviour. Every motion shows a real change (project/DESIGN_RULES.md). */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var me = doc.currentScript || doc.querySelector('script[src$="assets/site.js"]');
  var BASE = me ? me.getAttribute("src").replace(/assets\/site\.js.*$/, "") : "";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WA_MAIN = "8615989179080";
  var FR = /^fr/i.test(root.lang || "");
  var T = FR ? {
    hello: "Bonjour MaxCeramic, j'importe des sanitaires et je souhaite un devis.", list: "Ma demande :", port: "Port : ",
    none: "Aucun modèle pour l'instant", models: function (n) { return n + (n === 1 ? " modèle" : " modèles") + ", 40HQ mixte"; },
    cat: "Du catalogue", units: "Unités", unitsOf: "Unités de ", remove: "Retirer ",
    need: "Ajoutez vos modèles.",
    mail: ["Bonjour MaxCeramic, merci de me faire un devis :", "Port : ", "Demande de devis"],
    nofind: "Aucun modèle trouvé. Demandez-nous sur WhatsApp."
  } : {
    hello: "Hello MaxCeramic, I import sanitary ware and would like a quote.", list: "My list:", port: "Port: ",
    none: "No models yet", models: function (n) { return n + (n === 1 ? " model" : " models") + ", 40HQ mixed"; },
    cat: "From the catalogue", units: "Units", unitsOf: "Units of ", remove: "Remove ",
    need: "Add your models.",
    mail: ["Hello MaxCeramic, please quote:", "Port: ", "Quote request"],
    nofind: "No model found. Ask us on WhatsApp."
  };
  var WA_HELLO = T.hello;

  var MODELS = {
    "T-168": {fr: "WC avec réservoir haut, sortie horizontale 180", img: "assets/home/t168-640.webp", cut: "assets/home/t168-cut.webp", type: "WC with high-level cistern, P-trap 180", size: "500 × 360 × 1000 mm", w: 500, h: 1000, page: "products/t-168-wc-with-high-level-cistern"},
    "T-410": {fr: "WC deux pièces, sortie verticale 100, 250, 300 ou horizontale 180", img: "assets/home/t410-640.webp", cut: "assets/home/t410-cut.webp", type: "Two-piece toilet, S-trap 100, 250, 300 or P-trap 180", size: "630 × 385 × 740 mm", w: 630, h: 740},
    "T-1688": {fr: "WC deux pièces à réservoir attenant, sortie horizontale 180", img: "assets/home/t1688-640.webp", cut: "assets/home/t1688-cut.webp", type: "Close-coupled WC, P-trap 180", size: "640 × 360 × 750 mm", w: 640, h: 750},
    "T-2099": {fr: "WC avec réservoir haut, sortie verticale", img: "assets/home/t2099-640.webp", type: "Two-piece toilet, high-level cistern, S-trap", size: "500 × 360 × 1000 mm"},
    "P115": {fr: "Lavabo colonne, deux trous de robinet", img: "assets/home/p115-640.webp", cut: "assets/home/p115-cut.webp", type: "Wash hand basin with pedestal", size: "560 × 450 × 820 mm", w: 560, h: 820},
    "T-803": {fr: "WC monobloc en couleur", img: "assets/home/t803-640.webp", type: "One-piece toilet, made in colour", size: "690 × 370 × 650 mm"},
    "T-3036": {fr: "WC monobloc", img: "assets/home/t3036-640.webp", type: "One-piece toilet, washdown", size: "660 × 360 × 790 mm"},
    "B006": {fr: "Vasque à poser", img: "assets/home/b006-640.webp", type: "Counter basin", size: "570 × 470 × 185 mm"},
    "T-168 + P115 set": {fr: "WC complet avec lavabo colonne", img: "assets/home/t168-640.webp", type: "Complete WC set with wash hand basin", size: "Set"}
  };
  var STAGE = {t168: "T-168", t410: "T-410", t1688: "T-1688", p115: "P115"};

  function $(s, el) { return (el || doc).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); }
  function api() { return window.MaxCeramicBuyerList; }
  function items() { try { return api() ? api().list() : []; } catch (_) { return []; } }

  /* Touch feedback: Android vibrates; iPhone gives a tick through a hidden switch, only inside a tap. */
  var tick = doc.createElement("input");
  tick.type = "checkbox"; tick.setAttribute("switch", ""); tick.setAttribute("aria-hidden", "true"); tick.tabIndex = -1;
  tick.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;clip-path:inset(50%)";
  doc.body.appendChild(tick);
  function haptic() {
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (_) {} }
    else { try { tick.click(); } catch (_) {} }
  }

  /* Header: once you start reading, the model finder slides out under it; WhatsApp floats after the first screen */
  var top = $("#top"), floatWa = $("[data-float-wa]"), hero = $(".hero");
  function onScroll() {
    var y = window.scrollY || 0;
    if (top) top.classList.toggle("scrolled", y > 40);
    if (floatWa) floatWa.classList.toggle("show", y > (hero ? hero.offsetHeight - 200 : 480));
  }
  addEventListener("scroll", onScroll, {passive: true}); onScroll();

  var menu = $("[data-menu]"), nav = $("#nav");
  if (menu && nav) menu.addEventListener("click", function () {
    var open = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", String(open)); menu.textContent = open ? "Close" : "Menu";
  });
  if (nav) nav.addEventListener("click", function (e) { if (e.target.closest("a") && nav.classList.contains("open")) menu.click(); });

  /* Headline: words rise into place once, from behind a line */
  $$(".words").forEach(function (h) {
    var text = h.textContent.trim();
    h.setAttribute("aria-label", text);
    h.innerHTML = text.split(/\s+/).map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="transition-delay:' + (i * 0.06).toFixed(2) + 's">' + w + "</span></span>";
    }).join(" ");
    requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add("in"); }); });
  });

  /* Languages by name in the header (founder, 2026-12-16): the current language opens all seven; each goes to the same page in that
     language where one exists (the page's hreflang links), otherwise to that language's homepage. Without JavaScript the
     plain "Français" / "English" link stays. */
  (function langMenu() {
    var bar = $(".top-bar"), old = $(".top-lang");
    if (!bar) return;
    var L = [["en", "English", ""], ["fr", "Français", "fr/"], ["es", "Español", "es/"], ["pt", "Português", "pt/"],
             ["ar", "العربية", "ar/"], ["pl", "Polski", "pl/"], ["zh-CN", "中文", "zh-CN/"]];
    var lang = (root.lang || "en").toLowerCase();
    var cur = lang.indexOf("zh") === 0 ? "zh-CN" : lang.slice(0, 2);
    if (!L.some(function (x) { return x[0] === cur; })) cur = "en";
    var alt = {};
    $$('link[rel="alternate"][hreflang]').forEach(function (l) {
      var h = l.getAttribute("hreflang");
      if (h !== "x-default") alt[h] = (l.getAttribute("href") || "").replace(/^https?:\/\/[^/]+\//, "");
    });
    var box = doc.createElement("details"); box.className = "langs";
    var curName = L.filter(function (x) { return x[0] === cur; })[0][1];
    box.innerHTML = '<summary><span class="langs-code"></span></summary><ul></ul>';
    $("summary", box).setAttribute("aria-label", "Language: " + curName);
    $(".langs-code", box).textContent = curName;
    var ul = $("ul", box);
    L.forEach(function (x) {
      var li = doc.createElement("li"), a = doc.createElement("a");
      var path = alt[x[0]] !== undefined ? alt[x[0]] : x[2];
      a.setAttribute("href", (BASE + path) || "./");
      a.setAttribute("hreflang", x[0]); a.setAttribute("lang", x[0]);
      if (x[0] === cur) a.setAttribute("aria-current", "true");
      a.textContent = x[1];
      li.appendChild(a); ul.appendChild(li);
    });
    if (old) old.replaceWith(box);
    else { var side = $(".top-side", bar) || bar; side.insertBefore(box, side.firstChild); }
    doc.addEventListener("click", function (e) { if (box.open && !box.contains(e.target)) box.open = false; });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.open) { box.open = false; $("summary", box).focus(); } });
  })();

  /* The globe (assets/globe.js) and its map libraries load only when the section comes near the screen */
  (function globeLoader() {
    var g = $("[data-globe]");
    if (!g || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      var a = doc.createElement("script"); a.src = BASE + "assets/globe/geo.min.js";
      a.onload = function () { var b = doc.createElement("script"); b.src = BASE + "assets/globe.js"; doc.body.appendChild(b); };
      doc.body.appendChild(a);
    }, {rootMargin: "600px 0px"});
    io.observe(g);
  })();

  /* More of the page rises into view as it scrolls in (founder, 2026-12-23: "more dynamicness"); lists arrive one by one */
  if (root.classList.contains("motion")) {
    $$(".sec-head, .facts-row > div, .ports-copy, .globe, .factory figure, .oem > *, .checks > div, .news-side, .news-panel, .rooms, .contact .people > li, .ask")
      .forEach(function (el) { if (!el.closest(".hero")) el.classList.add("rise"); });
    [".cats li", "#range .grid > li", ".guide-cards > li", ".steps > li", ".ports-list > div"].forEach(function (sel) {
      $$(sel).forEach(function (el, i) { el.classList.add("rise"); el.style.transitionDelay = ((i % 4) * 0.08).toFixed(2) + "s"; });
    });
  }
  /* Facts row: the small numbers count up once, when they come into view */
  if (!reduce && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; cio.unobserve(e.target);
        var el = e.target, end = parseInt(el.textContent, 10), t0 = null;
        if (!(end > 0) || end > 999) return;
        (function step(now) { if (t0 === null) t0 = now; var k = Math.min(1, (now - t0) / 1200);
          el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); })(performance.now());
      });
    });
    $$(".facts-row dt").forEach(function (dt) { cio.observe(dt); });
  }

  /* Entrances for what starts below the fold; anything already on screen just shows */
  var revealables = $$(".rise, [data-mosaic], .set-pic");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, {rootMargin: "0px 0px -8% 0px"});
    revealables.forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add("in"); else io.observe(el);
    });
  } else revealables.forEach(function (el) { el.classList.add("in"); });

  /* Hero stage: pick a best-seller, its size lines draw around it */
  var stage = $("[data-stage]");
  if (stage) {
    var img = $("[data-stage-img]", stage), svg = $("[data-dims]", stage), fig = $(".stage-fig", stage);
    var tabs = $$("[role=tab]", stage), add = $("[data-stage-add]", stage);
    var ns = "http://www.w3.org/2000/svg";
    function line(x1, y1, x2, y2, cls) {
      var l = doc.createElementNS(ns, "line");
      l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2);
      if (cls) { l.setAttribute("class", cls); var len = Math.hypot(x2 - x1, y2 - y1); l.style.setProperty("--len", len); }
      svg.appendChild(l);
    }
    function label(x, y, t, rotate) {
      var tx = doc.createElementNS(ns, "text");
      tx.setAttribute("x", x); tx.setAttribute("y", y); tx.setAttribute("text-anchor", "middle"); tx.textContent = t;
      if (rotate) tx.setAttribute("transform", "rotate(-90 " + x + " " + y + ")");
      svg.appendChild(tx);
    }
    function drawDims(m) {
      svg.innerHTML = "";
      if (!m.w || !img.complete || !img.naturalWidth) return;
      var f = fig.getBoundingClientRect(), r = img.getBoundingClientRect();
      var x0 = r.left - f.left, x1 = r.right - f.left, y0 = r.top - f.top, y1 = r.bottom - f.top;
      var by = y1 + 16, rx = x1 + 22;
      svg.setAttribute("viewBox", "0 0 " + f.width + " " + f.height);
      svg.classList.add("reset");
      line(x0, by, x1, by, "draw"); line(x0, by - 5, x0, by + 5); line(x1, by - 5, x1, by + 5);
      line(rx, y0, rx, y1, "draw"); line(rx - 5, y0, rx + 5, y0); line(rx - 5, y1, rx + 5, y1);
      label((x0 + x1) / 2, by + 20, m.w + " mm");
      label(rx + 18, (y0 + y1) / 2, m.h + " mm", true);
      void svg.getBoundingClientRect();
      requestAnimationFrame(function () { svg.classList.remove("reset"); });
    }
    function show(key, user) {
      var name = STAGE[key], m = MODELS[name];
      tabs.forEach(function (t) { var on = t.getAttribute("data-model") === key; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
      $("[data-stage-name]").textContent = name;
      $("[data-stage-type]").textContent = FR ? m.fr : m.type;
      $("[data-stage-size]").textContent = m.size;
      add.setAttribute("data-cart-add", name);
      add.href = BASE + "wholesale/mixed-container?model=" + encodeURIComponent(name) + (FR ? "&lang=fr" : "");
      if (api()) api().refresh();
      if (user) haptic();
      if (img.getAttribute("src") === BASE + m.cut) { drawDims(m); return; }
      img.classList.add("out");
      setTimeout(function () {
        img.onload = function () { img.classList.remove("out"); drawDims(m); };
        img.src = BASE + m.cut; img.alt = name + " " + (FR ? m.fr : m.type).toLowerCase();
      }, reduce ? 0 : 220);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(t.getAttribute("data-model"), true); });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return; e.preventDefault();
        var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click();
      });
    });
    function first() { drawDims(MODELS["T-168"]); }
    if (img.complete) first(); else img.addEventListener("load", first, {once: true});
    addEventListener("resize", function () { var k = $("[role=tab][aria-selected=true]", stage); drawDims(MODELS[STAGE[k.getAttribute("data-model")]]); });
    if (matchMedia("(pointer: fine)").matches && !reduce) {
      stage.addEventListener("pointermove", function (e) {
        var r = stage.getBoundingClientRect();
        img.style.setProperty("--tx", ((e.clientX - r.left) / r.width - 0.5) * 10 + "px");
        img.style.setProperty("--ty", ((e.clientY - r.top) / r.height - 0.5) * 6 + "px");
      });
      stage.addEventListener("pointerleave", function () { img.style.setProperty("--tx", "0px"); img.style.setProperty("--ty", "0px"); });
    }
  }

  /* Inquiry: the counter in the header, the container box, and every WhatsApp link carry the same list */
  var boxRows = $("[data-box-rows]"), boxEmpty = $("[data-box-empty]"), boxCount = $("[data-box-count]");
  var lastNames = items().map(function (r) { return r.model; });
  function listText(rows) {
    return rows.map(function (r) { return r.model + (r.qty ? " × " + r.qty : ""); }).join("\n");
  }
  function waHref(num, text) { return "https://wa.me/" + num + "?text=" + encodeURIComponent(text); }
  function updateWa(rows) {
    var list = listText(rows);
    $$("[data-wa]").forEach(function (a) {
      var num = a.getAttribute("data-wa-num") || WA_MAIN;
      var text = a.getAttribute("data-wa-text") || (list ? WA_HELLO + "\n\n" + T.list + "\n" + list + "\n\n" + T.port : WA_HELLO);
      a.href = waHref(num, text);
    });
  }
  function renderBox(rows, added) {
    if (!boxRows) return;
    boxRows.innerHTML = "";
    rows.forEach(function (r) {
      var m = MODELS[r.model] || {};
      var li = doc.createElement("li");
      if (added && added.indexOf(r.model) > -1 && !reduce) li.className = "new";
      li.innerHTML = (m.img ? '<img alt="" src="' + BASE + m.img + '" width="56" height="56">' : '<span class="noimg" aria-hidden="true"></span>') +
        "<div><strong></strong><small></small></div>" +
        '<input type="number" inputmode="numeric" min="1" step="1" placeholder="' + T.units + '">' +
        '<button type="button">×</button>';
      $("strong", li).textContent = r.model;
      $("small", li).textContent = (FR ? m.fr : m.type) || T.cat;
      var q = $("input", li); q.value = r.qty || ""; q.setAttribute("aria-label", T.unitsOf + r.model);
      q.addEventListener("change", function () { if (api()) { api().quantity(r.model, q.value); sync(); } });
      var x = $("button", li); x.setAttribute("aria-label", T.remove + r.model);
      x.addEventListener("click", function () { if (api()) { api().remove(r.model); haptic(); sync(); } });
      boxRows.appendChild(li);
    });
    if (boxEmpty) boxEmpty.hidden = rows.length > 0;
    if (boxCount) boxCount.textContent = rows.length ? T.models(rows.length) : T.none;
  }
  function sync(fromAdd) {
    var rows = items(), names = rows.map(function (r) { return r.model; });
    var added = names.filter(function (n) { return lastNames.indexOf(n) < 0; });
    $$("[data-qcount]").forEach(function (b) { b.textContent = rows.length ? rows.length : ""; });
    $$("[data-qtab]").forEach(function (t) {
      t.classList.toggle("has", rows.length > 0);
      if (fromAdd && added.length && !reduce) { t.classList.remove("bump"); void t.offsetWidth; t.classList.add("bump"); }
    });
    renderBox(rows, added);
    updateWa(rows);
    var models = $("[data-ask-models]");
    if (models && !models.dataset.touched) models.value = listText(rows);
    lastNames = names;
  }
  $$("[data-qtab]").forEach(function (t) { t.addEventListener("click", function () { if (api()) api().open(); }); });
  var ta = $("[data-ask-models]"); if (ta) ta.addEventListener("input", function () { ta.dataset.touched = "1"; });

  function fly(from) {
    if (reduce) return;
    var card = from.closest(".card, .stage, .set-in");
    var pic = card && $("img", card); var target = $$("[data-qtab]").filter(function (t) { return t.offsetParent; })[0];
    if (!pic || !target) return;
    var a = pic.getBoundingClientRect(), b = target.getBoundingClientRect();
    var f = doc.createElement("img"); f.src = pic.currentSrc || pic.src; f.className = "flyer"; f.alt = "";
    f.style.left = (a.left + a.width / 2 - 36) + "px"; f.style.top = (a.top + a.height / 2 - 36) + "px";
    doc.body.appendChild(f);
    requestAnimationFrame(function () {
      f.style.translate = (b.left + b.width / 2 - (a.left + a.width / 2)) + "px " + (b.top + b.height / 2 - (a.top + a.height / 2)) + "px";
      f.style.scale = "0.3"; f.style.opacity = "0.2";
    });
    setTimeout(function () { f.remove(); }, 700);
  }
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-cart-add]");
    if (!t) return;
    var before = items().length;
    setTimeout(function () { if (items().length > before) { fly(t); haptic(); } sync(true); }, 0);
  });
  addEventListener("storage", function () { sync(); });
  addEventListener("pageshow", function () { sync(); });
  if (api()) sync(); else addEventListener("load", function () { sync(); });

  /* Enquiry: opens in WhatsApp or email, already written */
  var ask = $("[data-ask]");
  if (ask) ask.addEventListener("submit", function (e) {
    e.preventDefault();
    var via = (e.submitter && e.submitter.value) || "wa", f = ask.elements, err = $("[data-ask-err]");
    if (!f.models.value.trim()) { err.textContent = T.need; f.models.focus(); return; }
    err.textContent = "";
    var M = T.mail, lines = [M[0], "", f.models.value.trim()];
    if (f.port.value.trim()) lines.push("", M[1] + f.port.value.trim());
    var text = lines.join("\n");
    haptic();
    if (via === "mail") location.href = "mailto:sales@maxceramic.com?subject=" + encodeURIComponent(T.mail[2]) + "&body=" + encodeURIComponent(text);
    else window.open(waHref(WA_MAIN, text), "_blank", "noopener");
  });

  /* The time in China, so a buyer in Lagos knows if it is a good moment to call */
  var clocks = $$("[data-clock]");
  if (clocks.length && window.Intl) {
    var fmt = new Intl.DateTimeFormat("en-GB", {timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit"});
    var tickClock = function () { clocks.forEach(function (c) { c.textContent = fmt.format(new Date()); }); };
    tickClock(); setInterval(tickClock, 20000);
  }

  /* First order: the green line follows your reading; each step plays when it reaches the middle of the screen */
  var steps = $("[data-steps]");
  if (steps) {
    var fill = $("[data-steps-fill]"), list = $$(".step", steps), typed = $("[data-typed]"), typedText = typed ? typed.textContent : "", typedDone = false;
    if (typed && !reduce) typed.textContent = "";
    var playStep = function () {
      var line = innerHeight * 0.62, r = steps.getBoundingClientRect();
      if (fill) fill.style.height = Math.max(0, Math.min(r.height - 60, line - r.top - 8)) + "px";
      list.forEach(function (s) {
        if (!s.classList.contains("on") && s.getBoundingClientRect().top < line) {
          s.classList.add("on");
          if (s.contains(typed) && !typedDone) typeIt();
        }
      });
    };
    var typeIt = function () {
      typedDone = true;
      if (reduce) { typed.textContent = typedText; return; }
      var i = 0, cur = doc.createElement("span"); cur.className = "cur";
      (function step() {
        typed.textContent = typedText.slice(0, i); typed.appendChild(cur);
        if (i++ < typedText.length) setTimeout(step, typedText.charAt(i - 1) === "\n" ? 180 : 28);
        else setTimeout(function () { cur.remove(); }, 900);
      })();
    };
    if (reduce) { list.forEach(function (s) { s.classList.add("on"); }); if (fill) fill.style.height = "0"; }
    else { addEventListener("scroll", playStep, {passive: true}); playStep(); }
  }

  /* Model finder: type a number or a type, get the model page */
  var find = $("[data-find]");
  if (find) {
    var input = $("input", find), box = $(".find-list", find), loaded = false, sel = -1, matches = [];
    function load(cb) {
      if (loaded || window.MC_MODELS) { loaded = true; cb(); return; }
      var s = doc.createElement("script"); s.src = BASE + (FR ? "assets/model-index-fr.js" : "assets/model-index.js"); s.onload = function () { loaded = true; cb(); }; doc.head.appendChild(s);
    }
    function norm(v) { return String(v || "").toLowerCase().replace(/[\s\-_]/g, ""); }
    function render() {
      var q = norm(input.value);
      box.innerHTML = ""; sel = -1;
      if (!q) { box.classList.remove("open"); input.setAttribute("aria-expanded", "false"); return; }
      matches = (window.MC_MODELS || []).filter(function (m) { return norm(m[0]).indexOf(q) > -1 || norm(m[1]).indexOf(q) > -1; });
      var rank = function (m) { var n = norm(m[0]); return n === q || n === "t" + q ? 0 : n.indexOf(q) === 0 || n.indexOf("t" + q) === 0 ? 1 : n.indexOf(q) > -1 ? 2 : 3; };
      matches = matches.sort(function (a, b) { return rank(a) - rank(b) || a[0].length - b[0].length; }).slice(0, 8);
      if (!matches.length) { box.innerHTML = '<li class="none"></li>'; $(".none", box).textContent = T.nofind; }
      matches.forEach(function (m, i) {
        var li = doc.createElement("li"), a = doc.createElement("a");
        a.href = BASE + m[4]; a.id = "find-o" + i; a.setAttribute("role", "option");
        a.innerHTML = '<img alt="" loading="lazy"><span><strong></strong><small></small></span>';
        $("img", a).src = BASE + m[3]; $("strong", a).textContent = m[0]; $("small", a).textContent = m[1] + (m[2] ? ", " + m[2] : "");
        li.appendChild(a); box.appendChild(li);
      });
      box.classList.add("open"); input.setAttribute("aria-expanded", "true");
    }
    input.addEventListener("focus", function () { load(render); });
    input.addEventListener("input", function () { load(render); });
    input.addEventListener("keydown", function (e) {
      var opts = $$("a", box);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); if (!opts.length) return;
        sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
        opts.forEach(function (o, i) { o.setAttribute("aria-selected", String(i === sel)); });
        input.setAttribute("aria-activedescendant", opts[sel].id);
      } else if (e.key === "Escape") { box.classList.remove("open"); input.setAttribute("aria-expanded", "false"); }
    });
    find.addEventListener("submit", function (e) {
      e.preventDefault(); var opts = $$("a", box);
      if (opts.length && sel > -1) location.href = opts[sel].href;
      else location.href = BASE + (FR ? "fr/produits/" : "products/") + "?q=" + encodeURIComponent(input.value.trim());
    });
    doc.addEventListener("click", function (e) { if (!find.contains(e.target)) { box.classList.remove("open"); input.setAttribute("aria-expanded", "false"); } });
  }
  /* The assistant, bottom right (founder, 2026-12-23): a launcher that hops now and then and opens a chat at once.
     Quick answers from what the site already says; anything else goes to a person on WhatsApp with the visitor's words.
     It answers from fixed replies, not a language model. Replaces the 2026-12-12 note from Michael, whose words it keeps. */
  (function assistant() {
    var C = FR ? {
      name: "Emily", role: "Assistante MaxCeramic", open: "Discuter avec Emily", close: "Fermer", msg: "Message", send: "Envoyer",
      hi: "Bonjour, je suis Emily ! Je vous aide à obtenir un prix, en quelques questions rapides.", acks: ["Super !", "Parfait.", "C'est noté.", "Très bien."],
      steps: [["need", "Que vous faut-il ?", ["WC", "Lavabos", "Ensembles salle de bain", "Meubles, baignoires, douches", "Robinets et accessoires", "Un conteneur mixte"]],
              ["qty", "Quelle quantité ?", ["Un 40HQ", "Un 20GP", "Plusieurs conteneurs", "Moins d'un conteneur", "Je ne sais pas encore"]],
              ["port", "Quel port ou quelle ville ?", ["Je ne sais pas encore"]],
              ["when", "Pour quand ?", ["Ce mois-ci", "Dans 1 à 3 mois", "Plus tard", "Je compare les prix"]],
              ["who", "Vous achetez pour :", ["Import et gros", "Mon magasin", "Un projet ou un hôtel", "Mon propre bâtiment"]]],
      labels: {need: "Produits", qty: "Quantité", port: "Port", when: "Pour quand", who: "Pour", list: "Modèles"},
      other: "Autre question", summary: "C'est prêt ! Voici votre demande pour Michael :", waSend: "Envoyer à Michael sur WhatsApp", mailSend: "Envoyer par e-mail",
      quoteHead: "Bonjour Michael, je voudrais un devis.", mailSubj: "Demande de devis",
      chips: [["quote", "Obtenir un devis"], ["models", "Principaux modèles"], ["container", "Conteneur mixte"], ["before", "Comment commander"], ["visit", "Nous rendre visite"], ["person", "Parler à quelqu'un"]],
      price: "Envoyez vos modèles, quantités et port à Michael. Il vous envoie le prix livré là-bas.",
      priceWa: "Envoyer sur WhatsApp", priceMsg: "Bonjour Michael, merci de me faire un prix :\n",
      models: "Nos principaux modèles :", all: "Tous les modèles", allHref: "fr/produits/",
      catalogue: "Tous les modèles sont en ligne, avec dimensions et photos.", pdf: "Catalogue, PDF (6,9 Mo)", pdfHref: "downloads/maxceramic-catalogue-2023.pdf",
      container: "Un 40HQ peut contenir plusieurs modèles. Faites votre liste et envoyez-la.", containerLink: "Préparer un conteneur", containerHref: "wholesale/mixed-container?lang=fr",
      visit: "Usine : zone industrielle de Feng-er, Guangdong, Chine. Showroom : Hengsheng Building, Huanshi Middle Road, Yuexiu, Guangzhou.",
      visitWa: "Réserver une visite", visitMsg: "Bonjour Michael, je voudrais visiter ",
      person: "Écrivez d'abord à Michael. S'il ne répond pas, à Margaret, puis à Moses.",
      model: function (m) { return m[0] + " : " + m[1] + ", " + m[2] + "."; }, see: "Voir ", add: "Ajouter à ma demande", addShort: "+ Demande", added: "Ajouté", picks: "Quelques modèles :",
      needRe: [/WC/, /lavabo|vasque/i, /ensemble/i, /meuble|baignoire|douche/i, /robinet|flexible|bonde|accessoire|raccord/i, /./],
      askPrice: "Demander le prix", askMsg: function (m) { return "Bonjour Michael, je voudrais le prix du " + m + ". Port : "; },
      pass: "Bonne question ! Je la transmets à Michael sur WhatsApp.", passWa: "Envoyer à Michael", passMsg: "Bonjour Michael, ",
      nudge: "Bonjour, je suis Emily ! Dites-moi votre marché, je vous trouve les bons modèles.", nudgeModel: function (m) { return "Bonjour ! Le prix du " + m + " livré à votre port ?"; }, addedNudge: function (m) { return "Bon choix ! Je vous obtiens un prix pour le " + m + " ?"; },
      nudgeAt: function (c) { return "Bonjour ! Vous importez au " + c + " ? Je vous trouve les prix."; },
      at: function (c, ports) { return "Vous êtes au " + c + " ? Nous livrons des conteneurs 40HQ mixtes" + (ports ? " à " + ports : "") + "."; },
      sells: "Vendus dans 60 pays. Le T-168 est notre meilleure vente. Le T-410 part dans de nombreux pays.",
      before: "Comment commander", beforeQ: "1. Envoyez vos modèles, quantités et votre port. 2. Recevez la pro forma : prix par modèle, FOB Chine ou CIF votre port, et le plan de chargement. 3. Acompte et production dans notre usine. 4. Solde avant le chargement, puis les documents.",
      faq: [["terms", "Acompte, minimum, délai"], ["mix", "Mélanger les modèles"], ["papers", "Documents reçus"], ["fit", "Le bon type de sortie"], ["logo", "Mon logo"]],
      fit: "Chaque fiche modèle donne la sortie : verticale avec sa distance au mur, ou horizontale. Donnez-nous la vôtre, nous trouvons le modèle.", fitLink: "Sortie verticale ou horizontale", fitHref: "insights/s-trap-vs-p-trap-toilets",
      brk: "Demandez à Michael comment votre commande sera emballée et chargée.", brkLink: "Éviter la casse au transport", brkHref: "insights/prevent-sanitary-ware-shipping-breakage",
      real: "Oui. Nous fabriquons des sanitaires en Chine depuis 1992. Visitez l'usine ou notre showroom de Guangzhou.", realLink: "L'usine", realHref: "fr/#factory",
      papers: "Photos du chargement, connaissement, facture commerciale, liste de colisage et certificat d'origine. Pour le Nigeria, les documents SONCAP. Certificats pour certains modèles : SONCAP, SASO, cUPC, WaterMark.", papersLink: "Ports et documents, Afrique de l'Ouest", papersHref: "fr/marches/afrique-ouest",
      terms: "Acompte, puis production. Solde avant le chargement. Michael confirme le minimum et le délai pour votre liste.", termsMsg: "Bonjour Michael, quels sont le minimum, le délai et le paiement pour ma commande ? ",
      logo: "Nous posons votre logo sur la céramique et l'imprimons sur chaque carton.", logoLink: "OEM", logoHref: "fr/insights/private-label-sanitary-ware-oem"
    } : {
      name: "Emily", role: "MaxCeramic assistant", open: "Chat with Emily", close: "Close", msg: "Message", send: "Send",
      hi: "Hi, I'm Emily! Happy to help you get a price. Just a few quick questions.", acks: ["Great!", "Perfect.", "Got it.", "Lovely."],
      steps: [["need", "What do you need?", ["WCs", "Basins", "Bathroom sets", "Cabinets, baths, showers", "Taps and fittings", "A mixed container"]],
              ["qty", "How much?", ["One 40HQ", "One 20GP", "Several containers", "Less than a container", "Not sure yet"]],
              ["port", "Which port or city?", ["Not sure yet"]],
              ["when", "When do you need the goods?", ["This month", "In 1 to 3 months", "Later", "Just comparing prices"]],
              ["who", "You buy for:", ["Import and wholesale", "My shop", "A project or hotel", "My own building"]]],
      labels: {need: "Products", qty: "Quantity", port: "Port", when: "When", who: "Buying for", list: "Models"},
      other: "Something else", summary: "All set! Here is your request for Michael:", waSend: "Send to Michael on WhatsApp", mailSend: "Send by email",
      quoteHead: "Hello Michael, I would like a quote.", mailSubj: "Quote request",
      chips: [["quote", "Get a quote"], ["models", "Main models"], ["container", "Mixed container"], ["before", "How to order"], ["visit", "Visit us"], ["person", "Talk to a person"]],
      price: "Send Michael your models, quantities and port. He replies with the price delivered there.",
      priceWa: "Send on WhatsApp", priceMsg: "Hello Michael, please quote:\n",
      models: "Our main models:", all: "All models", allHref: "products/",
      catalogue: "Every model is online with its size and photos.", pdf: "Catalogue PDF (6.9 MB)", pdfHref: "downloads/maxceramic-catalogue-2023.pdf",
      container: "One 40HQ can carry several models. Make your list and send it.", containerLink: "Plan a container", containerHref: "wholesale/mixed-container",
      visit: "Factory: Feng-er Industry Area, Guangdong, China. Showroom: Hengsheng Building, Huanshi Middle Road, Yuexiu District, Guangzhou.",
      visitWa: "Book a visit", visitMsg: "Hello Michael, I would like to visit ",
      person: "Write to Michael first. If he does not answer, Margaret, then Moses.",
      model: function (m) { return m[0] + ": " + m[1] + ", " + m[2] + "."; }, see: "See ", add: "Add to inquiry", addShort: "+ Inquiry", added: "Added", picks: "A few of them:",
      needRe: [/WC/, /basin/i, /set/i, /cabinet|bath|shower/i, /tap|hose|waste|connector|accessor|fitting|valve/i, /./],
      askPrice: "Ask the price", askMsg: function (m) { return "Hello Michael, I would like the price of the " + m + ". Port: "; },
      pass: "Good question! I'll pass it to Michael on WhatsApp.", passWa: "Send to Michael", passMsg: "Hello Michael, ",
      nudge: "Hi, I'm Emily! Tell me your market and I'll find the right models for you.", nudgeModel: function (m) { return "Hi! Want the " + m + " price delivered to your port?"; }, addedNudge: function (m) { return "Nice choice! Shall I get you a price for the " + m + "?"; },
      nudgeAt: function (c) { return "Hi! Importing to " + c + "? I'll get you prices delivered there."; },
      at: function (c, ports) { return "Shipping to " + c + "? We send mixed 40HQ containers" + (ports ? " to " + ports : " there") + "."; },
      sells: "Sold in 60 countries. T-168 is our best seller. T-410 goes to many countries.",
      before: "How to order", beforeQ: "1. Send your models, quantities and port. 2. Get the pro forma: price per model, FOB China or CIF your port, and the loading plan. 3. Deposit and production in our factory. 4. Balance before loading, then the documents.",
      faq: [["terms", "Deposit, minimum, lead time"], ["mix", "Mixing models"], ["papers", "Documents you get"], ["fit", "The right outlet"], ["logo", "My own logo"]],
      fit: "Each model page gives the outlet: S-trap with its distance from the wall, or P-trap. Tell us yours and we match the model.", fitLink: "S-trap or P-trap", fitHref: "insights/s-trap-vs-p-trap-toilets",
      brk: "Ask Michael how your order will be packed and loaded.", brkLink: "Preventing breakage in transit", brkHref: "insights/prevent-sanitary-ware-shipping-breakage",
      real: "Yes. We have made sanitary ware in China since 1992. Visit the factory or our Guangzhou showroom.", realLink: "The factory", realHref: "#factory",
      papers: "Loading photos, bill of lading, commercial invoice, packing list and certificate of origin. For Nigeria, the SONCAP documents. Certificates for some models: SONCAP, SASO, cUPC, WaterMark.", papersLink: "Ports and papers for West Africa", papersHref: "markets/west-africa-sanitary-ware",
      terms: "Deposit, then production. Balance before loading. Michael confirms the minimum and production time for your list.", termsMsg: "Hello Michael, what are the minimum, lead time and payment for my order? ",
      logo: "We put your logo on the ceramic and print it on every carton.", logoLink: "OEM", logoHref: "solutions/private-label-oem"
    };
    /* A guess at the buyer's market from the browser's time zone; nothing is looked up or sent anywhere. */
    var TZ = {
      "Africa/Lagos": ["ng", "Nigeria", "Nigeria", "Lagos (Apapa, Tin Can Island), Onne"],
      "Africa/Accra": ["gh", "Ghana", "Ghana", "Tema, Takoradi"],
      "Africa/Abidjan": ["ci", "Côte d'Ivoire", "Côte d’Ivoire", "Abidjan, San-Pédro"],
      "Africa/Lome": ["tg", "Togo", "Togo", "Lomé"],
      "Africa/Porto-Novo": ["bj", "Benin", "Bénin", "Cotonou"],
      "Africa/Dakar": ["sn", "Senegal", "Sénégal", "Dakar"],
      "Africa/Douala": ["cm", "Cameroon", "Cameroun", "Douala"],
      "America/Panama": ["pa", "Panama", "Panama", ""]
    };
    var market = null;
    try {
      var zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (TZ[zone]) market = TZ[zone];
      else if (/^America\/(Argentina|Buenos_Aires|Cordoba|Mendoza)/.test(zone)) market = ["ar", "Argentina", "Argentine", ""];
      else if (/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana|Kentucky|North_Dakota|Menominee|Juneau|Sitka|Nome|Yakutat|Metlakatla|Adak)|Pacific\/Honolulu)/.test(zone)) market = ["us", "the United States", "États-Unis", ""];
    } catch (_) {}
    var place = market ? (FR ? market[2] : market[1]) : "";
    // French: "au Nigeria", "en Côte d’Ivoire", "aux États-Unis"
    var FR_IN = {ci: "en Côte d’Ivoire", us: "aux États-Unis", ar: "en Argentine", pa: "au Panama"};
    if (FR && market) { C.at = (function (f) { return function (c, p) { return f(c, p).replace("au " + c, FR_IN[market[0]] || "au " + c); }; })(C.at);
                        C.nudgeAt = (function (f) { return function (c) { return f(c).replace("au " + c, FR_IN[market[0]] || "au " + c); }; })(C.nudgeAt); }
    if (FR && market && market[0] === "us") place = "États-Unis";
    var PEOPLE = [["Michael Wu", WA_MAIN], ["Margaret Chen", "8615915751368"], ["Moses Wu", "8615807687068"]];
    var MAIN = ["T-168", "T-410", "T-1688", "T-2099"];
    var WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>';

    function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function models(cb) {
      if (window.MC_MODELS) { cb(); return; }
      var s = doc.createElement("script"); s.src = BASE + (FR ? "assets/model-index-fr.js" : "assets/model-index.js");
      s.onload = cb; s.onerror = cb; doc.head.appendChild(s);
    }
    function norm(v) { return String(v || "").toLowerCase().replace(/[\s\-_.]/g, ""); }
    function findModel(text) {
      var list = window.MC_MODELS || [], words = String(text).split(/[\s,;:!?()]+/), i, j, w;
      for (i = 0; i < words.length; i++) {
        w = norm(words[i]); if (w.length < 3 || !/\d/.test(w)) continue;
        for (j = 0; j < list.length; j++) if (norm(list[j][0]) === w || norm(list[j][0]) === "t" + w) return list[j];
      }
      return null;
    }

    var btn = el("button", "bot-btn"); btn.type = "button";
    btn.setAttribute("aria-label", C.open); btn.setAttribute("aria-expanded", "false");
    var AV = '<img class="bot-av" src="' + BASE + 'assets/emily.webp" alt="" width="64" height="64">';
    btn.innerHTML = AV;
    var box = el("aside", "bot"); box.setAttribute("role", "dialog"); box.setAttribute("aria-label", C.name); box.hidden = true;
    var head = el("div", "bot-h"), title = el("div", "bot-who"), x = el("button", "bot-x", "×");
    title.innerHTML = AV; var nm = el("div"); nm.appendChild(el("strong", null, C.name)); nm.appendChild(el("small", null, C.role)); title.appendChild(nm);
    x.type = "button"; x.setAttribute("aria-label", C.close); head.appendChild(title); head.appendChild(x);
    var log = el("div", "bot-log"); log.setAttribute("aria-live", "polite");
    var form = el("form", "bot-f"), input = el("input"), go = el("button", null, C.send);
    input.type = "text"; input.placeholder = C.msg; input.setAttribute("aria-label", C.msg); input.autocomplete = "off"; go.type = "submit";
    form.appendChild(input); form.appendChild(go);
    box.appendChild(head); box.appendChild(log); box.appendChild(form);
    doc.body.appendChild(box); doc.body.appendChild(btn);
    root.classList.add("has-bot");

    function scroll() { log.scrollTop = log.scrollHeight; }
    function say(who, text) {
      if (who === "me") $$(".bot-chips button", log).forEach(function (b) { b.disabled = true; });
      var m = el("div", "bot-m " + who); if (text) m.appendChild(el("p", null, text)); log.appendChild(m); scroll(); return m; }
    function link(m, text, href, wa) {
      var a = el("a", wa ? "bot-wa" : "bot-a"); a.href = href; if (wa) { a.rel = "noopener"; a.setAttribute("data-wa", ""); a.innerHTML = WA_SVG; }
      a.appendChild(doc.createTextNode(text)); m.appendChild(a); return a;
    }
    /* Product cards in the chat: photo, model, type, its page and the inquiry, as chat sales tools show them */
    function cards(rows) {
      var row = el("div", "bot-cards");
      rows.forEach(function (r) {
        var c = el("div", "bot-card"), a = el("a", "bot-card-img"); a.href = BASE + r[4];
        var im = el("img"); im.src = BASE + r[3]; im.alt = r[0] + ", " + r[1]; im.loading = "lazy"; a.appendChild(im); c.appendChild(a);
        var t = el("a", "bot-card-name"); t.href = BASE + r[4]; t.appendChild(el("strong", null, r[0])); t.appendChild(el("span", null, r[1])); c.appendChild(t);
        if (api()) {
          var add = el("button", "bot-card-add", C.addShort); add.type = "button";
          add.addEventListener("click", function () { try { api().add(r[0]); } catch (_) {} add.textContent = C.added; add.disabled = true; });
          c.appendChild(add);
        }
        row.appendChild(c);
      });
      log.appendChild(row); scroll();
    }
    function pick(re, n) {
      var out = [];
      (window.MC_MODELS || []).some(function (r) { if (re.test(r[1])) out.push(r); return out.length >= n; });
      return out;
    }
    function chips(list) {
      var row = el("div", "bot-chips");
      (list || C.chips).forEach(function (c) {
        var b = el("button", null, c[1]); b.type = "button";
        b.addEventListener("click", function () { ask(c[1], c[0]); });
        row.appendChild(b);
      });
      log.appendChild(row); scroll();
    }
    function listText() {
      var lines = items().map(function (it) { return it.model + (it.qty ? " × " + it.qty : ""); });
      return lines.length ? lines.join("\n") + "\n" : "";
    }
    function reply(topic, text) {
      var m = say("them");
      if (topic === "price") { m.appendChild(el("p", null, C.price)); link(m, C.priceWa, waHref(WA_MAIN, C.priceMsg + listText() + "\n" + T.port), true); }
      else if (topic === "models") {
        m.appendChild(el("p", null, C.models));
        cards(MAIN.map(function (code) { return (window.MC_MODELS || []).filter(function (r) { return r[0] === code; })[0]; }).filter(Boolean));
        var more = say("them"); link(more, C.all, BASE + C.allHref); link(more, C.pdf, BASE + C.pdfHref);
      }
      else if (topic === "before") { m.appendChild(el("p", null, C.beforeQ)); link(m, C.priceWa, waHref(WA_MAIN, C.priceMsg + listText() + "\n" + T.port), true); scroll(); chips(C.faq); return; }
      else if (topic === "fit") { m.appendChild(el("p", null, C.fit)); link(m, C.fitLink, BASE + C.fitHref); }
      else if (topic === "mix") { m.appendChild(el("p", null, C.container)); link(m, C.containerLink, BASE + C.containerHref); }
      else if (topic === "break") { m.appendChild(el("p", null, C.brk)); link(m, C.brkLink, BASE + C.brkHref); link(m, "WhatsApp Michael", waHref(WA_MAIN, C.passMsg), true); }
      else if (topic === "real") { m.appendChild(el("p", null, C.real)); link(m, C.realLink, BASE + C.realHref); link(m, C.visitWa, waHref(WA_MAIN, C.visitMsg), true); }
      else if (topic === "papers") { m.appendChild(el("p", null, C.papers)); link(m, C.papersLink, BASE + C.papersHref); }
      else if (topic === "terms") { m.appendChild(el("p", null, C.terms)); link(m, C.priceWa, waHref(WA_MAIN, C.termsMsg + "\n" + listText()), true); }
      else if (topic === "logo") { m.appendChild(el("p", null, C.logo)); link(m, C.logoLink, BASE + C.logoHref); }
      else if (topic === "catalogue") { m.appendChild(el("p", null, C.catalogue)); link(m, C.all, BASE + C.allHref); link(m, C.pdf, BASE + C.pdfHref); }
      else if (topic === "container") { m.appendChild(el("p", null, C.container)); link(m, C.containerLink, BASE + C.containerHref); }
      else if (topic === "visit") { m.appendChild(el("p", null, C.visit)); link(m, C.visitWa, waHref(WA_MAIN, C.visitMsg), true); }
      else if (topic === "person") { m.appendChild(el("p", null, C.person)); PEOPLE.forEach(function (p) { link(m, p[0], waHref(p[1], C.passMsg), true); }); }
      else if (topic === "model") {
        var r = text;
        m.appendChild(el("p", null, C.model(r)));
        cards([r]);
        var pm = say("them"); link(pm, C.askPrice, waHref(WA_MAIN, C.askMsg(r[0])), true);
      }
      else { m.appendChild(el("p", null, C.pass)); link(m, C.passWa, waHref(WA_MAIN, C.passMsg + text), true); }
      scroll();
    }
    function topicOf(text) {
      var t = text.toLowerCase();
      if (/price|cost|quot|prix|tarif|devis|cuanto|preço/.test(t)) return "price";
      if (/catalog|pdf|brochure/.test(t)) return "catalogue";
      if (/container|40hq|20gp|conteneur|contenedor/.test(t)) return "container";
      if (/visit|address|showroom|factory|where|adresse|usine|visite/.test(t)) return "visit";
      if (/whatsapp|call|phone|person|human|someone|contact|appel|téléphone|quelqu/.test(t)) return "person";
      if (/moq|minimum|lead ?time|délai|payment|paiement|deposit|acompte/.test(t)) return "terms";
      if (/break|broken|damage|pack|casse|emballage/.test(t)) return "break";
      if (/s-?trap|p-?trap|rough|outlet|sortie|fit/.test(t)) return "fit";
      if (/soncap|papers|document|certificat|customs|douane/.test(t)) return "papers";
      if (/logo|oem|brand|marque/.test(t)) return "logo";
      if (/real|trust|scam|genuine|vraie|confiance/.test(t)) return "real";
      if (/model|toilet|wc|basin|sink|lavabo|vasque|modèle/.test(t)) return "models";
      return "";
    }
    /* The quote: the questions a sales desk needs before it can price (product, quantity, port, timing, buyer),
       one at a time, then everything in one WhatsApp message so Michael does not ask again. */
    var flow = null;
    function portsOf(text) { return String(text || "").replace(/\([^)]*\)/g, "").split(",").map(function (x) { return x.trim(); }).filter(Boolean); }
    function flowAsk() {
      var st = C.steps[flow.i], opts = st[2].slice();
      if (st[0] === "port" && market) opts = portsOf(market[3]).concat(opts);
      say("them", (flow.i > 0 ? C.acks[(flow.i - 1) % C.acks.length] + " " : "") + st[1]);
      chips(opts.map(function (o) { return ["q:" + o, o]; }).concat(flow.i === 0 ? [["menu", C.other]] : []));
    }
    function startFlow() { flow = {i: 0, a: {}}; flowAsk(); }
    function flowAnswer(v) {
      if (flow.i === 0) {
        var k = C.steps[0][2].indexOf(v);
        var rows = pick(k > -1 ? C.needRe[k] : /./, 4);
        if (rows.length) { say("them", C.picks); cards(rows); }
      }
      flow.a[C.steps[flow.i][0]] = v; flow.i++;
      if (flow.i < C.steps.length) { flowAsk(); return; }
      var a = flow.a, rows = [], list = items().map(function (it) { return it.model + (it.qty ? " × " + it.qty : ""); });
      flow = null;
      var colon = FR ? " : " : ": ";
      C.steps.forEach(function (st) { if (a[st[0]]) rows.push(C.labels[st[0]] + colon + a[st[0]]); });
      if (list.length) rows.push(C.labels.list + colon + list.join(", "));
      var m = say("them", C.summary), ul = el("ul", "bot-sum");
      rows.forEach(function (r) { ul.appendChild(el("li", null, r)); }); m.appendChild(ul);
      var text = C.quoteHead + "\n" + rows.join("\n");
      link(m, C.waSend, waHref(WA_MAIN, text), true);
      link(m, C.mailSend, "mailto:sales@maxceramic.com?subject=" + encodeURIComponent(C.mailSubj) + "&body=" + encodeURIComponent(text));
      scroll(); chips(C.chips.filter(function (c) { return c[0] !== "quote"; }));
    }
    function ask(text, topic) {
      say("me", text);
      var dots = say("them typing"); dots.innerHTML = "<i></i><i></i><i></i>";
      models(function () {
        setTimeout(function () {
          dots.remove();
          if (topic && topic.indexOf("q:") === 0 && flow) { flowAnswer(topic.slice(2)); return; }
          if (topic === "menu") { flow = null; chips(); return; }
          if (topic === "quote" || topic === "price") { startFlow(); return; }
          if (!topic && flow) {
            // a model number typed mid-way gets its card, then the same question again
            var mid = findModel(text);
            if (mid) { reply("model", mid); flowAsk(); return; }
            flowAnswer(text); return;
          }
          if (topic) { reply(topic); return; }
          var hit = findModel(text);
          if (hit) reply("model", hit); else if (topicOf(text) === "price") startFlow(); else reply(topicOf(text), text);
        }, reduce ? 0 : 650);
      });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ""; ask(v);
    });

    var started = false;
    function open() {
      if (nudgeEl) { nudgeEl.remove(); nudgeEl = null; }
      box.hidden = false; btn.setAttribute("aria-expanded", "true"); root.classList.add("bot-open");
      if (!started) {
        started = true;
        say("them", market ? C.at(place, market[3]) + " " + C.sells : C.sells);
        say("them", C.hi);
        startFlow();
      }
      requestAnimationFrame(function () { box.classList.add("show"); });
      if (matchMedia("(pointer:fine)").matches) input.focus();
    }
    function close() {
      box.classList.remove("show"); btn.setAttribute("aria-expanded", "false"); root.classList.remove("bot-open");
      setTimeout(function () { if (!box.classList.contains("show")) box.hidden = true; }, 220);
      btn.focus();
    }
    btn.addEventListener("click", function () { if (box.hidden) open(); else close(); });
    x.addEventListener("click", close);
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) close(); });

    // a bubble that has faded leaves the page, so nobody can tab to it
    function hideNudge() {
      var n = nudgeEl; if (!n) return;
      n.classList.remove("show"); nudgeEl = null;
      setTimeout(function () { n.remove(); }, 300);
    }
    addEventListener("mc:added", function (e) {
      if (!box.hidden || !e.detail) return;
      if (nudgeEl) nudgeEl.remove();
      var model = e.detail.model;
      nudgeEl = el("button", "bot-nudge", C.addedNudge(model)); nudgeEl.type = "button";
      nudgeEl.addEventListener("click", function () { open(); });
      doc.body.appendChild(nudgeEl);
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (nudgeEl) nudgeEl.classList.add("show"); }); });
      setTimeout(hideNudge, 9000);
    });
    // once per visit, a moment after the visitor arrives, a one-line greeting beside the launcher (founder, 2026-12-23)
    var nudgeEl = null, seen;
    try { seen = sessionStorage.getItem("mc-chatpop"); } catch (_) {}
    if (seen) return;
    function pastBanner() { return (window.scrollY || 0) > (hero ? hero.offsetHeight : innerHeight) * 0.8; }
    var shown = false;
    function nudge() {
      if (shown || !box.hidden) return;
      shown = true;
      try { sessionStorage.setItem("mc-chatpop", "1"); } catch (_) {}
      var pm = $(".pp-model"); pm = pm ? pm.textContent.trim() : "";
      nudgeEl = el("button", "bot-nudge", pm ? C.nudgeModel(pm) : market ? C.nudgeAt(place) : C.nudge); nudgeEl.type = "button";
      nudgeEl.addEventListener("click", open);
      doc.body.appendChild(nudgeEl);
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (nudgeEl) nudgeEl.classList.add("show"); }); });
      setTimeout(hideNudge, 12000);
    }
    var t;
    function start() { t = setTimeout(nudge, 1200); }
    if (doc.prerendering) doc.addEventListener("prerenderingchange", start, {once: true}); else start();
    addEventListener("scroll", function onS() {
      var h = doc.documentElement.scrollHeight - innerHeight;
      if (h > 0 && (window.scrollY || 0) / h > 0.45) { clearTimeout(t); removeEventListener("scroll", onS); nudge(); }
    }, {passive: true});
  })();

  /* Product gallery: a thumbnail swaps the main picture */
  var gal = $("[data-gal]");
  if (gal) {
    var main = $("[data-gal-main]", gal);
    $$(".gal-t", gal).forEach(function (t) {
      t.addEventListener("click", function () {
        $$(".gal-t", gal).forEach(function (o) { o.removeAttribute("aria-current"); });
        t.setAttribute("aria-current", "true");
        main.classList.add("out");
        setTimeout(function () { main.src = t.getAttribute("data-src"); main.onload = function () { main.classList.remove("out"); }; }, reduce ? 0 : 120);
      });
    });
  }

  /* Catalogue: filter by type, outlet, market and finish; search; sort; the address keeps the filters */
  var cat = $("[data-catalog]");
  if (cat) {
    var grid = $("[data-cat-grid]", cat), cards = $$(".card", grid), countEl = $("[data-cat-count]"), empty = $("[data-cat-empty]", cat);
    var q = $("[data-cat-q]", cat), sortSel = $("[data-cat-sort]", cat), railEl = $(".rail", cat), fbtn = $("[data-filters-btn]", cat);
    var params = new URLSearchParams(location.search);
    var checks = $$(".rail input[type=checkbox]", cat);
    checks.forEach(function (c) { if ((params.get(c.name) || "").split(",").indexOf(c.value) > -1) c.checked = true; });
    if (q && params.get("q")) q.value = params.get("q");
    function chosen(name) { return checks.filter(function (c) { return c.name === name && c.checked; }).map(function (c) { return c.value; }); }
    function apply(push) {
      var types = chosen("type"), kinds = chosen("kind"), traps = chosen("trap"), rough = chosen("rough"), finish = chosen("finish");
      var text = (q && q.value || "").toLowerCase().replace(/[\s-]/g, ""), shown = 0;
      cards.forEach(function (c) {
        var ok = (!types.length || types.indexOf(c.dataset.group) > -1) &&
          (!traps.length || traps.some(function (t) { return c.dataset[t] === "1"; })) &&
          (!kinds.length || kinds.indexOf(c.dataset.kind) > -1) &&
          (!rough.length || rough.some(function (m) { return (c.dataset.rough || "").split("|").indexOf(m) > -1; })) &&
          (!finish.length || finish.indexOf(c.dataset.colour === "1" ? "colour" : "white") > -1) &&
          (!text || c.dataset.q.replace(/[\s-]/g, "").indexOf(text) > -1);
        c.hidden = !ok; if (ok) shown++;
      });
      if (countEl) countEl.textContent = shown;
      if (empty) empty.hidden = shown > 0;
      if (push) {
        var p = new URLSearchParams();
        ["type", "kind", "trap", "rough", "finish"].forEach(function (n) { var v = chosen(n); if (v.length) p.set(n, v.join(",")); });
        if (q && q.value.trim()) p.set("q", q.value.trim());
        history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : ""));
      }
    }
    function sortBy(how) {
      cards.sort(function (a, b) {
        return how === "model" ? a.querySelector("h3").textContent.localeCompare(b.querySelector("h3").textContent, "en", {numeric: true}) : a.dataset.rank - b.dataset.rank;
      }).forEach(function (c) { grid.appendChild(c); });
    }
    checks.forEach(function (c) { c.addEventListener("change", function () { apply(true); haptic(); }); });
    if (q) q.addEventListener("input", function () { apply(true); });
    if (sortSel) sortSel.addEventListener("change", function () { sortBy(sortSel.value); });
    var reset = $("[data-cat-reset]", cat);
    if (reset) reset.addEventListener("click", function () { checks.forEach(function (c) { c.checked = false; }); if (q) q.value = ""; apply(true); });
    if (fbtn && railEl) fbtn.addEventListener("click", function () {
      var open = railEl.classList.toggle("open"); fbtn.setAttribute("aria-expanded", String(open)); fbtn.textContent = open ? (FR ? "Voir les modèles" : "Show models") : (FR ? "Filtres" : "Filters");
    });
    apply(false);
  }

  /* Instant pages: a page starts loading when a finger or the pointer rests on its link, so it is ready on the tap.
     Chrome and Android use it; other browsers ignore it. WhatsApp, email and the quote form are never opened early. */
  if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) {
    var rules = doc.createElement("script");
    rules.type = "speculationrules";
    rules.textContent = JSON.stringify({prerender: [{
      where: {and: [{href_matches: "/*"}, {not: {href_matches: "/wholesale/*"}}, {not: {href_matches: "/downloads/*"}},
                    {not: {selector_matches: "[data-wa], [download], [rel~=nofollow]"}}]},
      eagerness: "moderate"}]});
    doc.head.appendChild(rules);
  }

  /* The photo you tap on a product card moves into place on the product page (browsers with view transitions) */
  var tapped = null;
  doc.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".card a, .cats a");
    tapped = a ? $("img", a.closest(".card, li") || a) : null;
  }, true);
  addEventListener("pageswap", function (e) {
    if (e.viewTransition && tapped) tapped.style.viewTransitionName = "product-photo";
  });
})();
