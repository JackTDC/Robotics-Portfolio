// Boot loader animation
(function () {
  const root = document.getElementById("bootLoader");
  const fill = document.getElementById("bootFill");
  const pct = document.getElementById("bootPct");
  let val = 0;
  const iv = setInterval(() => {
    val = Math.min(100, val + 18);
    if (fill) fill.style.width = `${val}%`;
    if (pct) pct.textContent = `${val}%`;
    if (val >= 100) {
      clearInterval(iv);
      if (root) {
        root.classList.add("hide");
        setTimeout(() => root.remove(), 480);
      }
    }
  }, 55);
})();

// Desk-lamp Dark / Light theme toggle
(function () {
  const btn = document.getElementById("themeToggle");
  const lbl = document.getElementById("lampLabel");
  function syncLabel() {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (lbl) lbl.textContent = isLight ? "Dark Mode" : "Light Mode";
  }
  syncLabel();
  if (btn) {
    btn.addEventListener("click", () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      if (isLight) {
        document.documentElement.removeAttribute("data-theme");
        try { localStorage.setItem("arpit_theme", "dark"); } catch (e) {}
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        try { localStorage.setItem("arpit_theme", "light"); } catch (e) {}
      }
      syncLabel();
      drawRadar();
    });
  }
})();

// Mobile menu toggle
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");
if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    mobileMenu.hidden = !mobileMenu.hidden;
  });
  mobileMenu.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => { mobileMenu.hidden = true; });
  });
}

// Scroll reveal
const revealObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        revealObs.unobserve(e.target);
      }
    });
  },
  { threshold: 0.08 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

// Under Me vs Under ARC project filter
const filterPills = document.querySelectorAll(".filter-pill");
const workRows = document.querySelectorAll(".work-row");
filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    filterPills.forEach((p) => {
      p.classList.remove("active");
      p.setAttribute("aria-selected", "false");
    });
    pill.classList.add("active");
    pill.setAttribute("aria-selected", "true");
    const owner = pill.dataset.filter;
    workRows.forEach((row) => {
      row.classList.toggle("hidden", owner !== "all" && row.dataset.owner !== owner);
    });
  });
});

// Interactive Video & Photo Strip Switcher per Project
document.querySelectorAll(".media-gallery").forEach((gallery) => {
  const main = gallery.querySelector(".media-main");
  const buttons = gallery.querySelectorAll(".clip-btn");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const oldVid = main.querySelector("video");
      if (oldVid) oldVid.pause();

      const type = btn.dataset.type;
      const src = btn.dataset.src;
      const poster = btn.dataset.poster || "";
      const title = btn.dataset.title || "";

      if (type === "video") {
        const keepAudio = btn.dataset.audio === "on";
        const attrs = keepAudio
          ? "controls playsinline preload=\"metadata\""
          : "autoplay muted loop playsinline controls preload=\"metadata\"";
        main.innerHTML = `
          <video ${attrs}${poster ? ` poster="${poster}"` : ""}>
            <source src="${src}" type="video/mp4" />
          </video>
          <div class="media-bar">${title}</div>
        `;
        const newVid = main.querySelector("video");
        if (newVid) {
          newVid.load();
          newVid.play().catch(() => {});
        }
      } else {
        main.innerHTML = `
          <img src="${src}" alt="${title}" loading="lazy" />
          <div class="media-bar">${title}</div>
        `;
      }
    });
  });
});

// Animated PCB-trace hero canvas (inspired by Soham Banerjee robotics baseline)
(function () {
  const canvas = document.getElementById("pcbCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h, traces;

  function init() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
    const n = Math.min(34, Math.max(16, Math.floor(w / 42)));
    traces = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      dir: Math.floor(Math.random() * 4),
      speed: 0.8 + Math.random() * 0.9,
      pts: []
    }));
  }

  function step() {
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const stroke = isLight ? "rgba(124, 58, 237, 0.22)" : "rgba(167, 139, 250, 0.28)";
    const nodeCol = isLight ? "rgba(2, 132, 199, 0.45)" : "rgba(56, 189, 248, 0.55)";

    traces.forEach((t) => {
      const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      const [dx, dy] = dirs[t.dir];
      t.x += dx * t.speed;
      t.y += dy * t.speed;
      t.pts.push([t.x, t.y]);
      if (t.pts.length > 36) t.pts.shift();
      if (Math.random() < 0.025) t.dir = (t.dir + (Math.random() < 0.5 ? 1 : 3)) % 4;
      if (t.x < 0 || t.x > w || t.y < 0 || t.y > h) {
        t.x = Math.random() * w;
        t.y = Math.random() * h;
        t.pts = [];
      }

      if (t.pts.length > 1) {
        ctx.beginPath();
        ctx.moveTo(t.pts[0][0], t.pts[0][1]);
        for (let i = 1; i < t.pts.length; i++) ctx.lineTo(t.pts[i][0], t.pts[i][1]);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        const head = t.pts[t.pts.length - 1];
        ctx.beginPath();
        ctx.arc(head[0], head[1], 2.5, 0, Math.PI * 2);
        ctx.fillStyle = nodeCol;
        ctx.fill();
      }
    });
    requestAnimationFrame(step);
  }

  init();
  step();
  window.addEventListener("resize", init);
})();

// Core Capabilities SVG Radar Chart
function drawRadar() {
  const svg = document.getElementById("radarChart");
  if (!svg) return;
  const cx = 150, cy = 122, maxR = 78;
  const axes = [
    { label: "Imitation & RL", val: 0.92 },
    { label: "Control & Sys-ID", val: 0.9 },
    { label: "Computer Vision", val: 0.93 },
    { label: "ROS 2 & SLAM", val: 0.88 },
    { label: "Embedded", val: 0.9 },
    { label: "CAD & Build", val: 0.85 }
  ];
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  const gridCol = isLight ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.12)";
  const textCol = isLight ? "#333333" : "rgba(255,255,255,0.75)";
  const accent = isLight ? "#7c3aed" : "#a78bfa";
  const fill = isLight ? "rgba(124,58,237,0.18)" : "rgba(167,139,250,0.24)";

  let out = "";
  [0.33, 0.66, 1].forEach((s) => {
    const pts = axes.map((_, i) => {
      const a = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
      return `${cx + Math.cos(a) * maxR * s},${cy + Math.sin(a) * maxR * s}`;
    }).join(" ");
    out += `<polygon points="${pts}" fill="none" stroke="${gridCol}" stroke-width="1"/>`;
  });

  axes.forEach((ax, i) => {
    const a = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
    const x = cx + Math.cos(a) * maxR;
    const y = cy + Math.sin(a) * maxR;
    const lx = cx + Math.cos(a) * (maxR + 22);
    const ly = cy + Math.sin(a) * (maxR + 16);
    out += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${gridCol}" stroke-width="1"/>`;
    out += `<text x="${lx}" y="${ly}" fill="${textCol}" font-size="10" text-anchor="middle" dominant-baseline="middle">${ax.label}</text>`;
  });

  const dataPts = axes.map((ax, i) => {
    const a = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
    return `${cx + Math.cos(a) * maxR * ax.val},${cy + Math.sin(a) * maxR * ax.val}`;
  }).join(" ");
  out += `<polygon points="${dataPts}" fill="${fill}" stroke="${accent}" stroke-width="2"/>`;
  svg.innerHTML = out;
}
drawRadar();
