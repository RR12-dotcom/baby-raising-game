// 孩子的內心：記得你說過的話、藏心事、寫日記。
// 全部由玩家實際的養法產生，沒有固定劇情。
{
const G=globalThis.G,rnd=Math.random,pick=a=>a[Math.floor(rnd()*a.length)],band=m=>m<72?0:m<144?1:2;
const mo=s=>s.mo??={talk:0,hug:0,play:{},care:0,mate:0,q:null,ev:null,got:null,vow:null,heart:null};
const touch=s=>s.lastC=G.months(s);
/* ---------- 記得你說過的話 ---------- */
const VOW=/(下次|明天|今晚|週末|待會|改天|答應|放假|放學|以後|等我)/,DO=/(帶|陪|去|買|來|講|玩|一起|接|煮|看|做)/;
function remember(s,text,e){const m=G.months(s);if(m<30||text.length<3||text[0]==='（')return;
 const v=(e.conf||0)+(e.joy||0)+(e.bond||0)+(e.emp||0),k=v<=-1.8?'hurt':VOW.test(text)&&DO.test(text)&&v>=0&&!/[？?]$/.test(text)?'vow':v>=3&&rnd()<.5?'warm':'';
 if(v>=3||v<=-1.8)mo(s).q={t:text.slice(0,30),k:v>0?'warm':'hurt'};
 if(!k||s.mem.some(x=>x.q===text.slice(0,30)&&(!x.said||m-x.m<24)))return;
 s.mem.push({m,q:text.slice(0,30),k,said:0});if(s.mem.length>40)s.mem.splice(s.mem.findIndex(x=>x.said)<0?0:s.mem.findIndex(x=>x.said),1)}
const ASK={
 warm:[['你那天說『Q』，我有記得喔！','我跟娃娃說，你說過『Q』。'],['你之前說『Q』，我寫在鉛筆盒裡面。','今天有點難過的時候，我想到你說『Q』。'],['你以前說過『Q』。……我其實一直記得。','有時候撐不下去，會想到你說『Q』。']],
 hurt:[['你那天說『Q』，我哭哭。','你是不是不喜歡我？你說『Q』。'],['你上次說『Q』，是真的這樣想嗎？','我一直在想你說的『Q』。'],['你說過『Q』。你可能忘了，我沒有。','算了，反正你都說『Q』了。']],
 vow:[['你說『Q』，是今天嗎？','『Q』！你說過的！'],['你說過『Q』，還算數嗎？','你上次說『Q』，我一直在等。'],['你之前說『Q』……忙的話就算了。','『Q』那件事，你還記得嗎？']]};
const REP={
 warm:[['我現在還是這樣想',{bond:2.5,conf:1.5},['（笑得眼睛瞇起來）','那我也要記到長大。','……嗯，謝謝。']],['那你呢？你有什麼想跟我說的？',{emp:2,bond:2},['我也最喜歡你！','我想說，你今天也辛苦了。','你也不要太累啦。']],['我有說過嗎？',{bond:-1.5},['有啊！你有說！','有啦……你忘記了。','沒事，當我沒說。']]],
 hurt:[['對不起，我那時候說錯話了',{bond:3,emp:2,conf:1.5},['（伸手抱住你）沒關係。','……好，那我們和好。','你會道歉，我滿意外的。謝謝。']],['我那時候很累，但不該那樣對你說',{emp:2.5,bond:2},['你累累，我給你抱。','那你下次累，可以先跟我說。','我知道你很累，只是還是會難過。']],['都過多久了，你還在記',{bond:-3,conf:-2},['（低下頭，不說話了）','……喔。','所以我才不想講。']]],
 vow:[['記得，現在就去',{bond:3,joy:2.5,energy:-3},['耶！出發！','真的嗎？我去穿鞋子！','現在？……好啊，走。']],['這週很忙，我們一起在月曆上圈一天',{bond:1.5,dis:1.5},['圈這裡！畫一個星星！','那這次不可以改喔。','好，圈了就算數。']],['下次再說',{bond:-2.5,joy:-1.5},['每次都下次……','又是下次。','嗯，我猜也是。']]]};
function recall(s){const m=G.months(s);s.rcN=(s.rcN||0)+1;if(m<32||s.rcN<3)return null;
 const a=s.mem.filter(x=>!x.said&&m-x.m>=({hurt:1,vow:2,warm:3})[x.k]);if(!a.length||rnd()>.5)return null;
 const x=a.find(x=>x.k==='vow')&&rnd()<.6?a.find(x=>x.k==='vow'):pick(a),b=band(m);s.rcN=0;
 return{mem:x.q,k:x.k,ago:m-x.m,T:[0,999,pick(ASK[x.k][b]).replace('Q',x.q),REP[x.k].map(c=>[c[0],c[1],c[2][b]])]}}
const topicOf=s=>s.rc?s.rc.T:G.TOPICS[s.topic];
// 選了第 i 個回答：處理記憶，再換下一個話題
function choose(s,i){const r=s.rc,c=topicOf(s)[3][i];if(r?.k==='vow'&&i===0)G.pass(s,30);
 if(r){const x=s.mem.find(x=>x.q===r.mem&&!x.said);if(x){if(r.k==='vow'&&i===1)x.m=G.months(s);else x.said=1+i;if(r.k==='vow')mo(s).vow={q:x.q,ok:i<1?1:i>1?-1:0}}if(s.hc?.id===r.k){s.hl[r.k]=s.hcM=G.months(s);s.hc=null}s.rc=null}
 else remember(s,c[0],c[1]);
 G.newTopic(s);return c}
/* ---------- 心事：只在真的有原因時出現 ---------- */
// [條件, 比重, 看得出來的樣子(3 個年齡), 說出口的話(3), 回應[[文字, 效果, 結果]]]
const H={
 lonely:{if:(s,m)=>m-(s.lastC??m)>=4,w:4,cue:['抱著娃娃坐在門邊，一直看著門。','跟你說話的時候，每句都很短。','回家就戴上耳機，晚餐也在房間吃。'],say:['你好久沒有陪我玩。','我有事情想跟你講，可是你都不在。','也沒什麼，就覺得家裡好像只有我一個人。'],a:[['現在開始，這段時間都是你的',{bond:5,joy:2,energy:-6},'兩個人聊到忘記時間。'],['每天睡前留十分鐘給我們',{bond:3.5,dis:1},'從那天起，孩子會先把枕頭擺好等你。'],['大人要賺錢，你要懂事',{bond:-4,joy:-1.5},'孩子點點頭，之後就不太提了。']]},
 tired:{if:(s,m)=>s.lessons.length>=2&&s.lessons.length>=G.slots(s)||s.needs.rest<30,w:3,cue:['吃飯吃到一半，頭一直往下點。','眼睛下面黑黑的，書包拖在地上走。','鬧鐘響了四次，坐在床邊發呆。'],say:['我想睡覺，不想去上課。','我每天都好趕，可以有一天什麼都不做嗎？','我不是不想努力，只是真的好累。'],a:[['停掉一門課，把時間還給你',{joy:2.5,bond:3,drop:1,rest:20},'孩子愣了一下，然後深深呼了一口氣。'],['這週末什麼都不排，睡到飽',{bond:2,rest:35},'星期六早上十一點，家裡還靜悄悄的。'],['別人學得比你還多',{conf:-3,bond:-3},'孩子把書包背好，沒有再說話。']]},
 parents:{if:s=>s.fam===2&&s.love<38,w:4,cue:['一直把你們兩個的手拉在一起。','晚餐時，輪流看著你們兩個的臉。','你們一說話，就把音樂轉得很大聲。'],say:['你們不要生氣好不好？','你們會離婚嗎？是不是因為我？','你們吵架的時候，我都聽得到。'],a:[['這是大人的事，不是你的錯',{emp:2,bond:3.5,conf:1},'孩子問了兩次「真的嗎」，你也回答了兩次。'],['三個人坐下來，把話說開',{love:9,bond:2.5,energy:-4},'第一次，全家把心裡的話都講完。'],['小孩子不要管',{bond:-3.5,joy:-2},'孩子回房間，輕輕關上門。']]},
 money:{if:(s,m)=>m>=60&&(s.loan>150000||s.money<8000),w:2,cue:['把撲滿抱出來，一枚一枚地數。','校外教學的通知單，揉成一團丟在垃圾桶。','說不餓，把便當錢放回你的皮夾。'],say:['我的錢都給你，你不要煩惱。','我不去校外教學也可以，那個很貴。','家裡是不是很缺錢？我可以少花一點。'],a:[['家裡有在想辦法，你該有的不會少',{bond:3,joy:1.5},'孩子把撲滿收回去，說先幫你保管。'],['一起看帳本，讓你知道怎麼回事',{dis:2,logic:.8,bond:2.5},'孩子指著一筆支出問：「這個可以不要買吧？」'],['知道就好，以後少買東西',{joy:-2.5,conf:-1.5},'之後，孩子什麼都說不需要。']]},
 hurt:{if:s=>s.mem.some(x=>x.k==='hurt'&&!x.said),w:4,cue:['你一靠近，就縮了一下肩膀。','問什麼都說「沒有」，眼睛沒看你。','房門關著，敲門也只回一句「在忙」。'],say:null,a:[['對不起，那句話是我不對',{bond:5,emp:2,conf:2},'過了一會兒，孩子靠過來，頭抵在你手臂上。'],['謝謝你願意告訴我',{bond:3.5,conf:1.5},'孩子說：「我以為你會生氣。」'],['我是為你好',{bond:-4,conf:-1.5},'孩子說：「我知道。」然後就沒有了。']]},
 vow:{if:(s,m)=>s.mem.some(x=>x.k==='vow'&&!x.said&&m-x.m>=2),w:3,cue:['穿好外套和鞋子，坐在玄關等。','在月曆前面站了很久。','問你週末有沒有空，又馬上說沒事。'],say:null,a:[['我沒忘，現在就去',{bond:5,joy:2.5,energy:-8},'回家的路上，孩子一直牽著你的手。'],['對不起，我忘了。我們重新約',{bond:2,emp:1},'孩子伸出小指：「這次要打勾勾。」'],['計畫趕不上變化，很正常',{bond:-3.5,joy:-1.5},'月曆上的那個圈，後來被塗掉了。']]},
 work:{if:s=>s.job==='over'||s.fam===2&&s.pj==='over',w:3,cue:['畫了一張全家福，少了一個人。','在便利貼上寫了字，貼在你的電腦上。','睡前在客廳等，等到在沙發上睡著。'],say:['你的公司可以不要去嗎？','同學都有人來看運動會，我說你很忙。','你最近還好嗎？我好久沒看到你笑了。'],a:[['我把加班減掉',{bond:5,joy:2,ease:1},'當天晚上，全家一起吃了熱的晚餐。'],['辛苦這段時間，但運動會我一定到',{bond:2.5,vow:'運動會我一定到，陪你一起跑'},'孩子把日期寫在你的手心。'],['我這麼辛苦還不是為了你',{bond:-3.5,emp:-.5,conf:-1.5},'孩子把便利貼撕下來，收進抽屜。']]},
 skin:{if:s=>s.skin>50,w:3,cue:['','','洗手間的燈亮了很久，出門時戴著口罩。'],say:['','','拍班級照那天，我可以請假嗎？'],a:[['一起去看皮膚科，不用自己煩惱',{bond:3,conf:2,skin:-30,money:-1800},'醫生說很常見。孩子走出診間，把口罩拿了下來。'],['想請假也可以，我只想讓你知道我覺得你很好',{bond:3.5,conf:1.5},'最後還是去拍了，站在第二排。'],['誰會看你的臉啊',{conf:-3,bond:-2},'孩子把瀏海撥得更低。']]},
 bully:{if:s=>s.bully,w:6,cue:['','衣服上有鞋印，說是自己跌倒。','手機一震動，就把螢幕蓋住。'],say:['','他們說，誰跟我玩就是笨蛋。','班上有一個群組，只有我不在裡面。'],a:[['這不是你的錯，我們一起處理',{bond:4.5,conf:3},'孩子哭了很久，哭完說肚子餓了。'],['你希望我怎麼做？我照你的步調',{bond:4,conf:2.5},'孩子想了想：「先陪我就好。明天再跟老師說。」'],['你是不是也有不對的地方？',{conf:-5,bond:-5},'孩子擦擦臉，說：「可能吧。」']]},
 expect:{if:(s,m)=>m>=84&&s.goal!=='free'&&s.lessons.length>=1&&G.fit(s,s.goal)<44,w:2,cue:['','把一張考卷折得很小，塞在書包最底層。','桌上攤著志願表，一整晚沒寫一個字。'],say:['','如果我做不到你想要的，你會不會失望？','那好像是你的夢想，不是我的。'],a:[['不管你做什麼，我都站在你這邊',{bond:4.5,conf:3},'孩子說：「那我可以跟你講一件我真的喜歡的事嗎？」'],['跟我說說，你自己想要什麼？',{bond:3.5,cur:2.5},'講到喜歡的東西時，孩子的眼睛亮了。'],['都學這麼久了，不要半途而廢',{dis:1,conf:-2.5,bond:-3},'孩子把考卷再折小一點。']]},
 friend:{if:(s,m)=>m>=40,w:1,cue:['一個人坐在角落排石頭。','便當剩了一半，說不餓。','一直打開手機，又放下來。'],say:['小花說她最好的朋友不是我。','我跟阿哲吵架了，他今天沒等我一起走。','我好像說錯話了，對方已讀沒回。'],a:[['聽起來很難過，我陪你坐一下',{bond:3,emp:1.5},'坐著坐著，孩子自己說：「明天我先跟他說話好了。」'],['如果你是對方，會希望聽到什麼？',{emp:3,lang:.6},'孩子想了很久，寫了一張小紙條。'],['再交新朋友就好了',{emp:-.5,bond:-1.5},'孩子說：「你不懂啦。」']]},
 none:{if:(s,m)=>m>=36,w:1,cue:['皺著眉頭，一動也不動。','盯著牆壁，表情非常嚴肅。','嘆了一口很長的氣。'],say:['我在想，恐龍有沒有打嗝。','我在算，如果每天吃一顆糖，可以吃到幾歲。','沒事，我只是在想晚餐要吃什麼。'],a:[['我們一起想',{cur:2.5,bond:2},'最後的結論是：應該有，而且很大聲。'],['我還以為怎麼了，嚇我一跳',{joy:2,bond:1.5},'兩個人一起笑了出來。'],['想那些做什麼',{cur:-2},'孩子眨眨眼，繼續想。']]}
};
const secretSay=(s,h)=>{const b=band(G.months(s)),d=H[h.id];if(d.say)return d.say[b];const x=s.mem.find(x=>x.k===h.id&&!x.said);const q=x?x.q:'……';return h.id==='hurt'?[`你說『${q}』，我不喜歡。`,`你上次說『${q}』，我很難過。`,`你說『${q}』。我知道你可能不是故意的，可是很痛。`][b]:[`你說『${q}』，我在等。`,`你說『${q}』，我等了好久。`,`你說『${q}』。我以為這次是真的。`][b]};
function heartOf(s){const h=s.hc;if(!h||!H[h.id])return null;const d=H[h.id];return{cue:h.cue,open:h.open,say:h.open?h.say:'',a:d.a,last:h.last||''}}
// 三種靠近方式：陪著、輕輕問、追問
function approach(s,k){const h=s.hc,m=G.months(s),nm=s.name;touch(s);h.tr??=0;
 if(k==='stay'&&s.energy<3)return'!你太累了，先休息一下再陪。';G.pass(s,{stay:10,ask:5}[k]||1);
 const p=k==='stay'?h.tr*.9+(s.bond-50)/160:k==='ask'?.18+s.bond/210+h.tr:s.bond/300+h.tr*.4;
 if(k==='stay'){G.gain(s,'energy',-3);G.gain(s,'bond',.5)}
 if(rnd()<p){h.open=true;h.say=secretSay(s,h);return''}
 if(k==='stay'){h.tr+=.3;h.last=pick([`${nm}往你這邊挪了一點點。`,'兩個人都沒說話，但沒有那麼悶了。',`${nm}看了你一眼，好像想說什麼。`])}
 else if(k==='ask'){h.tr+=.08;h.last=m<72?`${nm}搖搖頭。`:m<144?'「沒有啊。」':'「沒事。」'}
 else{h.tr-=.15;G.gain(s,'bond',-1.5);h.last=m<72?`${nm}快哭了，把臉轉開。`:m<144?'「就說沒有了！」':'「你可不可以不要一直問。」'}
 return h.last}
function comfort(s,i){const h=s.hc,[t,e,r]=H[h.id].a[i],{drop,ease,vow,rest,...eff}=e,m=G.months(s);for(const k in eff)G.gain(s,k,eff[k]);if(rest)G.gain(s,'rest',rest);touch(s);
 if(drop&&s.lessons.length)s.lessons.pop();
 if(ease){if(s.job==='over')s.job='full';if(s.pj==='over')s.pj='full'}
 if(vow)s.mem.push({m,q:vow,k:'vow',said:0});
 if(h.id==='hurt'||h.id==='vow'){const x=s.mem.find(x=>x.k===h.id&&!x.said);if(x){if(h.id==='vow'&&i===1)x.m=m;else x.said=1+i}s.rc=null}
 mo(s).heart={ok:i<2,say:h.say,t,none:h.id==='none'};s.hl[h.id]=m;s.hcM=m;s.hc=null;G.log(s,`說出心事：「${h.say}」你說：「${t}」`,'ev');return r}
/* ---------- 日記 ---------- */
const ACT={body:'跑跑跳跳',music:'唱歌',art:'畫畫',logic:'玩積木',lang:'看書',social:'跟朋友玩'};
function write(s){const m=G.months(s),o=mo(s),b=band(m),c=s.call,N=s.fam===2?G.mateName(s).replace('伴侶',c==='媽媽'?'爸爸':'媽媽'):'',L=[],p=(w,...t)=>L.push([w+rnd()*.5,t[b]??t[t.length-1]]);
 const pl=Object.keys(o.play).sort((x,y)=>o.play[y]-o.play[x])[0],hc=s.hc;
 if(hc)p(9,'我今天不想說話。','有一件事我沒有跟別人說。寫在這裡也不敢寫太清楚。','有些話打了又刪掉。算了，說了也只會讓人擔心。');
 if(o.heart&&!o.heart.none)o.heart.ok?p(8,`我跟${c}說了，肚子就不痛痛了。`,`我把那件事告訴${c}了。講完以後，覺得書包變輕了。`,`沒想到真的說出口了。${c}說「${o.heart.t}」。比我想的好很多。`):p(8,`${c}沒有懂。`,`我說了，可是${c}好像沒有聽懂。`,'早知道就不說了。');
 if(o.vow&&o.vow.ok)o.vow.ok>0?p(8,`${c}說話算話！`,`${c}真的記得。今天是最棒的一天！`,`${c}說的那件事，居然真的做到了。`):p(8,`${c}說下次。下次是什麼時候？`,`${c}又說下次了。我把月曆翻過去，不想看。`,'又是下次。我應該要習慣了。');
 if(o.q)o.q.k==='warm'?p(7,`${c}說「${o.q.t}」。我好喜歡。`,`${c}今天說：「${o.q.t}」。我要記起來。`,`${c}說「${o.q.t}」。我裝作沒什麼，其實滿開心的。`):p(8,`${c}說「${o.q.t}」。我難過。`,`${c}說「${o.q.t}」。我在廁所待了一下才出來。`,`「${o.q.t}」。這句話今天在我腦袋裡轉了一整天。`);
 if(o.ev)p(5,`今天有大事！${o.ev}。`,`今天發生一件事：${o.ev}。`,`最近發生的事：${o.ev}。`);
 if(o.got)p(6,`我有${o.got}了！`,`我終於有${o.got}了，睡覺也要放在旁邊。`,`拿到${o.got}了。會好好用的。`);
 if(pl)p(5,`今天跟${c}${ACT[pl]}，好好玩。`,`今天和${c}一起${ACT[pl]}，我笑到肚子痛。`,`跟${c}一起${ACT[pl]}。好久沒這樣了，還不錯。`);
 if(o.hug)p(4,`${c}的抱抱香香的。`,`睡覺前${c}有抱我。我說我長大了，可是還是想要抱。`,`${c}突然抱我一下。有點尷尬，但沒有不喜歡。`);
 if(o.mate>1)p(4,`${N}煮的飯有點黑黑的，但是好吃。`,`這幾天都是${N}陪我。${N}講笑話很冷。`,`${N}最近常常在家，話也變多了。`);
 if(m-(s.lastC??m)>=2)p(6,`${c}今天沒有來找我玩。`,`${c}最近很忙。我把想說的話先記下來，才不會忘記。`,`已經好幾天沒有好好講話了。大家都很忙吧。`);
 if(s.fam===2&&s.love<35)p(6,`${c}和${N}講話好大聲。`,`${c}和${N}又吵架了。我把電視開大聲一點。`,'他們又吵了。我戴上耳機，但還是聽得到。');
 else if(s.fam===2&&s.love>78)p(2,`${c}和${N}牽手，我在中間。`,`${c}和${N}今天一直笑，不知道在笑什麼。`,'爸媽感情好到有點噁心。不過很好。');
 if(s.bully)p(8,'','不想去學校。可是不能說。','希望明天可以快點結束。');
 if(s.skin>45)p(5,'','','鏡子裡又多了兩顆。為什麼是我。');
 if(s.lessons.length)p(2,`老師說我${G.LESSONS[s.lessons[0]].n}很棒。`,`${G.LESSONS[pick(s.lessons)].n}今天學了新的，有點難，但我快要會了。`,`${G.LESSONS[pick(s.lessons)].n}練到手痠。好像有進步一點。`);
 if(s.needs.fun>70)p(1,'今天的雲像冰淇淋。','今天營養午餐有布丁，我有兩個！','放學的天空很漂亮，拍了一張沒有傳給任何人。');
 p(.5,'今天有吃飯，有睡覺。','今天沒有特別的事。這樣也很好。','普通的一天。');
 const old=s.dia.slice(0,4).flatMap(d=>d.t);for(const x of L)if(old.includes(x[1]))x[0]-=5;
 const t=L.filter(x=>x[1]).sort((x,y)=>y[0]-x[0]).slice(0,m<72?1:2).map(x=>x[1]);
 s.dia.unshift({m,t,open:m<144?1:0,d:m<144?{me:Math.round(s.bond),mate:s.fam===2?Math.round((s.love+s.pe)/2):-1,h:o.hug>0||o.q?.k==='warm',r:!!(hc||s.bully||o.q?.k==='hurt'),p:pl||'',cl:s.look.cl||0,call:s.call,mn:s.mate||(s.call==='媽媽'?'爸爸':'媽媽'),away:m-(s.lastC??m)>=3||s.job==='over'}:null});
 s.dia.length>30&&(s.dia.length=30);s.mo=null;s.diaNew=true}
// 國中以後日記會上鎖
function diary(s,i,how){const d=s.dia[i];if(!d||d.open)return'';
 if(how==='ask'){if(d.ask)return'已經問過了，尊重孩子的意思。';d.ask=1;if(rnd()<(s.bond-35)/50){d.open=1;G.gain(s,'bond',1);return`${s.name}想了一下，把日記遞給你：「看就看，不准笑。」`}return`${s.name}把日記抱緊：「不要，這是我的。」`}
 if(how==='back'){if(d.back)return'日記好好地放在原位。';d.back=1;G.gain(s,'bond',.8);G.gain(s,'conf',.4);return'你把日記放回原位。隔天，孩子發現它沒被動過。'}
 d.open=1;d.peek=1;if(rnd()<.5){G.gain(s,'bond',-7);G.gain(s,'conf',-1);s.mem.push({m:G.months(s),q:'只是剛好看到你的日記',k:'hurt',said:0});G.log(s,'偷看日記被發現了','ev');return`${s.name}站在門口：「你為什麼偷看？」`}return'你看完，照原本的角度放回去。心裡有點過意不去。'}
/* ---------- 每個遊戲月 ---------- */
function monthly(s){const m=G.months(s);mo(s);if(m<30){s.lastC??=m;s.mo=null;return}
 for(const x of s.mem)if(x.k==='vow'&&!x.said&&m-x.m>=12){x.said=9;G.gain(s,'bond',-1.5);mo(s).vow={q:x.q,ok:-1};G.log(s,`沒有等到你說的「${x.q}」`)}
 if(s.hc&&m-s.hc.m>=10){G.gain(s,'joy',-1);G.gain(s,'bond',-1.2);G.log(s,`${s.name}好像有心事，但後來不說了`);s.hl[s.hc.id]=m;s.hcM=m;s.hc=null}
 if(!s.hc&&m-(s.hcM??-9)>=3&&rnd()<.42){const b=band(m),a=Object.keys(H).filter(k=>H[k].cue[b]&&H[k].if(s,m)&&m-(s.hl[k]??-99)>=(k==='parents'?15:H[k].w>1?9:16));
  if(a.length){let r=rnd()*a.reduce((q,k)=>q+H[k].w,0);const id=a.find(k=>(r-=H[k].w)<0)||a[0];s.hc={id,m,cue:H[id].cue[b],open:false,tr:0}}}
 if(m%2===0)write(s)}
Object.assign(G,{remember,recall,topicOf,choose,heartOf,approach,comfort,diary,monthly,mo,touch})
}
