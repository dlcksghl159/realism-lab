/**
 * A stationary nozzle discharges into a round vessel. Use one length unit throughout,
 * seconds for time, cubic length units for volume. Height is positive up.
 * The incoming stream must clear the rim. Check the free trajectory before use.
 */
const finite = Number.isFinite
const {PI,sqrt,sin,cos,hypot,min,max}=Math

// Piecewise conical frusta. The first profile row defines the zero-volume plane.
export function bowl(profile){
  if (!Array.isArray(profile)||profile.length<2) throw RangeError('Need at least two [height,radius] rows')
  const rows=[]
  for (const pair of profile){
    if (!Array.isArray(pair)||pair.length!==2||!pair.every(finite)||pair[1]<0)throw RangeError('Expected finite height and nonnegative radius')
    const [y,r]=pair
    const a=rows.at(-1)
    if(a&&(y<=a.y||!(r+a.r>0)))throw RangeError('Heights must rise and each frustum must hold fluid')
    const volume=a? a.volume+PI*(y-a.y)*(a.r*a.r+a.r*r+r*r)/3 : 0
    if(!finite(volume)||(a&&!(volume>a.volume)))throw RangeError('Volume outside numeric range')
    rows.push({y,r,volume})
  }
  const bottom=rows[0].y
  const {y:rim,volume:capacity}=rows.at(-1)
  function at(y){
    if(!finite(y)||y<bottom||y>rim)throw RangeError('Outside bowl height')
    const i=rows.findIndex(r=>r.y>=y)
    const b=rows[i]
    if(b.y===y)return {radius:b.r,volume:b.volume}
    const a=rows[i-1]
    const t=(y-a.y)/(b.y-a.y)
    const radius=a.r*(1-t)+b.r*t
    return {radius,volume:a.volume+PI*(y-a.y)*(a.r*a.r+a.r*radius+radius*radius)/3}
  }
  function narrowest(a,b){
    let r=min(at(a).radius,at(b).radius)
    for(const row of rows)if(row.y>a&&row.y<b)r=min(r,row.r)
    return r
  }
  return {bottom,rim,capacity,at,narrowest}
}

export function pour({profile,from,to,lip,across,down,gravity=9.81,duration,ramp=duration*.12}){
  const cup=bowl(profile)
  if(![from,to,lip,across,down,gravity,duration,ramp].every(finite)||
      !(to>from&&lip>cup.rim&&gravity>0&&duration>0&&across>=0&&down>=0&&ramp>0&&ramp<=duration*.5))
    throw RangeError('Use a fixed lip above the rim, rising level, positive gravity and time, nonnegative speeds and a ramp up to half the duration')
  const start=cup.at(from).volume,total=cup.at(to).volume-start
  const peak=total/(duration-ramp)
  const initial=hypot(across,down)
  const radius=sqrt(peak/(PI*initial))
  if(!(total>0&&peak>0&&initial>0&&finite(peak)&&finite(radius)))throw RangeError('Use a finite nonzero launch speed and flow')
  function flight(h){
    if(!finite(h)||h>lip)throw RangeError('Height above lip')
    return h===lip?0:2*(lip-h)/(down+sqrt(down*down+2*gravity*(lip-h)))
  }
  const first=flight(from),last=duration+flight(to)
  const slope=PI*cup.narrowest(from,to)**2*(down+gravity*flight(to))
  if(!(first>0&&last>first&&peak<slope&&finite(last)&&finite(slope)))throw RangeError('Fill rate may outrun the falling stream. Raise the starting level or reduce the rate')
  const integral=t=>.5*(t-ramp*sin(PI*t/ramp)/PI)
  function sent(t){
    if(!finite(t))throw RangeError('Use finite time')
    if(t<=0)return 0
    if(t>=duration)return total
    if(t<=ramp)return peak*integral(t)
    if(t>duration-ramp)return total-peak*integral(duration-t)
    return peak*(t-.5*ramp)
  }
  function rate(t){
    if(!finite(t))throw RangeError('Use finite time')
    if(t<=0||t>=duration)return 0
    return peak*.5*(1-cos(PI*min(1,t/ramp,(duration-t)/ramp)))
  }
  function parcel(t,age){
    if(!finite(age)||age<0)throw RangeError('Use a nonnegative flight time')
    const vy=down+gravity*age
    const speed=hypot(across,vy)
    const flow=rate(t-age)
    return {age,distance:across*age,height:lip-(down+.5*gravity*age)*age,
        speed,vy,flow,radius:sqrt(flow/(PI*speed))}
  }
  function at(t){
    const emitted=sent(t)
    // Solve V(h)-V(start) = sent(t - flight(h)) directly, independent of frame rate.
    let height=t>=last?to:from
    if(t>first&&t<last){
      let lo=from,hi=to
      for(let i=0;i<45;i++){
        const mid=lo+(hi-lo)*.5
        if(cup.at(mid).volume-start<sent(t-flight(mid)))lo=mid
        else hi=mid
      }
      height=lo+(hi-lo)*.5
    }
    const durationToSurface=flight(height)
    const youngest=max(0,t-duration),oldest=min(t,durationToSurface)
    const filled=t<=first?0:t>=last?total:sent(t-durationToSurface)
    const impactRadius=cup.at(height).radius
    const q=rate(t-durationToSurface)
    const sweptRate=PI*impactRadius*impactRadius*(down+gravity*durationToSurface)
    return {height,radius:impactRadius,emitted,filled,airborne:max(0,emitted-filled),
            impacting:t>first&&t<last,arriving:q/(1-q/sweptRate),
            span:oldest>youngest&&t<last?[youngest,oldest]:null}
  }
  return {cup,total,peak,radius,first,last,flight,sent,rate,parcel,at}
}
