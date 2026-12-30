"""The pack and hand tools."""
from math import cos,sin,pi,tau,exp
from random import Random
from felt import V,box,ellipsoid,yarn,ring,pivot,sample,bezier,lathe
from wardrobe import stitch,button


def kit(body):
    rng=Random(132)
    pack=pivot(body,"Pack",(-16.69,.12,6.77),(0,8,0))
    box(pack,"Satchel","Hide",(0,0,0),(10.91,22.,16.03),bevel=2.68)
    box(pack,"Flap","Rind",(-3.64,0,4.3),(5.46,21.93,9.16),bevel=1.94)
    box(pack,"Strap","Wax",(-6.16,0,-.31),(1.1,3.26,12.13),bevel=.45)
    box(pack,"Buckle","Gold",(-6.65,0,-2.12),(1.13,4.18,3.49),bevel=.46)
    box(pack,"Buckle tongue","Hide",(-7.11,0,-2.15),(.58,2.72,2.21),bevel=.26)
    for s in [-1,1]:
        box(pack,"Gusset","Rind",(0,10.54*s,.43),(9.15,1.19,11.1),bevel=.55)
        box(pack,"Gusset seam","Wax",(0,11.12*s,.43),(7.58,1.12,9.5),bevel=.51)
        button(pack,(0,11.74*s,1.94),90*s,.86)
        for i in [-1,1]:
            stitch(pack,lambda t:(i*2.91,s*11.76,-3.81+8.42*t),"Waxed flax","Flax",6,radius=.102)
        stitch(pack,lambda t:(-6.45,1.89*s+7*t*s,1.09),"Waxed flax","Flax",6,radius=.129)
    bob=pivot(pack,"Spindle",(-3.16,0,12.45),(90,0,0))
    lathe(bob,"Axle","Bobbin",[(-9,2.83),(-9,3.15),(9,3.15),(9,2.83)],close=True)
    for s in [1,-1]:
        profile=[(-.87,1.15),(-.87,5.51),(-.72,5.8),(-.51,5.94),(.51,5.94),(.72,5.79),
                 (.87,5.62),(.87,1.14),(.63,.91),(-.61,.91)]
        lathe(bob,"End grain","Bobbin",profile,close=True,at=(0,0,s*9.43))
        ring(bob,"Wood line","Rind",(0,0,s*10.27),4.89,.102)
        ring(bob,"Inlay","Flax",(0,0,s*10.31),3.01,.128)
    lathe(bob,"Yarn","Spin",[(-8.69,4.3),(-8.55,4.54),(8.55,4.54),(8.69,4.3)])
    for j in range(55):
        r=rng.uniform(4.56,4.69)
        z=(j-27)*.31
        pitch=rng.uniform(-.3,.3)*min(1,1-abs(z)/8.7)
        yarn(bob,"Silk","Spin" if j%9 else "Tartan",[(r*cos(tau*i/32),r*sin(tau*i/32),
             z+pitch*cos(tau*i/32)) for i in range(32)],.215,sides=6,loop=True)
    for j in range(7):
        t=rng.uniform(-3,3)
        z=rng.uniform(-1.7,1.7)
        yarn(bob,"Thread ends","Spin",[(4.91*cos(tau*i/34),4.91*sin(tau*i/34),
             z+3.71*cos(t+tau*i/34)) for i in range(34)],.177,sides=5,loop=True)
    needle=pivot(pack,"Needle",(-3.6,5.25,20.82),(0,-28,0))
    yarn(needle,"Steel","Silver",[(0,0,-13),(0,0,0)],.295)
    yarn(needle,"Eye","Silver",[(.73*cos(tau*i/24),0,1.67+1.92*sin(tau*i/24))
         for i in range(24)],.25,loop=True)
    yarn(needle,"Loose thread","Spin",bezier((-.31,3.3,-9.8),(-3.6,-.2,6.13),
         (1.83,-3.6,9.49),(1.69,-5.11,-7.01)),.14)


def limbs(body):
    for s,k in [(-1,"Near"),(1,"Far")]:
        sleeve=pivot(body,"Shoulder "+k,(.08,12.85*s,14.97),(s*8,12*s,0))
        ellipsoid(sleeve,"Cap sleeve","Fir",(0,0,-5.16),(5.72,4.86,8.46),segments=34,
                  wool=(3.57,.96,.024))
        arm=pivot(sleeve,"Elbow "+k,(0,0,-10.19),(0,-24,0))
        lathe(arm,"Sleeve","Fir",[(-8.29,1),(-8.14,4.14),(-7.36,4.71),(-4.74,4.81),
            (-2.1,4.63),(0,4.57),(1.44,4.16),(2.73,3.35),(3.74,1.97),(4.,.12)],
            segments=36,wool=(4.62,.97,.02))
        lathe(arm,"Cuff","Lagoon",[(-9,.12),(-8.91,4.21),(-8.44,5.01),(-8.06,5.14),
             (-5.78,5.21),(-5.21,4.71),(-5.16,3.38)],segments=36,wool=(3.12,.83,.02))
        stitch(arm,lambda t:(5.19*cos(t*tau),5.19*sin(t*tau),-6.41),"Slip stitch","Flax",18,radius=.126)
        paw=pivot(arm,"Wrist "+k,(0,0,-8.95),(0,-8,0))
        ellipsoid(paw,"Paw","Bran",(.32,0,-1.72),(3.51,3.26,3.82),segments=30,wool=(6,.73,.02))
        for j in range(3):
            ellipsoid(paw,"Finger","Bran",((j-1)*1.59+.22,-.84*s,-4.14+.42*abs(1-j)),
                      (1.24,1.53,2.08),segments=16,angles=(3*s,-11,0),wool=(3.6,.57,.017))
        ellipsoid(paw,"Thumb","Light down",(2.71,-.77*s,-1.9),(1.49,1.83,2.5),
                  angles=(0,-21,0),segments=18,wool=(4.8,.62,.017))


def tail(pelvis):
    # Two-color wrapped wire. Only the base rotates on the toy.
    base=pivot(pelvis,"Tail",(-8.21,.59,.27))
    p=bezier((0,0,0),(-12,4,3),(-16,4,-16.3),(-27,5,-16.9),26)
    p+=bezier(p[-1],(-47,9,-17.9),(-48.9,12,14.3),(-36.9,14.1,9.5),30)[1:]
    p+=bezier(p[-1],(-29.,16,6.9),(-38.33,15,1.27),(-38.76,17,4.13),19)[1:]
    def form(t):
        return 1.-.65*t
    yarn(base,"Tail wire","Poppy",p,1.29,taper=form,sides=14,wool=(3.36,.61,.023))
    ribs=[]
    for i in range(540):
        u=i/539.
        q=(len(p)-1)*u
        j=min(int(q),len(p)-2)
        center=p[j].lerp(p[j+1],q-j)
        tangent=(p[j+1]-p[j]).normalized()
        n=tangent.cross(V((0,1,0))).normalized()
        theta=u*73*tau
        ribs.append(center+form(u)*1.26*(n*cos(theta)+tangent.cross(n)*sin(theta)))
    yarn(base,"Twisted cord","Rind",ribs,.186,sides=5,taper=form)
