// 什麼時候能出現什麼：所有選項、對話、事件都先看孩子正在做什麼。
{
const G=globalThis.G,T=G.TOPICS,rnd=Math.random;
/* 孩子的狀態：sleep 睡覺、school 在學校或托育、commute 上學路上、bath 洗澡、eat 吃飯、park 公園、study 寫功課、story 床邊故事、home 在家、away 大學在外 */
function ctx(s,d=G.T(s)){
 const m=G.months(s),b=G.now?.(s)||G.blockAt(s,d),h=d.getHours()+d.getMinutes()/60,we=G.isEnd(d);let x;
 const day=b.i==null?[]:G.daily(s,we),inS=b.k==='class'||day.some((q,i)=>i<b.i&&q.k==='class')&&day.some((q,i)=>i>b.i&&q.k==='class');
 if(b.up)x=m>=216?'away':'home';
 else if(inS&&m<216)x='school';else if(b.k==='sleep')x='sleep';else if(m>=216)x='away';
 else x={commute:'commute',bath:'bath',eat:'eat',milk:'eat',park:'park',study:'study',story:'story'}[b.k]||'home';
 return{x,k:b.k,t:b.t,h,we,m,s,nap:inS&&b.k==='sleep',night:h>=20||h<6,phone:s.own.includes('phone')||m>=216}}
const inn=(c,...a)=>a.includes(c.x),btw=(c,a,b)=>c.h>=a&&c.h<b;
/* ---------- 照顧選項：回傳 {動作:按鈕名稱}，沒有列出的就不出現 ---------- */
function menu(s,c=ctx(s)){const m=c.m,h=c.h,A=G.stageOf(m).act,n=s.needs,o={};
 if(c.x==='sleep'||c.x==='school'&&!(c.phone&&!c.nap))return m>=216?{feed:A.feed}:o;
 if(c.x==='school')return{hug:'傳訊息'};
 if(c.x==='away'){o.feed=A.feed;o.hug=A.hug;if(btw(c,9,21))o.wash=A.wash;if(h>=20||h<5)o.sleep=A.sleep;if(btw(c,9,21)&&c.k!=='class'&&c.k!=='study')o.play=A.play;return o}
 if(c.x!=='bath')o.hug=c.x==='commute'?'牽手走一段':A.hug;if(c.x==='commute')return o;
 const meal=h>=5&&h<10?'早餐':h<14&&h>=10?'午餐':h>=14&&h<17?'點心':h>=17&&h<21?'晚餐':'';
 if(inn(c,'home','eat','study'))o.feed=m<12?A.feed:c.x==='study'?'送點心':c.x==='eat'&&m>=36?'幫忙添飯夾菜':meal?(m<36?'餵':'準備')+meal:m<144?'熱杯牛奶':'煮宵夜';
 if(m<12&&!inn(c,'bath'))o.wash=A.wash;else if(c.x==='bath'&&m<72)o.wash=A.wash;else if(c.x==='home'&&(h>=17&&h<23||n.clean<42))o.wash=A.wash;
 if(c.x==='story')o.sleep=m<72?A.sleep:'關燈說晚安';
 else if(c.x==='home'){if(h>=19.5||h<6)o.sleep=m<12||m>=72&&m<144?A.sleep:m<72?A.sleep:'催早點睡';else if(m<72&&btw(c,12,15.5)||n.rest<42)o.sleep=m<72?'哄午睡':'讓孩子補眠'}
 if(inn(c,'home','park')&&!(m>=36&&(h>=23||h<5))&&!(c.k==='read'&&h>=21))o.play=A.play;
 if(inn(c,'home','eat','study','park')){if(btw(c,8,21))o.doctor='看醫生';else if(n.health<38)o.doctor='掛急診'}
 return o}
const playOK=(s,k,c=ctx(s))=>k==='social'?c.m>=12&&btw(c,8,20):k==='body'?btw(c,7,21):k==='logic'||k==='art'?c.x!=='park'||k==='art':true;
/* 孩子睡著或在學校時，大人能做的事 */
const CH={
 tuck:{n:c=>c.s.kick?'把被子蓋回去':'拉好被角',d:c=>c.s.kick?'約 1 分鐘，不蓋會著涼':'約 1 分鐘',t:0,on:c=>c.x==='sleep'&&c.m<216,f:s=>{if(s.kick){s.kick=0;G.gain(s,'rest',5);G.gain(s,'bond',.8)}else G.gain(s,'rest',2);return''}},
 watch:{n:'看看睡臉',d:'約 5 分鐘，體力加 3',t:0,on:c=>c.x==='sleep'&&c.m<216,f:s=>{G.gain(s,'energy',3);return''}},
 nap:{n:c=>c.night&&c.x==='sleep'?'你也去睡':'趁空檔補眠',d:c=>{if(!(c.night&&c.x==='sleep'))return'30 分鐘，體力加 22';const g=G.morning(c.s);return`睡到早上 ${g.t}，體力加 ${g.e}`},t:1,w:c=>c.night&&c.x==='sleep'?G.morning(c.s).min:30,on:c=>inn(c,'sleep','school'),f:(s,c,w)=>{if(w>30||c.night&&c.x==='sleep'){G.gain(s,'energy',Math.min(75,w/60*9));G.gain(s,'rest',Math.min(60,w/60*7));s.kick=0;return''}G.gain(s,'energy',22);return'躺下去，瞇了半小時'}},
 prep:{n:c=>c.m<12?'洗奶瓶、備奶':c.x==='school'?'先備好晚餐':'準備明天早餐',d:'30 分鐘，體力 4',t:1,e:4,on:c=>inn(c,'sleep','school')&&c.m<216,f:s=>{G.gain(s,'food',18);return'先準備好，等一下就不會手忙腳亂'}},
 tidy:{n:c=>c.m<72?'洗衣、收玩具':'洗衣服、整理家裡',d:'30 分鐘，體力 4',t:1,e:4,on:c=>inn(c,'sleep','school')&&c.m<216,f:s=>{G.gain(s,'clean',18);return'家裡恢復成看得到地板的樣子'}},
 call:{n:'問問老師狀況',d:'約 5 分鐘',t:0,on:c=>c.x==='school'&&c.m<144,f:s=>{const n=s.needs,k=Object.keys(n).sort((a,b)=>n[a]-n[b])[0];G.gain(s,'bond',.2);return s.bully?'老師說：「最近下課時，好像都一個人坐著。」':n[k]>50?'老師說：「今天很好，一直在笑。」':{food:'老師說：「今天飯吃得比較少。」',clean:'老師說：「衣服弄得有點髒。」',rest:'老師說：「上課一直打哈欠。」',fun:'老師說：「今天話比較少。」',health:'老師說：「好像有點不舒服，再觀察看看。」'}[k]}},
 wake:{n:'輕輕叫醒',d:'約 1 分鐘，會少睡一點',t:0,on:c=>c.x==='sleep'&&c.m<216,f:s=>{G.gain(s,'rest',-6);return''}}
};
const chores=(s,c=ctx(s))=>Object.keys(CH).filter(k=>CH[k].on(c)).map(k=>({k,n:typeof CH[k].n==='function'?CH[k].n(c):CH[k].n,d:typeof CH[k].d==='function'?CH[k].d(c):CH[k].d}));
function chore(s,k){const c=ctx(s),q=CH[k];if(!q?.on(c))return{no:'現在不適合做這件事。'};G.clock(s);const u=s.tm.ch??={};
 if(k!=='wake'&&!q.t&&u[k]&&!(k==='tuck'&&s.kick))return{t:k==='call'?'老師說等等再跟你回報。':''};
 if(k==='nap'&&!c.night&&s.energy>85)return{no:'你現在精神很好，睡不著。'};if(q.e&&s.energy<q.e)return{no:'你太累了，先休息一下。'};
 const w=q.w?q.w(c):q.t?30:/watch|call/.test(k)?5:1;G.pass(s,w);if(q.e)G.gain(s,'energy',-q.e);u[k]=1;return{t:q.f(s,c,w),w}}
/* 其他按鈕 */
function can(s,k,c=ctx(s)){const awake=!inn(c,'sleep','school'),work=!c.we&&btw(c,9,17.5);
 return k==='order'?c.m>=12&&c.m<216&&inn(c,'home','eat')&&btw(c,10,21):k==='sitter'?inn(c,'home','eat')&&c.m<144&&btw(c,8,21):k==='skin'?awake&&c.x!=='bath':k==='derm'?awake&&btw(c,9,21):
 k==='rest'||k==='swap'?awake&&c.m<216&&c.x!=='commute'&&!(work&&s.pj!=='none'&&s.care!=='partner'):k==='chat'?!(work&&(s.pj!=='none'&&s.care!=='partner'||s.job==='full'||s.job==='over')):k==='date'?btw(c,17,22)||c.we&&btw(c,10,22):k==='wish'?!inn(c,'sleep','school','bath','commute'):k==='heart'?inn(c,'home','study','story','away')||c.x==='eat'&&c.night:true}
/* 時間表的空檔可以排什麼 */
const freeOK=(k,m,h)=>k==='social'?m>=12&&h>=8&&h<20:k==='sport'?m>=12&&h>=7&&h<20:k==='screen'?m>=24&&h<22:k==='logic'||k==='art'?m>=6:true;
/* ---------- 對話 ---------- */
const talkable=c=>!(c.x==='sleep'||c.x==='school'&&!(c.phone&&!c.nap));
const sch=c=>c.m>=72||['pubinf','pubkid','prikid'].includes(c.s.care),HM=['home'],R={ // 句子開頭: 條件
 '哇——（半夜':c=>c.h>=22||c.h<5,'（打了一個大大':c=>c.x!=='eat','嗯嘛！嗯嘛':c=>c.x!=='eat'&&c.s.needs.food<80,'（睜開眼睛':c=>c.h<8,'起床！起床':c=>c.h<8,'我要穿這個':c=>c.x!=='eat','我今天可以不要去上學':c=>!c.we&&sch(c),
 '再五分鐘':c=>c.h<8&&c.x!=='commute'&&c.x!=='school','我找不到聯絡簿':c=>c.x!=='commute'&&!c.we,'今天早餐可以':c=>inn(c,'home','eat'),'蟲蟲':c=>c.x==='park','（盯著地上的影子':c=>inn(c,'park','home'),'我的！這是我的':c=>inn(c,'park','home'),
 '你看，我蓋了一間':c=>c.x==='home'&&inn({x:c.k},'logic','play','art'),'可以再玩一次':c=>c.x==='park'||c.x==='home'&&inn({x:c.k},'play','logic','sport','social','family'),'我可以幫忙做家事':c=>c.x==='home','（傳訊息）中午':c=>inn(c,'school','away')&&btw(c,11,14),
 '噗嚕噗嚕':c=>c.x==='eat','我不要吃綠綠':c=>c.x==='eat','爸爸媽媽，回來了':c=>c.x!=='bath'&&!c.we&&inn({x:c.s.job},'full','over','part'),'今天我有吃完飯':c=>sch(c),'我可以幫你煮飯':c=>c.x==='home'&&c.h<19,'今天的數學好難':c=>inn(c,'study','home'),
 '你今天上班累不累':c=>c.s.job!=='none'&&!c.we,'我回來了。':c=>!c.we&&c.x==='home'&&c.h>=16.5,'今天晚餐我來煮':c=>c.x==='home'&&c.h<18.5,'下班的路上':c=>c.x==='away'&&!c.we&&c.h>=17,'再一本！':c=>inn(c,'story','home'),'你睡了嗎':c=>c.x==='home'&&c.h>=21,
 '再滑一下就睡':c=>c.phone&&c.x==='home'&&c.h>=21,'（深夜訊息）':c=>c.x==='away'&&(c.h>=22||c.h<3),'我這週末不回家':c=>c.x==='away'&&!c.we,'為什麼天空是藍色':c=>btw(c,6,18)&&c.x!=='bath','我自己穿鞋鞋':c=>inn(c,'home','commute','park')&&btw(c,6,19),
 '今天小明把我的':c=>sch(c)&&!c.we&&c.h>=16,'我不敢上台':c=>!c.we||c.h>=16,'這次段考我進步':c=>!c.we&&c.h>=16,'你不要一直問':c=>inn(c,'home','study','eat'),'明天要考試':c=>inn(c,'home','study'),'你年輕的時候':c=>!inn(c,'school','commute'),'你會一直都在':c=>c.x!=='bath','黑黑的，我怕':c=>inn(c,'home','story'),
 '如果人會飛':c=>c.x!=='school','今天最開心':c=>c.x!=='bath','我長大一定要':c=>inn(c,'home','study','eat'),'我不知道以後要做':c=>inn(c,'home','study','eat','away')};
// 依活動補充的話題：[起, 迄, 說, 回應, 時段, 平日, 狀態]
const X=(a,b,q,r,x)=>T.push([a,b,q,r,undefined,0,x]);
X(0,12,'（在水裡啪啪拍）',[['水花飛起來了！',{joy:2,bond:1},'（笑到打嗝）'],['小手手洗一洗，小腳腳洗一洗',{lang:.8,bond:1},'（乖乖伸出一隻腳）'],['不要動，很滑',{dis:.5,joy:-.5},'（扁起嘴巴）']],['bath']);
X(12,72,'泡泡好大！是大象泡泡！',[['大象要去哪裡呢？',{cur:2,lang:.8},'要去海邊，找鯨魚玩！'],['我也來吹一個',{joy:2,bond:1.5},'哇！你的是小貓泡泡！'],['快點洗，水要冷了',{dis:.5,joy:-1},'再玩一下下嘛。']],['bath']);
X(72,216,'（隔著浴室門）毛巾忘記拿了！',[['來了，掛在門把上',{bond:2},'謝謝——！'],['下次先檢查三樣：毛巾、睡衣、內衣',{dis:2},'好啦，毛巾、睡衣、內衣。'],['每次都這樣',{bond:-1,conf:-1},'……對不起嘛。']],['bath']);
X(0,12,'（咕嚕咕嚕，眼睛一直看著你）',[['慢慢喝，不急',{bond:2},'（小手搭在你的手指上）'],['好喝嗎？喝完要拍嗝喔',{lang:.6,bond:1},'（嗝！自己嚇了一跳）'],['快點喝完',{joy:-1},'（嗆到，咳了兩聲）']],['eat']);
X(36,144,'我可以把紅蘿蔔給你嗎？',[['吃一塊，剩下的我們交換',{dis:1,bond:1.5},'成交！我要換玉米。'],['紅蘿蔔今天是什麼味道？',{cur:2,lang:.6},'嗯……有一點甜，像土裡的糖。'],['不准挑食',{dis:1,joy:-1},'（把紅蘿蔔藏在飯下面）']],['eat']);
X(144,216,'這個還有嗎？我還吃得下。',[['有，幫你留了一碗',{bond:2,joy:1},'你怎麼知道我會要！'],['自己去盛，順便幫我添一點',{dis:1,emp:1},'好，要多少？'],['吃這麼多會胖',{conf:-3,joy:-1},'（放下筷子）我吃飽了。']],['eat']);
X(12,72,'你看我！我要溜下去了！',[['我在下面接你！',{bond:2,conf:1.5},'咻——！再一次！'],['你自己爬上去的耶',{conf:3},'對！我不怕高！'],['下來，危險',{conf:-1.5,cur:-1},'（慢慢爬下來）']],['park']);
X(72,264,'這裡的風好舒服，可以多待一下嗎？',[['好，我們坐到太陽下山',{bond:2.5,joy:1},'那朵雲像不像一隻狗？'],['再走一圈就回家',{dis:1,joy:1},'那走大圈的。'],['回去還有事，走了',{joy:-1.5},'喔，好吧。']],['park']);
X(12,72,'牽手手！我要走紅色的磚頭！',[['好，灰色的是河，不能踩',{cur:1.5,joy:2},'小心！有鱷魚！'],['牽好，過馬路要看左邊右邊',{dis:2,bond:1},'左邊，右邊，沒有車車！'],['走快一點，要遲到了',{joy:-1},'（被拉著小跑步）']],['commute']);
X(72,144,'到校門口就好，不要牽進去喔。',[['好，那在轉角先抱一個',{bond:2.5},'快點快點，沒有人看到。'],['你可以自己走進去，很棒',{conf:3},'（回頭揮了兩次手）'],['跟爸媽牽手很丟臉嗎？',{bond:-1.5},'不是啦……']],['commute']);
X(144,216,'（戴著一邊耳機）我走囉。',[['路上小心，傘在門邊',{bond:1.5,dis:.5},'（退回來拿了傘）'],['今天也加油',{joy:1,bond:1.5},'你也是。'],['耳機拿下來，我在跟你說話',{bond:-1.5,dis:.5},'……我要遲到了。']],['commute']);
X(72,216,'這題我想了很久，你可以看一下嗎？',[['你先說說看，想到哪裡了？',{logic:1.2,conf:1.5},'我覺得要先……啊，我知道了！'],['我也不太會，我們一起查',{cur:2,bond:2},'原來大人也有不會的。'],['上課沒在聽嗎？',{conf:-3},'（用橡皮擦把算式全擦掉）']],['study']);
X(0,36,'（抱著書，指指圖上的月亮）',[['月亮說，晚安',{lang:1,bond:1.5},'（對著書揮揮手）'],['窗外也有一個，你看',{cur:2},'（看看書，又看看窗外）'],['翻快一點，要睡了',{joy:-1},'（按住那一頁不放）']],['story']);
X(36,216,'今天可以換我唸給你聽嗎？',[['好啊，我閉上眼睛聽',{conf:2.5,lang:1},'不可以真的睡著喔。'],['我們一人唸一頁',{bond:2.5,lang:.8},'那壞人的聲音給你唸。'],['很晚了，下次',{joy:-1.5},'……好，晚安。']],['story']);
X(0,12,'（伸手抓你的鼻子）',[['抓到鼻子了，叭叭！',{joy:2,bond:1},'（笑得整個人往後仰）'],['這是鼻子，那你的在哪裡？',{lang:.8,cur:1},'（摸摸自己的臉）'],['會痛，不可以',{dis:.5},'（手停在半空中）']],['home']);
X(12,72,'你當小寶寶，我當大人！',[['大人，我肚子餓餓',{joy:2.5,emp:1},'來，吃飯飯，不可以挑食喔！'],['大人都要做什麼？',{cur:2,lang:.8},'要滑手機，還要說等一下。'],['我很忙，自己玩',{bond:-1.5},'（跟布娃娃說：你當小寶寶。）']],['home']);
X(72,144,'我想到一個發明，會自動寫功課的筆！',[['那支筆會不會也有不想寫的時候？',{cur:3,joy:1},'那要再發明一支筆幫它寫。'],['畫出來，我們研究看看',{logic:.8,cur:2},'這裡是電池，這裡是大腦。'],['先把自己的功課寫完',{dis:1,joy:-1},'所以才要發明啊……']],['home']);
X(144,216,'你聽這首歌，我最近一直在聽。',[['（戴上一邊耳機）副歌很好聽',{bond:3},'對吧！還有另外一首。'],['你喜歡它哪裡？',{emp:1,music:.8},'歌詞好像在寫我們班的事。'],['這什麼，吵死了',{bond:-2.5},'算了，你不懂。']],['home']);
X(200,264,'（傳來一張照片）我自己煮的。',[['看起來比我煮的還好吃',{conf:2.5,joy:1},'騙人，不過謝謝。'],['鍋子有沒有洗？',{dis:1},'……等一下就洗。'],['怎麼沒有放蔬菜',{joy:-1},'蔥算不算？']],['away']);
X(200,264,'最近有點想家。',[['這裡一直都是你的家',{bond:3},'嗯。我下禮拜回去。'],['現在打給你好嗎？',{bond:2.5,emp:1},'（電話響了一聲就接起來）'],['都這麼大了，要獨立',{conf:-1,bond:-1.5},'好，我知道。']],['away']);
X(126,216,'（傳訊息）今天體育課超累。',[['晚上煮你喜歡的',{bond:2,joy:1},'（傳來一個跪謝的貼圖）'],['多喝水',{bond:.5},'（傳來一張空水壺的照片）'],['上課不要玩手機',{dis:1.5,bond:-1},'現在是下課！']],['school']);
X(126,216,'（傳訊息）放學想跟同學去吃冰，可以嗎？',[['可以，六點前到家',{conf:1.5,dis:1},'收到！我幫你帶一碗。'],['跟誰去？玩得開心',{bond:1.5,joy:1},'阿哲他們。謝謝！'],['不行，直接回家',{dis:.5,bond:-2},'（已讀）']],['school']);
const rule=T.map(t=>{const k=Object.keys(R).find(k=>t[2].startsWith(k));return k?R[k]:null});
function topicFit(s,t,c=ctx(s)){if(!talkable(c))return false;if(t[6])return t[6].includes(c.x);const r=rule[T.indexOf(t)];if(r&&!r(c))return false;
 if(c.x==='school')return t[2].startsWith('（傳訊息）');if(c.x==='commute')return t[4]==='am'||!!r;return c.x==='away'?t[0]>=140&&t[4]!=='am'&&!/今天看起來|我回來了|別弄/.test(t[2]):true}
// 孩子睡著時，只能輕聲說
const W=[['晚安，做個好夢',{bond:1.5,joy:.5}],['今天辛苦了',{bond:1.5}],['謝謝你當我的孩子',{bond:2}],['今天對你太兇了，對不起',{bond:1.5,emp:.5}],['明天見',{joy:.8}],['你又長大了一點',{bond:1.5}]],WR=['（翻了個身，嘴角動了一下）','（呼……呼……）','（手指輕輕握了一下）','（好像聽到了，眉頭鬆開了）'];
const whispers=s=>{const i=(s.wh||0)%W.length;return[0,1,2].map(k=>W[(i+k)%W.length])};
function whisper(s,i){const w=whispers(s)[i];s.wh=(s.wh||0)+3;return[w[0],w[1],WR[Math.floor(rnd()*WR.length)]]}
/* ---------- 事件 ---------- */
const aw=c=>!inn(c,'sleep','school'),hs=c=>inn(c,'home','study','eat'),nt=c=>c.x==='sleep'&&(c.h>=20.5||c.h<6);
const E={fever:nt,quake:c=>nt(c)&&c.m<216,fall1:c=>c.x==='sleep'||c.x==='home',teeth:c=>hs(c),sitter:c=>!c.we&&btw(c,6,9),fridge:c=>c.x!=='commute',trip:c=>!c.we&&btw(c,9,20)&&c.x!=='sleep',store:c=>c.x==='park'||c.x==='home'&&btw(c,10,20),vase:c=>inn(c,'park','home')&&btw(c,8,18),shoes:c=>hs(c)&&c.h>=16,exam:c=>hs(c)&&c.h>=16,
 alone:c=>!c.we&&btw(c,9,20)&&c.x!=='sleep',contest:c=>!c.we&&btw(c,9,20)&&c.x!=='sleep',quit:c=>hs(c)&&btw(c,9,20),door:c=>hs(c)&&btw(c,17,22),work:c=>aw(c)&&btw(c,10,22),m_money:c=>c.x==='home'&&c.h>=17,m_tired:c=>nt(c)&&c.h>=21,m_bday:c=>hs(c),m_job:c=>aw(c)&&btw(c,17,22),fall2:c=>c.x==='home'&&btw(c,7,21),fall3:c=>c.x==='park',fall4:c=>c.x==='home'&&btw(c,16,21),
 lost:c=>c.x==='park'||c.we&&c.x==='home'&&btw(c,9,19),bully:c=>hs(c)&&c.h>=16,rough:c=>!c.we&&btw(c,9,20)&&c.x!=='sleep',bully2:c=>btw(c,9,21)&&c.x!=='sleep',bully3:c=>btw(c,9,21)&&c.x!=='sleep',bully4:c=>aw(c),bully5:c=>aw(c),dream:aw,uni:aw};
// 睡覺時的突發狀況，都從命運卡翻出來
G.EVENTS.push(
 {id:'n_dream',from:20,to:130,gap:20,t:'做惡夢了',b:'孩子突然坐起來，滿臉眼淚，抓著你的手不放。',c:[['抱著，等心跳慢下來',{bond:3,joy:1,energy:-5},'十分鐘後，又在你懷裡睡著了。'],['一起幫惡夢想一個好笑的結局',{cur:1.5,bond:2,energy:-5},'大怪獸最後踩到香蕉皮，滑倒了。'],['說「只是夢，快睡」',{bond:-1,rest:-8},'燈關了，孩子睜著眼睛很久。']]},
 {id:'n_wet',from:28,to:84,gap:20,t:'尿床了',b:'半夜摸到一片濕，孩子醒來小聲說：「不是我。」',c:[['沒關係，換好就好',{conf:2,bond:2,energy:-5,clean:-5},'孩子自己把濕的睡衣拿去洗衣籃。'],['睡前記得去廁所',{dis:1,energy:-4,clean:-5},'隔天起，睡前多了一個步驟。'],['都幾歲了還尿床',{conf:-3,clean:-8},'孩子低著頭，把棉被蓋得緊緊的。']]},
 {id:'n_dark',from:3,to:215,gap:40,t:'半夜停電',b:'冷氣停了，四周全黑。遠處有人喊了一聲「停電了」。',c:[['拿手電筒去看看孩子',{bond:1.5,energy:-4},'孩子睡得很熟，什麼都不知道。'],['開窗通風，等電來',{rest:-5,energy:-3},'一小時後，冷氣自己開始運轉。']]},
 {id:'n_bite',from:4,to:215,gap:30,t:'蚊子來了',b:'耳邊嗡的一聲。孩子在睡夢中抓著手臂。',c:[['開燈抓蚊子',{energy:-6,health:1},'追了二十分鐘，終於抓到。'],['掛上蚊帳',{money:-600,rest:4},'從此一夜好眠。'],['繼續睡',{health:-3,rest:-5},'早上起來，手上腫了三個包。']]},
 {id:'n_tummy',from:30,to:200,gap:36,t:'半夜肚子痛',b:'孩子抱著肚子走到你床邊，臉色有點白。',c:[['掛急診',{money:-1500,health:14,energy:-12,bond:2},'醫生說是腸胃炎，吃清淡一點就好。'],['熱敷，陪著觀察',{health:4,energy:-8,bond:2.5},'上完廁所好多了，靠著你睡著。'],['喝點水，去睡',{health:-10,bond:-1.5},'後來又起來了兩次。']]},
 {id:'n_cry',from:0,to:20,gap:8,t:'突然大哭',b:'不餓，也沒尿濕，就是一直哭。',c:[['直直抱著，拍背走一走',{bond:2.5,energy:-7},'打了一個好大的嗝，然後就睡著了。'],['開白噪音，輕輕搖',{energy:-4,rest:4},'沙沙聲中，哭聲越來越小。'],['讓寶寶自己哭一下',{bond:-1.5,rest:-6},'哭了半小時，聲音都啞了。']]});
for(const k of['n_dream','n_wet','n_dark','n_bite','n_tummy','n_cry'])E[k]=nt;
const eventFit=(s,id=s.event?.id,c=ctx(s))=>!!id&&(s.event?.id===id&&s.event.o||(E[id]?E[id](c):aw(c)));
/* 機會與命運：睡覺時只出現大人在家會遇到的 */
const CN=['發票中獎了','發票中四獎','發票中二獎！','二手用品賣出去了','接到一筆臨時案子','手機摔到地上','家裡水管漏水','白衣服染成粉紅色','電費帳單變貴了','所得稅退稅'];
function cardFit(s,i,c=ctx(s)){const t=G.CARDS[i]?.[1];if(!t)return false;if(inn(c,'sleep')||c.h>=22||c.h<6)return CN.includes(t);
 return t==='颱風假'?c.x==='home'&&btw(c,8,20):t==='尾牙抽中獎金'?btw(c,17,22):t==='抽中親子餐廳招待券'?aw(c)&&btw(c,10,20):t==='超速罰單'?btw(c,7,20):t==='全家輪流感冒'||t==='忘記帶鑰匙'?aw(c)&&c.x!=='bath':true}
Object.assign(G,{ctx,menu,playOK,chores,chore,can,freeOK,talkable,topicFit,whispers,whisper,eventFit,cardFit})
}
