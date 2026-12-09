/* Собирает ивритские страницы новой версии сайта (public-v2) из русских.
   Запуск: node public-v2/tools/build-he.js
   Источник фраз берётся из общего словаря tools/he-dictionary.js (не изменяется).
   Результат: public-v2/he/*.html

   Отличия от tools/build-he.js: другой корень (public-v2) и несколько
   дополнительных подписей, которых в прежней версии дизайна не было
   (плитки со цифрами). Иврит лежит в готовом HTML — для индексации. */

const fs = require('fs');
const path = require('path');
const BASE = require('../../tools/he-dictionary');
const EXTRA = require('./he-extra');
const HE = { ...BASE.HE, ...EXTRA.HE };
const META = { ...BASE.META, ...EXTRA.META };

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'he');
const DOMAIN = 'https://dr-alex.me';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');

function replaceOnce(s, from, to, label) {
  if (s.split(from).length - 1 !== 1) throw new Error(`build-he: expected one ${label}, got ${s.split(from).length - 1}`);
  return s.replace(from, to);
}

function localizeLd(source, page) {
  const match = source.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
  if (!match) throw new Error('build-he: JSON-LD block not found');
  const json = JSON.parse(match[1]);

  if (json['@graph']) {
    for (const node of json['@graph']) {
      if (node['@type'] === 'WebSite') {
        node.name = 'אלכסנדר פריחודקו — אוסטאופת';
        node.inLanguage = ['he', 'ru'];
      }
      if (node['@type'] === 'Physician') {
        node.name = 'אלכסנדר פריחודקו';
        node.alternateName = ['אלכסנדר פריחודקו', 'Alexandr Prikhodko', 'Александр Приходько'];
        node.jobTitle = 'רופא נוירולוג, מועמד למדעי הרפואה, אוסטאופת';
        node.url = page === 'index' ? `${DOMAIN}/he/` : `${DOMAIN}/he/education.html`;
        node.description = 'רופא נוירולוג, מועמד למדעי הרפואה ואוסטאופת, דוקטור לאוסטאופתיה של אירופה (D.O.E.). קבלה בחיפה, בבת ים ובמרפאת השיניים «איצקוביץ׳ דנט».';
        node.telephone = '+972552946487';
        node.knowsLanguage = ['he', 'ru'];
        node.knowsAbout = ['אוסטאופתיה', 'אוסטאופתיה ביודינמית', 'גישה קרניוסוקרלית', 'שיטת בוסקה', 'נוירולוגיה'];
        node.address = {
          '@type': 'PostalAddress',
          streetAddress: 'הגליל 27א',
          addressLocality: 'חיפה',
          addressRegion: 'IL-HA',
          postalCode: '3224135',
          addressCountry: 'IL'
        };
        node.geo = { '@type': 'GeoCoordinates', latitude: 32.794848, longitude: 35.012853 };
        node.location[0].name = 'קבלה בחיפה';
        node.location[0].address.streetAddress = 'הגליל 27א';
        node.location[0].address.addressLocality = 'חיפה';
        node.location[0].address.postalCode = '3224135';
        node.location[0].geo = { '@type': 'GeoCoordinates', latitude: 32.794848, longitude: 35.012853 };
        node.location[1].name = 'קבלה בבת ים';
        node.location[1].address.streetAddress = 'ירושלים 28א';
        node.location[1].address.addressLocality = 'בת ים';
        node.location[1].address.postalCode = '5938302';
        node.location[1].geo = { '@type': 'GeoCoordinates', latitude: 32.05275, longitude: 34.759079 };
        node.areaServed = [
          { '@type': 'City', name: 'חיפה' },
          { '@type': 'City', name: 'בת ים' },
          { '@type': 'Country', name: 'ישראל' }
        ];
        node.worksFor.name = 'מרפאת שיניים «איצקוביץ׳ דנט»';
        node.worksFor.address.streetAddress = 'נתיב חן 2';
        node.worksFor.address.addressLocality = 'חיפה';
        node.alumniOf[0].name = 'האוניברסיטה הרפואית ע״ש סצ׳נוב, מוסקבה';
        node.alumniOf[1].name = 'האקדמיה הרפואית של סנקט פטרבורג — המכון לרפואה אוסטאופתית';
        node.alumniOf[2].name = 'אוניברסיטת ז׳נבה, שווייץ';
        node.memberOf[0].name = 'האגודה האוסטאופתית הרוסית (ROSA)';
        node.hasCredential[0].name = 'D.O.E. — דוקטור לאוסטאופתיה של אירופה';
        node.hasCredential[1].name = 'הסבה מקצועית לאוסטאופתיה, 3,000 שעות';
        node.hasCredential[2].name = 'מועמד למדעי הרפואה';
      }
    }
  } else if (json['@type'] === 'BreadcrumbList') {
    json.itemListElement[0].name = 'דף הבית';
    json.itemListElement[0].item = `${DOMAIN}/he/`;
    json.itemListElement[1].name = 'השכלה ותעודות';
    json.itemListElement[1].item = `${DOMAIN}/he/education.html`;
  }

  const pretty = JSON.stringify(json, null, 2).split('\n').map((line) => '  ' + line).join('\n');
  return source.replace(match[0], `<script type="application/ld+json">\n${pretty}\n  </script>`);
}

