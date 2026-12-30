"""Sewn coat, knitted muffler, and tools for the journey. All dimensions in mm."""
from math import sin, cos, pi, tau, sqrt, exp
from random import Random
from felt import V, mesh, pivot, lathe, ellipsoid, ring, tilt, ramp, yarn, bezier, sample, grid, box


def broad_hem(parent, name, mat, path, width, thickness=.29, segments=38, **kw):
    pts=[]
    for i in range(segments+1):
        t=i/segments
        a,n=path(t)
        tangent=(V(path(min(1,t+.004))[0])-V(path(max(0,t-.004))[0])).normalized()
        w=tangent.cross(V(n)).normalized()
        v=tangent.cross(w)
        for j in range(16):
            q=tau*j/16
            size=width(t) if callable(width) else width
            pts.append(tuple(V(a)+tilt(cos(q),.49)*size*w*.5+tilt(sin(q),.49)*thickness*v))
    f=grid(16,segments+1)
    f += [tuple(reversed(range(16))),tuple(range(segments*16,(segments+1)*16))]
    return mesh(parent,name,mat,pts,f,**kw)


def stitch(parent, path, name, mat, count, start=0., end=1., radius=.107, duty=.62):
    for j in range(count):
        a=start+(end-start)*j/count
        b=a+(end-start)*duty/count
        yarn(parent,name,mat,sample(lambda t:path(a+(b-a)*t),3),radius,sides=5,
             taper=lambda v:.55+.58*sin(pi*v))


def thimble(head):
    cap=pivot(head,"Crown",(3.59,1,13.88),(7,-18,12))
    # Rotational symmetry broken by a staggered field of small concave dimples.
    R=9.58
    def radius(z):
        return R - .179*z
    profile = [(-.14,7.5),(-.14,R),(.9,R-.11),(2.9,radius(2.9))]
    for j in range(53):
        z=3.0+j*1.44/8
        profile.append((z,radius(z)))
    profile.extend([(12.6,7.21),(12.93,7.03),(13.28,6.77),(13.47,6.23),
                    (13.54,5.8),(13.69,3.1),(13.74,.004)])
    def wall(pos,t,i):
        x,y,z=pos
        if z<3 or z>12.4:
            return pos
        v=(z-3.64)/1.44
        j=round(v)
        u=28*t/tau + j*.5
        dent=((u-round(u))*1.37)**2+(v-j)**2
        return (x-cos(t)*.33*ramp(.189,.0,dent),y-sin(t)*.33*ramp(.189,.0,dent),z)
    lathe(cap,"Dimpled crown","Patina",profile,segments=224,shape=wall)
    ring(cap,"Polished rolled edge","Gold",(0,0,.41),R,.74)
    ring(cap,"Top line","Gold",(0,0,12.7),7.11,.2)
    ring(cap,"Turned line","Gold",(0,0,2.81),radius(2.81),.18)
    ring(cap,"Oxide","Wax",(0,0,2.45),radius(2.45),.085)
    for t in [-1,-.55,-.1,.35,.8]:
        L=5*sqrt(max(.1,1-t*t))
        yarn(cap,"Crown lines","Gold",bezier((-L,5*t,13.58),(-L*.3,5*t,13.94),
             (L*.3,5*t,13.94),(L,5*t,13.58)),.138,sides=6)


def button(parent,at,normal=0,scale=1):
    obj=ellipsoid(parent,"Rim","Gold",at,(1.47*scale,1.47*scale,.59*scale),segments=24,
                  angles=(0,90,normal))
    ellipsoid(obj,"Eye of brass","Patina",(0,0,.42*scale),(1.17*scale,1.17*scale,.33*scale),segments=24)
    for s in (1,-1):
        ellipsoid(obj,"Pierce","Sole",(.43*s*scale,0,.71*scale),(.21*scale,.24*scale,.09*scale),
                  segments=10)
    yarn(obj,"Button thread","Flax",bezier((-.47*scale,0,.68*scale),(-.22*scale,.12*scale,.96*scale),
         (.24*scale,0,.98*scale),(.45*scale,0,.7*scale),6),.14*scale,sides=6)


