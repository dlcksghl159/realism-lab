import { git, htmlName, site } from './guide.mjs'

export function html({ tag, ui, issues, groups, languages, install, field }) {
  const esc = (s) =>
    s
      .replaceAll('&', '&amp;')
      .replaceAll('"', '&quot;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
  const icon = (key) =>
    `<svg aria-hidden="true" width="20" height="20"><use href="#g-${key}"/></svg>`
  const langs = Object.entries(languages)
  const folder = git + '/blob/main/i18n/' + tag + '/'
  const url = site + 'prompts/'
  const alternatives = langs.map(
    ([lang]) => `<link rel="alternate" hreflang="${lang}" href="${url + htmlName(lang)}">`,
  )
  const menu = langs.map(
    ([lang, v]) =>
      `<a lang="${lang}" hreflang="${lang}" href="${htmlName(lang)}"${lang === tag ? ' aria-current="page"' : ''}>${esc(v.name)}</a>`,
  )
  const options = Object.entries(groups).map(
    ([key, name]) => `<option value="${key}">${esc(name)}</option>`,
  )
  const rows = issues.map(
    (x) =>
      `<li><a class="item" href="#${x.id}" data-group="${x.group}"><span>${x.n}</span>${esc(x.label)}${icon('arrow')}</a></li>`,
  )
  const articles = issues.map(
    (x) => `<article id="${x.id}" data-image="../${x.image}" data-topic="${esc(x.topic)}">
      <h2 tabindex="-1"><span>${x.n} </span>${esc(x.label)}</h2>
      <p class="body" dir="auto"><code>$realism-lab</code> ${esc(x.command.slice('$realism-lab '.length))}</p>
      <a class="related" href="${esc(x.destination)}">${esc(x.action)}${icon('out')}</a>
      <a class="field" href="${folder}GUIDE.md#${field.routes[x.id]}">${esc(field.name)} ${icon('out')}</a>
      <a class="up" href="#list">↑ ${esc(ui.browse)}</a>
    </article>`,
  )
  return `<!doctype html>
<html lang="${tag}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(ui.title)} · Realism Lab</title>
  <meta name="description" content="${esc(ui.intro)}">
  <meta name="theme-color" content="#10110f">
  <meta property="og:image" content="${site}reed/stills/realism-lab.jpg">
  <link rel="icon" href="../mark.svg">
  <link rel="canonical" href="${url + htmlName(tag)}">
  ${alternatives.join('\n  ')}
  <link rel="stylesheet" href="guide.css">
  <script defer src="guide.js"></script>
</head>
<body>
<svg class="icons" aria-hidden="true" width="0" height="0" xmlns="http://www.w3.org/2000/svg">
  <symbol id="g-arrow" viewBox="0 0 24 24"><path d="M3 12h17M13 5l7 7-7 7"/></symbol>
  <symbol id="g-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
  <symbol id="g-out" viewBox="0 0 24 24"><path d="m5 19 14-14M6 5h13v13"/></symbol>
  <symbol id="g-copy" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M4 16H3V5a2 2 0 0 1 2-2h10v1"/></symbol>
  <symbol id="g-check" viewBox="0 0 24 24"><path d="m4 12 5 5L21 5"/></symbol>
  <symbol id="g-mag" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></symbol>
  <symbol id="g-close" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></symbol>
  <symbol id="g-locale" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/></symbol>
  <symbol id="g-link" viewBox="0 0 24 24"><path d="m10 7 3-3a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3m-6-1 8-8"/></symbol>
</svg>
<a class="skip" href="#view">${esc(ui.skip)}</a>
<header>
  <div class="wrap mast">
    <a class="brand" href="../"><img src="../mark.svg" width="31" height="31" alt="">Realism Lab</a>
    <details id="lang">
      <summary aria-label="${esc(ui.language + ' · ' + languages[tag].name)}">${icon('locale')}<span>${esc(languages[tag].name)}</span><b>${esc(languages[tag].short)}</b>${icon('down')}</summary>
      <nav aria-label="${esc(ui.language)}">${menu.join('\n        ')}</nav>
    </details>
    <a class="install" href="${install}">${esc(ui.install)} ${icon('out')}</a>
  </div>
</header>
<main class="wrap">
  <div id="list">
    <h1>${esc(ui.title)}</h1>
    <div class="enhance" role="search" aria-label="${esc(ui.search)}">
      <div class="searchbox">
        ${icon('mag')}<input type="search" id="q" placeholder="${esc(ui.find)}" aria-label="${esc(ui.find)}" autocomplete="off" spellcheck="false" maxlength="150">
        <button id="clear" aria-label="${esc(ui.clear)}" hidden>${icon('close')}</button>
      </div>
      <div class="topics">
        <label><select id="topic" aria-label="${esc(ui.topic)}"><option value="">${esc(ui.all)}</option>${options.join('')}</select>${icon('down')}</label>
        <button id="jump" aria-expanded="false" aria-controls="choices"><span>${esc(ui.browse)}</span>${icon('down')}</button>
        <span role="status" data-label="${esc(ui.results)}" id="count"></span>
      </div>
    </div>
    <nav id="choices" aria-label="${esc(ui.choose)}">
      <ol>${rows.join('\n        ')}</ol>
    </nav>
    <div id="empty" hidden>${esc(ui.empty)} <button id="show">${esc(ui.show)}</button></div>
  </div>
  <section id="view" tabindex="-1" aria-label="${esc(ui.browse)}">
    <div class="photo enhance">
      <img id="still" alt="" width="1280" height="640">
      <div class="ribbon">
        <span id="position"></span><span id="category"></span>
        <button id="prev" aria-label="${esc(ui.prev)}">${icon('arrow')}</button>
        <button id="next" aria-label="${esc(ui.next)}">${icon('arrow')}</button>
      </div>
    </div>
    <div class="reading">
      <div id="pages">${articles.join('\n    ')}</div>
      <div class="enhance tools">
        <button id="copy" data-done="${esc(ui.copied)}" data-manual="${esc(ui.manual)}">${icon('copy')}${icon('check')}<span>${esc(ui.copy)}</span></button>
        <button id="share" data-done="${esc(ui.shared)}" aria-label="${esc(ui.share)}" title="${esc(ui.share)}">${icon('link')}${icon('check')}</button>
        <div id="action"></div>
      </div>
      <div role="status" class="enhance" id="note"></div>
      <input readonly hidden id="url" aria-label="${esc(ui.share)}">
      <a class="browse" href="#list">${esc(ui.browse)} ${icon('down')}</a>
    </div>
    <p class="sr" id="announce" role="status"></p>
  </section>
</main>
<footer class="wrap">
  <p>${esc(ui.intro)}</p>
  <div class="books">
    <a id="field" href="${folder}GUIDE.md">${esc(field.name)} ${icon('out')}</a>
    <a id="source" href="${folder}PROMPTS.md">${esc(ui.github)} ${icon('out')}</a>
  </div>
</footer>
</body>
</html>
`
}
