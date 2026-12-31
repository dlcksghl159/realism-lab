"""Draw an original contact sheet from the aggregate counts."""

from html import escape



def picture(t, m, ge):
    cream = "#fff5da"
    faint = "#aec8c3"
    gold = "#ffca76"
    mint = "#71debf"
    ink = "#072526"
    rows = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 944 538" width="944" height="538" role="img" aria-labelledby="title note">',
        '<title id="title">How long could the hand stay on the spool?</title>',
        '<desc id="note">Fractions of all lifts by release definition. At 200 milliseconds the two definitions fall on different sides of half. Brief one-finger holds can fall between successive pictures.</desc>',
        '<rect width="944" height="538" fill="#092c2d" rx="12"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]
    out = rows.append

    def label(x,y,text,sz,fill=cream,weight=500,anchor="start",spacing=0):
        out(f'<text x="{x}" y="{y}" font-size="{sz}" letter-spacing="{spacing}" text-anchor="{anchor}" fill="{fill}" font-weight="{weight}">{escape(text)}</text>')

    def line(x,y,x1,y1,color,width=1,dash="none"):
        out(f'<path d="M{x} {y} L{x1} {y1}" fill="none" stroke="{color}" stroke-width="{width}" stroke-dasharray="{dash}"/>')

    label(34,36,"MOTION STUDY     /     3,528 LIFTS",13,mint,700,spacing=2)
    label(34,78,"When does the grip end?",34,cream,700)
    label(34,109,"Start the clock when the object returns to its support.",18,faint)
    line(34,135,910,135,"#315753")
    label(34,171,"Time since contact",15,faint,600)
    label(315,171,"Half of the lifts",14,faint,600,"middle")
    label(510,171,"All",14,faint,600,"end")
    for col,key in enumerate(("early","late")):
        x = 35+col*217
        color = (mint,gold)[col]
        out(f'<rect x="{x}" y="478" width="18" height="10" rx="3" fill="{color}"/>')
        label(x+27,489,("Both still holding","At least one left")[col],17,color,600)
    x0,w = 120,390
    for i,ms in enumerate((50,100,150,200)):
        y = 205+69*i
        label(34,y+15,str(ms),23,cream,700)
        label(79,y+15,"ms",15,faint,500)
        for b,k in enumerate(("early","late")):
            n = int(t["all",ms,k]["count"])
            v = w*n/3528
            h = y + 20*b
            color = (mint,gold)[b]
            out(f'<rect x="{x0}" y="{h-10}" width="{w}" height="13" rx="3" fill="#204847"/>')
            out(f'<rect x="{x0}" y="{h-10}" width="{v:.2f}" height="13" rx="3" fill="{color}"/>')
            label(572,h+2,f"{100*n/3528:.1f}%",16,color,700,"end")
    line(315,181,315,445,cream,1.6,"3 4")
    line(598,154,598,505,"#315753")
    out('<g transform="translate(635 147)">')
    # Three stages of an imaginary hand putting down a spool.
    for i in range(3):
        x = 43+90*i
        out(f'<g transform="translate({x} 45)">')
        line(-36,27,36,27,faint,2)
        out('<path d="M-13 -10V22H13V-10Z" fill="#d66946"/>')
        for q in range(-8,22,4):
            line(-13,q,13,q-2,"#f2a35f",1.5)
        for h in (-11,23):
            out(f'<rect x="-16" y="{h-3}" width="32" height="6" rx="3" fill="{cream}"/>')
        out(f'<path d="M-6 -14h12v-4h-12Z" fill="{faint}"/>')
        for j,sign in enumerate((-1,1)):
            away = j < i
            c = faint if away else (mint if i==0 else gold)
            delta = 8 if away else 0
            out(f'<g transform="scale({sign} 1) translate({delta} {-18 if away else 0}) rotate({13 if away else 0})">')
            out(f'<path d="M35 -29C27 -25 20 -17 17 -6L14 7Q13 16 20 16Q26 16 28 7L30 0Q32 -6 37 -9Z" fill="{c}"/>')
            out(f'<path d="M25 -6l5 2M24 0q-3 9 -7 10" stroke="{ink}" opacity=".5" fill="none" stroke-width="1.5"/></g>')
        out('</g>')
        label(x,99,("Both","One","Free")[i],15,(mint,gold,faint)[i],700,"middle")
    out('</g>')
    label(633,291,"Just one finger",22,cream,700)
    label(633,318,"Lifts with a draw in this pose",16,faint)
    for i,hz in enumerate((30,60,120)):
        y = 359+i*40
        v = [ge(m[hz,p,"alone"],1) for p in range(8)]
        label(633,y,f"{hz} Hz",18,cream,600)
        label(910,y,f"{min(v):,} – {max(v):,}",20,gold,700,"end")
        line(633,y+11,910,y+11,"#315753")
    label(633,482,"Range across eight starting",15,faint)
    label(633,502,"times within a frame.",15,faint)
    out("</g></svg>")
    return "\n".join(rows)+"\n"
