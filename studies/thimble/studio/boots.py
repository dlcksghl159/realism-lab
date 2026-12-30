"""Copper boots for the scale model. Sole origin is on the wood under the ankle."""
from math import sin, cos, pi, tau, atan2, degrees, acos, hypot
from felt import JOINTS, pivot, setpose, lathe, ellipsoid, box, yarn, ring, bezier, sample, tilt
from wardrobe import stitch,button

HIP = 26.
HEEL = 6.86
UPPER = 11.33
SHIN = 10.84
TRACK = 6.28


def boot(parent, k, s):
    shoe=pivot(parent,"Boot "+k)
    def outline(q,t,i):
        x,y,z=q
        v=cos(t)
        return x,y*(1+.142*v),z
    base=[(.00,.012,.01,3.12),(.00,8.19,4.89,3.12),(.25,8.64,5.37,3.12),
          (.63,8.76,5.45,3.12),(1.55,8.73,5.4,3.12),(1.7,8.44,5.31,3.12),(1.8,.01,.01,3.12)]
    lathe(shoe,"Sole","Sole",base,shape=outline,segments=52)
    def sole(v):
        return 3.12+8.73*cos(v),5.47*sin(v)*(1+.142*cos(v)),1.85
    yarn(shoe,"Welt","Rind",[sole(j*tau/56) for j in range(56)],.46,loop=True)
    stitch(shoe,lambda v:(3.1+8.74*cos(v*tau),5.4*sin(v*tau)*(1+.142*cos(v*tau)),1.2),
           "Flax","Flax",25,radius=.134,duty=.48)
    profile=[(1.45,8.2,4.76,3.14),(2.45,8.72,5.29,3.14),(3.32,8.58,5.25,3.11),
             (4.74,7.96,5.1,2.86),(5.74,7.19,4.89,2.34),(6.14,6.31,4.74,1.51),
             (6.43,5.31,4.49,.69),(7.43,4.74,4.45,.29),(9.21,4.56,4.56,0),
             (10.03,4.51,4.48,0),(10.23,3.65,3.66,0)]
    lathe(shoe,"Oxhide","Hide",profile,shape=outline,segments=46)
    for z,r in [(9.17,4.58),(9.97,4.43)]:
        ring(shoe,"Piping","Wax",(0,0,z),r,.48,segments=36)
    for j in range(2):
        x,z = (4.99,7.41) if j else (6.56,6.31)
        for side in [-1,1]:
            ellipsoid(shoe,"Eyelet","Gold",(x-.63,side*2.37,z-.43),(.54,.54,.51),segments=14)
        yarn(shoe,"Shoelace","Rind",bezier((x-.66,-2.47,z-.38),(x+.48,-1.2,z+.4),
             (x+.34,.86,z+.31),(x-.61,2.59,z-.39),8),.22)
    button(shoe,(0,s*4.49,7.25),90*s,.69)
    return shoe


def shoes(parent,pelvis):
    ellipsoid(pelvis,"Seat","Earthenware",(0,0,-.51),(11.91,12.14,7.26),wool=(2.48,.6,.018))
    for s,k in [(-1,"Near"),(1,"Far")]:
        thigh=pivot(pelvis,"Hip "+k,(0,s*TRACK,0))
        knee=pivot(thigh,"Knee "+k,(0,0,-UPPER))
        ellipsoid(thigh,"Plus fours","Earthenware",(0,0,-UPPER*.56),(4.83,4.76,8.54),exponent=.79,
                  wool=(3.,.79,.022))
        ellipsoid(knee,"Sock","Light down",(0,0,-SHIN*.41),(3.76,3.86,6.72),wool=(4.,.76,.023))
        for i,z in enumerate([-2.1,-3.49,-4.3]):
            ring(knee,"Knit rib","Chilli" if i else "Flax",(0,0,z),3.76,.56 if not i else .34,
                 segments=36)
        boot(parent,k,s)


def stand(k, hip_x, hip_z, x, z=0, pitch=0):
    # Planar two-link inverse kinematics with a forward knee.
    r=pitch*pi/180
    ankle_x,ankle_z=x+HEEL*sin(r),z+HEEL*cos(r)
    dx,dz=ankle_x-hip_x,hip_z-ankle_z
    span=hypot(dx,dz)
    if not abs(UPPER-SHIN)<span<UPPER+SHIN:
        raise ValueError(("Unreachable",k,span,dx,dz))
    a = acos((UPPER**2+span**2-SHIN**2)/(2*UPPER*span))
    b = acos((SHIN**2+span**2-UPPER**2)/(2*SHIN*span))
    direction=atan2(dx,dz)
    setpose("Hip "+k,angles=(0,-degrees(direction+a),0))
    setpose("Knee "+k,angles=(0,degrees(a+b),0))
    setpose("Boot "+k,(x,TRACK if k=="Far" else -TRACK,z),(0,pitch,0))


