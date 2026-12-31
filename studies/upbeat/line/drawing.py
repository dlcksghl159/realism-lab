"""Two aligned crossings with opposite errors on one flight."""


def picture(distance):
    s = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="940" height="530" viewBox="0 0 940 530" role="img" aria-labelledby="title note">',
        '<title id="title">The same jump can promise too much on the way up and too little on the way down</title>',
        '<desc id="note">The cubic edit drawn at its shifted height passes 116 pixels at tick 15 and fails 121 pixels at tick 41. The original rule gives opposite answers.</desc>',
        '<rect width="940" height="530" rx="12" fill="#f2f4eb"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]
    add = s.append
    game = "#116786"
    body = "#b53e1d"
    ink = "#172f41"
    hint = "#49606b"

    def label(x,y,text,size=16,color=ink,weight=500,anchor="start",spacing=0):
        add(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-weight="{weight}" letter-spacing="{spacing}">{text}</text>')

    def line(x,y,x2,y2,c,w=1,dash="none"):
        add(f'<path d="M{x} {y}L{x2} {y2}" stroke="{c}" stroke-width="{w}" stroke-dasharray="{dash}"/>')

    def dot(x,y,c):
        if c==body:
            add(f'<circle cx="{x}" cy="{y}" r="6" stroke="{c}" stroke-width="3" fill="#fffefa"/>')
        else:
            add(f'<path d="M{x} {y-8}l8 8 -8 8 -8 -8Z" fill="{c}"/>')

    label(36,37,"ROOFTOPS      /      ONE SECOND      /      QUICKER RISE",13,game,700,spacing=1.6)
    label(36,79,"Same landing. Opposite calls.",33,ink,700)
    for i,(x,c,text) in enumerate(((600,game,"Game"),(722,body,"Drawn height"))):
        dot(x,66,c)
        label(x+17,72,text,18,c,700)
    x0,base,scale=75,314,1.28
    y = lambda h: round(base-float(h)*scale,2)
    x = lambda k: x0+13.25*k
    for height in (0,50,100,146):
        line(x(0),y(height),x(60),y(height),"#becdcb",1)
        label(57,y(height)+5,str(height),14,hint,500,"end")
    for k in (0,15,25,30,41,60):
        label(x(k),338,str(k),15,ink,600,"middle")
    label(919,338,"tick",14,hint,500,"end")
    for k in (15,41):
        line(x(k),108,x(k),base,ink,1,"3 4")
    for apex,c in ((30,game),(25,body)):
        p=" ".join(f"{x(k)},{y(distance(k,60,apex,'cubic'))}" for k in range(61))
        add(f'<polyline points="{p}" fill="none" stroke="{c}" stroke-width="3.3" stroke-linejoin="round"/>')
        for k in (15,41):
            dot(x(k),y(distance(k,60,apex,"cubic")),c)
    for i,(t,h) in enumerate(((15,116),(41,121))):
        ox=31+448*i
        a=float(distance(t,60,30,"cubic"))
        b=float(distance(t,60,25,"cubic"))
        assert (a>=h)!=(b>=h)
        add(f'<rect x="{ox}" y="362" width="430" height="142" fill="#fffefa" rx="6"/>')
        label(ox+22,394,f"TICK {t}    /    {h} PX LINE",14,hint,700,spacing=1.3)
        for j,(c,title,v) in enumerate(((game,"Game",a),(body,"Drawing",b))):
            sy=433+j*39
            dot(ox+30,sy-6,c)
            label(ox+49,sy,title,18,c,700)
            label(ox+255,sy,f"{v:.2f} px",19,ink,600,"end")
            label(ox+405,sy,"CLEARS" if v>=h else "MISSES",16,c,700,"end",1)
    add("</g></svg>")
    return "\n".join(s)+"\n"
