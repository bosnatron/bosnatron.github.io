export const DURATION = 221;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ease = t => t * t * (3 - 2 * t);
export const clockText = seconds => `${Math.floor(Math.max(0,seconds)/60)}:${String(Math.floor(Math.max(0,seconds)%60)).padStart(2,'0')}`;
export function sceneAt(scenes, time) { return scenes.find(s => time >= s.start && time < s.end) || (time >= DURATION ? scenes.at(-1) : scenes[0]); }
export function cueAt(cues, time) { return cues.find(c => time >= c.start && time < c.end) || null; }
// World coordinates preserve one campus geography. Each view is 16:9.
export const CAMERAS = [
  [0,-160,-140,3520], [5,0,0,3200], [22,140,240,2900],
  [28,220,1155,880], [51,250,1180,820],
  [59,1185,1210,760], [81,1210,1220,720],
  [89,2050,1130,980], [111,2080,1160,920],
  [118,1605,925,730], [127,1630,945,690],
  [134,1100,570,1110], [166,1180,600,960],
  [173,1110,420,1120], [186,1160,430,1040],
  [193,1110,795,850], [203,1030,350,1460], [211,490,140,2400],
  [218,-80,-80,3360], [221,-160,-140,3520]
];
export function cameraAt(time, reduced=false) {
  let i = CAMERAS.findIndex(k => k[0] > time);
  if(i < 0) i=CAMERAS.length-1;
  if(i === 0) return CAMERAS[0].slice(1);
  const a=CAMERAS[i-1], b=CAMERAS[i];
  const p=reduced?0:ease(clamp((time-a[0])/(b[0]-a[0]),0,1));
  return a.slice(1).map((v,j)=>v+(b[j+1]-v)*p);
}
