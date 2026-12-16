/* The globe on the homepage: our factory in Chaozhou and a shipping route to each West African port we quote to.
   Loaded by assets/site.js only when the section comes near the screen. Land: Natural Earth 1:110m via world-atlas.
   Motion means something: each route draws once, as a container leaving Chaozhou; the globe turns slowly and can be dragged.
   With reduced motion the routes are drawn at once and the globe stands still. */
(function () {
  "use strict";
  var box = document.querySelector("[data-globe]");
  if (!box || !window.d3 || !window.topojson) return;
  var canvas = box.querySelector("canvas"), ctx = canvas.getContext("2d");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FACTORY = {name: "Chaozhou", at: [116.62, 23.66]};
  var PORTS = [
    {name: "Lagos", at: [3.39, 6.45], label: true}, {name: "Onne", at: [7.15, 4.72]},
    {name: "Tema", at: [0.02, 5.64]}, {name: "Takoradi", at: [-1.75, 4.9]},
    {name: "Abidjan", at: [-4.03, 5.3]}, {name: "San-Pédro", at: [-6.64, 4.75]},
    {name: "Lomé", at: [1.23, 6.13]}, {name: "Cotonou", at: [2.42, 6.36]},
    {name: "Dakar", at: [-17.44, 14.69], label: true}, {name: "Douala", at: [9.7, 4.05], label: true}
  ];
  var INK = "#141414", GREEN = "#0a6840", SEA = "#f4f4f2", LAND = "#d9d9d3", EDGE = "#c9c9c2";
  var land = null, rot = [-50, -6], t0 = null, w = 0, h = 0, dpr = 1;
  var proj = d3.geoOrthographic().clipAngle(90).precision(0.6);
  var path = d3.geoPath(proj, ctx);
  var routes = PORTS.map(function (p, i) {
    return {port: p, line: {type: "LineString", coordinates: d3.range(0, 1.0001, 0.02).map(d3.geoInterpolate(FACTORY.at, p.at))}, delay: 300 + i * 140};
  });

  function size() {
    var r = box.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.width;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    proj.translate([w / 2, h / 2]).scale(w / 2 - 2);
  }
  function visible(at) { return d3.geoDistance(at, [-rot[0], -rot[1]]) < Math.PI / 2 - 0.02; }
  function partial(coords, k) {
    var n = Math.max(2, Math.round(coords.length * k));
    return {type: "LineString", coordinates: coords.slice(0, n)};
  }
  function label(text, x, y, align) {
    ctx.textAlign = align; ctx.lineJoin = "round"; ctx.lineWidth = 4; ctx.strokeStyle = SEA;
    ctx.strokeText(text, x, y); ctx.fillStyle = INK; ctx.fillText(text, x, y); ctx.textAlign = "left";
  }
  function draw(now) {
    if (t0 === null) t0 = now;
    var t = now - t0;
    proj.rotate(rot);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath(); path({type: "Sphere"}); ctx.fillStyle = SEA; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = EDGE; ctx.stroke();
    if (land) { ctx.beginPath(); path(land); ctx.fillStyle = LAND; ctx.fill(); }
    // routes
    ctx.lineWidth = 1.6; ctx.strokeStyle = GREEN; ctx.lineCap = "round";
    routes.forEach(function (r) {
      var k = reduce ? 1 : Math.max(0, Math.min(1, (t - r.delay) / 1800));
      if (k <= 0) return;
      k = 1 - Math.pow(1 - k, 3);
      ctx.beginPath(); path(partial(r.line.coordinates, k)); ctx.stroke();
    });
    // ports
    ctx.font = "500 13px 'Libre Franklin', system-ui, sans-serif";
    routes.forEach(function (r) {
      var k = reduce ? 1 : (t - r.delay) / 1800;
      if (k < 1 || !visible(r.port.at)) return;
      var p = proj(r.port.at);
      ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 2 * Math.PI); ctx.fillStyle = GREEN; ctx.fill();
      if (r.port.label && w > 300) {
        var off = {Dakar: [8, -8, "left"], Lagos: [2, 20, "right"], Douala: [8, 20, "left"]}[r.port.name] || [6, -6, "left"];
        label(r.port.name, p[0] + off[0], p[1] + off[1], off[2]);
      }
    });
    // the factory
    if (visible(FACTORY.at)) {
      var f = proj(FACTORY.at);
      ctx.beginPath(); ctx.arc(f[0], f[1], 5, 0, 2 * Math.PI); ctx.fillStyle = INK; ctx.fill();
      ctx.font = "600 14px 'Libre Franklin', system-ui, sans-serif"; ctx.fillStyle = INK;
      label("Chaozhou", f[0] - 10, f[1] - 10, "right");
    }
  }
  var dragging = false, last = null, drift = 0, raf = 0, running = false;
  function loop(now) {
    if (!dragging && !reduce) { drift += 0.012; rot = [-50 + Math.sin(drift / 6) * 6, -6]; }
    draw(now);
    raf = requestAnimationFrame(loop);
  }
  function start() { if (!running) { running = true; raf = requestAnimationFrame(loop); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  canvas.addEventListener("pointerdown", function (e) { dragging = true; last = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var k = 90 / (w / 2);
    rot = [rot[0] + (e.clientX - last[0]) * k * 0.8, Math.max(-50, Math.min(50, rot[1] - (e.clientY - last[1]) * k * 0.8))];
    last = [e.clientX, e.clientY];
    if (reduce) draw(performance.now());
  });
  ["pointerup", "pointercancel"].forEach(function (n) { canvas.addEventListener(n, function () { dragging = false; drift = Math.asin(Math.max(-1, Math.min(1, (rot[0] + 50) / 6))) * 6; }); });

  size();
  addEventListener("resize", function () { size(); if (reduce) draw(performance.now()); });
  fetch(box.getAttribute("data-land")).then(function (r) { return r.json(); }).then(function (topo) {
    land = topojson.feature(topo, topo.objects.land);
    if (reduce) { draw(performance.now()); return; }
    // run only while the globe is on screen
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); else stop(); }); }).observe(box);
  }).catch(function () { draw(performance.now()); });
})();
