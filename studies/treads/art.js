// All artwork uses this local two-dimensional drawing. One metre spans 160 pixels.
const KilnArt = (() => {
  const W = 1664, H = 688, seam = 336, axle = 344, track = 96
  const tau = Math.PI * 2, dark = '#163537'
  let g, seed
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const between = (a,b) => a + rand() * (b-a)
  const pick = list => list[Math.floor(rand()*list.length)]
  function board(w,h) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    return c
  }
  function paint(fill, stroke, size=1) {
    if (fill) { g.fillStyle=fill; g.fill() }
    if (stroke) { g.strokeStyle=stroke; g.lineWidth=size; g.stroke() }
  }
  function rect(x,y,w,h,c,r=0,s,l) {
    g.beginPath()
    if (r) g.roundRect(x,y,w,h,r)
    else g.rect(x,y,w,h)
    paint(c,s,l)
  }
  function oval(x,y,a,b,c,s,l,angle=0) {
    g.beginPath()
    g.ellipse(x,y,a,b,angle,0,tau)
    paint(c,s,l)
  }
  function arc(x,y,r,a,b,c,w) {
    g.beginPath(); g.arc(x,y,r,a,b); paint(null,c,w)
  }
  function line(points,c,size) {
    g.beginPath(); g.moveTo(points[0],points[1])
    for (let i=2; i<points.length; i+=2) g.lineTo(points[i],points[i+1])
    paint(null,c,size)
  }
  function poly(points,c,s,l) {
    g.beginPath(); g.moveTo(points[0],points[1])
    for (let i=2; i<points.length; i+=2) g.lineTo(points[i],points[i+1])
    g.closePath(); paint(c,s,l)
  }
  function gradient(x,y,u,v,...colors) {
    const p = g.createLinearGradient(x,y,u,v)
    colors.forEach((c,i) => p.addColorStop(i/(colors.length-1),c))
    return p
  }
  function radial(x,y,r,...colors) {
    const p = g.createRadialGradient(x,y,0,x,y,r)
    colors.forEach((c,i) => p.addColorStop(i/(colors.length-1),c))
    return p
  }
  function at(x,y,r=0,scale=1) {
    g.save(); g.translate(x,y)
    if (r) g.rotate(r)
    if (scale !== 1) g.scale(scale,scale)
  }
  function end() {g.restore()}
  function shadow(x,y,w,h,opacity=.22) {
    at(x,y)
    g.scale(w,h)
    oval(0,0,1,1,radial(0,0,1,'rgba(32,26,28,'+opacity+')','#26191400'))
    end()
  }
  function paper(canvas,amount) {
    const im = g.getImageData(0,0,canvas.width,canvas.height)
    const p = im.data
    for (let i=0; i<p.length; i+=4) {
      if (!p[i+3]) continue
      const n = (rand()+rand()-1)*amount
      p[i]+=n; p[i+1]+=n; p[i+2]+=n*.85
    }
    g.putImageData(im,0,0)
  }

  // Lime slabs, narrow kiln bricks, soft repairs and little bits of grit.
  function paving() {
    rect(0,0,W,H,'#ac8a66')
    const rows = [0,151,202,300,389,487,538,H]
    for(let j=0; j<rows.length-1; j++) {
      let x = seam % 160 - (j%2 ? 160 : 80)
      const y=rows[j], h=rows[j+1]-y, border=j===1 || j===5
      while(x < W) {
        const w = border ? 80 : 160
        const tint = border
          ? pick(['#dabb88','#dec694','#e5c795','#d9b887'])
          : pick(['#eacfa0','#f5ddb0','#f1d6a5','#f1d9ad','#ebd3a9','#eed6af','#f5dfba'])
        const chip=between(1,8)
        poly([x+2,y+chip,x+5,y+1,x+w-chip,y+1,x+w-1,y+5,
              x+w-1,y+h-chip,x+w-chip,y+h-1,x+5,y+h-1,x+1,y+h-5],tint)
        line([x+2,y+h-5,x+2,y+4,x+7,y+2,x+w-chip,y+2],'#fff9de8c',2.7)
        line([x+4,y+h-2,x+w-chip,y+h-2,x+w-2,y+h-chip],'#8a5a3f40',2.3)
        for(let k=0;k<12;k++) {
          const u=x+between(6,w-18), v=y+between(4,h-7)
          oval(u,v,between(1,9),between(.25,1.2),pick(['#c4966128','#fff7d948','#87542915']),null,0,between(-.6,.15))
        }
        if(!border && rand()<.15) {
          const a=x+between(20,95), b=between(28,47)
          line([a,y+1,a-8,y+13,a-6,y+16,a-16,y+b,a-15,y+b+6],'#995d3e45',1.25)
        }
        if(border && x>=seam) {
          const cx=x+40, cy=y+h/2
          poly([cx-7,cy,cx,cy-6,cx+7,cy,cx,cy+6], '#96704452')
          oval(cx,cy,2,2,'#ffeec773')
        }
        x+=w
      }
    }
    for(let i=0;i<9200;i++){
      const x=rand()*W,y=rand()*H
      rect(x,y,between(.4,2.8),between(.35,1.6),i%3===0?'#fffff583':'#80462124')
    }
    for(let i=0;i<24;i++){
      const x=between(336,W),y=pick([between(142,197),between(485,555)])
      poly([x-2,y,x+4,y-4,x+9,y-2,x+5,y+3,x+1,y+4],'#a364376b')
      poly([x-2,y-2,x+3,y-6,x+9,y-3,x+5,y+1,x,y+1],pick(['#e0ad74','#b67d58','#dec6a3','#8c7957']))
    }
    rect(0,0,W,H,gradient(0,0,0,H,'#55372a60','#fbbe6304','#fff0c700','#a3715118','#5b352654'))
  }

  function apron(source) {
    const wet=source==='full'
    rect(0,0,seam,H,wet?'#a14224':'#c59668')
    for(let i=0;i<1850;i++){
      const x=rand()*seam,y=rand()*H
      oval(x,y,between(2,26),between(.5,8),wet
        ? pick(['#62231835','#ffb56420','#f7803b30','#57241e26'])
        : pick(['#925a392a','#fff3c846','#b7804542']),null,1,between(-.45,.18))
    }
    if(source==='strip'){
      rect(seam-96,axle-track-38,96,76,'#ad4825')
      for(let i=0;i<95;i++) oval(seam-between(6,90),axle-track+between(-34,34),between(2,9),between(.8,4),'#f8ab5e4a')
    }
    for(let w=0;w<2;w++){
      const cy=axle+(w?track:-track)
      const n=wet?10:(source==='strip' && !w?3:0)
      if(!n) continue
      for (let j=0;j<n;j++){
        const x=seam-16-32*j
        for(const sy of [-1,1]){
          line([x-8,cy+sy*22,x+4,cy+sy*3],'#f8945375',12)
          line([x-7,cy+sy*20,x+5,cy+sy*2],'#6434218a',10)
          line([x-6,cy+sy*21,x+5,cy+sy*4],'#431e1450',4)
        }
      }
    }
    for(let i=0;i<12;i++){
      const x=between(6,seam-8), y=between(145,540)
      const d=between(1,4)
      oval(x,y,d*1.7,d,'#64321b9d')
      oval(x-1,y-2,d*1.6,d,wet?'#ce683a':'#d9b988')
    }
    rect(seam-4,147,4,392,'#62351f9c')
    rect(seam,148,3,390,'#fff4c597')
  }

  function planks(x,y,w,h,count,angle=0) {
    at(x,y,angle)
    rect(12,18,w,h,'#31231d68',4)
    rect(0,0,w,h,'#5a392a',5)
    const dh=h/count
    for(let j=0;j<count;j++){
      const b=j*dh
      rect(0,b+1,w,dh-2,pick(['#995630','#9c5035','#b06c3e','#ac643c','#b87241']),3)
      rect(1,b+1,w-2,2,'#fab575bf')
      rect(1,b+dh-4,w-2,3,'#33181460')
      for(let k=0;k<50;k++){
        const u=between(4,w-8),v=between(b+4,b+dh-5)
        line([u,v,Math.min(w-2,u+between(8,85)),v+between(-1.5,1.5)],k%3?'#451e1c45':'#fec47b54',between(.6,1.9))
      }
      for (const u of [8,w-8]){
        oval(u,b+dh/2,2.8,2.8,'#4b3530')
        oval(u-.7,b+dh/2-.7,1.5,1.5,'#d7a470')
      }
    }
    end()
  }

  function braid(x,y,w,h,c='#173f49'){
    at(x,y)
    rect(0,0,w,h,c)
    for(let i=0;i<2;i++){
      const q=i?h-9:7
      rect(0,q,w,1.8,'#f9da99')
      for(let sx=5;sx<w;sx+=21){
        const cy=i?q-8:q+8
        poly([sx-6,cy,sx,cy-5,sx+6,cy,sx,cy+5],'#e5b66b')
        oval(sx,cy,1.4,1.4,c)
      }
    }
    for(let i=0;i<w;i+=3) rect(i,0,.8,h,'#e1d5c611')
    end()
  }

  // A slip-painted ring. The painted leaves turn with the pot, while the light stays fixed.
  const glazes = [
    ['#103b58','#246285','#9ed2cf','#0c3041','#f7e1b0'],
    ['#114944','#248783','#a5edc5','#153d35','#f1ddb0'],
    ['#af9575','#fff3d1','#fff9e6','#864222','#12607b'],
    ['#883015','#d8602b','#ffb166','#682615','#ffe7a4'],
    ['#683123','#b4552c','#ed9a54','#532016','#f8cc87']
  ]
  function bowl(x,y,r,index=1,motif=1){
    const [deep,base,light,edge,ink]=glazes[index]
    at(x,y,0,r/50)
    shadow(9,19,73,70,.55)
    oval(5,9,49,49,'#482c23ac')
    oval(0,2,50,50,edge)
    oval(0,0,50,50,gradient(-32,-50,34,43,light,base,deep),edge,1.5)
    oval(0,0,46,46,radial(13,20,69,light,base,base,deep),deep,2)
    oval(0,0,44,44,null,ink,1.7)
    if(motif) {
      const twist=rand()*Math.PI
      at(0,0,twist)
      oval(0,0,21,21,null,ink,1.5)
      for(let i=0;i<12;i++){
        g.rotate(tau/12)
        if(motif===1){
          oval(33,0,8,3.2,ink,null,1,.48)
          oval(37,-6,1.9,1.9,ink)
        }else{
          poly([24,0,34,-6,41,0,34,5],ink)
          oval(33,0,2,2,base)
        }
      }
      for(let i=0;i<6;i++){
        g.rotate(tau/6)
        oval(10,0,6,2.6,ink,null,1,.15)
      }
      oval(0,0,3.8,3.8,ink)
      end()
    }else{
      oval(0,0,24,24,null,deep,2)
      oval(0,0,21,21,null,light,1.5)
    }
    arc(0,0,48,3.58,4.54,'#ffffffbd',3)
    arc(0,0,41,.39,1.04,'#fffedeb5',3)
    arc(0,0,40,1.17,1.32,'#fffedeb5',3)
    end()
  }

  function kiln(x,y,r){
    at(x,y,0,r/110)
    shadow(15,26,154,142,.7)
    oval(4,9,111,111,'#4f3225')
    oval(0,0,110,110,'#6a2a18')
    for(let i=0;i<22;i++){
      at(0,0,tau*i/22)
      poly([73,-9,106,-14,109,8,105,14,74,10],
        gradient(70,0,107,2,'#ffac56',pick(['#bd5435','#d97242','#aa4b28','#d87537']),'#9a4126'),'#612f1d',1.3)
      line([74,-8,100,-12,106,-12],'#f8ad68',2.2)
      end()
    }
    oval(0,0,75,75,radial(2,20,89,'#f79b4e','#c13918','#4a2119','#311f22'),'#622314',4)
    for(let i=0;i<140;i++){
      const a=rand()*tau,d=rand()*67,xx=Math.cos(a)*d, yy=Math.sin(a)*d
      oval(xx,yy,between(2,10),between(2,6),pick(['#ffdf75','#e56321','#c5330c','#48302a','#671c0c']),null,0,rand()*tau)
    }
    for(let k=-2;k<=2;k++){
      const y=k*25,l=Math.sqrt(78*78-y*y)
      rect(-l,y-3,2*l,7,'#402527',2)
      line([-l,y-3,l,y-3],'#995537',1.6)
    }
    end()
  }

  function tray(x,y,w,h,r){
    at(x,y,r)
    shadow(w*.52,h*.7,w*.8,h,.65)
    rect(0,0,w,h,'#734328',6,'#4b2c1e',2)
    rect(4,3,w-8,h-8,'#b7864b',4)
    for(let j=0;j<270;j++){
      const u=between(6,w-8),v=between(6,h-8)
      line([u,v,Math.min(w-6,u+between(-5,12)),Math.max(5,Math.min(h-7,v+between(-6,12)))],
        pick(['#f8d894','#755329','#ecc080','#f7df9d','#ad7039']),1.8)
    }
    for (const u of [1,w-8]) {
      rect(u,0,7,h-3,'#e5a861',2)
      rect(u+2,0,1.8,h-5,'#ffd890')
    }
    for (const v of [1,h-8]){
      rect(0,v,w,7,'#b46e3d',2)
      rect(0,v,w,2,'#f3ba74')
    }
    end()
  }

  function succulent(x,y,r){
    at(x,y,0,r/55)
    shadow(11,17,85,72,.52)
    oval(1,8,50,50,'#522515')
    oval(0,0,50,50,gradient(-20,-48,28,48,'#ffbf77','#ae522b','#783222'))
    oval(0,0,40,40,'#513528','#f09353',2)
    for(let j=0;j<3;j++){
      const n=[11,8,6][j]
      for(let i=0;i<n;i++){
        const len=between(43,61)-j*14, w=between(8,12)-j
        at(0,0,i*tau/n+.6*j)
        poly([1,2,19,-w,len-6,-w*.8,len+3,2,len-2,w*.54,22,w+3],'#082b2a7c')
        poly([1,0,17,-w,len-8,-w*.78,len,0,len-6,w*.69,20,w],gradient(0,0,len,0,'#103937','#30785d','#9bba7a'))
        poly([3,0,18,-w,len-7,-w*.72,len,0],pick(['#4a966c','#83a867','#7fa788','#4d8d71']))
        line([11,0,len-2,-.5],'#d4d48f99',1.3)
        end()
      }
    }
    end()
  }

  function leaf(x,y,a,len,w,color){
    at(x,y,a)
    g.beginPath()
    g.moveTo(0,0)
    g.bezierCurveTo(len*.4,-w,len*.76,-w,len,0)
    g.bezierCurveTo(len*.68,w,len*.4,w,0,0)
    paint(color)
    end()
  }
  function sprig(x,y,a,len,cast=false){
    at(x,y,a)
    line([0,0,len*.55,-8,len,0],cast?'#283535':'#645733',4)
    for(let i=0;i<12;i++){
      const u=(i+1)*len/13, side=i%2?1:-1
      const v= -8 * (1 - Math.abs(1-u*2/len)), turn=side*between(.38,1.45), d=between(33,68)
      leaf(u,v,turn,d,between(8,16),cast?'#283535':pick(['#264b3b','#24705d','#509065','#748c43','#83a65b']))
      if(!cast) {
        line([u,v,u+d*Math.cos(turn)*.75,v+d*Math.sin(turn)*.75],'#bcce854f',1.5)
        if(i%4===0) oval(u+3,v+3,4,6,'#cb8240')
      }
    }
    end()
  }

  function workshop() {
    // Cream channel caps and carved masonry frame a clear, long work area.
    for(let edge of [0,1]){
      const y = edge ? 522 : -9
      for(let i=0;i<19;i++){
        const x=i*96-35
        const h=13
        rect(x,y+(edge?7:154),94,h,'#71432f',2)
        rect(x,y+(edge?7:154),94,8,pick(['#925738','#a06748','#a16241','#be794f']),2)
        rect(x,y+(edge?7:154),94,1,'#edb879')
      }
    }
    planks(-60,-27,1780,170,5)
    planks(-60,552,1780,167,5)
    rect(0,143,W,65,gradient(0,143,0,208,'#4428194f','#55331f00'))
    rect(0,525,W,27,gradient(0,525,0,552,'#69382a14','#361d1c55'))
    // Round hearth, fired ware, work cloth, shallow straw crates.
    kiln(107,14,138)
    succulent(267,38,74)
    braid(385,-42,466,164)
    tray(495,-20,315,142,.045)
    bowl(566,48,55,0,1)
    bowl(684,57,53,3,0)
    bowl(765,41,35,2,2)
    bowl(422,56,54,4,0)
    bowl(422,53,43,3,0)
    bowl(917,21,74,2,1)
    for(let i=0;i<6;i++){
      const xp=1030+i*32
      rect(xp,-20,29,108,'#4c2a1f',3)
      rect(xp,-23,29,104,gradient(xp,0,xp+29,0,'#efae70','#c66939','#863822'),3)
      line([xp+3,76,xp+26,76],'#eead76',2)
    }
    succulent(1278,52,62)
    tray(1369,-82,292,194,-.004)
    bowl(1464,31,67,1,2)
    bowl(1590,69,38,4,0)
    bowl(1582,-22,40,0,1)
    // Bottom bench. A folded blue glaze test panel and hand tied brush handles.
    succulent(42,641,74)
    tray(156,586,372,163,-.05)
    bowl(241,656,62,3,1)
    bowl(362,625,43,2,1)
    bowl(469,645,54,1,2)
    for(let i=0;i<4;i++){
      at(600,598+24*i,between(-.12,.1))
      rect(-3,3,236,14,'#46291e75',5)
      rect(0,0,192,10,'#e3b06a',5)
      rect(6,1,172,2,'#ffe5a3')
      rect(176,-1,23,13,'#293e40',2)
      rect(180,1,16,3,'#8daba3')
      poly([198,-2,227,-4,254,5,228,14,198,12],gradient(199,0,251,0,'#eae1b6','#a16c43','#244f48'))
      end()
    }
    bowl(916,662,76,4,0)
    oval(916,660,49,49,radial(925,684,68,'#327b7f','#0c4c61','#132a33'))
    arc(917,663,44,.46,1.52,'#b3d8c8',2)
    braid(1010,580,326,179)
    bowl(1095,656,56,0,2)
    bowl(1249,662,69,2,1)
    succulent(1422,651,76)
    bowl(1595,652,97,4,0)
    bowl(1595,644,82,3,0)
    bowl(1595,634,68,0,2)
    for(let u of [[0,83,.65,246],[1200,-22,2.4,180],[1700,536,2.7,230],[118,715,-.55,163],[1465,749,-2.15,225]]){
      sprig(...u)
    }
  }

  function background(source) {
    const c=board(W,H)
    g=c.getContext('2d')
    g.lineCap=g.lineJoin='round'
    seed=13087
    paving()
    apron(source)
    seed=2200
    workshop()
    // A single cast shadow layer prevents darker overlaps inside a leaf cluster.
    const paperCtx=g, occlusion=board(W,H)
    g=occlusion.getContext('2d')
    for(const b of [[0,67,.6,405],[36,115,1.1,257],[409,0,1.19,246],[634,-39,.28,460],
                    [703,27,.71,220],[1645,-12,2.22,302],[1724,120,2.1,162],
                    [1731,515,2,247],[15,562,.4,266],[1429,710,-2.6,375]]) sprig(...b,true)
    poly([450,-20,541,-20,890,214,803,214],'#283535')
    g=paperCtx
    g.save(); g.globalAlpha=.15; g.filter='blur(6px)'; g.drawImage(occlusion,0,0); g.restore()
    paper(c,17)
    return c
  }

  function makeCart(){
    const c=board(288,302)
    g=c.getContext('2d')
    g.lineCap=g.lineJoin='round'
    seed=165
    at(126,150)
    shadow(20,25,145,120,.57)
    for(const k of [-1,1]){
      const y=k*track
      shadow(15,y+13,78,46,.53)
      rect(-46,y-22,108,59,'#412d2685',11)
      rect(-52,y-28,104,56,'#142120',9,dark,2)
      rect(-53,y-26,105,52,gradient(0,y-26,0,y+26,'#101d1c','#5b5545','#272f2c','#36372c','#111c1a'),7)
    }
    rect(-90,-68,210,151,'#44262088',15)
    // Enamel body, chrome overriders, hood hinges and ventilation slats.
    rect(-101,-72,219,151,'#173032',17,'#112323',4)
    rect(-104,-76,222,150,gradient(0,-76,0,78,'#99c8aa','#257571','#196366','#133c43'),16,dark,3)
    rect(38,-72,85,144,gradient(40,-66,112,64,'#6bc3a8','#278989','#13505b'),24,dark,3.5)
    rect(61,-46,51,91,gradient(67,-33,107,43,'#529e8d','#1c7b7a','#155361'),12,'#9fc9ac',2)
    for(let j=0;j<5;j++){
      const x=70+j*8
      rect(x,-30,4.5,59,'#b3cfaf',2)
      rect(x,-28,5,57,'#133b40',2)
    }
    line([55,-62,99,-62,107,-56,109,-50],'#d2f4c89b',3)
    for(const k of [-1,1]){
      const y=55*k
      rect(108,y-12,14,24,'#173235',5)
      rect(115,y-10,8,20,'#d59032',4)
      rect(118,y-8,6,12,'#ffdc7b',3)
      rect(-107,y-11,8,22,'#30312b',3)
      rect(-108,y-8,5,16,'#cc341e',2)
      rect(-108,y-8,3,8,'#ffaf56',2)
      const grab=72*k
      line([-55,grab,-48,grab+k*6,25,grab+k*6,31,grab],'#133239',5.5)
      line([-53,grab,-48,grab+k*6,25,grab+k*6,29,grab],'#bda070',2)
    }
    rect(121,-30,9,62,'#203535',4)
    rect(123,-30,6,62,'#b6ae8c',3)
    rect(126,-25,2,46,'#f3d497',1)
    // Handled wooden carrying box. A cobalt bowl and matching cups.
    tray(-95,-69,151,137,0)
    bowl(-36,3,50,0,1)
    bowl(-39,-4,44,2,1)
    bowl(26,-34,24,1,2)
    bowl(27,26,20,3,0)
    for(const x of [-83,46]){
      rect(x,-66,7,132,'#4b2c1d51',2)
      rect(x-2,-67,6,132,'#91522f',2)
      rect(x,-67,1.4,132,'#f2ba75')
      for(let k of [-1,1]){
        rect(x-3,52*k-4,10,8,'#443526',2)
        rect(x-2,52*k-3,8,6,'#dda34e',2)
        rect(x,52*k-2,4,4,'#704425',1)
      }
    }
    end()
    paper(c,12)
    return c
  }

  function rubber(cx,cy,x){
    at(cx,cy)
    const radius=160/Math.PI
    g.beginPath()
    g.roundRect(-51,-27,102,54,7)
    g.clip()
    const texture=gradient(-50,0,50,0,'#101d1b','#3d4841','#4d5043','#322d28','#172625')
    for(let i=0;i<10;i++){
      const theta=Math.PI + tau*(x - 20*i - 10)/200
      if(Math.cos(theta)<-.35)continue
      const mid=Math.atan2(Math.sin(theta),Math.cos(theta))
      const proj=d=>radius*Math.sin(Math.min(Math.PI/2,Math.max(-Math.PI/2,mid-d/radius)))
      for(const sign of [-1,1]){
        const lugs=[proj(9),3*sign,proj(4),11*sign,proj(1),11*sign,proj(-6),24*sign,
          proj(-13),24*sign,proj(-13),16*sign,proj(-6),7*sign,proj(-5),2*sign]
        poly(lugs,texture,'#121d1b',2.6)
        line([proj(-8),20*sign,proj(3),3*sign],'#938771',1.3)
        poly([proj(4),19*sign,proj(9),16*sign,proj(14),17*sign,proj(13),24*sign,proj(3),24*sign],
          '#4b5044','#1a211f',1.6)
      }
    }
    rect(-51,-27,102,54,gradient(-51,0,51,0,'#0e1617ae','#d0b47118','#d0b47103','#141816ae'))
    end()
  }

  function makeStamp(lug){
    const c=board(32,54)
    g=c.getContext('2d')
    g.lineJoin='round'
    seed=127+lug*284
    at(16,27)
    for(const k of [-1,1]){
      g.save();g.scale(1,k)
      const far=between(21,24)
      poly([-15,2,13,1,16,22,11,26,-15,24],'#9e532519')
      poly([9,3,4,11,1,11,-5,far,-13,far,-13,17,-6,7,-5,1],'#853416')
      poly([7,3,1,10,0,10,-6,far-1,-12,far-1,-12,18,-3,2],
        gradient(-7,1,4,20,'#963216','#b34820','#913118'))
      poly([4,19,8,16,14,17,13,24,2,24],'#983d1c')
      line([7,19,12,19,12,22],'#ce6f3898',2)
      for(let j=0;j<34;j++){
        const y=between(2,23),x=between(-4,10)-y*.74
        oval(x,y,rand()*1.2,rand()*1.3, pick(['#68291382','#ed96667d','#ecbe8e86','#b34418c2']))
      }
      if(lug===7 && k===-1){
        g.globalCompositeOperation='destination-out'
        poly([-16,12,-4,12,-7,25,-16,27],'black')
        g.globalCompositeOperation='source-over'
      }
      for(let j=0;j<6;j++){
        const y=between(1,26)
        oval(between(-8,13)-y*.3,y,between(.2,1.2),between(.2,1.1),'#ac4824c4')
      }
      end()
    }
    end()
    return c
  }

  const cart=makeCart(), prints=Array.from({length:10},(_,i)=>makeStamp(i))
  let field=null, previous=''
  function render(canvas, pass, frame){
    if(pass.source!==previous){
      field=background(pass.source)
      previous=pass.source
    }
    g=canvas.getContext('2d',{alpha:false})
    g.drawImage(field,0,0)
    for(let i=0;i<70;i++){
      if(frame.ink[i]===0)continue
      const row=i%35
      g.globalAlpha=frame.ink[i]/20
      g.drawImage(prints[row%10],seam+row*32,axle+(i<35?-track:track)-27)
    }
    g.globalAlpha=1
    const cx=seam+frame.x*1.6
    g.drawImage(cart,cx-126,axle-150)
    rubber(cx,axle-track,frame.x)
    rubber(cx,axle+track,frame.x)
  }

  function band(canvas,frame){
    const c=canvas.getContext('2d')
    c.clearRect(0,0,canvas.width,canvas.height)
    for(let i=0;i<70;i++) {
      const col=i%35,row=(i/35)|0,a=frame.ink[i]
      c.fillStyle=col%5===0?'#527275':'#415b60'
      c.fillRect(col*10,row*10,8,8)
      if(a){
        c.globalAlpha=a/20
        c.fillStyle='#ffb77e'
        c.fillRect(col*10,row*10,8,8)
        c.globalAlpha=1
      }
    }
  }
  return {render,band}
})()
