// Inputs supplied by the evaluator. No access to goals.
import { data, prepare } from '../../skills/realism-lab/scripts/start.mjs'
import { catalogue } from '../../skills/realism-lab/scripts/find.mjs'
import { retrieve } from './passages.mjs'

export async function rank(questions, passages) {
  const catalog = new Map(catalogue(await data('en'), 'en').map((entry) => [entry.key, entry]))
  const start = new Map()
  for (const tag of new Set(['en', ...questions.map((q) => q.edition)]))
    start.set(tag, await prepare(tag))
  const search = retrieve(passages)
  const listed = (text, tag) =>
    start
      .get(tag)(text, 3)
      .map(({ key, route, title, test, matched }) => {
        const en = catalog.get(key)
        if (!en || en.route !== route) throw Error('Missing catalog key ' + key)
        return { key, route, title: en.title, test: en.test, matched, local: { title, test } }
      })
  return questions.map(({ id, edition, request, literal, terms }) => {
    if (!request || !literal || !terms) throw Error('Incomplete ' + id)
    if (edition === 'en' && request !== literal) throw Error('English wording changed ' + id)
    return {
      id,
      A: listed(request, edition),
      B: listed(literal, 'en'),
      C: search(literal, 3),
      D: search(literal + '\n' + terms.split(' / ').join('\n'), 3),
    }
  })
}
