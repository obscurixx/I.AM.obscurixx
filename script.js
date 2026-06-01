(function () {
  const TG_USER = "qvvantum";

  /* ——— Loader ——— */
  const loader = document.getElementById("loader");
  window.addEventListener("load", () => {
    setTimeout(() => {
      loader?.classList.add("is-done");
      document.body.classList.add("is-loaded");
    }, 900);
  });

  /* ——— Cosmos canvas ——— */
  const canvas = document.getElementById("cosmos");
  const ctx = canvas?.getContext("2d");
  let particles = [];
  let mouse = { x: 0, y: 0 };
  let w = 0;
  let h = 0;

  function resizeCanvas() {
    if (!canvas) return;
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(120, Math.floor((w * h) / 12000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.8 + 0.4,
    }));
  }

  function drawCosmos() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 140) {
        const force = (140 - dist) / 140;
        p.vx -= (dx / dist) * force * 0.02;
        p.vy -= (dy / dist) * force * 0.02;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? "rgba(0,245,255,0.7)" : i % 3 === 1 ? "rgba(255,43,214,0.5)" : "rgba(255,255,255,0.35)";
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 100) {
          ctx.strokeStyle = `rgba(0, 245, 255, ${0.12 * (1 - d / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    });

    requestAnimationFrame(drawCosmos);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  if (ctx) drawCosmos();

  /* ——— Custom cursor ——— */
  const glow = document.getElementById("cursor-glow");
  const dot = document.getElementById("cursor-dot");
  let cursorX = 0;
  let cursorY = 0;
  let glowX = 0;
  let glowY = 0;

  document.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    cursorX = e.clientX;
    cursorY = e.clientY;
    if (dot) {
      dot.style.left = `${cursorX}px`;
      dot.style.top = `${cursorY}px`;
    }
  });

  function animateCursor() {
    glowX += (cursorX - glowX) * 0.12;
    glowY += (cursorY - glowY) * 0.12;
    if (glow) {
      glow.style.left = `${glowX}px`;
      glow.style.top = `${glowY}px`;
    }
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll("a, button, input, textarea, .tilt-card").forEach((el) => {
    el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  });

  /* ——— Magnetic buttons ——— */
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });

  /* ——— 3D tilt cards ——— */
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale3d(1.02, 1.02, 1.02)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  /* ——— Header scroll ——— */
  const header = document.querySelector(".header");
  window.addEventListener(
    "scroll",
    () => header?.classList.toggle("scrolled", window.scrollY > 50),
    { passive: true }
  );

  /* ——— Mobile menu ——— */
  const menuBtn = document.getElementById("menu-btn");
  const navLinks = document.getElementById("nav-links");
  menuBtn?.addEventListener("click", () => {
    const open = navLinks?.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(!!open));
  });
  navLinks?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      navLinks?.classList.remove("open");
      menuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  /* ——— Reveal on scroll ——— */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add("visible"), i * 80);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  /* ——— Count up stats ——— */
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        const start = performance.now();
        const duration = 1400;
        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          el.textContent = Math.round(target * eased);
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
  });

  /* ——— Scramble text on loader ——— */
  const CHARS = "!<>-_\\/[]{}—=+*^?#________";
  function scramble(el, finalText, duration = 1200) {
    if (!el) return;
    const start = performance.now();
    const from = el.textContent;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const progress = Math.floor(t * finalText.length);
      let out = "";
      for (let i = 0; i < finalText.length; i++) {
        out +=
          i < progress
            ? finalText[i]
            : CHARS[Math.floor(Math.random() * CHARS.length)];
      }
      el.textContent = out;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = finalText;
    };
    requestAnimationFrame(tick);
  }

  document.querySelectorAll("[data-scramble]").forEach((el) => {
    scramble(el, el.textContent.trim(), 800);
  });

  document.querySelectorAll("[data-scramble-hover]").forEach((el) => {
    const original = el.textContent.trim();
    el.addEventListener("mouseenter", () => scramble(el, original, 400));
  });

  /* ——— Brief form → Telegram ——— */
  document.getElementById("brief-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const lines = [
      "✨ Бриф с сайта obscurixx",
      "",
      form.name.value.trim() ? `Имя: ${form.name.value.trim()}` : null,
      form.project.value.trim() ? `Проект: ${form.project.value.trim()}` : null,
      form.details.value.trim() ? `Детали: ${form.details.value.trim()}` : null,
    ].filter(Boolean);
    const url = `https://t.me/${TG_USER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
    form.reset();
  });

  /* ——— Parallax hero on scroll ——— */
  const heroInner = document.querySelector(".hero-inner");
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (heroInner && y < window.innerHeight) {
        heroInner.style.transform = `translateY(${y * 0.25}px)`;
        heroInner.style.opacity = String(1 - y / (window.innerHeight * 0.9));
      }
    },
    { passive: true }
  );
})();
