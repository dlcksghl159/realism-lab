"""Thimble, a tailor's apprentice. Rigid pieces move around hidden joints."""
from math import cos, sin, pi, tau, sqrt, exp
from random import Random

from felt import (V, P, JOINTS, shader, pivot, setpose, mix, ramp, tilt,
                  mesh, lathe, ellipsoid, ring, yarn, box, bezier, sample, grid)

rng = Random(164)


def materials():
    # Tint receives colors from the continuous nose, cheek and ear surfaces.
    shader("Felt", "aa9887 ebd7c0 ffffff", .81, size=.23, scale=1.07, tint=True, tooth=.082, fuzz=.21)
    shader("Light down", "c7a373 f2d79d fff4ce", .8, size=.21, scale=.92, fuzz=.2, tooth=.055)
    shader("Bran", "93572d b77d45 e7ac62", .8, size=.21, scale=.87, fuzz=.19, tooth=.062)
    shader("Poppy", "7c3c32 a95043 d57b6c", .75, size=.16, scale=.78, tooth=.029, fuzz=.14)
    shader("Bead", "1a0f0c", .12, coat=.68)
    shader("Coffee", "311c15", .15, coat=.73)
    shader("Cherry", "662d23 83432f 9d6045", .37, scale=.53, size=.11, tooth=.009, coat=.13)
    shader("Cord", "392117", .69)
    shader("Fine", "ac896b", .65)
    shader("Lip", "602c1d", .75)
    shader("Morning", "fff2d6", .19, shine=.81)
    shader("Flax", "c99b68 e8d0a5 fff8dc", .71, size=.13)
    shader("Fir", "062632 0d525a 5b9484", .74, size=.26, scale=1.8, fuzz=.21, tooth=.095)
    shader("Lagoon", "14404b 25737b 73ae98", .73, size=.24, scale=1.4, fuzz=.17, tooth=.081)
    shader("Glass green", "062124 0c373b 20625c", .75, size=.16, scale=1.12, tooth=.058)
    shader("Chilli", "9b2111 cd3922 f17b38", .75, size=.27, scale=1.2, fuzz=.25, tooth=.087)
    shader("Tartan", "761c11 ad301b ce5521", .76, size=.21, scale=.87, fuzz=.22, tooth=.089)
    shader("Rind", "844223 a06435 d09452", .53, size=.23, scale=2.1)
    shader("Hide", "492519 723d25 b06a3f", .48, size=.23, scale=2.6, tooth=.039, coat=.063)
    shader("Wax", "2c1913 482317 7a3c23", .46, size=.19, scale=1.9, coat=.12, tooth=.028)
    shader("Sole", "211716 31211d 533328", .72, size=.22)
    shader("Earthenware", "392725 63433a 85594a", .77, size=.21, fuzz=.18, scale=1.4, tooth=.066)
    shader("Patina", "453321 956233 f1c361", .4, .82, size=.14, scale=2.9, tooth=.018)
    shader("Gold", "7d4320 d19130 f5d284", .28, .87, size=.12, scale=.97, tooth=.012)
    shader("Copper", "7d2e16 b4632e e8af76", .39, .76, size=.14, scale=.97, tooth=.024)
    shader("Silver", "bcb2a4", .21, .84)
    shader("Spin", "56101b 99192a d73633", .67, size=.15, scale=.7, fuzz=.25)
    shader("Bobbin", "7f461e b47841 d69c57", .46, size=.21, scale=3.1, grain=(.42,.42,3.3))


def ear(head, k, s):
    # Roll the cut edge of the wool into an irregular cup.
    center = (-8.57, 13.02*s, 13.36 + 1.35*s)
    p = pivot(head,"Ear "+k,center,(-s*76.,-8.,-s*47.))
    profile = [
        (-3.45,.01),(-3.36,2.2),(-3.16,4.4),(-2.77,6.2),(-2.24,8.1),
        (-1.16,10.1),(-.43,11.1),(.65,11.91),(1.5,12.13),(2.45,11.93),
        (3.33,11.34),(3.8,10.53),(3.67,9.69),(3.31,9.03),(2.65,8.65),
        (1.76,8.29),(.93,7.53),(.09,6.14),(-.37,4.91),(-.68,3.82),
        (-.84,2.37),(-.93,.82),(-.95,.001)
    ]
    def shape(q,t,i):
        x,y,z=q
        scale=1+.038*cos(t*2+.48)+.015*cos(t*6-.43*s)
        return x*.94*scale, y*1.06*scale, z+.37*cos(t)*ramp(0,6,profile[i][1])
    def shade(q,t,i):
        a=mix("8c4f25","d1975c",ramp(6,10,i))
        b=mix("a24734","e8967b",ramp(18,13,i))
        return mix(a,b,ramp(11,14,i))
    lathe(p, "Shell "+k, "Felt",profile,segments=64,shape=shape,paint=shade,
          wool=(6.5,.92,.028,(-.51,-s*.35,.08)))
    for j in range(3):
        yarn(p, "Fan", "Poppy",
             bezier((1.1,s*6,1.13),(.7,s*4,.1),(j*1.4-1.8,s*3.9,-.29),(j*1.38-1.43,s*1,-1)),
             .32,taper=lambda v:sin(pi*v)*.82+.04)


