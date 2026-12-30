"""Encode a complete SELENE lunar take. No overlays, audio or generated frames."""
import argparse
import math
import json
from pathlib import Path
import shutil
import subprocess


def check(condition, message):
    if not condition:
        raise ValueError(message)


def verify(folder):
    data = json.loads((folder / 'lunar.json').read_text(encoding='utf-8'))
    frames = data['frames']
    check(not data['preview'], 'Use a full take without --preview')
    check((data['width'], data['height'], data['fps']) == (720, 1280, 48), 'Wrong capture size or FPS')
    story = [shot for shot, count in data['story'] for _ in range(count)]
    check(len(story) == len(frames) > 0, 'Missing shots or incomplete take')
    check(len(list(folder.glob('*.jpg'))) == len(frames), 'Number of JPEG files differs from the take')
    last_time = last_height = 0
    stages = set()
    released = False
    lunar = False
    touchdown = None
    last = None
    repeats = 0
    entered = settled = False
    peak = 0
    gas = None
    pulses = set()
    tilt = []
    for i, frame in enumerate(frames):
        check((frame['number'], frame['id']) == (i, story[i]), f'Shot mismatch at {i}')
        pic = folder / f'{i:05d}.jpg'
        image = pic.read_bytes()
        check(len(image) > 2200 and image.startswith(b'\xff\xd8') and image.endswith(b'\xff\xd9'), f'Bad JPEG at {i}')
        repeats = repeats + 1 if image == last else 0
        check(repeats <= 4, f'Stalled view at {i}')
        last = image
        state = frame['state']
        if story[i] == 'assembly':
            continue
        time, phase, body, stage, height, speed, burn, angle, open_, debris, legs, impact, radial, clock, gimbal, local_up, cutoff, separation = state[:18]
        if story[i] in ('tower', 'climb'):
            check(radial > 0 and height >= last_height, f'Ascent reversed at frame {i}')
            if i and story[i-1] in ('tower', 'climb'):
                delta = clock - frames[i-1]['state'][13]
                check(abs(delta * data['fps'] - 1) < 1e-6, f'Launch is not 1x at frame {i}')
            last_height = height
        if story[i] in ('capture', 'bells', 'lander'):
            if story[i-1] in ('capture', 'bells', 'lander'):
                delta = clock - frames[i-1]['state'][13]
                check(abs(delta * data['fps'] - 1) < 1e-6, f'Missing lunar time at {i}')
            check(body == 'moon' and phase == 'out', f'Wrong body at {i}')
            if burn:
                check(math.cos(angle-local_up) > -.001, f'Engine aimed at ground on approach at {i}')
            if story[i] == 'capture':
                entered |= stage == 2 and burn > .99
            if story[i] == 'bells':
                peak = max(peak, abs(gimbal))
                tilt.append(gimbal)
            if separation:
                if len(state) >= 22:
                    if gas is None:
                        gas = state[18]
                    pulses.add(state[19])
                    last_gas = state[18]
                    last_rate = state[20]
                check(separation - cutoff >= .69 and not burn and stage == 3, 'Unsafe staging')
                settled |= clock - separation > 6.7 and abs(math.sin(angle-local_up)) < .01
        check(time >= last_time and phase != 'lost', f'Invalid flight at frame {i}')
        last_time = time
        stages.add(stage)
        released |= open_ and debris >= 2 and body == 'earth'
        lunar |= body == 'moon' and phase == 'out'
        if body == 'moon' and phase == 'landed' and legs:
            touchdown = impact
    if gas is not None:
        check(min(tilt) < -.1 and max(tilt) > .038, 'Missing signed TVC directions')
        check({-1, 1} <= pulses and 0 < last_gas < gas, 'Missing RCS braking or paired impulse')
        check(abs(last_rate) < .024, 'Residual spin after staging')
    check(entered and settled and peak > .09, 'Missing capture burn, steering or separation')
    check(stages == {0, 1, 2, 3} and released and lunar, 'Missing separation or encounter')
    check(touchdown is not None and 0 <= touchdown < 3, 'Soft landing not confirmed')
    check(frames[-1]['state'][1:3] == ['drill', 'moon'], 'No lunar surface shot')
    print(f"{len(frames)} frames, {len(frames)/data['fps']:.3f} s, touchdown {touchdown:.2f} m/s")
    return story, data['fps']


def ascent(folder):
    frames = json.loads((folder / 'launch.json').read_text(encoding='utf-8'))
    check(len(frames) == len(list(folder.glob('*.jpg'))) > 48, 'Missing city launch frames')
    check(frames[0]['alt'] < 2 and frames[-1]['alt'] >= 300000, 'Incomplete city launch')
    last = None
    for i, row in enumerate(frames):
        check(abs(row['real'] * 48 - (i + 1)) < 1e-5, f'Timing gap at frame {i}')
        check(row['alt'] < 210 or row['visible'], f'Invisible globe at {i}')
        if 1750 < row['alt'] < 5900 or 75000 < row['alt'] < 300000:
            check(row['vr'] > 0, f'Vertical speed at {i}')
        img = (folder / f'{i:05d}.jpg').read_bytes()
        check(len(img) > 2200 and img != last, f'Blank or repeated frame {i}')
        last = img
    return frames, 48


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('mp4', type=Path)
    parser.add_argument('--cut', choices=('reel', 'approach', 'control', 'launch', 'ascent', 'full'), default='reel')
    args = parser.parse_args()
    if args.mp4.exists() or args.mp4.suffix.lower() != '.mp4':
        parser.error('Give a new .mp4 filename')
    story, fps = ascent(args.folder) if args.cut == 'ascent' else verify(args.folder)
    first, total = 0, len(story)
    filters = []
    if args.cut in ('launch', 'approach', 'control'):
        begin, end = {'launch': ('tower', 'turn'), 'approach': ('capture', 'gear'), 'control': ('bells', 'gear')}[args.cut]
        first = story.index(begin)
        total = story.index(end) - first
    elif args.cut == 'reel':
        # Cut from a wide shot to the engine camera after ignition. The
        # continuous version is available via --cut approach. Never ramp.
        begin = story.index('capture') + 132
        end = story.index('bells')
        check(end > begin, 'Capture shot too short')
        filters += [f"select='not(between(n,{begin},{end-1}))'", f'settb=expr=1/{fps}', 'setpts=N']
        total -= end - begin
    filters += ['scale=out_color_matrix=bt709:out_range=tv', 'format=yuv420p']
    print(f'{args.cut} -> {total} frames / {total/fps:.3f} s')
    ff = shutil.which('ffmpeg')
    if not ff:
        import imageio_ffmpeg
        ff = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run([
        ff, '-n', '-nostdin', '-v', 'error', '-xerror',
        '-framerate', str(fps), '-start_number', str(first), '-i', str(args.folder / '%05d.jpg'),
        '-frames:v', str(total), '-r', str(fps), '-an',
        '-vf', ','.join(filters),
        '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-threads', '5',
        '-color_primaries', 'bt709', '-colorspace', 'bt709', '-color_trc', 'bt709',
        '-movflags', '+faststart', str(args.mp4)
    ], check=True)


if __name__ == '__main__':
    main()
