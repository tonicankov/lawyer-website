(function () {
  const OFFICE_EMAIL = "office@example.com"; // TODO: replace with the real address
  const LANGS = ["bg", "en", "de"];
  const nodes = document.querySelectorAll("[data-i18n]");

  // Bulgarian text is the HTML default; capture it so we can switch back.
  const bg = Object.assign({}, window.I18N_BG_EXTRA);
  nodes.forEach(n => { if (!(n.dataset.i18n in bg)) bg[n.dataset.i18n] = n.textContent; });
  const dict = { bg, en: window.I18N.en, de: window.I18N.de };
  let current = "bg";
  const t = key => (dict[current] && dict[current][key]) || bg[key] || "";

  function setLang(lang) {
    if (!LANGS.includes(lang)) lang = "bg";
    current = lang;
    nodes.forEach(n => { const v = dict[lang][n.dataset.i18n]; if (v) n.textContent = v; });
    document.documentElement.lang = lang;
    document.title = t("_title");
    document.querySelectorAll(".lang button").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    try { localStorage.setItem("lang", lang); } catch (e) {}
    const url = new URL(location.href);
    if (lang === "bg") url.searchParams.delete("lang"); else url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
  }

  document.querySelectorAll(".lang button").forEach(b =>
    b.addEventListener("click", () => setLang(b.dataset.lang)));

  let initial = new URLSearchParams(location.search).get("lang");
  if (!initial) { try { initial = localStorage.getItem("lang"); } catch (e) {} }
  if (initial && initial !== "bg") setLang(initial);

  // Mobile menu
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("main-nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", e => {
    if (e.target.tagName === "A") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
  });

  // Header border on scroll
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Reveal on scroll
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealEls = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(el => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(el => io.observe(el));
  }

  // Privacy dialog
  const dlg = document.getElementById("privacy");
  document.querySelectorAll(".open-privacy").forEach(a => a.addEventListener("click", e => {
    if (dlg.showModal) { e.preventDefault(); dlg.showModal(); }
  }));

  // Booking form: validate, then open a pre-filled email (no server needed)
  const form = document.getElementById("booking");
  const F = form.elements;
  const today = new Date().toISOString().split("T")[0];
  F.namedItem("date").min = today;
  const status = form.querySelector(".form-status");
  const mark = (input, bad) => input.closest(".field").classList.toggle("invalid", bad);

  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = F.namedItem("name").value.trim();
    const email = F.namedItem("email").value.trim();
    const badName = !name, badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), badConsent = !F.namedItem("consent").checked;
    mark(F.namedItem("name"), badName); mark(F.namedItem("email"), badEmail); mark(F.namedItem("consent"), badConsent);
    const first = [badName && F.namedItem("name"), badEmail && F.namedItem("email"), badConsent && F.namedItem("consent")].find(Boolean);
    if (first) { first.focus(); return; }

    const opt = sel => sel.options[sel.selectedIndex].textContent;
    const lines = [
      `${t("form.name")}: ${name}`,
      `${t("form.email")}: ${email}`,
      `${t("form.phone")}: ${F.namedItem("phone").value.trim() || "-"}`,
      `${t("form.topic")}: ${opt(F.namedItem("topic"))}`,
      `${t("form.format")}: ${opt(F.namedItem("format"))}`,
      `${t("form.date")}: ${F.namedItem("date").value || "-"}`,
      `${t("form.time")}: ${opt(F.namedItem("time"))}`,
      "",
      F.namedItem("message").value.trim()
    ];
    const subject = `${t("contact.title")}: ${name}`;
    location.href = `mailto:${OFFICE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    status.textContent = t("form.sent");
  });
  ["name", "email", "consent"].forEach(f => F.namedItem(f).addEventListener("input", () => mark(F.namedItem(f), false)));

  document.getElementById("year").textContent = new Date().getFullYear();
})();
