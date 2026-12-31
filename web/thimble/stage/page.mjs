import { createDesk } from '../desk/desk.mjs'
import { opening, duration, frameAt, answer, experiment, route, parseRoute } from './model.mjs'

const get=id=>document.getElementById(id)
const all=selector=>document.querySelectorAll(selector)
const text=__TEXT__, measure=experiment(__KEYS__)
const scene=get('scene'), seek=get('seek')
const t=(key,letter=state.take)=>words[key].replace('{letter}',letter)
const mm=value=>decimal.format(value)+'\u00a0mm'
const pad=n=>String(n).padStart(2,'0')
const replace=(el,string)=>{ if(el.textContent!==string) el.textContent=string }
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on))
function tip(el,label) {
  el.setAttribute('aria-label',label)
  el.title=label
}
let words,decimal,desk,seen
let state=opening(), elapsed=0, playing=false, manual=false, request=0, last=0
let drag=null

function labels(code) {
  const lang=Object.hasOwn(text,code)?code:'en'
  words=text[lang]
  decimal=new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2})
  document.documentElement.lang=lang
  document.title=t('title')+' · Realism Lab'
  document.querySelector('meta[name="description"]').content=t('challenge')+' · '+t('gesture')
  get('lang').value=lang
  tip(get('lang'),t('language'))
  for(const el of all('[data-t]')) replace(el,t(el.dataset.t))
  for(const el of all('[data-tip]')) tip(el,t(el.dataset.tip))
  for(const el of all('[data-label]')) el.setAttribute('aria-label',t(el.dataset.label))
  for(const el of all('svg:not(.symbols)')) el.setAttribute('aria-hidden','true')
  get('announce').textContent=''
}

// Gold triangles touch the desk just below the intended contact. Rings use the
// measured point before sprite rounding. Draw a leader when the two separate.
function marks(ctx,width,soles) {
  ctx.lineJoin=ctx.lineCap='round'
  const ink='#142329'
  for(const {point,target} of soles) {
    const x=point.u*800/width, y=point.v*800/width
    const a=target.u*800/width, b=target.v*800/width
    if(Math.hypot(a-x,b-y)>7) {
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(a,b+6)
      ctx.lineWidth=4
      ctx.strokeStyle=ink
      ctx.stroke()
      ctx.lineWidth=1.8
      ctx.strokeStyle='#fff5d1'
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.moveTo(a,b+5)
    ctx.lineTo(a-5,b+13)
    ctx.lineTo(a+5,b+13)
    ctx.closePath()
    ctx.fillStyle='#ffdf65'
    ctx.fill()
    ctx.lineWidth=2
    ctx.strokeStyle=ink
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x,y,3.8,0,Math.PI*2)
    ctx.lineWidth=5
    ctx.stroke()
    ctx.lineWidth=2.6
    ctx.strokeStyle='#84ffea'
    ctx.stroke()
  }
}

// Magnify the same pixels in the open drawer. Center on the expected body
// even in flight, never on a suspect boot. Re-ink the guides at display scale.
function witness(width,soles,body) {
  const ctx=scene.getContext('2d')
  const ratio=width/800
  const p=desk.project(body.x,body.y,body.z)
  const x=Math.round(p.u-70*ratio), y=Math.round(p.v-20*ratio)
  ctx.save()
  ctx.scale(ratio,ratio)
  ctx.imageSmoothingEnabled=false
  ctx.fillStyle='#1b2222'
  ctx.fillRect(184,334,432,116)
  ctx.strokeStyle='#ffcf7b'
  ctx.lineWidth=2
  ctx.strokeRect(187,337,426,111)
  ctx.save()
  ctx.beginPath()
  ctx.rect(190,340,420,105)
  ctx.clip()
  ctx.drawImage(scene,x,y,140*ratio,35*ratio,190,340,420,105)
  ctx.translate(190-3*x/ratio,340-3*y/ratio)
  ctx.scale(3,3)
  marks(ctx,width,soles)
  ctx.restore()
  marks(ctx,width,soles)
  ctx.restore()
}

// The share field always names the public page, including when opened offline.
// Replace the current URL only at rest. Coalesce synchronous UI updates.
let pending=false
function address() {
  const hash=route(document.documentElement.lang,state)
  const value='https://dlcksghl159.github.io/realism-lab/footing/'+hash
  if(get('url').value!==value) {
    get('url').value=value
    get('ticket').dataset.value=value
    replace(get('copied'),'')
  }
  if(pending || playing || drag) return
  pending=true
  queueMicrotask(()=>{
    pending=false
    if(playing || drag) return
    const next=route(document.documentElement.lang,state)
    if(location.hash!==next && (location.hash || next!=='#en')) {
      try { history.replaceState(null,'',next) } catch {}
    }
  })
}

function incoming() {
  if(desk) pause()
  const target=parseRoute(location.hash)
  state=target.state
  elapsed=duration*state.frame/24
  labels(target.lang)
  if(desk) sync()
}

