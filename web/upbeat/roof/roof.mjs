// Winter crossing. One pose and one picture for any supplied instant.
const roofIllustration = (() => {
  const W = 960, H = 540, GROUND = 397, LEFT = 302, RIGHT = 658
  const rad = Math.PI / 180, { cos, sin, hypot, atan2, PI } = Math
  const clamp = x => Math.min(1, Math.max(0, x))
  const mix = (a,b,t) => a+(b-a)*t
  const smooth = t => (t=clamp(t), t*t*(3-2*t))
  const v = (x,y) => ({x,y})
  const offset = (o,x,y) => v(o.x+x,o.y+y)
  const turn = (o,a,x,y) => offset(o,x*cos(a)-y*sin(a),x*sin(a)+y*cos(a))
  const angle = (a,b) => atan2(b.y-a.y,b.x-a.x)
  const down = (p,degrees,length) => offset(p,length*sin(degrees*rad),length*cos(degrees*rad))

  // Channels in body space. Each row starts with the fraction through its action.
  // pelvis x and height, lean, back and lead boots (center, clearance, pitch),
  // upper and lower arm angles, scarf lift angle and bag swing.
  const leaving = [0,   7,93,25,  -16*cos(27*rad), 0, 27,   38,32,-10,   40,136,-78,-52, -18,  9]
  const arriving = [1, -9,87,19,  -54,14, 64,   10*cos(10*rad), 0,-10,   17, 89,-88,-34,  31, 23]
  const air = [
    leaving,
    [.16,  5,86,23,  -41, 8, 52,   49,41,-12,   55,145,-81,-56,  -7, 17],
    [.35,  2,81,17,  -63,23, 66,   60,38,-15,   68,146,-87,-59,   1, 26],
    [.53,  0,79,13,  -71,30, 74,   69,29,-18,   69,139,-89,-58,  6, 30],
    [.72, -4,77,10,  -68,30, 78,   58,18,-22,   54,121,-96,-53, 16, 34],
    [.88, -7,81,12,  -61,23, 73,   33, 8,-18,   35,103,-98,-49, 23, 31],
    arriving
  ]
  const ready = [
    leaving,
    [.18,  2,78,31,  -16, 0, 22,  35,18, -6,   20,110,-72,-31,-26,  4],
    [.46,-17,62,44,  -16, 0, 24,  15, 0,  0,  -71,-31,-43, -8,-41, -9],
    [.64,-15,66,35,  -16, 0, 24,  15, 0,  0,  -62,-12,-33,  9,-47, -6],
    [1,   -5,83,11,  -16, 0,  5,  15, 0,  0,  -17, 18,  8, 58,-52, -2]
  ]
  const recover = [
    [0, ...arriving.slice(1)],
    [.14,-10,70,34,  -45, 6, 62,   10,0, -2,   27, 89,-56, -8, 36,  6],
    [.34, -9,60,46,  -33, 0, 58,   10,0,  0,   57, 93, 16, 53, 14,-10],
    [.55, -4,67,36,  -33, 0, 45,   10,0,  0,   46, 67, 10, 40,-30, -2],
    [.87,  1,82,11,  -33, 0, 18,   10,0,  0,   -7, 16,-12, 39,-54,  4],
    [1,    0,81,10,  -33, 0, 12,   10,0,  0,  -14, 23,  7, 50,-49,  0]
  ]

  // Shape-preserving cubic segments. No joint overshoots a resting key.
  function sample(keys,t) {
    let i = 1
    while (i<keys.length-1 && t>keys[i][0]) ++i
    const a=keys[i-1], b=keys[i], dt=b[0]-a[0], t1=(t-a[0])/dt
    return a.slice(1).map((p,j) => {
      const k=j+1, q=b[k], d=(q-p)/dt
      const tangent = (r,s) => r*s>0 ? 2*r*s/(r+s) : 0
      const before=keys[i-2], after=keys[i+1]
      const m=before?tangent((p-before[k])/(a[0]-before[0]),d):d
      const n=after?tangent(d,(after[k]-q)/(after[0]-b[0])):keys===air?d:0
      return mix(p,q,smooth(t1))+dt*t1*(1-t1)*(m*(1-t1)-n*t1)
    })
  }

  // A boot pivots at its supported end. The heel and toe are the extremes
  // of the drawn sole. The shin meets the boot ten units above the sole.
  function boot(root,x,lift,degrees) {
    const a=degrees*rad, drop=Math.max(16*sin(a),-10*sin(a))
    const sole=offset(root,x,-lift-drop)
    return {sole, angle:a, ankle:turn(sole,a,-3,-10),
      heel:turn(sole,a,-10,0), toe:turn(sole,a,16,0)}
  }
  function leg(hip,boot) {
    const dx=boot.ankle.x-hip.x, dy=boot.ankle.y-hip.y
    const d=hypot(dx,dy)
    const r=Math.sqrt(Math.max(0,39.5**2-d*d/4))/d
    const knee=offset(hip,dx/2+dy*r,dy/2-dx*r)
    return {hip,knee,...boot}
  }
  function arm(shoulder,upper,lower) {
    const elbow=down(shoulder,upper,28)
    const wrist=down(elbow,lower,25)
    return {shoulder,elbow,wrist,palm:down(wrist,lower,6)}
  }
  function pose(u,phase,heightPhase,prepare,settle) {
    const root=v(260+440*u,GROUND-584*heightPhase*(1-heightPhase))
    if (u!==0) prepare=0
    if (u!==1) settle=0
    const first=prepare>0, end=settle>0
    const terms=first?sample(ready,prepare):end?sample(recover,settle):sample(air,phase)
    const [hx,h,lean,bx,by,ba,fx,fy,fa,na,nb,aa,ab,wind,swing]=terms
    const tilt=lean*rad, hip=offset(root,hx,-h), neck=turn(hip,tilt,2,-44)
    const head=turn(neck,tilt*.62,4,-14)
    const backX=first ? -16*cos(ba*rad) :
      end ? bx + 16*(1-cos(ba*rad))*smooth(settle/.34) : bx
    const leadX=end ? 10*cos(fa*rad) : fx
    const back=leg(hip,boot(root,backX,by,ba))
    const lead=leg(hip,boot(root,leadX,fy,fa))
    const near=arm(turn(hip,tilt,2,-37),na,nb)
    const far=arm(turn(hip,tilt,-4,-37),aa,ab)
    const bag=turn(hip,tilt,-12,-17)
    return {root,hip,neck,head,tilt,lead,back,near,far,bag,
      wind:wind*rad, swing:swing*rad, u,phase,heightPhase,prepare,settle}
  }


  const NIGHT='#102c41', COLD='#254a60', SNOW='#fff9e9'
  function fill(c,color,d,outline='',width=1) {
    const p=typeof d==='string'?new Path2D(d):d
    c.fillStyle=color
    c.fill(p)
    if (outline) { c.strokeStyle=outline; c.lineWidth=width; c.stroke(p) }
  }
  function poly(c,color,...p) {
    c.beginPath()
    for (let i=0;i<p.length;i+=2) c.lineTo(p[i],p[i+1])
    c.closePath()
    c.fillStyle=color
    c.fill()
  }
  function line(c,color,w,...p) {
    c.beginPath()
    for (let i=0;i<p.length;i+=2) c.lineTo(p[i],p[i+1])
    c.lineWidth=w
    c.strokeStyle=color
    c.stroke()
  }
  function box(c,col,x,y,w,h) {
    c.fillStyle=col
    c.fillRect(x,y,w,h)
  }
  function oval(c,color,x,y,w,h=w,a=0) {
    c.beginPath()
    c.ellipse(x,y,w,h,a,0,PI*2)
    c.fillStyle=color
    c.fill()
  }
  function local(c,p,a=0) {
    c.save()
    c.translate(p.x,p.y)
    c.rotate(a)
  }
  function along(c,a,b) { local(c,a,angle(a,b)-PI/2) }

  function boots(c,b,near) {
    local(c,b.sole,b.angle)
    fill(c,NIGHT,'M-10 -2L-9 -15 -10 -22 3 -23 4 -14 7 -10 14 -8Q16 -7 16 -3V0H-10Z')
    fill(c,near?'#934628':'#673630','M-8 -4L-8 -14 -1 -16 4 -13 7 -9 13 -7Q15 -6 15 -4Z')
    poly(c,near?'#c67938':'#875036', -8,-13, -2,-15, 4,-11, -2,-10, -5,-5)
    poly(c,'#522a27', -9,-9, -3,-7, -1,-4, -9,-4)
    line(c,'#bd9366',1.15,-8,-4,14,-4)
    line(c,near?'#f4c383':'#ad744d',1.2,2,-11,5,-13)
    line(c,near?'#f4c383':'#ad744d',1.2,4,-9,7,-11)
    poly(c,near?'#ffe2ab':'#b29f81', -9,-19, 3,-20, 3,-16, -8,-15)
    line(c,NIGHT,1,-9,-18,3,-19)
    c.restore()
  }
  function trousers(c,b,near) {
    const base=near?'#203c50':'#2d5161', dark=near?'#0e273d':'#183648'
    along(c,b.hip,b.knee)
    fill(c,base,'M-12 -5L9 -7Q16 -4 12 14L9 35Q8 42 2 45L-9 42 -9 29 -14 16Z',dark,2)
    poly(c,dark,-12,0,-4,3,0,22,-3,35,-9,35,-9,26,-13,15)
    poly(c,near?'#396176':'#527183', 8,5,12,4,10,23,5,32)
    line(c,dark,1.5,-3,26,8,22)
    c.restore()
    along(c,b.knee,b.ankle)
    fill(c,base,'M-8 -4Q4 -11 10 -4L8 9 10 14 4 37 -6 38 -9 18 -11 8Z',dark,2)
    poly(c,dark,-9,0,-2,5,-3,10,5,7,0,17,-3,25,-8,26,-9,14)
    poly(c,near?'#31546a':'#54778a',7,-4,10,-2,8,8,1,11,5,6)
    poly(c,dark,-6,28,7,25,6,34,-7,36)
    c.restore()
    boots(c,b,near)
  }
  function sleeve(c,arm,near) {
    const shade=near?'#bf5724':'#903d25', tone=near?'#ef8f20':'#cb621e'
    const light=near?'#ffd369':'#ffaf37'
    along(c,arm.shoulder,arm.elbow)
    fill(c,tone,'M-10 -2Q-6 -13 6 -8Q12 -5 11 6L9 15 11 22 8 31Q4 36 -5 34L-9 26 -12 12Z','#74371f',1.65)
    poly(c,shade, -10,1,-6,6,-4,20,3,18,-4,24,0,29,-8,27,-11,13)
    poly(c,light, -4,-6,3,-8,8,-3,9,8,7,14,5,3)
    line(c,'#b2551b',1.1,2,12,8,10)
    c.restore()
    along(c,arm.elbow,arm.wrist)
    fill(c,tone,'M-9 -1Q-7 -9 3 -8L9 -4 11 5 8 9 9 15 7 22 -6 22 -10 11Z','#813a25',1.45)
    poly(c,shade,-8,0,-4,4,-4,11,3,12,-4,15,-2,22,-7,20,-10,8)
    poly(c,light,3,-5,8,-3,9,3,6,9,5,2)
    fill(c,NIGHT,'M-6 19L7 19 7 24 10 29Q10 34 6 31Q7 38 -1 38Q-7 38 -7 31Z')
    poly(c,near?'#3b5661':'#1b4355', -5,25,2,26,5,31,3,35,-2,36)
    box(c,near?'#fff0b7':'#dfb067',-6,19,13,2.5)
    c.restore()
  }

  function coat(c,b) {
    local(c,b.hip,b.tilt)
    fill(c,'#ed8421','M-16 -2L-18 -13 -15 -29Q-17 -38 -10 -43L4 -47Q15 -44 17 -32L16 -12 20 3 15 8Q-2 12 -22 6Z','#793320',1.9)
    fill(c,'#bb4b25','M-16 -4L-18 -13 -14 -34 -5 -35 -4 -14 1 -6 11 -5 0 -1 -2 7 -20 5Z')
    fill(c,'#ffb732','M-5 -39L7 -44 13 -40 12 -12 16 2 4 3 6 -10Z')
    poly(c,'#ffda7c', 9,-43,14,-40,17,-31,14,-18,12,-32)
    poly(c,'#f5a330', -16,-10,4,-16,-4,-11,-15,-7)
    line(c,'#7e4029',2.2,-20,4,2,7,17,5)
    line(c,'#884021',1.3,10,-39,11,-22,12,-10,16,4)
    line(c,'#ffd767',1.1,9,-33,11,-6)
    poly(c,'#b94a19', -1,-11,7,-15,7,-11,0,-7)
    line(c,'#402b2c',5.5,-16,-13,5,-41)
    line(c,'#99542b',2,-15,-13,6,-41)
    poly(c,'#f7bd53', -10,-19,-6,-17,-4,-20,-8,-23)
    c.restore()
  }
  function satchel(c,b) {
    local(c,b.bag,b.swing)
    fill(c,'#663325','M-23 -2L1 -4Q5 -4 5 1L5 17Q3 21 -1 20L-21 20 -24 16Z','#352a28',1.8)
    poly(c,'#a04b22',-19,1,3,0,3,17,-17,18)
    fill(c,'#c36b32','M-23 0L-21 -4 2 -5Q6 -3 6 5L3 8 -15 10 -21 7Z','#532d21',1.55)
    line(c,'#e89d51',1.3,-21,-2,2,-3)
    box(c,'#5b3123',-8,4,4.5,12)
    box(c,'#efbc67',-9,7,6,4)
    box(c,'#673420',-8,8,4,1.6)
    c.restore()
  }
  function face(c,b) {
    local(c,b.head,b.tilt*.38-.05)
    fill(c,'#442939','M-12 -7Q1 -18 10 -10L10 -3 15 2 12 4 12 10 8 14 2 14 -4 18 -10 14 -9 7 -14 4Z')
    fill(c,'#cf7246','M-9 -5L9 -8 9 -3 14 2 11 3 11 9 8 12 3 12 -3 15 -5 8 -9 6Z')
    poly(c,'#ffb66b', 2,-5,9,-6,9,-3,14,2,10,3,10,8,7,10,4,8,1,3)
    poly(c,'#4a2b2b', 1,6,6,10,11,9,8,13,3,13,-1,10)
    line(c,'#4a2932',1.3,4,-2,9,-2)
    oval(c,NIGHT,7,0,1.15,1.4)
    fill(c,'#232739','M-13 -6Q-17 2 -13 5L-15 8 -10 8 -11 11 -5 10 -2 4 1 6 1 -6Z')
    oval(c,'#bb5c38',-2,3,3.1,4)
    oval(c,'#813927',-2,4,1.55,2.1)
    fill(c,'#183950','M-16 -5Q-17 -20 -5 -20Q9 -20 12 -8L12 -4 -13 0Z',NIGHT,1.6)
    poly(c,'#366078',-14,-11,-10,-17,-6,-19,3,-18,7,-14,-1,-15,-7,-11)
    fill(c,'#14344c','M-16 -9Q-5 -13 12 -9L14 -4Q1 -6 -15 1Z',NIGHT,1.35)
    fill(c,'#c94b36','M-15 -6Q-4 -10 13 -8L14 -5Q2 -7 -15 -3Z')
    line(c,'#ffb556',1,-11,-8,-4,-9.5,9,-9)
    c.restore()
  }

  function scarf(c,b) {
    const cycle=2*PI*(.8*b.phase-.23*b.prepare+.35*b.settle)
    const anchor=turn(b.neck,b.tilt,-7,0)
    function tail(length,theta,width,shift,tint,light) {
      const edge=[], ridge=[], under=[]
      for (let i=0;i<=36;i++) {
        const t=i/36
        const wave=(4+2*t)*sin(t*8-cycle+shift)*t
        const w=width*(1-.32*t) + .8*sin(10*t)
        edge.push(turn(anchor,theta,-length*t,wave-w))
        ridge.push(turn(anchor,theta,-length*t,wave-w+.34*w))
        under.push(turn(anchor,theta,-length*t,wave+w))
      }
      const vertices=points=>points.flatMap(p=>[p.x,p.y])
      poly(c,tint,...vertices([...edge,...under.reverse()]))
      poly(c,light,...vertices([...edge,...ridge.reverse()]))
      for (let j=0;j<4;j++) {
        const p=edge.at(-1), q=under[0]
        const a=v(mix(p.x,q.x,j/4),mix(p.y,q.y,j/4))
        const z=turn(a,theta,-4-(j%2)*2,j-1)
        line(c,tint,1.8,a.x,a.y,z.x,z.y)
      }
    }
    tail(52,b.wind-.23,4.7,1,'#962d33','#b74337')
    tail(79,b.wind,6.6,0,'#be3937','#eb6751')
  }
  function courier(c,b) {
    scarf(c,b)
    sleeve(c,b.far,false)
    trousers(c,b.lead,false)
    trousers(c,b.back,true)
    coat(c,b)
    satchel(c,b)
    face(c,b)
    local(c,b.neck,b.tilt*.6)
    fill(c,'#af2e34','M-16 -7Q-4 -3 13 -4L15 1 11 6 2 7 -13 5 -19 0Z','#702736',1.5)
    fill(c,'#da4737','M-14 -6Q-7 -4 13 -4L12 0 4 2 -12 -2Z')
    line(c,'#f67a52',1.6,-11,-5,1,-3,10,-3)
    c.restore()
    sleeve(c,b.near,true)
  }


  // The valley is a fixed print. Its broken pencil marks use a local sequence
  // so painting a new size never changes the scenery on a later visit.
  function grainSource(seed) {
    let state=seed|0
    return () => {
      state^=state<<13
      state^=state>>>17
      state^=state<<5
      return (state>>>0)/4294967296
    }
  }
  function wash(c,top,bottom,stops) {
    const g=c.createLinearGradient(0,top,0,bottom)
    for (const [k,col] of stops) g.addColorStop(k,col)
    return g
  }
  function sky(c) {
    box(c,wash(c,0,330,[[0,'#94c8dc'],[.57,'#c6e0e6'],[1,'#fce7c7']]),0,0,W,H)
    oval(c,'#fff1c6',769,103,49)
    oval(c,'#fff7d9',769,102,46)
    fill(c,'#ffffff80','M-8 101L61 99Q77 87 92 91Q101 78 124 86Q141 84 154 96L228 101L188 104 76 105Z')
    fill(c,'#fff9e67f','M568 142L664 135Q681 129 704 132Q718 125 740 129L778 136L828 138 718 142 590 143Z')
    fill(c,'#fffae6a0','M808 88L865 84Q878 67 894 75Q909 49 935 61Q955 65 966 77V91L887 90Z')
    fill(c,'#fcf9e380','M-10 132L183 129 270 132 207 134 101 134Z')
    poly(c,'#fffbed80',575,150,709,149,671,152)
    poly(c,'#fffbed73',842,100,915,99,880,102)
    const swift='M-10 -3Q-3 -4 0 0Q4 -5 11 -5Q4 -3 0 3Q-4 -2 -10 -3Z'
    for (const [x,y,s,r] of [[196,83,.86,-.19],[223,105,.62,.08],[238,78,.51,-.08]]) {
      local(c,v(x,y),r)
      c.scale(s,s)
      fill(c,'#49738a',swift)
      c.restore()
    }
  }
  function alps(c) {
    // Pale, overlapping ridges leave a band of open atmosphere through the leap.
    fill(c,'#edf1e7','M-4 186L41 177 70 185 134 155 182 189 230 161 248 170 275 157 305 189 341 201 355 213 373 207 390 221 415 223 427 236 467 253 486 246 497 249 530 228 544 227 578 209 592 217 616 199 627 202 679 169 692 178 703 174 746 202 807 154 866 162 962 153V421H-4Z')
    fill(c,'#c2d8df','M10 230L159 180 229 214 229 189 249 193 258 179 268 185 275 164 291 201 307 212 300 195 320 210 353 217 366 230 378 219 395 228 379 225 428 260 466 257 524 249 543 232 539 249 558 233 579 215 576 235 613 213 615 206 627 211 679 175 658 212 679 197 677 212 703 193 705 208 750 213 851 193 970 246V386H-4Z')
    fill(c,'#d9e4e3','M316 245L355 221 344 239 366 239 380 231 401 242 422 243 446 258 473 257 501 254 531 235 516 249 516 259 553 254 582 232 596 232 635 202 634 221 647 220 602 248 587 265 490 292 395 289Z')
    // North faces.
    fill(c,'#a2c0d1','M0 176L41 138 61 143 96 110 116 135 147 146 176 176 197 183 211 197 246 190 261 207 285 222 310 227 361 256 385 263 429 290 0 383Z')
    fill(c,'#f6f5e9','M0 175L41 136 61 142 96 108 116 134 147 145 177 176 197 182 211 197 229 199 246 190 263 209 286 221 328 236 382 268 346 260 300 239 277 233 285 244 259 234 245 209 241 218 225 207 212 212 225 230 192 200 173 194 181 207 152 182 139 159 139 171 125 161 112 148 101 127 102 142 95 135 90 145 87 129 78 143 76 162 62 148 44 163 46 145 28 165Z')
    fill(c,'#769bb2','M0 185L46 153 30 197 64 163 72 172 79 153 97 132 83 182 92 174 87 209 105 181 102 147 125 182 145 197 126 174 152 185 162 211 186 232 179 205 200 232 243 260 218 239 263 259 274 273 246 281 0 292Z')
    fill(c,'#d5e1e2','M101 140L131 188 146 211 114 178Z M127 194L159 215 175 236 165 233Z M182 222L219 250 206 246Z M220 213L245 230 253 241 237 236Z')
    fill(c,'#849fb5','M548 304L627 250 657 243 686 219 711 212 749 181 760 189 785 176 816 136 828 142 854 125 876 156 905 171 928 158 960 194V328Z')
    fill(c,'#eaf0e7','M528 307L611 255 643 248 678 221 704 213 749 180 757 186 785 175 816 135 830 140 855 123 873 155 901 174 928 157 953 174 961 190 927 176 905 186 908 195 870 167 852 141 843 157 847 171 830 152 814 149 804 167 827 159 789 188 779 206 813 188 794 211 765 215 748 228 759 207 742 198 735 215 703 225 698 236 664 241 681 234 673 232 652 249 636 253 622 267Z')
    fill(c,'#a8c2ce','M549 304L627 266 659 259 685 244 712 243 742 224 772 221 791 212 832 185 845 169 860 183 828 212 847 207 842 213 852 222 800 246 768 251 697 285 639 311Z')
    fill(c,'#f4f3e7','M618 273L668 251 690 249 722 233 714 245 677 258 708 254 652 267Z M789 228L820 205 820 214 808 219Z M783 235L844 212 823 229Z')
    // A little mist against the rim of the bowl.
    box(c,wash(c,210,349,[[0,'#eff3ee00'],[1,'#eff3eebb']]),0,210,W,155)
  }
  function fir(c,x,y,h,ink,tone,snow,random) {
    const w=h*(.16+random()*.09), count=h>81 ? 9 : h>38 ? 7 : 5
    const bend=w*(random()-.5)*.29
    const dx=t => x+bend*(1-t)
    poly(c,ink,x-.04*w,y-h*.87,x+.04*w,y-h*.87,x+.067*w,y,x-.08*w,y)
    for (let i=count-1;i>=0;--i) {
      const f=i/count, top=.72*f, low=top+.19+.075*f, span=w*(.16+.95*f)
      const tx=dx(top), ty=y-h*(1-top), by=y-h*(1-low)
      const l=tx-span*(1+random()*.25), r=tx+span*(.8+random()*.3)
      const mid=mix(ty,by,.62)
      poly(c,ink, tx,ty, tx+span*.48,mid, r,by-h*.025,
        tx+span*.72,by-h*.034, r-w*.12,by+h*.012, tx+.12*w,by-h*.038,
        tx-.2*w,by, l+w*.15,by-h*.022, l,by, tx-span*.45,mid)
      if (h>44) {
        poly(c,tone,tx,ty, tx+span*.43,mid, r,by-h*.023,
          tx+span*.42,by-h*.042,tx+span*.28,by-h*.073)
      }
      if (snow && i%4!==3) {
        const dy=(.015+random()*.024)*h
        poly(c,snow, l,by-.013*h,tx-span*.39,mid-.04*h,tx,ty-.02*h,
          tx+.43*span,mid-.012*h,r,by-.032*h,tx+span*.49,by-dy-.035*h,
          tx+span*.15,by-dy-.066*h,tx-.12*span,by-dy-.044*h,tx-.54*span,by-dy)
      }
    }
  }
  function drift(c,rand) {
    fill(c,'#e0ecec','M0 229L208 262 419 325 481 305 623 326 913 269 960 247V540H0Z')
    for (let j=0;j<3;j++) {
      const col=['#9dbac6','#789ead','#527d90'][j]
      const len=17+j*10
      const getY=x=>294+29*j-Math.abs(x-(480-35*j))*(.085+.06*j)+7*sin(x/52+2*j)
      const p=[-5,H+1]
      for (let x=-5;x<992;x+=20) p.push(x,getY(x))
      poly(c,col,...p,990,H+2)
      for (let x=-10;x<W+10;x+=2+rand()*5) {
        fir(c,x,getY(x)+5,len*(.4+rand()*.65),col,col,null,rand)
      }
    }
    fill(c,'#cedeE2','M-9 318Q155 288 362 336Q473 369 528 329L570 318 960 330V541H0Z')
    fill(c,'#eaf0ee','M-9 310Q203 275 363 329Q425 351 494 338Q333 341 135 334L0 373Z')
    fill(c,'#90b3c3','M332 389Q487 356 588 356Q681 358 722 347L806 355 661 410 529 401 368 414Z')
  }


  // A bell tower, a bridge and gables stepping down the bank.
  function lodge(c,x,y,size,index,mirror=false) {
    const [front,side,rim] = [
      ['#dad9cb','#87a1ac','#48647b'],
      ['#e4be8c','#ad7362','#5b5159'],
      ['#b57964','#7f5654','#483f48'],
      ['#e9e2cb','#879994','#355365']
    ][index]
    local(c,v(x,y))
    c.scale(mirror?-size:size,size)
    poly(c,side,-52,-24,-13,-48,-6,-44,-6,0,-52,-3)
    poly(c,front,-13,-27,11,-52,38,-27,38,1,-13,1)
    poly(c,'#54687a64',-13,-27,11,-52,38,-27,38,-17,11,-39,-13,-17)
    box(c,rim,-52,-8,39,3)
    for (const u of [-44,-33,-22]) {
      box(c,rim,u,-21,5,9)
      box(c,index===3?'#ffdd8a':'#f4cfa0',u,-21,4,5)
    }
    for (const u of [-7,23]) {
      box(c,rim,u,-18,9,12)
      box(c,'#ffda92',u+2,-17,5,8)
      line(c,rim,.85,u+4.5,-16,u+4.5,-9)
      box(c,'#faf5de',u-1,-7,11,2)
    }
    box(c,rim,9,-15,7,16)
    box(c,rim,8,-31,8,9)
    box(c,index%2===0?'#e8c393':'#f3b671',10,-30,4,5)
    poly(c,rim,-59,-22,-35,-50,11,-53,46,-22,39,-22,11,-47,-15,-22)
    poly(c,'#aac6d4',-59,-26,-36,-53,12,-55,-15,-26)
    poly(c,'#fcf9eb',-61,-26,-35,-54,12,-57,47,-26,43,-25,11,-50,-13,-31,-40,-32)
    poly(c,'#e9f2ed',-59,-24,-34,-29,-15,-29,-15,-24)
    if (index!==0) {
      box(c,rim,-31,-59,7,15)
      poly(c,'#839bae',-31,-44,-24,-44,-33,-33,-45,-33)
      box(c,'#f4efdf',-33,-61,11,4)
    }
    c.restore()
  }
  function tower(c) {
    box(c,'#d2c3a2',515,321,23,61)
    box(c,'#889da5',515,322,8,59)
    box(c,'#526978',513,321,27,4)
    box(c,'#967464',516,340,21,3)
    for (const x of [527,532]) {
      box(c,'#63606a',x,329,3,9)
      oval(c,'#63606a',x+1.5,329,1.5,3)
    }
    oval(c,'#476779',529.5,351,6)
    oval(c,'#ffefc9',529.5,351,4.6)
    line(c,'#476779',1,529,347,529,351.5,532,352)
    poly(c,'#34606f',510,322,519,310,526,274,533,308,543,322)
    poly(c,'#83a5a8',525,318,526,274,534,309,542,319,534,316)
    poly(c,'#fffaec',513,316,519,313,526,280,524,308,521,316,516,317,511,321)
    poly(c,'#f1f1db',534,309,544,321,539,319)
    line(c,'#405f76',1.5,526,270,526,287)
    oval(c,'#a56447',526,270,2.5)
  }
  function stream(c) {
    fill(c,'#f0f2ea','M-8 406Q297 374 364 377Q441 378 465 367Q631 380 960 350V541H0Z')
    fill(c,'#8bb3bf','M487 368C550 386 393 400 468 415C506 424 581 440 559 453C536 470 415 472 481 541H319C262 462 592 458 508 434C453 418 391 415 457 396Q516 377 487 368Z')
    fill(c,'#577d93','M427 413Q463 421 515 434C591 467 266 455 325 540L286 540C258 480 345 477 419 464C495 451 539 445 490 433Z')
    fill(c,'#b6d1db','M485 423Q619 452 534 485L483 508 519 538 484 540Q415 476 527 466Q608 446 485 423Z')
    fill(c,'#fffdf2','M332 491Q346 471 484 458L433 467 392 475Z M466 485Q540 450 618 475L584 541H530L484 520Z')
    fill(c,'#dcE6e4','M215 444L347 420Q406 428 475 435L439 443 381 445 418 452 389 458 290 477Z')
    fill(c,'#ecf0e6','M367 492L399 485 430 485 396 490Z M373 516L414 511 421 514 395 518Z M480 469L491 463 531 458Z M513 443L522 444 512 448 476 453Z')
    fill(c,'#3c6074','M405 407Q455 398 525 403L526 424 497 423C494 408 433 405 431 419L405 420Z')
    fill(c,'#7694a2','M405 405Q455 394 526 401L526 416 505 417C489 401 434 399 425 416L406 419Z')
    fill(c,'#fff8e5','M398 402Q456 391 528 399L528 403Q464 396 400 406Z')
    for (let i=0;i<11;i++) {
      const x=407+i*11, y=397+(x-475)**2*.001
      line(c,'#54727b',1.45,x,y-5,x,y)
      if (i<10) line(c,'#5b727c',1.45,x,y-5,x+11,392+(x+11-475)**2*.001)
    }
    poly(c,'#f4f0e0',415,417,432,415,444,420,407,423,390,423)
    poly(c,'#f4f0e0',498,419,507,416,539,419,535,425,490,424)
  }
  function village(c,rand) {
    const trees=(points,ink,lit,snow) => {
      for (const [x,y,h] of points) fir(c,x,y,h,ink,lit,snow,rand)
    }
    trees([[305,363,94],[335,350,72],[382,362,72],[399,342,38],[498,359,39],
      [555,360,65],[570,345,24],[617,355,72],[643,354,90],[709,345,88]],
      '#568392','#7ba0a7','#d7e5e5')
    for (const x of [237,272,338,361,407,443,478,555,599,625,667]) {
      lodge(c,x,357+8*sin(x*.29),.35+rand()*.16,0,x%2===1)
    }
    fill(c,'#e5ebea','M236 353Q459 342 478 369L486 389 302 398Z')
    fill(c,'#cedee1','M453 379Q537 358 578 353L765 339 779 389Z')
    stream(c)
    tower(c)
    for (const args of [[309,370,.68,0],[372,371,.59,3,true],[450,367,.56,1],
      [504,380,.51,0],[546,385,.59,1,true],[609,375,.86,2],[668,365,.75,0]]) {
      lodge(c,...args)
    }
    trees([[41,380,102],[200,383,78],[351,386,80],[416,381,50],[429,371,47],
      [572,409,77],[596,403,56],[646,394,83],[781,357,87]],
      '#3b7080','#73989d','#dee9e9')
    for (const args of [[165,403,1.39,0,true],[276,403,1.13,1],[379,409,.95,2,true],
      [571,420,.88,0],[681,398,1.31,3,true],[809,395,1.14,0]]) {
      lodge(c,...args)
    }
    trees([[224,422,48],[298,439,73],[317,423,62],[432,448,49],
      [541,440,68],[583,452,97],[603,436,80],[807,415,77]],
      '#326272','#4b7c82','#e1e9e3')
    for (const args of [[224,455,1.66,3],[348,451,1.19,3],[643,458,1.41,1,true]]) {
      lodge(c,...args)
    }
    fill(c,'#b2cdd7','M492 522Q526 467 631 444L836 415 743 541H522Z M96 472L220 437 319 452 402 449 371 461 270 477Z')
    fill(c,'#edf2e8','M472 517Q554 459 640 461L668 463 572 467 527 486Z M66 435L268 428 338 452 218 449Z')
    trees([[343,499,98],[363,485,65],[598,488,105]],
      '#19485a','#337082','#d5e6e7')
    lodge(c,281,535,1.75,1)
    lodge(c,625,539,1.6,0,true)
    box(c,wash(c,295,560,[[0,'#f0efdf00'],[.3,'#e9f0ed50'],[1,'#b2dcea33']]),0,295,W,250)
    trees([[335,554,122],[383,564,96],[519,557,75],[593,570,135],[656,563,116]],
      '#163e50','#266073','#d5e7e8')
  }

  function banks(c,rand) {
    // Close snow banks separate the positions of both planted boots from
    // the busier roofs and trees down in the valley.
    for (const x of [247,716]) {
      const veil=c.createRadialGradient(x,318,3,x,318,180)
      veil.addColorStop(0,'#f5f3e6b0')
      veil.addColorStop(.45,'#f5f3e699')
      veil.addColorStop(1,'#f5f3e600')
      box(c,veil,x-181,137,362,362)
    }
    fill(c,'#e4eef1','M-3 268Q73 252 231 315L322 352 346 380 354 393 328 401 339 410 0 476Z M618 438Q653 371 711 336C788 294 809 294 959 264V465Z')
    fill(c,'#fcf7e7','M-3 266C63 256 165 283 285 338L346 370 248 350 330 382 119 343 0 398Z M619 432Q647 334 919 271L962 332 880 329 691 369 798 356 677 398 622 399Z')
    fill(c,'#b5cfdb','M106 387L163 366 229 365 318 377 236 381 340 396 353 421 344 411 0 463Z M607 433L665 383 738 369 704 386 805 359 927 371 945 403Z')
    fill(c,'#eef3eb','M85 382Q118 357 209 351L167 368 296 385 346 415 263 402 40 406Z M633 415Q741 365 920 349L960 366 817 391Z')
    for (const [x,y,h] of [[150,381,137],[182,399,97],[813,388,148],[801,416,117]]) {
      fir(c,x,y,h,'#3b6a75','#729ba0','#e4eeeb',rand)
    }
    for (const [x,y,h] of [[-17,429,219],[111,435,237],[132,446,144],
      [822,434,145],[858,415,224],[956,436,264]]) {
      fir(c,x,y,h,'#174756','#2c6571','#ddebea',rand)
    }
  }

  function windowFrame(c,x,y) {
    local(c,v(x,y))
    box(c,'#163449',-5,-4,63,76)
    box(c,'#a57552',0,1,53,71)
    box(c,'#2a3f48',2,2,49,67)
    for (let i=0;i<3;i++) {
      const px=5+i*15
      box(c,'#efa049',px,6,12,14)
      box(c,'#ffdf92',px,14,12,6)
      box(c,'#ffc463',px,23,12,26)
      poly(c,'#ffebad',px,31-i*2,px+12,26-i*2,px+12,46,px,46)
    }
    box(c,'#704331',-21,2,14,54)
    box(c,'#966146',-20,2,3,54)
    box(c,'#804634',60,2,14,54)
    for (let i=0;i<9;i++) {
      box(c,'#3a3a42',-20,5+5*i,11,2)
      box(c,'#3a3a42',61,5+5*i,11,2)
    }
    c.restore()
  }
  function eaves(c,left,rand) {
    local(c,v(left?LEFT:RIGHT,GROUND))
    if (!left) c.scale(-1,1)
    // Exterior wall and overhanging tiles. The top edge stays at y=0.
    box(c,left?'#5b4540':'#4a605a',-305,66,289,85)
    for (let i=-303;i<-26;i+=17) {
      box(c,left?'#7b4d36':'#566d63',i,75,13,85)
      box(c,'#3d3939',i-2,75,2,85)
    }
    box(c,'#2d3038',-33,86,17,74)
    box(c,'#86523a',-37,81,6,72)
    windowFrame(c,left?-121:-136,left?107:99)
    windowFrame(c,left?-248:-261,107)
    poly(c,'#122b40a3',-305,71,-16,71,-16,111,-35,120,-273,126,-305,139)
    for (const x of left?[-296,-158,-54]:[-302,-175,-46]) {
      poly(c,'#242d39',x,77,x+13,77,x+14,110,x+2,130)
      poly(c,'#613930',x-6,77,x+8,77,x+8,106,x-5,127)
      poly(c,'#985639',x+5,99,x+9,94,x+9,107,x-5,127)
    }
    box(c,'#112b3c',-305,72,313,25)
    box(c,'#3a2f30',-305,81,315,11)
    box(c,'#a75b36',-305,81,315,4)
    poly(c,'#122d41',-305,12,-2,12,17,78,13,85,-305,85)
    poly(c,left?'#34556b':'#813f38',-305,19,-4,18,11,77,-305,77)
    c.save()
    c.clip(new Path2D('M-305 16H-4L11 76H-305Z'))
    for (let i=-317;i<0;i+=27) {
      const dx=17+i*.095
      poly(c,left?'#41677b':'#a85840',i+2,23,i+25,23,i+25+dx,76,i+5+dx,76)
      poly(c,left?'#678493':'#ce7950',i+22,27,i+25,27,i+25+dx,76,i+20+dx,76)
      line(c,left?'#193d53':'#562f30',2,i,19,i+dx,78)
    }
    box(c,'#11273355',-311,47,324,4)
    fill(c,'#152c404d','M-306 14H0V35L-25 38 -66 32 -110 41 -188 37 -284 44 -305 41Z')
    if (!left) c.translate(-27,-11)
    fill(c,'#a3beca','M-308 31L-225 22 -164 28 -185 39 -231 37 -253 44 -308 39Z M-116 65L-89 61 -81 65 -72 66 -65 70 -101 70Z')
    fill(c,'#f4f5e7','M-117 65L-89 59 -81 63 -72 66 -76 67 -98 66Z')
    c.restore()
    const ice=left?[-280,-268,-259,-192,-142,-129,-27,-12]:[-279,-214,-206,-202,-136,-80,-61,-54,-33]
    for (const x of ice) {
      const h=7+rand()*24
      poly(c,'#78a1af',x-5,78,x+4,77,x+1,78+h)
      poly(c,'#d5ebe7',x-2,78,x+3,77,x+1,78+h)
    }
    fill(c,'#a8c9d2','M-306 69Q-273 66 -251 72L-190 77 -177 74 -161 78 -110 75 -74 78Q-50 67 -23 70Q13 67 18 80Q13 85 -12 84L-49 86 -79 81 -117 82 -142 86 -172 82 -198 84 -264 81 -279 86 -306 83Z')
    fill(c,'#f6f5e8','M-306 67Q-273 65 -251 71L-190 75 -177 73 -161 76 -110 74 -74 76Q-50 66 -23 69Q12 66 18 77Q-9 75 -29 79L-46 77 -85 80 -134 77 -153 82 -239 78 -260 80 -279 76 -306 78Z')
    fill(c,'#91b3c6','M-306 4H-6Q4 9 5 17Q8 27 -14 28L-31 27Q-45 34 -56 29L-120 33 -181 28 -190 35 -207 32 -256 37 -275 31 -307 32Z')
    fill(c,'#dcecef','M-306 1H-4Q5 8 4 18Q2 24 -17 23L-52 27 -96 22Q-110 30 -127 26L-185 25 -215 30 -260 22 -306 29Z')
    fill(c,'#fff9e9','M-306 -3L-250 -4Q-196 -1 -169 0H-5Q4 0 3 12L-8 16 -37 16 -64 19 -98 15 -127 19 -183 16 -218 21 -259 18 -301 23 -306 20Z')
    poly(c,'#cadfe3',-112,13,-87,10,-98,14,-81,18,-126,17)
    poly(c,'#e2eef0',-299,8,-260,5,-198,9,-172,15,-246,14)
    for (let i=0;i<23;++i) {
      const x=-302+rand()*290
      line(c,'#c9dde1',.9,x,4+rand()*9,x+rand()*4+1,6+rand()*6)
    }
    c.restore()
  }

  function flue(c,x,y,h,rand) {
    local(c,v(x,y))
    const ink='#773c32', red='#a95139'
    fill(c,'#fff7e391','M-13 -8C-39 -30 2 -31 -54 -53C-99 -73 -63 -101 -124 -120C-59 -110 -86 -82 -17 -67C20 -58 6 -35 16 -26L10 -8Z')
    fill(c,'#fffbed65','M-11 -16C-33 -43 9 -37 -49 -64C-76 -77 -42 -80 -74 -104C-48 -96 -67 -79 -21 -70C39 -55 -4 -38 13 -20Z')
    poly(c,'#b9d1dc',-33,h-6,44,h-3,72,h+7,-31,h+14,-120,h+15,-76,h+4)
    box(c,'#412e34',-35,5,68,h+4)
    box(c,ink,-33,4,19,h+4)
    box(c,red,-13,4,43,h+4)
    for (let i=13,j=0;i<h;i+=13,++j) {
      const color=['#984230','#ba6746','#d67648','#914332'][Math.floor(4*rand())]
      box(c,color,-13+(j%2)*22,i-10,21,10)
      box(c,'#6d3533',-33,i,66,2)
      box(c,'#5f3332',j%2===1?7:18,i-11,2,11)
      box(c,'#4e3133',j%2===1?-26:-20,i-11,2,11)
      box(c,'#e08c58',-12,i+2,40,1)
    }
    poly(c,'#371f2d80',-35,2,34,2,34,29,-13,48,-35,34)
    box(c,'#e99462',26,14,4,h-12)
    box(c,'#322e36',-42,-4,84,21)
    box(c,'#874133',-41,-7,82,17)
    box(c,'#c06440',-12,-7,52,17)
    box(c,'#603636',-13,0,3,11)
    fill(c,'#a8c9da','M-45 -11Q-43 -22 -11 -22L39 -19Q54 -16 45 5L29 7 1 5 -2 14 -7 7 -39 3Q-49 0 -45 -11Z')
    fill(c,'#fff9e9','M-46 -11Q-41 -23 -14 -23L5 -20Q31 -23 43 -18Q51 -13 47 -4Q21 4 -2 0L-43 -4Z')
    local(c,v(0,h))
    fill(c,'#c5dce1','M-65 12Q-40 -4 -21 2Q11 -4 23 -3Q49 3 71 10L29 12 0 16 -37 10Z')
    fill(c,'#fffaeb','M-62 9Q-44 -6 -22 -2Q3 -10 24 -7L40 -7 57 4 85 8 33 6 12 11 -31 5Z')
    c.restore()
    c.restore()
  }
  function stove(c) {
    local(c,v(895,397))
    fill(c,'#fff8de6b','M0 -121C-14 -142 7 -147 -42 -150C-101 -156 -66 -180 -111 -195C-66 -184 -92 -172 -37 -169C28 -165 14 -140 22 -121Z')
    fill(c,'#ffffeb54','M0 -126C-1 -142 -3 -143 -44 -154Q-84 -157 -84 -183C-64 -153 8 -184 13 -130Z')
    for (const [x,y] of [[-18,-93],[14,-122]]) {
      box(c,'#1a3b4b',x-11,y,22,72)
      box(c,'#326074',x-6,y,16,71)
      box(c,'#7494a1',x+6,y,3,69)
      box(c,'#182e40',x-14,y,28,9)
      box(c,'#995234',x-13,y-3,26,8)
      box(c,'#d88950',x-4,y-3,15,7)
      box(c,'#263b47',x-12,y+32,24,6)
      box(c,'#60808b',x-4,y+32,15,1.6)
      oval(c,'#aeccd2',x-9,y-4,8,4)
      oval(c,'#fff8e8',x-9,y-5,9,3)
    }
    poly(c,'#b5cfdb',-38,-6,-85,11,30,13,61,5)
    box(c,'#2b4151',-34,-56,69,59)
    box(c,'#688590',-16,-52,49,56)
    box(c,'#96aaad',27,-49,6,53)
    box(c,'#304e5a',-33,-55,66,9)
    for (const x of [-10,-1,8,17]) {
      box(c,'#324d56',x,-36,5,15)
      box(c,'#a0b7b5',x,-21,6,2)
    }
    fill(c,'#b9d7dc','M-42 -54Q-45 -70 -5 -65L20 -65Q49 -65 46 -55L41 -48 -13 -47 -19 -42 -24 -49Z')
    fill(c,'#fff7e7','M-44 -54Q-45 -69 -10 -67Q15 -62 19 -67Q43 -69 47 -53L22 -54 0 -51 -16 -53 -26 -50Z')
    fill(c,'#d7e8eb','M-61 8Q-28 -6 -18 -2Q-6 -11 26 -7L61 7 31 11 -30 12Z')
    fill(c,'#fff9e9','M-73 6Q-43 -8 -15 -5Q-3 -14 20 -10L42 -5 56 6 30 4 -14 7Z')
    c.restore()
  }
  function landscape(c,scale) {
    const rand=grainSource(5468)
    sky(c)
    alps(c)
    drift(c,rand)
    village(c,rand)
    banks(c,rand)
    for (const left of [true,false]) eaves(c,left,rand)
    flue(c,55,261,139,rand)
    stove(c)
    // Subtle printed paper. Added only once on each backing size.
    const image=c.getImageData(0,0,W*scale,H*scale)
    const data=image.data
    let grain=36963
    for (let i=0;i<data.length;i+=4) {
      grain^=grain<<13
      grain^=grain>>>17
      grain^=grain<<5
      const s=((grain&255)+((grain>>>16)&255)-255)/29
      data[i]+=s
      data[i+1]+=s
      data[i+2]+=s
    }
    c.putImageData(image,0,0)
  }

  function powder(c,b) {
    for (const foot of [b.back,b.lead]) {
      const height=GROUND-Math.max(foot.heel.y,foot.toe.y)
      const visibility=clamp(1-height/53)
      if (visibility<=0) continue
      const left=foot.sole.x<W/2
      c.save()
      c.beginPath()
      c.rect(left?0:RIGHT,GROUND,left?LEFT:W-RIGHT,18)
      c.clip()
      c.globalAlpha=visibility
      oval(c,'#89afc4',foot.sole.x-11,GROUND+1.8,30+height*.22,3.1)
      oval(c,'#62879d',foot.sole.x+1,GROUND+.4,16,1.8)
      c.restore()
    }
    const land=b.u===1
    const age=land?b.settle*1.7:b.u*5.4
    if (age<=0||age>=1) return
    const rand=grainSource(land?2036:1672)
    c.save()
    for (let i=0;i<29;++i) {
      const t=age*(1+rand()*.62)
      const origin=land?702:255
      const dx=(land&&i%2===1?1:-1)*(12+rand()*52)
      const x=origin+(rand()-.5)*16+dx*t
      const y=GROUND-(land?80:112)*(.11+rand())*t*(1-t)
      c.globalAlpha=clamp((1-t)*2.4)*clamp(t*19)
      const r=1+rand()*1.65
      oval(c,'#769bb1',x,y+.55,r,r*.76)
      oval(c,'#fffdf0',x,y-.25,r,r*.73)
    }
    c.restore()
  }

  function guide(c,b) {
    box(c,'#f4f3ec',0,0,W,H)
    for (const [x,w] of [[0,LEFT],[RIGHT,W-RIGHT]]) {
      box(c,'#d6e3df',x,GROUND,w,H-GROUND)
      box(c,COLD,x,GROUND,w,3)
    }
    function chain(color,...p) {
      line(c,color,5,...p.flatMap(q=>[q.x,q.y]))
      for (const a of p) {
        oval(c,color,a.x,a.y,5)
        oval(c,'#f4f3ec',a.x,a.y,2)
      }
    }
    for (const [leg,col] of [[b.lead,'#558294'],[b.back,NIGHT]]) {
      chain(col,leg.hip,leg.knee,leg.ankle)
      line(c,col,3,leg.heel.x,leg.heel.y-1.5,leg.toe.x,leg.toe.y-1.5)
      line(c,col,3,leg.ankle.x,leg.ankle.y,leg.heel.x,leg.heel.y-1.5)
    }
    chain('#558294',b.far.shoulder,b.far.elbow,b.far.wrist)
    chain('#b25126',b.hip,b.neck,b.head)
    oval(c,NIGHT,b.head.x,b.head.y,10,14,b.tilt*.38)
    chain(NIGHT,b.near.shoulder,b.near.elbow,b.near.wrist)
  }
  function create(canvas) {
    const ctx=canvas.getContext('2d')
    if (!ctx) throw new TypeError('Expected a 2D canvas')
    let paper, scene, closed=false
    function sheet(width,height) {
      if (!canvas.ownerDocument) return new OffscreenCanvas(width,height)
      const layer=canvas.ownerDocument.createElement('canvas')
      layer.width=width
      layer.height=height
      return layer
    }
    function backdrop(width,height) {
      if (scene?.width===width&&scene.height===height) return scene
      const scale=width>W||height>H?2:1
      if (paper?.width!==W*scale) {
        paper=sheet(W*scale,H*scale)
        const ink=paper.getContext('2d',{alpha:false,willReadFrequently:true})
        ink.scale(scale,scale)
        ink.lineJoin='round'
        ink.lineCap='round'
        landscape(ink,scale)
      }
      // Sample the illustration once at this size, including on small screens.
      if (paper.width===width&&paper.height===height) scene=paper
      else {
        scene=sheet(width,height)
        const layer=scene.getContext('2d',{alpha:false,willReadFrequently:true})
        layer.imageSmoothingQuality='high'
        layer.drawImage(paper,0,0,width,height)
      }
      return scene
    }
    function dispose() {
      if (scene&&scene!==paper) scene.width=scene.height=0
      if (paper) paper.width=paper.height=0
      closed=true
      scene=paper=null
    }
    function draw({width=W,height=H,u=0,phase=0,heightPhase=phase,
        prepare=0,settle=0,mark=false,rig=false}={}) {
      if (closed) throw new Error('Roof renderer disposed')
      if (![width,height].every(n=>Number.isSafeInteger(n)&&n>0))
        throw new RangeError('Expected positive integer canvas dimensions')
      if (![u,phase,heightPhase,prepare,settle].every(n=>Number.isFinite(n)&&n>=0&&n<=1))
        throw new RangeError('Expected normalized time and phase')
      if (canvas.width!==width) canvas.width=width
      if (canvas.height!==height) canvas.height=height
      const b=pose(u,phase,heightPhase,prepare,settle)
      ctx.save()
      ctx.setTransform(width/W,0,0,height/H,0,0)
      ctx.globalCompositeOperation='source-over'
      ctx.globalAlpha=1
      ctx.lineWidth=1
      ctx.lineJoin='round'
      ctx.lineCap='round'
      if (rig) guide(ctx,b)
      else {
        ctx.drawImage(backdrop(width,height),0,0,W,H)
        powder(ctx,b)
        courier(ctx,b)
      }
      if (mark) {
        for (const [r,col] of [[4.7,'#fff7d4'],[2.5,'#142636']]) {
          ctx.beginPath()
          ctx.arc(b.root.x,b.root.y,6.2,0,2*PI)
          ctx.lineWidth=r
          ctx.strokeStyle=col
          ctx.stroke()
        }
      }
      ctx.restore()
      return b
    }
    return Object.freeze({draw,dispose})
  }
  return create
})()

export function createRoof(canvas) {
  return roofIllustration(canvas)
}
