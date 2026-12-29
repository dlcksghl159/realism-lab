// The caller sends a frozen ImageBitmap. Keep the live view on the main thread.
if (typeof OffscreenCanvas !== 'undefined') {
  const canvas = new OffscreenCanvas(1, 1)
  if (canvas.convertToBlob && canvas.getContext('bitmaprenderer')) postMessage({ ready: true })
}
self.onmessage = async (e) => {
  const { id, image } = e.data
  let blob
  try {
    const canvas = new OffscreenCanvas(image.width, image.height)
    canvas.getContext('bitmaprenderer').transferFromImageBitmap(image)
    blob = await canvas.convertToBlob({ type: 'image/png' })
  } catch {
    blob = null
  } finally {
    image.close()
    postMessage({ id, blob })
  }
}
