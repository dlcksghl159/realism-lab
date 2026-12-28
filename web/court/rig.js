/** Two-bone IK, grip-space blade and segmented coat. Poses are metres and radians. */
import {Vector3,Matrix4,Quaternion,Euler} from 'three'
import {poses} from './poses.js'

const v=(x=0,y=0,z=0)=>new Vector3(x,y,z)
const up=v(0,1,0)
const down=v(0,-1,0)
const right=v(1,0,0)
const forward=v(0,0,1)
const s=(q,x,y,z)=>v(x,y,z).applyQuaternion(q)
const on=(p,q,x,y,z)=>s(q,x,y,z).add(p)
const angles=(x,y=0,z=0)=>new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ'))
const delta=(a,b)=>new Quaternion().setFromUnitVectors(a,b.clone().normalize())
const span=(a,b)=>a.clone().sub(b)
const vec=(p,k)=>v(p[k],p[k+1],p[k+2])
const xyz=(x,y,z)=>new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z))
const combine=(a,b)=>a.clone().multiply(b)
const rem=(x,a,b)=>Math.max(a,Math.min(b,x))

export function chain(base,target,pole,a,b){
  const dir=span(target,base)
  const dist=dir.length()
  if(dist<1.e-8)dir.copy(down)
  else dir.multiplyScalar(1/dist)
  const limit=rem(dist,Math.abs(a-b)+.0001,a+b-.0001)
  const bend=pole.clone().addScaledVector(dir,-pole.dot(dir))
  if(bend.lengthSq()<1.e-8)bend.crossVectors(dir,Math.abs(dir.y)>.97?right:up)
  const along=(a*a-b*b+limit*limit)/(2*limit)
  const high=Math.sqrt(Math.max(0,a*a-along*along))
  const mid=base.clone().addScaledVector(dir,along).addScaledVector(bend.normalize(),high)
  const end=base.clone().addScaledVector(dir,limit)
  return {mid,end,error:Math.abs(limit-dist)}
}

export function swordFrame(az,el,roll){
  const h=Math.cos(az),g=Math.sin(az),a=Math.cos(el),b=Math.sin(el)
  const blade=v(g*a,b,h*a)
  const top=v(-g*b,a,-h*b).multiplyScalar(Math.sin(roll)).addScaledVector(v(h,0,-g),-Math.cos(roll))
  const across=v().crossVectors(top,blade)
  return xyz(across,top,blade)
}

export function upper(p){
  const pelvis=v(p[7],p[0],p[6])
  const hipYaw=angles(0,p[1])
  const center=on(pelvis,hipYaw,0,.178,0)
  const torso=angles(p[3],p[2],p[4])
  const hand=swordFrame(p[11],p[12],p[13])
  const base=on(center,torso,-.222,.283,0)
  const wrist=on(vec(p,8),hand,0,.081,-.008)
  const arm=chain(base,wrist,vec(p,17),.307,.263)
  const grip=on(arm.end,hand,0,-.081,.008)
  return {pelvis,hipYaw,center,torso,hand,base,arm,grip}
}

export const neutralFeet=[[-.227,.104,.237,-.11,0],[.251,.104,-.262,.97,0]]

export class Tailor {
  constructor(figure){
    this.spec=figure.spec
    this.rest=figure.spec.rests.map(pos=>v(...pos).multiplyScalar(.001))
    this.i=figure.indices
    this.bones=figure.bones
    this.targets=this.rest.map(()=>new Vector3())
    this.rotations=this.rest.map(()=>new Quaternion())
    this.written=new Set()
    this.leftovers={}
  }

  put(name,pt,rot){
    const i=this.i[name]
    const shift=this.targets[i].copy(pt)
    this.rotations[i].copy(rot)
    const a=this.bones[i].makeRotationFromQuaternion(rot)
    const d=this.rest[i].clone().applyQuaternion(rot)
    a.setPosition(shift.x-d.x,shift.y-d.y,shift.z-d.z)
    this.written.add(i)
  }

