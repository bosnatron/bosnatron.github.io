import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DURATION, sceneAt, cueAt, cameraAt, CAMERAS, clockText} from '../timeline.js';
const episode=JSON.parse(readFileSync(new URL('../data/episode.json',import.meta.url)));
test('Every instant belongs to exactly one ordered scene, including the ending',()=>{
  assert.equal(episode.scenes[0].start,0);assert.equal(episode.scenes.at(-1).end,221);
  for(let i=0;i<episode.scenes.length;i++){
    const s=episode.scenes[i];assert.ok(s.end>s.start);if(i)assert.equal(s.start,episode.scenes[i-1].end);
    assert.equal(sceneAt(episode.scenes,s.start).id,s.id);assert.equal(sceneAt(episode.scenes,s.end-.001).id,s.id);
  }
  assert.equal(sceneAt(episode.scenes,DURATION).id,'outro');assert.equal(clockText(DURATION),'3:41');
});
test('Measured sentence cues preserve every word and never overrun their scenes',()=>{
  assert.ok(episode.cues.length>30);
  for(const scene of episode.scenes){const cues=episode.cues.filter(c=>c.scene===scene.id);assert.equal(cues.map(c=>c.text).join(' '),scene.narration);for(const c of cues){assert.ok(c.start>=scene.start&&c.end<=scene.end&&c.end>c.start);assert.equal(cueAt(episode.cues,c.start).text,c.text);}}
  for(let i=1;i<episode.cues.length;i++)assert.ok(episode.cues[i].start>=episode.cues[i-1].end);
});
test('Camera can seek in either direction without state or discontinuities',()=>{
  const before=cameraAt(66);cameraAt(190);assert.deepEqual(cameraAt(66),before);
  for(const [time,...expected] of CAMERAS){assert.deepEqual(cameraAt(time),expected);if(time>0&&time<DURATION){const a=cameraAt(time-.0001),b=cameraAt(time+.0001);for(let i=0;i<3;i++)assert.ok(Math.abs(a[i]-b[i])<.1);}}
  for(let t=0;t<=DURATION;t+=.25)assert.ok(cameraAt(t).every(Number.isFinite));
});
test('Reduced motion removes interpolation between camera cuts',()=>{assert.deepEqual(cameraAt(30,true),cameraAt(40,true));});
