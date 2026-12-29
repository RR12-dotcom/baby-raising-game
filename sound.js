// 聲音：背景音樂、音效、孩子的聲音，全部即時合成，不載入音檔
{
const KEY='growup.snd',set={music:true,sfx:true,voice:'talk',vol:.6};
try{Object.assign(set,JSON.parse(localStorage.getItem(KEY))||{})}catch{}
let ac=null,mb,sb,noise,beatN=0,nextT=0,mode='day';
const hz=n=>440*2**((n-69)/12);
function unlock(){
 if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();
  const c=ac.createDynamicsCompressor();c.connect(ac.destination);mb=ac.createGain();sb=ac.createGain();mb.connect(c);sb.connect(c);
  const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b;nextT=ac.currentTime+.15;level();setInterval(tick,120)}
 if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{});
}
function level(){if(!ac)return;mb.gain.setTargetAtTime(set.music?set.vol*.55:0,ac.currentTime,.15);sb.gain.setTargetAtTime(set.vol,ac.currentTime,.05)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(set))}catch{}level();if(set.voice!=='talk')window.speechSynthesis?.cancel()}
// 單音：f 起始頻率，to 滑到的頻率
function tone(f,t,len,v,{type='sine',to,out=sb,a=.008}={}){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.03)}
function hiss(t,len,v,f,q=1,to){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(b).connect(g).connect(sb);s.start(t,Math.random()*.4);s.stop(t+len+.03)}
// 音樂盒旋律（原創，五聲音階），每格為八分音符，0 是休息
const MEL=[76,0,79,76,74,0,72,0, 69,0,72,74,76,0,0,0, 77,0,76,74,72,0,69,0, 74,0,76,74,67,0,0,0, 76,0,79,81,79,0,76,0, 72,0,74,76,72,0,69,0, 69,72,77,0,76,0,74,0, 72,0,67,0,72,0,0,0];
const CH=[[48,55,64],[45,52,60],[41,53,60],[43,50,59],[48,55,64],[45,52,60],[41,53,60],[48,55,64]];
const bell=(n,t,v)=>{tone(hz(n),t,1.5,v,{out:mb});tone(hz(n)*3.01,t,.35,v*.22,{out:mb})};
function tick(){
 if(!ac||ac.state!=='running'||document.hidden||!set.music)return void(ac&&(nextT=ac.currentTime+.15));
 if(nextT<ac.currentTime)nextT=ac.currentTime+.05;
 const e={day:.34,night:.46,teen:.29}[mode];
 while(nextT<ac.currentTime+.4){const i=beatN%64,c=CH[i>>3],n=MEL[i],round=(beatN>>6)%3,shift=mode==='night'?-12:0;
  if(n&&!(round===2&&i%4===3))bell(n+shift,nextT,.15);
  if(round===1&&i%8===6)bell(c[2]+24+shift,nextT,.045);
  const k=i%8;if(k===0)tone(hz(c[0]),nextT,e*7,.15,{type:'triangle',out:mb,a:.03});
  if(k===2||k===4||k===6)tone(hz(c[k===4?2:1]),nextT,e*2.4,.07,{type:'triangle',out:mb,a:.02});
  if(mode==='teen'&&k%4===2)tone(hz(c[2]+12),nextT,.18,.035,{type:'square',out:mb});
  nextT+=e;beatN++}
}
const FX={
 tap:t=>tone(620,t,.07,.09,{to:820}),
 feed:t=>[0,.17,.34].forEach((d,i)=>tone(300+i*40,t+d,.12,.2,{to:170})),
 wash:t=>{hiss(t,.7,.22,900,.8,2600);[.1,.25,.33,.5].forEach((d,i)=>tone(500+i*160,t+d,.1,.09,{to:1100+i*120}))},
 sleep:t=>[76,72,69,64].forEach((n,i)=>tone(hz(n),t+i*.2,.7,.13)),
 play:t=>[72,76,79,84,79,84].forEach((n,i)=>tone(hz(n),t+i*.09,.18,.13,{type:'triangle'})),
 hug:t=>[60,67,72,76].forEach((n,i)=>tone(hz(n),t+i*.05,1.1,.1,{a:.08})),
 doctor:t=>{tone(hz(69),t,.18,.14);tone(hz(76),t+.2,.3,.14)},
 coin:t=>{tone(988,t,.09,.13,{type:'triangle'});tone(1319,t+.08,.4,.13,{type:'triangle'})},
 pay:t=>{hiss(t,.09,.18,3200,2);tone(880,t+.07,.12,.1,{type:'triangle',to:660})},
 alert:t=>{tone(hz(74),t,.25,.16,{type:'triangle'});tone(hz(79),t+.18,.45,.16,{type:'triangle'})},
 good:t=>[72,76,79,84].forEach((n,i)=>tone(hz(n),t+i*.1,.45,.13,{type:'triangle'})),
 bad:t=>{tone(hz(64),t,.3,.13,{type:'triangle'});tone(hz(59),t+.22,.55,.13,{type:'triangle'})},
 no:t=>tone(200,t,.18,.13,{type:'triangle',to:150}),
 bump:t=>{tone(150,t,.25,.4,{to:48});hiss(t,.12,.25,420,.7)},
 boing:t=>{tone(240,t,.16,.2,{to:620});tone(620,t+.14,.16,.14,{to:380})},
 squeak:t=>{tone(900,t,.09,.12,{type:'triangle',to:1500});tone(1500,t+.1,.1,.1,{type:'triangle',to:1000})},
 pat:t=>{hiss(t,.09,.16,700,.8);hiss(t+.17,.09,.16,700,.8)},
 clap:t=>[0,.16,.32].forEach(d=>hiss(t+d,.07,.32,1500,.9)),
 sneeze:t=>{tone(420,t,.22,.1,{to:760});hiss(t+.27,.3,.38,2600,.6,900)},
 star:t=>[72,79,84,88,91].forEach((n,i)=>tone(hz(n),t+i*.12,.8,.12))
};
function sfx(k){unlock();if(ac&&set.sfx&&FX[k])FX[k](ac.currentTime+.01)}
// 一個音節：鋸齒波經過兩個共振峰，聽起來像母音
const VOW=[[800,1250],[420,2250],[480,950],[360,800],[620,1850]];
function vowel(t,len,p0,p1,v,k,size=1){const o=ac.createOscillator(),g=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(p0,t);o.frequency.linearRampToValueAtTime(p1,t+len);lf.frequency.value=6;lg.gain.value=p0*.018;lf.connect(lg).connect(o.frequency);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.05,len*.3));g.gain.setValueAtTime(v,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);
 VOW[k].forEach((f,i)=>{const b=ac.createBiquadFilter(),q=ac.createGain();b.type='bandpass';b.frequency.value=f*size;b.Q.value=6;q.gain.value=i?.7:1.4;o.connect(b).connect(q).connect(g)});g.connect(sb);o.start(t);lf.start(t);o.stop(t+len+.02);lf.stop(t+len+.02)}
