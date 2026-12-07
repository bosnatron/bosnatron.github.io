import {cameraAt, clamp} from './timeline.js';
const NS='http://www.w3.org/2000/svg';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rect=(x,y,w,h,fill,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${rx}"/>`;
const text=(x,y,t,size=20,fill='#243d32',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${escape(t)}</text>`;
const line=(x,y,a,b,c,width=2)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${width}" fill="none"/>`;
function tree(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})">${rect(-7,-30,14,90,'#766245')}<ellipse cy="-10" rx="52" ry="63" fill="#608057"/><ellipse cx="-15" cy="-25" rx="39" ry="46" fill="#789364"/><ellipse cx="-5" cy="-30" rx="22" ry="35" fill="#8ca575" opacity=".7"/></g>`;}
function satellite(x,y){return `<g transform="translate(${x} ${y})">${line(0,0,0,-55,'#e1dfcc',6)}<path d="M-25-75Q-27-30 20-40Z" fill="#e0e2d1" stroke="#73897f" stroke-width="3"/>${line(-15,-62,27,-85,'#9cac9b',3)}<circle cx="27" cy="-85" r="5" fill="#e6d2a2"/></g>`;}
function monitor(x,y,w=95,h=70){let s=rect(x,y,w,h,'#2c403b',4)+rect(x+6,y+6,w-12,h-14,'#1b332d',2)+rect(x+w/2-5,y+h,10,16,'#40534b');for(let i=0;i<6;i++)s+=rect(x+12,y+12+i*8,24+(i*13%47),2,i%2?'#ddc581':'#84b2a4');return s;}
function shelves(x,y,count=9){let s='';for(let j=0;j<2;j++){s+=rect(x,y+j*45+35,count*13+8,6,'#7d634b');for(let i=0;i<count;i++)s+=rect(x+i*13,y+j*45+(i%3)*4,10,35-(i%3)*4,['#738a78','#b07369','#dcc899','#5b7481'][i%4]);}return s;}
function office(x,y,w,h,color,name,role){return `<g>${rect(x+15,y+25,w,h,'#314631',6)}<path d="M${x} ${y}l30-32h${w}l-30 32Z" fill="${color}"/><path d="M${x+w} ${y}l30-32v${h}l-30 32Z" fill="#334b43"/>${rect(x,y,w,h,color,3)}${rect(x+18,y+36,w-36,h-52,'#e7dbc0',2)}${rect(x+18,y+h-58,w-36,42,'#baa183')}${text(x+25,y+25,name,17,'#faf2dc','font-weight="700" letter-spacing="3"')}${text(x+w-25,y+24,role,9,'#f4efdd','text-anchor="end"')}${satellite(x+w-60,y-12)}</g>`;}
function furniture(x,y,w,name){return `<g>${rect(x+25,y+125,w-50,14,'#8d7354',3)}${rect(x+35,y+139,12,70,'#6a5b47')}${rect(x+w-47,y+139,12,70,'#6a5b47')}${monitor(x+60,y+55)}${rect(x+w-158,y+136,85,70,'#565e51',14)}${rect(x+w-164,y+180,100,18,'#4c594c',6)}${text(x+w-115,y+173,name,14,'#f4e7bb','text-anchor="middle"')}${rect(x+w-218,y+110,25,16,'#ecdfc0',4)}<path d="M${x+w-195} ${y+111}q15-2 10 12h-10" stroke="#ead9b8" fill="none" stroke-width="5"/></g>`;}
function car(x,y){return `<g transform="translate(${x} ${y})"><ellipse cx="95" cy="50" rx="117" ry="29" fill="#3a483b" opacity=".2"/>${rect(0,2,200,60,'#a94030',20)}<path d="M50 6L70-22h70l30 28Z" fill="#bd4b32"/><path d="M77-18h54l22 24H64Z" fill="#b8d1c4"/><ellipse cx="40" cy="62" rx="18" ry="19" fill="#2b3a33"/><ellipse cx="166" cy="62" rx="18" ry="19" fill="#2b3a33"/><ellipse cx="40" cy="62" rx="9" ry="10" fill="#ccc5ae"/><ellipse cx="166" cy="62" rx="9" ry="10" fill="#ccc5ae"/>${rect(178,18,18,10,'#ffe7ab',3)}${line(40,12,163,12,'#d6754d',3)}</g>`;}

export class Stage {
  constructor(svg, manifest) {
    this.svg=svg; this.manifest=manifest; this.actors=[]; this.setup();
  }
  setup() {
    let s=`<title id="stage-title">BOSNATRON campus layout animation; final character artwork pending</title><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#83b0ad"/><stop offset="1" stop-color="#dbe5cd"/></linearGradient><linearGradient id="land" x2="0" y2="1"><stop stop-color="#9eaf7d"/><stop offset="1" stop-color="#b2ba88"/></linearGradient></defs>`;
    s+=rect(-2000,-1500,7200,4500,'url(#sky)');
    s+=`<g id="clouds" opacity=".58"><path d="M150 100q60-80 130-10q90-40 130 40H100q-40-30 50-30M2110 70q70-80 140-15q120-50 150 45h-330q-20-30 40-30M2750 280q50-60 110-25q110-60 165 45h-330q-10-25 55-20" fill="#eff0d7"/></g>`;
    s+=`<path d="M-200 680L70 270L330 500L600 120L950 500L1240 220L1540 520L1840 130L2210 500L2500 270L2800 480L3140 170L3500 650Z" fill="#6f9587"/><path d="M-200 710L200 490L510 610L800 390L1170 600L1440 430L1800 620L2110 400L2500 650L2800 410L3500 750Z" fill="#84a181"/><path d="M-500 760Q500 380 1450 660Q2400 390 3700 790V3000H-500Z" fill="url(#land)"/>`;
    s+=`<path d="M1500 1500Q1600 1730 1610 2200" fill="none" stroke="#b3b39d" stroke-width="230"/>`;
    for(let i=0;i<52;i++){const x=((i*137+70)%3300),y=570+(i*61%300);if(x>900&&x<2350)continue;s+=tree(x,y,.6+(i%5)/9);}
    // Two side driveways and a shallow rear delivery court.
    s+=rect(890,450,150,650,'#aaad99')+rect(2210,450,150,650,'#aaad99')+rect(930,380,1370,230,'#adb09c')+rect(330,1010,2420,300,'#9fa896',12);
    s+=line(400,1170,2670,1170,'#d6d5b4',3);
    for(let i=0;i<23;i++){s+=line(400+i*98,1030,400+i*98,1125,'#dddcc0',3);s+=line(400+i*98,1210,400+i*98,1290,'#dddcc0',3);}
    for(let i=0;i<3;i++){const x=1110+i*345;s+=`<g>${rect(x,346,260,111,'#903d3a',5)}${rect(x+260,371,65,86,'#ad4e46',5)}${rect(x+271,380,45,30,'#b4cec5',3)}${text(x+130,405,'Dr Pepper',29,'#f5e6cf','text-anchor="middle" font-style="italic"')}<circle cx="55" cy="0" r="0"/>${[35,225,290].map(q=>`<circle cx="${x+q}" cy="463" r="18" fill="#334538"/>`).join('')}</g>`;}
    // Headquarters: ground floor plus two upper floors. Monday is on the middle level.
    s+=`<path d="M1040 470l65-50h1100l-65 50Z" fill="#657968"/><path d="M2140 470l65-50v520l-65 55Z" fill="#5a7164"/>`;
    s+=rect(1040,470,1100,525,'#e2ddc3')+rect(1080,500,1020,138,'#a4bdb0')+rect(1080,660,1020,146,'#c5d0b7')+rect(1080,830,1020,144,'#b4c6b6');
    for(let i=0;i<5;i++){s+=rect(1080+i*204,500,7,474,'#ebdfc2');}
    s+=text(1590,461,'B O S N A T R O N',32,'#263e32','text-anchor="middle" font-weight="700"');
    s+=rect(1500,872,160,123,'#39574a')+rect(1510,885,140,100,'#a4beb0')+line(1580,885,1580,985,'#d9d5bd',5);
    s+=text(1160,872,'EDIN · FOUNDER & CEO',14,'#3c5645')+rect(1190,940,220,15,'#857158')+rect(1210,900,50,40,'#96ae76',8)+rect(1300,915,25,24,'#9a3e39',3);
    s+=text(1120,689,'MONDAY / MAGICIAN OFFICE',15,'#465d47')+rect(1130,725,170,58,'#a44e40',12)+rect(1120,768,190,21,'#984737',5);
    s+=rect(1350,750,170,12,'#7e6b52')+monitor(1390,695,85,50)+text(1570,720,'COFFEE. GELATO. CONTROL.',10,'#52664e');
    s+=rect(1760,695,55,95,'#cdc4a3',5)+rect(1825,695,55,95,'#d5cbb3',5)+rect(1890,695,55,95,'#cccab5',5);
    s+=rect(1970,730,70,60,'#344a45',4)+rect(1975,709,60,28,'#dcba76',3)+text(2005,727,'PINBALL',8,'#3b4e3f','text-anchor="middle"');
    s+=text(1120,525,'HUMAN RESOURCES',14,'#3b5948');
    for(let i=0;i<6;i++){const x=1130+i*153;s+=rect(x,594,120,9,'#9c8964')+monitor(x+12,544,50,39)+rect(x+78,568,26,25,'#ede8ce');for(let j=0;j<4;j++)s+=line(x+80,570+j*6,x+101,570+j*6,'#b7b799',1);}
    // The three office modules retain their left / centre / right geography.
    s+=office(300,1290,630,270,'#ba818c','ASTRA','20 FT · ENGINEERING')+furniture(325,1325,570,'ASTRA')+shelves(760,1355,8);
    s+=rect(520,1338,222,48,'#f4e8cc',2)+text(631,1359,'PRECISION OVER SPEED',11,'#6c6251','text-anchor="middle"')+text(631,1375,'WITHIN THE SAME CENTURY',9,'#8d7564','text-anchor="middle"')+rect(740,1450,15,26,'#273c3d',3)+rect(694,1450,34,22,'#eee5c7')+text(699,1464,'PASS A',7,'#60816a');
    s+=office(1290,1350,390,210,'#9b9477','DOT','10 × 10 FT')+furniture(1300,1373,350,'DOT')+shelves(1515,1395,7);
    s+=`<g id="magnifier">${line(1350,1480,1380,1515,'#876953',9)}<circle cx="1332" cy="1458" r="28" fill="#cfe0c38c" stroke="#79694f" stroke-width="7"/></g>`;
    s+=office(2200,1290,630,270,'#4e6b7e','CODEX','20 FT · DEVELOPMENT')+furniture(2225,1325,570,'CODEX')+monitor(2440,1375,100,65)+monitor(2560,1360,95,80);
    s+=`<g id="notification">${rect(2430,1338,300,26,'#e7e5c0',3)}${text(2440,1355,'✓  ANOTHER ENGINEERING INCREMENT',9,'#3c634b')}</g>`;
    s+=car(1850,1090)+text(1960,1235,'MONDAY ONLY',17,'#efebce','text-anchor="middle" font-weight="700"')+text(1960,1256,'DOT, THIS MEANS YOU.',10,'#e8e8cf','text-anchor="middle"');
    s+=`<g transform="translate(2820 1020)"><ellipse rx="130" ry="85" fill="#9aa88d" stroke="#d9d8b5" stroke-width="3"/>${text(0,20,'H',60,'#d9d8b5','text-anchor="middle"')}<ellipse cy="-20" rx="70" ry="28" fill="#4c6b64"/><path d="M40-20l100-15v20l-100 8" fill="#536c61"/>${rect(-24,-38,43,25,'#b7cfc0',8)}${line(-50,20,50,20,'#435a51',6)}<g id="rotor">${line(-120,-55,120,-55,'#344d43',5)}${line(0,-80,0,-32,'#344d43',5)}</g></g>`;
    for(const [x,y,z]of [[170,1320,1.3],[1080,1500,1.05],[1870,1510,1.1],[2960,1380,1.4],[140,980,.9],[2980,740,.9]])s+=tree(x,y,z);
    s+=`<g id="rabbit"><ellipse cx="0" cy="0" rx="22" ry="14" fill="#eee9d4"/><circle cx="15" cy="-13" r="12" fill="#f5efdb"/><ellipse cx="16" cy="-34" rx="4" ry="16" fill="#f5efdb"/><ellipse cx="25" cy="-32" rx="4" ry="14" fill="#f5efdb"/><circle cx="20" cy="-16" r="2" fill="#3b5140"/></g>`;
    s+=`<g id="birds" stroke="#4a7366" stroke-width="3" fill="none"><path d="M0 0q15-13 30 0q15-13 30 0M130 60q15-13 30 0q15-13 30 0M240 15q10-10 20 0q10-10 20 0"/></g>`;
    this.svg.innerHTML=s;
    if(this.manifest.campus?.src){const img=document.createElementNS(NS,'image');img.setAttribute('href',this.manifest.campus.src);img.setAttribute('width','3200');img.setAttribute('height','1800');img.addEventListener('error',()=>img.remove());this.svg.append(img);}
    for(const [id,item]of Object.entries(this.manifest.characters||{})){
      if(!item.src)continue;
      const image=document.createElementNS(NS,'image');image.setAttribute('href',item.src);for(const key of ['x','y','width','height'])image.setAttribute(key,item[key]);image.setAttribute('aria-label',id);image.addEventListener('error',()=>image.remove());this.svg.append(image);this.actors.push([image,item]);
    }
    this.clouds=this.svg.querySelector('#clouds');this.rabbit=this.svg.querySelector('#rabbit');this.birds=this.svg.querySelector('#birds');this.notification=this.svg.querySelector('#notification');
  }
  render(time,reduced=false) {
    const [x,y,w]=cameraAt(time,reduced);this.svg.setAttribute('viewBox',`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${(w*9/16).toFixed(2)}`);
    const t=reduced?0:time;
    this.clouds.setAttribute('transform',`translate(${t*.6} 0)`);
    this.birds.setAttribute('transform',`translate(${500+(t*20)%2100} ${290+Math.sin(t*.3)*12})`);
    this.rabbit.setAttribute('transform',`translate(${1200+(t*14)%700} ${1570-Math.abs(Math.sin(t*3))*8})`);
    this.notification.setAttribute('opacity',time>=92&&time<113?String(.7+.3*Math.sin(t*2)**2):'.3');
    for(const [img,item]of this.actors){const dy=Math.sin(t*1.9)*1.1;img.setAttribute('transform',`translate(0 ${dy})`);}
  }
}
