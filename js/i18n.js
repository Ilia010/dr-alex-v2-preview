/* Язык страницы задаётся URL: русская версия — /, иврит — /he/.
   Текст обеих версий лежит в HTML, JavaScript не переводит контент: он
   отмечает активную кнопку языка и (только для людей) предлагает иврит,
   если locale браузера иврит. Редиректа нет — индексации это не вредит. */

function saveLang(lang) {
  try { localStorage.setItem("lang", lang); } catch (e) { /* приватный режим */ }
}

function savedLang() {
  try {
    const value = localStorage.getItem("lang");
    return value === "he" || value === "ru" ? value : null;
  } catch (e) {
    return null;
  }
}

function initLangHint(lang) {
  const hint = document.querySelector("[data-lang-hint]");
  if (!hint || lang !== "ru" || savedLang()) return;

  const langs = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language || ""];
  const prefersHebrew = langs.some((l) => String(l).toLowerCase().startsWith("he"));
  if (!prefersHebrew || navigator.webdriver) return;

  hint.hidden = false;

  const close = hint.querySelector("[data-lang-hint-close]");
  if (close) {
    close.addEventListener("click", () => {
      saveLang("ru");
      hint.hidden = true;
    });
  }

  const go = hint.querySelector("[data-lang-hint-go]");
  if (go) go.addEventListener("click", () => saveLang("he"));
}

function initLang() {
  const lang = document.documentElement.lang === "he" ? "he" : "ru";

  document.querySelectorAll("[data-lang-btn]").forEach((el) => {
    const active = el.dataset.langBtn === lang;
    if (el.tagName === "BUTTON") {
      el.setAttribute("aria-pressed", String(active));
    } else if (active) {
      el.setAttribute("aria-current", "page");
    } else {
      el.removeAttribute("aria-current");
    }
    el.addEventListener("click", () => saveLang(el.dataset.langBtn));
  });

  initLangHint(lang);
}
