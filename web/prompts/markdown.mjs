import { number, htmlName, site } from './guide.mjs'

// End lines at word boundaries, keep closing punctuation with the word,
// and let GitHub's copy button carry the whole prompt in a single block.
function wrap(language, command) {
  const out = []
  const compact = /^(ja|zh)/.test(language)
  const cells = (s) =>
    [...s].reduce((n, c) => n + (/[\u2e80-\u9fff\uac00-\ud7af\uff01-\uff60]/u.test(c) ? 2 : 1), 0)
  const words = new Intl.Segmenter(language, { granularity: 'word' })
  // Start a new line at each sentence. Balance longer sentences across lines.
  for (const sentence of command.split(compact ? /(?<=[。！？])/u : /(?<=[.!?]) +/u)) {
    const parts = [...words.segment(sentence)].map((x) => x.segment)
    let remaining = sentence
    let line = ''
    for (const [i, part] of parts.entries()) {
      const length = cells(remaining)
      const target = length / Math.ceil(length / 74)
      const boundary =
        /\s$/u.test(line) || (compact && /[^\u0000-\u00ff]/u.test(line.slice(-1) + part[0]))
      const free = !/^[,.:!?…。！？、，：）’”]/u.test(part) && !/[（(‘“]$/u.test(line)
      const breakable = length > 74 && part.trim() && boundary && free
      if (
        breakable &&
        cells(line + part) > target &&
        cells(line) >= target * 0.68 &&
        i + 1 < parts.length
      ) {
        out.push(line.trimEnd())
        remaining = remaining.slice(line.length)
        line = ''
      }
      line += part
    }
    if (line.trim()) out.push(line.trimEnd())
  }
  return out.join('\n')
}

export function markdown({ tag, ui, languages, groups, issues, field }) {
  const url = site + 'prompts/' + (tag === 'en' ? '' : htmlName(tag))
  const other = Object.entries(languages).map(([code, item]) =>
    code === tag ? '**' + item.name + '**' : '[' + item.name + '](../' + code + '/PROMPTS.md)',
  )
  const main = tag === 'en' ? '../../README.md' : 'README.md'
  const doc = [
    other.join(' · '),
    '# ' + ui.title,
    '[**' +
      ui.web +
      '**](' +
      url +
      ') · [' +
      ui.install +
      '](' +
      main +
      '#install) · [' +
      field.name +
      '](GUIDE.md) · [Realism Lab](' +
      main +
      ')',
    ui.intro,
    '<a id="contents"></a>',
    '## ' + ui.index,
  ]
  const topics = Object.entries(groups)
  const lines = ['| 01 – 30 | 31 – 60 | 61 – 90 |', '| --- | --- | --- |']
  for (let r = 0; r < 5; r++) {
    const links = [r, r + 5, r + 10].map((i) => {
      const [g, title] = topics[i]
      return '[' + title + '](#topic-' + g + ')'
    })
    lines.push('| ' + links.join(' | ') + ' |')
  }
  doc.push(lines.join('\n'))
  for (const [i, [key, topic]] of topics.entries()) {
    doc.push(
      '<a id="topic-' + key + '"></a>',
      '## ' + number(i * 6 + 1) + ' – ' + number(i * 6 + 6) + '   ' + topic,
    )
    for (const entry of issues.filter((x) => x.group === key)) {
      const { id, n, label, command, markdown, action } = entry
      doc.push(
        '<a id="q-' + id + '"></a>',
        '### ' + n + '   ' + label,
        '```text\n' + wrap(tag, command) + '\n```',
        '[' +
          action +
          '](' +
          markdown +
          ') · [' +
          field.name +
          '](GUIDE.md#' +
          field.routes[id] +
          ') · [' +
          ui.web +
          '](' +
          url +
          '#' +
          id +
          ')',
      )
    }
    doc.push('↑ [' + ui.index + '](#contents)')
  }
  return doc.join('\n\n') + '\n'
}
