"""Construct the README's single-play comparison from a locked pair of renders."""

import subprocess
from data import ROOT
from PIL import Image
import numpy as np

BASE=ROOT/"docs"/"media"/"light"
PAIR=BASE/"reveal"
DEST=BASE/"cover.webp"
SIZE=(1216,684)
def main():
    # Only the moving white seam differs from the source pair.
    w,h=SIZE
    inputs=[]
    for name in ("morning","clay"):
        inputs.extend(["-i",str(PAIR/f"{name}.webp")])
    pre=f"scale={w}:{h}:flags=lanczos,format=gbrp,loop=loop=49:size=1:start=0,setpts=N/(24*TB),fps=24"
    ruler="W*(.5+.505*cos(PI*P))"
    expr=f"if(lt(abs(X-{ruler}),1.6),246,if(lt(X,{ruler}),B,A))"
    graph=";".join([
        f"[0:v]{pre}[finished]",
        f"[1:v]{pre}[plain]",
        f"[finished][plain]xfade=transition=custom:duration=1.875:offset=0:expr='{expr}',trim=end_frame=47,split=2[a][b]",
        "[a]tpad=start_duration=0.82:start_mode=clone:stop_duration=0.72:stop_mode=clone[c]",
        "[b]reverse,setpts=PTS-STARTPTS[d]",
        "[c][d]concat=n=2:v=1:a=0,fps=24,format=yuv420p[v]",
    ])
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y",*inputs,
        "-filter_complex_threads","3","-filter_complex",graph,"-map","[v]",
        "-c:v","libwebp_anim","-compression_level","5","-quality","86","-loop","1",str(DEST)],check=True)
    with Image.open(DEST) as im:
        assert im.size==SIZE and im.n_frames>75 and im.info["loop"]==1
        def rgb(i):
            im.seek(i)
            return np.asarray(im.convert("RGB"),dtype=float)
        f0=rgb(0)
        mid=rgb(im.n_frames//2)
        last=rgb(im.n_frames-1)
        assert np.abs(f0-last).mean()<4 and np.abs(f0-mid).mean()>20
        print(im.size,im.n_frames,DEST.stat().st_size,np.abs(f0-last).mean(),np.abs(f0-mid).mean())

if __name__=="__main__":main()
