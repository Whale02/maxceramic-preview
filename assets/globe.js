/* The globe on the homepage: the earth from NASA's Blue Marble (public domain), our factory in China, and a shipping route
   to each of the 60 countries we have sold to (family catalogues 2017 and 2018, and Panama; founder, 2026-12-23).
   Loaded by assets/site.js only when the section comes near the screen.
   Motion means something: each route draws once, then containers (green dots) keep moving along the routes; the globe turns a full circle so every market comes into view, and can be dragged.
   With reduced motion the globe stands still with every route drawn. If the earth picture fails, land is drawn from
   Natural Earth 1:110m (world-atlas). */
(function () {
  "use strict";
  var box = document.querySelector("[data-globe]");
  if (!box || !window.d3) return;
  var canvas = box.querySelector("canvas"), ctx = canvas.getContext("2d");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FR = (document.documentElement.lang || "").slice(0, 2) === "fr";
  var FACTORY = {name: FR ? "Chine" : "China", at: [116.62, 23.66]};
  // the markets on the family catalogues (2017, 2018) and Panama (founder, 2026-12-23); first in the list are labelled first
  var PORTS = [
    {at: [3.39, 6.45], en: "Nigeria", fr: "Nigeria"},
    {at: [0.02, 5.64], en: "Ghana", fr: "Ghana"},
    {at: [-118.2, 33.77], en: "United States", fr: "États-Unis"},
    {at: [-79.55, 8.95], en: "Panama", fr: "Panama"},
    {at: [-58.37, -34.6], en: "Argentina", fr: "Argentine"},
    {at: [-4.03, 5.3], en: "Côte d'Ivoire", fr: "Côte d’Ivoire"},
    {at: [1.23, 6.13], en: "Togo", fr: "Togo"},
    {at: [2.42, 6.36], en: "Benin", fr: "Bénin"},
    {at: [-17.44, 14.69], en: "Senegal", fr: "Sénégal"},
    {at: [9.7, 4.05], en: "Cameroon", fr: "Cameroun"},
    {at: [-16.58, 13.45], en: "Gambia", fr: "Gambie"},
    {at: [-13.23, 8.48], en: "Sierra Leone", fr: "Sierra Leone"},
    {at: [-8.0, 12.64], en: "Mali", fr: "Mali"},
    {at: [-1.52, 12.37], en: "Burkina Faso", fr: "Burkina Faso"},
    {at: [13.23, -8.84], en: "Angola", fr: "Angola"},
    {at: [13.45, -5.82], en: "Congo", fr: "Congo"},
    {at: [39.67, -4.04], en: "Kenya", fr: "Kenya"},
    {at: [39.28, -6.8], en: "Tanzania", fr: "Tanzanie"},
    {at: [32.58, 0.35], en: "Uganda", fr: "Ouganda"},
    {at: [38.74, 9.03], en: "Ethiopia", fr: "Éthiopie"},
    {at: [37.22, 19.6], en: "Sudan", fr: "Soudan"},
    {at: [13.19, 32.89], en: "Libya", fr: "Libye"},
    {at: [3.06, 36.75], en: "Algeria", fr: "Algérie"},
    {at: [-123.1, 49.28], en: "Canada", fr: "Canada"},
    {at: [-75.5, 10.4], en: "Colombia", fr: "Colombie"},
    {at: [-69.9, 18.47], en: "Dominican Republic", fr: "Rép. dominicaine"},
    {at: [-58.16, 6.8], en: "Guyana", fr: "Guyana"},
    {at: [-46.33, -23.96], en: "Brazil", fr: "Brésil"},
    {at: [39.17, 21.49], en: "Saudi Arabia", fr: "Arabie saoudite"},
    {at: [55.27, 25.2], en: "UAE", fr: "Émirats"},
    {at: [58.4, 23.6], en: "Oman", fr: "Oman"},
    {at: [47.98, 29.37], en: "Kuwait", fr: "Koweït"},
    {at: [47.95, 30.03], en: "Iraq", fr: "Irak"},
    {at: [35.0, 29.53], en: "Jordan", fr: "Jordanie"},
    {at: [35.5, 33.89], en: "Lebanon", fr: "Liban"},
    {at: [72.88, 19.08], en: "India", fr: "Inde"},
    {at: [67.0, 24.86], en: "Pakistan", fr: "Pakistan"},
    {at: [91.8, 22.33], en: "Bangladesh", fr: "Bangladesh"},
    {at: [79.86, 6.93], en: "Sri Lanka", fr: "Sri Lanka"},
    {at: [73.51, 4.18], en: "Maldives", fr: "Maldives"},
    {at: [106.7, 10.78], en: "Vietnam", fr: "Vietnam"},
    {at: [100.5, 13.75], en: "Thailand", fr: "Thaïlande"},
    {at: [106.85, -6.2], en: "Indonesia", fr: "Indonésie"},
    {at: [1.35, 51.96], en: "United Kingdom", fr: "Royaume-Uni"},
    {at: [9.99, 53.55], en: "Germany", fr: "Allemagne"},
    {at: [30.3, 59.94], en: "Russia", fr: "Russie"},
    {at: [30.73, 46.48], en: "Ukraine", fr: "Ukraine"},
    {at: [20.46, 44.82], en: "Serbia", fr: "Serbie"},
    {at: [19.45, 41.32], en: "Albania", fr: "Albanie"},
    {at: [151.2, -33.87], en: "Australia", fr: "Australie"},
    {at: [174.76, -36.85], en: "New Zealand", fr: "Nouvelle-Zélande"}
  ];
  var ROUTE = "rgba(255,255,255,.5)", DOT = "#fff", GREEN = "#0a6840", TEXT = "#fff", HALO = "rgba(4,16,30,.85)";
  var TILT = -12, rot = [-50, TILT], t0 = null, w = 0, h = 0, dpr = 1;
  var proj = d3.geoOrthographic().clipAngle(90).precision(0.6);
  var path = d3.geoPath(proj, ctx);
  var routes = PORTS.map(function (p, i) {
    var steps = d3.range(0, 1.0001, 0.01).map(d3.geoInterpolate(FACTORY.at, p.at));
    return {port: p, coords: steps, delay: 300 + i * 40, speed: 5200 + (i % 4) * 900, phase: (i * 0.37) % 1};
  });

  /* The earth: each frame looks up the picture's pixel under every pixel of the disc. The look-up table depends only on
     the tilt, so turning the globe costs one addition per pixel. */
  var tex = null, TW = 0, TH = 0, R = 0, off = null, octx = null, img = null, buf = null;
  var colBase = null, rowOff = null, inside = null, tableTilt = null;
  function buildTable() {
    var n = R * R, phi = -rot[1] * Math.PI / 180, sp = Math.sin(phi), cp = Math.cos(phi);
    colBase = new Float32Array(n); rowOff = new Int32Array(n); inside = new Uint8Array(n);
    for (var j = 0; j < R; j++) for (var i = 0; i < R; i++) {
      var u = (i + 0.5) / R * 2 - 1, v = 1 - (j + 0.5) / R * 2, q = u * u + v * v, k = j * R + i;
      if (q >= 1) continue;
      var z = Math.sqrt(1 - q);
      var lat = Math.asin(Math.max(-1, Math.min(1, z * sp + v * cp)));
      var lon = Math.atan2(u, z * cp - v * sp);
      inside[k] = 1;
      colBase[k] = (lon / (2 * Math.PI)) * TW;
      rowOff[k] = Math.min(TH - 1, Math.max(0, Math.floor((0.5 - lat / Math.PI) * TH))) * TW;
    }
    tableTilt = rot[1];
  }
  function paintEarth() {
    if (tableTilt !== rot[1]) buildTable();
    var shift = ((-rot[0] + 180) / 360) * TW, n = R * R;
    for (var k = 0; k < n; k++) {
      if (!inside[k]) { buf[k] = 0; continue; }
      var c = (colBase[k] + shift) | 0; c %= TW; if (c < 0) c += TW;
      buf[k] = tex[rowOff[k] + c];
    }
    octx.putImageData(img, 0, 0);
  }
  function setupEarth(image) {
    var c = document.createElement("canvas"); c.width = image.naturalWidth; c.height = image.naturalHeight;
    var cx = c.getContext("2d"); cx.drawImage(image, 0, 0);
    TW = c.width; TH = c.height; tex = new Uint32Array(cx.getImageData(0, 0, TW, TH).data.buffer);
    sizeEarth();
  }
  function sizeEarth() {
    if (!tex) return;
    R = Math.max(200, Math.min(560, Math.round(w * dpr * 0.8)));
    off = document.createElement("canvas"); off.width = R; off.height = R; octx = off.getContext("2d");
    img = octx.createImageData(R, R); buf = new Uint32Array(img.data.buffer); tableTilt = null;
  }

  function size() {
    var r = box.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.width;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    proj.translate([w / 2, h / 2]).scale(w / 2 - 14);
    sizeEarth();
  }
  function visible(at) { return d3.geoDistance(at, [-rot[0], -rot[1]]) < Math.PI / 2 - 0.02; }
  function label(text, x, y, align) {
    ctx.textAlign = align; ctx.lineJoin = "round"; ctx.lineWidth = 4; ctx.strokeStyle = HALO;
    ctx.strokeText(text, x, y); ctx.fillStyle = TEXT; ctx.fillText(text, x, y); ctx.textAlign = "left";
  }
  var land = null;
  function draw(now) {
    if (t0 === null) t0 = now;
    var t = now - t0, r = w / 2 - 14, cx = w / 2, cy = h / 2;
    proj.rotate(rot);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (tex) {
      paintEarth();
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      ctx.drawImage(off, cx - r, cy - r, 2 * r, 2 * r);
    } else {
      ctx.beginPath(); path({type: "Sphere"}); ctx.fillStyle = "#0b2a4a"; ctx.fill();
      if (land) { ctx.beginPath(); path(land); ctx.fillStyle = "#4f6b45"; ctx.fill(); }
    }
    // routes
    ctx.lineWidth = 1; ctx.strokeStyle = ROUTE; ctx.lineCap = "round";
    // only routes whose market is on this side of the globe (founder, 2026-12-23: a line to a hidden point confuses)
    routes.forEach(function (rt) {
      var k = reduce ? 1 : Math.max(0, Math.min(1, (t - rt.delay) / 1800));
      if (k <= 0 || !visible(rt.port.at)) return;
      k = 1 - Math.pow(1 - k, 3);
      ctx.beginPath(); path({type: "LineString", coordinates: rt.coords.slice(0, Math.max(2, Math.round(rt.coords.length * k)))}); ctx.stroke();
    });
    // containers on their way, once a route is drawn
    if (!reduce) routes.forEach(function (rt) {
      if (t < rt.delay + 1800 || !visible(rt.port.at)) return;
      var f = ((t - rt.delay - 1800) / rt.speed + rt.phase) % 1, at = rt.coords[Math.floor(f * (rt.coords.length - 1))];
      if (!visible(at)) return;
      var p = proj(at);
      ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, 2 * Math.PI); ctx.fillStyle = GREEN; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = "#fff"; ctx.stroke();
    });
    // markets: a dot for each, a name wherever it does not run into another name
    ctx.font = "600 12px 'Libre Franklin', system-ui, sans-serif";
    var boxes = [], f0 = visible(FACTORY.at) ? proj(FACTORY.at) : null;
    if (f0) boxes.push([f0[0] - 70, f0[1] - 28, f0[0] - 4, f0[1] - 4]);
    function free(b) { for (var i = 0; i < boxes.length; i++) { var o = boxes[i]; if (b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) return false; } return true; }
    routes.forEach(function (rt) {
      var k = reduce ? 1 : (t - rt.delay) / 1800;
      if (k < 1 || !visible(rt.port.at)) return;
      var p = proj(rt.port.at);
      ctx.beginPath(); ctx.arc(p[0], p[1], 2.8, 0, 2 * Math.PI); ctx.fillStyle = DOT; ctx.fill();
      if (w < 260) return;
      var name = FR ? rt.port.fr : rt.port.en, tw = ctx.measureText(name).width, tries = [[6, 4, "left"], [-6, 4, "right"], [0, -9, "center"], [0, 17, "center"]];
      for (var i = 0; i < tries.length; i++) {
        var x = p[0] + tries[i][0], y = p[1] + tries[i][1], al = tries[i][2];
        var x0 = al === "left" ? x : al === "right" ? x - tw : x - tw / 2, b = [x0 - 2, y - 11, x0 + tw + 2, y + 3];
        if (b[0] < 4 || b[2] > w - 4 || !free(b)) continue;
        boxes.push(b); label(name, x, y, al); break;
      }
    });
    // the factory
    if (visible(FACTORY.at)) {
      var f = proj(FACTORY.at);
      ctx.beginPath(); ctx.arc(f[0], f[1], 6, 0, 2 * Math.PI); ctx.fillStyle = GREEN; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
      ctx.font = "700 15px 'Libre Franklin', system-ui, sans-serif";
      label(FACTORY.name, f[0] - 10, f[1] - 10, "right");
    }
  }
  var dragging = false, last = null, raf = 0, running = false, prev = null;
  function loop(now) {
    // one turn in about 70 seconds, wherever a drag left it; it waits until the routes have drawn
    if (!dragging && !reduce && prev !== null && t0 !== null && now - t0 > 3200) {
      rot = [rot[0] + (now - prev) * 0.0052, rot[1] + (TILT - rot[1]) * 0.03];
      if (Math.abs(rot[1] - TILT) < 0.2) rot[1] = TILT;
    }
    if (rot[0] > 180) rot[0] -= 360;
    prev = now;
    draw(now);
    raf = requestAnimationFrame(loop);
  }
  function start() { if (!running) { running = true; raf = requestAnimationFrame(loop); } }
  function stop() { running = false; prev = null; cancelAnimationFrame(raf); }

  canvas.addEventListener("pointerdown", function (e) { dragging = true; last = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var k = 90 / (w / 2);
    // whole degrees of tilt, so the earth's look-up table is rebuilt only when the tilt really changes
    rot = [rot[0] + (e.clientX - last[0]) * k * 0.8, Math.round(Math.max(-50, Math.min(50, rot[1] - (e.clientY - last[1]) * k * 0.8)))];
    last = [e.clientX, e.clientY];
    if (reduce) draw(performance.now());
  });
  ["pointerup", "pointercancel"].forEach(function (n) { canvas.addEventListener(n, function () { dragging = false; }); });

  size();
  addEventListener("resize", function () { size(); if (reduce) draw(performance.now()); });
  function begin() {
    if (reduce) { draw(performance.now()); return; }
    // run only while the globe is on screen
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); else stop(); }); }).observe(box);
  }
  function outline() {
    if (!window.topojson) { begin(); return; }
    fetch(box.getAttribute("data-land")).then(function (r) { return r.json(); }).then(function (topo) {
      land = topojson.feature(topo, topo.objects.land); begin();
    }).catch(begin);
  }
  var image = new Image();
  image.decoding = "async";
  image.onload = function () { try { setupEarth(image); begin(); } catch (_) { tex = null; outline(); } };
  image.onerror = outline;
  image.src = box.getAttribute("data-earth");
})();
