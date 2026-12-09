/* ---------- год в подвале ---------- */
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

initLang();

/* ---------- topbar: тень при скролле ---------- */
const topbar = document.querySelector(".topbar");
if (topbar) {
  const onScroll = () => topbar.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- hero canvas: мягкий анимированный градиент ---------- */
(function heroCanvas() {
  const canvas = document.querySelector("[data-hero-canvas]");
  if (!canvas || !canvas.getContext) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

  const blobs = [
    { x: 0.25, y: 0.3, r: 0.38, hue: "rgba(13, 122, 110, 0.32)", sx: 0.00021, sy: 0.00017, phase: 0 },
    { x: 0.72, y: 0.22, r: 0.3, hue: "rgba(47, 111, 237, 0.24)", sx: 0.00016, sy: 0.00023, phase: 2 },
    { x: 0.55, y: 0.68, r: 0.34, hue: "rgba(111, 227, 201, 0.26)", sx: 0.00019, sy: 0.00014, phase: 4 }
  ];

  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    blobs.forEach((b) => {
      const x = (b.x + Math.sin(t * b.sx + b.phase) * 0.08) * w;
      const y = (b.y + Math.cos(t * b.sy + b.phase) * 0.08) * h;
      const r = b.r * Math.max(w, h);
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, b.hue);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  resize();
  window.addEventListener("resize", resize);

  if (reduceMotion) {
    draw(0);
    return;
  }

  let raf;
  function loop(t) {
    draw(t);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(loop);
    }
  });
})();

/* ---------- scroll reveal ---------- */
(function scrollReveal() {
  const items = document.querySelectorAll("[data-reveal]");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  document.querySelectorAll("[data-reveal-group]").forEach((group) => {
    Array.from(group.children).forEach((child, i) => child.style.setProperty("--i", i));
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  items.forEach((el) => io.observe(el));
})();

/* ---------- анимированные счётчики ---------- */
(function counters() {
  const nodes = document.querySelectorAll("[data-count-to]");
  if (!nodes.length || !("IntersectionObserver" in window)) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.countTo);
    const suffix = el.dataset.countSuffix || "";
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = Math.round(target * eased);
      el.textContent = value + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  nodes.forEach((el) => io.observe(el));
})();

/* ---------- параллакс фото врача ---------- */
(function heroParallax() {
  const photo = document.querySelector("[data-parallax]");
  if (!photo || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      photo.style.transform = `translateY(${Math.min(y * 0.08, 40)}px)`;
    },
    { passive: true }
  );
})();

/* ---------- поле описания проблемы растёт под текст ---------- */
document.querySelectorAll("textarea").forEach((area) => {
  const grow = () => {
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight}px`;
  };

  grow();
  area.addEventListener("input", grow);
  window.addEventListener("resize", grow);
});

/* ---------- запись через WhatsApp ---------- */
const WA_NUMBER = "972552946487";

const form = document.querySelector("[data-booking-form]");

if (form) {
  const status = form.querySelector("[data-form-status]");

  const say = (text, state) => {
    if (!status) return;
    status.textContent = text;
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const isHe = document.documentElement.lang === "he";
    const data = new FormData(form);
    const get = (key) => String(data.get(key) || "").trim();

    const name = get("name");
    const phone = get("phone");

    if (!name || !phone) {
      say(
        isHe ? "מלאו שם וטלפון — ואשמח לחזור אליכם." : "Укажите имя и телефон — и я свяжусь с вами.",
        "error"
      );
      (!name ? form.elements.name : form.elements.phone).focus();
      return;
    }

    const place = form.elements.place;
    const placeText = place && place.selectedIndex >= 0 ? place.options[place.selectedIndex].text : "";

    const lines = isHe
      ? [
          "בקשת תור — אתר אלכסנדר פריחודקו",
          `שם: ${name}`,
          `טלפון: ${phone}`,
          get("email") ? `דוא״ל: ${get("email")}` : "",
          placeText ? `מקום: ${placeText}` : "",
          get("when") ? `מועד מועדף: ${get("when")}` : "",
          get("message") ? `מה מטריד: ${get("message")}` : ""
        ]
      : [
          "Заявка на приём — сайт Александра Приходько",
          `Имя: ${name}`,
          `Телефон: ${phone}`,
          get("email") ? `Email: ${get("email")}` : "",
          placeText ? `Место приёма: ${placeText}` : "",
          get("when") ? `Удобное время: ${get("when")}` : "",
          get("message") ? `Комментарий: ${get("message")}` : ""
        ];

    const text = lines.filter(Boolean).join("\n");
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

    say(isHe ? "פותח וואטסאפ עם הבקשה…" : "Открываю WhatsApp с вашей заявкой…");
    window.open(url, "_blank", "noopener");
  });
}

/* ---------- галерея документов ---------- */
const lightbox = document.querySelector("[data-lightbox]");

if (lightbox) {
  const img = lightbox.querySelector("[data-lightbox-img]");
  const caption = lightbox.querySelector("[data-lightbox-caption]");
  const closeBtn = lightbox.querySelector(".lightbox__close");
  let lastFocus = null;

  const open = (src, text) => {
    lastFocus = document.activeElement;
    img.src = src;
    img.alt = text || "";
    if (caption) caption.textContent = text || "";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  };

  const close = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    img.src = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  document.querySelectorAll("[data-doc]").forEach((card) => {
    card.addEventListener("click", () => {
      const thumb = card.querySelector("img");
      const title = card.querySelector("strong");
      open(card.dataset.doc, title ? title.textContent : thumb ? thumb.alt : "");
    });
  });

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });

  if (closeBtn) closeBtn.addEventListener("click", close);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("is-open")) close();
  });
}
