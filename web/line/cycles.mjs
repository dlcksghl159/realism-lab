/** The camera makes one lap in 24 seconds. Correct each final sampling phase separately.
 * Empty/zero adjustments preserve the game and film rates. See studies/line/cycle.md.
 */
import { periodic } from '../../skills/realism-lab/scripts/periodic.mjs'
const lap=24
const angle=v=>periodic(v,lap,2*Math.PI).adjust
const drift=v=>periodic(-v,lap,1,{slow:'swing'}).adjust
const sway=[2.13,2.13*.39+.36,2.13*1.68+1.67].map(angle)
const stream=[2.89*.0051,16.35*.0173,(2.89+2.16)*.0146,(16.35+1.97)*.0364].map(drift)
const crest=[-10.472,1.52].map(angle)
export function weather(uniforms,t){
 uniforms.swayShift.value.set(sway[0](t),sway[1](t),sway[2](t))
 uniforms.streamShift.value.set(stream[0](t),stream[1](t),stream[2](t),stream[3](t))
 uniforms.crestShift.value.set(crest[0](t),crest[1](t))
}
const fine=[2.34/lap,6*2.34/lap].map(drift)
const fuzz=[4.499/lap,6*4.499/lap].map(drift)
export function vapour(uniforms,t){
 uniforms.noiseShift.value.set(fine[0](t),fine[1](t),fuzz[0](t),fuzz[1](t))
}
