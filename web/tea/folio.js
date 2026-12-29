import { $, icon } from './receipt.js'
import { titles, pageBody } from './pages.js'

// The dialog keeps one native focus boundary, including while turning pages.
export function folio({ pause, resume, context, selectTable }) {
  const sheet = $('page')
  let returnTo = null,
    history = [],
    panel = ''
  function focus(action) {
    const target =
      action === 'tableNo'
        ? $('tableNo')
        : action && sheet.querySelector('[data-action="' + action + '"]')
    const el = target || sheet.querySelector('.close')
    el.focus({ preventScroll: true })
    if (target) el.scrollIntoView({ block: 'nearest' })
  }
  function pageStep() {
    const paging = sheet.hasAttribute('data-reading')
    const again = sheet.scrollHeight > sheet.clientHeight + sheet.scrollTop + 2
    if (!paging) {
      sheet.setAttribute('data-reading', '')
      sheet.scrollTop = 0
    } else if (again) {
      const available = sheet.clientHeight - sheet.querySelector('.dialogHead').offsetHeight
      sheet.scrollBy(0, Math.max(26, Math.floor(available * 0.75)))
    } else {
      sheet.removeAttribute('data-reading')
      sheet.scrollTop = 0
    }
    labelStep()
  }
  function labelStep() {
    const step = $('stepPage')
    if (!step) return
    step.textContent = !sheet.hasAttribute('data-reading')
      ? 'Read at my pace'
      : sheet.scrollHeight > sheet.clientHeight + sheet.scrollTop + 2
        ? 'More ↓'
        : 'Resume scan'
  }
  sheet.addEventListener('scroll', labelStep)
  function paint(which, action = '', offset = 0) {
    sheet.removeAttribute('data-reading')
    panel = which
    sheet.dataset.panel = which
    sheet.innerHTML = `<div class="dialogHead"><h2 id="title">${titles[which]}</h2>
      <button class="close" aria-label="${history.length ? 'Previous page' : 'Close'}" data-action="back">${icon(history.length ? 'undo' : 'close')}</button>
      ${context().opts.scan ? '<button id="stepPage" class="quiet" data-action="read-page">Read at my pace</button>' : ''}
      </div><div class="inside">${pageBody(which, context())}</div>`
    if (!sheet.open) sheet.showModal()
    if ($('stepPage')) {
      $('stepPage').hidden = sheet.scrollHeight <= sheet.clientHeight + 1
    }
    sheet.scrollTop = offset
    focus(action)
  }
  function open(which, from) {
    if (sheet.open)
      history.push([
        panel,
        from || document.activeElement.dataset.action || document.activeElement.id,
        sheet.scrollTop,
      ])
    else {
      returnTo = document.activeElement
      pause()
    }
    paint(which)
  }
  function close() {
    if (!sheet.open) return
    history.length = 0
    panel = ''
    sheet.close()
    // A shortcut opened from the body has no focusable invoker. Leaving the
    // old buttons here lets some browsers dispatch Enter inside a closed dialog.
    sheet.replaceChildren()
    if (returnTo?.isConnected && returnTo !== document.body && !returnTo.disabled)
      returnTo.focus({ preventScroll: true })
    else if (document.body.dataset.input === 'keyboard') $('primary').focus({ preventScroll: true })
    resume()
  }
  function back() {
    if (sheet.hasAttribute('data-reading')) {
      sheet.removeAttribute('data-reading')
      labelStep()
      sheet.scrollTop = 0
      focus('read-page')
      return
    }
    if (history.length) paint(...history.pop())
    else close()
  }
  function refresh(action) {
    if (sheet.open) paint(panel, action || document.activeElement?.dataset.action, sheet.scrollTop)
  }
  function navigate(k) {
    if (k === 'cancel' || k === 'start') return back()
    const controls = [...sheet.querySelectorAll('button:enabled,input,a[href]')].filter(
      (el) => el.getClientRects().length,
    )
    const i = controls.indexOf(document.activeElement)
    if (k === 'confirm') {
      controls[i]?.click()
      return
    }
    if (!['down', 'up', 'left', 'right'].includes(k)) return
    if (controls[i]?.id === 'tableNo' && ['left', 'right'].includes(k)) {
      controls[i].stepUp(k === 'left' ? -1 : 1)
      return
    }
    const d = k === 'up' || k === 'left' ? -1 : 1
    const active = controls[(Math.max(0, i) + d + controls.length) % controls.length]
    active.focus({ preventScroll: true })
    active.scrollIntoView({ block: 'nearest' })
  }
  sheet.addEventListener('cancel', (e) => {
    e.preventDefault()
    back()
  })
  sheet.addEventListener('submit', (e) => {
    e.preventDefault()
    const n = $('tableNo').valueAsNumber
    if (Number.isInteger(n) && n >= 1 && n <= 999999) selectTable(n)
  })
  sheet.addEventListener('click', (e) => {
    if (e.target !== sheet) return
    const r = sheet.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX >= r.right || e.clientY < r.top || e.clientY >= r.bottom) back()
  })
  return {
    open,
    close,
    back,
    refresh,
    navigate,
    pageStep,
    get panel() {
      return panel
    },
  }
}