async function copy() {
  pause()
  const field=get('url')
  const link=field.value
  try {
    await navigator.clipboard.writeText(link)
    if(field.value===link) replace(get('copied'),t('copied'))
  } catch {
    if(field.value===link) {
      field.focus()
      field.select()
      replace(get('copied'),t('manual'))
    }
  }
}

function paint() {
  const {frame,native,shown}=state
  const width=native?160:800
  seen=measure(desk,state,width)
  if(shown) {
    witness(width,seen.soles,seen.body)
    replace(get('bootNow'),seen.boot==null?t('air'):mm(seen.boot))
    replace(get('hipRange'),mm(seen.hip))
  }
  seek.value=frame
  seek.style.setProperty('--at',frame*100/24+'%')
  replace(get('counter'),pad(frame)+' / 24')
  const value=t('frame').replace('{frame}',frame)
  scene.setAttribute('aria-valuenow',frame)
  scene.setAttribute('aria-valuetext',value)
  seek.setAttribute('aria-valuetext',value)
  address()
}

function status() {
  document.body.toggleAttribute('data-running',playing)
  get('play').querySelector('use').setAttribute('href',playing?'#hold':'#go')
  replace(get('play').querySelector('span'),t(playing?'pause':'play'))
  get('back').disabled=state.frame<=0
  get('next').disabled=state.frame>=24
}
function fullscreen() {
  const full=!!document.fullscreenElement
  pressed(get('full'),full)
  tip(get('full'),t(full?'leave':'fullscreen'))
  get('full').hidden=!document.fullscreenEnabled
}

function sync() {
  const {action,take,shown,guess,camera,facing,slide,native}=state
  get('screen').classList.toggle('native',native)
  for(const b of all('[data-action]')) pressed(b,b.dataset.action===action)
  for(const b of all('[data-take]')) {
    pressed(b,b.dataset.take===take)
    tip(b,t('take',b.dataset.take))
  }
  get('camera').value=camera
  replace(get('camLabel'),t(camera))
  pressed(get('slide'),slide)
  pressed(get('left'),facing<0)
  pressed(get('native'),native)
  get('prompt').hidden=get('choose').hidden=shown
  get('result').hidden=get('proof').hidden=!shown
  replace(get('task'),t('ask'+action))
  replace(get('check').querySelector('span'),t('check'))
  paint()
  if(shown) {
    const good=answer(action)
    replace(get('answer'),t(guess===good?'yes':'answer',good))
    replace(get('lesson'),t(seen.kind==='pulse'?'pulse':seen.kind+action))
  }
  status()
  fullscreen()
}

function stop() {
  playing=false
  cancelAnimationFrame(request)
  status()
  address()
}
function tick(ms) {
  if(!playing) return
  elapsed=Math.min(duration,elapsed+ms)
  const q=frameAt(elapsed)
  if(q!==state.frame) {
    state.frame=q
    paint()
    status()
  }
  if(q===24) {elapsed=duration;stop()}
}
function animate(now) {
  if(!playing || manual) return
  tick(Math.max(0,now-last))
  last=Math.max(now,last)
  if(playing) request=requestAnimationFrame(animate)
}
function toggle() {
  if(playing) return stop()
  if(state.frame===24) jump(0)
  playing=true
  last=performance.now()
  status()
  if(!manual) request=requestAnimationFrame(animate)
}
function jump(q) {
  state.frame=Math.max(0,Math.min(24,q))
  elapsed=duration*state.frame/24
  stop()
  paint()
}

// A canceled pointer seeks back to its starting instant and stays paused.
function cancel() {
  if(!drag) return
  const {id,time}=drag
  drag=null
  if(scene.hasPointerCapture(id)) scene.releasePointerCapture(id)
  elapsed=time
  state.frame=frameAt(time)
  stop()
  paint()
}
function pause() {
  cancel()
  stop()
}
function start(e) {
  if(!e.isPrimary) return cancel()
  if(e.button!==0 || drag) return
  scene.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,width:scene.getBoundingClientRect().width,
    frame:state.frame,time:elapsed,wasPlaying:playing,moved:false}
  stop()
}
function scrub(e) {
  if(e.pointerId!==drag?.id) return
  const dx=e.clientX-drag.x
  if(Math.hypot(dx,e.clientY-drag.y)>=5) drag.moved=true
  if(!drag.moved) return
  const q=Math.max(0,Math.min(24,drag.frame+Math.round(dx*24/drag.width)))
  if(q!==state.frame) jump(q)
}
function end(e) {
  if(e.pointerId!==drag?.id) return
  scrub(e)
  const tap=!drag.moved && !drag.wasPlaying
  drag=null
  if(tap) toggle()
  address()
}

