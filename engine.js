// 遊戲規則與數值（不碰畫面，可單獨測試）
{
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const HOUR=36e5;
// 每個遊戲月等於幾個真實小時
const SPEED={fast:{h:.64,name:'快（約 1 週養大）'},std:{h:2.5,name:'標準（約 4 週養大）'},slow:{h:5,name:'慢（約 8 週養大）'}};
const END=264, AWAY=24;
const NEEDS={food:'飽足',clean:'清爽',rest:'睡眠',fun:'開心',health:'健康'};
const TRAITS={conf:'自信',emp:'同理心',cur:'好奇心',dis:'自律',joy:'開朗'};
const SKILLS={body:'體能',music:'音樂',art:'美感',logic:'邏輯',lang:'語言',social:'社交'};
const CAREERS={
 pilot:{n:'機師',sk:{logic:.5,body:.5},tr:'dis',d:'邏輯、體能、自律'},
 pianist:{n:'鋼琴家',sk:{music:.8,art:.2},tr:'dis',d:'音樂、美感、自律'},
 doctor:{n:'醫師',sk:{logic:.6,lang:.4},tr:'emp',d:'邏輯、語言、同理心'},
 chef:{n:'廚師',sk:{art:.6,body:.4},tr:'cur',d:'美感、體能、好奇心'},
 athlete:{n:'運動選手',sk:{body:.8,social:.2},tr:'conf',d:'體能、社交、自信'},
 painter:{n:'插畫家',sk:{art:.8,lang:.2},tr:'cur',d:'美感、語言、好奇心'},
 scientist:{n:'科學家',sk:{logic:.8,lang:.2},tr:'cur',d:'邏輯、語言、好奇心'},
 teacher:{n:'老師',sk:{lang:.5,social:.5},tr:'emp',d:'語言、社交、同理心'},
 singer:{n:'歌手',sk:{music:.6,social:.4},tr:'conf',d:'音樂、社交、自信'}
};
const JOBS={
 none:{n:'全職爸媽',pay:0,en:4,bond:.3,home:1,d:'沒有薪水，時間都給家裡'},
 part:{n:'兼職',pay:19000,en:-6,bond:.1,home:1,d:'半天班，可以自己顧'},
 free:{n:'在家接案',pay:29000,en:-20,bond:0,home:1,d:'能自己顧，但很容易累'},
 full:{n:'正職上班',pay:43000,en:-14,bond:-.1,home:0,d:'收入穩定，白天要有人顧'},
 over:{n:'加班衝刺',pay:51000,en:-32,bond:-.7,home:0,d:'賺最多，陪伴最少'}
};
// from/to 為適用月齡；fee 為每月費用；floor 為照顧者會幫忙維持的需求底線
const CARE={
 self:{n:'自己顧',from:0,to:144,fee:0,floor:28,en:-12,bond:.7,g:{joy:.05},d:'最親密，也最累；不能搭配正職或加班'},
 partner:{n:'伴侶顧',from:0,to:144,fee:0,floor:42,en:0,bond:.3,g:{joy:.04},d:'伴侶離職在家，家裡少一份薪水',fam:2},
 grand:{n:'阿公阿嬤顧',from:0,to:144,fee:8000,floor:46,en:-2,bond:.1,g:{emp:.06,dis:-.06},d:'給長輩補貼，疼孫但比較寵'},
 pubinf:{n:'公設托嬰',from:2,to:36,fee:13000,floor:44,en:-3,bond:0,g:{social:.12,dis:.03},d:'每月有托育補助 $7,000，早一點過團體生活'},
 nanny:{n:'到宅保母',from:0,to:36,fee:22000,floor:55,en:2,bond:-.05,g:{lang:.1,joy:.03},d:'準公共保母，每月有托育補助 $13,000，一對一'},
 allday:{n:'全日保母',from:0,to:36,fee:38000,floor:62,en:16,bond:-.6,g:{lang:.06},d:'有托育補助 $13,000，晚上也帶，但會變生疏'},
 pubkid:{n:'公立幼兒園',from:36,to:72,fee:1000,floor:42,en:-5,bond:.1,g:{social:.2,dis:.06,lang:.1},d:'每月自付最多 $1,000，下午四點就要接'},
 prikid:{n:'私立幼兒園',from:36,to:72,fee:13500,floor:50,en:0,bond:0,g:{social:.2,lang:.2,art:.08},d:'可延長托育，課程比較多'},
 school:{n:'學校課後班',from:72,to:144,fee:2800,floor:44,en:-3,bond:.05,g:{social:.14,dis:.04},d:'留在學校寫作業、跟同學玩'},
 cram:{n:'安親班',from:72,to:144,fee:9500,floor:50,en:3,bond:-.1,g:{logic:.18,lang:.12,joy:-.06},d:'盯功課、供晚餐，玩的時間比較少'},
 key:{n:'自己帶鑰匙回家',from:120,to:999,fee:0,floor:36,en:2,bond:0,g:{dis:.05,conf:.05},d:'練習獨立，晚餐要記得留'},
 study:{n:'晚自習與補習',from:144,to:216,fee:6500,floor:44,en:2,bond:-.1,g:{logic:.22,lang:.16,joy:-.07},d:'成績會進步，也比較悶'}
};
const LESSONS={
 read:{n:'親子共讀',from:0,to:96,fee:400,g:{lang:.8},t:{cur:.06}},
 move:{n:'親子律動',from:3,to:48,fee:1200,g:{body:.6,music:.3},t:{joy:.05}},
 swim:{n:'游泳',from:36,to:999,fee:2400,g:{body:1},t:{conf:.04}},
 paint:{n:'畫畫',from:36,to:999,fee:2000,g:{art:1},t:{cur:.05}},
 piano:{n:'鋼琴',from:48,to:999,fee:3200,g:{music:1.05},t:{dis:.06},tool:'piano'},
 eng:{n:'外語',from:48,to:999,fee:4200,g:{lang:1},t:{conf:.03}},
 code:{n:'積木與程式',from:60,to:999,fee:3600,g:{logic:1.05},t:{cur:.06}},
 ball:{n:'足球隊',from:72,to:999,fee:1800,g:{body:.7,social:.6},t:{conf:.05}},
 cook:{n:'小廚房',from:72,to:999,fee:2200,g:{art:.7,body:.2},t:{cur:.06}},
 choir:{n:'合唱團',from:84,to:999,fee:1000,g:{music:.7,social:.5},t:{emp:.05}},
 drama:{n:'戲劇',from:96,to:999,fee:2200,g:{social:.7,lang:.5},t:{conf:.06}},
 sci:{n:'科學營',from:96,to:999,fee:3000,g:{logic:.9,lang:.2},t:{cur:.07}},
 fly:{n:'飛行模擬課',from:144,to:999,fee:6000,g:{logic:.8,body:.6},t:{dis:.07},tool:'stick'},
 help:{n:'志工服務',from:144,to:999,fee:0,g:{social:.6},t:{emp:.09}}
};
const ITEMS={
 books:{n:'繪本書櫃',p:3600,d:'共讀效果增加三成',les:'read',from:0},
 stroller:{n:'嬰兒推車',p:6500,d:'出門散步，抱抱更有效',from:0,to:48},
 easel:{n:'畫架',p:2800,d:'畫畫效果增加三成',les:'paint',from:36},
 bike:{n:'腳踏車',p:4200,d:'游泳與足球效果增加三成',les:'swim ball',from:48},
 piano:{n:'直立鋼琴',p:46000,d:'鋼琴課效果增加三成',les:'piano',from:48},
 desk:{n:'書桌與檯燈',p:7800,d:'程式與科學效果增加三成',les:'code sci',from:72},
 stick:{n:'飛行搖桿',p:8800,d:'飛行課效果增加三成',les:'fly',from:120}
};
const PLAY={
 body:{n:'跑跑跳跳'},music:{n:'一起唱歌'},art:{n:'塗鴉'},logic:{n:'玩積木'},lang:{n:'說故事'},social:{n:'找朋友玩'}
};
// 隨機事件：eff 可含 money、energy、needs、traits、skills、bond
const EVENTS=[
 {id:'fever',from:0,to:84,t:'半夜發燒了',b:'額頭燙燙的，一直哭著要你抱。',c:[['掛急診',{money:-1500,energy:-12,health:22,bond:2},'醫生說是病毒感染，回家多休息。'],['先在家觀察',{energy:-8,health:-12},'撐到天亮才退燒，兩個人都累壞了。']]},
 {id:'teeth',from:5,to:14,t:'長牙不舒服',b:'口水流個不停，抓到什麼都咬。',c:[['買固齒器',{money:-450,joy:1,fun:8},'咬得很滿意。'],['冰毛巾給寶寶咬',{energy:-3,fun:4},'省錢又有效。']]},
 {id:'sitter',from:2,to:72,t:'照顧的人臨時請假',b:'一早收到訊息，今天沒有人能幫忙。',if:s=>!['self','partner','key'].includes(s.care),c:[['請假在家陪',{money:-1500,bond:3,energy:-4},'意外多了一整天的相處。'],['找臨時托育',{money:-2000,joy:-1},'孩子有點怕生，但還是撐過去了。']]},
 {id:'fridge',gap:90,from:1,to:260,t:'冰箱壞了',b:'副食品和一週的菜都要退冰了。',c:[['買新的',{money:-16000},'安靜又省電。'],['找二手的',{money:-5000,energy:-6},'有點吵，但能用。']]},
 {id:'trip',gap:50,from:3,to:230,t:'公司要你出差兩週',b:'主管說這趟很重要，有出差津貼。',if:s=>s.job==='full'||s.job==='over',c:[['接下來',{money:14000,energy:-10,bond:-4},'每晚都用視訊說晚安。'],['婉拒',{bond:2},'孩子不知道你放棄了什麼，只知道你在。']]},
 {id:'store',from:22,to:60,t:'在賣場地上打滾',b:'想要一台玩具車，哭到全店都在看。',c:[['蹲下來說出孩子的感受',{energy:-5,emp:2,dis:1,bond:1},'哭了十分鐘，然後牽著你的手走出去。'],['買給他，先安靜再說',{money:-690,joy:1,dis:-2},'笑了，也記住這招有用。'],['大聲喝止',{conf:-2,dis:1,joy:-1},'瞬間安靜，但回家路上都沒說話。']]},
 {id:'vase',from:54,to:130,t:'打破鄰居的花盆',b:'球飛過圍牆，然後是一聲脆響。',c:[['陪著一起去道歉',{money:-800,emp:2,conf:1,dis:1},'鄰居收下道歉，還多送了一顆橘子。'],['罵一頓，自己去賠',{money:-800,conf:-2,joy:-1},'孩子躲在房間裡聽你出門。'],['裝作沒看到',{emp:-2,dis:-1},'孩子看著你，好像學到了什麼。']]},
 {id:'shoes',from:96,to:190,t:'同學都有新球鞋',b:'一雙三千多，孩子說只有自己沒有。',c:[['買一雙',{money:-3200,joy:2,dis:-1},'隔天穿去學校，走路有風。'],['一起存錢，各出一半',{money:-1600,dis:2,conf:1},'兩個月後買到，擦得特別乾淨。'],['說明家裡的狀況',{emp:2,joy:-1},'孩子點點頭，後來再也沒提。']]},
 {id:'exam',from:90,to:215,t:'考卷被揉成一團',b:'書包底層有一張 52 分的考卷。',c:[['一起看錯在哪裡',{energy:-6,logic:1.5,conf:1,bond:1},'原來是看錯題目。'],['處罰，禁玩一週',{dis:2,joy:-2,conf:-1,bond:-2},'下次考了 70 分，但沒有主動拿給你看。'],['先問孩子還好嗎',{emp:1,bond:3,joy:1},'孩子哭了，說自己其實很努力。']]},
 {id:'alone',from:80,to:190,t:'午餐一個人吃',b:'老師說，最近孩子在班上好像被排擠。',c:[['約老師談，也聽孩子說',{energy:-8,bond:3,conf:1,social:1},'事情慢慢變好，花了一個多月。'],['邀同學來家裡玩',{money:-900,social:2,joy:1},'兩個同學來了，吵翻整個客廳。'],['叫孩子不要在意',{conf:-2,joy:-1},'孩子說好，之後就不太講學校的事了。']]},
 {id:'contest',from:72,to:215,t:'老師推薦參加比賽',b:'報名費加交通大約三千元。',if:s=>s.lessons.length>0,c:[['報名，陪著去',{money:-3000,energy:-8,conf:2,lessonUp:2.5,bond:1},'沒有得名，但在台上站得很穩。'],['讓孩子自己決定',{conf:2,cur:1},'想了三天，說下次再試。']]},
 {id:'quit',from:80,to:200,t:'不想去上才藝課',b:'書包背好了，人卻坐在玄關不動。',if:s=>s.lessons.length>1,c:[['休息一次，聽聽原因',{bond:2,joy:2,rest:15},'原來只是太累了。'],['說好了就要做到',{dis:2,joy:-2},'還是去了，一路都沒說話。'],['停掉最近加的那門課',{drop:1,joy:2,dis:-1},'孩子鬆了一口氣。']]},
 {id:'door',from:150,to:215,t:'房門關起來了',b:'叫吃飯沒有回應，門上貼了「請敲門」。',c:[['敲門，把飯放在門口',{bond:3,emp:1},'半小時後，空碗自己出現在水槽裡。'],['直接開門進去',{bond:-4,conf:-1},'大吵了一架。'],['傳一則好笑的訊息',{bond:2,joy:1},'門後面傳來忍不住的笑聲。']]},
 {id:'work',from:192,to:250,t:'想去打工',b:'巷口飲料店在徵人，時薪還可以。',c:[['支持，提醒注意安全',{conf:2,dis:1,social:2,money:3000},'第一份薪水，請你喝了一杯。'],['希望先專心讀書',{logic:1.5,bond:-1},'嘆了口氣，還是回去念書。']]},
 // 伴侶
 {id:'m_money',from:2,to:250,gap:60,if:s=>s.fam===2,t:'為了錢吵起來',b:'帳單攤在桌上，兩個人聲音越來越大。孩子站在門邊看。',c:[['停下來，一起重新排預算',{love:5,bond:1,dis:.6},'算到最後，兩個人都笑了。'],['跟孩子說「我們會和好」',{love:2,emp:1.5,bond:1.5},'孩子把你們的手拉在一起。'],['冷戰',{love:-10,joy:-2},'家裡安靜了整整一週。']]},
 {id:'m_tired',from:0,to:120,gap:50,if:s=>s.fam===2,t:'伴侶說：「我真的好累」',b:'晚上十一點，對方坐在廚房地板上。',c:[['今晚都我來，你去睡',{love:6,pe:28,energy:-16},'隔天早上，桌上有一杯幫你泡好的咖啡。'],['排一張輪班表',{love:3,dis:.5,pe:8},'週一三五你，二四六對方，週日一起。'],['我也很累啊',{love:-6},'對方沒有再說話。']]},
 {id:'m_bday',from:1,to:260,gap:70,if:s=>s.fam===2,t:'伴侶的生日快到了',b:'孩子神秘兮兮地說，要準備驚喜。',c:[['一起做蛋糕',{money:-450,love:7,bond:2,art:.6},'蛋糕歪一邊，對方卻拍了二十張照片。'],['訂餐廳慶祝',{money:-3200,love:8,joy:1},'三個人都吃得很撐。'],['太忙了，下次再說',{love:-7},'那天晚上，對方自己買了一塊小蛋糕。']]},
 {id:'m_job',from:6,to:220,gap:80,if:s=>s.fam===2&&s.pj==='full',t:'伴侶有升遷機會',b:'加薪不少，但會常常加班。對方想聽聽你的想法。',c:[['支持，家裡我多扛一點',{love:5,money:9000,energy:-8,mj:'over'},'對方抱了你很久。'],['先維持現在的步調',{love:2,pe:6},'「其實我也這麼想。」']]},
 // 跌倒受傷：依年齡有不同狀況
 {id:'fall1',from:4,to:12,t:'從床邊滾下來了',b:'咚的一聲，接著是響亮的哭聲。額頭紅了一塊。',c:[['抱起來，送醫檢查',{money:-1200,health:-4,energy:-8,bond:2},'醫生檢查後說沒事，教你回家觀察兩天。'],['冰敷，在家密切觀察',{health:-8,energy:-6,bond:1},'盯了一整晚，精神和胃口都正常。'],['加裝床圍和軟墊',{money:-2800,health:-6,joy:1},'從此滾來滾去都不怕。']]},
 {id:'fall2',from:12,to:42,t:'跑太快，撞到桌角',b:'嘴唇流血了，孩子嚇得說不出話。',c:[['先安撫，再帶去看牙醫',{money:-900,health:-5,bond:3,emp:1},'牙齒沒事，還拿到一張貼紙。'],['說「不痛不痛，不要哭」',{health:-9,conf:-1},'忍著眼淚，把臉埋進枕頭。'],['買防撞條，把家裡貼一圈',{money:-600,health:-6,cur:1},'可以放心探險了。']]},
 {id:'fall3',from:48,to:132,t:'在公園摔傷了',b:'從溜滑梯旁跌下來，手腕腫起來，一碰就痛。',c:[['去醫院照 X 光',{money:-2600,energy:-8,health:-10,bond:2},'輕微骨裂，打上石膏，全班都來簽名。'],['先冰敷看看',{health:-20,bond:-1},'隔天更腫，還是去了醫院。'],['稱讚孩子忍痛很勇敢，再去看診',{money:-2600,health:-10,conf:2,bond:1},'一路上講了三次自己怎麼摔的。']]},
 {id:'fall4',from:138,to:225,t:'打球扭傷腳踝',b:'被同學攙著回來，還說自己沒事。',c:[['看復健科，休息兩週',{money:-3200,health:-8,dis:1},'乖乖做完復健，好得很完整。'],['讓孩子自己判斷',{health:-16,conf:1},'跛了一個禮拜才肯說很痛。']]},
 {id:'lost',from:30,to:72,t:'在市場走散了',b:'一回頭，孩子不見了。三分鐘像三年。',c:[['找到後先緊緊抱住',{energy:-10,bond:3,joy:1},'原來一直站在魚攤前面等你。'],['一起練習走散怎麼辦',{energy:-10,dis:2,conf:2},'背熟了你的電話號碼。'],['當街大罵',{energy:-10,conf:-2,bond:-2},'哭得比走散時還大聲。']]},
 {id:'quake',gap:90,from:24,to:260,t:'半夜地震',b:'櫃子搖得喀喀響，手機警報大作。',c:[['護著孩子趴下、掩護',{energy:-5,bond:2,dis:1},'搖完後，兩個人都笑出來。'],['隔天準備避難包',{money:-1500,dis:2},'孩子堅持要放進一包餅乾。']]},
 {id:'bully',from:84,to:200,t:'制服破了，說是自己勾到的',b:'最近常說肚子痛不想上學，聯絡簿上還有被塗掉的字。',on:1,if:s=>s.fate<.6,c:[['坐下來慢慢問，先聽不打斷',{bond:4,emp:1,energy:-6,next:'bully2'},'沉默很久，終於說：「他們把我的書包丟進垃圾桶。」'],['先打電話問老師',{energy:-6,next:'bully2'},'老師說會留意，也說了最近幾次衝突。'],['叫孩子忍一忍',{conf:-4,bond:-4,joy:-3,next:'bully3'},'孩子說「好」，之後就不再提了。']]},
 {id:'rough',from:80,to:160,t:'老師說，孩子欺負了同學',b:'給同學取難聽的綽號，還帶頭不跟對方玩。',c:[['一起想想對方的感受，再去道歉',{emp:4,energy:-6,dis:1},'道歉時聲音很小，但是是真心的。'],['嚴厲處罰',{dis:2,bond:-3,joy:-1},'不再犯了，不過比較像是怕你。'],['說只是在玩',{emp:-4,dis:-2},'下個月，老師又打來了。']]}
];
// 連續事件：只會由前一個選擇接續出現
const CHAIN=[
 {id:'bully2',t:'學校的調查會議',b:'學校已經受理霸凌申請。對方家長說只是小孩打鬧，孩子低著頭坐在你旁邊。',c:[['堅持依程序調查，並留下紀錄',{conf:3,bond:4,energy:-14,next:'bully4'},'你把時間、地點、照片一項項攤開。孩子抬起了頭。'],['安排孩子和輔導老師談',{money:-1500,joy:2,emp:1,energy:-6,next:'bully4'},'每週一次，孩子開始願意說學校的事。'],['考慮轉學',{money:-12000,energy:-10,social:-2,next:'bully5'},'新學校離家遠一點，但孩子說想試試看。']]},
 {id:'bully3',t:'孩子好幾天沒去上學',b:'老師打來，你才知道孩子每天都坐在公園。手機裡還有很多不堪的訊息。',c:[['道歉，說「我應該早點聽你說」',{bond:9,emp:2,conf:2,energy:-10,next:'bully2'},'孩子哭了很久。你陪著，一起撥了 1953 反霸凌專線。'],['請假陪伴，再找學校處理',{money:-4000,bond:6,joy:2,next:'bully2'},'第一天什麼都沒談，只是一起吃了早餐。']]},
 {id:'bully4',t:'事情慢慢好轉',b:'座位調開了，也有同學主動來找孩子一起吃午餐。',end:1,c:[['謝謝孩子願意說出來',{conf:5,bond:4,joy:3},'「下次有人這樣，我會幫他說話。」'],['找一件喜歡的事重新開始',{cur:3,joy:4,conf:3},'週末又聽見房間裡有笑聲。']]},
 {id:'bully5',t:'新學校的第一個月',b:'孩子還是會緊張，不過帶了新同學的電話回來。',end:1,c:[['邀新朋友來家裡',{money:-800,social:4,joy:4,conf:2},'客廳又吵又亂，你覺得很好聽。'],['慢慢來，不催',{bond:4,conf:3},'三個月後，孩子說這裡還不錯。']]}
];
// 各階段的需求名稱與照顧動作不同
const STAGES=[
 {to:12,need:['喝奶','尿布','睡眠','安全感','健康'],act:{feed:'餵奶',wash:'換尿布',sleep:'哄睡',play:'逗寶寶',hug:'抱抱'},tip:'嬰兒期：餓、濕、想睡都用哭的，抱抱最有用'},
 {to:36,need:['吃飯','清潔','睡眠','玩耍','健康'],act:{feed:'餵飯',wash:'洗澡',sleep:'講床邊故事',play:'陪玩',hug:'抱抱'},tip:'學步期：什麼都說不要，需要選擇權和大量放電'},
 {to:72,need:['吃飯','清潔','睡眠','玩伴','健康'],act:{feed:'煮飯',wash:'洗澡',sleep:'陪睡',play:'陪玩',hug:'抱抱'},tip:'幼兒園：一直問為什麼，開始想要玩具'},
 {to:144,need:['吃飯','整潔','睡眠','玩樂','健康'],act:{feed:'準備晚餐',wash:'催洗澡',sleep:'催上床',play:'一起玩',hug:'抱抱'},tip:'國小：想跟同學一樣，需要肯定和陪伴'},
 {to:216,need:['食量','外表','補眠','心情','健康'],act:{feed:'煮大份的',wash:'洗衣收房',sleep:'讓孩子補眠',play:'一起做點事',hug:'關心一下'},tip:'青春期：會長痘痘、在意外表、很會吃，想買的東西變多，也需要自己的空間'},
 {to:999,need:['伙食','生活','睡眠','心情','健康'],act:{feed:'寄食物箱',wash:'幫忙打理',sleep:'提醒早睡',play:'見面走走',hug:'傳訊息'},tip:'大學：搬出去住了，偶爾的關心比叮嚀有用'}
];
const stageOf=m=>STAGES.find(x=>m<x.to);
// 孩子會開口想要的東西；want 是想要的程度，沒得到時的失落
const WISHES={
 doll:{n:'布娃娃',p:480,from:14,to:50,want:1,s:'娃娃！抱抱！'},
 car:{n:'遙控車',p:1200,from:30,to:84,want:1,s:'我想要那台會跑的車車！'},
 dino:{n:'恐龍模型',p:890,from:36,to:96,want:1,s:'這隻是暴龍，我沒有這隻！'},
 cards:{n:'卡牌組',p:600,from:72,to:140,want:1,s:'全班都有在玩這個卡。'},
 scooter:{n:'滑板車',p:2600,from:60,to:130,want:2,s:'可以買滑板車嗎？我會戴安全帽。'},
 game:{n:'電玩主機',p:10800,from:96,to:215,want:3,s:'同學家都有主機，我可以存零用錢！'},
 phone:{n:'智慧型手機',p:15900,from:126,to:215,want:4,s:'全班只有我沒有手機，群組的事我都不知道。',fee:499},
 kicks:{n:'限量潮鞋',p:5200,from:138,to:220,want:3,s:'這雙明天就賣完了，拜託。'},
 buds:{n:'無線耳機',p:3900,from:138,to:240,want:2,s:'通車的時候想聽音樂。'},
 jacket:{n:'品牌外套',p:4600,from:144,to:230,want:2,s:'我的外套好醜，我不想穿出門。'},
 hair:{n:'染燙頭髮',p:3200,from:150,to:240,want:2,s:'我想換髮型，瀏海可以蓋住痘痘。'},
 makeup:{n:'保養與彩妝組',p:1800,from:144,to:230,want:2,s:'我想買遮瑕，痘痘好明顯。'},
 concert:{n:'演唱會門票',p:4800,from:150,to:250,want:3,s:'他們十年才來一次！'},
 laptop:{n:'筆記型電腦',p:29000,from:180,to:250,want:3,s:'報告都要用電腦，借同學的很不好意思。'},
 moto:{n:'機車',p:78000,from:216,to:260,want:4,s:'學校離租屋處很遠，我想買機車。'}
};
const MILES=[[1,'滿月了，剃胎毛、送油飯'],[4,'第一次自己翻身'],[7,'會坐了，還會對你笑出聲'],[12,'滿週歲，抓周時什麼都想拿'],[14,'搖搖晃晃走出第一步'],[24,'開始愛說「不要」'],[36,'三歲，可以上幼兒園了'],[72,'背起書包上小學'],[120,'十歲，開始有自己的秘密'],[144,'上國中了，身高快追上你'],[180,'升上高中'],[216,'十八歲，成年了']];
// 機會與命運：翻開才生效。[類別, 標題, 說明, 效果, 權重, 條件]
const CARDS=[
 ['機會','發票中獎了','對到六獎，雖然不多，心情很好。',{money:200,energy:3},8],
 ['機會','發票中四獎','四個號碼一樣，你又重看了三遍。',{money:4000},3],
 ['機會','發票中二獎！','手抖著對完最後一個數字。',{money:40000},.5],
 ['機會','尾牙抽中獎金','主持人喊到你的名字。',{money:6000},3,s=>s.job==='full'||s.job==='over'],
 ['機會','所得稅退稅','扣除額有算進孩子，退了一筆。',{money:5800},3],
 ['機會','長輩包紅包','「給孩子買點好吃的。」',{money:3600,joy:.5},4],
 ['機會','二手用品賣出去了','穿不下的衣服找到了新主人。',{money:2400},4],
 ['機會','接到一筆臨時案子','朋友介紹的，兩個晚上就做完。',{money:7500,energy:-8},3],
 ['機會','抽中親子餐廳招待券','吃飽又玩了一下午。',{fun:20,food:20,bond:1},4,s=>s.day<144*30],
 ['機會','颱風假','風雨不大，全家窩在一起看電影。',{fun:16,bond:2,energy:8},4],
 ['機會','好心人撿到你的皮夾','一毛都沒少，孩子說長大也要這樣做。',{emp:1.5,joy:.5},3],
 ['命運','違規停車罰單','只停了五分鐘買奶粉。',{money:-900},6],
 ['命運','超速罰單','急著去接孩子，被測速照相拍到。',{money:-1800},4],
 ['命運','手機摔到地上','螢幕裂成一片蜘蛛網。',{money:-4200},4],
 ['命運','家裡水管漏水','樓下鄰居來敲門了。',{money:-5500,energy:-5},3],
 ['命運','機車爆胎','還好離機車行只有兩百公尺。',{money:-700,energy:-3},5],
 ['命運','皮夾掉了','現金沒了，還要重辦一堆證件。',{money:-2300,energy:-6},3],
 ['命運','忘記帶鑰匙','請鎖匠來開門，孩子在旁邊看得很專心。',{money:-1500,cur:.6},4],
 ['命運','全家輪流感冒','垃圾桶裡都是衛生紙。',{money:-1200,health:-12,energy:-12},4],
 ['命運','白衣服染成粉紅色','有一隻紅襪子混進去了。',{money:-600,fun:5},4],
 ['命運','電費帳單變貴了','冷氣開了整個夏天。',{money:-2600},4]
];
function openCard(s){const c=CARDS[s.card];s.card=null;apply(s,c[3]);log(s,`${c[0]}：${c[1]}${c[3].money?`，${c[3].money>0?'+':''}${fmt(c[3].money)}`:''}`,'money');
 s.luck=[{m:months(s),k:c[0],t:c[1],v:c[3].money||0},...(s.luck||[])].slice(0,8);return c}
// 孩子主動開口的情境：[起, 迄, 孩子說, [[你說, 效果, 孩子回]...]]
const TOPICS=[
 [0,8,'咿……呀？',[['我在這裡喔',{bond:2,joy:1},'（抓住你的手指不放）'],['這是燈，亮亮的燈',{cur:2,lang:.6},'（盯著燈看，眼睛圓圓的）'],['噓，安靜一點',{joy:-1},'（扁了扁嘴）']]],
 [0,12,'嗚哇——哇——',[['乖，爸媽抱抱',{bond:2,joy:1},'（慢慢安靜下來，靠在你肩上）'],['你是餓了，還是想睡？',{emp:1,lang:.6},'（哭聲變小，好像在聽）'],['怎麼又哭了，煩死了',{conf:-2,joy:-1,bond:-1},'（哭得更大聲）']]],
 [8,24,'噠噠！噠！',[['哇，你會說話了！',{conf:2,joy:1},'噠噠！（拍手）'],['對，那是車車',{cur:1,lang:1},'車……車！'],['嗯嗯，等一下',{conf:-1},'（拉拉你的褲子）']]],
 [20,40,'不要！我不要！',[['你不想要，對不對？',{emp:2,bond:1},'對……不要這個。'],['那選一個：紅的還是藍的？',{dis:1,conf:2},'藍的！'],['沒有不要，聽話',{dis:1,conf:-2},'（坐到地上）']]],
 [30,60,'為什麼天空是藍色的？',[['你覺得是為什麼呢？',{cur:3,conf:1},'因為……大海跑上去了！'],['我們一起去查查看',{cur:2,logic:.6,bond:1},'好！現在就查！'],['小孩子不用知道',{cur:-3},'喔。']]],
 [36,72,'我自己穿鞋鞋，你看！',[['左右腳反了也沒關係，好棒',{conf:3,joy:1},'嘿嘿，我會了！'],['慢慢來，我等你',{dis:2,conf:1},'再一下下就好了。'],['太慢了，我來幫你穿',{conf:-2},'人家要自己穿……']]],
 [48,90,'今天小明把我的蠟筆弄斷了。',[['你一定很難過吧',{emp:2,bond:2},'嗯，那是我最喜歡的橘色。'],['你有告訴小明你的感覺嗎？',{conf:1,emp:2},'沒有……我明天跟他說。'],['一支蠟筆而已',{joy:-1,bond:-1},'……才不是而已。']]],
 [72,120,'我不敢上台報告。',[['害怕也可以上台，我陪你練',{conf:3,bond:1},'那我們練三次就好。'],['你已經準備很久了',{conf:2,dis:1},'對喔，我都背起來了。'],['這有什麼好怕的',{conf:-2},'反正你不懂啦。']]],
 [84,140,'我長大一定要跟你想的一樣嗎？',[['你可以有自己的想法',{conf:2,cur:2,bond:2},'那我想再想想看。'],['我希望你有一技之長',{dis:2},'嗯，我會努力。'],['聽我的就對了',{conf:-2,dis:1,bond:-2},'……好。']]],
 [100,160,'這次段考我進步了十名。',[['我看到你每天都在念',{dis:2,conf:2},'原來你有看到喔。'],['太好了，去吃好吃的！',{joy:2,bond:1},'我要吃拉麵！'],['那第一名是誰？',{conf:-3,joy:-1},'……不知道。']]],
 [144,200,'你不要一直問，很煩耶。',[['好，你想說的時候再找我',{bond:2,conf:1},'……嗯。晚點再說。'],['對不起，我是有點擔心你',{emp:2,bond:2},'我知道啦。沒事。'],['我養你這麼大，你這什麼態度',{bond:-3,joy:-1},'（關上房門）']]],
 [150,216,'我不知道以後要做什麼。',[['不知道也沒關係，先試試看',{cur:2,joy:1,bond:1},'聽你這樣說，輕鬆多了。'],['做什麼的時候你會忘記時間？',{cur:3,conf:1},'嗯……我想一下。'],['你就照計畫走',{dis:1,conf:-1},'喔，好吧。']]],
 [200,264,'我這週末不回家喔。',[['好，照顧好自己',{conf:2,bond:1},'會啦，下週帶東西回去給你。'],['冰箱有你愛吃的，寄過去？',{bond:2,joy:1},'要！我室友也愛吃。'],['你心裡還有這個家嗎',{bond:-2,joy:-1},'……我下週回去就是了。']]]
];
const rnd=()=>Math.random();
const pick=a=>a[Math.floor(rnd()*a.length)];

// 伴侶的工作
const MATE={none:{n:'在家',pay:0,en:4,d:'沒有薪水，能分擔很多照顧'},part:{n:'兼職',pay:19000,en:-8,d:'收入少一點，比較有體力幫忙'},full:{n:'正職上班',pay:36000,en:-18,d:'收入穩定，下班後還能輪流顧'},over:{n:'加班衝刺',pay:43000,en:-36,d:'賺得多，但很累，感情也容易變淡'}};
// 舊存檔補上新欄位
function fix(s){if(s){s.mem??=[];s.dia??=[];s.hl??={};s.lastC??=months(s)}if(s&&s.fam===2){s.pe??=84;s.love??=65;s.pj??='full';s.mate??=''}return s}
const mateName=s=>!s.mate?'伴侶':s.mate===s.call?'另一位'+s.mate:s.mate;
function create({look,name,call,fam,goal,mate}){
 const keys=Object.keys(SKILLS).sort(()=>rnd()-.5), apt={};
 keys.forEach((k,i)=>apt[k]=i<2?1.4:i>3?.8:1.05);
 const tr={};for(const k in TRAITS)tr[k]=Math.round(44+rnd()*12);
 const sk={};for(const k in SKILLS)sk[k]=3;
 const s={v:1,id:Date.now().toString(36),look,name,call,fam,goal,origGoal:goal,day:0,money:fam===2?120000:100000,loan:0,rate:.008,
  job:'part',care:fam===2?'self':'grand',lessons:[],items:[],train:0,years:0,energy:80,bond:50,
  needs:{food:70,clean:80,rest:70,fun:60,health:90},traits:tr,skills:sk,apt,talkN:0,playN:0,hugN:0,
  skin:0,fate:rnd(),bully:0,queue:null,wish:null,own:[],asked:{},event:null,topic:0,topicDone:false,chat:[],log:[],led:[],hist:{},speed:'std',paused:false,last:Date.now(),done:null};
 if(fam===2)s.mate=mate||'';fix(s);s.hc=s.rc=null;
 log(s,`${name}來到這個家`);newTopic(s);return s;
}
const months=s=>Math.floor(s.day/30);
function ageText(m){return m<1?'新生兒':m<24?`${m} 個月`:`${Math.floor(m/12)} 歲${m%12?` ${m%12} 個月`:''}`}
function stage(m){return m<12?'嬰兒':m<36?'學步期':m<72?'幼兒園':m<144?'國小':m<180?'國中':m<216?'高中':'大學'}
function log(s,t,k=''){s.log.unshift({m:months(s),t,k});s.log.length>90&&(s.log.length=90)}
const period=(d=new Date())=>{const h=d.getHours();return h>=5&&h<9?'am':h>=9&&h<16?'day':h>=16&&h<20?'eve':'night'};
// 話題依年齡和現在時段挑，避開最近聊過的；約四次裡有一次是不分時段的話題
function newTopic(s){s.topicDone=false;const c=G.ctx?.(s),ok=!c||G.talkable(c);s.rc=ok&&c?.x!=='school'&&G.recall?.(s)||null;if(s.rc)return;const m=months(s),p=period(T(s)),we=T(s).getDay()%6===0,a=TOPICS.map((t,i)=>i).filter(i=>{const t=TOPICS[i];return t[0]<=m&&t[1]>=m&&(!t[4]||t[4]===p)&&!(t[5]&&we)&&(!c||G.topicFit(s,t,c))});if(!a.length){s.topic=-1;return}
 const old=s.tq||[],b=a.filter(i=>!old.includes(i)),t=b.filter(i=>TOPICS[i][4]||TOPICS[i][6]),g=b.filter(i=>!TOPICS[i][4]&&!TOPICS[i][6]);
 const from=t.length&&(!g.length||rnd()<.75)?t:g.length?g:a.filter(i=>i!==s.topic).length?a.filter(i=>i!==s.topic):a;
 s.topic=pick(from);s.tq=[...old,s.topic].slice(-Math.max(1,Math.min(4,a.length-1)));s.topicDone=false}
const topicOK=s=>{const c=G.ctx?.(s);if(s.rc)return!c||G.talkable(c)&&c.x!=='school';if(c&&TOPICS[s.topic]&&!G.topicFit(s,TOPICS[s.topic],c))return false;const t=TOPICS[s.topic],m=months(s);return!!t&&!s.topicDone&&t[0]<=m&&t[1]>=m&&(!t[4]||t[4]===period(T(s)))};
const careOK=(s,k)=>{const c=CARE[k],m=months(s);
 if(m<c.from||m>=c.to)return'年齡不符';if(c.fam&&s.fam!==2)return'需要伴侶';
 if(k==='self'&&!JOBS[s.job].home)return'你白天要上班';return''};
const lessonOK=(s,k)=>{const m=months(s);return m>=LESSONS[k].from&&m<LESSONS[k].to};
const slots=s=>{const m=months(s);return m<36?1:m<72?2:m<144?3:4};
const payOf=(s,k=s.job)=>Math.round(JOBS[k].pay*(1+.012*Math.min(s.years,20))*(1+.06*s.train)/100)*100;
// 2026 年底現行規定，第一胎：育兒津貼 5,000（未滿 5 歲）；公共化托嬰補助 7,000、準公共 13,000。
// 送公托、準公共托育或公立幼兒園時改領托育補助／低收費，不重複領育兒津貼。成長津貼尚未三讀，未計入。
function subsidy(s){const m=months(s),c=s.care;
 if(c==='pubinf')return['托育補助（公共化）',7000];
 if(c==='nanny'||c==='allday')return['托育補助（準公共）',13000];
 if(m<60&&c!=='pubkid')return['育兒津貼',5000];return null}
function budget(s){
 const m=months(s),i=[],o=[];
 if(JOBS[s.job].pay)i.push([`你的薪水（${JOBS[s.job].n}）`,payOf(s)]);
 if(s.fam===2&&s.care!=='partner'){const y=Math.round((MATE[s.pj].pay+(s.job==='none'&&s.pj==='full'?9000:0))*(1+.01*Math.min(m/12,20))/100)*100;if(y)i.push([`${mateName(s)}的薪水（${MATE[s.pj].n}）`,y])}
 const sub=subsidy(s);if(sub)i.push(sub);
 if(s.fam===1)i.push(['單親扶助',4000]);
 o.push(['房租、伙食、水電',Math.round((s.fam===2?65000:34000)*(1-(s.job==='none'||s.care==='partner'?.33:0))*(1+.013*m/12)/100)*100]);
 o.push([m<24?'奶粉、尿布':m<72?'衣服、點心、玩具':m<144?'學用品與餐費':m<216?'學費與零用錢':'大學學費與生活費',m<24?6000:m<72?4800:m<144?6500:m<216?9500:s.uni==='pri'?17000:s.uni==='pub'?12000:3000]);
 if(CARE[s.care].fee)o.push([CARE[s.care].n,CARE[s.care].fee]);
 s.lessons.forEach(l=>LESSONS[l].fee&&o.push([LESSONS[l].n,LESSONS[l].fee]));
 if(s.own.includes('phone')&&m<264)o.push(['孩子的手機費',499]);
 if(s.loan>0)o.push(['貸款利息',Math.round(s.loan*s.rate)]);
 const I=i.reduce((a,x)=>a+x[1],0),O=o.reduce((a,x)=>a+x[1],0);
 return{i,o,I,O,net:I-O};
}
function gain(s,k,v){
 if(k in s.traits)s.traits[k]=clamp(s.traits[k]+v*(v>0?Math.min(1,(100-s.traits[k])/65):Math.min(1,s.traits[k]/45)));
 else if(k in s.skills)s.skills[k]=clamp(s.skills[k]+v);
 else if(k in s.needs)s.needs[k]=clamp(s.needs[k]+v);
 else if(k==='bond')s.bond=clamp(s.bond+v*(v>0?Math.min(1.2,(100-s.bond)/50):Math.min(1.2,.2+s.bond/60)));
 else if(k==='skin')s.skin=clamp(s.skin+v);
 else if(k==='pe'||k==='love'){if(s.fam===2)s[k]=clamp(s[k]+v)}
 else if(k==='energy')s.energy=clamp(s.energy+v);
 else if(k==='money')s.money+=v;
 else if(k==='lessonUp')s.lessons.forEach(l=>{for(const q in LESSONS[l].g)gain(s,q,v*LESSONS[l].g[q])});
 else if(k==='drop')s.lessons.pop();
}
const apply=(s,e)=>{for(const k in e)gain(s,k,e[k])};
function defaultCare(s){const m=months(s);
 return m>=144?'key':m>=72?'school':m>=36?'pubkid':'grand'}
function settle(s){
 const m=months(s),b=budget(s);
 s.money+=b.net;s.led.unshift({m,I:b.I,O:b.O});s.led.length>12&&(s.led.length=12);
 if(m%12===0){
  if(s.job==='full'||s.job==='over'||s.job==='part'||s.job==='free')s.years++;
  if(s.job==='full'||s.job==='over'){const y=payOf(s);s.money+=y;log(s,`領到年終獎金 ${fmt(y)}`,'money')}
 }
 if(s.money<0){const need=Math.ceil(-s.money/10000)*10000+10000;s.loan+=need;s.money+=need;log(s,`現金不夠，動用信用貸款 ${fmt(need)}`,'warn')}
 if(s.loan>500000&&s.rate>0){s.rate=0;log(s,'家人和銀行協商，貸款改成免利息慢慢還','money')}
 // 成長
 const c=CARE[s.care];for(const k in c.g)gain(s,k,c.g[k]*.6);
 if(m>=72)for(const k of['logic','lang','social'])grow(s,k,.16);
 for(const k in SKILLS)grow(s,k,.05);
 const focus=.7+s.traits.dis/170, well=s.needs.health>30&&s.needs.rest>20?1:.6;
 for(const l of s.lessons){const L=LESSONS[l],tool=Object.keys(ITEMS).some(i=>s.items.includes(i)&&(ITEMS[i].les||'').split(' ').includes(l))?1.3:1;
  for(const k in L.g)grow(s,k,L.g[k]*.3*focus*well*tool);
  for(const k in L.t)gain(s,k,L.t[k])}
 const load=s.lessons.length/slots(s);if(load>=1&&slots(s)>1){gain(s,'joy',-.12);gain(s,'fun',-4)}
 {const d=-.5+c.bond+JOBS[s.job].bond;if(d>0||s.bond>18)gain(s,'bond',d)}
 s.talkN=0;s.playN=0;s.hugN=0;
 // 年齡轉換
 s.lessons.filter(l=>!lessonOK(s,l)).forEach(l=>{s.lessons=s.lessons.filter(x=>x!==l);log(s,`「${LESSONS[l].n}」畢業了，空出一個時段`)});
 const why=careOK(s,s.care);
 if(why){const old=CARE[s.care].n;s.care=defaultCare(s);log(s,`${old}階段結束，先安排「${CARE[s.care].n}」，可以到「安排」更改`,'warn')}
 const mile=MILES.find(x=>x[0]===m);if(mile)log(s,mile[1],'star');
 planGrow(s);
 if(s.fam===2){gain(s,'love',-1.1-(s.pj==='over'?1:0)-(s.job==='over'?1:0)-(s.pe<30||s.energy<30?.8:0));gain(s,'joy',s.love>60?.12:s.love<28?-.25:0);s.dateN=0}
 if(s.card==null&&rnd()<.22){const a=CARDS.map((c,i)=>i).filter(i=>(!G.cardFit||G.cardFit(s,i))&&(!CARDS[i][5]||CARDS[i][5](s))&&!(s.luck||[]).slice(0,4).some(l=>l.t===CARDS[i][1]));let r=rnd()*a.reduce((q,i)=>q+CARDS[i][4],0);s.card=a.find(i=>(r-=CARDS[i][4])<0)??a[0]??null}
 // 青春期長痘痘：睡不好、不清潔會更嚴重，也會影響自信
 if(m>=138&&m<228){const calm=m>=204?-6:0;gain(s,'skin',5+calm+rnd()*7+(s.needs.rest<40?4:0)+(s.needs.clean<40?4:0)-(s.own.includes('makeup')?2:0)-3);
  if(s.skin>50)gain(s,'conf',-.35);if(s.skin>30&&!s.hist.acne){s.hist.acne=m;log(s,`${s.name}臉上冒出痘痘，照鏡子的時間變長了`,'star')}}
 else if(s.skin)gain(s,'skin',-14);
 if(s.bully){gain(s,'conf',-.7);gain(s,'joy',-.7);gain(s,'fun',-8)}
 // 想買東西：青春期最頻繁；太久不理會失落
 if(s.wish&&m-s.wish.m>=10){const w=WISHES[s.wish.id];gain(s,'fun',-6);gain(s,'bond',-1);log(s,`${s.name}等不到${w.n}的答案，默默不提了`);s.asked[s.wish.id]=m;s.wish=null}
 if(!s.wish&&rnd()<(m<36?.1:m<72?.16:m<138?.18:m<228?.42:.15)){
  const a=Object.keys(WISHES).filter(k=>m>=WISHES[k].from&&m<=WISHES[k].to&&!s.own.includes(k)&&m-(s.asked[k]??-99)>9);if(a.length)s.wish={id:pick(a),m}}
 // 現在不適合出現的事件，讓位給符合當下的
 if(s.event&&G.eventFit&&!G.eventFit(s)&&!/^(bully|dream|uni)/.test(s.event.id)&&rnd()<.5)s.event=null;
 // 決定性事件
 if(m>=144&&!s.hist.dream)s.event={id:'dream'};
 else if(m>=216&&!s.hist.uni)s.event={id:'uni'};
 else if(!s.event&&s.queue&&m>=s.queue.at){s.event={id:s.queue.id};s.queue=null}
 else if(!s.event&&!s.queue&&rnd()<.34){const a=EVENTS.filter(e=>(!G.eventFit||G.eventFit(s,e.id))&&m>=e.from&&m<=e.to&&(!e.if||e.if(s))&&m-(s.hist[e.id]??-1e4)>(e.on?999:e.gap||36));if(a.length)s.event={id:pick(a).id}}
 G.monthly?.(s);
 if(m%2===0)newTopic(s);
 if(m>=END)finish(s);
}
const grow=(s,k,v)=>{s.skills[k]=clamp(s.skills[k]+v*s.apt[k]*(1-s.skills[k]/105))};
const fmt=n=>(n<0?'-':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
function step(s){ // 推進一個遊戲日
 const h=SPEED[s.speed].h/30,m=months(s),y=m/12,f=y<3?1:y<6?.85:y<12?.65:.45,fl=CARE[s.care].floor;
 const dec={food:9,clean:6.5,rest:7,fun:7.5};
 for(const k in dec){const v=s.needs[k];s.needs[k]=v>fl?Math.max(fl,v-dec[k]*f*h):Math.min(fl,v+4*h)}
 if(s.fam===2){const t=clamp(84+MATE[s.care==='partner'?'none':s.pj].en-(s.care==='partner'&&m<144?18:0)-(m<12&&s.care!=='allday'?8:0),12,100);s.pe=clamp(s.pe+Math.sign(t-s.pe)*Math.min(9*h,Math.abs(t-s.pe)))}
 const n=s.needs,low=Math.min(n.food,n.clean,n.rest);
 n.health=clamp(n.health+(low<32?-1.6:1.4)*h,18,100);
 const tg=clamp(84+JOBS[s.job].en+(m<144?CARE[s.care].en:0)+(s.fam===2?4:-4)-(m<12&&s.care!=='allday'?8:0),15,100);
 s.energy=clamp(s.energy+Math.sign(tg-s.energy)*Math.min(9*h,Math.abs(tg-s.energy)));
 s.day++;if(s.day%30===0)settle(s);
}
// 依真實時間補進度；離開超過 AWAY 小時，多出來的時間不算
function sync(s,now=Date.now()){
 if(s.paused||s.done){s.last=s.rt=now;return{days:0}}
 let el=now-s.last;if(el<0){s.last=now;return{days:0}}
 const capped=el>AWAY*HOUR,rf=Math.max(s.rt||0,now-AWAY*HOUR);if(capped){s.last=now-AWAY*HOUR;el=AWAY*HOUR}
 const D=SPEED[s.speed].h*HOUR/30,n=Math.floor(el/D),m0=months(s),money0=s.money;
 for(let i=0;i<n&&!s.done;i++)step(s);
 if(!s.done)routine(s,s.rt?rf:now,now);s.rt=now;
 s.last+=n*D;return{days:n,months:months(s)-m0,money:s.money-money0,capped};
}
// 時段：早上 5 點、白天 9 點、傍晚 16 點、晚上 20 點
const PDN={am:'早上',day:'白天',eve:'傍晚',night:'晚上'};
// 每個選項耗時幾分鐘，遊戲時鐘會跟著往前走
const MINS={feed:30,wash:30,sleep:30,play:30,doctor:60,hug:1,order:30,sitter:120};
// 國中以後會自己洗澡、上床，不用花你的時間
const mins=(s,k)=>months(s)>=144&&(k==='wash'||k==='sleep')?5:MINS[k]||0;
// 遊戲時間＝真實時間＋選項累積跳過的時間（年齡不受影響）
const T=s=>new Date(Date.now()+(s?.off||0));
function pass(s,min){if(!min)return;if(G.onPass&&G.onPass(s,min))return;s.off=(s.off||0)+min*6e4}
function clock(s,d=T(s)){const p=period(d),key=new Date(d-5*36e5).toDateString()+p;if(s.tm?.key!==key)s.tm={key};
 const we=new Date(d-5*36e5).getDay()%6===0;return{p,name:PDN[p],mateIn:s.fam===2&&(s.care==='partner'||we||d.getHours()+d.getMinutes()/60<9||d.getHours()+d.getMinutes()/60>=17.5||s.pj==='none'||s.pj==='part')}}
const dur=n=>n<60?`${n} 分鐘`:`${Math.round(n/6)/10} 小時`;
// 晚上去睡：睡到孩子起床，最晚 7 點
function morning(s){const d=T(s);let n=0;do{d.setTime(+d+6e4);n++}while(n<900&&!(d.getHours()>=5&&d.getHours()<12&&(G.blockAt(s,d).k!=='sleep'||d.getHours()>=7)));return{min:n,e:Math.round(Math.min(75,n/60*9)),t:`${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`}}
// 和伴侶的互動
function mateAct(s,k){const N=mateName(s),tn={rest:30,swap:30,chat:10,date:120}[k]||0;
 const r=mateDo(s,k,N);if(r.t)pass(s,tn);return r}
function mateDo(s,k,N){
 if(k==='rest'){if(s.pe<25)return{no:`${N}也累壞了，讓對方先休息。`};if(s.energy>85)return{no:'你現在精神很好，不用換手。'};s.pe=clamp(s.pe-22);gain(s,'energy',26);gain(s,'fun',10);gain(s,'food',12);return{t:`${N}接手陪孩子，你睡了一覺`}}
 if(k==='swap'){if(s.energy<25)return{no:'你也很累，先休息再換手。'};if(s.pe>85)return{no:`${N}精神很好，不用換手。`};gain(s,'energy',-18);gain(s,'pe',26);gain(s,'love',2.5);return{t:`你讓${N}好好睡了一覺`}}
 const w=(s.dateN=(s.dateN||0)+1)<4?1:.15;
 if(k==='chat'){gain(s,'love',4*w);gain(s,'pe',2);gain(s,'energy',2);return{t:w<1?'今天已經聊很多了，靜靜坐在一起也很好':`泡了兩杯茶，和${N}聊到很晚`}}
 if(k==='date'){s.money-=1800;gain(s,'love',11*w);gain(s,'pe',8);gain(s,'energy',8);return{t:`請長輩顧孩子，和${N}去看了一場電影`}}
}
function act(s,k,arg,who){
 const cost={feed:4,wash:5,sleep:4,play:8,hug:1,doctor:3,sitter:0,order:0}[k];
 const mate=who==='mate'&&s.fam===2,E=mate?s.pe:s.energy;
 if(E<cost)return{no:mate?`${mateName(s)}太累了，換你來或讓對方休息。`:'你太累了，先喘口氣再來。'};
 if(mate&&!clock(s).mateIn)return{no:`${mateName(s)}正在上班，這次換你來。`};
 const e=E<20?.6:1;let t='';const m=months(s);
 if(k==='feed'){if(s.needs.food>94)return{no:'已經很飽了。'};gain(s,'food',38*e);t=m<6?'咕嚕咕嚕喝完一瓶奶':m<12?'副食品吃得滿臉都是':'把飯吃光光'}
 if(k==='order'){if(s.needs.food>94)return{no:'已經很飽了。'};s.money-=350;gain(s,'food',32);gain(s,'health',-1.5);t='外送到了，全家圍著紙盒吃'}
 if(k==='wash'){if(s.needs.clean>94)return{no:'已經香噴噴了。'};gain(s,'clean',45*e);t=m<30?'換好乾淨的尿布，也洗了澡':m<144?'洗完澡，頭髮還濕濕的':'衣服洗好、房間也收了'}
 if(k==='sleep'){if(s.needs.rest>94)return{no:'現在精神很好，不想睡。'};gain(s,'rest',42*e);t=m<72?'聽著搖籃曲睡著了':'早早上床休息'}
 if(k==='play'){gain(s,'fun',30*e);const w=s.playN++<4?1:.2;grow(s,arg,.5*w);gain(s,'bond',.8*w);t=`${PLAY[arg].n}，玩得很開心`}
 if(k==='hug'){const w=s.hugN++<4?1:0;gain(s,'bond',(s.items.includes('stroller')&&m<48?1.6:1.1)*w);gain(s,'fun',6);gain(s,'joy',.15*w);t=m<144?'緊緊抱住你':'小聲說了一句「好啦」，但沒有推開'}
 if(k==='doctor'){s.money-=700;gain(s,'health',30);t='看完醫生，拿了一包藥'}
 if(k==='sitter'){if(s.energy>70)return{no:'你現在精神還不錯，不用花這筆錢。'};s.money-=1800;gain(s,'energy',35);t='請臨時保母顧半天，你好好睡了一覺'}
 if(G.ctx){const x=G.ctx(s).x;if(x==='school'&&k==='hug')t='孩子回了一個笑臉貼圖';if(x==='away'||m>=216)t={feed:'箱子裡塞滿熟悉的味道，寄出去了',wash:'幫忙處理了一些生活瑣事',sleep:'「好，再一下就睡。」',hug:'訊息很快就變成已讀，回了一顆愛心',play:'約在車站碰面，走了很長一段路'}[k]||t;if(x==='commute'&&k==='hug')t='手牽手，數著路上的紅磚'}
 pass(s,mins(s,k));
 if(k!=='sitter'&&k!=='order'&&G.mo){const o=G.mo(s);if(mate)o.mate++;else{G.touch(s);if(k==='hug')o.hug++;if(k==='play')o.play[arg]=(o.play[arg]||0)+1}}
 if(mate){s.pe=clamp(s.pe-cost);gain(s,'love',-.25)}else s.energy=clamp(s.energy-cost);return{t};
}
// 回應孩子想買的東西
function wish(s,how){
 const id=s.wish.id,w=WISHES[id],m=months(s),teen=m>=138;let t;
 if(how==='buy'){s.money-=w.p;s.own.push(id);apply(s,{joy:1,fun:12+w.want*3,bond:.8,dis:-.6*w.want});t=`買了${w.n}，開心得不得了`}
 else if(how==='share'){const p=Math.round(w.p/2);s.money-=p;s.own.push(id);apply(s,{dis:1.6,conf:1,fun:8});t=`一起存錢買到${w.n}，特別珍惜`}
 else if(how==='explain'){apply(s,{emp:1.2,dis:.6,fun:-4*w.want/2,bond:teen?-.3:.4});t=teen?'嘴上說「喔」，但有聽進去':'聽完想了想，點點頭'}
 else{apply(s,{fun:-5*w.want,conf:-.8,bond:-1.2,joy:-.6});t=teen?'甩上門，整晚沒出來':'難過地走開了'}
 if(id==='hair'&&(how==='buy'||how==='share'))s.dyed=true;
 if(G.mo&&(how==='buy'||how==='share'))G.mo(s).got=w.n;s.asked[id]=m;s.wish=null;log(s,`想要${w.n}：${t}`,'ev');return t;
}
// 痘痘的處理方式
function care4skin(s,how){
 if(how==='wash'){s.money-=650;gain(s,'skin',-16);gain(s,'dis',.4);return'買了洗面乳，早晚認真洗臉'}
 if(how==='derm'){s.money-=1800;gain(s,'skin',-45);gain(s,'conf',.8);return'看完皮膚科，擦藥後慢慢消了'}
 if(s.hist.kind===months(s))return'這個月已經安慰過了，讓孩子靜一靜';
 s.hist.kind=months(s);gain(s,'conf',1.4);gain(s,'bond',1);return'「我以前也長過，會過去的。」孩子笑了一下';
}
function talk(s,eff){ // 說話對個性的影響：小時候影響大，同一個月講太多次會遞減
 const m=months(s),w=(s.talkN++<6?1:.2)*(m<36?1.25:m<144?1:.65),out={};
 for(const k in eff){let v=clamp(+eff[k]||0,-3,3)*w;if(k==='bond')v*=.6;if(v){out[k]=v;gain(s,k,v)}}
 gain(s,'fun',2);if(G.mo){G.mo(s).talk++;G.touch(s)}return out;
}
// 沒有 AI 時，用關鍵字判斷語氣
const RULES=[
 [/(笨|蠢|沒用|丟臉|廢物|後悔生|不要你|討厭你|白痴)/,{conf:-3,joy:-2,bond:-3},'hurt'],
 [/(閉嘴|吵死|煩死|煩不煩|滾|揍|打你|再哭)/,{conf:-2,joy:-2,bond:-2,dis:.5},'hurt'],
 [/(為什麼不|怎麼又|都是你|別人都|你看人家)/,{conf:-2,joy:-1,bond:-1},'hurt'],
 [/(對不起|抱歉|不好意思)/,{emp:2,bond:2},'love'],
 [/(愛你|抱抱|寶貝|想你|在這裡|陪你|親親)/,{bond:3,joy:1},'love'],
 [/(好棒|厲害|做得好|進步|努力|驕傲|你可以|加油|相信你)/,{conf:2,joy:1,dis:.5},'praise'],
 [/(難過|生氣|害怕|感覺|辛苦|委屈|還好嗎)/,{emp:2,bond:2},'love'],
 [/(規矩|約定|先.*再|應該|記得|不可以|要自己|收好|寫完)/,{dis:2},'rule'],
 [/(為什麼|你覺得|怎麼會|試試|看看|知道嗎|什麼|想不想|嗎|\?|？)/,{cur:2,lang:.4},'ask'],
 [/(謝謝|請|分享|幫忙)/,{emp:2,joy:.5},'love']
];
const REPLY={
 hurt:['（嘴巴一扁，哭了出來）','……我不要跟你好了。','……喔。','（戴上耳機，沒有再說話）'],
 love:['（咯咯笑，伸手要抱）','我也最喜歡你了！','嘿嘿，我知道。','好啦，我也是。'],
 praise:['（開心地踢腳腳）','你看你看，我還會這個！','真的嗎？那我再試一次！','還好啦……謝謝。'],
 rule:['（歪著頭看你）','好嘛，再玩一下下就好。','知道了，我等一下就做。','我知道啦，我會處理。'],
 ask:['啊——呀？','因為……因為恐龍也這樣！','我覺得有可能喔，我想想看。','嗯，我想過，可是還不太確定。'],
 plain:['（盯著你的嘴巴看）','嗯！然後呢？','喔喔，好啊。','嗯，了解。']
};
function localTalk(s,text){const m=months(s),i=m<18?0:m<84?1:m<144?2:3;
 const r=RULES.find(r=>r[0].test(text))||[0,{bond:.7,lang:.3},'plain'];return{reply:REPLY[r[2]][i],effects:r[1]}}
const fit=(s,c)=>{const C=CAREERS[c];let v=0;for(const k in C.sk)v+=s.skills[k]*C.sk[k];return v*.8+s.traits[C.tr]*.2};
const best=(s,not)=>Object.keys(CAREERS).filter(c=>c!==not).sort((a,b)=>fit(s,b)+like(s,b)-fit(s,a)-like(s,a))[0];
const like=(s,c)=>{let v=0;for(const k in CAREERS[c].sk)v+=s.apt[k]*CAREERS[c].sk[k]*14;return v};
function getEvent(s){
 if(!s.event)return null;
 if(s.event.id==='dream'){
  const w=best(s),g=s.goal,W=CAREERS[w].n;
  if(g==='free')return{t:'我想好了',b:`晚餐後，${s.name}說：「我以後想當${W}。」`,c:[['好，我們一起努力',{bond:6,conf:4,goal:w},'眼睛亮了起來。'],['先不急，再多看看',{cur:4,bond:2},'點點頭，說也好。']]};
  if(w===g)return{t:'我真的喜歡',b:`${s.name}說：「一開始是你們幫我選的，可是我現在真的想當${W}。」`,c:[['那就全力去做',{conf:6,bond:5},'房間貼上了新的課表。'],['喜歡也要記得休息',{joy:4,bond:5,rest:20},'笑著說知道了。']]};
  return{t:'其實我有別的夢想',b:`你們期待的是${CAREERS[g].n}，但${s.name}鼓起勇氣說：「我比較想當${W}。」`,c:[[`支持當${W}`,{bond:9,conf:6,joy:4,goal:w},'抱住你，很久沒有這樣抱了。'],[`希望繼續朝${CAREERS[g].n}努力`,{bond:-9,joy:-5,dis:4},'說了聲「好」，聲音很小。'],['兩邊都試試，十八歲再決定',{cur:4,bond:3,energy:-8},'鬆了一口氣，說會好好比較。']]};
 }
 if(s.event.id==='uni')return{t:'十八歲的選擇',b:`${s.name}要決定下一步了。`,c:[['讀國立大學',{uni:'pub',dis:2},'每月約一萬二，開始新的生活。'],['讀私立專門科系',{uni:'pri',lessonUp:4},'每月約一萬七，資源更集中在專業。'],['先工作，邊做邊學',{uni:'work',conf:4,social:4,money:20000},'第一個月就拿錢回家。']]};
 return EVENTS.concat(CHAIN).find(e=>e.id===s.event.id);
}
function answer(s,i){
 const e=getEvent(s),c=e.c[i],{goal,uni,next,mj,...eff}=c[1];if(mj)s.pj=mj;if(e.on)s.bully=1;if(e.end)s.bully=0;if(next)s.queue={id:next,at:months(s)+1};
 apply(s,eff);if(goal)s.goal=goal;if(uni)s.uni=uni;
 if(G.mo&&!/^(m_|dream|uni)/.test(s.event.id))G.mo(s).ev=e.t;s.hist[s.event.id]=months(s);log(s,`${e.t}：${c[0]}。${c[2]}`,'ev');s.event=null;return c[2];
}
// 一天的時間表（跟著真實時鐘）。每段：[開始時間, 活動, 名稱]；free 可由家長更換，les 排入才藝課
const FREE={play:'自由玩耍',family:'親子時間',sport:'跑跳運動',music:'唱歌聽音樂',art:'塗鴉畫畫',logic:'玩積木',read:'看書',social:'找朋友玩',rest:'放空休息',screen:'看影片'};
const DAYS=[
 {to:6,w:[[0,'sleep','睡覺'],[2,'milk','夜奶'],[2.5,'sleep','睡覺'],[6,'milk','喝奶'],[6.5,'free'],[8,'sleep','小睡'],[10,'milk','喝奶'],[10.5,'park','推車散步'],[11.5,'sleep','小睡'],[14,'milk','喝奶'],[14.5,'free'],[16,'sleep','小睡'],[18,'milk','喝奶'],[18.5,'free'],[19.5,'bath','洗澡'],[20,'story','聽搖籃曲'],[20.5,'sleep','睡覺'],[23,'milk','睡前奶'],[23.5,'sleep','睡覺']]},
 {to:12,w:[[0,'sleep','睡覺'],[6.5,'milk','喝奶'],[7.5,'free'],[9.5,'sleep','小睡'],[11,'eat','吃副食品'],[12,'free'],[13,'sleep','午睡'],[15,'milk','喝奶'],[16,'park','公園曬太陽'],[17.5,'eat','吃副食品'],[18.5,'free'],[19.5,'bath','洗澡'],[20,'story','聽故事'],[20.5,'sleep','睡覺']]},
 {to:36,w:[[0,'sleep','睡覺'],[7,'eat','吃早餐'],[8,'day'],[10,'park','公園放電'],[11.5,'eat','吃午餐'],[12.5,'sleep','午睡'],[15,'eat','點心時間'],[15.5,'les'],[17,'free'],[18,'eat','吃晚餐'],[19,'bath','洗澡'],[19.5,'free'],[20,'story','床邊故事'],[20.5,'sleep','睡覺']]},
 {to:72,w:[[0,'sleep','睡覺'],[7,'eat','吃早餐'],[7.5,'commute','上學路上'],[8,'day'],[12,'eat','吃午餐'],[12.75,'sleep','午睡'],[14.5,'day'],[16,'park','公園玩'],[17,'les'],[18,'eat','吃晚餐'],[19,'free'],[19.75,'bath','洗澡'],[20.25,'story','床邊故事'],[21,'sleep','睡覺']]},
 {to:144,w:[[0,'sleep','睡覺'],[6.75,'eat','吃早餐'],[7.25,'commute','上學路上'],[7.75,'class','上課'],[12,'eat','吃營養午餐'],[12.75,'rest','午休'],[13.5,'class','上課'],[16,'study','寫功課'],[17.5,'les'],[18.5,'eat','吃晚餐'],[19.25,'free'],[20,'free'],[20.75,'bath','洗澡刷牙'],[21.25,'read','睡前閱讀'],[21.75,'sleep','睡覺']]},
 {to:216,w:[[0,'sleep','睡覺'],[6.5,'eat','吃早餐'],[7,'commute','上學路上'],[7.5,'class','上課'],[12,'eat','吃午餐'],[12.6,'rest','午休'],[13.25,'class','上課'],[17,'free'],[18.5,'eat','吃晚餐'],[19.25,'les'],[20.5,'study','複習功課'],[21.5,'bath','洗澡護膚'],[22,'free'],[23,'sleep','睡覺']]},
 {to:999,w:[[0,'sleep','睡覺'],[8,'eat','吃早餐'],[9,'class','上課'],[12,'eat','吃午餐'],[13,'class','上課'],[16,'free'],[18,'eat','吃晚餐'],[19,'les'],[20.5,'study','做報告'],[21.5,'screen','跟家裡視訊'],[22,'bath','洗澡'],[22.5,'free'],[23.75,'sleep','睡覺']]}
];
const WEEKEND=[[0,'sleep','睡到自然醒'],[8,'eat','吃早餐'],[9,'free'],[10.5,'park','全家出門玩'],[12,'eat','吃午餐'],[13,'sleep','午睡'],[14.5,'les'],[16,'free'],[18,'eat','吃晚餐'],[19,'free'],[20,'bath','洗澡'],[20.5,'story','家人聊天'],[21.25,'sleep','睡覺']];
const dayStage=m=>DAYS.findIndex(d=>m<d.to);
const L2A={body:'sport',music:'music',art:'art',logic:'logic',lang:'read',social:'social'};
// 自動排空檔：依養育方向、目前能力和狀態決定
function autoPlan(s){
 const m=months(s),g=s.goal==='free'?null:Object.keys(CAREERS[s.goal].sk).map(k=>L2A[k]),likes=Object.keys(s.apt).filter(k=>s.apt[k]>1.3).map(k=>L2A[k]),weak=Object.keys(TRAITS).sort((a,b)=>s.traits[a]-s.traits[b])[0];
 const o=['family',(g||likes)[0],'play',s.needs.rest<40||s.traits.joy<40?'rest':(g||likes)[1]||'social',weak==='emp'?'social':weak==='cur'?'read':'sport'];
 const p={};for(let i=0;i<5;i++){p['w'+i]=o[i%5];p['e'+i]=['play','family','social','rest','read'][i]}
 if(m<12){p.w0='play';p.w1='family';p.w2='music';p.w3='logic'}
 s.plan={st:dayStage(m),c:p};return s.plan}
const okFree=(k,m,h)=>k&&(!G.freeOK||G.freeOK(k,m,h))?k:m<72||h<20?'play':'read';
function daily(s,end){
 const m=months(s),st=dayStage(m);if(!s.plan||s.plan.st!==st)autoPlan(s);
 const src=end&&m>=36?WEEKEND.filter(b=>!(m>=72&&b[0]===13)):DAYS[st].w,z=end&&m>=36?'e':'w';let n=0,l=0;
 return src.map(([h,k,t])=>{
  if(k==='free'){const key=z+n++,c=okFree(s.plan.c[key],m,h);return{h,k:c,t:FREE[c],key}}
  if(k==='les'){if(s.lessons.length&&!end||s.lessons.length>1){const x=s.lessons[l++%s.lessons.length],g=LESSONS[x].g,b=Object.keys(g).sort((a,z)=>g[z]-g[a])[0];return{h,k:x==='cook'?'cook':L2A[b],t:LESSONS[x].n+(x==='read'||x==='move'?'':'課')}}const key=z+n++,c=okFree(s.plan.c[key],m,h);return{h,k:c,t:FREE[c],key}}
  if(k==='day'){const c=s.care;if(['pubinf','pubkid','prikid'].includes(c))return{h,k:'class',t:CARE[c].n};return{h,k:h<12?'logic':'play',t:c==='self'?`跟${s.call}在家玩`:c==='partner'?'跟家人在家玩':c==='grand'?'跟阿公阿嬤玩':'跟保母玩'}}
  if(k==='commute'&&m<72&&!['pubkid','prikid'].includes(s.care))return{h,k:'park',t:'早晨散步'};
  if(k==='class'&&m>=216&&s.uni==='work')return{h,k:'study',t:'上班'};
  if(k==='study'&&h===16&&m<144)return{h,k,t:s.care==='cram'?'安親班寫功課':s.care==='school'?'課後班寫功課':'寫功課'};
  return{h,k,t}})}
const isEnd=d=>d.getDay()%6===0;
function blockAt(s,d){const a=daily(s,isEnd(d)),h=d.getHours()+d.getMinutes()/60;let i=0;while(i+1<a.length&&a[i+1].h<=h)i++;return{...a[i],i,next:a[i+1]||null}}
// 時間表也會補需求：離開的這段時間裡，每開始一段活動就補一些
const FILL={milk:['food',22],eat:['food',24],bath:['clean',45],sleep:['rest',26],play:['fun',16],family:['fun',18],park:['fun',18],social:['fun',18],screen:['fun',14],sport:['fun',12],rest:['rest',14]};
function routine(s,from,to){
 for(let t=new Date(from);t<=to;t.setDate(t.getDate()+1)){const d0=new Date(t);d0.setHours(0,0,0,0);
  for(const b of daily(s,isEnd(d0))){const x=d0.getTime()+b.h*HOUR,f=FILL[b.k];if(f&&x>from&&x<=to&&s.needs[f[0]]<90)s.needs[f[0]]=Math.min(90,s.needs[f[0]]+f[1])}
  t.setHours(0,0,0,0)}}
function planGrow(s){for(const[e,w]of[[false,.7],[true,.3]])for(const b of daily(s,e)){if(!b.key)continue;const k=b.k;
 const sk=Object.keys(L2A).find(x=>L2A[x]===k);if(sk)grow(s,sk,.16*w);
 if(k==='family')gain(s,'bond',.3*w);if(k==='play')gain(s,'joy',.12*w);if(k==='rest')gain(s,'rest',5*w);if(k==='screen'){gain(s,'dis',-.16*w);gain(s,'fun',4*w)}}}
function finish(s){
 let g=s.goal==='free'?best(s):s.goal,v=fit(s,g),lv=v>=62?2:v>=48?1:0,c=g;
 if(!lv){const b=best(s,g);if(fit(s,b)>v+4){c=b;lv=fit(s,b)>=62?2:1}}
 const n=CAREERS[c].n,b=s.bond,t=Object.keys(TRAITS).sort((a,z)=>s.traits[z]-s.traits[a])[0];
 const title=lv===2?`成為${n}`:lv===1?`成為見習${n}`:'還在尋找方向';
 const letter=b>=72?`謝謝你總是聽我說話。我會記得回家的路，也會記得你教我的${TRAITS[t]}。`:b>=45?`有些時候我們都不太會說，但我知道你一直在努力。下個月我回家吃飯。`:`我們之間好像還有很多話沒說。也許，從現在開始說也不遲。`;
 s.event=null;s.hc=null;s.rc=null;s.card=null;s.wish=null;s.done={c:lv?c:null,lv,title,letter,trait:TRAITS[t],moved:c!==s.origGoal&&s.origGoal!=='free'};
 log(s,`二十二歲，${title}`,'star');
}
globalThis.G={dur,EVENTS,T,pass,morning,clock,mins,MATE,fix,mateName,mateAct,period,topicOK,CARDS,openCard,FREE,autoPlan,daily,blockAt,isEnd,STAGES,stageOf,WISHES,wish,care4skin,clamp,HOUR,SPEED,END,AWAY,NEEDS,TRAITS,SKILLS,CAREERS,JOBS,CARE,LESSONS,ITEMS,PLAY,TOPICS,create,months,ageText,stage,log,careOK,lessonOK,slots,payOf,budget,gain,sync,step,act,talk,localTalk,getEvent,answer,fit,fmt,newTopic};
}
