// Cincin kecil di titik yang diketuk (tidak muncul saat scroll/geser)
(() => {
  let start = null;
  addEventListener("pointerdown", e => { start = { x: e.clientX, y: e.clientY }; }, true);
  addEventListener("pointercancel", () => { start = null; }, true);
  addEventListener("pointerup", e => {
    if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return;
    const fx = document.createElement("span");
    fx.className = "tap-fx";
    fx.style.left = e.clientX + "px";
    fx.style.top = e.clientY + "px";
    document.body.appendChild(fx);
    setTimeout(() => fx.remove(), 600);
  }, true);
})();

// Tombol masuk langsung bereaksi, walau musik masih dimuat
addEventListener("click", e => {
  const intro = e.target.closest(".intro");
  const btn = intro && intro.querySelector(".enter.show");
  if (btn) btn.classList.add("pressed");
}, true);

// Di HP: tiap bagian muncul sekali dengan halus saat masuk layar
if (matchMedia("(pointer: coarse)").matches && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return;
    x.target.dataset.rv = "in";
    io.unobserve(x.target);
  }), { rootMargin: "0px 0px -6% 0px" });
  const scan = () => document.querySelectorAll("[data-fx]:not([data-rv])").forEach(el => {
    el.dataset.rv = "wait";
    io.observe(el);
  });
  new MutationObserver(scan).observe(document.getElementById("root"), { childList: true, subtree: true });
  scan();
}


// Animasi teks: tiap teks muncul halus sekali saat masuk layar.
(() => {
  const root = document.getElementById("root");
  if (!root || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Teks yang belum punya animasi sendiri (judul hero, paragraf "About", judul bagian, dll. sudah beranimasi)
  const SEL = [
    ".brand", "#menu", ".nav nav a",
    ".hero .tags li",
    "#about .meta:not(.e)", "#about .btn",
    ".tabs button", ".card .meta", ".card h3", ".tech",
    ".sp p", ".sp .btn",
    ".box h2", ".box>p:not(.note)", ".box .btn"
  ].join(",");

  const delay = el => {
    const u = el.closest(".card,.tech,.tags li,.social .btn") || el, p = u.parentElement;
    const i = p ? Array.prototype.indexOf.call(p.children, u) : 0;
    return Math.min(i, 8) * 70
      + (el !== u && el.tagName === "H3" ? 90 : 0)
      + (el.closest(".nav") ? 500 : 0)
      + (el.closest(".tags") ? 700 : 0);
  };

  const io = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return;
    x.target.dataset.ta = "in";
    io.unobserve(x.target);
  }), { rootMargin: "0px 0px -6% 0px" });

  const scan = () => document.querySelectorAll(SEL).forEach(el => {
    if (el.dataset.ta) return;
    el.style.setProperty("--ta-d", delay(el) + "ms");
    el.dataset.ta = "wait";
    io.observe(el);
  });

  // Pesan status (.note) dianimasikan ulang tiap teksnya berganti
  const pulse = n => {
    const el = (n.nodeType === 3 ? n.parentElement : n);
    const note = el && el.closest && el.closest(".note");
    if (!note || !note.textContent.trim()) return;
    delete note.dataset.ta; void note.offsetWidth; note.dataset.ta = "in";
  };

  new MutationObserver(recs => {
    scan();
    recs.forEach(r => pulse(r.target));
  }).observe(root, { childList: true, subtree: true, characterData: true });
  scan();
})();

// Paragraf "Hi, I'm Ananda Arashi Signi...": ditulis huruf demi huruf saat masuk layar
(() => {
  const root = document.getElementById("root");
  if (!root || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const type = p => {
    const chars = [...p.querySelectorAll(".tw-c")];
    if (!chars.length) return;
    const per = Math.min(28, 6000 / chars.length); // maksimal sekitar 6 detik
    let shown = 0, t0 = null, cur = null;
    const step = t => {
      if (t0 === null) t0 = t;
      const n = Math.min(chars.length, Math.floor((t - t0) / per) + 1);
      for (; shown < n; shown++) chars[shown].classList.add("on");
      if (cur) cur.classList.remove("cur");
      cur = chars[n - 1]; cur.classList.add("cur");
      if (n < chars.length) requestAnimationFrame(step);
      else { p.dataset.tw = "done"; p.dispatchEvent(new CustomEvent("tw-done", { bubbles: true })); setTimeout(() => cur.classList.remove("cur"), 2000); }
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return;
    io.unobserve(x.target);
    setTimeout(() => type(x.target), 250);
  }), { threshold: .1, rootMargin: "0px 0px -10% 0px" });

  const prep = p => {
    p.dataset.tw = "wait";
    p.querySelectorAll(":scope > span").forEach(w => {
      const txt = w.textContent; w.textContent = "";
      for (const ch of txt) { const b = document.createElement("b"); b.className = "tw-c"; b.textContent = ch; w.appendChild(b); }
    });
    io.observe(p);
  };
  const scan = () => root.querySelectorAll(".words:not([data-tw])").forEach(prep);
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
})();

// Split reveal untuk nama besar di bagian About: huruf naik satu per satu dari balik garis
(() => {
  const root = document.getElementById("root");
  if (!root || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const io = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return;
    io.unobserve(x.target);
    x.target.dataset.sr = "in";
  }), { threshold: .3 });

  const prep = h => {
    h.setAttribute("aria-label", h.textContent.trim().replace(/\s+/g, " "));
    h.querySelectorAll(".ln i").forEach((el, line) => {
      const txt = el.textContent; el.textContent = "";
      [...txt].forEach((ch, j) => {
        const s = document.createElement("span");
        s.className = "sr-c"; s.setAttribute("aria-hidden", "true");
        s.style.setProperty("--k", line * 4 + j);
        s.textContent = ch; el.appendChild(s);
      });
    });
    h.dataset.sr = "wait";
    io.observe(h);
  };
  const scan = () => root.querySelectorAll(".big:not([data-sr])").forEach(prep);
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
})();

