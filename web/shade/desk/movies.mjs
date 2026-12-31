/** Paused comparison uses a presentation timestamp when the browser supplies
 * one. A callback echoing the middle of the exposure only confirms a seek.
 */
import { count, rate } from '../score.mjs'
import { fromPTS, movieTime, requestedTime, startsFrame } from './model.mjs'

export const online = /^https?:$/.test(location.protocol)
export const published = 'https://dlcksghl159.github.io/realism-lab/shade/'
export const movieFile = (suffix) => new URL('../media/shade/mulberry.' + suffix,
  online ? location.href : published).href

export function cinema(video, onChange) {
  const formats = [
    ['mp4', 'video/mp4; codecs="avc1.64001f, mp4a.40.2"'],
    ['webm', 'video/webm; codecs="vp9, opus"'],
  ].filter(([, type]) => video.canPlayType(type))
  let choice = 0, active = null, state = { status: 'idle', playing: false }
  function publish(values) {
    state = { ...state, ...values }
    onChange(state)
  }
  function stop() {
    if (active) {
      active.controller.abort()
      if (active.vid != null) video.cancelVideoFrameCallback(active.vid)
      cancelAnimationFrame(active.raf)
      clearTimeout(active.wait)
      clearTimeout(active.timeout)
      active = null
    }
    video.pause()
  }
  function retire() {
    stop()
    state = { status: 'idle', playing: false }
  }
  const supported = () => online && formats.length > 0
  function choose(frame, play = false) {
    stop()
    if (!supported()) return publish({ status: 'error', playing: false })
    const job = active = { controller: new AbortController(), tries: 0 }
    const current = () => job === active
    const listen = (key, fn) => video.addEventListener(key, fn, { signal: job.controller.signal })
    const timed = requestedTime(frame)
    state = {
      status: 'loading', playing: play, frame, sample: null, evidence: 'waiting',
      format: formats[choice][0],
    }
    function failure() {
      if (!current()) return
      stop()
      publish({ status: 'error', playing: false, sample: null })
    }
    function loadError() {
      if (!current()) return
      if (choice + 1 < formats.length) {
        // The second format is a paused retry. Never start audio on a late load.
        choice++
        choose(frame)
      } else failure()
    }
    listen('error', loadError)
    job.timeout = setTimeout(failure, 14000)
    function stamp(pts) {
      const sample = Number.isFinite(pts) ? fromPTS(pts) : movieTime(video.currentTime)
      const evidence = Number.isFinite(pts) && startsFrame(pts) ? 'timestamp' : 'estimate'
      return { sample, evidence }
    }
    // The new frame can precede seeked in Chrome and follow it elsewhere.
    // Wait briefly for its callback. Keep listening in case decoding is slow.
    function finish() {
      if (!current() || play || !job.settled || video.seeking || video.readyState < 2) return
      clearTimeout(job.timeout)
      const age = performance.now() - job.settled
      const sample = stamp(job.pts)
      if (video.requestVideoFrameCallback && (job.pts == null || sample.sample !== frame) && age < 140) {
        clearTimeout(job.wait)
        job.wait = setTimeout(finish, 155 - age)
        return
      }
      publish({ status: 'ready', ...sample })
    }
    function seek() {
      if (!current()) return
      job.settled = null
      job.pts = null
      job.tries++
      try { video.currentTime = timed }
      catch { failure() }
    }
    function sought() {
      if (!current() || play || video.seeking || video.readyState < 2) return
      // Some players dispatch an initial seeked at 0 after metadata arrives.
      if (Math.abs(video.currentTime - timed) > .75 / rate && job.tries < 2) {
        seek()
        return
      }
      job.settled ??= performance.now()
      finish()
    }
    function update(pts) {
      if (!current() || !play || video.seeking || video.readyState < 2 || video.paused) return
      clearTimeout(job.timeout)
      const info = stamp(pts)
      if (state.status !== 'ready' || state.sample !== info.sample) {
        publish({ status: 'ready', frame: info.sample, ...info })
      }
    }
    function receive(now, meta) {
      if (!current()) return
      job.vid = video.requestVideoFrameCallback(receive)
      job.pts = meta.mediaTime
      if (play) update(job.pts)
      else finish()
    }
    function tick() {
      if (!current()) return
      job.raf = requestAnimationFrame(tick)
      update(null)
    }
    function pauseByBrowser() {
      if (!current() || !play || !video.paused) return
      const ended = video.ended
      const p = ended ? count - 1 : state.sample ?? movieTime(video.currentTime)
      stop()
      publish({ status: 'ready', frame: p, sample: p, playing: false })
    }
    listen('loadedmetadata', () => {
      if (!play || frame !== 0) seek()
    })
    listen('seeked', sought)
    listen('loadeddata', sought)
    listen('pause', pauseByBrowser)
    listen('ended', pauseByBrowser)
    const src = movieFile(formats[choice][0])
    if (video.src !== src || video.error) {
      video.preload = 'auto'
      video.src = src
      video.load()
    } else if (video.readyState >= 1) {
      if (play && frame === 0) video.currentTime = 0
      else seek()
    }
    if (!current()) return
    if (video.requestVideoFrameCallback) job.vid = video.requestVideoFrameCallback(receive)
    else if (play) job.raf = requestAnimationFrame(tick)
    if (play) {
      // Synchronous through play(), called only from a trusted play gesture.
      try {
        video.play().catch(() => { if (current()) failure() })
      } catch { failure() }
    }
    if (current()) onChange(state)
  }
  function close() {
    retire()
    if (video.hasAttribute('src')) {
      video.removeAttribute('src')
      video.load()
    }
  }
  return { choose, retire, close, supported, read: () => state }
}