const pitch=m=>m<12?430:m<36?370:m<72?325:m<144?285:m<180?235:200,R=(a,b)=>a+Math.random()*(b-a);
function cry(m){let t=ac.currentTime+.05;const p=pitch(m);for(let i=0;i<3;i++){const l=R(.5,.75);vowel(t,l,p*1.15,p*.82,.34,0,1.25);t+=l+.13}}
function laugh(m){let t=ac.currentTime+.05;const p=pitch(m);for(let i=0;i<5;i++){vowel(t,.1,p*(1.25-i*.05),p*(1.05-i*.05),.3,i%2?0:4,1.2);t+=.15}}
function sigh(m){const p=pitch(m),t=ac.currentTime+.05;vowel(t,.65,p*.95,p*.62,.26,2)}
function babble(txt,m){let t=ac.currentTime+.05;const p=pitch(m),n=Math.min(16,Math.max(2,txt.length)),q=/[？?]$/.test(txt),sz=m<36?1.25:m<144?1.12:1;for(let i=0;i<n;i++){const c=txt.charCodeAt(i)||i,l=m<12?R(.2,.38):.12,e=q&&i>n-3?1.25:1,u=p*(.9+(c%7)*.035)*e;if(/[，。、！？…\s]/.test(txt[i]||'')&&m>=12){t+=.13;continue}vowel(t,l,u,u*(c%2?1.12:.92),.3,c%5,sz);t+=l+.025}}
let voices=[];const ss=window.speechSynthesis,lv=()=>{try{voices=ss.getVoices().filter(v=>/^(zh|cmn)/i.test(v.lang))}catch{}};if(ss){lv();ss.addEventListener?.('voiceschanged',lv)}
let turn=0,keepU;
// 孩子說話：括號內是動作，不唸出來
function speak(text,m,mood){unlock();if(!ac||set.voice==='off')return;const me=++turn;try{ss?.cancel()}catch{}
 const said=text.replace(/（[^）]*）|\([^)]*\)/g,'').trim();
 if(m<12||!said.replace(/[…。，！？\s]/g,'')){if(mood==='cry')cry(m);else if(mood==='happy')laugh(m);else if(m<12)babble(said||'咿呀',m);else sigh(m);return}
 const v=voices.find(v=>/TW|Hant/i.test(v.lang))||voices[0];
 if(set.voice!=='talk'||!ss||!v)return babble(said,m);
 const u=new SpeechSynthesisUtterance(said);u.voice=v;u.lang=v.lang;u.pitch=m<36?2:m<72?1.85:m<144?1.6:m<180?1.25:1.05;u.rate=m<36?.85:m<72?.95:1.05;u.volume=Math.min(1,set.vol*1.3);
 let ok=false;u.onstart=()=>ok=true;u.onerror=e=>{if(!ok&&me===turn&&e.error!=='canceled'&&e.error!=='interrupted'){ok=true;babble(said,m)}};keepU=u;ss.speak(u);
 setTimeout(()=>{if(!ok&&me===turn){ok=true;ss.cancel();babble(said,m)}},2600)}
for(const e of['pointerdown','touchend','click'])document.addEventListener(e,unlock,true);document.addEventListener('keydown',unlock,true);
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){ss?.cancel();ac.suspend()}else ac.resume().catch(()=>{})});
globalThis.SND={set,save,sfx,speak,unlock,scene:(m,h)=>mode=h>=20||h<6?'night':m>=144?'teen':'day',info:()=>({state:ac?.state,beatN,voices:voices.length,mode})};
}
