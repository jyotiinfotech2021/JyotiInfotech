/* Jyoti Infotech — site interactions */
(function () {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Header shadow + back-to-top ---------- */
  const header = $("#header");
  const toTop = $("#toTop");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);
    toTop.classList.toggle("show", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger");
  const nav = $("#nav");
  const closeMenu = () => {
    nav.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  };
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  // On mobile, first tap on "Services" opens the submenu
  $(".nav__has-drop > .nav__link").addEventListener("click", (e) => {
    if (window.innerWidth <= 960) {
      const li = e.currentTarget.parentElement;
      if (!li.classList.contains("open")) { e.preventDefault(); li.classList.add("open"); return; }
    }
  });
  $$(".nav a").forEach((a) =>
    a.addEventListener("click", (e) => {
      if (e.defaultPrevented) return;
      closeMenu();
    })
  );

  /* ---------- Active nav link on scroll ---------- */
  const links = $$(".nav__link");
  const sections = $$("main section[id]");
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        const match = links.find((l) => l.getAttribute("href") === "#" + id);
        if (match) { links.forEach((l) => l.classList.remove("active")); match.classList.add("active"); }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------- Hero word rotator (typewriter) ---------- */
  const rotator = $("#rotator");
  const words = ["Startups", "Enterprises", "Healthcare", "FinTech", "Retail", "Manufacturing"];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && rotator) {
    let wi = 0, ci = words[0].length, deleting = true;
    const tick = () => {
      const word = words[wi];
      ci += deleting ? -1 : 1;
      rotator.textContent = word.slice(0, ci) || " ";
      let delay = deleting ? 55 : 95;
      if (!deleting && ci === word.length) { deleting = true; delay = 1800; }
      else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; delay = 300; }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 2000);
  }

  /* ---------- Reveal on scroll + skill bars ---------- */
  const revealer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.classList.add("in");
        $$("[data-width]", el).forEach((b) => (b.style.width = b.dataset.width + "%"));
        obs.unobserve(el);
      });
    },
    { threshold: 0.15 }
  );
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + "ms";
    revealer.observe(el);
  });

  /* ---------- Tech tabs ---------- */
  $$(".tab").forEach((tab) =>
    tab.addEventListener("click", () => {
      $$(".tab").forEach((t) => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
      $$(".tabs__panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      $("#" + tab.dataset.tab).classList.add("active");
    })
  );

  /* ---------- Work filters ---------- */
  $$("#work .filter").forEach((btn) =>
    btn.addEventListener("click", () => {
      $$("#work .filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      $$(".work").forEach((w) => w.classList.toggle("hide", f !== "all" && w.dataset.cat !== f));
    })
  );

  /* ---------- Testimonial slider (homepage only) ---------- */
  const slider = $("#slider");
  if (slider) {
    const track = $(".slider__track", slider);
    const slides = $$(".quote", track);
    const dotsWrap = $(".slider__dots", slider);
    let index = 0, timer;
    slides.forEach((_, i) => {
      const d = document.createElement("button");
      d.setAttribute("aria-label", "Go to testimonial " + (i + 1));
      d.addEventListener("click", () => go(i));
      dotsWrap.appendChild(d);
    });
    const dots = $$("button", dotsWrap);
    const go = (i) => {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, n) => d.classList.toggle("active", n === index));
      restart();
    };
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(index + 1), 6000); };
    $$(".slider__btn", slider).forEach((b) => b.addEventListener("click", () => go(index + +b.dataset.dir)));
    slider.addEventListener("mouseenter", () => clearInterval(timer));
    slider.addEventListener("mouseleave", restart);
    go(0);
  }

  /* ---------- Contact form → email (via FormSubmit.co) ---------- */
  // Messages are forwarded to this inbox. After FormSubmit sends its one-time
  // activation email, you can replace the address in FORM_ENDPOINT with the
  // random alias it gives you, so the address isn't visible in the page code.
  const CONTACT_EMAIL = "business.jyotiinfotech@gmail.com";
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/" + CONTACT_EMAIL;
  const form = $("#contactForm");
  if (form) {
    const status = $("#formStatus");
    const setErr = (input, msg) => {
      const field = input.closest(".field");
      field.classList.toggle("invalid", !!msg);
      $(".error", field).textContent = msg || "";
    };
    const validators = {
      name: (v) => (v.trim().length < 2 ? "Please enter your name." : ""),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email."),
      phone: (v) => (!v.trim() || /^[+\d][\d\s-]{6,}$/.test(v.trim()) ? "" : "Please enter a valid phone number."),
      message: (v) => (v.trim().length < 10 ? "Tell us a little more (10+ characters)." : ""),
    };
    Object.keys(validators).forEach((k) => {
      const input = form.elements[k];
      input.addEventListener("blur", () => setErr(input, validators[k](input.value)));
      input.addEventListener("input", () => input.closest(".field").classList.contains("invalid") && setErr(input, validators[k](input.value)));
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      Object.keys(validators).forEach((k) => {
        const msg = validators[k](form.elements[k].value);
        setErr(form.elements[k], msg);
        if (msg) ok = false;
      });
      if (!ok) { status.className = "form__status"; status.textContent = ""; return; }

      // Spam trap: real visitors never fill the hidden "_honey" field
      if (form.elements._honey.value) return;

      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      btn.textContent = "Sending…";
      status.className = "form__status";
      status.textContent = "";

      const data = Object.fromEntries(new FormData(form));
      const payload = {
        Name: data.name,
        Email: data.email,
        Phone: data.phone || "—",
        Service: data.service,
        Budget: data.budget,
        Message: data.message,
        _replyto: data.email,
        _subject: `New enquiry from ${data.name} — Jyoti Infotech website`,
        _template: "table",
        _captcha: "false",
      };

      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      })
        .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
        .then(({ ok, json }) => {
          if (!ok || String(json.success) !== "true") throw new Error(json.message || "Send failed");
          status.className = "form__status ok";
          status.textContent = "Thanks! We've received your message and will reply within one business day.";
          form.reset();
        })
        .catch(() => {
          status.className = "form__status err";
          status.innerHTML = 'Sorry, your message could not be sent. Please email us at <a href="mailto:' +
            CONTACT_EMAIL + '">' + CONTACT_EMAIL + "</a>.";
        })
        .finally(() => {
          btn.disabled = false;
          btn.textContent = "Send Message";
        });
    });
  }

  /* ---------- Newsletter ---------- */
  $("#newsletter").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", e.target);
    input.value = "";
    input.placeholder = "Subscribed — thank you!";
  });
})();
