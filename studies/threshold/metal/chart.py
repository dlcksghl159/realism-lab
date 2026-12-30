"""Draw two measured poses on one scale. All lettering stays in the SVG."""
from math import degrees, tan


def chart(rows, tips):
    out = ['''<svg xmlns="http://www.w3.org/2000/svg" width="1248" height="710" viewBox="0 0 1248 710" role="img" aria-labelledby="title desc">
<title id="title">A cap crossing the left strip, viewed from above</title>
<desc id="desc">At first the cap overlaps the entry rim while the center is clear. Just 0.606 milliseconds later it overlaps at the center with both rims clear. The hatched region is shared by cap and brass.</desc>
<defs>
<pattern id="hatch" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(35)">
<rect width="8" height="8" fill="#bd3c28"/><path d="M1 0V8" stroke="#ffd1a6" stroke-width="2"/>
</pattern>
<clipPath id="window"><rect x="107" y="213" width="344" height="378"/></clipPath>
<clipPath id="metal"><rect x="107" y="260" width="128" height="284"/></clipPath>
</defs>
<rect width="1248" height="710" fill="#faf5e8"/>
<g font-family="Arial, sans-serif" fill="#133c33">''']
    add = out.append
    pale, faint = '#fff7da', '#b0cfbf'
    gold, teal, dark = '#f2bb53', '#47af95', '#102f2e'

    def text(x, y, s, size=20, ink='#133c33', anchor='start', weight=600):
        add(f'<text x="{x}" y="{y}" fill="{ink}" font-size="{size}" '
            f'font-weight="{weight}" text-anchor="{anchor}">{s}</text>')

    def number(v):
        return f'{v:+.3f}'.replace('-', '&#8722;')

    text(44, 42, 'GLASSHOUSE    /    TURN AT &#8722;37/60 s', 18)
    text(44, 98, 'Inside the two-millimeter strip', 46)
    text(1204, 52, 'LEFT JAMB    /    PLAN VIEW', 17, anchor='end')
    text(1204, 91, 'Signed gaps in mm', 24, anchor='end')
    for i, (row, (x, z, theta)) in enumerate(zip(rows, tips)):
        add(f'<g transform="translate({44 + i*596} 0)">')
        text(0, 157, ('At the tightest entry cut', 'At the tightest center cut')[i], 26)
        text(0, 189, number(float(row['at_s'])*1000) + ' ms', 20)
        text(564, 189, f'Yaw {degrees(theta):.3f}&#176;', 20, anchor='end')
        add(f'<rect y="213" width="564" height="378" rx="8" fill="{dark}"/>')
        add('<g clip-path="url(#window)">')
        add(f'<rect x="107" y="260" width="128" height="284" fill="{gold}"/>')
        tx, tz = 235 + 142*x, 402 + 142*z
        rear, front = tx + (tz - 210)*tan(theta), tx + (594 - tz)/tan(theta)
        shape = f'M{rear:.2f} 210L{tx:.2f} {tz:.2f}L{front:.2f} 594H900V210Z'
        add(f'<path d="{shape}" fill="{teal}"/>')
        add(f'<path d="{shape}" clip-path="url(#metal)" fill="url(#hatch)"/>')
        add(f'<path d="{shape}" stroke="{pale}" stroke-width="2.4" fill="none"/>')
        add('<path d="M235 213V591" stroke="#fff3cb" stroke-dasharray="5 5"/>')
        add('</g>')
        for k, (name, depth, field) in enumerate([
            ('REAR', 'Z &#8722;1', 'rear_mm'), ('CENTER', 'Z 0', 'center_mm'), ('FRONT', 'Z +1', 'front_mm')
        ]):
            y = 260 + k*142
            gap = float(row[field])
            end = 235 + 142*gap
            text(53, y-2, name, 16, pale, 'middle')
            text(53, y+20, depth, 16, faint, 'middle', 400)
            text(507, y+7, number(gap), 23, pale if gap > 0 else '#ffa27d', 'middle', 700)
            add(f'<path d="M107 {y}H451" stroke="#fff9dc" stroke-opacity=".68" stroke-dasharray="4 5"/>')
            add(f'<path d="M235 {y-9}v18M235 {y}H{end:.2f}M{end:.2f} {y-9}v18" stroke="#092520" stroke-width="6"/>')
            add(f'<path d="M235 {y-9}v18M235 {y}H{end:.2f}M{end:.2f} {y-9}v18" stroke="{pale}" stroke-width="2"/>')
        add('</g>')
    for x, label, ink in [(44, 'Brass', gold), (187, 'Cart cap', teal), (352, 'Overlap', 'url(#hatch)')]:
        add(f'<rect x="{x}" y="636" width="30" height="23" fill="{ink}"/>')
        text(x+42, 655, label, 20)
    add('<path d="M641 635v24M641 647h142M783 635v24M1010 666v-39l-9 11m9-11 9 11" stroke="#133c33" fill="none" stroke-width="3"/>')
    text(800, 655, '1 mm', 20)
    text(1035, 655, 'Travel into hall', 20)
    add('</g></svg>')
    return '\n'.join(out)
