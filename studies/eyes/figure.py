"""Draw the actual 3 by 3 patches. Keep all geometry in source-pixel order."""


def figure(rows):
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="960" height="646" viewBox="0 0 960 646"',
           ' role="img" aria-labelledby="title desc">',
           '<title id="title">Four ways to print the same stitch</title>',
           '<desc id="desc">Each row has the previous image and two alternative slants. '
           'Bayer loses the mark. Twill reveals its direction through white counts. '
           'Opaque ink on Bayer gives away the slant through changed counts. '
           'The white band equalizes both counts.</desc>',
           '<rect width="960" height="646" fill="#fbf7e9"/>',
           '<g font-family="Arial, sans-serif" fill="#162d30">',
           '<rect width="960" height="117" fill="#132f32"/>',
           '<text x="32" y="38" fill="#e9b998" font-size="17" letter-spacing="3">'
           'THE NIGHT LOOM   /   FRAMES 4 AND 12</text>',
           '<text x="30" y="89" fill="#fff9e8" font-family="Georgia, serif" font-size="42">'
           'Can a count give away the stitch?</text>',
           '<path fill="none" stroke="#e88e5f" stroke-width="3" '
           'd="M960 91 Q829 113 825 70 C820 38 902 39 845 72"/>',
           '<g transform="translate(833 52) rotate(-12)">',
           '<path fill="#fff9e8" d="M-90 0Q-16-48 90 0 Q28 32 -35 19Z"/>',
           '<ellipse rx="54" ry="14" fill="#132f32"/>',
           '<path stroke="#e88e5f" stroke-width="5" d="M-44 0H44"/>',
           '<rect fill="#fff9e8" x="-30" y="-10" width="47" height="20" rx="7"/>',
           '<path stroke="#132f32" stroke-width="3" d="M-18-10l3 20m4-20 3 20m4-20 3 20m4-20 3 20"/>',
           '</g>']
    for x, title in zip([308, 432, 546, 704, 865], ["Before", "Falling", "Rising", "White", "Changed"]):
        svg.append(f'<text x="{x}" y="156" font-size="20" text-anchor="middle">{title}</text>')
    notes = [("Bayer", "Both look alike"), ("Twill", "White count differs"),
             ("Opaque on Bayer", "Change count differs"), ("White band", "Both counts match")]
    for k, ((first, a, b), (name, note)) in enumerate(zip(rows, notes)):
        y = 224 + k * 103
        if k == 3:
            svg.append(f'<rect y="{y-51}" width="960" height="103" fill="#dcebdc"/>')
        svg.append(f'<path d="M30 {y-51}h900" stroke="#bbb9ab"/>')
        svg.append(f'<text x="31" y="{y-4}" font-size="23" font-weight="bold">{name}</text>')
        svg.append(f'<text x="31" y="{y+24}" font-size="19">{note}</text>')
        for x, mask in zip((308, 432, 546), (first, a, b)):
            svg.append(f'<g transform="translate({x-33} {y-33})" shape-rendering="crispEdges">')
            svg.append('<rect width="66" height="66" fill="white" stroke="#132f32" stroke-width="2"/>')
            for i in range(9):
                if not (mask >> i) & 1:
                    svg.append(f'<rect x="{22*(i%3)}" y="{22*(i//3)}" width="22" height="22" fill="black"/>')
            svg.append('</g>')
        for x, base in ((704, 0), (865, first)):
            left, right = (base ^ a).bit_count(), (base ^ b).bit_count()
            color = "#a23313" if left != right else "#162d30"
            svg.append(f'<text x="{x}" y="{y+10}" fill="{color}" font-size="30" '
                       f'font-weight="bold" text-anchor="middle">{left} / {right}</text>')
    svg.append('<text x="31" y="623" font-size="19">Counts read falling / rising. '
               'Changed dots compare each flash with the same screen pixels one frame earlier.</text>')
    svg.append('</g></svg>')
    return "\n".join(svg) + "\n"
