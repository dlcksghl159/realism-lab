"""Create the README's short, silent comparison from the six original stills."""

from export import ROOT, ffmpeg

SRC = ROOT / ".local" / "renders"
OUT = ROOT / "docs" / "media" / "preview.webp"
FRAME = [(740, 547, 440), (640, 567, 380), (640, 218, 380)]
PAIRS = (("desk-flat", "grove-raw", "street-dry"), ("desk-mapped", "grove-thin", "street-ripples"))


def render():
    # Both end frames contain the restored materials. Play once.
    graph = []
    options = []
    for g, names in enumerate(PAIRS):
        parts = ""
        for i, (name, (width, x, dest)) in enumerate(zip(names, FRAME)):
            options += ["-i", SRC / (name + ".png")]
            j = g * 3 + i
            graph.append(
                f"[{j}:v]crop={width}:1080:{x}:0,scale={dest}:642:flags=lanczos,crop={dest}:630,setsar=1[x{j}]"
            )
            parts += f"[x{j}]"
        graph.append(
            parts
            + f"hstack=inputs=3,format=gbrp,loop=loop=39:size=1:start=0,setpts=N/(20*TB),fps=20[s{g}]"
        )
    # Reveal the three controls left-to-right, hold, then reverse the same wipe.
    split = "W*(0.5+0.503*cos(PI*P))"
    expr = f"if(lt(abs(X-{split}),1.5),246,if(lt(X,{split}),B,A))"
    graph.extend(
        [
            f"[s1][s0]xfade=transition=custom:duration=1.8:offset=0:expr='{expr}',trim=end_frame=38,split=2[a][b]",
            "[a]tpad=start_duration=1.55:start_mode=clone:stop_duration=1.1:stop_mode=clone[c]",
            "[b]reverse,setpts=PTS-STARTPTS[d]",
            "[c][d]concat=n=2:v=1:a=0,fps=20,format=yuv420p[v]",
        ]
    )
    ffmpeg(
        *options,
        "-filter_complex_threads",
        "4",
        "-filter_complex",
        ";".join(graph),
        "-map",
        "[v]",
        "-c:v",
        "libwebp_anim",
        "-compression_level",
        "5",
        "-quality",
        "85",
        "-loop",
        "1",
        OUT,
    )
    print(OUT.name, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    render()