def coat(body):
    def folds(p,t,i):
        x,y,z=p
        wave= .14*cos(5*t+.2*z)+.12*sin(10*t-.16*z)+.29*cos(3*t-.04*z)
        q=.044*ramp(10,-9,z)*wave
        return (x*(1+q),y*(1+q),z+.35*cos(3*t-.035*z))
    profile=[(-7.91,.03),(-7.94,12.3,12.1),(-7.89,14.32,13.48),(-7.64,14.84,14.14),
             (-7.2,15.06,14.49),(-6.7,15.11,14.5),(-6.24,15.04,14.46),(-4,14.38,14.17),
             (-2,13.96,13.62),(.5,13.35,13.02),(4,12.79,12.6),(7.5,12.32,12.14),
             (10,11.96,11.86),(14,11.54,11.76),(16,11.02,11.35),(18,10.24,10.6),
             (20,9.4,9.8),(22,7.36,7.16),(22.1,.1)]
    lathe(body,"Bell coat","Fir",profile,shape=folds,segments=72,
          wool=(4.7,.72,.022,(0,.11,-.78)))
    def cuff(t,z=-6.68):
        return folds((15.23*cos(t),14.63*sin(t),z),t,0)
    yarn(body,"Bound hem","Lagoon",[cuff(tau*j/84) for j in range(84)],.49,loop=True)
    stitch(body,lambda t:cuff(t*tau,-5.99),"Running stitch","Flax",47,duty=.55,radius=.136)
    def front(t):
        z=-7.03+25.38*t
        return (14.99-3.9*t**.72-.63*max(0.,(z-13.)*.26)**1.8,-.75+.51*sin(t*4.1),z)
    broad_hem(body,"Placket","Lagoon",lambda t:(front(t),(1,0,0)),3.45,.53,30)
    for t in [.22,.46,.7,.916]:
        q=V(front(t))
        button(body,q+V((.87,.06,0)))
    for k,s in [("Port",-1),("Starboard",1)]:
        pocket=pivot(body,"Pocket "+k,(9.18,s*10.19,-.87),(0,12,s*50))
        ellipsoid(pocket,"Felt patch","Lagoon",(0,0,0),(1.02,3.66,3.),exponent=.56,segments=22)
        box(pocket,"Welt","Glass green",(.54,0,2.5),(1.32,7.57,1.07),bevel=.43)
        stitch(pocket,lambda t:(1.03,2.74*cos(t*pi),1.24-sin(t*pi)*3.36),
               "Seam","Flax",7,radius=.105)
    # Diagonal strap on the buttons. This is broad enough to survive the side view.
    points=bezier((-12.2,-9.82,3.06),(-5,-15.77,1.67),(9.31,-14.29,6.38),(12.61,-2.9,10.36),24)
    points+=bezier(points[-1],(12.51,4,13.58),(9.53,7.43,16.45),(1.19,8.37,20.01),20)[1:]
    def strap(t):
        f=t*(len(points)-1)
        i=min(int(f),len(points)-2)
        a=points[i].lerp(points[i+1],f-i)
        return a,(a.x,a.y,.7)
    broad_hem(body,"Oiled strap","Hide",strap,2.62,.49,45)
    for side in [-1,1]:
        def edge(t):
            p,n=strap(t)
            tangent=(strap(min(1.,t+.01))[0]-strap(max(0.,t-.01))[0]).normalized()
            return p+tangent.cross(V(n)).normalized()*.93*side+V(n).normalized()*.48
        stitch(body,edge,"Waxed thread","Rind",28,radius=.093)


def muffler(body):
    # Two turns and a soft knot. The lower tail is hinged at the knot.
    for i in [0,1]:
        def tie(p,t,j):
            x,y,z=p
            return (x*(1+.013*cos(t*8)),y,z+(.79+.36*i)*sin(t+.9+1.5*i)+.27*sin(t*4))
        r=14.81-i*.91
        profile=[(2.97*sin(tau*j/24),r+2.4*cos(tau*j/24),r*.97+2.4*cos(tau*j/24))
                 for j in range(24)]
        h=18.22+i*3.86
        lathe(body,"Twist","Chilli" if i else "Tartan",profile,segments=76,shape=tie,at=(0,0,h),
              angles=(1,6-i*4,0),close=True,wool=(4.1,.84,.026,(0,1,.3)))
        for j in range(-1,2):
            def seam(t):
                a=t*tau
                b=.24*j
                p=tie(((r+2.45*cos(b))*cos(a),(r*.97+2.45*cos(b))*sin(a),2.97*sin(b)),a,0)
                return p
            yarn(body,"Purl","Tartan" if i else "Chilli",[seam(j/110) for j in range(110)],.169,
                 sides=5,loop=True,at=(0,0,h),angles=(1,6-i*4,0))
    ellipsoid(body,"Knot","Chilli",(-8,-12.53,20.3),(5.87,5.53,5.13),wool=(6.,.93,.024))
    tail=pivot(body,"Loose end",(-9.13,-12.43,19.97))
    def band(t):
        return ((-24*t,-4.1*sin(t*pi*.79),-3.46*t-1.86*sin(2.4*pi*t)),(0,-1,.12))
    broad_hem(tail,"Ribbon","Chilli",band,lambda t:6.9+t,.92,58,wool=(3.6,.72,.021))
    for start in [.74,.79,.905]:
        def stripe(t):
            a,n=band(start)
            slope=(V(band(start+.002)[0])-V(band(start-.002)[0])).normalized()
            w=(3.45+start/2)*1.02
            return V(a)+slope.cross(V(n)).normalized()*((2*t-1)*w)+V((0,-.91+.36*(2*t-1)**4,0))
        yarn(tail,"Edge","Flax",sample(stripe,16),.219)
    a,n=band(1)
    w=(V(a)-V(band(.994)[0])).normalized().cross(V(n)).normalized()
    rng=Random(460)
    for j in range(13):
        start=V(a)+w*(j-6)*.562
        u=rng.uniform(-.85,1.1)
        yarn(tail,"Tassel","Tartan" if j%2 else "Chilli",bezier(start+V((.49,0,0)),
             start+V((-1.54,.3,0)),start+V((-2.58,-.19+u,-.36)),start+V((-3.08+u,.36*u,-1.39+u)),7),
             .32,sides=6,taper=lambda f:1-.84*f*f)