def skull(p):
    def headpoint(pos,t,i):
        x,y,z=pos
        f=max(0.,x/18.8)
        q=f**3.7
        r=1+.007*cos(t*4+z*.69)+.006*cos(t*7+z*.46)
        return (x+6.8*q)*r, y*r*(1-.26*f*f+.071*exp(-((z+5)/3.6)**2)), z-5.8*q
    def color(q,t,i):
        x,y,z=q
        edge=-4.68 + 2.01*exp(-((x-7.)/7.3)**2) - .72*exp(-((x-16)/3.6)**2)
        r=mix("915125","d4934e",ramp(14.,1.,z+.25*x))
        r=mix(r,"e9ae64",ramp(1.5,-3.,z))
        r=mix(r,"fbe1af",ramp(1.5,-.8,z-edge))
        r=mix(r,"ed8b69",.55*exp(-((x-8.)/2.75)**2-((z+4.)/1.95)**2))
        return r
    ellipsoid(p,"Hazelnut","Felt",(0,0,0),(18.8,16.6,16.8),segments=100,depth=64,
              shape=headpoint,paint=color,wool=(11.1,1.09,.025,(-1.,0,-.51)))
    for s,k in [(-1,"Near"),(1,"Far")]:
        ear(p,k,s)
        eye=pivot(p,"Eye "+k,(12.04,s*12.29,.52),(0,0,-s*29))
        ellipsoid(eye,"Rim","Cord",(0,.087*s,.0),(3.26,1.82,3.39))
        ellipsoid(eye,"Amber","Coffee",(0,.48*s,.01),(3.06,1.95,3.21))
        ellipsoid(eye,"Glass","Bead",(.25,.87*s,.25),(2.72,1.78,2.79))
        # A stitch below the bead, two tufts above.
        yarn(eye,"Lid","Light down",bezier((-3.1,.23*s,-1.2),(-1.56,.53*s,-3.73),
             (1.33,.35*s,-4.16),(2.91,.27*s,-1.53)),.39,taper=lambda f:sin(f*pi)**.6+.07)
        yarn(p,"Brow","Cord",bezier((7.12,s*13.21,5.4),(8.11,s*13.26,6.77),
             (10.34,s*11.62,6.94),(11.71,s*10.8,5.63)),.44,taper=lambda f:sin(f*pi)**.6+.03)
        # The mouth follows the pale wedge of the muzzle.
        ellipsoid(p,"Muzzle "+k,"Light down",(20.47,s*3.35,-6.09),(5.39,4.43,3.9),
                  angles=(0,6,0),wool=(9.,.72,.021,(.86,s*.5,-.32)))
        for j in range(3):
            x=20.8+1.3*(j%2)
            z=-5.69-(j//2)*.97
            ellipsoid(p,"Whisker root","Rind",(x,s*(7.78-.23*(j%2)),z),(.22,.18,.25),segments=12)
        for i in range(5):
            x=19.4+1.5*(i%3)
            z=-5.8-(i-2)*.61
            a=-11+i*4.4
            rng1=rng.uniform(-2.,2.)
            tip=(x+a+rng1,s*(26+rng.uniform(-3,4)),z-1+a*.32)
            yarn(p,"Whiskers","Fine" if i%2 else "Flax",
                 bezier((x,s*6,z),(x-a*.18,s*14,z+1.7),(x+a*.74,s*21,z+3.6+rng1),tip,13),
                 .083 if i%2==0 else .067,taper=lambda f:.96-.85*f,sides=5)
        yarn(p,"Smile","Lip",bezier((25.33,0,-8.13),(24.47,s*3.6,-11.24),
             (18.67,s*9.33,-10.64),(15.27,s*10.76,-7.57)),.27,taper=lambda v:.57+.43*sin(pi*v))
    ellipsoid(p,"Velvet nose","Cherry",(25.04,0,-4.86),(2.78,3.18,2.19),exponent=.86,
              shape=lambda q,t,i:(q[0], q[1]*(1+.135*q[2]),q[2]),angles=(0,-8,0))
    yarn(p,"Seam","Lip",[(26.11,0,-6.21),(25.93,0,-7.17),(25.34,0,-8.19)],.195)


def make(parts):
    rng.seed(164)
    materials()
    anchor = pivot(None,"Motion")
    pelvis = pivot(anchor,"Hips",(0,0,26))
    body = pivot(pelvis,"Chest",(0,0,4))
    head = pivot(body,"Head",(3.8,0,35.8),(0,-6,-13))
    skull(head)
    if parts=="full":
        from wardrobe import coat, muffler, thimble
        from kit import kit, limbs, tail
        from boots import shoes
        coat(body)
        muffler(body)
        thimble(head)
        kit(body)
        limbs(body)
        tail(pelvis)
        shoes(anchor,pelvis)


def set_pose(action,phase):
    from boots import pose
    pose(action,phase)
