// Browser harness. Drive all arms through the game's own shutter handler.
// The unmodified browser API remains available on other canvases.
export async function instrument() {
  const scene = document.getElementById('scene')
  const gl = scene.getContext('webgl2')
  const read = gl.readPixels,
    native = HTMLCanvasElement.prototype.toBlob
  const now = () => performance.now()
  const workerMain = () => {
    onmessage = async (e) => {
      try {
        const { bitmap, pixels, width, height } = e.data
        const canvas = new OffscreenCanvas(width, height)
        if (bitmap) {
          canvas.getContext('bitmaprenderer').transferFromImageBitmap(bitmap)
        } else {
          const stride = width * 4
          const array = new Uint8ClampedArray(pixels)
          const row = new Uint8ClampedArray(stride)
          for (let i = 0, j = (height - 1) * stride; i < j; i += stride, j -= stride) {
            row.set(array.subarray(i, i + stride))
            array.copyWithin(i, j, j + stride)
            array.set(row, j)
          }
          const g = canvas.getContext('2d', { willReadFrequently: true, alpha: false })
          g.putImageData(new ImageData(array, width, height), 0, 0)
        }
        postMessage(await canvas.convertToBlob({ type: 'image/png' }))
      } catch (e) {
        postMessage(e.message)
      }
    }
    postMessage('ready')
  }
  const worker = new Worker(
    URL.createObjectURL(new Blob(['(' + workerMain.toString() + ')()'], { type: 'text/javascript' })),
  )
  await new Promise((resolve, reject) => {
    worker.onmessage = resolve
    worker.onerror = reject
  })
  let run = null
  gl.readPixels = function (...a) {
    if (!run) return read.apply(this, a)
    run.deferred = typeof a[6] === 'number'
    run.fromRead = now()
    const r = read.apply(this, a)
    run.toRead = now()
    return r
  }
  const fetch = gl.getBufferSubData
  gl.getBufferSubData = function (...args) {
    const started = now()
    const result = fetch.apply(this, args)
    if (run) run.fetch += now() - started
    return result
  }
  function color(end) {
    const { width, height } = scene
    const record = run
    const finish = (blob) => {
      if (!(blob instanceof Blob)) {
        record.error = String(blob)
        end(null)
        return
      }
      record.encoded = now()
      end(blob)
    }
    worker.onmessage = (e) => finish(e.data)
    record.async = 0
    if (record.arm === 'direct') native.call(scene, finish)
    if (record.arm === 'canvas') {
      const c = document.createElement('canvas')
      c.width = width
      c.height = height
      c.getContext('2d', { alpha: false }).drawImage(scene, 0, 0)
      native.call(c, finish)
    }
    if (record.arm === 'bitmap') {
      createImageBitmap(scene).then(
        (bitmap) => {
          const t = now()
          worker.postMessage({ width, height, bitmap }, [bitmap])
          record.async += now() - t
        },
        (e) => finish(e.message),
      )
    }
    if (record.arm === 'pack') {
      const buffer = gl.createBuffer(),
        target = gl.PIXEL_PACK_BUFFER,
        size = width * height * 4
      gl.bindBuffer(target, buffer)
      gl.bufferData(target, size, gl.STREAM_READ)
      read.call(gl, 0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, 0)
      gl.bindBuffer(target, null)
      const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      gl.flush()
      const poll = () => {
        const t = now()
        const result = gl.clientWaitSync(fence, 0, 0)
        if (result === gl.TIMEOUT_EXPIRED) setTimeout(poll, 1)
        else {
          gl.deleteSync(fence)
          if (result === gl.WAIT_FAILED) {
            gl.deleteBuffer(buffer)
            finish(null)
            return
          }
          const pixels = new ArrayBuffer(size)
          gl.bindBuffer(target, buffer)
          fetch.call(gl, target, 0, new Uint8Array(pixels))
          gl.bindBuffer(target, null)
          gl.deleteBuffer(buffer)
          worker.postMessage({ width, height, pixels }, [pixels])
        }
        record.async += now() - t
      }
      setTimeout(poll, 0)
    }
    record.submitted = now()
  }
  // Hook the color request before any CPU copy or GPU readback.
  window.trial = async ({ arm, time, immediate }) => {
    scene.dataset.immediate = String(immediate)
    const step = () => new Promise((resolve) => requestAnimationFrame(resolve))
    const report = () => JSON.parse(render_game_to_text())
    const field = document.getElementById('position')
    field.value = time
    field.dispatchEvent(new Event('input'))
    for (let j = 0; j < 3; j++) {
      await step()
      advanceTime(16)
    }
    if (!scene.width || !scene.height) throw Error('Empty canvas')
    const button = document.getElementById('snap')
    run = { arm, fetch: 0 }
    const start = now()
    button.click()
    const sync = now()
    while (report().storage.active) {
      if (now() - start > 9000) throw Error('Timeout ' + arm)
      await step()
    }
    const completed = now()
    if (run.error || !report().latest?.ready || !report().storage.writable)
      throw Error(run.error || 'Photo not saved')
    const { result } = report()
    const { fromRead, toRead, submitted, encoded, async: late, fetch: cost, deferred } = run
    run = null
    const img = document.getElementById('last').querySelector('img')
    await img.decode()
    const w = scene.width,
      h = scene.height
    if (w !== img.naturalWidth || h !== img.naturalHeight) throw Error('Size changed')
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const g = c.getContext('2d', { willReadFrequently: true })
    const pixels = (source) => {
      g.drawImage(source, 0, 0)
      return new Uint32Array(g.getImageData(0, 0, w, h).data.buffer)
    }
    const expected = pixels(scene),
      actual = pixels(img)
    let different = 0
    for (let i = 0; i < actual.length; i++) if (actual[i] !== expected[i]) different++
    return {
      arm,
      deferred,
      time: Math.round(result.time * 1000),
      width: w,
      height: h,
      headline: result.headline,
      different,
      values: [
        submitted - start,
        fromRead - submitted,
        toRead - fromRead,
        sync - start,
        encoded - start,
        completed - start,
        late,
        cost,
      ],
    }
  }
  Object.defineProperty(scene, 'toBlob', { value: color, configurable: true })
}
