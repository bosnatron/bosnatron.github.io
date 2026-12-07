"""Build the replaceable narration study and exact 221-second audio master.

Offline after model download. Requires kokoro-onnx==0.6.0, soundfile, ffmpeg.
Use --models /path/to/models --cache /path/to/scratch; model files stay out of Git.
"""
from argparse import ArgumentParser
from pathlib import Path
import hashlib
import json
import re
import subprocess
import numpy as np
import soundfile as sf
import onnxruntime as ort
import kokoro_onnx as engine

ROOT = Path(__file__).resolve().parents[1]
RATE = 24000
VOICE = 'bf_emma'

def stamp(t):
    ms = round(t * 1000)
    return f'{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02}.{ms % 1000:03}'

def main():
    args = ArgumentParser()
    args.add_argument('--models', type=Path, required=True)
    args.add_argument('--cache', type=Path, required=True)
    opts = args.parse_args()
    opts.cache.mkdir(parents=True, exist_ok=True)
    config = json.loads((ROOT / 'data/episode.json').read_text())
    session = ort.SessionOptions()
    session.intra_op_num_threads = 3
    session.inter_op_num_threads = 1
    ort.disable_telemetry_events()
    engine.create_session = lambda path: ort.InferenceSession(str(path), sess_options=session, providers=['CPUExecutionProvider'])
    voice = engine.Kokoro(str(opts.models / 'kokoro-v1.0.int8.onnx'), str(opts.models / 'voices-v1.0.bin'))
    master = np.zeros(round(config['duration'] * RATE), dtype=np.float32)
    cues, record = [], []
    for scene in config['scenes']:
        sentences = re.split(r'(?<=[.!?])\s+', scene['narration'])
        def synthesize(speed):
            sounds = []
            for text in sentences:
                spoken = text.replace('BOSNATRON', 'Bosna-tron').replace('Edin', 'Eh-din').replace('Perl', 'Pearl')
                key = hashlib.sha256((VOICE + str(speed) + spoken).encode()).hexdigest()[:20]
                path = opts.cache / (key + '.wav')
                if path.exists():
                    audio, rate = sf.read(path, dtype='float32')
                else:
                    audio, rate = voice.create(spoken, voice=VOICE, speed=speed, lang='en-gb')
                    sf.write(path, audio, rate)
                assert rate == RATE
                sounds.append(audio)
            return sounds
        speed = 1.0
        sounds = synthesize(speed)
        duration = scene['end'] - scene['start']
        budget = duration - 1.0 - .18 * (len(sounds) - 1)
        spoken_duration = sum(len(a) for a in sounds) / RATE
        if spoken_duration > budget:
            speed = round(spoken_duration / budget * 1.015, 3)
            if speed > 1.2:
                raise ValueError(f'{scene["id"]}: natural reading does not fit ({speed=}); review timing rather than silently truncating')
            sounds = synthesize(speed)
        spoken_duration = sum(len(a) for a in sounds) / RATE
        free = duration - spoken_duration
        lead = min(1.5, free * .22)
        gap = min(.75, max(.12, (free - lead - .35) / max(1, len(sounds) - 1)))
        position = scene['start'] + lead
        for text, audio in zip(sentences, sounds):
            begin = round(position * RATE)
            end = begin + len(audio)
            if end > scene['end'] * RATE:
                raise ValueError(f'Voice overrun in {scene["id"]}')
            master[begin:end] = audio
            cues.append(dict(start=round(begin/RATE, 3), end=round(end/RATE, 3), text=text, scene=scene['id']))
            position = end / RATE + gap
        record.append(dict(scene=scene['id'], voice=VOICE, speed=speed, spokenSeconds=round(spoken_duration,3), lastWordAt=round(position-gap,3)))
        print(record[-1], flush=True)
    config['cues'] = cues
    (ROOT / 'data/episode.json').write_text(json.dumps(config, ensure_ascii=False, indent=2) + '\n')
    (ROOT / 'assets/subtitles.en.vtt').write_text('WEBVTT\n\n' + '\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i,c in enumerate(cues)) + '\n')
    sf.write(opts.cache / 'narration.wav', master, RATE)

    # Original quiet underscore and spot effects; no sampled commercial music.
    bed = np.zeros_like(master)
    rng = np.random.default_rng(4107)
    def tone(start, length, freq, level=.008):
        a = round(start*RATE); n = min(round(length*RATE), len(bed)-a)
        if n <= 0: return
        t = np.arange(n)/RATE
        envelope = (1-np.exp(-t*40))*np.exp(-t*2.3)
        bed[a:a+n] += level * envelope * (np.sin(2*np.pi*freq*t) + .25*np.sin(2*np.pi*freq*2*t))
    notes = [261.63,329.63,392.0,493.88,440.0,392.0,329.63,293.66]
    for i, start in enumerate(np.arange(0,221,1.5)):
        tone(float(start),1.4,notes[i%8])
    for start in [3,8,17,31,64,119,195,216]:
        a=round(start*RATE); t=np.arange(round(.22*RATE))/RATE
        bed[a:a+len(t)] += .008*np.sin(2*np.pi*(1900*t+1100*t*t)) * np.sin(np.pi*t/.22)**2
    for start in np.arange(89,112,.43):
        a=round(start*RATE); n=round(.025*RATE)
        bed[a:a+n] += .009*rng.standard_normal(n)*np.exp(-np.arange(n)/120)
    for start in [141,145,153]:
        tone(start,.35,740,.012); tone(start+.12,.4,988,.01)
    for start in [174,181]:
        for j in range(3): tone(start+j*.2,.14,880,.014)
    bed *= np.minimum(1,np.arange(len(bed))/RATE/2) * np.minimum(1,(len(bed)-np.arange(len(bed)))/RATE/2)
    mixed = master * .87 + bed
    mixed /= max(1.,np.max(np.abs(mixed))/.94)
    sf.write(opts.cache / 'episode.wav', mixed, RATE)
    for source, target in [('episode.wav','episode-mix.mp3'),('narration.wav','monday-narration.mp3')]:
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(opts.cache/source),'-codec:a','libmp3lame','-b:a','128k','-metadata','artist=BOSNATRON Animation Studios',str(ROOT/'assets'/target)], check=True)
    (ROOT/'production/narration-timing.json').write_text(json.dumps(dict(voice=VOICE,kind='Synthetic narration study; replaceable final performance',model='Kokoro 1.0 int8 / model-files-v1.1',engine='kokoro-onnx 0.6.0',duration=221,scenes=record),indent=2)+'\n')

if __name__ == '__main__':
    main()
