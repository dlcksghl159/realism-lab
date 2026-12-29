/**
 * Fit a continuous constant-rate coordinate to a repeated effect. Rate is in units/second.
 * A texture repeats every 1 in UV. A sine repeats every 2π. A gear repeats every turn.
 * Supply the total rate AFTER composing any nested phases, and the actual repeat length.
 */
export function periodic(rate,seconds,period=1,{slow='still'}={}){
  if(![rate,seconds,period].every(Number.isFinite)||seconds<=0||period<=0)throw RangeError('Finite rate and positive duration and period required')
  if(slow!=='still'&&slow!=='swing')throw RangeError('Choose still or swing for sub-period motion')
  const target=rate*seconds/period
  if(!Number.isFinite(target)||Math.abs(target)>Number.MAX_SAFE_INTEGER)throw RangeError('Period count is out of range')
  // Break half-period ties away from zero for both directions.
  const count=Math.sign(rate)*Math.round(Math.abs(target))||0
  const average=count*period/seconds
  const swing=slow==='swing'&&count===0
  const omega=Math.PI*2/seconds
  if(!Number.isFinite(average)||!Number.isFinite(omega)||omega===0)throw RangeError('Rate or duration is out of range')
  function at(t){
    if(!Number.isFinite(t))throw RangeError('Finite time required')
    // Bounded motion keeps the requested derivative at the seam but reverses mid-loop.
    return swing?(rate/omega)*Math.sin(omega*t):average*t
  }
  function adjust(t){
    return at(t)-rate*t
  }
  return Object.freeze({count,average,rate,seconds,period,swing,at,adjust})
}
