/*
 * MaxCeramic shared browser-side buyer list.
 *
 * - Enhances product references; no contact or payment information is stored.
 * - Reads both legacy quote keys and writes both for compatibility with RFQ.
 * - Supports a safe ordinary <a href="...?model=..."> fallback when storage fails.
 * - No backend call, analytics tracking or checkout.
 */
(function () {
  "use strict";
  var KEY = "maxceramic-wholesale-model-draft";
  var LEGACY = "maxceramic-rfq";
  var LIMIT = 30;
  var script = document.currentScript;
  var quoteUrl = (script && script.getAttribute("data-quote-url")) || "wholesale/mixed-container";
  var host, trigger, drawer, backdrop, itemsHost, total, note, priorFocus;
  var lang = (script && script.getAttribute("data-language")) ||
    (document.documentElement && document.documentElement.lang) || "en";
  var french = /^fr(?:-|$)/i.test(lang);
  function t(en, fr) { return french ? fr : en; }
  var IN_LIST = {es: "En su lista ✓", pt: "Na sua lista ✓", pl: "Na liście ✓", ar: "في قائمتك ✓", zh: "已加入清单 ✓"};

  function storageWorks() {
    try {
      var probe = "__maxceramic_cart_probe";
      localStorage.setItem(probe, "1");
      localStorage.removeItem(probe);
      return true;
    } catch (_) { return false; }
  }
  function source(key) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
  }
  function normalize(value) {
    return String(value || "").trim().toLocaleLowerCase("en");
  }
  function modelName(value) {
    return typeof value === "string" ? value.trim().slice(0, 150) : "";
  }
  function goodQty(value) {
    if (value === null || value === undefined || String(value).trim() === "") return "";
    var n = Number(value);
    return Number.isInteger(n) && n > 0 && n <= 999999 ? String(n) : "";
  }
  function productSpec(value) {
    return typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 240) : "";
  }
  function list() {
    var results = [];
    var seen = Object.create(null);
    source(KEY).concat(source(LEGACY)).forEach(function (item) {
      if (!item || typeof item.model !== "string") return;
      var model = modelName(item.model);
      var id = normalize(model);
      if (!model) return;
      if (Object.prototype.hasOwnProperty.call(seen, id)) {
        var previous = results[seen[id]];
        if (!previous.spec) previous.spec = productSpec(item.spec);
        if (!previous.qty) previous.qty = goodQty(item.qty);
        return;
      }
      seen[id] = results.length;
      results.push({model: model, qty: goodQty(item.qty), spec: productSpec(item.spec)});
    });
    return results.slice(0, LIMIT);
  }
  function save(rows, skipRender) {
    if (!storageWorks()) return false;
    var clean = rows.slice(0, LIMIT).map(function (row) {
      return {model: modelName(row.model), qty: goodQty(row.qty), spec: productSpec(row.spec)};
    }).filter(function (row) { return row.model; });
    try {
      localStorage.setItem(KEY, JSON.stringify(clean));
      localStorage.setItem(LEGACY, JSON.stringify(clean.map(function (row) {
        return {model: row.model, type: "Catalogue reference", spec: row.spec};
      })));
      if (!skipRender) render();
      return true;
    } catch (_) { return false; }
  }
  function add(model) {
    var name;
    try { name = modelName(decodeURIComponent(model)); }
    catch (_) { name = modelName(model); }
    if (!name) return {ok: false, reason: "invalid"};
    var rows = list();
    if (rows.some(function (r) { return normalize(r.model) === normalize(name); })) {
      return {ok: true, added: false, reason: "already"};
    }
    if (rows.length >= LIMIT) return {ok: false, reason: "limit"};
    rows.push({model: name, qty: "", spec: ""});
    return save(rows) ? {ok: true, added: true} : {ok: false, reason: "storage"};
  }
  function remove(model) {
    var rows = list().filter(function (row) { return normalize(row.model) !== normalize(model); });
    return save(rows);
  }
  function quantity(model, qty) {
    var next = goodQty(qty);
    var rows = list();
    var item = rows.find(function (row) { return normalize(row.model) === normalize(model); });
    if (!item) return false;
    item.qty = next;
    return save(rows, true);
  }
  function specification(model, value) {
    var rows = list();
    var item = rows.find(function (row) { return normalize(row.model) === normalize(model); });
    if (!item) return false;
    item.spec = productSpec(value);
    return save(rows, true);
  }
  function clear() { return save([]); }
  function announce(message) {
    if (note) note.textContent = message || "";
  }

  function makeRow(item) {
    var li = document.createElement("li");
    li.className = "mc-cart-row";
    var copy = document.createElement("div");
    copy.className = "mc-cart-row-meta";
    var model = document.createElement("strong");
    model.textContent = item.model;
    var caption = document.createElement("small");
    caption.textContent = t("Current price and specifications confirmed by sales", "Prix et caractéristiques confirmés lors du devis");
    copy.appendChild(model); copy.appendChild(caption);
    var controls = document.createElement("div");
    controls.className = "mc-cart-row-controls";
    var qty = document.createElement("input");
    qty.type = "number";
    qty.min = "1"; qty.max = "999999"; qty.step = "1";
    qty.inputMode = "numeric";
    qty.placeholder = t("Units", "Unités");
    qty.value = item.qty;
    qty.setAttribute("aria-label", t("Estimated units for ", "Quantité estimée pour ") + item.model);
    qty.addEventListener("change", function () {
      if (qty.value.trim() && !goodQty(qty.value)) {
        announce(t("Enter a whole number from 1 to 999999, or leave quantity empty.", "Indiquez un nombre entier de 1 à 999999, ou laissez ce champ vide."));
        qty.value = item.qty;
        return;
      }
      if (quantity(item.model, qty.value)) {
        item.qty = goodQty(qty.value);
        announce(t("Estimated quantity saved.", "Quantité estimée enregistrée."));
      }
      else announce(t("Browser storage unavailable. Open the quote directly.", "Stockage indisponible. Ouvrez directement la demande de devis."));
    });
    var del = document.createElement("button");
    del.type = "button"; del.textContent = t("Remove", "Retirer");
    del.className = "mc-cart-remove";
    del.setAttribute("aria-label", t("Remove ", "Retirer ") + item.model);
    del.addEventListener("click", function () {
      if (remove(item.model)) announce(item.model + t(" removed.", " retiré."));
    });
    controls.appendChild(qty); controls.appendChild(del);
    var specWrap = document.createElement("div");
    specWrap.className = "mc-cart-spec";
    var label = document.createElement("label");
    label.textContent = t("Configuration / finish / packing (optional)", "Configuration / finition / emballage (facultatif)");
    var spec = document.createElement("input");
    spec.type = "text";
    spec.maxLength = 240;
    spec.value = item.spec || "";
    spec.placeholder = t("e.g. S-trap 300 mm, OEM carton", "Ex. sortie S 300 mm, carton OEM");
    spec.id = "mc-cart-spec-" + Math.random().toString(36).slice(2);
    label.htmlFor = spec.id;
    spec.addEventListener("change", function () {
      if (specification(item.model, spec.value)) announce(t("Product requirements saved.", "Préférences produit enregistrées."));
      else announce(t("Could not save requirements.", "Impossible d'enregistrer les préférences."));
    });
    specWrap.appendChild(label);
    specWrap.appendChild(spec);
    li.appendChild(copy); li.appendChild(controls); li.appendChild(specWrap);
    return li;
  }
  function render() {
    if (!trigger || !itemsHost) return;
    var rows = list();
    var n = rows.length;
    trigger.hidden = n === 0;
    trigger.querySelector("[data-mc-count]").textContent = String(n);
    total.textContent = n + (n === 1 ? t(" model reference", " référence") : t(" model references", " références"));
    itemsHost.replaceChildren();
    rows.forEach(function (row) { itemsHost.appendChild(makeRow(row)); });
    var empty = drawer.querySelector("[data-mc-empty]");
    empty.hidden = n > 0;
    var checkout = drawer.querySelector("[data-mc-to-quote]");
    checkout.textContent = n ? t("Continue to quote", "Continuer vers le devis") : t("Start a quote", "Commencer un devis");
    // Update static CTAs from other script-powered product listings in this tab.
    document.querySelectorAll("[data-cart-add]").forEach(function (link) {
      var name = link.getAttribute("data-cart-add") || "";
      var present = rows.some(function (row) { return normalize(row.model) === normalize(decodeSafe(name)); });
      link.classList.toggle("mc-cart-added", present);
      link.setAttribute("aria-label", present ? decodeSafe(name) + t(" is in your buying list", " est dans votre sélection") : t("Add ", "Ajouter ") + decodeSafe(name) + t(" to your buying list", " à votre sélection"));
      if (link.hasAttribute("data-mc-label")) {
        // keep the page's own wording for "+ Add" (Spanish, Arabic, Chinese pages are written in their language)
        if (!link.hasAttribute("data-mc-out")) link.setAttribute("data-mc-out", link.textContent);
        link.textContent = present ? (IN_LIST[lang.slice(0, 2).toLowerCase()] || t("In your list ✓", "Déjà ajouté ✓")) : link.getAttribute("data-mc-out");
      }
    });
  }
  function decodeSafe(input) {
    try { return decodeURIComponent(input); } catch (_) { return input; }
  }
  function open() {
    if (!drawer || !backdrop) return;
    priorFocus = document.activeElement;
    drawer.hidden = false; backdrop.hidden = false;
    document.body.classList.add("mc-cart-open");
    trigger.setAttribute("aria-expanded", "true");
    drawer.querySelector("[data-mc-close]").focus();
    announce("");
  }
  function close() {
    if (!drawer) return;
    drawer.hidden = true; backdrop.hidden = true;
    document.body.classList.remove("mc-cart-open");
    trigger.setAttribute("aria-expanded", "false");
    if (priorFocus && typeof priorFocus.focus === "function") priorFocus.focus();
  }
  function mount() {
    if (!document.body || document.getElementById("mc-cart-layer")) return;
    host = document.createElement("div"); host.id = "mc-cart-layer";
    host.innerHTML = '<button class="mc-cart-trigger" type="button" hidden aria-haspopup="dialog" aria-controls="mc-cart-panel" aria-expanded="false"><span class="mc-cart-symbol" aria-hidden="true">▣</span><span>Buying list</span><span class="mc-cart-count" data-mc-count>0</span></button>' +
      '<div class="mc-cart-backdrop" hidden data-mc-backdrop></div>' +
      '<aside class="mc-cart-panel" id="mc-cart-panel" role="dialog" aria-modal="true" aria-labelledby="mc-cart-title" hidden><header class="mc-cart-header"><div><span class="mc-cart-eyebrow">MAXCERAMIC / WHOLESALE</span><h2 id="mc-cart-title">Your buying list.</h2><p data-mc-total></p></div><button class="mc-cart-close" type="button" aria-label="Close buying list" data-mc-close>×</button></header><p class="mc-cart-instructions">Combine model references before requesting a quote. Quantities are optional until confirmed.</p><ul class="mc-cart-items" data-mc-items></ul><p class="mc-cart-empty" data-mc-empty>No models selected yet. Explore the product catalogue to start.</p><div class="mc-cart-actions"><a data-mc-to-quote class="mc-cart-quote">Continue to quote</a><button type="button" class="mc-cart-clear" data-mc-clear>Clear list</button></div><p class="mc-cart-privacy">Model references, quantities and product preferences stay on this device. No company or contact information is saved.</p><p class="mc-cart-live" aria-live="polite" data-mc-note></p></aside>';
    document.body.appendChild(host);
    if (french) {
      var labels = [
        [".mc-cart-trigger span:nth-child(2)", "Sélection"],
        ["#mc-cart-title", "Votre sélection."],
        [".mc-cart-instructions", "Regroupez les références avant de demander un devis. Les quantités restent facultatives."],
        [".mc-cart-empty", "Aucun modèle sélectionné. Explorez notre catalogue pour commencer."],
        [".mc-cart-clear", "Effacer"],
        [".mc-cart-privacy", "Références, quantités et préférences produit enregistrées uniquement sur cet appareil. Aucune coordonnée personnelle."]
      ];
      labels.forEach(function (pair) { var el = host.querySelector(pair[0]); if (el) el.textContent = pair[1]; });
      var x = host.querySelector("[data-mc-close]"); if (x) x.setAttribute("aria-label", "Fermer la sélection");
    }
    trigger = host.querySelector(".mc-cart-trigger");
    drawer = host.querySelector(".mc-cart-panel");
    backdrop = host.querySelector(".mc-cart-backdrop");
    itemsHost = host.querySelector("[data-mc-items]");
    total = host.querySelector("[data-mc-total]");
    note = host.querySelector("[data-mc-note]");
    drawer.querySelector("[data-mc-to-quote]").href = quoteUrl;
    trigger.addEventListener("click", open);
    backdrop.addEventListener("click", close);
    drawer.querySelector("[data-mc-close]").addEventListener("click", close);
    drawer.querySelector("[data-mc-clear]").addEventListener("click", function () {
      if (clear()) announce(t("Buying list cleared on this device.", "Sélection effacée sur cet appareil."));
    });
    drawer.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var focusables = Array.from(drawer.querySelectorAll("a,button,input")).filter(function (node) {
        return !node.disabled && !node.hidden;
      });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    render();
  }

  document.addEventListener("click", function (event) {
    var addTarget = event.target.closest && event.target.closest("[data-cart-add]");
    if (!addTarget) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    var model = addTarget.getAttribute("data-cart-add");
    var result = add(model);
    if (result.ok) {
      event.preventDefault();
      announce(result.added ? decodeSafe(model) + t(" added to your list.", " ajouté à votre sélection.") : decodeSafe(model) + t(" is already selected.", " est déjà sélectionné."));
      if (!result.added) open();
    } else if (result.reason === "limit") {
      event.preventDefault();
      open(); announce(t("Maximum 30 models per request. Review your list or start a separate quote.", "Maximum 30 références par demande. Vérifiez votre sélection ou créez un autre devis."));
    }
    // If storage is disabled, do not intercept anchors; their ?model= fallback still works.
  });
  document.addEventListener("keydown", function (event) { if (event.key === "Escape" && drawer && !drawer.hidden) close(); });
  window.addEventListener("pageshow", render);
  window.addEventListener("storage", function (event) { if (event.key === KEY || event.key === LEGACY) render(); });
  window.MaxCeramicBuyerList = {list:list, add:add, remove:remove, quantity:quantity, specification:specification, clear:clear, refresh:render, open:open};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