  follow(name,parent,rot){
    const i=this.i[name],j=this.i[parent]
    const pos=this.rest[i].clone().applyMatrix4(this.bones[j])
    this.put(name,pos,combine(this.rotations[j],rot))
  }

  arms(p,h,flex){
    const {base,center,torso,hand,arm,grip}=h
    for(const sign of [-1,1]){
      const dominant=sign===-1
      const side=dominant?'R':'L'
      const shoulder=dominant?base:on(center,torso,.222,.283,0)
      const a=dominant?arm:chain(shoulder,vec(p,14),vec(p,20),.307,.263)
      const elevate=span(a.mid,shoulder).normalize()
      const forearm=span(a.end,a.mid).normalize()
      const raise=delta(s(torso,0,-1,0),elevate)
      const swing=combine(raise,torso)
      this.put('upper'+side,shoulder,swing)
      const sleeve=new Quaternion().slerp(raise,.66).multiply(torso)
      const plate=on(shoulder,torso,sign*.019,.014,.0).addScaledVector(elevate,.019)
      this.put('armour'+side,plate,sleeve)
      const cuff=combine(delta(elevate,forearm),swing)
      this.put('lower'+side,a.end.clone().lerp(a.mid,1),cuff)
      this.put('hand'+side,a.end,dominant?hand:cuff)
      this.leftovers['arm'+side]=a.error
    }
    this.put('sword',grip,hand)
    const end=on(grip,hand,0,0,-.167)
    this.put('knot',end,angles(.117+flex*.83,0,-.242+flex*.44))
    this.follow('knotEnd','knot',angles(flex*.62,0,.21))
  }

  legs(p,h,feet,flex){
    for(const sign of [-1,1]){
      const left=sign===1
      const side=left?'L':'R'
      const pose=feet[left?1:0]
      const hip=on(h.pelvis,h.hipYaw,.099*sign,-.02,0)
      const angle=pose[3]
      const toe=angles(pose[4],angle)
      const ankle=vec(pose,0)
      const pole=v(Math.sin(angle)+.275*sign,0,Math.cos(angle))
      const solution=chain(hip,ankle,pole,.423,.415)
      this.leftovers['foot'+side]=solution.error
      const upper=span(solution.mid,hip).normalize()
      const lower=span(solution.end,solution.mid).normalize()
      const track=angles(0,angle)
      this.put('thigh'+side,hip,combine(delta(down,upper),track))
      this.put('shin'+side,solution.mid,combine(delta(down,lower),track))
      this.put('foot'+side,solution.end,toe)
      const leg=upper.clone().applyQuaternion(h.hipYaw.clone().invert())
      const angleF=Math.atan2(leg.z,Math.max(.02,-leg.y))
      const angleS=Math.atan2(leg.x,Math.max(.02,-leg.y))
      for(const k of ['fore','side','tail']){
        const pull=k==='fore'?-Math.max(-.02,angleF-.208):
          k==='tail'? Math.min(.58,Math.max(.04,-angleF)+.29*(.91-p[0])) : -.23*angleF
        const sway=(sign*Math.max(.01,sign*angleS-.165))*(k==='side'?.74:.24)
        const spin=sign*(k==='tail'?-.115:.051)
        this.follow(k+side,'hips',angles(pull+flex*.113,spin,sway))
        this.follow(k+side+'End',k+side,angles(-.51*pull+flex*.179,0,sign*.021-.37*sway))
      }
    }
  }

  fit(pose='ready',feet=neutralFeet,flex=0){
    const p=typeof pose==='string'? poses[pose]:pose
    const h=upper(p)
    this.written.clear()
    this.put('hips',h.pelvis,h.hipYaw)
    this.put('chest',h.center,h.torso)
    const head=on(h.center,h.torso,0,.403,0)
    this.put('head',head,angles(p[5],p[2]*.179,.175*p[4]))
    this.follow('plume','head',angles(-.067+flex*.256,flex*.25,.034*flex))
    this.follow('plumeEnd','plume',angles(.05+flex*.286,flex*.33,-.032*flex))
    this.arms(p,h,flex)
    this.legs(p,h,feet,flex)
    return h
  }
}
