"""Score and caption a complete 24 fps Selene orbital take (Python, numpy, imageio-ffmpeg)."""
import json, sys, wave, subprocess
from pathlib import Path
import numpy as np
import imageio_ffmpeg

folder=Path(sys.argv[1]).resolve()
samples=dict(json.loads(l) for l in (folder/'bodies.jsonl').read_text(encoding='utf8').splitlines())
assert sorted(samples)==list(range(540)) and len(samples[539])==9, 'Need a full take with eight planets and the sun'
rate=48000
duration=22.5
t=np.arange(round(duration*rate))/rate
rng=np.random.default_rng(478)
audio=np.zeros((len(t),2))
def sound(signal,pan=0):
    audio[:,0]+=signal*np.sqrt((1-pan)/2)
    audio[:,1]+=signal*np.sqrt((1+pan)/2)
def noise(freq):
    keys=np.arange(0,duration,1/freq)
    return np.interp(t,keys,rng.normal(0,1,len(keys)))
def env(at,attack,decay):
    x=np.maximum(t-at,0)
    return (1-np.exp(-x/attack))*np.exp(-x/decay)
tau=2*np.pi
# Leave the street in front. No peak normalization after balancing the layers.
city=np.clip((7-t)/3,0,1)
sound((.008*noise(310)+.002*noise(3200))*city,-.4)
sound(.004*noise(620)*city,.55)
for at,f in [(.31,2360),(.49,2620),(3.78,2210),(4.03,2500),(5.1,1970)]:
    sound(.011*env(at,.023,.073)*np.sin(tau*(f*(t-at)+1500*(t-at)**2)),.54)
# A soft sole rolls from heel to toe. Independently filtered contact and scuff.
for i,at in enumerate([.23,.87,1.56,2.21,2.91,3.64,4.35]):
    low=noise(210+i*7)
    grit=noise(1850)
    sole=.033*env(at,.012,.043)*low+.012*env(at+.07,.036,.059)*grit
    sound(sole*max(.05,1-at/4.8),.06*(-1)**i)
for at,pan in [(2.3,.68),(4.15,-.6)]:
    x=t-at
    passby=np.exp(-(x/.69)**2)
    sound((noise(510)*.014+noise(3300)*.004+.009*np.sin(tau*(97*x-8*x*x)))*passby,pan*np.tanh(x*2))
sound(.009*noise(190)*np.exp(-((t-8.5)/1.65)**2))
# Quiet felt keys and sustained fifths, leaving headroom for narration.
for at,notes in [(0,[50,57,64]),(4.8,[47,54,62]),(9.35,[43,50,59]),(13.8,[45,52,61]),(18.2,[38,57,64])]:
    for j,n in enumerate(notes):
        f=440*2**((n-69)/12)
        sound(.019*env(at+.22*j,.68,4.5)*np.sin(tau*f*t+.26*np.sin(t*1.5)),.42*(j-1))
for at,n in [(1,69),(3.43,73),(5.4,66),(7.8,69),(10.1,71),(11.26,78),(13.71,76),(15.2,69),(17,73),(18.6,74),(19.7,81)]:
    f=440*2**((n-69)/12)
    sound(.017*env(at,.025,1.45)*(np.sin(tau*f*t)+.17*np.sin(tau*2.001*f*t)),.3*np.sin(at))
audio*=np.minimum(np.clip(t/.16,0,1),np.clip((duration-t)/1.15,0,1))[:,None]
with wave.open(str(folder/'street.wav'),'wb') as out:
    out.setparams((2,2,rate,0,'NONE',''))
    out.writeframes(((audio*2.8).clip(-1,1)*32767).astype('<i2').tobytes())
titles=r"""[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,Segoe UI,49,&H00F3FBFF,&H00FFFFFF,&H40160D08,&H90160D08,-1,0,0,0,100,100,0,0,1,2,2,5,50,50,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.14,0:00:03.07,Main,,0,0,0,,{\fad(140,180)\move(350,881,350,855,0,330)}Я делаю симулятор мира
Dialogue: 0,0:00:02.98,0:00:06.12,Main,,0,0,0,,{\fad(140,230)\move(350,251,350,232,0,250)}и немного увлёкся\N{\c&HCDFF9F&\fs66}зумом.
Dialogue: 0,0:00:06.32,0:00:08.78,Main,,0,0,0,,{\fad(230,210)\pos(350,242)\fs44}Видите наш перекрёсток?
Dialogue: 0,0:00:10.96,0:00:13.72,Main,,0,0,0,,{\fad(340,300)\pos(350,945)\fs49}Дальше некуда?
Dialogue: 0,0:00:18.65,0:00:22.50,Main,,0,0,0,,{\fad(450,190)\pos(360,192)\fsp11\fs64\c&HDAF9AE&}SELENE
Dialogue: 0,0:00:19.16,0:00:22.50,Main,,0,0,0,,{\fad(320,190)\pos(350,302)\fs42}Куда летим\Nв следующей серии?
"""
# Anchor names to the average end positions, outside the orbit markers.
for ident,x,y,r,label,color in samples[539]:
    if ident=='sun':continue
    left=ident in ['p8','earth','mars','p5']
    anchors=([(a,b) for i in range(492,540) for k,a,b,*_ in samples[i] if k==ident])
    x,y=np.mean(anchors,axis=0).round().astype(int)
    if ident=='p8':
        x,y=x,y-r-22
        align=5
    else:
        align=6 if left else 4
        x+=(-1 if left else 1)*(r+14)
    titles+=f'Dialogue: 0,0:00:20.48,0:00:22.50,Main,,0,0,0,,{{\\fad(230,150)\\an{align}\\pos({x},{y})\\fs26\\bord1.6}}{label}\n'
(folder/'titles.ass').write_text(titles,encoding='utf-8')
def ff(*args):
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y',*args],cwd=folder,check=True)
enc=['-pix_fmt','yuv420p','-c:v','libx264','-threads','4','-preset','fast','-crf','16','-movflags','+faststart']
frames=['-framerate','24','-i','%03d.jpg']
ff(*frames,'-i','street.wav','-vf','ass=titles.ass',*enc,'-c:a','aac','-b:a','192k','../Selene-Reel-02.mp4')
if '--mix-only' not in sys.argv:
    ff(*frames,*enc,'../Selene-Clean-02.mp4')
ff('-i','../Selene-Reel-02.mp4','-vf',"select='eq(n,21)+eq(n,98)+eq(n,174)+eq(n,256)+eq(n,297)+eq(n,386)+eq(n,475)+eq(n,519)',scale=216:384,tile=4x2",'-frames:v','1','../reel2-proof.png')
