# Original audio and captions for a 12 second Selene street take.
import numpy as np, wave, subprocess, imageio_ffmpeg, sys
from pathlib import Path
folder=Path(sys.argv[1]).resolve()
rate=48000
t=np.arange(12*rate)/rate
rng=np.random.default_rng(11)
audio=np.zeros((len(t),2))
def add(signal,pan=0):
    audio[:,0]+=signal*np.sqrt((1-pan)/2)
    audio[:,1]+=signal*np.sqrt((1+pan)/2)
def env(at,attack,decay):
    x=np.maximum(0,t-at)
    return (1-np.exp(-x/attack))*np.exp(-x/decay)
tau=np.pi*2
for at,note in [(0,62),(.46,69),(1.55,73),(2.05,76),(3.6,69),(4,66),(4.5,74),(5.2,78),(6.65,73),(7.25,69),(8,71),(9.2,74),(9.5,81)]:
    hz=440*2**((note-69)/12)
    add(.105*env(at,.009,1.33)*(np.sin(tau*hz*t)+.23*np.sin(2.003*tau*hz*t)+.085*np.sin(3*tau*hz*t)),.43*np.sin(at))
for at,chord in [(0,[38,57,61]),(3.6,[35,54,62]),(6.4,[31,54,59]),(9.0,[38,57,64])]:
    for i,n in enumerate(chord):
        add(.134*env(at,.65,3.25)*np.sin(tau*440*2**((n-69)/12)*t+.17*np.sin(tau*.25*t)),(i-1)*.44)
for at in [.19,.81,1.42,2.02,2.63,3.23]:
    add(.113*env(at,.003,.037)*(np.sin(578*t)+rng.standard_normal(len(t))*.31))
wind=np.interp(t,np.arange(0,12,.002),rng.normal(0,1,6000))
add(np.exp(-((t-3.23)/.5)**2)*(.09*wind+.052*np.sin(700*t-42*(t-3.23)**2)),np.tanh((t-3.25)*2)*-.7)
add(.045*wind*np.exp(-((t-7.27)/1.6)**2))
for at in [.51,.67,1.95]:
    add(.019*env(at,.015,.068)*np.sin(tau*(2400*(t-at)+2000*(t-at)**2)),.54)
audio*=np.clip((12-t)/.85,0,1)[:,None]
with wave.open(str(folder/'street.wav'),'wb') as f:
    f.setparams((2,2,rate,0,'NONE',''))
    f.writeframes((audio*28500/max(abs(audio).max(),.5)).astype('<i2').tobytes())
(folder/'titles.ass').write_text(r"""[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,Segoe UI,49,&H00F3FBFF,&H00FFFFFF,&H40160D08,&H90160D08,-1,0,0,0,100,100,0,0,1,2,2,5,50,50,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.05,0:00:03.42,Main,,0,0,0,,{\fad(140,250)\pos(350,883)}Как далеко я могу\Nотвести камеру\Nв своей игре?
Dialogue: 0,0:00:04.04,0:00:06.28,Main,,0,0,0,,{\fad(190,230)\pos(350,232)}До края города?
Dialogue: 0,0:00:06.76,0:00:08.79,Main,,0,0,0,,{\fad(180,240)\pos(350,232)}До границы страны?
Dialogue: 0,0:00:09.43,0:00:12.00,Main,,0,0,0,,{\fad(430,150)\pos(360,265)\fsp10\fs63\c&HDAF9AE&}SELENE
Dialogue: 0,0:00:10.02,0:00:12.00,Main,,0,0,0,,{\fad(270,160)\pos(350,996)\fs40}А куда приблизить дальше?
""",encoding='utf-8')
def ff(*args):
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y',*args],cwd=folder,check=True)
enc=['-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-movflags','+faststart']
frames=['-framerate','24','-i','%03d.jpg']
ff(*frames,*enc,'../Selene-Clean.mp4')
ff(*frames,'-i','street.wav','-vf','ass=titles.ass',*enc,'-c:a','aac','-b:a','192k','../Selene-Reel-01.mp4')
ff('-i','../Selene-Reel-01.mp4','-vf',"select='eq(n,32)+eq(n,118)+eq(n,186)+eq(n,268)',scale=180:320,tile=4x1",'-frames:v','1','../preview.png')