function build(page) {
  const srcName = page === 'index' ? 'index.html' : 'education.html';
  let s = fs.readFileSync(path.join(ROOT, srcName), 'utf8');
  const m = META[page];

  // 1. Тексты из словаря
  s = s.replace(/<([a-z][a-z0-9]*)([^>]*\bdata-i18n="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/gi, (full, tag, attrs, key, text) => {
    const value = HE[key];
    return value == null ? full : `<${tag}${attrs}>${esc(value)}</${tag}>`;
  });

  // 2. Placeholders
  s = s.replace(/<(input|textarea)\b[^>]*>/gi, (tag) => {
    const key = (tag.match(/data-i18n-ph="([^"]+)"/) || [])[1];
    if (!key || !(key in HE)) return tag;
    return tag.replace(/placeholder="[^"]*"/, `placeholder="${escAttr(HE[key])}"`);
  });

  // 3. Непереведённые служебные строки
  const fixed = [
    ['<a class="skip" href="#main">Перейти к содержанию</a>', `<a class="skip" href="#main">${esc(HE['ui.skip'])}</a>`],
    ['aria-label="Основная навигация"', `aria-label="${escAttr(HE['ui.navAria'])}"`],
    ['aria-label="Язык сайта"', `aria-label="${escAttr(HE['ui.langAria'])}"`],
    ['<p class="eyebrow">Instagram · Facebook · клиники</p>', `<p class="eyebrow">${esc(HE['ui.linksEyebrow'])}</p>`],
    ['<p class="eyebrow">timeline</p>', `<p class="eyebrow">${esc(HE['ui.timeline'])}</p>`],
    ['<p class="eyebrow">diplomas · certificates</p>', `<p class="eyebrow">${esc(HE['ui.diplomas'])}</p>`],
    ['aria-label="Закрыть"', `aria-label="${escAttr(HE['ui.close'])}"`],
    ['<meta name="geo.placename" content="Хайфа, Бат-Ям">', '<meta name="geo.placename" content="חיפה, בת ים">'],
    ['<meta name="author" content="Приходько Александр Ефимович">', `<meta name="author" content="${escAttr('פריחודקו אלכסנדר אפימוביץ׳')}">`],
    ['<meta property="og:image:alt" content="Александр Приходько — остеопат в Хайфе и Бат-Яме">', `<meta property="og:image:alt" content="${escAttr('אלכסנדר פריחודקו — אוסטאופת בחיפה ובבת ים')}">`],
    ['<meta property="og:image" content="https://dr-alex.me/img/og-cover.jpg">', '<meta property="og:image" content="https://dr-alex.me/img/og-cover-he.jpg">'],
    ['<meta name="twitter:image" content="https://dr-alex.me/img/og-cover.jpg">', '<meta name="twitter:image" content="https://dr-alex.me/img/og-cover-he.jpg">'],
    ['alt="Александр Приходько, врач-остеопат"', `alt="${escAttr('אלכסנדר פריחודקו, אוסטאופת')}"`],
    ['<span class="btn__arrow" aria-hidden="true">→</span>', '<span class="btn__arrow" aria-hidden="true">←</span>'],
    // Новые плитки со цифрами (в прежней версии дизайна их не было)
    ['>лет практики<', '>שנות ניסיון<'],
    ['>год начала практики<', '>תחילת העבודה הקלינית<'],
    ['>обучение остеопатии<', '>לימודי אוסטאופתיה<'],
    ['>доктор остеопатии Европы<', '>דוקטור לאוסטאופתיה של אירופה<'],
    ['data-count-suffix=" ч."', 'data-count-suffix=" ש׳"'],
    // Опечатка в общем словаре (латинские «iol» внутри слова)
    ['פלבiolוג', 'פלבולוג']
  ];
  for (const [from, to] of fixed) if (s.includes(from)) s = s.split(from).join(to);

  // Баннер иврита нужен только на русских страницах
  s = s.replace(/  <aside class="lang-hint"[\s\S]*?<\/aside>\n\n/, '');

  const docAlts = {
    'Диплом о переподготовке по остеопатии, СПбМАПО, 2007': 'דיפלומה בהסבה לאוסטאופתיה, סנקט פטרבורג, 2007',
    "Свидетельство École Supérieure d'Ostéopathie, Париж": 'תעודת École Supérieure d’Ostéopathie, פריז',
    'Диплом D.O.E. — доктор остеопатии Европы, Женева': 'דיפלומה D.O.E. — דוקטור לאוסטאופתיה של אירופה, ז׳נבה',
    'Сертификат по биодинамической остеопатии, 350 часов': 'תעודה באוסטאופתיה ביודינמית, 350 שעות',
    'Сертификат метода Бюске, физиологические цепи': 'תעודת שיטת בוסקה — שרשראות פיזיולוגיות',
    'Сертификат курса по краниальному полю, 216 часов': 'תעודת קורס בגישה קרניוסוקרלית, 216 שעות',
    'Сертификат Evidence Updates — торакальный выход': 'תעודת Evidence Updates — פתח בית החזה',
    'Сертификат Evidence Updates — коленный сустав': 'תעודת Evidence Updates — מפרק הברך',
    'Полный курс биомеханики. НАПС · 72 академических часа · 16.09.2025': 'קורס מלא בביומכניקה. האקדמיה הלאומית למקצועות עכשוויים · 72 שעות · 16.09.2025',
    'Пельвиолог: специалист по работе с тазовым дном. НАПС · 157 академических часов · 28.09.2026': 'פלבולוג: מומחה לטיפול בקרקעית האגן. האקדמיה הלאומית למקצועות עכשוויים · 157 שעות · 28.09.2026',
    'Лимфатические рефлексы по Чапману и Оуэнсу. Остеопатический центр, Латвия · 30 часов · 2014': 'רפלקסים לימפטיים לפי צ׳אפמן ואוונס. מרכז לאוסטאופתיה, לטביה · 30 שעות · 2014',
    'Стабилизация таза: теория и практика. Остеопатический центр, Латвия · 32 часа · 2013': 'ייצוב האגן: תיאוריה ופרקטיקה. מרכז לאוסטאופתיה, לטביה · 32 שעות · 2013',
    'Плечевой сустав: теория и практика. Остеопатический центр, Рига · 40 часов · 2011': 'מפרק הכתף: תיאוריה ופרקטיקה. מרכז לאוסטאופתיה, ריגה · 40 שעות · 2011',
    'Здоровье и ребёнок (BioBasics EU). Москва · 15 часов · декабрь 2018': 'בריאות והילד (BioBasics EU). מוסקבה · 15 שעות · דצמבר 2018',
    'Функциональная остеопатия. Ж. Монте, Санкт-Петербург · 2007–2008': 'אוסטאופתיה פונקציונלית. ז׳ מונטה, סנקט פטרבורג · 2007–2008',
    'Подтверждение участия в семинаре по функциональной остеопатии. Ж. Монте · 18.04.2008': 'אישור השתתפות בסמינר לאוסטאופתיה פונקציונלית. ז׳ מונטה · 18.04.2008',
    'Принципы остеопатии. Дж. Джелаус · 25 часов · 07–11.11.2012': 'עקרונות האוסטאופתיה. ג׳ ג׳ילאוס · 25 שעות · 07–11.11.2012',
    'Биодинамический подход в краниальном поле, фаза I. Дж. Джелаус · 24 часа · 07–10.01.2014': 'גישה ביודינמית בשדה הקרני, שלב I. ג׳ ג׳ילאוס · 24 שעות · 07–10.01.2014',
    'Височно-нижнечелюстной сустав: диагностика и лечение. Ж.-М. Ландузи, Санкт-Петербург · декабрь 2009': 'מפרק הלסת: אבחנה וטיפול. ז׳־מ. לנדוזי, סנקט פטרבורג · דצמבר 2009',
    'Краниальный и тазовый баланс, Барселона. Школа остеопатии · 32 часа · 04–06.07.2005': 'איזון קרניו-סקראלי ואגני, ברצלונה. בית ספר לאוסטאופתיה · 32 שעות · 04–06.07.2005',
    'Диплом по биодинамической остеопатии. Европейская академия · фазы 1–9 · декабрь 2022': 'דיפלומה באוסטאופתיה ביודינמית. האקדמיה האירופית · שלבים 1–9 · דצמבר 2022',
    'Диплом по детской остеопатии (DPO). Европейская академия · декабрь 2022': 'דיפלומה באוסטאופתיה לילדים (DPO). האקדמיה האירופית · דצמבר 2022',
    'Диплом врача, ММА им. Сеченова. Москва · 20.06.1996': 'דיפלומת רופא, האוניברסיטה הרפואית ע״ש סצ׳נוב. מוסקבה · 20.06.1996',
    'Кандидат медицинских наук. СПбГМУ им. Павлова · 16.05.2012': 'מועמד למדעי הרפואה. אוניברסיטת פבלוב, סנקט פטרבורג · 16.05.2012',
    'Сертификат действительного члена Российской остеопатической ассоциации (РОсА), Приходько Александр Ефимович, действителен до 31.12.2026': 'תעודת חבר מן המניין באגודה האוסטאופתית הרוסית (ROSA), תקף עד 31 בדצמבר 2026',
    'Сертификат членства в Israeli Osteopathic Medical Association (IOMA), Alexander Prichodko': 'תעודת חברות ב‑Israeli Osteopathic Medical Association (IOMA), Alexander Prichodko'
  };
  for (const [from, to] of Object.entries(docAlts)) {
    s = s.split(`alt="${from}"`).join(`alt="${escAttr(to)}"`);
  }

  // 4. Метаданные страницы
  s = s.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(m.title)}</title>`);
  s = s.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escAttr(m.description)}">`);
  s = s.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${DOMAIN}/${page === 'index' ? 'he/' : 'he/education.html'}">`);
  s = s.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escAttr(m.ogTitle)}">`);
  s = s.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escAttr(m.ogDescription)}">`);
  s = s.replace(/<meta property="og:site_name" content="[^"]*">/, `<meta property="og:site_name" content="${escAttr('אלכסנדר פריחודקו — אוסטאופת')}">`);
  s = s.replace(/<meta property="og:locale" content="[^"]*">/, '<meta property="og:locale" content="he_IL">');
  s = s.replace(/<meta property="og:locale:alternate" content="[^"]*">/, '<meta property="og:locale:alternate" content="ru_RU">');
  s = s.replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${escAttr(m.ogTitle)}">`);
  s = s.replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${escAttr(m.ogDescription)}">`);

  // 5. Язык документа и языковая навигация
  s = s.replace(/<html lang="ru" dir="ltr" data-title-he="[^"]*">/, '<html lang="he" dir="rtl">');
  const ruSelf = page === 'index' ? `${DOMAIN}/` : `${DOMAIN}/education.html`;
  const heSelf = page === 'index' ? `${DOMAIN}/he/` : `${DOMAIN}/he/education.html`;
  s = replaceOnce(s,
    `<link rel="canonical" href="${ruSelf}">`,
    `<link rel="canonical" href="${heSelf}">`, 'canonical');
  s = s.replace(/ {2}<link rel="alternate" hreflang="(?:ru|he|x-default)" href="[^"]*">\n/g, '');
  s = replaceOnce(s, '  <meta name="robots"',
    `  <link rel="alternate" hreflang="ru" href="${ruSelf}">\n` +
    `  <link rel="alternate" hreflang="he" href="${heSelf}">\n` +
    `  <link rel="alternate" hreflang="x-default" href="${ruSelf}">\n` +
    '  <meta name="robots"', 'hreflang insertion point');

  if (page === 'index') {
    s = replaceOnce(s,
      `        <a class="lang__btn" href="./" data-lang-btn="ru" hreflang="ru" lang="ru" aria-current="page">RU</a>\n        <a class="lang__btn" href="he/" data-lang-btn="he" hreflang="he" lang="he">עב</a>`,
      `        <a class="lang__btn" href="../" data-lang-btn="ru" hreflang="ru" lang="ru">RU</a>\n        <a class="lang__btn" href="./" data-lang-btn="he" hreflang="he" lang="he" aria-current="page">עב</a>`, 'language switcher');
  } else {
    s = replaceOnce(s,
      `        <a class="lang__btn" href="education.html" data-lang-btn="ru" hreflang="ru" lang="ru" aria-current="page">RU</a>\n        <a class="lang__btn" href="he/education.html" data-lang-btn="he" hreflang="he" lang="he">עב</a>`,
      `        <a class="lang__btn" href="../education.html" data-lang-btn="ru" hreflang="ru" lang="ru">RU</a>\n        <a class="lang__btn" href="education.html" data-lang-btn="he" hreflang="he" lang="he" aria-current="page">עב</a>`, 'language switcher');
  }

  // 6. Относительные пути: страница лежит в /he/
  for (const attr of ['href', 'src', 'data-doc']) {
    s = s.replace(new RegExp(`${attr}="(css/|js/|img/|favicon\\.ico|apple-touch-icon\\.png|site\\.webmanifest)`, 'g'),
      `${attr}="../$1`);
  }

  // 7. Биди-фикс: в RTL точка после латинской аббревиатуры «уезжает» влево.
  //    Невидимый LRM после финальной точки удерживает её на месте.
  s = s.replace(/>([^<>]*)</g, (full, text) => {
    if (!text.includes('D.O.E.')) return full;
    if (text.includes('"@context"') || text.includes('"@type"')) return full;
    return `>${text.replace(/D\.O\.E\./g, 'D.O.E.\u200E')}<`;
  });

  // 7b. Биди-фикс диапазонов дат: «07–10.01.2014» в RTL показывается
  //     как «10.01.2014–07». LRI/PDI удерживают диапазон в порядке LTR.
  //     Только текстовые узлы; скрипты (JSON-LD) не трогаем.
  const dateRange = /\d[\d.]*–\d[\d.]*/g;
  s = s
    .split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/i)
    .map((chunk, i) => (i % 2 ? chunk : chunk.replace(/>([^<>]*)</g, (full, text) =>
      (text.includes('–') ? `>${text.replace(dateRange, '\u2066$&\u2069')}<` : full))))
    .join('');

  // 7c. Биди-фикс телефона: в RTL-абзаце «+972 55-294-6487» распадается
  //     на куски и копируется с невидимыми символами. <bdi dir="ltr">
  //     держит номер единым LTR-фрагментом — и на экране, и в буфере обмена.
  //     Только текстовые узлы с ивритом: JSON-LD и ссылки-номера не трогаем.
  const phoneRe = /\+972[\s\u00A0\d-]{7,}/g;
  s = s
    .split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/i)
    .map((chunk, i) => (i % 2 ? chunk : chunk.replace(/>([^<>]*)</g, (full, text) => {
      if (!text.includes('+972') || !/[\u0590-\u05FF]/.test(text)) return full;
      return `>${text.replace(phoneRe, '<bdi dir="ltr">$&</bdi>')}<`;
    })))
    .join('');

  // 8. Микроразметка
  s = localizeLd(s, page);

  const outName = page === 'index' ? 'index.html' : 'education.html';
  fs.writeFileSync(path.join(OUT, outName), s, 'utf8');
  console.log('built', `he/${outName}`, s.length, 'chars');
}

fs.mkdirSync(OUT, { recursive: true });
build('index');
build('education');
