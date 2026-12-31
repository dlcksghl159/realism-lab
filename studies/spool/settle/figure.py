"""Draw a timing diagram from heights and RGB counts. No captured pixels."""

ART = """<defs>
<linearGradient id="maple">
<stop stop-color="#96512b"/><stop offset=".18" stop-color="#e1a35e"/>
<stop offset=".46" stop-color="#f4c582"/><stop offset=".78" stop-color="#ce8643"/>
<stop offset="1" stop-color="#7c3820"/>
</linearGradient>
<linearGradient id="silk">
<stop stop-color="#103e3d"/><stop offset=".2" stop-color="#217666"/>
<stop offset=".42" stop-color="#339a84"/><stop offset=".8" stop-color="#145550"/>
<stop offset="1" stop-color="#0b3235"/>
</linearGradient>
<radialGradient id="shadow">
<stop stop-color="#6f3823" stop-opacity=".58"/>
<stop offset="1" stop-color="#482922" stop-opacity="0"/>
</radialGradient>
<g id="spool" stroke-linejoin="round" stroke-linecap="round">
<path d="M-30 -8Q0 -13 30 -8V-2Q0 2 -30 -2Z" fill="url(#maple)" stroke="#854325" stroke-width="1.3"/>
<path d="M-29 -8Q0 -5 28 -8M-20 -4L-12 -3" stroke="#fce19a" fill="none"/>
<path d="M-26 -56H26V-10Q0 -5 -26 -10Z" fill="url(#silk)" stroke="#0f403d" stroke-width="1.5"/>
<path d="M-25 -47L25 -35M-24 -41L25 -32M-25 -33L23 -25M-25 -29L24 -24M-26 -27L25 -31M-23 -20L24 -21M-22 -13L20 -14" fill="none" stroke="#7bb58d" opacity=".5"/>
<path d="M-26 -52L26 -46M-25 -50L23 -37M-25 -34L24 -39M-26 -24L25 -28M-25 -14L24 -23" fill="none" stroke="#0b4b48" stroke-width="1.4"/>
<path d="M-25 -38L-7 -35M-20 -21L-6 -24M-18 -31L-9 -31" stroke="#d5c787" opacity=".75"/>
<path d="M-29 -62H29L30 -55Q4 -50 -30 -55Z" fill="url(#maple)" stroke="#884528" stroke-width="1.4"/>
<ellipse cy="-62" rx="30" ry="4.6" fill="#edb974" stroke="#9b592d" stroke-width="1.3"/>
<ellipse cy="-62" rx="19" ry="2.8" fill="#ffdf9b"/>
<ellipse cy="-62" rx="6.6" ry="1.66" fill="#744327"/>
<path d="M12 -62L23 -61L24 -43L20 -46L16 -43L17 -59L12 -60Z" fill="#aa382a" stroke="#741f1d"/>
<path d="M13 -61L22 -60L22 -54" fill="none" stroke="#f69b64" stroke-width="1.5"/>
</g>
</defs>"""


def draw(trace, pixels, controls):
    ink, muted, green = '#183a38', '#526661', '#166b60'
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
             'width="1032" height="492" viewBox="0 0 1032 492" role="img" aria-labelledby="title desc">',
             '<title id="title">Six steps with the grip held still</title>',
             '<desc id="desc">In the overhead view at cutoff 12, every step of the approach '
             'changes zero exposed pixels. Comparing both ends directly gives 685. '
             'At cutoff 4 and in an oblique view individual steps also register.</desc>',
             ART, '<rect width="1032" height="492" fill="#faf5eb"/>',
             '<g font-family="Arial, sans-serif" fill="#183a38">']
    add = parts.append

    def label(x, y, text, size=20, color=ink, align='start', weight=400):
        add(f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" '
            f'text-anchor="{align}" font-weight="{weight}">{text}</text>')

    label(28, 41, 'Six steps with the grip held still', 31, weight=700)
    label(1004, 39, 'Reserve  ·  100 ms', 21, green, 'end', 700)
    add('<path d="M28 59H1004" stroke="#ccbea6"/>')
    label(28, 94, 'Lift (mm)', 19, muted)
    label(28, 205, 'Desk', 17, muted)
    add('<path d="M93 218H1004" stroke="#9e7950" stroke-width="2"/>')
    add('<path d="M93 222H1004" stroke="#e1cba9" stroke-width="4"/>')
    start, step = 177, 108
    for i in range(7):
        h = trace[12+i][1]
        x = start+step*i
        caption = f'{h:.1f}'.removesuffix('.0')
        label(x, 95, caption, 22, green, 'middle', 700)
        add(f'<ellipse cx="{x+1.8*h:.2f}" cy="215" rx="{34+1.2*h:.2f}" ry="6" '
            f'fill="url(#shadow)" opacity="{1-h/20:.2f}"/>')
        add(f'<use xlink:href="#spool" transform="translate({x} {217-2.5*h:.2f})"/>')
        add(f'<path d="M{x} 224v7" stroke="#9e7950" stroke-width="1.4"/>')
    label(910, 145, 'Still held', 18, green, weight=700)
    label(910, 169, 'at 3 mm', 18, green)
    add('<path d="M876 209.5h8m-4 0V217m-4 0h8m0 -3L913 181" stroke="#166b60" fill="none"/>')

    add('<rect x="855" y="241" width="150" height="196" rx="9" fill="#173d3c"/>')
    label(27, 264, 'View', 17, muted, weight=700)
    label(143, 264, 'Cutoff', 16, muted, 'middle', 700)
    label(501, 264, 'Pixels changed in each step', 20, ink, 'middle', 700)
    label(930, 266, 'First to last', 18, '#ffdf9e', 'middle', 700)
    add('<path d="M28 276H831M28 330H831M28 384H831M28 438H831" stroke="#ddcfb9"/>')
    add('<path d="M870 276H990M870 330H990M870 384H990" stroke="#55736b"/>')
    for i in range(7):
        add(f'<path d="M{start+step*i} 282v151" stroke="#e3d7c6"/>')
    for j, (view,cutoff) in enumerate([('overhead',12),('oblique',12),('overhead',4)]):
        col = f'center{cutoff}'
        y = 308 + 54*j
        label(27, y+2, view.title(), 19, ink, weight=700)
        label(143, y+2, cutoff, 19, muted, 'middle')
        for i in range(6):
            x = start + step*i + step//2
            count = pixels[view, 'Reserve', 'pause', 'step', i+13][col]
            label(x, y, f'{count:,}', 22, green if count else muted, 'middle', 700)
            if count:
                w = count/1200*82
                add(f'<rect x="{x-w/2:.2f}" y="{y+8}" width="{w:.2f}" height="5" rx="2" fill="#3b9480"/>')
        total = controls[view, 'lit3-12'][col]
        label(930, y+3, f'{total:,}', 26, '#ffdf9e' if j == 0 else '#fff9ec', 'middle', 700)
    label(28, 472, 'Outside a 48 px cover. Each cutoff applies to the largest change in any RGB channel.', 18, muted)
    add('</g></svg>')
    return '\n'.join(parts)+'\n'
