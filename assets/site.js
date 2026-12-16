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
    hello: "Bonjour MaxCeramic, j'importe des sanitaires et je souhaite un devis.", list: "Ma liste :", port: "Port : ",
    none: "Aucun modèle pour l'instant", models: function (n) { return n + (n === 1 ? " modèle" : " modèles") + ", 40HQ mixte"; },
    cat: "Du catalogue", units: "Unités", unitsOf: "Unités de ", remove: "Retirer ",
    need: "Indiquez votre nom, votre pays et votre port, pour que nous chiffrions la livraison.",
    mail: ["Bonjour MaxCeramic,", "Nom : ", "Société : ", "Pays et port : ", "Je suis : ", "Modèles et quantités :", "Merci de m'envoyer les prix, la taille des cartons et le plan de chargement.", "Demande de devis de "],
    nofind: "Aucun modèle trouvé. Envoyez-nous le numéro sur WhatsApp, nous vérifions."
  } : {
    hello: "Hello MaxCeramic, I import sanitary ware and would like a quote.", list: "My list:", port: "Port: ",
    none: "No models yet", models: function (n) { return n + (n === 1 ? " model" : " models") + ", 40HQ mixed"; },
    cat: "From the catalogue", units: "Units", unitsOf: "Units of ", remove: "Remove ",
    need: "Add your name and your country and port, so we can quote delivery.",
    mail: ["Hello MaxCeramic,", "Name: ", "Company: ", "Country and port: ", "I am: ", "Models and quantities:", "Please send prices, carton sizes and loading.", "Quote request from "],
    nofind: "No model found. Send us the number on WhatsApp and we will check."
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

  /* Languages as flags (founder, 2026-12-16): one flag in the header opens all seven; each goes to the same page in that
     language where one exists (the page's hreflang links), otherwise to that language's homepage. Without JavaScript the
     plain "Français" / "English" link stays. */
  (function langFlags() {
    var bar = $(".top-bar"), old = $(".top-lang");
    if (!bar) return;
    var F = {
      en: '<rect width="60" height="40" fill="#012169"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" stroke-width="3"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="12"/><path d="M30 0V40M0 20H60" stroke="#C8102E" stroke-width="7"/>',
      fr: '<rect width="20" height="40" fill="#0055A4"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#EF4135"/>',
      es: '<rect width="60" height="40" fill="#AA151B"/><rect y="10" width="60" height="20" fill="#F1BF00"/>',
      pt: '<rect width="60" height="40" fill="#DA291C"/><rect width="24" height="40" fill="#046A38"/><circle cx="24" cy="20" r="7" fill="#FFE900"/>',
      ar: '<rect width="60" height="40" fill="#006C35"/><rect x="14" y="25" width="32" height="2.5" fill="#fff"/><rect x="18" y="12" width="24" height="7" rx="2" fill="#fff" opacity=".9"/>',
      pl: '<rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#DC143C"/>',
      "zh-CN": '<rect width="60" height="40" fill="#DE2910"/><path fill="#FFDE00" d="M10 6l2.35 7.24h7.6l-6.15 4.47 2.35 7.24L10 20.48l-6.15 4.47 2.35-7.24L.05 13.24h7.6zM20 3l.7 2.2h2.3l-1.85 1.35.7 2.2L20 7.4l-1.85 1.35.7-2.2L17 5.2h2.3zM24 8l.7 2.2h2.3l-1.85 1.35.7 2.2L24 12.4l-1.85 1.35.7-2.2L21 10.2h2.3zM24 15l.7 2.2h2.3l-1.85 1.35.7 2.2L24 19.4l-1.85 1.35.7-2.2L21 17.2h2.3zM20 20l.7 2.2h2.3l-1.85 1.35.7 2.2L20 24.4l-1.85 1.35.7-2.2L17 22.2h2.3z"/>'
    };
    var L = [["en", "English", ""], ["fr", "Français", "fr/"], ["es", "Español", "es/"], ["pt", "Português", "pt/"],
             ["ar", "العربية", "ar/"], ["pl", "Polski", "pl/"], ["zh-CN", "中文", "zh-CN/"]];
    function flag(code) { return '<svg class="flag" viewBox="0 0 60 40" aria-hidden="true">' + F[code] + '</svg>'; }
    var lang = (root.lang || "en").toLowerCase();
    var cur = lang.indexOf("zh") === 0 ? "zh-CN" : lang.slice(0, 2);
    if (!F[cur]) cur = "en";
    var alt = {};
    $$('link[rel="alternate"][hreflang]').forEach(function (l) {
      var h = l.getAttribute("hreflang");
      if (h !== "x-default") alt[h] = (l.getAttribute("href") || "").replace(/^https?:\/\/[^/]+\//, "");
    });
    var box = doc.createElement("details"); box.className = "langs";
    var curName = L.filter(function (x) { return x[0] === cur; })[0][1];
    box.innerHTML = '<summary>' + flag(cur) + '<span class="langs-code"></span></summary><ul></ul>';
    $("summary", box).setAttribute("aria-label", "Language: " + curName);
    $(".langs-code", box).textContent = cur === "zh-CN" ? "中文" : cur.toUpperCase();
    var ul = $("ul", box);
    L.forEach(function (x) {
      var li = doc.createElement("li"), a = doc.createElement("a");
      var path = alt[x[0]] !== undefined ? alt[x[0]] : x[2];
      a.setAttribute("href", (BASE + path) || "./");
      a.setAttribute("hreflang", x[0]); a.setAttribute("lang", x[0]);
      if (x[0] === cur) a.setAttribute("aria-current", "true");
      a.innerHTML = flag(x[0]); a.appendChild(doc.createTextNode(x[1]));
      li.appendChild(a); ul.appendChild(li);
    });
    if (old) old.replaceWith(box);
    else { var side = $(".top-side", bar) || bar; side.insertBefore(box, side.firstChild); }
    doc.addEventListener("click", function (e) { if (box.open && !box.contains(e.target)) box.open = false; });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.open) { box.open = false; $("summary", box).focus(); } });
  })();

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

  /* Quote list: the counter in the header, the container box, and every WhatsApp link carry the same list */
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
    if (!f.name.value.trim() || !f.port.value.trim()) {
      err.textContent = T.need;
      (f.name.value.trim() ? f.port : f.name).focus(); return;
    }
    err.textContent = "";
    var M = T.mail, lines = [M[0], "", M[1] + f.name.value.trim()];
    if (f.company.value.trim()) lines.push(M[2] + f.company.value.trim());
    lines.push(M[3] + f.port.value.trim(), M[4] + f.role.value);
    if (f.models.value.trim()) lines.push("", M[5], f.models.value.trim());
    lines.push("", M[6]);
    var text = lines.join("\n");
    haptic();
    if (via === "mail") location.href = "mailto:sales@maxceramic.com?subject=" + encodeURIComponent(T.mail[7] + (f.company.value.trim() || f.name.value.trim())) + "&body=" + encodeURIComponent(text);
    else window.open(waHref(WA_MAIN, text), "_blank", "noopener");
  });

  /* The time in Chaozhou, so a buyer in Lagos knows if it is a good moment to call */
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
  /* A note from Michael Wu, once per visit, drawn like a WhatsApp chat: after 15 seconds or halfway down the page, never over the banner
     (founder, 2026-12-03 "chat with us on WhatsApp"; the WhatsApp look approved 2026-12-12). No vibration: it can open during a scroll. */
  (function chatPop() {
    var seen; try { seen = sessionStorage.getItem("mc-chatpop"); } catch (_) {}
    if (seen) return;
    var model = $(".pp-model"); model = model ? model.textContent.trim() : "";
    var msg = FR ? (model ? "Envoyez-moi votre port : je vous réponds avec le prix du " + model + " livré là-bas."
                          : "Envoyez-moi votre port et les modèles voulus : je vous réponds avec les prix livrés à votre port.")
                 : (model ? "Send me your port and I will reply with the price of the " + model + " delivered there."
                          : "Send me your port and the models you want, and I will reply with prices delivered there.");
    var shown = false;
    // never on top of the banner: while the first screen is still in view, wait until the visitor scrolls past it
    function pastBanner() { return (window.scrollY || 0) > (hero ? hero.offsetHeight : innerHeight) * 0.8; }
    function show() {
      if (shown) return;
      if (!pastBanner()) { addEventListener("scroll", function onP() { if (pastBanner()) { removeEventListener("scroll", onP); show(); } }, {passive: true}); return; }
      shown = true;
      try { sessionStorage.setItem("mc-chatpop", "1"); } catch (_) {}
      var box = doc.createElement("aside");
      box.className = "chatpop"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", FR ? "Discuter sur WhatsApp" : "Chat on WhatsApp");
      box.innerHTML = '<div class="chatpop-h"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg><div><strong>Michael Wu</strong><small></small></div><button type="button" class="chatpop-x"></button></div>' +
        '<div class="chatpop-b"><p></p></div><a class="btn" data-wa rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg></a>';
      $("small", box).textContent = FR ? "Responsable export, sur WhatsApp" : "Overseas manager, on WhatsApp";
      $(".chatpop-x", box).textContent = "×"; $(".chatpop-x", box).setAttribute("aria-label", FR ? "Fermer" : "Close");
      $(".chatpop-b p", box).textContent = msg;
      var a = $("a", box); a.appendChild(doc.createTextNode(FR ? "Discuter sur WhatsApp" : "Chat with us on WhatsApp"));
      a.href = waHref(WA_MAIN, model ? (FR ? "Bonjour Michael, je voudrais le prix du " : "Hello Michael, I would like the price of the ") + model + (FR ? ". Port : " : ". Port: ")
                                     : (FR ? "Bonjour Michael, mes modèles et mon port : " : "Hello Michael, my models and port: "));
      doc.body.appendChild(box);
      if (floatWa) floatWa.classList.add("hide");
      requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("show"); }); });
      $(".chatpop-x", box).addEventListener("click", function () {
        box.classList.remove("show"); if (floatWa) floatWa.classList.remove("hide");
        setTimeout(function () { box.remove(); }, 320);
      });
    }
    var t;
    // a page opened ahead of the tap (see "Instant pages" below) starts its 15 seconds only once it is shown
    function start() { t = setTimeout(show, 15000); }
    if (doc.prerendering) doc.addEventListener("prerenderingchange", start, {once: true}); else start();
    addEventListener("scroll", function onS() {
      var h = doc.documentElement.scrollHeight - innerHeight;
      if (h > 0 && (window.scrollY || 0) / h > 0.45) { clearTimeout(t); removeEventListener("scroll", onS); show(); }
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