function reset() {
  pause()
  state=opening()
  elapsed=0
  get('announce').textContent=''
  sync()
}
function choose(action) {
  pause()
  if(action===state.action) return
  Object.assign(state,{action,take:'A',frame:0,shown:false,guess:null})
  elapsed=0
  get('announce').textContent=''
  sync()
}
function swap(take) {
  pause()
  state.take=take
  sync()
  get('announce').textContent=state.shown?get('lesson').textContent:t('take')
}
function reveal(guess) {
  pause()
  state.guess=guess
  state.shown=true
  state.frame=6
  elapsed=400
  sync()
  get('hide').focus({preventScroll:true})
  get('announce').textContent=get('answer').textContent+' '+get('lesson').textContent
}
function hide() {
  pause()
  state.shown=false
  state.guess=null
  sync()
  get('announce').textContent=get('task').textContent
  get('check').focus({preventScroll:true})
}
async function expand() {
  if(!document.fullscreenEnabled) return
  cancel()
  try {
    if(document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { fullscreen() }
}
function key(e) {
  if(e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
  const k=e.key.toLowerCase()
  if(k==='escape') {pause();return}
  if(e.target.closest('select,#url')) return
  const inScene=e.target===scene || e.target===document.body
  const steps={arrowleft:-1,arrowright:1,arrowdown:-1,arrowup:1}
  if(['a','b','c'].includes(k)) swap(k.toUpperCase())
  else if(k==='f') {if(!e.repeat) expand()}
  else if(!inScene) return
  else if(k===' ') {cancel();if(!e.repeat) toggle()}
  else if(Object.hasOwn(steps,k)) {cancel();jump(state.frame+steps[k])}
  else if(k==='home' || k==='end') {cancel();jump(k==='home'?0:24)}
  else return
  e.preventDefault()
}

function wire() {
  scene.addEventListener('pointerdown',start)
  scene.addEventListener('pointermove',scrub)
  scene.addEventListener('pointerup',end)
  for(const kind of ['lostpointercapture','pointercancel']) scene.addEventListener(kind,e=>{
    if(drag?.id===e.pointerId) cancel()
  })
  get('lang').onchange=e=>{cancel();labels(e.target.value);sync()}
  get('url').onfocus=get('url').onclick=()=>{pause();get('url').select()}
  get('copy').onclick=copy
  window.addEventListener('hashchange',incoming)
  window.addEventListener('blur',pause)
  window.addEventListener('resize',cancel)
  window.addEventListener('pagehide',pause)
  document.addEventListener('visibilitychange',()=>{if(document.hidden) pause()})
  document.addEventListener('fullscreenchange',fullscreen)
  document.addEventListener('keydown',key)
  get('play').onclick=()=>{cancel();toggle()}
  get('back').onclick=()=>{cancel();jump(state.frame-1)}
  get('next').onclick=()=>{cancel();jump(state.frame+1)}
  get('reset').onclick=reset
  seek.onpointerdown=pause
  seek.oninput=()=>{const q=Number(seek.value);cancel();jump(q)}
  for(const b of all('[data-action]')) b.onclick=()=>choose(b.dataset.action)
  for(const b of all('[data-take]')) b.onclick=()=>swap(b.dataset.take)
  get('camera').onchange=e=>{cancel();state.camera=e.target.value;sync()}
  for(const k of ['slide','left','native']) get(k).onclick=()=>{
    cancel()
    if(k==='left') state.facing*=-1
    else state[k]=!state[k]
    sync()
  }
  get('full').onclick=expand
  get('check').onclick=()=>reveal(state.take)
  get('reveal').onclick=()=>reveal(null)
  get('hide').onclick=hide
}

function inspect() {
  const {pose,body,draw,travel,soles,gap,peak,hip,boot,kind}=seen
  return JSON.stringify({
    ...state,lang:document.documentElement.lang,playing,elapsed,duration,
    drawing:pose.frame,travel,desk:draw.table,body,pan:[draw.pan,draw.panY],
    origin:pose.origin,hip:pose.joint,near:pose.near,far:pose.far,soles,
    units:'mm, +x right, +y up, +z near. u,v ideal canvas px from top left. drawU,drawV after snap.',
    ...(state.shown?{answer:answer(state.action),kind,bootGap:boot,hipRange:hip,rootGap:gap,peakRootGap:peak}:{})
  },(k,v)=>typeof v==='number'?+v.toFixed(6):v)
}

async function sprite(uri) {
  const img=new Image()
  img.src=uri
  await img.decode()
  return img
}
async function init() {
  incoming()
  const [Run,Rest]=await Promise.all([sprite(__RUN__),sprite(__REST__)])
  desk=createDesk(scene,{Run,Rest})
  sync()
  wire()
  window.render_game_to_text=inspect
  window.advanceTime=ms=>{
    if(!Number.isFinite(ms) || ms<0) return
    manual=true
    cancelAnimationFrame(request)
    tick(ms)
  }
  document.body.setAttribute('data-ready','')
}
init().catch(error=>{
  replace(get('failure'),t('error'))
  get('failure').hidden=false
  console.error(error)
})
