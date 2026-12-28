/* Theo Rohmann — site scripts. Vanilla JS, no dependencies. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Navigation ---------- */
  var nav = document.querySelector(".nav");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var toggle = nav.querySelector(".nav-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.querySelectorAll(".nav-links a").forEach(function (a) {
        a.addEventListener("click", function () {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Email (assembled at runtime to keep simple scrapers away) ---------- */
  document.querySelectorAll("[data-email]").forEach(function (el) {
    var addr = el.getAttribute("data-user") + "@" + el.getAttribute("data-domain");
    el.setAttribute("href", "mailto:" + addr);
    if (el.hasAttribute("data-email-text")) el.textContent = addr;
  });

  /* ---------- Misc ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  document.querySelectorAll("[data-print]").forEach(function (b) { b.addEventListener("click", function () { window.print(); }); });

  /* ---------- Light / dark switch ----------
     Without a choice the site follows the system setting. A click stores the
     choice in localStorage; the inline script in <head> applies it on the next page. */
  var root = document.documentElement;
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  function currentTheme() { return root.getAttribute("data-theme") || (systemDark.matches ? "dark" : "light"); }
  function syncThemeUI() {
    var dark = currentTheme() === "dark";
    document.querySelectorAll(".theme-toggle").forEach(function (b) {
      b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      b.setAttribute("title", dark ? "Light mode" : "Dark mode");
    });
    if (root.hasAttribute("data-theme")) {
      var bg = getComputedStyle(root).getPropertyValue("--bg").trim();
      document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.setAttribute("content", bg); });
    }
  }
  document.querySelectorAll(".theme-toggle").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* private mode: choice lasts for this page only */ }
      syncThemeUI();
      document.dispatchEvent(new CustomEvent("themechange"));
    });
  });
  if (systemDark.addEventListener) systemDark.addEventListener("change", syncThemeUI);
  syncThemeUI();

  /* ======================================================================
     Trefoil knot — rendered as a 3D tube with real over/under crossings.
     Parametrisation: x = sin t + 2 sin 2t, y = cos t − 2 cos 2t, z = −sin 3t
     ====================================================================== */
  function backgroundOf(el) {
    while (el) {
      var c = getComputedStyle(el).backgroundColor;
      if (c && c !== "transparent" && c !== "rgba(0, 0, 0, 0)") return c;
      el = el.parentElement;
    }
    return "#ffffff";
  }

  function initKnot(canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var N = 540, P = [];
    for (var i = 0; i < N; i++) {
      var t = (2 * Math.PI * i) / N;
      P.push([Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t), -1.35 * Math.sin(3 * t), t]);
    }
    var isStatic = canvas.hasAttribute("data-static") || reduceMotion;
    var angle = parseFloat(canvas.getAttribute("data-angle") || "0.5");   // animation phase
    var speed = 0.006;
    var w = 0, h = 0, dpr = 1, bg = "#fff";
    var visible = true, raf = 0, dragging = false, lastX = 0;

    var darkBg = false;
    function color(t, d) {
      var u = (1 - Math.cos(t)) / 2;            // 0 → 1 → 0 around the knot
      var hue = 203 - u * 48;                    // ocean blue → turquoise → sea green
      var light = (darkBg ? 52 : 36) + d * 7;    // brighter on dark backgrounds; nearer strands are lighter
      return "hsl(" + hue.toFixed(1) + ",82%," + light.toFixed(1) + "%)";
    }
    function isDark(c) {
      var m = String(c).match(/\d+(\.\d+)?/g);
      if (!m || m.length < 3) return false;
      return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 < 0.5;
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      var s = Math.min(w, h) / 7.2, cx = w / 2, cy = h / 2 + s * 0.1;
      // Spin in the plane, plus a gentle 3D wobble so the crossings read clearly
      var spin = angle * 0.5;
      var yaw = 0.42 * Math.sin(angle * 0.9);
      var tilt = 0.3 + 0.16 * Math.sin(angle * 0.6 + 1);
      var cs = Math.cos(spin), ss = Math.sin(spin);
      var ca = Math.cos(yaw), sa = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
      var Q = new Array(N);
      for (var i = 0; i < N; i++) {
        var p = P[i];
        var x0 = p[0] * cs - p[1] * ss;
        var y0 = p[0] * ss + p[1] * cs;
        var x1 = x0 * ca + p[2] * sa;
        var z1 = -x0 * sa + p[2] * ca;
        var y1 = y0 * ct - z1 * st;
        var z2 = y0 * st + z1 * ct;
        Q[i] = [cx + x1 * s, cy + y1 * s, z2, p[3]];
      }
      var segs = new Array(N);
      for (var j = 0; j < N; j++) {
        var a = Q[j], b = Q[(j + 1) % N];
        segs[j] = [a, b, (a[2] + b[2]) / 2];
      }
      segs.sort(function (u, v) { return u[2] - v[2]; });   // far → near (painter's algorithm)
      var lw = s * 0.36, gap = lw * 0.6;
      for (var k = 0; k < N; k++) {
        var sg = segs[k];
        ctx.beginPath();
        ctx.moveTo(sg[0][0], sg[0][1]);
        ctx.lineTo(sg[1][0], sg[1][1]);
        ctx.lineCap = "butt"; ctx.strokeStyle = bg; ctx.lineWidth = lw + gap; ctx.stroke();
        ctx.lineCap = "round"; ctx.strokeStyle = color(sg[0][3], sg[2]); ctx.lineWidth = lw; ctx.stroke();
      }
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      if (!r.width) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      bg = backgroundOf(canvas.parentElement);
      darkBg = isDark(bg);
      draw();
    }

    function loop() {
      raf = 0;
      if (!visible) return;
      if (!dragging) angle += speed;
      draw();
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!isStatic && !raf) raf = requestAnimationFrame(loop); }

    resize();
    window.addEventListener("resize", resize);
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", resize);
    document.addEventListener("themechange", resize);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) start();
      }).observe(canvas);
    } else {
      start();
    }

    // Drag to rotate
    if (canvas.hasAttribute("data-drag")) {
      canvas.addEventListener("pointerdown", function (e) { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        angle += (e.clientX - lastX) * 0.01; lastX = e.clientX;
        if (isStatic) draw();
      });
      var stop = function () { dragging = false; };
      canvas.addEventListener("pointerup", stop);
      canvas.addEventListener("pointercancel", stop);
    }
  }
  document.querySelectorAll("canvas.knot").forEach(initKnot);

  /* ======================================================================
     Caesar cipher heading — decrypts itself (shift 3) when scrolled into view
     ====================================================================== */
  function shiftChar(ch, k) {
    var c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCharCode(((c - 65 + k) % 26) + 65);
    if (c >= 97 && c <= 122) return String.fromCharCode(((c - 97 + k) % 26) + 97);
    return ch;
  }
  document.querySelectorAll("[data-caesar]").forEach(function (el) {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var plain = el.textContent;
    var chars = plain.split("");
    var note = document.querySelector(el.getAttribute("data-caesar"));
    el.textContent = chars.map(function (ch) { return shiftChar(ch, 3); }).join("");
    if (note) note.textContent = "Caesar cipher, shift 3 — decrypting…";
    var obs = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      obs.disconnect();
      var n = 0, total = chars.length + 3;
      var timer = setInterval(function () {
        n++;
        el.textContent = chars.map(function (ch, j) {
          var k = Math.max(0, Math.min(3, 3 - (n - j)));
          return shiftChar(ch, k);
        }).join("");
        if (n >= total) {
          clearInterval(timer);
          el.textContent = plain;
          if (note) note.textContent = "Caesar cipher, shift 3 — the same trick that opened the talk.";
        }
      }, 55);
    }, { threshold: 0.8 });
    setTimeout(function () { obs.observe(el); }, 400);
  });

  /* ======================================================================
     BB84 quantum key distribution — interactive simulation
     ====================================================================== */
  var bb = document.getElementById("bb84");
  if (bb) {
    var N_PHOTONS = 16;
    var eveInput = bb.querySelector("#bb84-eve");
    var runBtn = bb.querySelector("#bb84-run");
    var tbody = bb.querySelector("tbody");
    var keysEl = bb.querySelector(".keys");
    var qberEl = bb.querySelector(".qber .v");
    var verdictEl = bb.querySelector(".verdict");

    var rnd = function () {
      if (window.crypto && window.crypto.getRandomValues) return window.crypto.getRandomValues(new Uint8Array(1))[0] & 1;
      return Math.random() < 0.5 ? 1 : 0;
    };
    var basisSym = function (b) { return b === 0 ? "+" : "×"; };
    // rectilinear: 0 → horizontal, 1 → vertical; diagonal: 0 → 45° (↗), 1 → 135° (↖)
    var angleOf = function (basis, bit) { return basis === 0 ? (bit ? 90 : 0) : (bit ? 45 : -45); };
    var pol = function (basis, bit) { return '<span class="pol" style="--r:' + angleOf(basis, bit) + 'deg" aria-hidden="true"></span>'; };

    function run() {
      var eve = eveInput.checked;
      var data = [];
      for (var i = 0; i < N_PHOTONS; i++) {
        var aBit = rnd(), aBasis = rnd();
        var state = { b: aBasis, v: aBit }, eBasis = null;
        if (eve) {                                    // intercept–resend attack
          eBasis = rnd();
          var eBit = eBasis === state.b ? state.v : rnd();
          state = { b: eBasis, v: eBit };
        }
        var bBasis = rnd();
        var bBit = bBasis === state.b ? state.v : rnd();
        var kept = aBasis === bBasis;
        data.push({ aBit: aBit, aBasis: aBasis, eBasis: eBasis, bBasis: bBasis, bBit: bBit, kept: kept, err: kept && bBit !== aBit });
      }
      render(data, eve);
    }

    function cells(data, fn) {
      return data.map(function (d) {
        var cls = [];
        if (d.kept) cls.push("kept");
        var out = fn(d, cls);
        return "<td" + (cls.length ? ' class="' + cls.join(" ") + '"' : "") + ">" + out + "</td>";
      }).join("");
    }

    function render(data, eve) {
      var rows = [];
      rows.push('<tr><th scope="row">Alice’s bit</th>' + cells(data, function (d) { return d.aBit; }) + "</tr>");
      rows.push('<tr><th scope="row">Alice’s basis</th>' + cells(data, function (d) { return '<span class="basis">' + basisSym(d.aBasis) + "</span>"; }) + "</tr>");
      rows.push('<tr><th scope="row">Photon sent</th>' + cells(data, function (d) { return pol(d.aBasis, d.aBit); }) + "</tr>");
      if (eve) rows.push('<tr class="eve-row"><th scope="row">Eve’s basis</th>' + cells(data, function (d) { return '<span class="basis">' + basisSym(d.eBasis) + "</span>"; }) + "</tr>");
      rows.push('<tr><th scope="row">Bob’s basis</th>' + cells(data, function (d) { return '<span class="basis">' + basisSym(d.bBasis) + "</span>"; }) + "</tr>");
      rows.push('<tr><th scope="row">Bob measures</th>' + cells(data, function (d, cls) { if (d.err) cls.push("err"); return d.bBit; }) + "</tr>");
      rows.push('<tr><th scope="row">Same basis?</th>' + cells(data, function (d) { return d.kept ? '<span class="tick">✓</span>' : '<span class="dot">·</span>'; }) + "</tr>");
      tbody.innerHTML = rows.join("");

      var kept = data.filter(function (d) { return d.kept; });
      var errors = kept.filter(function (d) { return d.err; }).length;
      var aKey = kept.map(function (d) { return d.aBit; }).join("");
      var bKey = kept.map(function (d) { return d.err ? '<span class="bad">' + d.bBit + "</span>" : d.bBit; }).join("");
      keysEl.innerHTML =
        '<div><span class="k-label">Alice’s key</span>' + (aKey || "—") + "</div>" +
        '<div><span class="k-label">Bob’s key</span>' + (bKey || "—") + "</div>";
      var q = kept.length ? Math.round((100 * errors) / kept.length) : 0;
      qberEl.textContent = q + "%";

      verdictEl.className = "verdict";
      if (!eve) {
        verdictEl.classList.add("ok");
        verdictEl.textContent = "Keys match. " + kept.length + " of " + N_PHOTONS + " photons survived sifting — without an eavesdropper, the error rate is zero.";
      } else if (errors > 0) {
        verdictEl.classList.add("alarm");
        verdictEl.textContent = "Eavesdropper detected: " + errors + " of " + kept.length + " sifted bits disagree. Measuring the photons disturbed them — Alice and Bob discard the key.";
      } else {
        verdictEl.classList.add("lucky");
        verdictEl.textContent = "Eve got lucky this time. On average her intercept–resend attack corrupts 25% of the sifted key — send another batch and she will show up.";
      }
    }

    runBtn.addEventListener("click", run);
    eveInput.addEventListener("change", run);
    run();
  }
})();