// Intro: アラシ muncul satu huruf demi satu huruf
(() => {
  const root = document.getElementById("root");
  if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const scan = () => root.querySelectorAll(".intro h1:not([data-kj])").forEach(h => {
    const txt = h.textContent;
    h.setAttribute("aria-label", txt);
    h.dataset.kj = "1";
    h.textContent = "";
    [...txt].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "kj-c"; s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--k", i); s.textContent = ch; h.appendChild(s);
    });
  });
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
})();

// Hero "Frontend Developer": huruf berputar (flip) satu per satu
(() => {
  const root = document.getElementById("root");
  if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const scan = () => root.querySelectorAll(".hero h1:not([data-lf])").forEach(h => {
    h.setAttribute("aria-label", [...h.querySelectorAll(".ln i")].map(i => i.textContent).join(" "));
    h.dataset.lf = "1";
    let k = 0;
    h.querySelectorAll(".ln i").forEach(el => {
      const txt = el.textContent; el.textContent = "";
      [...txt].forEach(ch => {
        const s = document.createElement("span");
        s.className = "lf-c"; s.setAttribute("aria-hidden", "true");
        s.style.setProperty("--k", k++); s.textContent = ch; el.appendChild(s);
      });
    });
  });
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
})();

// Hero "I'm a student...": kata muncul bergantian (fade naik)
(() => {
  const root = document.getElementById("root");
  if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const scan = () => root.querySelectorAll(".hero p.e:not(.meta):not([data-wf])").forEach(p => {
    const words = p.textContent.trim().split(/\s+/);
    p.dataset.wf = "1";
    p.textContent = "";
    words.forEach((w, k) => {
      const s = document.createElement("span");
      s.className = "wf-w"; s.style.setProperty("--k", k); s.textContent = w;
      if (k) p.appendChild(document.createTextNode(" "));
      p.appendChild(s);
    });
  });
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
})();

// Jenjang pendidikan: judul scramble/decode + paragraf naik baris per baris
(() => {
  const root = document.getElementById("root");
  if (!root || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&@<>/";

  const scramble = h => {
    const orig = h.dataset.orig, chars = [...orig];
    h.textContent = "";
    const spans = chars.map(ch => {
      if (ch === " ") { h.appendChild(document.createTextNode(" ")); return null; }
      const s = document.createElement("span"); s.textContent = ch; h.appendChild(s); return s;
    });
    const widths = spans.map(s => s ? s.getBoundingClientRect().width : 0);
    spans.forEach((s, i) => { if (s) { s.style.cssText = "display:inline-block;text-align:center;width:" + widths[i] + "px"; } });
    h.dataset.sc = "run";
    const t0 = performance.now(); let last = 0;
    const step = t => {
      const e = t - t0, tick = t - last > 80; if (tick) last = t;
      let done = true;
      spans.forEach((s, i) => {
        if (!s) return;
        if (e >= 450 + i * 120) { if (s.textContent !== chars[i]) { s.textContent = chars[i]; s.classList.remove("sc-r"); } }
        else { done = false; if (tick) { s.textContent = POOL[Math.floor(Math.random() * POOL.length)]; s.classList.add("sc-r"); } }
      });
      if (!done) requestAnimationFrame(step);
      else { h.textContent = orig; h.dataset.sc = "done"; }
    };
    requestAnimationFrame(step);
  };

  const lines = p => {
    const ws = [...p.querySelectorAll(".lr-w")];
    let top = null, l = -1;
    ws.forEach(s => {
      const t = s.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { l++; top = t; }
      s.style.setProperty("--l", l);
    });
    p.dataset.lr = "in";
  };

  const io = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return;
    io.unobserve(x.target);
    x.target.tagName === "H2" ? scramble(x.target) : lines(x.target);
  }), { threshold: .4 });

  const scan = () => {
    root.querySelectorAll("#portfolio .head h2:not([data-sc])").forEach(h => {
      h.dataset.orig = h.textContent; h.setAttribute("aria-label", h.textContent);
      h.dataset.sc = "wait"; io.observe(h);
    });
    root.querySelectorAll("#portfolio .head p:not([data-lr])").forEach(p => {
      const words = p.textContent.trim().split(/\s+/);
      p.textContent = "";
      words.forEach((w, k) => {
        const s = document.createElement("span"); s.className = "lr-w"; s.textContent = w;
        if (k) p.appendChild(document.createTextNode(" "));
        p.appendChild(s);
      });
      p.dataset.lr = "wait"; io.observe(p);
    });
  };
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
})();

// Kutipan "Learning by building...": muncul setelah paragraf About selesai ditulis
(() => {
  const root = document.getElementById("root");
  if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const scan = () => root.querySelectorAll("#about blockquote:not([data-qb])").forEach(q => {
    const p = q.parentElement && q.parentElement.querySelector(".words[data-tw]");
    if (!p) return; // paragraf tidak memakai efek mengetik: kutipan tampil biasa
    const words = q.textContent.trim().split(/\s+/);
    q.textContent = "";
    words.forEach((w, k) => {
      const s = document.createElement("span"); s.className = "qb-w"; s.style.setProperty("--k", k); s.textContent = w;
      if (k) q.appendChild(document.createTextNode(" "));
      q.appendChild(s);
    });
    q.dataset.qb = p.dataset.tw === "done" ? "in" : "wait";
  });
  root.addEventListener("tw-done", () => root.querySelectorAll("#about blockquote[data-qb=wait]").forEach(q => { q.dataset.qb = "in"; }));
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
})();
