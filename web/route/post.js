/** A separate title shot on the same set. Never reuse this angle as a gameplay camera. */
export function cover(aspect,time=0,still=false){
 const tall=aspect<.94
 const t=still?0:.036*Math.sin(time*.47)
 const eye=tall?[1.24,.63,14.002]:[1.416+t,.639,13.64-t]
 const anchor=tall?[.476,.843,11.487]:[.55-Math.min(1.235,aspect*.488),.444,11.502]
 const distance=Math.hypot(...anchor.map((v,i)=>v-eye[i]))
 return {eye,anchor,aspect,distance,vFov:(tall?53.4:42.35)*Math.PI/180,near:.092}
}
export function posterPose(p){
 return {...p,body:2.934}
}
