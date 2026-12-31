// Two plates assembled from the native phone crops. Enlarging an image
// here repeats each original pixel in a three by three square.
export async function figures(input) {
  const paper = '#102529'
  const cream = '#fff1d6'
  const quiet = '#b7cbc5'
  const gold = '#f4bc71'
  const coral = [255,147,107]
  const mint = [127,244,198]
  const pad = 48
  const gap = 32
  const scale = 3
  const size = input.flat.n * scale
  const positions = [265,760]
  const output = {}
  const decode = text => Uint8ClampedArray.from(atob(text), ch => ch.charCodeAt(0))

  function page(cols) {
    const canvas = document.createElement('canvas')
    canvas.width = 2 * pad + size * cols + gap * (cols - 1)
    canvas.height = 1254
    const c = canvas.getContext('2d',{alpha:false,willReadFrequently:true})
    c.fillStyle = paper
    c.fillRect(0,0,canvas.width,canvas.height)
    c.imageSmoothingEnabled = false
    const right = canvas.width - pad

    const text = (s,x,y,pt,color,style='body',align='left') => {
      c.font = style === 'title' ? 'bold ' + pt + 'px Georgia, serif'
        : (style === 'strong' ? '700 ' : '500 ') + pt + 'px "Segoe UI", Arial, sans-serif'
      c.fillStyle = color
      c.textAlign = align
      c.fillText(s,x,y)
    }
    const thread = (x,y,x1) => {
      c.strokeStyle = '#536c68'
      c.lineWidth = 2
      c.setLineDash([11,7])
      c.beginPath()
      c.moveTo(x,y)
      c.lineTo(x1,y)
      c.stroke()
      c.setLineDash([])
    }
    function heading(code, title, deck) {
      text(code,pad,46,23,gold,'strong')
      text('288 × 216 px     /     1×',right,46,22,quiet,'body','right')
      text(title,pad,112,57,cream,'title')
      text(deck,right,110,23,quiet,'body','right')
      thread(pad,135,right)
    }
    const x = j => pad + j * (gap+size)
    function row(i) {
      const y = positions[i]
      text(i === 0 ? '2D    OVERHEAD' : '3D    OBLIQUE',pad,y-15,22,gold,'strong')
      thread(pad+197,y-22,right)
    }
    function plate(bytes, j, i) {
      const tile = document.createElement('canvas')
      tile.width = tile.height = input.flat.n
      const brush = tile.getContext('2d')
      brush.putImageData(new ImageData(bytes,tile.width,tile.height),0,0)
      c.fillStyle = '#60756f'
      c.fillRect(x(j)-1,positions[i]-1,size+2,size+2)
      c.drawImage(tile,x(j),positions[i],size,size)
    }
    async function save(name) {
      const { width, height } = canvas
      const rgba = c.getImageData(0,0,width,height).data
      // Send opaque RGB rows to the same small PNG writer as the atlas.
      const rgb = new Uint8Array((3 * width + 1) * height)
      for (let y = 0, src = 0, dst = 0; y < height; y++) {
        dst++
        for (let x = 0; x < width; x++) {
          rgb[dst++] = rgba[src++]
          rgb[dst++] = rgba[src++]
          rgb[dst++] = rgba[src++]
          src++
        }
      }
      const compressed = new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'))
      const bytes = new Uint8Array(await new Response(compressed).arrayBuffer())
      let binary = ''
      for (let i=0; i<bytes.length; i+=8192) {
        binary += String.fromCharCode(...bytes.subarray(i,i+8192))
      }
      output[name] = { width, height, data:btoa(binary) }
    }
    return { text, x, heading, row, plate, save }
  }

  const a = page(4)
  a.heading('SPOOL     /     01      HEIGHTS', 'Change one height at a time', 'All heights in millimetres')
  const names = ['seated','split','pinned12','raised12']
  const titles = ['A    Seated','B    Cast shifts','C    Rim gone','D    Spool lifted']
  const values = ['Spool  0      Rim  0      Cast  0','Spool  0      Rim  0      Cast  12',
    'Spool  0      Rim  12      Cast  12','Spool  12      Rim  12      Cast  12']
  for (let j = 0; j < 4; j++) {
    a.text(titles[j],a.x(j),178,31,cream,'strong')
    a.text(values[j],a.x(j),213,24,quiet)
  }
  for (const [i,run] of [input.flat,input.volume].entries()) {
    a.row(i)
    names.forEach((name,j) => a.plate(decode(run.frames[name]),j,i))
  }
  a.text('Compare C and D. The full overhead frames match byte for byte.',pad,1211,27,cream)
  await a.save('heights.png')

  const b = page(3)
  b.heading('SPOOL     /     02      COVER', 'After covering the cap', 'Opaque disk     /     48 px across')
  const labels = ['Contact shadow','Cast shadow','Marked turn']
  const decks = ['Seated, with and without','3 mm to 12 mm, prop still','0° to 35°, prop seated']
  for (let j=0; j<3; j++) {
    b.text(labels[j],b.x(j),178,32,cream,'strong')
    b.text(decks[j],b.x(j),212,24,quiet)
  }
  for (const [i,run] of [input.flat,input.volume].entries()) {
    b.row(i)
    for (const [j,key] of ['rimAt0','pinnedCast','markedTurn'].entries()) {
      const shade = run.overlays[key]
      const frame = decode(run.frames[['rim0','pinned12','turned'][j]])
      const mask = decode(shade.ink)
      const color = j === 2 ? coral : mint
      for (let k=0; k<mask.length; k++) {
        const x = k % run.n + .5 - run.x
        const y = Math.floor(k / run.n) + .5 - run.y
        const r = Math.hypot(x,y)
        const p = k * 4
        if (r <= run.radius) {
          frame.set(r + 1 > run.radius ? [136,139,117] : [18,35,40],p)
        } else if (mask[k]) {
          frame.set(color,p)
        } else {
          const light = frame[p] * .049 + frame[p+1] * .111 + frame[p+2] * .024
          frame[p] = 5 + light + .31 * frame[p]
          frame[p+1] = 18 + light + .31 * frame[p+1]
          frame[p+2] = 22 + light + .31 * frame[p+2]
        }
      }
      b.plate(frame,j,i)
      const y = positions[i] + size + 34
      b.text('Before  ' + shade.before,b.x(j),y,24,quiet)
      b.text('After  ' + shade.after,b.x(j)+size,y,26,
        j === 2 ? '#ff936b' : '#7ff4c6','strong','right')
    }
  }
  b.text('RGB change of 12 or more. Mint marks the exposed table. Coral includes the spool.',pad,1229,23,quiet)
  await b.save('cover.png')
  return output
}
