"""Caption a complete 48 fps Selene orbital take (Python, imageio-ffmpeg)."""
import shutil, json, sys, subprocess
from pathlib import Path
import imageio_ffmpeg

folder=Path(sys.argv[1]).resolve()
(folder/'fonts').mkdir(exist_ok=True)
shutil.copyfile(Path(__file__).resolve().parent/'fonts/SpaceGrotesk-Bold.ttf',folder/'fonts/SpaceGrotesk-Bold.ttf')
samples=dict(json.loads(l) for l in (folder/'bodies.jsonl').read_text(encoding='utf8').splitlines())
assert sorted(samples)==list(range(984)) and len(samples[983])==9, 'Need a full take with eight planets and the sun'
titles=r"""[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,Space Grotesk,49,&H00F3FBFF,&H00FFFFFF,&H40160D08,&H90160D08,-1,0,0,0,100,100,0,0,1,2,2,5,50,50,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.14,0:00:03.07,Main,,0,0,0,,{\fad(140,180)\move(360,881,360,855,0,330)}{\fs39}I'm building a multiplayer\Nworld simulator.
Dialogue: 0,0:00:02.98,0:00:06.12,Main,,0,0,0,,{\fad(140,230)\move(360,251,360,232,0,250)}I got carried away\N{\c&HCDFF9F&\fs66}with the zoom.
Dialogue: 0,0:00:06.32,0:00:08.78,Main,,0,0,0,,{\fad(230,210)\pos(360,242)\fs44}Still see the crosswalk?
Dialogue: 0,0:00:9.66,0:00:11.59,Main,,0,0,0,,{\fad(340,300)\pos(360,945)\fs49}Far enough?
Dialogue: 0,0:00:16.65,0:00:20.50,Main,,0,0,0,,{\fad(450,0)\pos(360,192)\fsp11\fs64\c&HDAF9AE&}SELENE
Dialogue: 0,0:00:17.16,0:00:20.50,Main,,0,0,0,,{\fad(320,0)\pos(360,302)\fs42}Where should we\Nfly next?
"""
# Anchor names to the average end positions, outside the orbit markers.
for ident,x,y,r,label,color in samples[983]:
    if ident=='sun':continue
    label={'p1':'Pyron','p2':'Vespera','earth':'Selene','mars':'Ochria','p5':'Baryon','p6':'Orbea','p7':'Kryos','p8':'Borea'}[ident]
    dx,dy,align={'p8':(-22,0,6),'p6':(0,-30,5),'p7':(0,-30,5),
                 'p5':(-21,0,6),'p1':(22,0,4),'p2':(-22,0,6),
                 'earth':(-8,32,6),'mars':(8,32,4)}[ident]
    x0,y0=next((a,b) for k,a,b,*_ in samples[888] if k==ident)
    titles+=f'Dialogue: 0,0:00:18.48,0:00:20.50,Main,,0,0,0,,{{\\fad(230,0)\\an{align}\\move({x0+dx},{y0+dy},{x+dx},{y+dy})\\fs26\\bord1.6}}{label}\n'
(folder/'titles.ass').write_text(titles,encoding='utf-8')
def ff(*args):
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y',*args],cwd=folder,check=True)
enc=['-pix_fmt','yuv420p','-c:v','libx264','-threads','4','-preset','veryfast','-crf','18','-movflags','+faststart']
frames=['-framerate','48','-i','%03d.jpg']
ff(*frames,'-an','-vf','ass=titles.ass:fontsdir=fonts',*enc,'../Selene-Reel-09-EN.mp4')
if '--mix-only' not in sys.argv:
    ff(*frames,*enc,'../Selene-Clean-09.mp4')
ff('-i','../Selene-Reel-09-EN.mp4','-vf',"select='eq(n,21)+eq(n,112)+eq(n,67)+eq(n,242)+eq(n,156)+eq(n,338)+eq(n,427)+eq(n,960)',scale=216:384,tile=4x2",'-frames:v','1','../reel9-proof.png')
