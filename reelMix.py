"""Mix street ambience and caption a complete 24 fps Selene orbital take (Python, numpy, imageio-ffmpeg)."""
import json, sys, wave, subprocess
from pathlib import Path
import numpy as np
import imageio_ffmpeg

folder=Path(sys.argv[1]).resolve()
samples=dict(json.loads(l) for l in (folder/'bodies.jsonl').read_text(encoding='utf8').splitlines())
assert sorted(samples)==list(range(492)) and len(samples[491])==9, 'Need a full take with eight planets and the sun'
rate=48000
duration=20.5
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
for i,at in enumerate(np.arange(.21,4.1,.078/.174)):
    low=noise(210+i*7)
    grit=noise(1850)
    sole=.033*env(at,.012,.043)*low+.012*env(at+.07,.036,.059)*grit
    sound(sole*max(.05,1-at/4.8),.06*(-1)**i)
for at,pan in [(2.3,.68),(4.15,-.6)]:
    x=t-at
    passby=np.exp(-(x/.69)**2)
    sound((noise(510)*.014+noise(3300)*.004+.009*np.sin(tau*(97*x-8*x*x)))*passby,pan*np.tanh(x*2))
sound(.009*noise(190)*np.exp(-((t-8.5)/1.65)**2))
sound(.022*noise(4600)*np.exp(-((t-2.8)/.70)**4))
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
Dialogue: 0,0:00:00.14,0:00:03.07,Main,,0,0,0,,{\fad(140,180)\move(350,881,350,855,0,330)}{\fs39}I'm building a multiplayer\Nworld simulator.
Dialogue: 0,0:00:02.98,0:00:06.12,Main,,0,0,0,,{\fad(140,230)\move(350,251,350,232,0,250)}I got carried away\N{\c&HCDFF9F&\fs66}with the zoom.
Dialogue: 0,0:00:06.32,0:00:08.78,Main,,0,0,0,,{\fad(230,210)\pos(350,242)\fs44}Still see the crosswalk?
Dialogue: 0,0:00:9.66,0:00:11.59,Main,,0,0,0,,{\fad(340,300)\pos(350,945)\fs49}Far enough?
Dialogue: 0,0:00:16.65,0:00:20.50,Main,,0,0,0,,{\fad(450,0)\pos(360,192)\fsp11\fs64\c&HDAF9AE&}SELENE
Dialogue: 0,0:00:17.16,0:00:20.50,Main,,0,0,0,,{\fad(320,0)\pos(350,302)\fs42}Where should we\Nfly next?
"""
# Anchor names to the average end positions, outside the orbit markers.
for ident,x,y,r,label,color in samples[491]:
    if ident=='sun':continue
    label={'p1':'Pyron','p2':'Vespera','earth':'Selene','mars':'Ochria','p5':'Baryon','p6':'Orbea','p7':'Kryos','p8':'Borea'}[ident]
    dx,dy,align={'p8':(-33,0,6),'p6':(0,-40,5),'p7':(0,-40,5),
                 'p5':(-30,0,6),'p1':(22,0,4),'p2':(-22,0,6),
                 'earth':(-8,44,6),'mars':(8,44,4)}[ident]
    x0,y0=next((a,b) for k,a,b,*_ in samples[444] if k==ident)
    titles+=f'Dialogue: 0,0:00:18.48,0:00:20.50,Main,,0,0,0,,{{\\fad(230,0)\\an{align}\\move({x0+dx},{y0+dy},{x+dx},{y+dy})\\fs26\\bord1.6}}{label}\n'
(folder/'titles.ass').write_text(titles,encoding='utf-8')
def ff(*args):
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y',*args],cwd=folder,check=True)
enc=['-pix_fmt','yuv420p','-c:v','libx264','-threads','4','-preset','fast','-crf','16','-movflags','+faststart']
frames=['-framerate','24','-i','%03d.jpg']
ff(*frames,'-i','street.wav','-vf','ass=titles.ass',*enc,'-c:a','aac','-b:a','192k','../Selene-Reel-05-EN.mp4')
if '--mix-only' not in sys.argv:
    ff(*frames,*enc,'../Selene-Clean-05.mp4')
ff('-i','../Selene-Reel-05-EN.mp4','-vf',"select='eq(n,21)+eq(n,112)+eq(n,67)+eq(n,242)+eq(n,156)+eq(n,338)+eq(n,427)+eq(n,471)',scale=216:384,tile=4x2",'-frames:v','1','../reel5-proof.png')