def idle(phase):
    phi=tau*phase
    # Keep both soles fixed during the recurring inspection pose.
    bob=.59*sin(phi)+.19*sin(2*phi-.64)
    sway=.46*sin(phi+.75)
    hip=HIP+bob*.81
    setpose("Hips",(sway,0,hip))
    setpose("Chest",(0,0,4),angles=(0,1.87*sin(phi+.65),-.84*cos(phi)))
    setpose("Head",(3.8,0,35.8+bob*.29),(1.41*sin(phi),-6-1.67*sin(phi+.87),-13+2.41*cos(phi)))
    if "Boot Near" in JOINTS:
        setpose("Shoulder Near",angles=(-17,-12+3*sin(phi-.3),-2))
        setpose("Shoulder Far",angles=(17,16+2*cos(phi),2))
        setpose("Loose end",angles=(-5,-16+3.4*cos(phi-.65),0))
        setpose("Tail",angles=(0,1.42*sin(phi-.27),-4+2.76*sin(phi+.59)))
        stand("Near",sway,hip,4.25)
        stand("Far",sway,hip,-4.25)


# Millimetres travelled over one full stride. Ground contact lasts eight of 24 intervals.
STRIDE = 54.
DUTY = 1/3
CENTER = 3.12


def cycle(phase):
    p = phase % 1
    t = max(0., (p-DUTY)/(1.-DUTY))
    u = t*t*t*(10+t*(-15+6*t))
    # Add the full stride through the swing. The foot has continuous velocity at both ends.
    x = STRIDE*(DUTY*.5 - p + u)-CENTER
    bend = sin(pi*t)**2
    return x, 7.9*bend*(1+.22*cos(pi*t)), 33*bend*sin(tau*t+.22)


def run(phase):
    phi=tau*phase
    w=phi*2+pi/3
    # Keep a little air between toe off and the opposite heel strike.
    z = 24.57+1.18*cos(w)
    setpose("Hips",(-CENTER,0,z))
    setpose("Chest",(3.75,0,4),angles=(0,8.22+2.07*cos(w-.68),-4.6*cos(phi+.51)))
    setpose("Head",(3.8,0,35.8-.81*cos(w-.52)),(2.0*sin(phi),-10.+2.26*cos(w-1.1),-13.+4.82*cos(phi+.68)))
    if "Boot Near" in JOINTS:
        for sign,k in [(1,"Near"),(-1,"Far")]:
            phase_arm = phi+.44
            fore = cos(phase_arm)*sign
            setpose("Shoulder "+k,angles=(-17*sign,3.22+43.11*fore,-sign*2))
            setpose("Elbow "+k,angles=(0,-42+11.25*fore+sign*4.62*sin(phase_arm),0))
            setpose("Wrist "+k,angles=(0,-7.-9*fore,0))
            stand(k,-CENTER,z,*cycle(phase+(0 if sign==1 else .5)))
        setpose("Loose end",angles=(-5-4*sin(w),2.71+8.4*cos(w-2.),-1.7*sin(phi)))
        setpose("Tail",angles=(0,9.+6.1*cos(w-1.61),2.8*sin(phi+.45)))
        setpose("Pack",(-16.69,.12,6.77-.27*cos(w)),(0,8+3.07*cos(w-1.38),0))


def pose(action,phase):
    if action=="run":
        run(phase)
    elif action=="rest":
        idle(phase)
    else:
        raise ValueError("Unknown action "+action)
    # Set all joints explicitly. The same pose can follow any other pose.
    if "Boot Near" in JOINTS:
        for s,k in [(-1,"Near"),(1,"Far")]:
            beat = 2*tau*phase if action=="run" else tau*phase
            setpose("Ear "+k,angles=(-s*(76+2.32*sin(beat-.9)),-8.,-s*47.+1.7*cos(beat-.66)))
            if action=="rest":
                setpose("Elbow "+k,angles=(0,-24,0))
                setpose("Wrist "+k,angles=(0,-8,0))
        if action=="rest":
            setpose("Pack",(-16.69,.12,6.77),(0,8,0))
