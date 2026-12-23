{
/* ================= ДАННЫЕ (демо) =================
   В рабочей версии всё это приходит из Google-таблиц / базы.
   Структура задачника взята из таблицы «Дорожня карта для дашборда». */
const TODAY=17, MONTH='грудня', WEEK=[14,15,16,17,18,19,20];
const WD=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'], WDF=['Понеділок','Вівторок','Середа','Четвер','П’ятниця','Субота','Неділя'];
const dow=d=>(d+((new Date(2026,11,1).getDay()+6)%7)-1)%7;
let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;

const MY=[['kos','Космонавтів 5','Одеса',20],['city','Сіті Центр','Одеса',21],['gag','Гагарін Плаза','Одеса',21],['atl','Атланти','Одеса',20],['zab','Заболотного 52','Одеса',20],['dob','Добровольського 114/2','Одеса',20],['pan','Пантелеймонівська 21','Одеса',20],['cen','Центральний 69','Миколаїв',20],['pot','Потьомкінська 65/7','Миколаїв',20],['nep','ТЦ Нептун','Чорноморськ',20],['suv','Суворова 56','Ізмаїл',19],['pus','Пушкіна 52','Ізмаїл',18]];
const STORES=MY.map(([id,name,city,close])=>({id,name,city,close,tu:'Олег Соловйов',region:'Південь'}));
const SEREDA="Середа Дмитро Володимирович";
const KV=[["kvv", "Велика Васильківська 66-68", "Київ", 20], ["resp", "ТЦ Республіка", "Київ", 21], ["rayon", "ТРЦ РайON", "Київ", 21], ["khr", "Хрещатик 29", "Київ", 20], ["blok", "Блокбастер", "Київ", 21], ["hit", "ТЦ Хіт Молл", "Київ", 21], ["glob", "ТЦ Глобус", "Київ", 21], ["lub", "ТЦ Любава", "Черкаси", 21], ["tsum", "ЦУМ", "Чернігів", 21]],KVADDR={"kvv": "вул. Велика Васильківська, 66-68", "resp": "Кільцева дорога, 1 (ТЦ Республіка)", "rayon": "вул. Миколи Лаврухіна, 4 (ТРЦ РайON)", "khr": "вул. Хрещатик, 29", "blok": "пр-т Степана Бандери, 36 (Блокбастер)", "hit": "пр-т Берестейський, 134/1 (ТЦ Хіт Молл)", "glob": "м-н Незалежності, 1 (ТЦ Глобус)", "lub": "б-р Шевченка, 208/1 (ТЦ Любава)", "tsum": "пр-т Миру, 49 (ЦУМ)"};
KV.forEach(([id,name,city,close])=>STORES.push({id,name,city,close,tu:SEREDA,region:'Центр',addr:KVADDR[id]}));
((window.__P&&window.__P.stores)||[]).forEach(x=>{if(x&&x.id&&!STORES.some(y=>y.id===x.id))STORES.push({id:String(x.id),name:String(x.name||x.id),city:String(x.city||''),close:+x.close||21,tu:String(x.tu||'Без ТУ'),region:String(x.region||(x.tu?'Регіон '+String(x.tu).split(' ')[0]:x.city)||'')})});
const SRD=(window.__P.srd||{}),REAL_DAY=(Object.values(SRD).map(x=>x&&x.day).find(Boolean))||18;
const RSN=(window.__P.staff||{}),REAL_STAFF={};Object.entries(RSN).forEach(([sid,L])=>{if(L&&L.length)REAL_STAFF[sid]=L.map((n,i)=>({id:sid+'_'+(i+1),name:n,role:'Продавець-консультант'}))});
Object.entries(SRD).forEach(([sid,r])=>{const dir=r.dir?[{id:sid+'_0',name:r.dir,role:'Директор'}]:[];
 if(REAL_STAFF[sid]){REAL_STAFF[sid]=dir.concat(REAL_STAFF[sid].filter(p=>p.name!==r.dir));return}
 const act=r.sellers.filter(x=>x.name!==r.dir&&['main','tech','acc','serv'].some(c=>(x.cat[c][0]||0)>0||(x.cat[c][1]||0)>0));
 if(!act.length)return; REAL_STAFF[sid]=dir.concat(act.map((x,i)=>({id:sid+'_'+(i+1),name:x.name,role:'Продавець-консультант'})))});
const OTHER_TU=[['Регіон 3','ТУ регіону 3',12],['Регіон 4','ТУ регіону 4',11]];
let n=STORES.length+1;if(!window.__PROD)for(const[r,tu,c]of OTHER_TU)for(let i=0;i<c;i++){STORES.push({id:'s'+n,name:'Магазин №'+n,city:r,close:20,tu,region:r});n++}
const store=id=>STORES.find(s=>s.id===id);
let MINE=STORES.filter(s=>s.tu==='Олег Соловйов');
const TUNAME=()=>S.tu||'Олег Соловйов',TUREG=()=>'Регіон '+((MINE[0]||{}).region||'Південь');
function setTU(n){S.tu=n;MINE=STORES.filter(s=>s.tu===n)}

const NAMES=['Анна Ковальчук','Дмитро Мельник','Юлія Савченко','Ігор Петренко','Марина Лисенко','Артем Бондар','Світлана Ткач','Максим Гончар','Олеся Кравець','Роман Шевчук'];
const STAFF={};STORES.forEach((s,k)=>{const cnt=4+((k*7)%3);STAFF[s.id]=REAL_STAFF[s.id]||Array.from({length:cnt},(_,i)=>({id:s.id+'_'+i,name:NAMES[(k+i)%NAMES.length],role:i===0?'Директор':i===1?'Адміністратор':'Продавець-консультант'}))});
Object.entries(SRD).forEach(([sid,r])=>{if(r.dir&&STAFF[sid]&&!REAL_STAFF[sid]&&STAFF[sid][0])STAFF[sid][0].name=r.dir});
const NOSELL=['Касир','Комірник'];STORES.forEach((s,k)=>{const L=STAFF[s.id];if(REAL_STAFF[s.id])return;if(k%3!==1)L.push({id:s.id+'_k',name:NAMES[(k+7)%NAMES.length],role:'Касир'});if(k%2===0)L.push({id:s.id+'_s',name:NAMES[(k+9)%NAMES.length],role:'Комірник'})});

/* ---- Задачник: по дням недели (Пн=0 … Вс=6) ---- */
const R=(t,d,type,extra)=>Object.assign({t,d:d||'',type:type||'check'},extra||{});
const MERCH=R('Перевірка і виконання завдань мерч','У разі складнощів погоджуємо терміни з мерчем. Завдання та фотозвіти — у вкладці «Маркетинг».','merch');
const ALARM=R('Перевірка графіка закриттів на тривоги','Звірити, хто і коли закриває магазин під час повітряної тривоги, графік актуальний.');
const TRADES=R('Відправка трейдів, перевірка уцінок, написання листів');
const COMP=R('Моніторинг конкурентів','Розбіжності в ціні надіслати в групу «Демпінг».');
const BU90=R('Перевірка Б/В пристроїв на заряд 90%+','Зарядити пристрої. У разі проблем з АКБ — відправка в сервіс за погодженням.');
const EDU=R('Перевірка і заповнення таблиці з навчання в межах мережі','Відмітити пройдені тренінги та тести. Подробиці — у вкладці «Навчання».','edu');
const ROUTINE=[
 [R('Аналіз попереднього тижня ТТ/ПК','Готовий звіт: КПІ, категорії, фокуси, співвідношення в розрізі регіону, ТТ і ПК.','report'),
  R('Індивідуальні бесіди з ПК · день 1','Із зазначенням цілей по кожному ПК: перевірка акцій, знання товарів і послуг. Відмітити виконання по співробітниках і написати коментар по кожному — бот дасть рекомендації на наступний тиждень.','talks',{part:0}),
  R('Перевірка сигналізацій у торговій залі'),
  R('Перевірка інвентаризаційних відомостей','Дотримання графіка інвентаризацій у таблиці по ТУ.'),
  BU90,TRADES,
  R('Перевірка документів на Б/В','Відписати факт Б/В і скільки документів у таблицю з датою на аркуші. Звірити IMEI в документах і на пристроях.','bu'),
  ALARM,COMP],
 [R('Індивідуальні бесіди з ПК · день 2','Друга половина команди: цілі, акції, знання товарів і послуг.','talks',{part:1}),
  R('Погодження відбраковки товару, відправка браку'),
  R('Прибирання складу і кухні','Фото порядку на складі надіслати в групу «Фото складів Регіон».','photo'),
  EDU,ALARM],
 [R('Перевірка ремонтів і браку','В облік беремо останні 2 місяці.'),TRADES,
  R('Замовлення маркетингу в таблиці','Списання POSM, пластику, форми.'),ALARM],
 [COMP,R('Перевірка списку EOL і каменів на ТТ'),
  R('Перевірка відправлень посилок з накладеним платежем','ІМ замовлення → дод. звіти → очікувані повернення.'),
  R('Перевірка нарахування бонусів продавцям','Звіт в 1С «Перевірка бонус ПК».'),
  R('Фотозвіт усіх зон магазину','Сфотографувати всі зони магазину.','photo'),ALARM],
 [BU90,TRADES,R('Контроль цілісності та працездатності ОЗ','Заявки АГЧ, списання і відправка основних засобів.'),EDU,ALARM,COMP],
 [],
 [TRADES,R('Перевірка всіх завдань у задачнику за тиждень','Виконати пропущені завдання.'),ALARM]
];
/* ---- По числам месяца ---- */
const MONTHLY=[
 {from:1,to:5,list:[R('Перевірка кнопок СБ'),R('Оформлення дошки персоналу','Відзначити найкращих співробітників за минулий місяць.','photo'),R('Перевірка кредитних документів','Підготовка до відправки, відправка і передача.'),R('Аналіз цифр ТТ за попередній місяць'),R('Перевірка і відправка касових документів'),R('Показники лічильників','Заповнити таблицю — 3 числа кожного місяця. Можна через бота лічильників.','photo')]},
 {from:6,to:10,list:[R('Чек-лист відкритої вітрини','Перевірка викладки згідно з матрицею: смартфони Android, планшети Android, iPhone, iPad.','photo'),R('Перевірка документів у куточку споживача')]},
 {from:15,to:20,list:[R('Перевірка журналів','Охорона праці, пожежна безпека, перевірка вогнегасників.'),R('Перевірка вогнегасників і схем евакуації','Вогнегасники стоять згідно зі схемою, схеми евакуації актуальні.','photo')]},
 {from:27,to:30,list:[R('Перевірка стану транспорту','Інвентаризація, тиск у шинах, заряд.'),R('Списання пакетів, подання нестачі'),R('Перевірка кнопок СБ')]}
];
const winOf=d=>MONTHLY.findIndex(w=>d>=w.from&&d<=w.to);
function tasksFor(day){
 const w=dow(day),out=ROUTINE[w].map((x,i)=>({...x,key:'w'+day+'_'+i,grp:'За днями · '+WDF[w]}));
 const mi=winOf(day);if(mi>=0)MONTHLY[mi].list.forEach((x,i)=>out.push({...x,key:'m'+mi+'_'+i,grp:'За числами · '+MONTHLY[mi].from+'–'+MONTHLY[mi].to+' '+MONTH,win:MONTHLY[mi]}));
 return out;
}
/* выполнение: DONE[storeId][key] = {done,comment,files,by,at,extra} */
const DONE={};
STORES.forEach((s,k)=>{DONE[s.id]={};const q=.55+((k*13)%40)/100;
 for(const d of WEEK)if(d<=TODAY)tasksFor(d).forEach((t,i)=>{if(d<TODAY?rnd()<q+.25:i<3&&rnd()<q)DONE[s.id][t.key]={done:true,by:'Директор',at:d+' груд, '+(10+i)+':'+(10+i*7%50)}});
 for(let d=1;d<14;d++)tasksFor(d).forEach(t=>{if(rnd()<.92)DONE[s.id][t.key]={done:true,by:'Директор',at:d+' груд'}});
});
/* ---- Фото задач: хранятся 30 дней, потом удаляются автоматически ----
   В рабочей версии: облачное хранилище с правилом автоудаления через 30 дней (lifecycle). */
const RET=30,DAY=864e5,T_LOAD=Date.now(),NOWF=()=>new Date(2026,11,TODAY,12).getTime()+(Date.now()-T_LOAD);
const PHOTOS={};
function svgPh(label,hue){const sv='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl('+hue+',70%,58%)"/><stop offset="1" stop-color="hsl('+(hue+40)+',45%,22%)"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><g fill="none" stroke="rgba(255,255,255,.8)" stroke-width="8" stroke-linejoin="round"><path d="M150 120h22l12-16h32l12 16h22v70H150z"/><circle cx="200" cy="155" r="20"/></g></svg>';return 'data:image/svg+xml,'+encodeURIComponent(sv)}
const daysLeft=p=>Math.ceil((p.at+RET*DAY-NOWF())/DAY);
const fmtD=ms=>{const d=new Date(ms);return d.getDate()+'.'+String(d.getMonth()+1).padStart(2,'0')};
const PURGED_BY={};function purgePhotos(){let n=0;for(const sid in PHOTOS){const keep=PHOTOS[sid].filter(p=>NOWF()-p.at<RET*DAY),d=PHOTOS[sid].length-keep.length;n+=d;PURGED_BY[sid]=(PURGED_BY[sid]||0)+d;PHOTOS[sid]=keep}return n}
const phOf=(sid,key)=>(PHOTOS[sid]||[]).filter(p=>p.key===key);
const isDone=(sid,key)=>!!DONE[sid]?.[key]?.done;
STORES.forEach((s,k)=>{PHOTOS[s.id]=[];let pid=0;const add=(key,title,ms,n)=>{for(let i=0;i<n;i++)PHOTOS[s.id].push({id:s.id+'p'+(pid++),key,task:title,at:ms+i*6e5,by:'Директор',url:svgPh(fmtD(ms),(k*37+pid*23)%360),size:180000+((pid*7919)%220000)})};
 for(let d=1;d<=TODAY;d++)tasksFor(d).forEach(t=>{if(t.type==='photo'&&DONE[s.id][t.key]?.done&&!phOf(s.id,t.key).length)add(t.key,t.t,new Date(2026,11,d,11+(k%6)).getTime(),2)});
 if(k%5<3)tasksFor(TODAY).filter(t=>t.type==='photo'&&!t.win).forEach(t=>{add(t.key,t.t,new Date(2026,11,TODAY,9+(k%3),10*(k%5)).getTime(),2);DONE[s.id][t.key]={done:true,by:'Директор',at:TODAY+' груд, '+(9+k%3)+':'+(10+k%40)}});
 for(let d=12+(k%5);d<=30;d+=3)add('old'+d,['Фотозвіт усіх зон','Прибирання складу','Чек-лист відкритої вітрини'][d%3],new Date(2026,10,d,12).getTime(),1+(d%2));});
const PURGED=purgePhotos();
function dayStat(sid,day){const l=tasksFor(day);return{done:l.filter(t=>isDone(sid,t.key)).length,all:l.length}}
function weekPct(sid){let d=0,a=0;for(const x of WEEK)if(x<=TODAY){const s=dayStat(sid,x);d+=s.done;a+=s.all}return a?Math.round(d/a*100):0}
/* беседы с ПК */
const TALK_GOALS=['Частка послуг 5% до кінця тижня','Продати 3 комплекти «смартфон + захист»','Вивчити акції грудня','Розстрочка в кожному другому чеку на смартфон','Знання новинок Samsung S-серії'];
const TALKS={};STORES.forEach(s=>{TALKS[s.id]={};STAFF[s.id].forEach((p,i)=>{if(i>0&&rnd()<.5)TALKS[s.id][p.id]={done:true,goal:TALK_GOALS[i%5],comment:['Добре знає акції, слабко пропонує послуги','Потрібна практика з заперечень','Відмінний тиждень, тримати темп','Плутається в умовах розстрочки'][i%4]}})});
const TLOG={};STORES.forEach((s,k)=>{TLOG[s.id]={};STAFF[s.id].forEach((p,i)=>{if(i===0)return;const L=TLOG[s.id][p.id]=[];if((k+i)%3!==0)L.push({day:i%2?8:7,at:['10:40','12:15','16:05'][i%3],by:'Директор',goal:TALK_GOALS[(i+2)%5],comment:['Добре знає акції, слабко пропонує послуги','Потрібна практика з заперечень','Відмінний тиждень, тримати темп'][(i+1)%3]});const t=TALKS[s.id][p.id];if(t)L.unshift({day:i%2?15:14,at:['11:17','12:40','15:20'][i%3],by:'Директор',goal:t.goal,comment:t.comment})})});
const wkTalk=(sid,pid)=>(TLOG[sid][pid]||[]).find(e=>WEEK.includes(e.day));
const talkStaff=sid=>STAFF[sid].filter(p=>p.role!=='Директор');
function talkList(sid,key,day){const L=talkStaff(sid),dn=L.filter(p=>wkTalk(sid,p.id)).length;
 return '<div class="tkhead"><b>Проведено цього тижня: '+dn+' з '+L.length+'</b>'+stBar(L.map(p=>wkTalk(sid,p.id)?'ok':'wip'))+'<small>Поставте галочку біля співробітника, з яким поговорили, і напишіть ціль та коментар. Дашборд збереже дату, час і коментар.</small></div><div class="tkl">'+
 L.map(p=>{const w=wkTalk(sid,p.id),h=(TLOG[sid][p.id]||[]).filter(e=>e!==w).slice(0,3);return '<div class="tkp'+(w?' on':'')+'" data-pid="'+p.id+'"><div class="tkp-h">'+chk(!!w,'data-a="tkchk" data-v="'+p.id+'" role="checkbox" aria-checked="'+!!w+'" tabindex="0" aria-label="Бесіду проведено: '+esc(p.name)+'"')+'<span class="t"><b>'+esc(p.name)+'</b><small>'+p.role+'</small></span>'+(w?'<span class="pill pill-ok">Проведено · '+w.day+' груд, '+w.at+'</span>':'<span class="pill pill-wip">Ще не було</span>')+'</div>'+
 '<div class="tkp-b"><input class="inp" id="g-'+p.id+'" placeholder="Ціль на тиждень" value="'+esc(w?.goal||'')+'"><textarea class="inp" id="c-'+p.id+'" rows="2" placeholder="Коментар за підсумками бесіди">'+esc(w?.comment||'')+'</textarea>'+(w?.comment?'<div class="bot"><b>Бот:</b> '+esc(botTip(w.comment))+'</div>':'')+
 (h.length?'<div class="tkhist"><small>Попередні бесіди</small>'+h.map(e=>'<div><b>'+e.day+' груд, '+e.at+'</b> · '+esc(e.goal||'—')+'<br><span>'+esc(e.comment||'')+'</span></div>').join('')+'</div>':'')+'</div></div>'}).join('')+'</div>';
}
function botTip(c){c=(c||'').toLowerCase();if(c.includes('послуг'))return'Наступного тижня: відпрацювати скрипт пропозиції послуг на 5 продажах, перевірити в середу.';if(c.includes('заперечен'))return'Наступного тижня: 2 рольові ігри з заперечень «дорого» і «подумаю».';if(c.includes('розстроч'))return'Наступного тижня: повторити умови розстрочки, дати 3 питання-перевірки в п’ятницю.';if(c.includes('відмінн')||c.includes('добре'))return'Наступного тижня: поставити ціль на 10% вище і зробити наставником для новачка.';return'Наступного тижня: перевірити прогрес за ціллю і дати зворотний зв’язок у понеділок.'}

/* ---- NPS ---- */
const NPS={};const NC=['Усе швидко, дякую','Довго чекав консультанта','Не запропонували розстрочку','Відмінний сервіс','Не було потрібного чохла','Ввічливий персонал','Складно оформити повернення','Допомогли перенести дані'];
STORES.forEach((s,k)=>{NPS[s.id]=Array.from({length:10},(_,i)=>{const sc=i<1+(k%2)?Math.floor(rnd()*7):rnd()<.72?9+Math.floor(rnd()*2):7+Math.floor(rnd()*2);return{id:s.id+'~'+i,day:TODAY-(i%6),score:sc,text:NC[(i+k)%NC.length],seller:STAFF[s.id][2+(i%(STAFF[s.id].length-2))].name,st:sc<=6?(i%3===0?'Опрацьована':'Нова'):'—',result:''}})});
function npsOf(sid){const rr=typeof NPSW!=='undefined'&&NPSW.rows.find(r=>r.sid===sid);if(rr&&rr.t)return Math.round(rr.t[0]);const l=NPS[sid],p=l.filter(x=>x.score>=9).length,d=l.filter(x=>x.score<=6).length;return Math.round((p-d)/l.length*100)}
const npsOpen=sid=>NPS[sid].filter(x=>x.score<=6&&x.st!=='Опрацьована').length;

/* ---- График персонала ---- */
/* график: SHIFTS[storeId][personId]['2026-12-17'] = {t:'work',from,to} | {t:'off'} | {t:'vac'} | {t:'sick'}; нет ключа — не заплановано */
const pad=n=>String(n).padStart(2,'0');
const dk=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const D0=new Date(2026,11,TODAY), TK=dk(D0);
const monday=d=>addD(d,-((d.getDay()+6)%7));
const MON=['січень','лютий','березень','квітень','травень','червень','липень','серпень','вересень','жовтень','листопад','грудень'];
const MONG=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
const WDS=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'];
const hoursOf=s=>({from:s.close<=18?'09:00':'10:00',to:s.close+':00'});
const SHIFTS={};
function fillPattern(sid,pid,pat,from,to,tm,startIdx){for(let d=new Date(from),i=0;d<=to;d=addD(d,1),i++){const w=(d.getDay()+6)%7;let on=pat==='5/2'?w<5:pat==='2/2'?((i+(startIdx||0))%4)<2:pat==='щодня'?true:pat==='вихідні'?w>=5:false;SHIFTS[sid][pid][dk(d)]=on?{t:'work',from:tm.from,to:tm.to}:{t:'off'}}}
STORES.forEach(s=>{SHIFTS[s.id]={};STAFF[s.id].forEach((p,k)=>{SHIFTS[s.id][p.id]={};fillPattern(s.id,p.id,k===0?'5/2':'2/2',new Date(2026,11,1),new Date(2026,11,31),hoursOf(s),k)})});
const shAt=(sid,pid,key)=>SHIFTS[sid]?.[pid]?.[key];
const isWork=(sid,pid,key)=>shAt(sid,pid,key)?.t==='work';
const pd=k=>{const[a,b,c]=String(k).split('-');return new Date(+a,b-1,+c)};
const hrs=x=>x&&x.t==='work'?((+x.to.slice(0,2)*60+ +x.to.slice(3))-(+x.from.slice(0,2)*60+ +x.from.slice(3)))/60:0;

/* ---- Маркетинг ---- */
const MT=[
 {id:1,title:'Новорічна викладка: фотозвіт',type:'photo',author:'Микита',deadline:18,desc:'Ялинка, гірлянди на вітринах, POSM «Новий рік» біля каси. 4 фото: вхід, вітрина Apple, вітрина Android, каса.'},
 {id:2,title:'Оновлення цінників Apple',type:'photo',author:'Микита',deadline:17,desc:'Замінити цінники на нові від 16.12. Фото кожної вітрини Apple великим планом.'},
 {id:3,title:'Медіафасад: ролик «Новий рік»',type:'video',author:'Андрій',deadline:19,desc:'Відео 10–15 секунд, як крутиться ролик на медіафасаді ввечері. Знімати з вулиці, горизонтально.'},
 {id:4,title:'Промо-стійка Samsung',type:'photo',author:'Андрій',deadline:15,desc:'Стійка зібрана за схемою, демо-пристрої заряджені, цінники на місці.'}
];
const MR={};MT.forEach(t=>{MR[t.id]={};STORES.forEach((s,k)=>{const r=rnd();MR[t.id][s.id]={st:t.deadline<TODAY?(r<.75?'Прийнято':r<.9?'Доопрацювати':'Не здано'):t.deadline===TODAY?(r<.4?'Прийнято':r<.65?'На перевірці':'Не здано'):(r<.25?'Прийнято':r<.4?'На перевірці':'Не здано'),files:[],count:0,comment:'',review:''};const m=MR[t.id][s.id];if(m.st!=='Не здано')m.count=t.type==='video'?1:4;if(m.st==='Доопрацювати')m.review='Не видно цінників на нижній полиці, перезняти'})});
const mStat=(tid,list)=>{const a=list.map(s=>MR[tid][s.id].st);return{ok:a.filter(x=>x==='Прийнято').length,rev:a.filter(x=>x==='На перевірці').length,fix:a.filter(x=>x==='Доопрацювати').length,none:a.filter(x=>x==='Не здано').length,all:a.length}};

/* ---- Брони ---- */
const ITEMS=['iPhone 16 Pro 256 ГБ','Samsung Galaxy S25 Ultra','AirPods Pro 2','iPad Air 11"','Apple Watch S10','Xiaomi 15','MacBook Air 13" M4','Galaxy Tab S10'];
const BK={};let bn=10230;STORES.forEach((s,k)=>{BK[s.id]=Array.from({length:3+(k%3)},(_,i)=>{const made=TODAY-1-(i%3),until=k%3===0?made+2+(i%2):TODAY+1+i;return{n:'Б-'+(bn++),item:ITEMS[(k+i)%ITEMS.length],client:['Ірина К.','Сергій П.','Ольга М.','Віктор Д.','Наталя Р.'][(k+i)%5],made,until,prepay:i%2?'0 ₴':'1 000 ₴',st:'Очікує',log:[]}})});
const bState=b=>b.st!=='Очікує'?b.st:b.until<TODAY?'Прострочена':b.until===TODAY?'Спливає сьогодні':'Очікує';
const bCls=s=>s==='Видана'?'g':s==='Прострочена'||s==='Скасована'?'r':s==='Спливає сьогодні'?'a':'b';

/* ---- Чек-ины ---- */
const CHK={};STORES.forEach((s,k)=>{CHK[s.id]=STAFF[s.id].slice(0,2).map((p,i)=>({p,plan:(s.close<=18?'09:00':'10:00'),fact:i===1&&k%4===1?'':(s.close<=18?'08:5':'09:5')+(2+k%7),photo:i===1&&k%4===1?false:true}))});
const VISITS=[[16,'atl','10:20','12:05','Перевірка Б/В і викладки','Знайшли 3 пристрої без зарядки, виправили'],[15,'kos','09:50','11:10','Бесіди з ПК','Поставив цілі по послугах'],[12,'cen','11:00','13:30','Плановий візит','Склад у порядку'],[11,'pot','14:10','15:40','Перевірка журналів','Журнал ОП не заповнений — термін до 18.12'],[9,'nep','12:00','13:00','Медіафасад','Ролик працює'],[8,'city','16:00','17:20','Відпрацювання заперечень','Рольові ігри з командою'],[4,'suv','10:00','12:00','Аналіз місяця','План по ТО нижче 70%'],[3,'pus','12:40','14:00','Плановий візит','Потрібна заміна цінників']].map(v=>({day:v[0],sid:v[1],from:v[2],to:v[3],goal:v[4],result:v[5]}));

/* ---- Обучение ---- */
const TRN=[{title:'Послуги: як пропонувати страховку і захист',day:18,time:'10:00',fmt:'Онлайн, Zoom',who:'Усі ПК'},{title:'Новинки Samsung S25',day:22,time:'11:00',fmt:'Онлайн',who:'Усі ПК'},{title:'Розстрочка і кредити: нові умови',day:23,time:'15:00',fmt:'Офлайн, Одеса',who:'Директори та адміни'}];
const TESTS=[{id:'t1',title:'Тест: акції грудня',deadline:19,due:'19.12',cur:true},{id:'t2',title:'Тест: послуги та сервіси',deadline:24,due:'24.12',cur:true},
 {id:'t3',title:'Тест: розстрочка і кредити',due:'28.11'},{id:'t4',title:'Тест: захист екрана та чохли',due:'21.11'},{id:'t5',title:'Тест: iPhone 16 та екосистема Apple',due:'14.11'},{id:'t6',title:'Тест: стандарти обслуговування',due:'31.10'},{id:'t7',title:'Тест: робота з запереченнями',due:'17.10'}];
const TR={};STORES.forEach((s,k)=>{TR[s.id]={};STAFF[s.id].forEach((p,i)=>{TR[s.id][p.id]={t1:(i+k)%4===0?{st:'Не розпочато'}:(i+k)%5===0?{st:'Не склав',score:54}:{st:'Склав',score:80+((i*7+k)%19)},t2:(i+k)%3===0?{st:'Склав',score:91,tries:1}:{st:'Не розпочато'},shot:(i+k)%2===0?'Прийнято ботом':''}})});
STORES.forEach((s,k)=>STAFF[s.id].forEach((p,i)=>{const r=TR[s.id][p.id];if(r.t1.st!=='Не розпочато')r.t1.tries=r.t1.st==='Не склав'?2:1;['t3','t4','t5','t6','t7'].forEach((t,j)=>{const x=(i*3+k*5+j*7)%11;r[t]=x===0?{st:'Не розпочато'}:x<3?{st:'Не склав',score:48+x*7,tries:2}:{st:'Склав',score:72+((i+j*5+k)%27),tries:x<5?2:1}})}));
const passed=(sid,pid)=>TESTS.filter(t=>TR[sid][pid][t.id].st==='Склав').length;
const trPct=sid=>{const l=Object.values(TR[sid]);return Math.round(l.filter(x=>x.t1.st==='Склав').length/l.length*100)};

/* ================= СОСТОЯНИЕ ================= */
let light=false;
try{light=localStorage.getItem('citrus-theme')==='light'}catch(e){}
document.documentElement.classList.toggle('light',light);
const S={schMode:'Тиждень',schWeek:monday(D0),schMonth:new Date(2026,11,1),logged:false,role:'store',me:'kos',who:'',view:'tasks',day:TODAY,sel:'all',npsF:'Усі',mType:'Усі',mStatus:'Усі',bF:'Активні'};

/* ================= ПОМОЩНИКИ ================= */
const P={edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',filter:'<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',expand:'<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',money:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',shop:'<path d="M3 10l2-6h14l2 6M4 10v11h16V10M9 21v-7h6v7M3 10h18"/>',task:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7.5 12 3 3 6-7"/>',users:'<circle cx="9" cy="7" r="3.2"/><path d="M2.5 21v-1.5a6.5 6.5 0 0 1 13 0V21M16 4a3.2 3.2 0 0 1 0 6.2M18.5 14.5a5.5 5.5 0 0 1 3 4.9V21"/>',star:'<path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',bell:'<path d="M18 9a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 21h4"/>',out:'<path d="M10 4H5v16h5M9 12h12m-4-4 4 4-4 4"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12.5 4.5 4.5L19 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',send:'<path d="m3 11 18-8-7 18-3.5-7.5zM10.5 13.5 21 3"/>',left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',moon:'<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',cam:'<path d="M3 8a2 2 0 0 1 2-2h2.5l1.5-2h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',video:'<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>',bag:'<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21a2 2 0 0 1 2-2h13v2"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>',megaphone:'<path d="M3 10v4h4l8 5V5L7 10zM18 9a3 3 0 0 1 0 6"/>',trend:'<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/>',alarm:'<path d="M12 2v3M5 5l2 2M19 5l-2 2"/><path d="M6 21v-6a6 6 0 0 1 12 0v6zM4 21h16"/>'};
const ic=(n,c='')=>'<svg class="i '+c+'" viewBox="0 0 24 24" aria-hidden="true">'+(P[n]||P.grid)+'</svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chip=(t,c='')=>'<span class="chip '+c+'">'+esc(t)+'</span>';
const sum=(a,f)=>a.reduce((x,s)=>x+f(s),0);
const pctCls=v=>v>=90?'g':v>=70?'a':'r';
function card(icon,label,num,note,bar,cls=''){return '<div class="card"><div class="lbl">'+ic(icon)+label+'</div><div class="num '+cls+'">'+num+'</div>'+(bar!=null?'<div class="track"><div class="fill '+(bar>=90?'g':bar<60?'r':'')+'" style="width:'+Math.min(bar,100)+'%"></div></div>':'')+'<div class="note">'+note+'</div></div>'}
function panel(title,body,extra=''){return '<section class="panel"><div class="ph"><h2>'+title+'</h2>'+extra+'</div>'+body+'</section>'}
function seg(opts,cur,act){return '<div class="seg" role="group">'+opts.map(o=>'<button class="'+(o===cur?'on':'')+'" data-a="'+act+'" data-v="'+esc(o)+'">'+esc(o)+'</button>').join('')+'</div>'}
const chk=(on,attrs)=>'<span class="chk '+(on?'on':'')+'" '+(attrs||'')+'>'+(on?ic('check'):'')+'</span>';
const scoped=()=>S.role==='store'?[store(S.me)]:S.role==='tu'?(S.sel==='all'?MINE:[store(S.sel)]):STORES;
const cur=()=>S.role==='store'?S.me:S.sel;   // текущий магазин для постраничных вкладок
const meName=()=>S.role==='store'?'Директор':S.role==='tu'?TUNAME():S.who;
function storeSelect(withAll=true){if(S.role!=='tu')return '';return '<select class="sel" id="selStore" aria-label="Магазин">'+(withAll?'<option value="all">Усі мої магазини</option>':'')+MINE.map(s=>'<option value="'+s.id+'" '+(S.sel===s.id?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select>'}
function fileDrop(id,accept,label){return '<label class="drop">'+ic(accept.startsWith('video')?'video':'cam')+'<span>'+label+'</span><input type="file" id="'+id+'" accept="'+accept+'" multiple></label><div class="thumbs" id="'+id+'-th"></div>'}
const thumbsFor=(n,files,type)=>(files&&files.length?files.map(f=>'<div class="thumb">'+(f.type.startsWith('video')?'<video src="'+f.url+'" muted playsinline></video>':'<img src="'+f.url+'" alt="">')+'</div>').join(''):Array.from({length:n},(_,i)=>'<div class="thumb">'+(type==='video'?'відео':'фото '+(i+1))+'</div>').join(''));

/* ================= НАВИГАЦИЯ ================= */
const NAV={
 store:[['tasks','Задачник','task'],['fin','Показники','chart'],['rating','Рейтинг','trophy'],['nps','NPS','star'],['staff','Графік','users'],['checkin','Чек-ін','pin'],['pen','Штрафні бали','alarm'],['training','Навчання','book']],
 tu:[['overview','Огляд','grid'],['fin','Показники','chart'],['rating','Рейтинг','trophy'],['tasks','Задачник','task'],['photos','Фото завдань','cam'],['nps','NPS','star'],['staff','Графік','users'],['visits','Мої візити','pin'],['pen','Штрафні бали','alarm'],['training','Навчання','book']],
 lead:[['lead','Огляд мережі','grid'],['fin','Показники','chart'],['rating','Рейтинг','trophy'],['tasks','Задачник','task'],['nps','NPS','star'],['photos','Фото завдань','cam'],['pen','Штрафні бали','alarm']]
};
const TITLE={pen:'Штрафні бали',rating:'Рейтинг',fin:'Показники',photos:'Фото завдань',overview:'Огляд магазинів',tasks:'Задачник',nps:'NPS',staff:'Графік персоналу',marketing:'Маркетинг',bookings:'Броні',checkin:'Чек-ін адмінскладу',visits:'Мої візити',training:'Навчання',coverage:'Фото- та відеозвіти по магазинах',lead:'Огляд мережі'};

/* ================= ЗАДАЧНИК ================= */
function weekStrip(sid){return '<div class="wkgrid">'+WEEK.map((d,i)=>{const l=tasksFor(d),sts=l.map(t=>tState(sid,t,d)),c={ok:0,wip:0,bad:0,plan:0};sts.forEach(x=>c[x]++);const st=!l.length?'plan':d>TODAY?'plan':c.bad?'bad':c.wip?'wip':'ok';const sub=!l.length?'вихідний':d>TODAY?l.length+' зав.':c.bad?c.bad+' не закрито':c.wip?c.ok+'/'+l.length+' · в роботі':'усе виконано';return '<button class="wk wks st-'+st+(d===S.day?' on':'')+(d===TODAY?' today':'')+'" data-a="day" data-v="'+d+'"><span class="wkh"><small>'+WD[i]+'</small>'+(d===TODAY?'<em>сьогодні</em>':'')+'</span><b>'+d+'</b><small class="wsub">'+sub+'</small>'+(l.length?'<span class="wbar">'+['ok','wip','bad','plan'].filter(k=>c[k]).map(k=>'<span class="sb-'+k+'" style="flex:'+c[k]+'"></span>').join('')+'</span>':'')+'</button>'}).join('')+'</div>'}
/* статус: ok — виконано (зелений), wip — в роботі (жовтий), bad — не закрито (червоний), plan — заплановано */
const CLOSE_PASSED=false; // у робочій версії: чи минув час закриття магазину сьогодні
function tState(sid,t,day){if(isDone(sid,t.key))return 'ok';if(day>TODAY)return 'plan';if(t.win&&TODAY<=t.win.to)return 'wip';if(day<TODAY||CLOSE_PASSED)return 'bad';return 'wip'}
const ST_L={ok:'Виконано',wip:'В роботі',bad:'Не закрито',plan:'Заплановано'};
const stIco=st=>'<span class="sti sti-'+st+'">'+ic(st==='ok'?'check':st==='bad'?'alarm':st==='plan'?'cal':'clock')+'</span>';
function stBar(arr){const c={ok:0,wip:0,bad:0,plan:0};arr.forEach(x=>c[x]++);const n=arr.length||1;return '<div class="stbar-w"><div class="stbar">'+['ok','wip','bad','plan'].filter(k=>c[k]).map(k=>'<span class="sb-'+k+'" style="flex:'+c[k]+'"></span>').join('')+'</div><div class="stleg">'+['ok','wip','bad','plan'].filter(k=>c[k]).map(k=>'<span><i class="sb-'+k+'"></i>'+ST_L[k]+' · <b>'+c[k]+'</b></span>').join('')+'</div></div>'}
function tCard(sid,t,day){const d=DONE[sid][t.key],on=!!d?.done,late=!on&&day<TODAY;const tag=t.type==='report'?chip('Звіт','b'):t.type==='talks'?chip('По співробітниках','b'):t.type==='photo'?chip('Фото','o'):t.type==='edu'?chip('Навчання','b'):t.type==='bu'?chip('Цифри в таблицю','b'):'';const st=tState(sid,t,day);return '<button class="tk blk st-'+st+(on?' done':'')+'" data-task="'+t.key+'" data-day="'+day+'">'+chk(on,'data-toggle="'+t.key+'" data-day="'+day+'" title="Відмітити"')+'<span class="t"><b>'+esc(t.t)+'</b>'+(t.d?'<small>'+esc(t.d)+'</small>':'')+'<span class="tags">'+chip(t.grp.split(' · ')[0])+'<span class="pill pill-'+st+'">'+ST_L[st]+(on&&d.at?' · '+esc(d.at):'')+'</span>'+tag+(!on&&t.win&&day<=t.win.to?chip('До '+t.win.to+' '+MONTH,'a'):'')+(d?.comment?chip('Є коментар'):'')+(phOf(sid,t.key).length?chip('Фото · '+phOf(sid,t.key).length,'o'):'')+'</span></span></button>'}
function taskList(sid,day){
 const l=tasksFor(day);if(!l.length)return '<div class="empty">У суботу в задачнику немає обов’язкових завдань.</div>';
 const by={bad:[],wip:[],plan:[],ok:[]};l.forEach(t=>by[tState(sid,t,day)].push(t));
 const LBL={bad:'Не закрито',wip:'В роботі',plan:'Заплановано',ok:'Виконано'},HINT={bad:'Термін минув — потрібно закрити',wip:'Потрібно виконати сьогодні',plan:'Ще не настав день',ok:'Закрито'};
 return stBar(l.map(t=>tState(sid,t,day)))+'<div class="kan">'+['bad','wip','plan','ok'].filter(k=>by[k].length).map(k=>'<section class="kcol st-'+k+'"><div class="kh">'+stIco(k)+'<span class="t"><b>'+LBL[k]+'</b><small>'+HINT[k]+'</small></span><span class="kc">'+by[k].length+'</span></div><div class="blks">'+by[k].map(t=>tCard(sid,t,day)).join('')+'</div></section>').join('')+'</div>';
}
/* ================= ЗАДАЧІ ВІД ТУ / КЕРІВНИКІВ ================= */
const TUS=[...new Set(STORES.map(s=>s.tu))];
const ddate=d=>{const x=new Date(2026,11,d);return x.getDate()+' '+MONG[x.getMonth()]};
const CT=[
 {id:'ct1',title:'Перевірити цінники на новорічну акцію',desc:'Звірити цінники на вітрині та стелажах з акційним прайсом. Невідповідності виправити, фото вітрини після перевірки.',due:19,by:'Андрій',byRole:'lead',target:'tt',rcp:STORES.map(s=>s.id),photo:true,urgent:false,created:16,done:{}},
 {id:'ct2',title:'Надіслати графік роботи на святкові дні',desc:'Погодити з директорами графік 31.12–02.01 і надіслати у загальний чат керівників.',due:18,by:'Микита',byRole:'lead',target:'tu',rcp:TUS,photo:false,urgent:true,created:15,done:{}},
 {id:'ct3',title:'Новорічний декор у вітрині',desc:'Оформити вітрину за гайдом маркетингу. Фото загального виду та зблизька.',due:17,by:'Олег Соловйов',byRole:'tu',target:'tt',rcp:MINE.map(s=>s.id),photo:true,urgent:false,created:14,done:{}},
 {id:'ct4',title:'Інвентаризація аксесуарів',desc:'Перерахувати чохли та захисні скла, розбіжності внести в акт.',due:15,by:'Андрій',byRole:'lead',target:'tt',rcp:['zab','kos','atl'],photo:false,urgent:true,created:12,done:{}}];
CT[0].rcp.forEach((r,i)=>{if(i%5<3)CT[0].done[r]={at:'17 груд, '+(10+i%8)+':'+(10+i%40),by:'Директор',comment:'Цінники звірено'}});
CT[1].done[TUS[1]]={at:'16 груд, 18:20',by:TUS[1],comment:'Надіслано'};CT[1].done[TUS[2]]={at:'17 груд, 09:05',by:TUS[2],comment:''};
CT[2].rcp.forEach((r,i)=>{if(i%3!==1)CT[2].done[r]={at:'17 груд, '+(9+i%6)+':'+(15+i*3)%60,by:'Директор',comment:'Готово, фото додано'}});
CT[3].done.kos={at:'15 груд, 17:40',by:'Директор',comment:'Розбіжностей немає'};
const ctName=(t,r)=>t.target==='tu'?r:store(r).name;
const ctSt=(t,r)=>t.done[r]?'ok':t.due<TODAY?'bad':'wip';
const ctFor=(kind,id)=>CT.filter(t=>t.target===kind&&t.rcp.includes(id));
const ctMine=()=>CT.filter(t=>t.by===meName());
const ctDue=t=>t.due<TODAY?'<span class="r">термін минув '+ddate(t.due)+'</span>':t.due===TODAY?'<span class="a">до кінця сьогодні</span>':'до '+ddate(t.due);
function ctRow(t,r){const st=ctSt(t,r);return '<button class="ctr st-'+st+'" data-ct="'+t.id+'" data-ctr="'+esc(r)+'">'+stIco(st)+'<span class="t"><b>'+esc(t.title)+(t.urgent?' <em class="urg">терміново</em>':'')+'</b><small>від '+esc(t.by)+' · '+ctDue(t)+(t.photo?' · '+ic('cam')+'фото':'')+'</small></span><span class="pill pill-'+st+'">'+ST_L[st]+'</span></button>'}
function ctMineRow(t){const n=t.rcp.length,d=t.rcp.filter(r=>t.done[r]).length,late=t.due<TODAY?n-d:0,st=d===n?'ok':late?'bad':'wip';
 return '<button class="ctm st-'+st+'" data-ctm="'+t.id+'"><span class="t"><b>'+esc(t.title)+(t.urgent?' <em class="urg">терміново</em>':'')+'</b><small>'+(t.target==='tu'?'Для ТУ':'Для ТТ')+' · '+n+' отримувачів · '+ctDue(t)+'</small>'+stBar(t.rcp.map(r=>ctSt(t,r)))+'</span><span class="ctm-n"><b>'+d+'<small>/'+n+'</small></b>виконали</span></button>'}
function ctBlock(){
 const btn='<button class="btn pri ctnew" data-a="ctNew">'+ic('plus')+'Створити задачу</button>';
 const mine=ctMine(),forMe=S.role==='tu'?ctFor('tu',meName()):[];
 const head='<div class="ct-bar"><div><b>Задачі для команди</b><small>'+(S.role==='tu'?'Ставте задачі своїм та іншим ТТ або ТУ':'Ставте задачі ТУ або торговим точкам')+'</small></div>'+btn+'</div>';
 const others=S.role==='lead'?CT.filter(t=>t.by!==meName()):[];
 const pMine=panel('Створені вами задачі · '+mine.length,mine.length?'<div class="ctl">'+mine.map(ctMineRow).join('')+'</div>':'<div class="empty">Ви ще не створили жодної задачі</div>');
 const p2=forMe.length?panel('Задачі для вас від керівництва','<div class="ctl">'+forMe.map(t=>ctRow(t,meName())).join('')+'</div>'):others.length?panel('Задачі колег і ТУ · '+others.length,'<div class="ctl">'+others.map(t=>ctMineRow(t).replace('<small>','<small>від '+esc(t.by)+' · ')).join('')+'</div>'):'';
 return head+(p2?'<div class="grid2 two" style="margin-bottom:16px">'+p2+pMine+'</div>':pMine+'<div style="height:16px"></div>');
}
function ctStoreBlock(sid){const L=ctFor('tt',sid);if(!L.length)return '';const open_=L.filter(t=>!t.done[sid]).length;
 return panel('Задачі від ТУ та керівництва',' <div class="ctl">'+L.sort((a,b)=>!!a.done[sid]-!!b.done[sid]||a.due-b.due).map(t=>ctRow(t,sid)).join('')+'</div>','<span class="note2">'+(open_?open_+' не виконано':'усе виконано')+'</span>')+'<div style="height:16px"></div>'}
function ctOpen(id,r){const t=CT.find(x=>x.id===id),st=ctSt(t,r),d=t.done[r],canDo=(t.target==='tt'&&(S.role==='store'||S.role==='tu'))||(t.target==='tu'&&S.role==='tu');
 open(mhead(esc(t.title),chip(ST_L[st],st==='ok'?'g':st==='bad'?'r':'a')+' '+(t.urgent?chip('Терміново','r'):'')+' · від '+esc(t.by))+'<div class="mb ctd"><div class="kv"><div>Отримувач<b>'+esc(ctName(t,r))+'</b></div><div>Термін<b>'+ddate(t.due)+'</b></div><div>Створено<b>'+ddate(t.created)+'</b></div></div><p style="margin:0">'+esc(t.desc||'Без опису')+'</p>'+(t.photo?'<div class="note2">'+ic('cam')+' Потрібне фото — додайте його у «Фото завдань»</div>':'')+
 (d?'<div class="ct-done">'+ic('check')+'<div><b>Виконано · '+esc(d.at)+'</b><small>'+esc(d.by)+(d.comment?' · '+esc(d.comment):'')+'</small></div></div>':canDo?'<label class="fl">Коментар до виконання<textarea class="inp" id="ct-c" rows="2" placeholder="Що зроблено"></textarea></label>':'')+
 '<div class="acts"><button class="btn sec" data-a="close">Закрити</button>'+(canDo?(d?'<button class="btn sec" data-a="ctUndo" data-v="'+t.id+'|'+esc(r)+'">Скасувати виконання</button>':'<button class="btn pri" data-a="ctDone" data-v="'+t.id+'|'+esc(r)+'">'+ic('check')+'Виконано</button>'):'')+'</div></div>')}
function ctOpenMine(id){const t=CT.find(x=>x.id===id),n=t.rcp.length,d=t.rcp.filter(r=>t.done[r]).length;
 const rows=[...t.rcp].sort((a,b)=>({bad:0,wip:1,ok:2}[ctSt(t,a)]-{bad:0,wip:1,ok:2}[ctSt(t,b)])).map(r=>{const st=ctSt(t,r),x=t.done[r];return '<div class="ctx st-'+st+'">'+stIco(st)+'<span class="t"><b>'+esc(ctName(t,r))+'</b><small>'+(x?esc(x.at)+(x.comment?' · '+esc(x.comment):''):st==='bad'?'термін минув':'ще не виконано')+'</small></span><span class="pill pill-'+st+'">'+ST_L[st]+'</span></div>'}).join('');
 open(mhead(esc(t.title),(t.target==='tu'?'Для ТУ':'Для ТТ')+' · до '+ddate(t.due)+(t.urgent?' · '+chip('Терміново','r'):''))+'<div class="mb"><p style="margin:0">'+esc(t.desc||'Без опису')+'</p><div class="tkhead"><b>Виконали: '+d+' з '+n+'</b>'+stBar(t.rcp.map(r=>ctSt(t,r)))+'</div><div class="ctxl">'+rows+'</div><div class="acts">'+(t.by===meName()?'<button class="btn sec" data-a="ctDel" data-v="'+t.id+'">'+ic('x')+'Видалити задачу</button>':'<span class="note2">Автор: '+esc(t.by)+'</span>')+(t.by===meName()&&d<n?'<button class="btn pri" data-a="ctRemind" data-v="'+t.id+'">Нагадати тим, хто не виконав ('+(n-d)+')</button>':'')+'</div></div>');modal.classList.add('mbig')}
function ctNew(){const lead=S.role==='lead',tg=S.ctT||'tt',meTU=lead?null:(MINE[0]||{}).tu;
 const tuL=[...TUS].sort((a,b)=>(b===meTU)-(a===meTU)),regs=[...new Set(STORES.map(s=>s.region))];
 const list=tg==='tu'?'<div class="ctq"><button class="btn sec" data-a="ctAll" data-v="1">Обрати всіх</button><button class="btn sec" data-a="ctAll" data-v="0">Очистити</button><span class="ctcnt" id="ctcnt"></span></div><div class="ctpick">'+TUS.filter(u=>u!==meTU).map(u=>'<label class="ckl"><input type="checkbox" name="ctr" value="'+esc(u)+'"'+(lead?' checked':'')+'><span><b>'+esc(u)+'</b><small>'+STORES.filter(s=>s.tu===u).length+' ТТ · регіон '+esc(STORES.find(s=>s.tu===u).region)+'</small></span></label>').join('')+'</div>':
  '<div class="ctq"><button class="btn sec" data-a="ctAll" data-v="1">Обрати всі</button><button class="btn sec" data-a="ctAll" data-v="0">Очистити</button>'+(lead?'':'<button class="btn sec" data-a="ctMine">Тільки мої ТТ</button>')+regs.map(r=>'<button class="btn sec" data-a="ctReg" data-v="'+esc(r)+'">'+esc(r)+'</button>').join('')+'<span class="ctcnt" id="ctcnt"></span></div><div class="ctpick">'+tuL.map(u=>{const L=STORES.filter(s=>s.tu===u);return '<div class="ctg"><button class="ctg-h" data-a="ctTU" data-v="'+esc(u)+'" title="Обрати / зняти всі ТТ цього ТУ">'+ic('check')+'<b>'+esc(u)+(u===meTU?' · мої ТТ':'')+'</b><small>регіон '+esc(L[0].region)+' · '+L.length+' ТТ</small></button>'+L.map(s=>'<label class="ckl"><input type="checkbox" name="ctr" value="'+s.id+'" data-reg="'+esc(s.region)+'" data-tu="'+esc(u)+'" data-mine="'+(u===meTU?1:0)+'"'+(u===meTU?' checked':'')+'><span><b>'+esc(s.name)+'</b><small>'+esc(s.city)+'</small></span></label>').join('')+'</div>'}).join('')+'</div>';
 open(mhead('Нова задача','Для ТУ або торгових точок будь-якого регіону')+'<div class="mb ctform"><div class="tabs">'+seg(['Торговим точкам','ТУ'],tg==='tu'?'ТУ':'Торговим точкам','ctT')+'</div>'+'<label class="fl">Назва задачі *<input class="inp" id="ct-t" maxlength="90" placeholder="Наприклад: перевірити цінники на акцію"></label>'+
  '<label class="fl">Опис<textarea class="inp" id="ct-d" rows="3" placeholder="Що саме зробити, як звітувати"></textarea></label>'+
  '<div class="ctrow"><label class="fl">Термін<input class="inp" type="date" id="ct-due" min="2026-12-17" max="2026-12-31" value="2026-12-19"></label><label class="ckl inl"><input type="checkbox" id="ct-urg"><span><b>Терміново</b></span></label><label class="ckl inl"><input type="checkbox" id="ct-ph"><span><b>Потрібне фото</b></span></label></div>'+
  '<div class="fl">Кому</div>'+list+
  '<div class="acts"><button class="btn sec" data-a="close">Скасувати</button><button class="btn pri" data-a="ctSave">'+ic('check')+'Надіслати задачу</button></div></div>');modal.classList.add('mbig');ctCount()}
function ctCount(){const el=document.getElementById('ctcnt');if(el)el.textContent='обрано: '+modal.querySelectorAll('input[name=ctr]:checked').length}

function tbcDetail(sid){const s=store(sid),tl=tasksFor(TODAY),sts=tl.map(t=>tState(sid,t,TODAY)),dn=sts.filter(x=>x==='ok').length,w=weekPct(sid);
 const late=[];WEEK.filter(x=>x<TODAY).forEach(d=>tasksFor(d).forEach(t=>{if(tState(sid,t,d)==='bad')late.push({t,d})}));
 const tk=Object.keys(TALKS[sid]).length,tkA=STAFF[sid].filter(p=>p.role!=='Директор').length,cts=ctFor('tt',sid);
 const grp=k=>tl.map((t,i)=>({t,st:sts[i]})).filter(x=>x.st===k);
 const li=(t,st,sub)=>'<div class="tdl st-'+st+'">'+stIco(st)+'<span class="t"><b>'+esc(t.t)+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><span class="pill pill-'+st+'">'+ST_L[st]+'</span></div>';
 const sec=(title,items,cls)=>items.length?'<div class="tds"><h4 class="'+(cls||'')+'">'+title+' · '+items.length+'</h4>'+items.join('')+'</div>':'';
 open(mhead(esc(s.name),esc(s.city)+' · закриття '+s.close+':00 · '+WDF[dow(TODAY)]+', '+TODAY+' '+MONTH)+'<div class="mb">'+
  '<div class="tdk"><div><small>Сьогодні</small><b class="'+(dn===tl.length?'g':sts.includes('bad')?'r':'a')+'">'+dn+'/'+tl.length+'</b></div><div><small>Тиждень</small><b class="'+pctCls(w)+'">'+w+'%</b></div><div><small>Прострочено</small><b class="'+(late.length?'r':'g')+'">'+late.length+'</b></div><div><small>Бесіди з ПК</small><b class="'+(tk>=tkA?'g':tk?'a':'r')+'">'+tk+'/'+tkA+'</b></div></div>'+stBar(sts)+
  sec('Не закрито сьогодні',grp('bad').map(x=>li(x.t,'bad',x.t.d)),'r')+sec('В роботі',grp('wip').map(x=>li(x.t,'wip',x.t.d)),'a')+sec('Прострочено за тиждень',late.map(x=>li(x.t,'bad',WDF[dow(x.d)]+', '+x.d+' '+MONTH)),'r')+
  sec('Задачі від ТУ та керівництва',cts.map(t=>li({t:t.title},ctSt(t,sid),'від '+esc(t.by)+' · до '+ddate(t.due))),'')+sec('Виконано сьогодні',grp('ok').map(x=>li(x.t,'ok','')),'g')+
  '<div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-pick="'+sid+'" data-go2="tasks">Відкрити задачник магазину'+ic('right')+'</button></div></div>');modal.classList.add('mbig')}
function tuWeek(){const N=MINE.length;
 const cell=(sid,d)=>{const l=tasksFor(d);if(!l.length)return{st:'off',txt:'вихідний',n:''};if(d>TODAY)return{st:'plan',txt:l.length+' зав.',n:''};const c={ok:0,wip:0,bad:0,plan:0};l.forEach(t=>c[tState(sid,t,d)]++);const st=c.bad?'bad':c.wip?'wip':'ok';return{st,n:c.ok+'/'+l.length,txt:st==='ok'?'закрито':st==='bad'?c.bad+' не закрито':'в роботі'}};
 const head=WEEK.map((d,i)=>{const past=d<=TODAY,cs=MINE.map(s=>cell(s.id,d).st),ok=cs.filter(x=>x==='ok').length,bad=cs.filter(x=>x==='bad').length;return '<th scope="col" class="tw-d'+(d===TODAY?' today':'')+'"><span>'+WD[i]+' <b>'+d+'</b>'+(d===TODAY?'<em>сьогодні</em>':'')+'</span>'+(past?'<small><i class="g">'+ic('check')+ok+'</i><i class="r">'+ic('alarm')+bad+'</i></small><span class="tw-bar"><i class="ok" style="flex:'+ok+'"></i><i class="wip" style="flex:'+(N-ok-bad)+'"></i><i class="bad" style="flex:'+bad+'"></i></span>':'<small class="m">план</small>')+'</th>'}).join('');
 const rows=MINE.map(s=>{const w=weekPct(s.id);return '<tr><th scope="row" class="tw-n"><button data-pick="'+s.id+'" data-go2="tasks"><b>'+esc(s.name)+'</b><small>'+s.city+'</small></button></th>'+WEEK.map(d=>{const c=cell(s.id,d);return '<td class="'+(d===TODAY?'today':'')+'">'+(c.st==='off'?'<span class="twc off">'+c.txt+'</span>':'<button class="twc st-'+c.st+'" data-a="twCell" data-v="'+s.id+'|'+d+'" title="'+esc(s.name)+', '+d+' '+MONTH+': '+c.txt+'">'+(c.st==='plan'?'':'<span class="twi">'+stIco(c.st==='plan'?'wip':c.st)+'</span>')+'<b>'+(c.n||c.txt)+'</b>'+(c.n?'<small>'+c.txt+'</small>':'')+'</button>')+'</td>'}).join('')+'<td class="tw-w"><b class="'+pctCls(w)+'">'+w+'%</b></td></tr>'}).join('');
 return '<section class="panel tw-panel"><div class="ph"><h2>'+ic('cal')+' Тиждень по ТТ — хто закрив задачі</h2><span class="note2">Клацніть клітинку — задачник ТТ за цей день</span></div><div class="tw-wrap"><table class="tw"><thead><tr><th scope="col" class="tw-n">Торгова точка</th>'+head+'<th scope="col" class="tw-w">Тиждень</th></tr></thead><tbody>'+rows+'</tbody></table></div></section><div style="height:16px"></div>'}
function vTasks(){
 if(S.role==='lead')return ctBlock();
 if(S.role==='tu'&&S.sel==='all'){
  const cards=MINE.map(s=>{const tl=tasksFor(TODAY),sts=tl.map(t=>tState(s.id,t,TODAY)),dn=sts.filter(x=>x==='ok').length,all=tl.length,p=all?Math.round(dn/all*100):0,w=weekPct(s.id);
   const bad=tl.filter((t,i)=>sts[i]==='bad'),wip=tl.filter((t,i)=>sts[i]==='wip');
   let late=0;WEEK.filter(x=>x<TODAY).forEach(d=>tasksFor(d).forEach(t=>{if(tState(s.id,t,d)==='bad')late++}));
   const tk=Object.keys(TALKS[s.id]).length,tkA=STAFF[s.id].filter(p=>p.role!=='Директор').length;
   const st=bad.length?'bad':wip.length||late?'wip':'ok';
   const R=2*Math.PI*26;
   const li=(t,c)=>'<li class="'+c+'">'+stIco(c)+'<span>'+esc(t.t)+'</span></li>';
   const open=[...bad.map(t=>li(t,'bad')),...wip.map(t=>li(t,'wip'))];
   const ex=(S.tbcOpen||{})[s.id];
   return {st,p,html:'<article class="tbc tbc-c st-'+st+(ex?' ex':'')+'" data-pick="'+s.id+'" data-go2="tasks" role="button" tabindex="0" aria-label="Відкрити задачник: '+esc(s.name)+'">'+
   '<header class="tbc-h"><div class="tbc-ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" class="bg"/><circle cx="32" cy="32" r="26" class="fg" stroke-dasharray="'+(R*p/100).toFixed(1)+' '+R.toFixed(1)+'"/></svg><b>'+dn+'<small>/'+all+'</small></b></div><div class="tbc-n"><h3>'+esc(s.name)+'</h3><span>'+s.city+' · до '+s.close+':00</span></div><span class="tbc-st pill-'+st+'" title="'+ST_L[st]+'">'+ic(st==='ok'?'check':st==='bad'?'alarm':'clock')+'</span></header>'+
   stBar(sts)+
   '<div class="tbc-m"><span title="Виконання за тиждень">Тиж <b class="'+pctCls(w)+'">'+w+'%</b></span><span title="Прострочено за тиждень">Простр. <b class="'+(late?'r':'g')+'">'+late+'</b></span><span title="Бесіди з ПК">ПК <b class="'+(tk>=tkA?'g':tk?'a':'r')+'">'+tk+'/'+tkA+'</b></span><button class="tbc-x" data-tbx="'+s.id+'">Детальніше'+ic('right')+'</button></div>'+
   
   '</article>'}});
  const ord={bad:0,wip:1,ok:2};cards.sort((x,y)=>ord[x.st]-ord[y.st]||x.p-y.p);
  const cnt=k=>cards.filter(c=>c.st===k).length;
  const allT=sum(MINE,s=>dayStat(s.id,TODAY).all),allD=sum(MINE,s=>dayStat(s.id,TODAY).done);
  return '<div class="kpis">'+card('task','Сьогодні по магазинах',allD+' <small>/ '+allT+'</small>','Виконано завдань на '+TODAY+' '+MONTH,Math.round(allD/allT*100))+card('cal','Тиждень',Math.round(sum(MINE,s=>weekPct(s.id))/MINE.length)+'%','Середнє виконання з понеділка',Math.round(sum(MINE,s=>weekPct(s.id))/MINE.length))+card('alarm','Відстають сьогодні',MINE.filter(s=>dayStat(s.id,TODAY).done/dayStat(s.id,TODAY).all<.5).length,'Магазинів із виконанням нижче 50%',null,'r')+card('users','Бесіди з ПК',sum(MINE,s=>Object.keys(TALKS[s.id]).length)+' <small>/ '+sum(MINE,s=>STAFF[s.id].length-1)+'</small>','Проведено за тиждень')+'</div>'+
  ctBlock()+tuWeek()+'<div class="tbc-head"><h2>Задачник магазинів · '+WDF[dow(TODAY)]+', '+TODAY+' '+MONTH+'</h2><div class="tbc-leg"><span class="pill pill-bad">'+ic('alarm')+'Не закрито · '+cnt('bad')+'</span><span class="pill pill-wip">'+ic('clock')+'В роботі · '+cnt('wip')+'</span><span class="pill pill-ok">'+ic('check')+'Виконано · '+cnt('ok')+'</span></div></div><div class="tbc-grid">'+cards.map(c=>c.html).join('')+'</div>';
 }
 const sid=cur(),st=dayStat(sid,S.day);
 const lvl=(v,g,a)=>v>=g?'ok':v>=a?'wip':'bad',wp=weekPct(sid),mw=winOf(TODAY)>=0?MONTHLY[winOf(TODAY)]:null,mt=mw?mw.list.map((x,i)=>isDone(sid,'m'+winOf(TODAY)+'_'+i)):[],tk=Object.keys(TALKS[sid]).length,tkAll=STAFF[sid].length-1,ds=tasksFor(S.day).map(t=>tState(sid,t,S.day)),dst=ds.includes('bad')?'bad':ds.includes('wip')?'wip':ds.length&&ds.every(x=>x==='plan')?'plan':'ok';
 const T=(st,icon,label,val,sub,bar)=>'<div class="tile st-'+st+'"><span class="tl">'+ic(icon)+label+'</span><b>'+val+'</b>'+(bar!=null?'<span class="mbar"><span style="width:'+Math.min(100,bar)+'%"></span></span>':'')+'<span class="tsub">'+sub+'</span></div>';
 return (S.role==='tu'?'<div class="ct-bar sm"><div><b>Задача для цієї ТТ</b><small>Буде видно директору в задачнику</small></div><button class="btn pri ctnew" data-a="ctNew1">'+ic('plus')+'Створити задачу</button></div>':'')+ctStoreBlock(sid)+'<div class="tiles tbk">'+T(dst,'task',(S.day===TODAY?'Сьогодні':S.day+' '+MONTH),st.done+'<small> / '+st.all+'</small>',WDF[dow(S.day)]+' · '+ST_L[dst].toLowerCase(),st.all?st.done/st.all*100:100)+T(lvl(wp,85,70),'cal','Тиждень',wp+'%','Виконання з понеділка',wp)+(mw?T(mt.every(Boolean)?'ok':'wip','clock','За числами '+mw.from+'–'+mw.to,mt.filter(Boolean).length+'<small> / '+mt.length+'</small>',mt.every(Boolean)?'Усе виконано':'До '+mw.to+' '+MONTH,mt.filter(Boolean).length/mt.length*100):T('plan','clock','За числами','—','Зараз немає вікна',null))+T(tk>=tkAll?'ok':tk>=tkAll/2?'wip':'bad','users','Бесіди з ПК',tk+'<small> / '+tkAll+'</small>','Проведено цього тижня',tk/tkAll*100)+'</div>'+'</div>'+
 panel('Тиждень 14–20 '+MONTH,weekStrip(sid))+'<div style="height:16px"></div>'+panel(WDF[dow(S.day)]+', '+S.day+' '+MONTH,taskList(sid,S.day),'<span class="note2">Натисніть на завдання, щоб відкрити деталі</span>')+'<div style="height:16px"></div>'+photoArchive(sid);
}
function phThumb(p,big){const dl=daysLeft(p);return '<button class="phx" data-ph="'+p.id+'" aria-label="Фото від '+fmtD(p.at)+'"><img src="'+p.url+'" alt=""><span class="ph-d">'+fmtD(p.at)+'</span><span class="ph-l '+(dl<=3?'r':dl<=7?'a':'')+'">'+(dl<=0?'сьогодні':'ще '+dl+' дн.')+'</span></button>'}
function photoBlock(sid,key,req){const l=phOf(sid,key);return '<div class="phb"><div class="phh"><b>Фото'+(l.length?' · '+l.length:'')+(req?' <span class="chip o">обов’язково</span>':'')+'</b><span class="note2">Зберігаються '+RET+' днів, потім видаляються автоматично</span></div>'+(l.length?'<div class="phs">'+l.map(p=>phThumb(p)).join('')+'</div>':'')+fileDrop('tfiles','image/*','Додати фото · можна кілька')+'</div>'}
function openPhoto(id){const sid=Object.keys(PHOTOS).find(k=>PHOTOS[k].some(x=>x.id===id));if(!sid)return;const p=PHOTOS[sid].find(x=>x.id===id);const dl=daysLeft(p),del=new Date(p.at+RET*DAY);
 open(mhead(esc(p.task),'Завантажено '+new Date(p.at).toLocaleString('uk-UA',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' · '+esc(p.by)+' · '+esc(store(sid).name))+'<div class="mb"><img src="'+p.url+'" alt="" style="width:100%;max-height:60vh;object-fit:contain;border-radius:14px;background:#0b0d12"><div class="kv"><div>Видалиться<b style="font-size:15px" class="'+(dl<=3?'r':'')+'">'+del.getDate()+' '+MONG[del.getMonth()]+'</b></div><div>Залишилось<b style="font-size:15px">'+Math.max(dl,0)+' дн.</b></div><div>Розмір<b style="font-size:15px">'+(p.size/1048576).toFixed(1).replace('.',',')+' МБ</b></div></div><div class="acts">'+(S.role!=='lead'?'<button class="btn sec" data-a="phDel" data-v="'+sid+'|'+p.id+'">'+ic('x')+'Видалити</button>':'')+'<button class="btn sec" data-a="close">Закрити</button></div></div>');modal.classList.add('mbig')}
function photoArchive(sid){const l=[...(PHOTOS[sid]||[])].sort((a,b)=>b.at-a.at),soon=l.filter(p=>daysLeft(p)<=3).length,mb=sum(l,p=>p.size)/1048576;
 return panel('Фотоархів завдань · останні '+RET+' днів',(l.length?'<div class="phs" style="padding:0 18px 8px">'+l.map(p=>'<div class="pha">'+phThumb(p)+'<small>'+esc(p.task)+'</small></div>').join('')+'</div>':'<div class="empty">Фото ще немає</div>')+'<div class="legend"><span>'+l.length+' фото · '+mb.toFixed(1).replace('.',',')+' МБ</span>'+(soon?'<span class="r">'+soon+' фото видаляться протягом 3 днів</span>':'')+'<span>Старші за '+RET+' днів видаляються автоматично'+(PURGED_BY[sid]?' · сьогодні видалено '+PURGED_BY[sid]+' шт.':'')+'</span></div>','<span class="note2">Натисніть на фото, щоб відкрити</span>')}
function vPhotos(){
 const base=S.role==='lead'?STORES:MINE,regs=[...new Set(base.map(s=>s.region))];
 const per=S.phPer||'Тиждень',from=per==='Сьогодні'?new Date(2026,11,TODAY).getTime():NOWF()-(per==='Тиждень'?7:RET)*DAY;
 let L=base;if(S.role==='lead'&&S.phReg&&S.phReg!=='Уся мережа')L=L.filter(s=>s.region===S.phReg);if(S.phStore&&S.phStore!=='all')L=L.filter(s=>s.id===S.phStore);
 const ph=sid=>(PHOTOS[sid]||[]).filter(p=>p.at>=from).sort((a,b)=>b.at-a.at);
 const all=L.flatMap(s=>ph(s.id)),withPh=L.filter(s=>ph(s.id).length).length;
 const tpt=tasksFor(TODAY).filter(t=>t.type==='photo'&&!t.win);
 const missing=L.filter(s=>tpt.some(t=>!phOf(s.id,t.key).length));
 const soon=L.reduce((a,s)=>a+(PHOTOS[s.id]||[]).filter(p=>daysLeft(p)<=3).length,0);
 const ctrls='<div class="ptools" style="margin-bottom:16px">'+seg(['Сьогодні','Тиждень','30 днів'],per,'phPer')+(S.role==='lead'?seg(['Уся мережа',...regs],S.phReg||'Уся мережа','phReg'):'')+'<select class="sel" id="phStore" aria-label="Магазин"><option value="all">Усі магазини</option>'+(S.role==='lead'&&S.phReg&&S.phReg!=='Уся мережа'?base.filter(s=>s.region===S.phReg):base).map(s=>'<option value="'+s.id+'" '+(S.phStore===s.id?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></div>';
 const kp='<div class="kpis">'+card('cam','Фото за період',all.length,per==='Сьогодні'?'Завантажено сьогодні':per==='Тиждень'?'За останні 7 днів':'За 30 днів')+card('shop','Магазинів із фото',withPh+' <small>/ '+L.length+'</small>','Хоча б одне фото за період',L.length?Math.round(withPh/L.length*100):0)+card('alarm','Без фотозвіту сьогодні',missing.length,tpt.length?'<span class="'+(missing.length?'r':'g')+'">'+esc(tpt.map(t=>t.t).join(', '))+'</span>':'Сьогодні фото-завдань немає',null,missing.length?'r':'g')+card('clock','Видаляться за 3 дні',soon,'Фото старші 27 днів')+'</div>';
 const miss=missing.length&&tpt.length?panel('Немає фото по сьогоднішніх фото-завданнях','<div class="sgrid">'+missing.slice(0,24).map(s=>'<button class="sbox" data-scard="'+s.id+'"><b>'+esc(s.name)+'</b><small>'+esc(s.city)+(S.role==='lead'?' · '+esc(s.tu):'')+'</small>'+chip('Немає фото','r')+'</button>').join('')+(missing.length>24?'<span class="m" style="align-self:center">і ще '+(missing.length-24)+'</span>':'')+'</div>')+'<div style="height:16px"></div>':'';
 const lim=S.phStore&&S.phStore!=='all'?999:8;
 const groups=L.filter(s=>ph(s.id).length).map(s=>{const l=ph(s.id);return '<section class="panel" style="margin-bottom:12px"><div class="ph"><h2 style="font-size:15.5px"><button data-a="phPick" data-v="'+s.id+'" style="text-align:left">'+esc(s.name)+' <span class="m" style="font:500 13px Inter,sans-serif">· '+esc(s.city)+(S.role==='lead'?' · '+esc(s.tu):'')+'</span></button></h2><span class="note2">'+l.length+' фото</span></div><div class="phs" style="padding:0 18px 14px">'+l.slice(0,lim).map(p=>'<div class="pha">'+phThumb(p)+'<small>'+esc(p.task)+'</small></div>').join('')+(l.length>lim?'<button class="sbox" data-a="phPick" data-v="'+s.id+'" style="place-content:center;text-align:center"><b>+'+(l.length-lim)+'</b><small>показати всі</small></button>':'')+'</div></section>'}).join('');
 return ctrls+kp+miss+(groups||panel('Фото','<div class="empty">За цей період фото немає</div>'));
}
function openTask(key,day){
 const sid=cur(),t=tasksFor(day).find(x=>x.key===key);if(!t)return;const d=DONE[sid][key]||{},on=!!d.done;
 let special='';
 if(t.type==='report')special='<button class="btn sec" data-a="report">'+ic('chart')+'Відкрити звіт за минулий тиждень</button>';
 if(t.type==='talks'){open(mhead(esc(t.t),chip(t.grp)+' '+(on?chip('Виконано','g'):day<TODAY?chip('Не виконано','r'):chip('До виконання','a')))+'<div class="mb">'+talkList(sid,key,day)+(on?'<span class="note2">Задачу закрито: '+esc(d.by||'')+' · '+esc(d.at||'')+'</span>':'')+'<div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-a="tksave" data-v="'+key+'" data-day="'+day+'">'+ic('check')+'Зберегти бесіди</button></div></div>');modal.classList.add('mbig');return}
 
 if(t.type==='edu')special='<button class="btn sec" data-go="training">'+ic('book')+'Перейти до навчання</button>';
 if(t.type==='bu')special='<div class="mini"><label class="form" style="display:grid;gap:6px;font-size:13px">Факт Б/В, шт<input class="inp" type="number" id="bu-fact" value="'+(d.extra?.fact??'')+'"></label><label class="form" style="display:grid;gap:6px;font-size:13px">Документів, шт<input class="inp" type="number" id="bu-docs" value="'+(d.extra?.docs??'')+'"></label></div><span class="note2">IMEI в документах і на пристроях звірено — відмітьте завдання виконаним.</span>';
 open(mhead(esc(t.t),chip(t.grp)+' '+(on?chip('Виконано','g'):day<TODAY?chip('Не виконано','r'):chip('До виконання','a')))+'<div class="mb">'+(t.d?'<p style="margin:0">'+esc(t.d)+'</p>':'')+special+
 photoBlock(sid,key,t.type==='photo')+'<label class="form" style="display:grid;gap:6px;font-size:13.5px;font-weight:600">Коментар<textarea class="inp" id="t-comm" rows="3" style="padding:10px 14px;resize:vertical" placeholder="Що зроблено, що знайшли">'+esc(d.comment||'')+'</textarea></label>'+
 (on?'<span class="note2">Відмітив: '+esc(d.by||'')+' · '+esc(d.at||'')+'</span>':'')+
 '<div class="acts"><button class="btn sec" data-a="tsave" data-v="'+key+'" data-day="'+day+'">Зберегти коментар</button><button class="btn '+(on?'sec':'pri')+'" data-a="tdone" data-v="'+key+'" data-day="'+day+'">'+ic(on?'left':'check')+(on?'Повернути в роботу':'Виконано')+'</button></div></div>');
}
function savePending(sid,key,title){(PENDING.tfiles||[]).forEach((f,i)=>PHOTOS[sid].push({id:sid+'u'+Date.now()+i,key,task:title||'Завдання',at:NOWF(),by:meName(),url:f.url,size:f.size||0}));delete PENDING.tfiles}
function setDone(sid,key,val,extra){const o=DONE[sid][key]||(DONE[sid][key]={});o.done=val;o.by=meName();o.at=TODAY+' груд, '+new Date().toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit'});Object.assign(o,extra||{})}
function openReport(){
 const sid=cur(),s=store(sid);const r=k=>70+((k*37+sid.length*11)%45);
 const ttRows=MINE.map((x,i)=>'<tr><td data-l="ТТ"'+(x.id===sid?' style="color:var(--or2);font-weight:700"':'')+'>'+esc(x.name)+'</td><td data-l="КПІ">'+chip(r(i)+'%',r(i)>=100?'g':r(i)>=90?'a':'r')+'</td><td data-l="Послуги">'+(3.2+((i*3)%17)/10).toFixed(1).replace('.',',')+'%</td><td data-l="Смартфони">'+r(i+3)+'%</td><td data-l="Фокус">'+r(i+5)+'%</td></tr>').join('');
 const pk=STAFF[sid].slice(1).map((p,i)=>'<tr><td data-l="ПК">'+esc(p.name)+'</td><td data-l="План">'+chip(r(i+2)+'%',r(i+2)>=100?'g':r(i+2)>=90?'a':'r')+'</td><td data-l="Послуги">'+(3+((i*5)%20)/10).toFixed(1).replace('.',',')+'%</td><td data-l="Середній чек">'+(9+i*1.3).toFixed(1).replace('.',',')+' тис</td><td data-l="Співвідношення акс./смартф.">'+(0.6+i*.12).toFixed(2).replace('.',',')+'</td></tr>').join('');
 open(mhead('Аналіз тижня 8–14 '+MONTH,esc('Регіон '+s.region)+' · '+esc(s.name)+' · демо-цифри')+'<div class="mb"><div class="kv"><div>КПІ регіону<b>93%</b></div><div>Частка послуг<b>4,2%</b></div><div>Смартфони<b>91%</b></div><div>Аксесуари<b>97%</b></div><div>Фокус: захист<b>88%</b></div><div>Фокус: розстрочка<b>76%</b></div></div><b>У розрізі ТТ</b><div class="scroll"><table class="tbl stack"><thead><tr><th scope="col">ТТ</th><th scope="col">КПІ</th><th scope="col">Послуги</th><th scope="col">Смартфони</th><th scope="col">Фокус</th></tr></thead><tbody>'+ttRows+'</tbody></table></div><b>У розрізі ПК · '+esc(s.name)+'</b><div class="scroll"><table class="tbl stack"><thead><tr><th scope="col">ПК</th><th scope="col">План</th><th scope="col">Послуги</th><th scope="col">Середній чек</th><th scope="col">Акс./смартф.</th></tr></thead><tbody>'+pk+'</tbody></table></div><div class="acts"><button class="btn sec" data-a="close">Закрити</button></div></div>');
 modal.classList.add('mbig');
}
function openTalks(part){
 const sid=cur(),list=STAFF[sid].slice(1).filter((p,i)=>part==null||i%2===+part);
 open(mhead('Бесіди з ПК · день '+(+part+1),'Ціль, відмітка і коментар по кожному. Бот дасть рекомендацію на наступний тиждень.')+'<div class="mb">'+list.map(p=>{const t=TALKS[sid][p.id]||{};return '<div class="person">'+chk(t.done,'data-a="talkdone" data-v="'+p.id+'" role="checkbox" aria-checked="'+!!t.done+'" tabindex="0" style="cursor:pointer;margin-top:4px"')+'<div class="f"><b>'+esc(p.name)+' <span class="m" style="font-weight:500;font-size:13px">· '+p.role+'</span></b><input class="inp" id="g-'+p.id+'" placeholder="Ціль на тиждень" value="'+esc(t.goal||'')+'"><textarea class="inp" id="c-'+p.id+'" rows="2" style="padding:10px 14px" placeholder="Коментар за підсумками бесіди">'+esc(t.comment||'')+'</textarea>'+(t.comment?'<div class="bot"><b>Бот:</b> '+esc(botTip(t.comment))+'</div>':'')+'</div></div>'}).join('')+'<div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-a="talksave" data-v="'+part+'">'+ic('check')+'Зберегти</button></div></div>');
 modal.classList.add('mbig');
}

/* ================= NPS ================= */
/* реальний звіт NPS (вивантаження 01.12–17.12.2026) */
const NPSW=(window.__P.npsw||{weeks:[49,50,51],period:"",rows:[]});
const npsR=a=>a&&a[1]?Math.round((a[2]-a[4])/a[1]*1000)/10:null;
const npsSum=list=>{const t=[0,0,0,0,0];list.forEach(a=>{if(a)for(let i=1;i<5;i++)t[i]+=a[i]});t[0]=npsR(t);return t[1]?t:null};
const npsLv=v=>v==null?'plan':v>=90?'ok':v>=80?'wip':'bad';
const npsP=v=>v==null?'—':(Math.round(v*10)/10).toLocaleString('uk-UA')+'%';
function npsReport(){
 const W=NPSW.weeks,mode=S.npsW||'Усього',wi=mode==='Усього'?-1:W.indexOf(+mode.replace('Тиждень ',''));
 let rows=NPSW.rows;if(S.role==='tu')rows=rows.filter(r=>r.sid);const one=S.role==='tu'&&S.sel!=='all';if(one)rows=rows.filter(r=>r.sid===S.sel);if(S.role==='store')rows=rows.filter(r=>r.sid===S.me);
 const val=r=>wi<0?r.t:r.w[wi];
 const nameOf=r=>r.sid?store(r.sid).name:r.a,cityOf=r=>r.sid?store(r.sid).city:r.c;
 const tot=npsSum(rows.map(val));
 const so=S.npsSort||'За NPS';
 let L=rows.map(r=>({r,v:val(r)})).filter(x=>x.v);
 L.sort((x,y)=>so==='За детракторами'?y.v[4]-x.v[4]||x.v[0]-y.v[0]:so==='За кількістю оцінок'?y.v[1]-x.v[1]:y.v[0]-x.v[0]||y.v[1]-x.v[1]);
 const scope=S.role==='lead'?'Уся мережа · '+rows.length+' магазинів':S.role==='tu'?(one?esc(store(S.sel).name):'Мої магазини · '+rows.length):esc(store(S.me).name);
 const K=(st,l,v,sub)=>'<div class="nk nk-'+st+'"><small>'+l+'</small><b>'+v+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</div>';
 const head='<div class="nk-row">'+(tot?K(npsLv(tot[0]),'NPS',npsP(tot[0]),(wi<0?'період '+NPSW.period:'тиждень '+W[wi]))+K('plan','Оцінок',nf.format(tot[1]),'позначених замовлень')+K('ok','Промоутери',tot[2],Math.round(tot[2]/tot[1]*100)+'% · оцінки 9–10')+K('wip','Нейтрали',tot[3],Math.round(tot[3]/tot[1]*100)+'% · оцінки 7–8')+K(tot[4]?'bad':'ok','Детрактори',tot[4],Math.round(tot[4]/tot[1]*100)+'% · оцінки 0–6'):'<div class="empty">Немає оцінок за цей період</div>')+'</div>';
 const tabs='<div class="nr-tools">'+seg(['Усього',...W.map(w=>'Тиждень '+w)],mode,'npsW')+seg(['За NPS','За детракторами','За кількістю оцінок'],so,'npsSort')+'</div>';
 const trend=r=>'<span class="nr-tr">'+r.w.map((a,i)=>'<i class="st-'+npsLv(a?a[0]:null)+'" title="Тиждень '+W[i]+'"><small>'+W[i]+'</small>'+(a?Math.round(a[0]):'—')+'</i>').join('')+'</span>';
 const body=L.map((x,i)=>{const v=x.v,st=npsLv(v[0]),pk=x.r.sid&&S.role==='tu'?' data-pick="'+x.r.sid+'" role="button" tabindex="0"':'',me=S.role==='tu'&&S.sel!=='all'&&x.r.sid===S.sel;
  return '<div class="nr st-'+st+(me?' me':'')+'"'+pk+'><span class="nr-n'+(i<3&&so==='За NPS'?' top':'')+'">'+(i+1)+'</span><span class="nr-t"><b>'+esc(nameOf(x.r))+'</b><small>'+esc(cityOf(x.r))+(x.r.sid&&S.role==='lead'?' · '+esc(store(x.r.sid).tu):'')+'</small><span class="nr-bar"><i class="p" style="width:'+v[2]/v[1]*100+'%"></i><i class="a" style="width:'+v[3]/v[1]*100+'%"></i><i class="d" style="width:'+v[4]/v[1]*100+'%"></i></span></span>'+(wi<0?trend(x.r):'')+
  '<span class="nr-cs"><span class="nr-c"><small>Оцінок</small><b>'+v[1]+'</b></span><span class="nr-c g"><small>Промоутери</small><b>'+v[2]+'</b></span><span class="nr-c a"><small>Нейтрали</small><b>'+(v[3]||'—')+'</b></span><span class="nr-c r"><small>Детрактори</small><b>'+(v[4]||'—')+'</b></span></span><span class="nr-v"><b>'+npsP(v[0])+'</b></span></div>'}).join('');
 return panel('NPS по магазинах · '+scope,(one?'<div class="nr-one">'+ic('filter')+'Показано тільки <b>'+esc(store(S.sel).name)+'</b> — обрано у фільтрі вгорі<button class="btn sec" data-a="finBack">Показати всі ТТ</button></div>':'')+head+tabs+'<div class="nr-list">'+(body||'<div class="empty">Немає оцінок за цей тиждень</div>')+'</div><div class="legend"><span>NPS = (промоутери − детрактори) / усі оцінки. Зелений — від 90%, жовтий — 80–90%, червоний — нижче 80%. Дані зі звіту «Розниця», '+NPSW.period+'.</span></div>')+'<div style="height:16px"></div>';
}
function vNps(){
 const L=scoped(),all=L.flatMap(s=>NPS[s.id].map(x=>({...x,sid:s.id})));
 const p=all.filter(x=>x.score>=9).length,pa=all.filter(x=>x.score>=7&&x.score<=8).length,d=all.filter(x=>x.score<=6).length,nps=Math.round((p-d)/all.length*100),open_=all.filter(x=>x.score<=6&&x.st!=='Опрацьована').length;
 let list=all;if(S.npsF==='Низькі 0–6')list=all.filter(x=>x.score<=6);if(S.npsF==='Не опрацьовані')list=all.filter(x=>x.score<=6&&x.st!=='Опрацьована');
 list=list.sort((a,b)=>(b.score<=6&&b.st!=='Опрацьована')-(a.score<=6&&a.st!=='Опрацьована')||b.day-a.day).slice(0,40);
 const bars=[['Промоутери 9–10',p,'g'],['Нейтрали 7–8',pa,'a'],['Критики 0–6',d,'r']];
 const byStore=false?'<div style="height:16px"></div>'+panel('NPS по магазинах','<div class="scroll"><table class="tbl stack"><thead><tr><th scope="col">Магазин</th><th scope="col">NPS</th><th scope="col">Оцінок</th><th scope="col">Не опрацьовано</th></tr></thead><tbody>'+MINE.map(s=>'<tr data-pick="'+s.id+'" tabindex="0"><td data-l="Магазин"><span class="sn">'+esc(s.name)+'</span><span class="sc">'+s.city+'</span></td><td data-l="NPS"><b class="'+(npsOf(s.id)>=60?'g':npsOf(s.id)>=30?'a':'r')+'">'+npsOf(s.id)+'%</b></td><td data-l="Оцінок">'+NPS[s.id].length+'</td><td data-l="Не опрацьовано">'+(npsOpen(s.id)?chip(npsOpen(s.id),'r'):chip('0','g'))+'</td></tr>').join('')+'</tbody></table></div>'):'';
 return npsReport()+'<div><div>'+panel('Опрацювання низьких оцінок','<div class="list" style="padding-bottom:16px"><div class="row"><span class="t"><b class="'+(open_?'r':'g')+'" style="font:800 30px var(--head)">'+open_+'</b><small>оцінок 0–6 чекають дзвінка клієнту. Термін — 24 години.</small></span></div></div>')+'</div></div><div style="height:16px"></div>'+
 panel('Оцінки клієнтів','<div class="tabs">'+seg(['Усі','Низькі 0–6','Не опрацьовані'],S.npsF,'npsF')+'</div><div class="list">'+list.map(x=>{const c=x.score>=9?'g':x.score>=7?'a':'r';return '<button class="row" data-nps="'+x.id+'"><span class="score '+c+'">'+x.score+'</span><span class="t"><b>'+esc(x.text)+'</b><small>'+(S.role!=='store'?esc(store(x.sid).name)+' · ':'')+esc(x.seller)+' · '+x.day+' '+MONTH+'</small></span>'+(x.score<=6?chip(x.st,x.st==='Опрацьована'?'g':'r'):'')+'</button>'}).join('')+'</div>')+byStore;
}
function openNps(id){
 const sid=id.split('~')[0],x=NPS[sid].find(r=>r.id===id);
 open(mhead('Оцінка '+x.score+' з 10',esc(store(sid).name)+' · '+x.day+' '+MONTH+' · продавець '+esc(x.seller))+'<div class="mb"><p style="margin:0">«'+esc(x.text)+'»</p>'+(x.score<=6?'<label class="form" style="display:grid;gap:6px;font-size:13.5px;font-weight:600">Результат опрацювання<select class="sel" id="n-res"><option>Зв’язалися, проблему вирішено</option><option>Зв’язалися, клієнт незадоволений</option><option>Не додзвонилися</option><option>Запропонували компенсацію</option></select></label><label class="form" style="display:grid;gap:6px;font-size:13.5px;font-weight:600">Коментар<textarea class="inp" id="n-comm" rows="3" style="padding:10px 14px">'+esc(x.result)+'</textarea></label><div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-a="npsdone" data-v="'+id+'">'+ic('check')+'Відмітити опрацьованою</button></div>':'<div class="acts"><button class="btn sec" data-a="close">Закрити</button></div>')+'</div>');
}

/* ================= ГРАФИК ================= */
function paintCell(sid,pid,key){const H=hoursOf(store(sid)),b=S.brush;if(!SHIFTS[sid][pid])SHIFTS[sid][pid]={};if(b==='clear')delete SHIFTS[sid][pid][key];else SHIFTS[sid][pid][key]=b==='full'?{t:'work',from:H.from,to:H.to}:b==='am'?{t:'work',from:H.from,to:'15:00'}:b==='pm'?{t:'work',from:'15:00',to:H.to}:{t:b}}
let PAINT=false;
const paintTd=td=>{paintCell(cur(),td.dataset.p,td.dataset.k);td.className=td.className.replace(/\s*pt-\w+/g,'')+' pt pt-'+S.brush};
const endPaint=()=>{if(!PAINT)return;PAINT=false;setTimeout(()=>{const w=document.querySelector('.sc-wrap'),x=w?w.scrollLeft:0;render();const w2=document.querySelector('.sc-wrap');if(w2)w2.scrollLeft=x},0)};
document.addEventListener('pointerdown',e=>{if(!S.brush)return;const td=e.target.closest('.sch2 td[data-k]');if(!td)return;PAINT=true;paintTd(td)});
document.addEventListener('pointerover',e=>{if(!PAINT||!S.brush)return;const td=e.target.closest('.sch2 td[data-k]');if(td)paintTd(td)});
window.addEventListener('pointerup',endPaint);window.addEventListener('pointercancel',endPaint);
function shCell(sid,pid,key,mode){
 const x=shAt(sid,pid,key),m=mode==='m';
 const nm=esc(STAFF[sid].find(p=>p.id===pid).name)+', '+key;
 if(!x)return '<button class="sc-c sc-none" data-a="cell" data-v="'+pid+'|'+key+'" aria-label="'+nm+': не заплановано">+</button>';
 if(x.t==='work'){const H=hoursOf(store(sid)),cls=x.from===H.from&&x.to===H.to?'':x.from===H.from?' am':' pm';return '<button class="sc-c sc-work'+cls+'" data-a="cell" data-v="'+pid+'|'+key+'" title="'+x.from+'–'+x.to+' · '+hrs(x)+' год" aria-label="'+nm+': '+x.from+'–'+x.to+'">'+(m?'<b>'+(+x.from.slice(0,2))+'</b><i>'+(+x.to.slice(0,2))+'</i>':'<b>'+x.from+'–'+x.to+'</b><i>'+hrs(x)+' год</i>')+'</button>'}
 const L={off:['В','Вихідний'],vac:['Вд','Відпустка'],sick:['Лк','Лікарняний']}[x.t];
 return '<button class="sc-c sc-'+x.t+'" data-a="cell" data-v="'+pid+'|'+key+'" aria-label="'+nm+': '+L[1]+'"><b>'+(m?L[0]:L[1])+'</b></button>';
}
function periodDays(){
 if(S.schMode==='Місяць'){const f=new Date(S.schMonth.getFullYear(),S.schMonth.getMonth(),1),n=new Date(f.getFullYear(),f.getMonth()+1,0).getDate();return Array.from({length:n},(_,i)=>addD(f,i))}
 return Array.from({length:S.schMode==='2 тижні'?14:7},(_,i)=>addD(S.schWeek,i));
}
const visKey=v=>dk(new Date(2026,11,v.day));
const visMin=v=>(+v.to.slice(0,2)*60+ +v.to.slice(3))-(+v.from.slice(0,2)*60+ +v.from.slice(3));
function visOn(sid,k){return VISITS.filter(v=>v.sid===sid&&visKey(v)===k)}
function lastVis(sid){const v=VISITS.filter(x=>x.sid===sid).sort((a,b)=>b.day-a.day)[0];return v?v.day:null}
function visCell(sid,k,m){const v=visOn(sid,k)[0];if(!v)return '<span class="sc-c sc-empty"></span>';return '<button class="sc-c sc-visit" data-visit="'+VISITS.indexOf(v)+'" aria-label="Візит ТУ '+v.from+'–'+v.to+'">'+(m?'<b>'+ic('pin')+'</b>':'<b>'+v.from+'–'+v.to+'</b><i>'+esc(v.goal)+'</i>')+'</button>'}
const TRF=[.86,.8,.84,.9,1.02,1.38,1.22],PEAK=['13:00–15:00, 17:00–19:00','13:00–15:00, 17:00–19:00','13:00–15:00, 17:00–19:00','13:00–15:00, 17:00–19:00','16:00–20:00','12:00–18:00','12:00–17:00'];
function schTraffic(sid,d,src){const f=FIN[sid],fl=STAFF[sid].filter(p=>!NOSELL.includes(p.role)).length,base=f.visitors/TODAY*Math.max(1,(fl-1)/5),wd=(d.getDay()+6)%7,dm=d.getDate();let k=1;
 if(src==='Минулий рік')k=1.05*(d.getMonth()===11&&dm>=15?1.12:1)*(d.getMonth()===11&&dm>=27?1.15:1);
 else if(src==='Тиждень'){const wk=f.days.slice(6,13).reduce((a,b)=>a+b,0)/7,avg=f.fact/(TODAY-.52);k=wk/avg}
 return Math.round(base*TRF[wd]/((TRF.reduce((a,b)=>a+b,0))/7)*k*(1+(hsh(sid+src+dk(d))-.5)*.16))}
function schRec(sid,d,src,have){const t=schTraffic(sid,d,src),need=Math.max(1,Math.min(STAFF[sid].filter(p=>p.role==='Продавець-консультант').length,Math.ceil(t/90))),df=need-have,wd=(d.getDay()+6)%7;
 const st=df>0?'bad':df<0?'wip':'ok';/*pk*/
 return{t,need,have,df,st,wd,short:df>0?'+'+df+' ос.':df<0?'−'+(-df)+' ос.':'✓',title:'Прогноз трафіку ~'+t+' відв. · потрібно ПК: '+need+', заплановано: '+have}}
function schDay(k){const sid=cur(),s=store(sid),H=hoursOf(s),d=new Date(k+'T12:00:00'),src=S.recSrc||'Минулий рік',pk=STAFF[sid].filter(p=>p.role==='Продавець-консультант'),on=pk.filter(p=>isWork(sid,p.id,k)),off=pk.filter(p=>!isWork(sid,p.id,k)),r=schRec(sid,d,src,on.length),wd=(d.getDay()+6)%7;
 const shTxt=p=>{const x=shAt(sid,p.id,k);return !x?'не заплановано':x.t==='work'?x.from.slice(0,5)+'–'+x.to.slice(0,5):x.t==='off'?'вихідний':x.t==='vac'?'відпустка':'лікарняний'};
 open(mhead(WDF[wd]+', '+d.getDate()+' '+MONG[d.getMonth()],esc(s.name)+' · план ПК на день')+'<div class="mb sday">'+
 '<div class="rec-sum" style="padding:0 0 12px"><div><small>Трафік (прогноз)</small><b>~'+r.t+'</b></div><div><small>Потрібно ПК</small><b>'+r.need+'</b></div><div><small>ПК на зміні</small><b class="'+(r.df>0?'r':r.df<0?'a':'g')+'">'+r.have+'</b></div><div><small>Пік</small><b style="font-size:13px">'+PEAK[wd]+'</b></div></div>'+
 '<div class="sday-tip rec-'+r.st+'">'+(r.df>0?'Не вистачає '+r.df+' ПК. Поставте на зміну когось із вільних нижче — краще '+(wd>=5?H.from+'–'+H.to:'15:00–'+H.to)+', щоб перекрити пік.':r.df<0?'ПК більше, ніж потрібно за трафіком: '+(-r.df)+' можна поставити коротку зміну '+H.from+'–15:00 або вихідний.':'Кількість ПК відповідає трафіку.')+'</div>'+
 '<h4 class="sf-h">На зміні · '+on.length+'</h4><div class="sday-l">'+(on.length?on.map(p=>'<div class="sday-r"><b>'+esc(p.name)+'</b><small>'+shTxt(p)+'</small>'+(r.df<0?'<button class="btn sec sm" data-a="sdSet" data-v="'+k+'|'+p.id+'|am">Коротка зміна</button><button class="btn sec sm" data-a="sdSet" data-v="'+k+'|'+p.id+'|off">Вихідний</button>':'')+'</div>').join(''):'<div class="empty">Нікого з ПК</div>')+'</div>'+
 '<h4 class="sf-h">Вільні ПК · '+off.length+'</h4><div class="sday-l">'+(off.length?off.map(p=>'<div class="sday-r"><b>'+esc(p.name)+'</b><small>'+shTxt(p)+'</small><button class="btn sec sm" data-a="sdSet" data-v="'+k+'|'+p.id+'|full">'+H.from+'–'+H.to+'</button><button class="btn sec sm" data-a="sdSet" data-v="'+k+'|'+p.id+'|pm">15:00–'+H.to+'</button></div>').join(''):'<div class="empty">Усі ПК уже на зміні</div>')+'</div>'+
 '<div class="acts"><button class="btn sec" data-a="close">Закрити</button></div></div>')}
function schRecPanel(sid,days,keys,rec,src){const s=store(sid),H=hoursOf(s);
 const tot=rec.reduce((a,r)=>a+r.t,0),short=rec.filter(r=>r.df>0),over=rec.filter(r=>r.df<0);
 const pick=days.length>7?rec.map((r,i)=>({r,i})).filter(x=>x.r.df!==0).slice(0,8):rec.map((r,i)=>({r,i}));
 const peakD=[...rec].map((r,i)=>({r,i})).sort((a,b)=>b.r.t-a.r.t).slice(0,2).map(x=>WDS[x.r.wd]+' '+days[x.i].getDate());
 const tip=(r)=>r.df>0?'Додайте '+r.df+' '+(r.df===1?'співробітника':'співробітників')+' у зал: зміна '+(r.wd>=5?H.from+'–'+H.to:'15:00–'+H.to)+' перекриє пік '+PEAK[r.wd]:r.df<0?'Можна поставити '+(-r.df)+' '+(-r.df===1?'співробітнику':'співробітникам')+' коротку зміну ('+H.from+'–15:00) або вихідний':'Склад оптимальний. Перерви — поза піком '+PEAK[r.wd];
 return '<div style="height:16px"></div><section class="panel rec-panel"><div class="ph"><h2>'+ic('trend')+' Рекомендації за трафіком · '+esc(s.name)+'</h2><div class="ptools">'+seg(['Минулий рік','Місяць','Тиждень'],src,'recSrc')+'</div></div>'+
 '<div class="rec-sum"><div><small>Прогноз трафіку за період</small><b>'+nf.format(tot)+' відв.</b></div><div><small>Пікові дні</small><b>'+peakD.join(', ')+'</b></div><div><small>Днів з нестачею людей</small><b class="'+(short.length?'r':'g')+'">'+short.length+'</b></div><div><small>Днів з надлишком</small><b class="'+(over.length?'a':'g')+'">'+over.length+'</b></div></div>'+
 '<div class="rec-grid">'+(pick.length?pick.map(({r,i})=>'<div class="rec-c rec-'+r.st+'"><div class="rec-h"><b>'+WDS[r.wd]+', '+days[i].getDate()+' '+MONG[days[i].getMonth()]+'</b><span class="rec rec-'+r.st+'">'+r.short+'</span></div><div class="rec-k"><span>Трафік <b>~'+r.t+'</b></span><span>Треба <b>'+r.need+'</b></span><span>Є <b>'+r.have+'</b></span></div><div class="rec-pk">'+ic('clock')+'Пік: '+PEAK[r.wd]+'</div><p>'+tip(r)+'</p></div>').join(''):'<div class="empty">На цей період графік збігається з прогнозом трафіку</div>')+'</div>'+
 '<div class="legend"><span>Прогноз: '+(src==='Минулий рік'?'трафік того ж періоду минулого року з урахуванням дня тижня та свят':src==='Місяць'?'середній трафік поточного місяця за днями тижня':'трафік минулого тижня')+'. Норма — 1 ПК на ~90 відвідувачів за день. Клацніть цифру або рекомендацію під днем, щоб відкрити план дня й одразу змінити зміни. Демо-дані, поки немає даних лічильника.</span></div></section>'}
function scInfo(){const sid=cur(),days=periodDays(),keys=days.map(dk),st=STAFF[sid];return{sid,s:store(sid),days,keys,st}}
const scLbl=d=>WDS[(d.getDay()+6)%7]+', '+d.getDate()+' '+MONG[d.getMonth()];
const scShTxt=(sid,pid,k)=>{const x=shAt(sid,pid,k);return !x?'не заплановано':x.t==='work'?x.from.slice(0,5)+'–'+x.to.slice(0,5):x.t==='off'?'вихідний':x.t==='vac'?'відпустка':'лікарняний'};
function scStaff(){const{sid,s,keys,st}=scInfo();
 open(mhead('Співробітники · '+st.length,esc(s.name)+' · за обраний період')+'<div class="mb"><div class="sday-l">'+st.map(p=>{const h=keys.reduce((a,k)=>a+hrs(shAt(sid,p.id,k)),0),c=keys.filter(k=>isWork(sid,p.id,k)).length,u=keys.filter(k=>!shAt(sid,p.id,k)).length;return '<button class="sday-r sday-b" data-person="'+sid+'|'+p.id+'"><b>'+esc(p.name)+'</b><small>'+esc(p.role)+'</small><span class="sday-m">'+c+' зм. · '+h+' год'+(u?' · <i class="r">'+u+' без зміни</i>':'')+'</span>'+ic('right')+'</button>'}).join('')+'</div><div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-a="empNew">'+ic('plus')+'Додати співробітника</button></div></div>')}
function scToday(){const{sid,s,st}=scInfo(),on=st.filter(p=>isWork(sid,p.id,TK)),off=st.filter(p=>!isWork(sid,p.id,TK));
 open(mhead('Сьогодні на зміні · '+on.length,esc(s.name)+' · '+WDF[dow(TODAY)].toLowerCase()+', '+TODAY+' '+MONTH)+'<div class="mb"><h4 class="sf-h">На зміні</h4><div class="sday-l">'+(on.length?on.map(p=>'<button class="sday-r sday-b" data-person="'+sid+'|'+p.id+'"><b>'+esc(p.name)+'</b><small>'+esc(p.role)+'</small><span class="sday-m">'+scShTxt(sid,p.id,TK)+'</span>'+ic('right')+'</button>').join(''):'<div class="empty">Нікого</div>')+'</div><h4 class="sf-h">Не працюють сьогодні</h4><div class="sday-l">'+off.map(p=>'<div class="sday-r"><b>'+esc(p.name)+'</b><small>'+esc(p.role)+'</small><span class="sday-m">'+scShTxt(sid,p.id,TK)+'</span></div>').join('')+'</div><div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-a="schDay" data-v="'+TK+'">План ПК на сьогодні'+ic('right')+'</button></div></div>')}
function scOne(){const{sid,s,days,keys,st}=scInfo(),L=keys.map((k,i)=>({k,d:days[i],n:st.filter(p=>isWork(sid,p.id,k)).length})).filter(x=>x.n<2);
 open(mhead('Дні з 1 людиною · '+L.length,esc(s.name)+' · за обраний період')+'<div class="mb"><div class="sday-l">'+(L.length?L.map(x=>'<button class="sday-r sday-b" data-a="schDay" data-v="'+x.k+'"><b>'+scLbl(x.d)+'</b><small>на зміні: '+x.n+'</small><span class="sday-m r">додайте ще когось</span>'+ic('right')+'</button>').join(''):'<div class="empty">Таких днів немає — у кожен день щонайменше 2 людини</div>')+'</div><div class="acts"><button class="btn sec" data-a="close">Закрити</button></div></div>')}
function scUnpl(){const{sid,s,days,keys,st}=scInfo(),L=st.map(p=>({p,ds:keys.map((k,i)=>shAt(sid,p.id,k)?null:days[i]).filter(Boolean)})).filter(x=>x.ds.length);
 open(mhead('Не заплановано · '+L.reduce((a,x)=>a+x.ds.length,0),esc(s.name)+' · клітинки без зміни')+'<div class="mb"><div class="sday-l">'+(L.length?L.map(x=>'<div class="sday-r"><b>'+esc(x.p.name)+'</b><small>'+esc(x.p.role)+'</small><span class="sday-m">'+x.ds.slice(0,6).map(d=>d.getDate()).join(', ')+(x.ds.length>6?'…':'')+' груд</span></div>').join(''):'<div class="empty">Період повністю заповнено</div>')+'</div><div class="acts"><button class="btn sec" data-a="close">Закрити</button>'+(L.length?'<button class="btn sec" data-a="scBrush">'+ic('edit')+'Заповнити пензлем</button><button class="btn pri" data-a="tplOpen">'+ic('cal')+'Заповнити за шаблоном</button>':'')+'</div></div>')}
/* ================= ШТРАФНІ БАЛИ (з Telegram-бота; поки демо) ================= */
const PEN_R=[['Запізнення на зміну',1],['Не закрита задача в задачнику',2],['Цінники не відповідають',2],['Неохайна вітрина / зона',2],['Немає фотозвіту',1],['Не проведено чек-ін',1],['Б/В пристрої не заряджені',2],['Порушення стандартів обслуговування',3],['Скарга клієнта',3],['Не опрацьована низька оцінка NPS',2],['Касова розбіжність',5]];
const PEN_RED=10;
let PEN0=null;function penAll(){if(PEN0)return PEN0;const PEN=[];STORES.forEach(st=>{if(REAL_STAFF[st.id])return;const L=STAFF[st.id],n=2+Math.floor(hsh(st.id+'pn')*7);for(let i=0;i<n;i++){const p=L[Math.floor(hsh(st.id+'pp'+i)*L.length)],r=PEN_R[Math.floor(hsh(st.id+'pr'+i)*PEN_R.length)],d=1+Math.floor(hsh(st.id+'pd'+i)*TODAY);PEN.push({id:st.id+'pn'+i,d,t:(9+Math.floor(hsh(st.id+'pt'+i)*10))+':'+String(Math.floor(hsh(st.id+'pm'+i)*6)*10).padStart(2,'0'),sid:st.id,pid:p.id,name:p.name,role:p.role,pts:r[1],reason:r[0],by:hsh(st.id+'pb'+i)<.75?st.tu:'Андрій'})}});
PEN.sort((a,b)=>b.d-a.d||b.t.localeCompare(a.t));return PEN0=PEN}
const penGrp=r=>r==='Директор'?'Директори':r==='Адміністратор'?'Адміни':r==='Продавець-консультант'?'ПК':'Інші';
const penLv=v=>v>=PEN_RED?'bad':v>=5?'wip':'ok';
function penList(){const L=scoped().map(x=>x.id),from=S.penP==='Тиждень'?FWEEKS[FWEEKS.length-1].from:1,g=S.penG||'Усі';return penAll().filter(e=>L.includes(e.sid)&&e.d>=from&&(g==='Усі'||penGrp(e.role)===g))}
function vPen(){const E=penList(),per=S.penP||'Місяць',g=S.penG||'Усі',multi=scoped().length>1;
 const P={};E.forEach(e=>{const k=e.sid+'|'+e.pid;(P[k]=P[k]||{k,name:e.name,role:e.role,sid:e.sid,pts:0,n:0,R:{},last:e}).pts+=e.pts;P[k].n++;P[k].R[e.reason]=(P[k].R[e.reason]||0)+1});
 const ppl=Object.values(P).sort((a,b)=>b.pts-a.pts||b.n-a.n),tot=E.reduce((a,e)=>a+e.pts,0),red=ppl.filter(x=>x.pts>=PEN_RED).length;
 const RS={};E.forEach(e=>{(RS[e.reason]=RS[e.reason]||{n:0,pts:0}).n++;RS[e.reason].pts+=e.pts});const rs=Object.entries(RS).sort((a,b)=>b[1].pts-a[1].pts),rmx=Math.max(1,...rs.map(x=>x[1].pts));
 const top=rs[0];
 const act='<!--ACT-->'+seg(['Тиждень','Місяць'],per,'penP')+'<!--/ACT-->';
 const kp='<div class="ovks">'+ovk(tot>=PEN_RED*3?'bad':tot?'wip':'ok','alarm','Штрафних балів',tot,per==='Тиждень'?'за поточний тиждень':'за грудень',null,null)+ovk(E.length?'wip':'ok','task','Порушень',E.length,'записів у боті',null,null)+ovk(ppl.length?'wip':'ok','users','Співробітників з балами',ppl.length,multi?'у '+new Set(ppl.map(x=>x.sid)).size+' ТТ':'у магазині',null,null)+ovk(red?'bad':'ok','alarm','Червона зона',red,'≥ '+PEN_RED+' балів · '+(top?'частіше: '+top[0].toLowerCase():'порушень немає'),null,null)+'</div>';
 const src='<div class="pen-src">'+ic('bot')+'<span><b>Джерело — Telegram-бот штрафних балів.</b> Коли бал ставлять у боті, він з’являється тут: хто, кому, за що й коли. Зараз показано демо-дані — підключення після доступу до таблиці бота.</span></div>';
 const filt='<div class="ptools pen-f">'+seg(['Усі','Директори','Адміни','ПК'],g,'penG')+'</div>';
 const rows=ppl.length?'<div class="pen-l">'+ppl.map((x,i)=>{const lv=penLv(x.pts),tr=Object.entries(x.R).sort((a,b)=>b[1]-a[1])[0];return '<button class="pen-r st-'+lv+'" data-a="penP1" data-v="'+x.k+'">'+(i<3&&x.pts>=5?'<span class="pen-n hot">'+(i+1)+'</span>':'<span class="pen-n">'+(i+1)+'</span>')+'<span class="pen-t"><b>'+esc(x.name)+'</b><small>'+esc(x.role)+(multi?' · '+esc(store(x.sid).name):'')+'</small></span><span class="pen-why">'+esc(tr[0])+(tr[1]>1?' ×'+tr[1]:'')+'<small>останнє: '+x.last.d+' груд</small></span><span class="pen-c"><small>порушень</small><b>'+x.n+'</b></span><span class="pen-p pen-'+lv+'"><b>'+x.pts+'</b><small>'+(x.pts===1?'бал':x.pts<5?'бали':'балів')+'</small></span></button>'}).join('')+'</div>':'<div class="empty">За цей період штрафних балів немає</div>';
 let byS='';if(multi){const SS=scoped().map(st=>{const e=E.filter(x=>x.sid===st.id);return{st,pts:e.reduce((a,x)=>a+x.pts,0),n:e.length,pp:new Set(e.map(x=>x.pid)).size}}).sort((a,b)=>b.pts-a.pts),smx=Math.max(1,...SS.map(x=>x.pts));
  byS=panel('За магазинами','<div class="pen-sl">'+SS.map(x=>'<button class="pen-s" '+(S.role==='tu'?'data-pick="'+x.st.id+'"':'data-a="penSt" data-v="'+x.st.id+'"')+'><span class="pen-t"><b>'+esc(x.st.name)+'</b><small>'+esc(x.st.city)+(S.role==='lead'?' · '+esc(x.st.tu):'')+'</small></span><span class="pen-bar"><i class="pen-'+penLv(x.pts/Math.max(1,x.pp||1)*2)+'" style="width:'+(x.pts/smx*100)+'%"></i></span><span class="pen-sv"><b>'+x.pts+'</b><small>'+x.n+' пор. · '+x.pp+' осіб</small></span></button>').join('')+'</div>')}
 const why=panel('Причини',rs.length?'<div class="pen-rl">'+rs.map(([r,v])=>'<div class="pen-rr"><span>'+esc(r)+'</span><span class="pen-bar"><i style="width:'+(v.pts/rmx*100)+'%"></i></span><b>'+v.pts+'</b><small>'+v.n+'×</small></div>').join('')+'</div>':'<div class="empty">Немає</div>');
 const feed=panel('Стрічка з бота',E.length?'<div class="pen-fd">'+E.slice(0,14).map(e=>'<div class="pen-fe"><span class="pen-p pen-'+(e.pts>=3?'bad':'wip')+' sm"><b>+'+e.pts+'</b></span><span class="pen-t"><b>'+esc(e.name)+'</b><small>'+esc(e.reason)+'</small></span><span class="pen-m">'+e.d+' груд, '+e.t+(multi?'<br>'+esc(store(e.sid).name):'')+'<br><i>від '+esc(e.by)+'</i></span></div>').join('')+'</div>':'<div class="empty">Немає записів</div>');
 return act+src+kp+'<div style="height:14px"></div>'+panel('Рейтинг штрафних балів'+(g==='Усі'?'':' · '+g),filt+rows)+'<div style="height:16px"></div><div class="grid2 two">'+(byS||why)+feed+'</div>'+(byS?'<div style="height:16px"></div>'+why:'')+'<div class="legend" style="margin-top:12px"><span>Зелений — до 4 балів, жовтий — 5–9, червоний — '+PEN_RED+' і більше за місяць. Поріг змінюється в налаштуваннях.</span></div>'}
function penPerson(k){const[sid,pid]=k.split('|'),L=penAll().filter(e=>e.sid===sid&&e.pid===pid),p=STAFF[sid].find(x=>x.id===pid),t=L.reduce((a,e)=>a+e.pts,0),w=L.filter(e=>e.d>=FWEEKS[FWEEKS.length-1].from).reduce((a,e)=>a+e.pts,0);
 open(mhead(esc(p?p.name:L[0].name),esc((p||L[0]).role)+' · '+esc(store(sid).name))+'<div class="mb"><div class="rec-sum" style="padding:0 0 12px"><div><small>Балів за грудень</small><b class="'+(t>=PEN_RED?'r':t>=5?'a':'g')+'">'+t+'</b></div><div><small>За тиждень</small><b>'+w+'</b></div><div><small>Порушень</small><b>'+L.length+'</b></div><div><small>До червоної зони</small><b>'+(t>=PEN_RED?'вже':(PEN_RED-t)+' б.')+'</b></div></div><h4 class="sf-h">Історія з бота</h4><div class="pen-fd">'+L.map(e=>'<div class="pen-fe"><span class="pen-p pen-'+(e.pts>=3?'bad':'wip')+' sm"><b>+'+e.pts+'</b></span><span class="pen-t"><b>'+esc(e.reason)+'</b><small>від '+esc(e.by)+'</small></span><span class="pen-m">'+e.d+' груд, '+e.t+'</span></div>').join('')+'</div><div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn sec" data-person="'+sid+'|'+pid+'">'+ic('users')+'Картка співробітника</button></div></div>')}
function vStaff(){
 const days=periodDays(),m=S.schMode==='Місяць',keys=days.map(dk);
 const dcls=(d,i)=>(keys[i]===TK?' td':'')+((d.getDay()+6)%7>=5?' we':'');
 const label=m?MON[S.schMonth.getMonth()][0].toUpperCase()+MON[S.schMonth.getMonth()].slice(1)+' '+S.schMonth.getFullYear():days[0].getDate()+' '+MONG[days[0].getMonth()]+' – '+days[6].getDate()+' '+MONG[days[6].getMonth()];
 const tools='<div class="ptools">'+seg(['Тиждень','Місяць'],S.schMode,'schMode')+'<button class="ibtn" data-a="schPrev" aria-label="Попередній період">'+ic('left')+'</button><b style="min-width:150px;text-align:center">'+label+'</b><button class="ibtn" data-a="schNext" aria-label="Наступний період">'+ic('right')+'</button><button class="btn sec" data-a="schToday">Сьогодні</button></div>';
 const head0=first=>'<tr><th scope="col" class="sc-name">'+first+'</th>'+days.map((d,i)=>'<th scope="col" class="sc-day'+dcls(d,i)+'"><span>'+WDS[(d.getDay()+6)%7]+'</span><b>'+d.getDate()+'</b>'+(keys[i]===TK?'<em>сьогодні</em>':'')+'</th>').join('')+'<th scope="col" class="sc-tot">Разом</th></tr>';
 if(S.role==='tu'&&S.sel==='all'){
  const vRows=MINE.map(st=>{const n=keys.reduce((a,k)=>a+visOn(st.id,k).length,0),l=lastVis(st.id),ago=l?TODAY-l:null;return '<tr><th scope="row" class="sc-name"><button class="sc-who" data-scard="'+st.id+'"><span class="ava">'+ic('shop')+'</span><span><b>'+esc(st.name)+'</b><small>'+st.city+'</small></span></button></th>'+keys.map((k,i)=>'<td class="sc-cell'+dcls(days[i],i)+'">'+visCell(st.id,k,m)+'</td>').join('')+'<td class="sc-tot"><b>'+n+'</b><small>'+(ago===null?'<span class="r">у грудні не було</span>':'<span class="'+(ago>=14?'r':ago>=7?'a':'g')+'">'+ago+' дн. тому</span>')+'</small></td></tr>'}).join('');
  const inP=MINE.reduce((a,st)=>a+keys.reduce((b,k)=>b+visOn(st.id,k).length,0),0),cov=MINE.filter(st=>keys.some(k=>visOn(st.id,k).length)).length,miss=MINE.filter(st=>!lastVis(st.id)||TODAY-lastVis(st.id)>=14);
  return '<div class="kpis">'+card('pin','Візитів за період',inP,'З чек-інів ТУ')+card('shop','Охоплено магазинів',cov+' / '+MINE.length,'За обраний період',Math.round(cov/MINE.length*100))+card('alarm','Без візиту 14+ днів',miss.length,miss.length?'<span class="r">'+miss.map(x=>esc(x.name)).slice(0,3).join(', ')+(miss.length>3?'…':'')+'</span>':'Усі охоплені',null,miss.length?'r':'g')+card('clock','Годин у магазинах',Math.round(VISITS.filter(v=>keys.includes(visKey(v))).reduce((a,v)=>a+visMin(v),0)/60),'За обраний період')+'</div>'+
  '<section class="panel"><div class="ph"><h2>Графік відвідувань ТУ · '+esc(TUNAME())+'</h2>'+tools+'</div><div class="sc-wrap"><table class="sch'+(m?' sc-m':'')+'"><thead>'+head0('Магазин')+'</thead><tbody>'+vRows+'</tbody></table></div><div class="sc-leg"><span><i class="sc-sw sc-visit"></i>Візит (чек-ін: фото + геолокація)</span><span class="m">Дані підтягуються автоматично з чек-інів. Натисніть на візит, щоб побачити мету й підсумок</span></div></section><div style="height:16px"></div>'+
  panel('Графік персоналу — оберіть магазин','<div class="sgrid">'+MINE.map(s=>{const st=STAFF[s.id],on=st.filter(p=>isWork(s.id,p.id,TK)).length;return '<button class="sbox" data-pick="'+s.id+'"><b>'+esc(s.name)+'</b><small>'+st.length+' співробітників · сьогодні на зміні '+on+'</small></button>'}).join('')+'</div>');
 }
 const sid=cur(),s=store(sid),st=STAFF[sid],H=hoursOf(s),mm=days.length>14;
 const perDay=keys.map(k=>st.filter(p=>isWork(sid,p.id,k)).length);
 const unplanned=st.reduce((a,p)=>a+keys.filter(k=>!shAt(sid,p.id,k)).length,0);
 const short=n=>{const w=n.split(' ');return w[0]+(w[1]?' '+w[1][0]+'.':'')};
 const ISPK=p=>p.role==='Продавець-консультант',RG=[['pk','ПК на зміні',ISPK]];
 const src=S.recSrc||'Минулий рік',rec=keys.map((k,i)=>schRec(sid,days[i],src,st.filter(p=>isWork(sid,p.id,k)&&ISPK(p)).length));
 const cov=RG.map((g,gi)=>{const has=st.some(g[2]);return '<tr class="sc-cov sc-rg'+(gi===0?' first':'')+'"><th scope="row" class="sc-name"><span class="rg-l rg-'+g[0]+'">'+g[1]+'</span></th>'+keys.map((k,i)=>{const n=st.filter(p=>g[2](p)&&isWork(sid,p.id,k)).length;return '<td class="sc-cnt'+dcls(days[i],i)+'"><button class="rgn rg-'+g[0]+(n?'':' z')+'" data-a="schDay" data-v="'+k+'" title="'+g[1]+': '+n+' — відкрити день">'+n+'</button></td>'}).join('')+'<td class="sc-tot"></td></tr>'}).join('')+
  '<tr class="sc-cov sc-rec"><th scope="row" class="sc-name"><span class="rg-l rg-rec">'+ic('trend')+'Рекомендація</span></th>'+rec.map((r,i)=>'<td class="sc-cnt'+dcls(days[i],i)+'"><button class="rec rec-'+r.st+'" data-a="schDay" data-v="'+keys[i]+'" title="'+r.title+' — відкрити день">'+r.short+'</button></td>').join('')+'<td class="sc-tot"></td></tr>';
 const rows=st.map(p=>{const tot=keys.reduce((a,k)=>a+hrs(shAt(sid,p.id,k)),0),cnt=keys.filter(k=>isWork(sid,p.id,k)).length;return '<tr><th scope="row" class="sc-name"><button class="sc-who" data-person="'+sid+'|'+p.id+'"><span class="ava">'+esc(p.name.split(' ').map(w=>w[0]).join('').slice(0,2))+'</span><span><b>'+esc(mm?short(p.name):p.name)+'</b><small>'+p.role+'</small></span></button></th>'+keys.map((k,i)=>'<td class="sc-cell'+dcls(days[i],i)+'" data-k="'+k+'" data-p="'+p.id+'">'+shCell(sid,p.id,k,mm?'m':'w')+'</td>').join('')+'<td class="sc-tot"><b>'+tot+'</b><small>год · '+cnt+' зм.</small></td></tr>'}).join('');
 const tuN=keys.reduce((a,k)=>a+visOn(sid,k).length,0),tuRow='<tr class="sc-turow"><th scope="row" class="sc-name"><span class="sc-who"><span class="ava">'+ic('pin')+'</span><span><b>Візит ТУ</b><small>з чек-інів</small></span></span></th>'+keys.map((k,i)=>'<td class="sc-cell'+dcls(days[i],i)+'">'+visCell(sid,k,true)+'</td>').join('')+'<td class="sc-tot"><b>'+tuN+'</b><small>віз.</small></td></tr>';
 const todayOn=st.filter(p=>isWork(sid,p.id,TK));
 const BR=[['full','sc-work',H.from+'–'+H.to],['am','sc-work am',H.from+'–15:00'],['pm','sc-work pm','15:00–'+H.to],['off','sc-off','Вихідний'],['vac','sc-vac','Відпустка'],['sick','sc-sick','Лікарняний'],['clear','sc-none','Очистити']];
 const brushBar='<div class="br-bar'+(S.brush?' on':'')+'"><span class="br-l">'+ic('edit')+(S.brush?'Пензлик:':'Швидко заповнити:')+'</span>'+BR.map(b=>'<button class="br '+(S.brush===b[0]?'sel':'')+'" data-a="brush" data-v="'+b[0]+'"><i class="sc-sw '+b[1]+'"></i>'+b[2]+'</button>').join('')+(S.brush?'<button class="br off" data-a="brush" data-v="'+S.brush+'">'+ic('x')+'Готово</button>':'')+'</div>';
 const ttools='<div class="sc-tb">'+seg(['Тиждень','2 тижні','Місяць'],S.schMode,'schMode')+'<div class="sc-nav"><button class="ibtn" data-a="schPrev" aria-label="Попередній період">'+ic('left')+'</button><b>'+(S.schMode==='2 тижні'?days[0].getDate()+' '+MONG[days[0].getMonth()]+' – '+days[13].getDate()+' '+MONG[days[13].getMonth()]:label)+'</b><button class="ibtn" data-a="schNext" aria-label="Наступний період">'+ic('right')+'</button><button class="btn sec sm" data-a="schToday">Сьогодні</button></div><div class="sc-acts"><button class="btn sec sm" data-a="empNew" title="Додати співробітника">'+ic('plus')+'<span>Співробітник</span></button><button class="btn sec sm" data-a="tplOpen" title="Заповнити за шаблоном 2/2, 5/2">'+ic('cal')+'<span>Шаблон</span></button>'+(mm?'':'<button class="btn sec sm" data-a="copyWeek" title="Скопіювати з попереднього тижня">'+ic('right')+'<span>Копіювати тиждень</span></button>')+'</div></div>';
 const head='<tr><th scope="col" class="sc-name">Співробітник</th>'+days.map((d,i)=>'<th scope="col" class="sc-day'+dcls(d,i)+'"><span>'+WDS[(d.getDay()+6)%7]+'</span><b>'+d.getDate()+'</b></th>').join('')+'<th scope="col" class="sc-tot">Разом</th></tr>';
 return '<div class="ovks">'+ovk('ok','users','Співробітників',st.length,'у графіку магазину · список',null,null,'scStaff')+ovk(todayOn.length>=2?'ok':'bad','clock','Сьогодні на зміні',todayOn.length,todayOn.map(p=>p.name.split(' ')[0]).join(', ')||'нікого',null,null,'scToday')+ovk(perDay.filter(x=>x<2).length?'bad':'ok','alarm','Дні з 1 людиною',perDay.filter(x=>x<2).length,perDay.filter(x=>x<2).length?'перевірте графік':'немає',null,null,'scOne')+ovk(unplanned?'wip':'ok','cal','Не заплановано',unplanned,unplanned?'клітинок без зміни':'період заповнено',null,null,'scUnpl')+'</div>'+
 '<section class="panel sc-panel"><div class="ph"><h2>Графік · '+esc(s.name)+'</h2></div>'+ttools+brushBar+'<div class="sc-wrap'+(S.brush?' painting':'')+'"><table class="sch sch2'+(mm?' sc-m':'')+(days.length===14?' sc-2w':'')+'"><thead>'+head+cov+'</thead><tbody>'+rows+tuRow+'</tbody></table></div><div class="sc-leg"><span><i class="sc-sw sc-work"></i>Зміна</span><span><i class="sc-sw sc-off"></i>Вихідний</span><span><i class="sc-sw sc-vac"></i>Відпустка</span><span><i class="sc-sw sc-sick"></i>Лікарняний</span><span><i class="sc-sw sc-none"></i>Не заплановано</span><span class="m">'+(S.brush?'Пензлик: клацніть або проведіть мишкою по клітинках':'Клацніть клітинку, щоб змінити, або увімкніть пензлик для швидкого заповнення')+'</span></div></section>'+schRecPanel(sid,days,keys,rec,src);
}
function openCell(pid,key){
 const sid=cur(),s=store(sid),p=STAFF[sid].find(x=>x.id===pid),x=shAt(sid,pid,key)||{},h=hoursOf(s),d=pd(key);
 const t=x.t||'work';
 open(mhead(esc(p.name),WDS[(d.getDay()+6)%7]+', '+d.getDate()+' '+MONG[d.getMonth()]+' '+d.getFullYear())+'<form class="mb form" id="cf" data-pid="'+pid+'" data-key="'+key+'"><div class="seg" role="radiogroup" style="flex-wrap:wrap">'+[['work','Зміна'],['off','Вихідний'],['vac','Відпустка'],['sick','Лікарняний'],['none','Не заплановано']].map(([v,l])=>'<label style="display:inline-flex"><input type="radio" name="t" value="'+v+'" '+(t===v||(!x.t&&v==='work')?'checked':'')+' style="position:absolute;opacity:0"><span class="segb">'+l+'</span></label>').join('')+'</div><div class="mini"><label>З<input class="inp" type="time" name="from" id="cf-from" value="'+(x.from||h.from)+'"></label><label>До<input class="inp" type="time" name="to" id="cf-to" value="'+(x.to||h.to)+'"></label></div><label>Повторити на тому ж дні тижня<select class="sel" name="rep" id="cf-rep"><option value="0">Тільки цей день</option><option value="1">+1 тиждень</option><option value="3">+3 тижні</option><option value="7">+7 тижнів</option></select></label><div class="acts"><button type="button" class="btn sec" data-a="close">Скасувати</button><button class="btn pri" type="submit">'+ic('check')+'Зберегти</button></div></form>');
}
function openEmp(pid){
 const sid=cur(),p=pid?STAFF[sid].find(x=>x.id===pid):null,h=hoursOf(store(sid));
 open(mhead(p?'Редагувати співробітника':'Новий співробітник',esc(store(sid).name))+'<form class="mb form" id="ef" data-pid="'+(pid||'')+'"><label>Прізвище та ім’я<input class="inp" name="name" id="ef-name" required value="'+esc(p?.name||'')+'" placeholder="Наприклад, Олена Коваль"></label><label>Посада<select class="sel" name="role" id="ef-role">'+['Директор','Адміністратор','Продавець-консультант','Стажер'].map(r=>'<option '+(p?.role===r?'selected':'')+'>'+r+'</option>').join('')+'</select></label><label>Телефон<input class="inp" type="tel" name="phone" id="ef-phone" value="'+esc(p?.phone||'')+'" placeholder="+380"></label><label>Дата початку роботи<input class="inp" type="date" name="start" id="ef-start" value="'+(p?.start||TK)+'"></label>'+(p?'':'<label>Графік<select class="sel" name="pat" id="ef-pat"><option value="2/2">2/2</option><option value="5/2">5/2 (Пн–Пт)</option><option value="">Заповню вручну</option></select></label><label>Заповнити до<input class="inp" type="date" name="until" id="ef-until" value="2027-01-31"></label><div class="mini"><label>Зміна з<input class="inp" type="time" name="from" id="ef-from" value="'+h.from+'"></label><label>до<input class="inp" type="time" name="to" id="ef-to" value="'+h.to+'"></label></div>')+'<div class="acts">'+(p?'<button type="button" class="btn sec" data-a="empFire" data-v="'+pid+'">'+ic('x')+'Звільнити</button>':'')+'<button type="button" class="btn sec" data-a="close">Скасувати</button><button class="btn pri" type="submit">'+ic('check')+(p?'Зберегти':'Додати')+'</button></div></form>');
}
function openTpl(){
 const sid=cur(),st=STAFF[sid],h=hoursOf(store(sid)),days=periodDays();
 open(mhead('Заповнити за шаблоном','Швидко розставити зміни на тиждень або місяць наперед')+'<form class="mb form" id="tf2"><b style="font-size:13.5px">Співробітники</b><div class="sgrid" style="padding:0">'+st.map(p=>'<label class="sbox" style="flex-direction:row;display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" name="pp" value="'+p.id+'" id="tp-'+p.id+'" checked style="width:18px;height:18px;accent-color:#ff7a1a"><span><b style="display:block">'+esc(p.name)+'</b><small>'+p.role+'</small></span></label>').join('')+'</div><label>Шаблон<select class="sel" name="pat" id="tp-pat"><option value="2/2">2/2 (два через два)</option><option value="5/2">5/2 (Пн–Пт, вихідні Сб–Нд)</option><option value="щодня">Щодня</option><option value="вихідні">Тільки Сб–Нд</option></select></label><div class="mini"><label>З дати<input class="inp" type="date" name="from" id="tp-from" value="'+dk(days[0])+'"></label><label>По дату<input class="inp" type="date" name="to" id="tp-to" value="'+dk(days[days.length-1])+'"></label><label>Зміна з<input class="inp" type="time" name="tf" id="tp-tf" value="'+h.from+'"></label><label>до<input class="inp" type="time" name="tt" id="tp-tt" value="'+h.to+'"></label></div><label style="display:flex;flex-direction:row;align-items:center;gap:8px;font-weight:500"><input type="checkbox" name="stagger" id="tp-stag" checked style="width:18px;height:18px;accent-color:#ff7a1a">Для 2/2 чергувати людей, щоб кожен день хтось працював</label><label style="display:flex;flex-direction:row;align-items:center;gap:8px;font-weight:500"><input type="checkbox" name="keep" id="tp-keep" checked style="width:18px;height:18px;accent-color:#ff7a1a">Не чіпати відпустки й лікарняні</label><div class="acts"><button type="button" class="btn sec" data-a="close">Скасувати</button><button class="btn pri" type="submit">'+ic('check')+'Заповнити</button></div></form>');
 modal.classList.add('mbig');
}

/* ================= МАРКЕТИНГ ================= */
function vMarketing(){
 const L=scoped();
 const list=MT.filter(t=>S.mType==='Усі'||(S.mType==='Фото'?t.type==='photo':t.type==='video'));
 if(S.role==='store'){
  const sid=S.me;
  return '<div class="kpis">'+card('megaphone','Завдань від мерчу',MT.length,'Від керівників')+card('check','Прийнято',MT.filter(t=>MR[t.id][sid].st==='Прийнято').length,'Фото і відео перевірено',null,'g')+card('alarm','Потрібно здати',MT.filter(t=>['Не здано','Доопрацювати'].includes(MR[t.id][sid].st)).length,'Включно з доопрацюваннями',null,'r')+card('video','Медіафасад',MT.filter(t=>t.type==='video').length,'Відеозвіти')+'</div>'+
  panel('Завдання маркетингу від керівників','<div class="tabs">'+seg(['Усі','Фото','Відео'],S.mType,'mType')+'</div><div class="list">'+list.map(t=>{const m=MR[t.id][sid];const late=t.deadline<TODAY&&m.st!=='Прийнято';return '<button class="tk" data-mt="'+t.id+'">'+ic(t.type==='video'?'video':'cam','o')+'<span class="t"><b>'+esc(t.title)+'</b><small>'+esc(t.desc)+'</small><span class="tags">'+chip(m.st,m.st==='Прийнято'?'g':m.st==='На перевірці'?'b':m.st==='Доопрацювати'?'a':'r')+chip('Термін '+t.deadline+' '+MONTH,late?'r':'')+chip('Від: '+t.author)+'</span></span></button>'}).join('')+'</div>');
 }
 const cnt=list.map(t=>({t,s:mStat(t.id,L)}));
 return (S.role==='lead'?'<div class="ptools" style="margin-bottom:16px;justify-content:space-between">'+seg(['Усі','Фото','Відео'],S.mType,'mType')+'<button class="btn pri" data-a="mnew">'+ic('plus')+'Нове завдання для магазинів</button></div>':'<div class="ptools" style="margin-bottom:16px">'+seg(['Усі','Фото','Відео'],S.mType,'mType')+'</div>')+
 '<div class="kpis">'+card('megaphone','Активних завдань',list.length,'Для '+L.length+' магазинів')+card('clock','На перевірці',sum(cnt,x=>x.s.rev),S.role==='lead'?'<span class="a">Чекають вашої перевірки</span>':'Чекають перевірки керівника',null,'a')+card('alarm','Не здано',sum(cnt,x=>x.s.none+x.s.fix),'Включно з доопрацюваннями',null,'r')+card('check','Прийнято',sum(cnt,x=>x.s.ok),'З '+sum(cnt,x=>x.s.all)+' звітів',Math.round(sum(cnt,x=>x.s.ok)/sum(cnt,x=>x.s.all)*100))+'</div>'+
 panel('Завдання','<div class="list">'+cnt.map(({t,s})=>'<button class="tk" data-mt="'+t.id+'">'+ic(t.type==='video'?'video':'cam','o')+'<span class="t"><b>'+esc(t.title)+'</b><small>Від: '+t.author+' · термін '+t.deadline+' '+MONTH+'</small><span class="prog"><span class="track"><span class="fill g" style="display:block;width:'+s.ok/s.all*100+'%"></span></span>'+s.ok+'/'+s.all+'</span><span class="tags">'+(s.rev?chip('На перевірці '+s.rev,'b'):'')+(s.fix?chip('Доопрацювати '+s.fix,'a'):'')+(s.none?chip('Не здано '+s.none,'r'):'')+'</span></span></button>').join('')+'</div>');
}
function openMT(id){
 S.openMT=id;const t=MT.find(x=>x.id===id);
 if(S.role==='store'){const m=MR[id][S.me];const canSend=m.st!=='Прийнято';
  open(mhead(esc(t.title),chip(m.st,m.st==='Прийнято'?'g':m.st==='На перевірці'?'b':m.st==='Доопрацювати'?'a':'r')+' '+chip('Термін '+t.deadline+' '+MONTH))+'<div class="mb"><p style="margin:0">'+esc(t.desc)+'</p><span class="note2">Поставив: '+t.author+' (керівник)</span>'+(m.review?'<div class="bot"><b>Коментар керівника:</b> '+esc(m.review)+'</div>':'')+(m.count?'<b>Надіслано</b><div class="thumbs">'+thumbsFor(m.count,m.files,t.type)+'</div>':'')+(canSend?fileDrop('mfiles',t.type==='video'?'video/*':'image/*',t.type==='video'?'Додати відео з медіафасаду':'Додати фото')+'<textarea class="inp" id="m-comm" rows="2" style="padding:10px 14px" placeholder="Коментар для керівника"></textarea><div class="acts"><button class="btn sec" data-a="close">Скасувати</button><button class="btn pri" data-a="msend" data-v="'+id+'">'+ic('send')+'Надіслати на перевірку</button></div>':'<div class="acts"><button class="btn sec" data-a="close">Закрити</button></div>')+'</div>');return}
 const L=scoped().filter(s=>S.mStatus==='Усі'||MR[id][s.id].st===S.mStatus);
 open(mhead(esc(t.title),'Від: '+t.author+' · термін '+t.deadline+' '+MONTH)+'<div class="mb"><p style="margin:0">'+esc(t.desc)+'</p>'+seg(['Усі','На перевірці','Доопрацювати','Не здано','Прийнято'],S.mStatus,'mStatus')+'<div class="sgrid" style="padding:0">'+L.map(s=>{const m=MR[id][s.id];return '<button class="sbox" data-mrev="'+id+'|'+s.id+'"><b>'+esc(s.name)+'</b><small>'+esc(s.city)+'</small>'+chip(m.st,m.st==='Прийнято'?'g':m.st==='На перевірці'?'b':m.st==='Доопрацювати'?'a':'r')+'</button>'}).join('')+(L.length?'':'<span class="m">Немає магазинів із таким статусом</span>')+'</div><div class="acts"><button class="btn sec" data-a="close">Закрити</button></div></div>');
 modal.classList.add('mbig');
}
function openReview(id,sid){
 const t=MT.find(x=>x.id===id),m=MR[id][sid],can=S.role==='lead'&&m.st==='На перевірці';
 open(mhead(esc(store(sid).name),esc(t.title)+' · '+m.st)+'<div class="mb">'+(m.count?'<div class="thumbs">'+thumbsFor(m.count,m.files,t.type)+'</div>':'<span class="m">Магазин ще не надіслав звіт.</span>')+(m.comment?'<div class="bot"><b>Магазин:</b> '+esc(m.comment)+'</div>':'')+(m.review?'<div class="bot"><b>Керівник:</b> '+esc(m.review)+'</div>':'')+(can?'<textarea class="inp" id="r-comm" rows="2" style="padding:10px 14px" placeholder="Що виправити (для доопрацювання)"></textarea><div class="acts"><button class="btn sec" data-a="mfix" data-v="'+id+'|'+sid+'">На доопрацювання</button><button class="btn pri" data-a="mok" data-v="'+id+'|'+sid+'">'+ic('check')+'Прийняти</button></div>':'<div class="acts"><button class="btn sec" data-a="mback" data-v="'+id+'">Назад</button></div>')+'</div>');
}
function vCoverage(){
 const regs=[...new Set(STORES.map(s=>s.region))];
 return panel('Здача фото- та відеозвітів по магазинах','<div class="tabs">'+seg(['Усі',...regs],S.covReg||'Усі','covReg')+'</div><div class="scroll"><table class="tbl stack"><thead><tr><th scope="col">Магазин</th>'+MT.map(t=>'<th scope="col">'+esc(t.title.split(':')[0])+'</th>').join('')+'</tr></thead><tbody>'+STORES.filter(s=>!S.covReg||S.covReg==='Усі'||s.region===S.covReg).map(s=>'<tr><td data-l="Магазин"><button data-scard="'+s.id+'" style="text-align:left"><span class="sn" style="text-decoration:underline dotted;text-underline-offset:3px">'+esc(s.name)+'</span><span class="sc">'+esc(s.region)+' · '+esc(s.tu)+'</span></button></td>'+MT.map(t=>{const m=MR[t.id][s.id];return '<td data-l="'+esc(t.title.split(':')[0])+'"><button data-mrev="'+t.id+'|'+s.id+'">'+chip(m.st,m.st==='Прийнято'?'g':m.st==='На перевірці'?'b':m.st==='Доопрацювати'?'a':'r')+'</button></td>'}).join('')+'</tr>').join('')+'</tbody></table></div>');
}

/* ================= БРОНИ ================= */
function vBookings(){
 const L=scoped(),all=L.flatMap(s=>BK[s.id].map(b=>({...b,sid:s.id,ref:b})));
 const act=all.filter(b=>!['Видана','Скасована'].includes(bState(b)));
 let list=S.bF==='Активні'?act:S.bF==='Потребують дії'?all.filter(b=>['Спливає сьогодні','Прострочена'].includes(bState(b))):all;
 list.sort((a,b)=>a.until-b.until);
 return '<div class="kpis">'+card('bag','Активні броні',act.length,'Очікують видачі')+card('alarm','Спливають сьогодні',all.filter(b=>bState(b)==='Спливає сьогодні').length,'Зателефонувати клієнту',null,'a')+card('clock','Прострочені',all.filter(b=>bState(b)==='Прострочена').length,'Продовжити або зняти бронь',null,'r')+card('check','Видано',all.filter(b=>b.st==='Видана').length,'За тиждень',null,'g')+'</div>'+
 panel('Задачник по бронях','<div class="tabs">'+seg(['Активні','Потребують дії','Усі'],S.bF,'bF')+'</div><div class="list">'+list.map(b=>{const st=bState(b);return '<button class="tk" data-bk="'+b.sid+'|'+b.n+'">'+ic('bag','o')+'<span class="t"><b>'+esc(b.item)+'</b><small>'+b.n+' · '+esc(b.client)+' · бронь з '+b.made+' до '+b.until+' '+MONTH+' · передоплата '+b.prepay+(S.role!=='store'?' · '+esc(store(b.sid).name):'')+'</small><span class="tags">'+chip(st,bCls(st))+(st==='Спливає сьогодні'?chip('Зателефонувати клієнту','a'):'')+(b.log.length?chip(b.log[b.log.length-1]):'')+'</span></span></button>'}).join('')+(list.length?'':'<div class="empty">Немає броней</div>')+'</div>');
}
function openBk(sid,num){
 const b=BK[sid].find(x=>x.n===num),st=bState(b),act=!['Видана','Скасована'].includes(b.st);
 open(mhead(esc(b.item),b.n+' · '+chip(st,bCls(st)))+'<div class="mb"><div class="mini">'+[['Клієнт',esc(b.client)],['Телефон','+380 •• ••• •• '+(10+b.n.slice(-2)%90)],['Бронь до',b.until+' '+MONTH],['Передоплата',b.prepay]].map(([l,v])=>'<div>'+l+'<b style="font-size:16px">'+v+'</b></div>').join('')+'</div>'+(b.log.length?'<div class="note2">'+b.log.map(esc).join('<br>')+'</div>':'')+(act?'<div class="acts" style="justify-content:flex-start"><button class="btn sec" data-a="bcall" data-v="'+sid+'|'+num+'">'+ic('chat')+'Зателефонував клієнту</button><button class="btn sec" data-a="bext" data-v="'+sid+'|'+num+'">Продовжити на 2 дні</button><button class="btn sec" data-a="bcancel" data-v="'+sid+'|'+num+'">Зняти бронь</button><button class="btn pri" data-a="bgive" data-v="'+sid+'|'+num+'">'+ic('check')+'Видана</button></div>':'<div class="acts"><button class="btn sec" data-a="close">Закрити</button></div>')+'</div>');
}

/* ================= ЧЕК-ИН / ВИЗИТЫ ================= */
function vCheckin(){
 const sid=S.me,l=CHK[sid];
 return '<div class="kpis">'+card('pin','Адмінсклад',l.length,'Директор і адміністратори')+card('check','Відмітилися сьогодні',l.filter(x=>x.fact).length,'Фото + час приходу',null,l.every(x=>x.fact)?'g':'a')+card('clock','Запізнення',l.filter(x=>x.fact&&x.fact>x.plan).length,'Сьогодні')+card('cal','За тиждень',(l.length*4-1)+' / '+l.length*4,'Відміток у робочі дні')+'</div>'+
 panel('Сьогодні, '+TODAY+' '+MONTH,'<div class="list">'+l.map((x,i)=>'<div class="row" data-person="'+sid+'|'+x.p.id+'" role="button" tabindex="0" style="cursor:pointer">'+ic('pin','o')+'<span class="t"><b>'+esc(x.p.name)+'</b><small>'+x.p.role+' · зміна з '+x.plan+'</small></span>'+(x.fact?chip('Відмітка '+x.fact+(x.fact>x.plan?' · запізнення':''),x.fact>x.plan?'a':'g'):'<button class="btn pri" data-a="ci" data-v="'+i+'">'+ic('cam')+'Відмітити прихід</button>')+'</div>').join('')+'</div><div class="legend"><span>Відмітка — живе фото і час. У робочій версії додасться геолокація, як у ТУ.</span></div>');
}
function vVisits(){
 const last=sid=>{const v=VISITS.filter(x=>x.sid===sid).sort((a,b)=>b.day-a.day)[0];return v?v.day:null};
 return '<!--ACT--><button class="btn pri" data-a="vnew">'+ic('pin')+'Відмітити візит</button><!--/ACT--><div class="kpis">'+card('pin','Візитів у грудні',VISITS.length,'По '+new Set(VISITS.map(v=>v.sid)).size+' з '+MINE.length+' магазинів',Math.round(new Set(VISITS.map(v=>v.sid)).size/MINE.length*100))+card('alarm','Без візиту 14+ днів',MINE.filter(s=>!last(s.id)||TODAY-last(s.id)>=14).length,'Заплануйте відвідування',null,'r')+card('clock','Час у магазинах',VISITS.reduce((a,v)=>a+((+v.to.slice(0,2)*60+ +v.to.slice(3))-(+v.from.slice(0,2)*60+ +v.from.slice(3))),0)/60|0,'годин за місяць')+card('cal','Останній візит',VISITS[0].day+' '+MONTH,esc(store(VISITS[0].sid).name))+'</div>'+
 '<div class="grid2"><div class="col">'+panel('Журнал візитів','<div class="list">'+[...VISITS].sort((a,b)=>b.day-a.day).map(v=>'<button class="row" data-visit="'+VISITS.indexOf(v)+'">'+ic('pin','o')+'<span class="t"><b>'+esc(store(v.sid).name)+' · '+v.day+' '+MONTH+', '+v.from+'–'+v.to+'</b><small>Мета: '+esc(v.goal)+'</small><small>Підсумок: '+esc(v.result)+'</small></span>'+ic('right','m')+'</button>').join('')+'</div>')+'</div><div class="col">'+panel('Покриття магазинів','<div class="list">'+MINE.map(s=>{const d=last(s.id);return '<button class="row" data-scard="'+s.id+'"><span class="t"><b>'+esc(s.name)+'</b><small>'+(d?'Останній візит '+d+' '+MONTH:'У грудні не було')+'</small></span>'+chip(d?TODAY-d+' дн.':'немає',!d||TODAY-d>=14?'r':TODAY-d>=7?'a':'g')+'</button>'}).join('')+'</div>')+'</div></div>';
}

/* ================= ОБУЧЕНИЕ ================= */
function vTraining(){
 const L=scoped();
 const up='<div class="list">'+TRN.map((t,ti)=>'<button class="row" data-trn="'+ti+'">'+ic('book','o')+'<span class="t"><b>'+esc(t.title)+'</b><small>'+t.day+' '+MONTH+', '+t.time+' · '+esc(t.fmt)+' · '+esc(t.who)+'</small></span>'+chip(t.day-TODAY<=1?'Завтра':'Через '+(t.day-TODAY)+' дн.',t.day-TODAY<=1?'a':'')+'</button>').join('')+'</div>';
 if(S.role==='tu'&&S.sel==='all')return '<div class="kpis">'+card('book','Тест «Акції грудня»',Math.round(sum(MINE,s=>trPct(s.id))/MINE.length)+'%','Склали співробітники регіону',Math.round(sum(MINE,s=>trPct(s.id))/MINE.length))+card('cal','Тренінги',TRN.length,'Найближчі 7 днів')+card('alarm','Не склали',sum(MINE,s=>Object.values(TR[s.id]).filter(x=>x.t1.st!=='Склав').length),'Дедлайн '+TESTS[0].deadline+' '+MONTH,null,'r')+card('bot','Перевірено ботом',sum(MINE,s=>Object.values(TR[s.id]).filter(x=>x.shot).length),'Скриншотів проходження')+'</div><div class="grid2"><div class="col">'+panel('Здача тестів по магазинах','<div class="hbars">'+MINE.map(s=>'<button class="hb" data-pick="'+s.id+'" style="text-align:left"><div class="l"><span>'+esc(s.name)+'</span><b class="'+pctCls(trPct(s.id))+'">'+trPct(s.id)+'%</b></div><div class="track"><div class="fill '+(trPct(s.id)>=90?'g':trPct(s.id)<60?'r':'')+'" style="width:'+trPct(s.id)+'%"></div></div></button>').join('')+'</div>')+'</div><div class="col">'+panel('Найближчі тренінги',up)+'</div></div>';
 const sid=cur(),st=STAFF[sid];
 const rows=st.map(p=>{const r=TR[sid][p.id];const c=x=>x.st==='Склав'?chip('Склав · '+x.score+'%','g'):x.st==='Не склав'?chip('Не склав · '+x.score+'%','r'):chip('Не розпочато','a');return '<tr data-person="'+sid+'|'+p.id+'" tabindex="0"><td data-l="Співробітник"><span class="sn">'+esc(p.name)+'</span><span class="sc">'+p.role+'</span></td><td data-l="'+TESTS[0].title+'">'+c(r.t1)+'</td><td data-l="'+TESTS[1].title+'">'+c(r.t2)+'</td><td data-l="Усі тести">'+chip(passed(sid,p.id)+' / '+TESTS.length,passed(sid,p.id)===TESTS.length?'g':passed(sid,p.id)/TESTS.length<.6?'r':'a')+'</td><td data-l="Скрін боту">'+(r.shot?chip(r.shot,r.shot.startsWith('Прийнято')?'g':'b'):'<button class="btn sec" style="min-height:36px" data-a="shot" data-v="'+p.id+'">'+ic('cam')+'Надіслати</button>')+'</td></tr>'}).join('');
 return '<div class="kpis">'+card('book','Тест «Акції грудня»',trPct(sid)+'%','Склали співробітники · до '+TESTS[0].deadline+' '+MONTH,trPct(sid))+card('cal','Найближчий тренінг',TRN[0].day+' '+MONTH,esc(TRN[0].title))+card('alarm','Не склали',Object.values(TR[sid]).filter(x=>x.t1.st!=='Склав').length,'Бот нагадає їм сьогодні о 18:00',null,'r')+card('bot','Скріни перевірено',Object.values(TR[sid]).filter(x=>x.shot.startsWith('Прийнято')).length+' <small>/ '+st.length+'</small>','Бот звіряє результат тесту')+'</div>'+
 panel('Тести та звіти співробітників · натисніть на співробітника','<div class="scroll"><table class="tbl stack"><thead><tr><th scope="col">Співробітник</th><th scope="col">'+TESTS[0].title+'</th><th scope="col">'+TESTS[1].title+'</th><th scope="col">Усі тести</th><th scope="col">Скрін боту</th></tr></thead><tbody>'+rows+'</tbody></table></div><div class="legend"><span>Співробітник надсилає боту скриншот результату — бот сам перевіряє і відповідає.</span></div>')+'<div style="height:16px"></div>'+panel('Нагадування про тренінги',up);
}

/* ================= ОБЗОР ТУ ================= */
function storeLv(s){const d=dayStat(s.id,TODAY),w=weekPct(s.id),n=npsOf(s.id),no=npsOpen(s.id),m=MT.filter(t=>MR[t.id][s.id].st==='Прийнято').length,b=BK[s.id].filter(x=>['Спливає сьогодні','Прострочена'].includes(bState(x))).length,e=trPct(s.id),lv=lastVisit(s.id);
 const L=(v,g,a)=>v>=g?'ok':v>=a?'wip':'bad';
 const M=[['task','Задачник',d.done+'/'+d.all,L(d.done/d.all,1,.5),d.done/d.all],['cal','Тиждень',w+'%',L(w,85,70)],['star','NPS',n+'%'+(no?' · '+no+'↓':''),no>=2?'bad':L(n,50,30)],['book','Навчання',e+'%',L(e,80,50)]];
 const bad=M.filter(x=>x[3]==='bad').length,wip=M.filter(x=>x[3]==='wip').length;
 const vis=S.role==='lead'?null:[lv?'Візит ТУ '+(TODAY-lv)+' дн. тому':'Візиту ТУ не було',!lv||TODAY-lv>=14?'bad':TODAY-lv>=7?'wip':'ok'];
 return{M,vis,st:bad>=2?'bad':bad||wip>=4?'wip':'ok',bad,wip}}
const ST_STORE={ok:'Усе в нормі',wip:'Потребує уваги',bad:'Проблеми'};
function storeTiles(list,sortBad){const arr=list.map(s=>({s,...storeLv(s)}));if(sortBad)arr.sort((a,b)=>(b.bad*3+b.wip)-(a.bad*3+a.wip));
 const c={ok:0,wip:0,bad:0};arr.forEach(x=>c[x.st]++);
 return '<div class="stleg" style="padding:0 18px 12px">'+['bad','wip','ok'].map(k=>'<span><i class="sb-'+k+'"></i>'+ST_STORE[k]+' · <b>'+c[k]+'</b></span>').join('')+'</div><div class="stiles">'+arr.map(({s,M,st,vis})=>'<button class="stile st-'+st+'" data-scard="'+s.id+'"><span class="sth"><span class="t"><b>'+esc(s.name)+'</b><small>'+esc(s.city)+(S.role==='lead'?' · '+esc(s.tu):'')+(vis?' · <span class="vis st-'+vis[1]+'">'+vis[0]+'</span>':'')+'</small></span><span class="pill pill-'+st+'">'+ST_STORE[st]+'</span></span><span class="stm">'+M.map(([i,l,v,lv,p])=>'<span class="mc2 st-'+lv+'"><span class="ml">'+ic(i)+l+'</span><b>'+v+'</b>'+(p!=null?'<span class="mbar"><span style="width:'+Math.round(p*100)+'%"></span></span>':'')+'</span>').join('')+'</span></button>').join('')+'</div>'}
function ovk(st,icon,label,val,sub,bar,go,act){if(go&&!NAV[S.role].some(n=>n[0]===go))go=null;const tg=go||act?'button':'div';return '<'+tg+' class="ovk ovk-'+st+(tg==='div'?' ovk-static':'')+'"'+(go?' data-go="'+go+'"':'')+(act?' data-a="'+act+'"':'')+'><span class="ovk-h"><span class="ovk-i">'+ic(icon)+'</span>'+label+'</span><b class="ovk-v">'+val+'</b>'+(bar!=null?'<span class="ovk-bar"><i style="width:'+Math.max(3,Math.min(100,bar))+'%"></i></span>':'')+'<span class="ovk-s">'+sub+'</span></'+tg+'>'}
function ovStrip(L){const tT=sum(L,s=>dayStat(s.id,TODAY).all),tD=sum(L,s=>dayStat(s.id,TODAY).done),tp=Math.round(tD/tT*100),wk=Math.round(sum(L,s=>weekPct(s.id))/L.length);
 const fa=finAgg(L),fc=finCalc(fa),fst=lvl3(fc.pct/fc.elapsedPct*100,100,93);
 const rr=L.map(s=>NPSW.rows.find(r=>r.sid===s.id)),nps=rr.every(Boolean)?Math.round(npsSum(rr.map(r=>r.t))[0]):Math.round(sum(L,s=>npsOf(s.id))/L.length),no=sum(L,s=>npsOpen(s.id)),edu=Math.round(sum(L,s=>trPct(s.id))/L.length);
 const lastV=sid=>{const v=VISITS.filter(x=>x.sid===sid).sort((a,b)=>b.day-a.day)[0];return v?v.day:null},miss=L.filter(s=>!lastV(s.id)||TODAY-lastV(s.id)>=14).length;
 return '<div class="ovks">'+
  ovk(fst,'chart','Товарооборот',PCT(fc.pct),MLN(fa.fact)+' з '+MLN(fa.plan)+' · має бути '+PCT(fc.elapsedPct),fc.pct,'fin')+
  ovk(tp>=80?'ok':tp>=50?'wip':'bad','task','Задачник сьогодні',tD+'<small> / '+tT+'</small>',tp+'% · '+WDF[dow(TODAY)].toLowerCase(),tp,'tasks')+
  ovk(wk>=85?'ok':wk>=70?'wip':'bad','cal','Задачник за тиждень',wk+'%','середнє з понеділка',wk,'tasks')+
  ovk(npsLv(nps),'star','NPS',nps+'%',no?no+' низьких не опрацьовано':'усі опрацьовано',nps,'nps')+
  (S.role==='tu'?ovk(miss?'bad':'ok','pin','Візити ТУ',(L.length-miss)+'<small> / '+L.length+'</small>',miss?miss+' ТТ без візиту 14+ днів':'усі охоплені',(L.length-miss)/L.length*100,'visits'):ovk(no?'bad':'ok','alarm','Низькі оцінки',no,no?'чекають дзвінка клієнту':'усі опрацьовано',null,'nps'))+
  ovk(edu>=80?'ok':edu>=50?'wip':'bad','book','Навчання',edu+'%','склали тест «Акції грудня»',edu,'training')+
 '</div>'}
function vOverview(){
 const L=MINE,tT=sum(L,s=>dayStat(s.id,TODAY).all),tD=sum(L,s=>dayStat(s.id,TODAY).done);
 const nps=Math.round(sum(L,s=>npsOf(s.id))/L.length),no=sum(L,s=>npsOpen(s.id));
 const rev=sum(MT,t=>mStat(t.id,L).none+mStat(t.id,L).fix);
 const bk=sum(L,s=>BK[s.id].filter(b=>['Спливає сьогодні','Прострочена'].includes(bState(b))).length);
 const last=sid=>{const v=VISITS.filter(x=>x.sid===sid).sort((a,b)=>b.day-a.day)[0];return v?v.day:null};
 const rows=L.map(s=>{const d=dayStat(s.id,TODAY),lv=last(s.id),m=MT.filter(t=>MR[t.id][s.id].st==='Прийнято').length;return '<tr data-scard="'+s.id+'" tabindex="0"><td data-l="Магазин"><span class="sn">'+esc(s.name)+'</span><span class="sc">'+s.city+'</span></td><td data-l="Задачник">'+chip(d.done+'/'+d.all,d.done===d.all?'g':d.done/d.all>=.5?'a':'r')+'</td><td data-l="Тиждень"><b class="'+pctCls(weekPct(s.id))+'">'+weekPct(s.id)+'%</b></td><td data-l="NPS"><b class="'+(npsOf(s.id)>=60?'g':npsOf(s.id)>=30?'a':'r')+'">'+npsOf(s.id)+'%</b>'+(npsOpen(s.id)?' <span class="r">· '+npsOpen(s.id)+'</span>':'')+'</td><td data-l="Навчання"><span class="'+pctCls(trPct(s.id))+'">'+trPct(s.id)+'%</span></td><td data-l="Візит">'+(lv?lv+' груд':'<span class="r">немає</span>')+'</td></tr>'}).join('');
 const al=[];L.forEach(s=>{const d=dayStat(s.id,TODAY);if(d.done/d.all<.5)al.push(['r',s.name+': задачник '+d.done+' з '+d.all,'Сьогодні виконано менше половини',s.id]);if(npsOpen(s.id)>=2)al.push(['r',s.name+': '+npsOpen(s.id)+' низькі оцінки','Не опрацьовані',s.id]);if(!last(s.id)||TODAY-last(s.id)>=14)al.push(['a',s.name+': давно не було візиту','Останній — '+(last(s.id)?last(s.id)+' '+MONTH:'не було'),s.id])});
 return ovStrip(L)+
 panel('Магазини',storeTiles(L,true),'<span class="note2">Спочатку ті, що потребують уваги</span>')+'<div style="height:16px"></div><div class="grid2 two">'+panel('Потребує уваги','<div class="alerts">'+al.slice(0,8).map(x=>'<button class="al" data-scard="'+x[3]+'" style="width:100%;text-align:left"><i class="'+x[0]+'"></i><div>'+esc(x[1])+'<small>'+x[2]+'</small></div></button>').join('')+'</div>')+panel('Найближче навчання','<div class="list">'+TRN.slice(0,2).map((t,ti)=>'<button class="row" data-trn="'+ti+'"><span class="t"><b>'+esc(t.title)+'</b><small>'+t.day+' '+MONTH+', '+t.time+'</small></span>'+ic('right','m')+'</button>').join('')+'</div>')+'</div>';
}

/* ================= ДЕТАЛЬНЫЕ ОКНА ================= */
const lastVisit=sid=>{const v=VISITS.filter(x=>x.sid===sid).sort((a,b)=>b.day-a.day)[0];return v?v.day:null};
function openStoreCard(sid){
 const s=store(sid),d=dayStat(sid,TODAY),lv=lastVisit(sid),tl=tasksFor(TODAY),sts=tl.map(t=>tState(sid,t,TODAY));
 const late=[];WEEK.filter(x=>x<TODAY).forEach(day=>tasksFor(day).forEach(t=>{if(tState(sid,t,day)==='bad')late.push({t,day})}));
 const bk=BK[sid].filter(b=>!['Видана','Скасована'].includes(bState(b))),bkAtt=bk.filter(b=>['Спливає сьогодні','Прострочена'].includes(bState(b))).length;
 const canGo=S.role==='tu'&&s.tu===TUNAME();
 const lvl=(v,g,a)=>v>=g?'ok':v>=a?'wip':'bad';
 const mOk=MT.filter(t=>MR[t.id][sid].st==='Прийнято').length;
 const tiles=[['task','Задачник сьогодні',d.done+'<small> / '+d.all+'</small>',lvl(d.done/d.all,1,.5)],['cal','Тиждень',weekPct(sid)+'%',lvl(weekPct(sid),90,70)],['star','NPS',npsOf(sid)+'%',npsOf(sid)>=60?'ok':npsOf(sid)>=30?'wip':'bad']];
 const mini=[['Низьких оцінок',npsOpen(sid),npsOpen(sid)?'bad':'ok'],['Навчання',trPct(sid)+'%',lvl(trPct(sid),90,70)],['Візит ТУ',lv?lv+' груд':'немає',!lv||TODAY-lv>=14?'bad':TODAY-lv>=7?'wip':'ok']];
 const tBlock=(t,day)=>{const st=tState(sid,t,day),ph=phOf(sid,t.key).length;return '<button class="sblk st-'+st+'" data-sctask="'+sid+'|'+t.key+'|'+day+'">'+stIco(st)+'<span class="t"><b>'+esc(t.t)+'</b><small>'+(day!==TODAY?WD[dow(day)]+', '+day+' '+MONTH+' · ':'')+esc(t.grp.split(' · ')[0])+(ph?' · фото '+ph:'')+'</small></span><span class="pill pill-'+st+'">'+ST_L[st]+'</span></button>'};
 const mSt=x=>x==='Прийнято'?'ok':x==='На перевірці'||x==='Доопрацювати'?'wip':'bad';
 open('<div class="sc-hero"><div><h2>'+esc(s.name)+'</h2><div class="sub">'+esc(s.city)+' · '+esc(s.region)+' · ТУ '+esc(s.tu)+' · закриття '+s.close+':00</div></div><button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div><div class="mb">'+
 '<div class="tiles">'+tiles.map(([i,l,v,st])=>'<div class="tile st-'+st+'"><span class="tl">'+ic(i)+l+'</span><b>'+v+'</b></div>').join('')+'</div>'+
 '<div class="minis">'+mini.map(([l,v,st])=>'<div class="mtile st-'+st+'"><span>'+l+'</span><b>'+v+'</b></div>').join('')+'</div>'+
 '<div class="sech"><h3>Завдання сьогодні</h3><span class="note2">'+WDF[dow(TODAY)]+', '+TODAY+' '+MONTH+'</span></div>'+stBar(sts)+'<div class="sgrid2">'+tl.map(t=>tBlock(t,TODAY)).join('')+'</div>'+
 (late.length?'<div class="sech"><h3 class="r">Не закрито цього тижня · '+late.length+'</h3></div><div class="sgrid2">'+late.slice(0,8).map(x=>tBlock(x.t,x.day)).join('')+'</div>':'')+
 '<div class="sech"><h3>Маркетинг</h3></div><div class="sgrid2">'+MT.map(t=>{const m=MR[t.id][sid],st=mSt(m.st);return '<button class="sblk st-'+st+'" data-mrev="'+t.id+'|'+sid+'">'+stIco(st)+'<span class="t"><b>'+esc(t.title)+'</b><small>Термін '+t.deadline+' '+MONTH+' · від '+esc(t.author)+'</small></span><span class="pill pill-'+st+'">'+esc(m.st)+'</span></button>'}).join('')+'</div>'+
 ((PHOTOS[sid]||[]).length?'<div class="sech"><h3>Останні фото завдань</h3></div><div class="phs">'+[...PHOTOS[sid]].sort((a,b)=>b.at-a.at).slice(0,8).map(p=>'<div class="pha">'+phThumb(p)+'<small>'+esc(p.task)+'</small></div>').join('')+'</div>':'')+
 '<div class="sech"><h3>Команда · сьогодні на зміні '+STAFF[sid].filter(p=>isWork(sid,p.id,TK)).length+' з '+STAFF[sid].length+'</h3></div><div class="sgrid2">'+STAFF[sid].map(p=>{const on=isWork(sid,p.id,TK),x=shAt(sid,p.id,TK);return '<button class="pblk'+(on?' on':'')+'" data-person="'+sid+'|'+p.id+'"><span class="ava">'+esc(p.name.split(' ').map(w=>w[0]).join('').slice(0,2))+'</span><span class="t"><b>'+esc(p.name)+'</b><small>'+p.role+'</small></span><span class="pill '+(on?'pill-ok':'pill-plan')+'">'+(on?x.from+'–'+x.to:x?.t==='vac'?'Відпустка':x?.t==='sick'?'Лікарняний':'Вихідний')+'</span></button>'}).join('')+'</div>'+
 (canGo?'<div class="sgo">'+[['tasks','task','Задачник'],['photos','cam','Фото'],['nps','star','NPS'],['staff','users','Графік']].map(([v,i,l])=>'<button class="btn sec" data-a="goStore" data-v="'+sid+'|'+v+'">'+ic(i)+l+'</button>').join('')+'</div>':'')+
 '</div>');
 modal.classList.add('mbig');
}
function openPerson(sid,pid){
 const p=STAFF[sid].find(x=>x.id===pid),s=store(sid),wk=Array.from({length:7},(_,i)=>addD(monday(D0),i)),tr=TR[sid][pid],tk=TALKS[sid][pid],ci=CHK[sid].find(x=>x.p.id===pid);
 const h=s.close-(s.close<=18?9:10),open_=s.close<=18?'09:00':'10:00';
 const tc=x=>x.st==='Склав'?chip('Склав · '+x.score+'%','g'):x.st==='Не склав'?chip('Не склав · '+x.score+'%','r'):chip('Не розпочато','a');
 open(mhead(esc(p.name),esc(p.role)+' · '+esc(s.name))+'<div class="mb">'+
 '<b>Зміни на тижні · '+wk.reduce((a,d)=>a+hrs(shAt(sid,pid,dk(d))),0)+' год</b><div class="wkgrid" style="padding:0">'+wk.map((d,i)=>{const x=shAt(sid,pid,dk(d));return '<div class="wk '+(dk(d)===TK?'today':'')+'" style="cursor:default"><small>'+WD[i]+' '+d.getDate()+'</small><b style="font-size:12.5px">'+(!x?'—':x.t==='work'?x.from.slice(0,5)+'–'+x.to.slice(0,2):x.t==='off'?'вих.':x.t==='vac'?'відп.':'лік.')+'</b></div>'}).join('')+'</div>'+((p.phone||p.start)?'<div class="kv">'+(p.phone?'<div>Телефон<b style="font-size:15px">'+esc(p.phone)+'</b></div>':'')+(p.start?'<div>Працює з<b style="font-size:15px">'+esc(p.start.split('-').reverse().join('.'))+'</b></div>':'')+'</div>':'')+
 (ci?'<div class="kv"><div>Відмітка приходу сьогодні<b>'+(ci.fact||'немає')+'</b></div><div>Початок зміни<b>'+ci.plan+'</b></div></div>':'')+
 '<b>Тести: складено '+passed(sid,pid)+' з '+TESTS.length+'</b><div class="track"><div class="fill '+(passed(sid,pid)===TESTS.length?'g':passed(sid,pid)/TESTS.length<.6?'r':'')+'" style="width:'+passed(sid,pid)/TESTS.length*100+'%"></div></div>'+
 [['Поточні',TESTS.filter(t=>t.cur)],['Минулі місяці',TESTS.filter(t=>!t.cur)]].map(([g,l])=>'<div class="grp" style="padding:4px 0 0">'+g+'</div><div>'+l.map(t=>{const x=tr[t.id];const ch=x.st==='Склав'?chip('Склав · '+x.score+'%','g'):x.st==='Не склав'?chip('Не склав · '+x.score+'%','r'):t.cur?chip('Не розпочато','a'):chip('Пропущено','r');return '<div class="row" style="padding:8px 0">'+ic(x.st==='Склав'?'check':t.cur&&x.st==='Не розпочато'?'clock':'x',x.st==='Склав'?'g':t.cur&&x.st==='Не розпочато'?'a':'r')+'<span class="t"><b>'+esc(t.title)+'</b><small>'+(t.cur?'Пройти до ':'Термін був ')+t.due+(x.tries?' · спроб: '+x.tries:'')+'</small></span>'+ch+'</div>'}).join('')+'</div>').join('')+
 '<div class="kv"><div>Прохідний бал<b>70%</b></div><div>Скрін боту<b style="font-size:14px;margin-top:6px">'+(tr.shot?chip(tr.shot,'g'):chip('Не надіслано','a'))+'</b></div></div>'+
 (p.role!=='Директор'?'<b>Бесіди з ПК</b>'+(wkTalk(sid,pid)?'':'<span class="a">Цього тижня ще не проведено</span>')+((TLOG[sid]?.[pid]||[]).length?'<div class="tkhist" style="margin-top:0">'+TLOG[sid][pid].map((e,i)=>'<div><b>'+e.day+' груд, '+e.at+'</b> · '+esc(e.by||'')+'<br>Ціль: '+esc(e.goal||'—')+'<br><span>'+esc(e.comment||'')+'</span>'+(i===0&&e.comment?'<div class="bot" style="margin-top:6px"><b>Бот:</b> '+esc(botTip(e.comment))+'</div>':'')+'</div>').join('')+'</div>':''):'')+
 '<div class="acts">'+(S.role!=='lead'?'<button class="btn sec" data-a="empEdit" data-v="'+sid+'|'+pid+'">Редагувати</button>':'')+'<button class="btn sec" data-a="close">Закрити</button></div></div>');
 modal.classList.add('mbig');
}
function openTrn(i){
 const t=TRN[i],L=scoped();const ppl=L.length===1?STAFF[L[0].id]:[];
 open(mhead(esc(t.title),t.day+' '+MONTH+', '+t.time+' · '+esc(t.fmt))+'<div class="mb"><div class="kv"><div>Для кого<b style="font-size:15px">'+esc(t.who)+'</b></div><div>Коли<b style="font-size:15px">'+(t.day-TODAY<=1?'Завтра':'Через '+(t.day-TODAY)+' дн.')+'</b></div><div>Формат<b style="font-size:15px">'+esc(t.fmt)+'</b></div></div><p style="margin:0">Бот нагадає учасникам у Telegram за день і за годину до початку. Після тренінгу — тест, результат співробітник надсилає боту скриншотом.</p>'+(ppl.length?'<b>Учасники з магазину</b><div>'+ppl.map(p=>'<button class="row" style="padding:7px 0" data-person="'+L[0].id+'|'+p.id+'"><span class="t"><b>'+esc(p.name)+'</b><small>'+p.role+'</small></span>'+chip('Запрошений','b')+'</button>').join('')+'</div>':'')+'<div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-a="remind">'+ic('bell')+'Нагадати зараз</button></div></div>');
}
function openVisit(i){
 const v=VISITS[i],s=store(v.sid);
 open(mhead(esc(s.name),'Візит ТУ · '+v.day+' '+MONTH+', '+v.from+'–'+v.to)+'<div class="mb"><div class="kv"><div>Ціль<b style="font-size:15px">'+esc(v.goal)+'</b></div><div>Тривалість<b style="font-size:15px">'+(((+v.to.slice(0,2)*60+ +v.to.slice(3))-(+v.from.slice(0,2)*60+ +v.from.slice(3)))||'—')+' хв</b></div></div><b>Підсумок</b><p style="margin:0">'+esc(v.result)+'</p><b>Фото</b><div class="thumbs">'+thumbsFor(v.files?.length?0:2,v.files)+'</div><div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-scard="'+v.sid+'">'+ic('shop')+'Картка магазину</button></div></div>');
}

/* ================= ОБЗОР СЕТИ (руководитель) ================= */
function vLead(){
 const regs=[...new Set(STORES.map(s=>s.region))],F=S.leadReg||'Уся мережа',L=F==='Уся мережа'?STORES:STORES.filter(s=>s.region===F);
 const agg=list=>{const t=sum(list,s=>dayStat(s.id,TODAY).all),d=sum(list,s=>dayStat(s.id,TODAY).done);return{today:Math.round(d/t*100),week:Math.round(sum(list,s=>weekPct(s.id))/list.length),nps:Math.round(sum(list,s=>npsOf(s.id))/list.length),npsOpen:sum(list,s=>npsOpen(s.id)),mt:sum(MT,t=>mStat(t.id,list).none+mStat(t.id,list).fix),mrev:sum(MT,t=>mStat(t.id,list).rev),edu:Math.round(sum(list,s=>trPct(s.id))/list.length)}};
 const A=agg(L);
 const regRows=regs.map(r=>{const l=STORES.filter(s=>s.region===r),a=agg(l);return '<tr data-reg="'+esc(r)+'" tabindex="0"><td data-l="Регіон"><span class="sn">'+esc(r)+'</span><span class="sc">'+esc(l[0].tu)+' · '+l.length+' магазинів</span></td><td data-l="Задачник сьогодні">'+chip(a.today+'%',a.today>=80?'g':a.today>=50?'a':'r')+'</td><td data-l="Тиждень"><b class="'+pctCls(a.week)+'">'+a.week+'%</b></td><td data-l="NPS"><b class="'+(a.nps>=60?'g':a.nps>=30?'a':'r')+'">'+a.nps+'%</b></td><td data-l="NPS не опрацьовано">'+(a.npsOpen?chip(a.npsOpen,'r'):chip('0','g'))+'</td><td data-l="Навчання"><span class="'+pctCls(a.edu)+'">'+a.edu+'%</span></td></tr>'}).join('');
 const stRows=[...L].sort((a,b)=>weekPct(a.id)-weekPct(b.id)).map(s=>{const d=dayStat(s.id,TODAY);return '<tr data-scard="'+s.id+'" tabindex="0"><td data-l="Магазин"><span class="sn">'+esc(s.name)+'</span><span class="sc">'+esc(s.region)+' · '+esc(s.tu)+'</span></td><td data-l="Задачник">'+chip(d.done+'/'+d.all,d.done===d.all?'g':d.done/d.all>=.5?'a':'r')+'</td><td data-l="Тиждень"><b class="'+pctCls(weekPct(s.id))+'">'+weekPct(s.id)+'%</b></td><td data-l="NPS"><b class="'+(npsOf(s.id)>=60?'g':npsOf(s.id)>=30?'a':'r')+'">'+npsOf(s.id)+'%</b></td><td data-l="Навчання"><span class="'+pctCls(trPct(s.id))+'">'+trPct(s.id)+'%</span></td></tr>'}).join('');
 return '<div class="ptools" style="margin-bottom:16px">'+seg(['Уся мережа',...regs],F,'leadReg')+'</div>'+
 ovStrip(L)+
 (F==='Уся мережа'?panel('Регіони і ТУ','<div class="scroll"><table class="tbl stack"><thead><tr><th scope="col">Регіон</th><th scope="col">Задачник сьогодні</th><th scope="col">Тиждень</th><th scope="col">NPS</th><th scope="col">NPS не опрацьовано</th><th scope="col">Навчання</th></tr></thead><tbody>'+regRows+'</tbody></table></div>')+'<div style="height:16px"></div>':'')+
 panel('Магазини',storeTiles(L,true),'<span class="note2">Спочатку ті, що потребують уваги</span>');
}

/* ================= ФІНАНСИ ================= */
/* демо-дані: план/факт товарообороту і розбивка по магазинах та продавцях. У робочій версії — з 1С */
const MDAYS=31,TGT={serv:4.5,acc:12,buServ:15,bu:7,avg:6000,conv:25,rass:25,fc:100};
const FIN={};
STORES.forEach((s,k)=>{let r=(k*9301+49297)%233280;const R=()=>(r=(r*9301+49297)%233280)/233280;
 const plan=Math.round((2.2+R()*4.2)*1e6/1e4)*1e4,pace=.84+R()*.3;
 const days=[];let tot=0;for(let d=1;d<=TODAY;d++){const we=dow(d)>=5;let v=plan/MDAYS*pace*(we?1.25:.92)*(.75+R()*.5);if(d===TODAY)v*=.48;days.push(Math.round(v));tot+=Math.round(v)}
 const serv=tot*(3.1+R()*2.1)/100,acc=tot*(8.5+R()*6.5)/100,bu=tot*(4+R()*6)/100,buServ=bu*(8+R()*12)/100,avg=4600+R()*4200,checks=Math.round(tot/avg),visitors=Math.round(checks/(.17+R()*.16)),rass=Math.round(checks*(.14+R()*.18));
 const sp=STAFF[s.id].filter(p=>p.role!=='Директор'&&!NOSELL.includes(p.role));const ws=sp.map(()=>.6+R()*.9),wsum=ws.reduce((a,b)=>a+b,0);
 const sellers=sp.map((p,i)=>{const f=tot*ws[i]/wsum,pl=plan*(1/sp.length)*(.85+R()*.3),c=Math.max(1,Math.round(f/(avg*(.8+R()*.4))));return{id:p.id,name:p.name,role:p.role,plan:pl,fact:f,serv:f*(2.8+R()*2.6)/100,acc:f*(7+R()*8)/100,checks:c}});
 FIN[s.id]={plan,days,fact:tot,today:days[TODAY-1],serv,acc,bu,buServ,checks,visitors,rass,sellers};
});
(function(){const CK=['main','tech','acc','serv'],sm=(C,i)=>CK.reduce((a,c)=>a+(C[c][i]||0),0);
 Object.entries(SRD).forEach(([sid,r])=>{const f=FIN[sid];if(!f)return;const plan=sm(r.cat,0),fact=r.to||sm(r.cat,1),k=fact/f.fact;
  f.days=f.days.map(v=>Math.round(v*k));const df=fact-f.days.reduce((a,b)=>a+b,0);f.days[f.days.length-2]+=df;
  const avg=f.fact/f.checks;f.plan0=f.plan;f.plan=plan;f.fact=fact;f.today=f.days[f.days.length-1];f.serv=r.cat.serv[1];f.acc=r.cat.acc[1];f.bu*=k;f.buServ*=k;f.checks=Math.round(fact/avg);f.rass=Math.round(f.rass*k);
  f.visitors=r.convF>1?Math.round(f.checks/(r.convF/100)):Math.round(f.visitors*k);
  f.cat=r.cat;f.real=1;f.kpi=r.kpi;f.bonus=r.bonus;f.dirName=r.dir;f.npsDir=r.nps;f.to1c=r.to;
  const byN={};r.sellers.forEach(x=>byN[x.name]=x);
  f.sellers=f.sellers.map(p=>{const x=byN[p.name];if(!x)return{...p,plan:Math.max(p.plan,1),fact:0,serv:0,acc:0,checks:1,nodata:1};const pl=sm(x.cat,0),fa=Math.max(0,sm(x.cat,1));
   return{...p,plan:pl||fa||1,fact:fa,serv:Math.max(0,x.cat.serv[1]||0),acc:Math.max(0,x.cat.acc[1]||0),checks:Math.max(1,Math.round(fa/avg)),cat:x.cat,grade:x.grade,bonus:x.bonus,kpi:x.kpi,real:1}})})})();
const CATN={main:'Основні товари',tech:'Побутова техніка',acc:'Аксесуари',serv:'Послуги'};
function catBlock(cats,title){const C={};cats.forEach(c=>Object.keys(CATN).forEach(k=>{C[k]=C[k]||[0,0];C[k][0]+=c[k][0]||0;C[k][1]+=c[k][1]||0}));const el=REAL_DAY/MDAYS;
 return '<div class="cat-grid">'+Object.keys(CATN).map(k=>{const[pl,fa]=C[k],pr=pl?fa/pl/el*100:0,st=lvl3(pr,100,90);return '<div class="cat-c st-'+st+'"><div class="cat-h"><b>'+CATN[k]+'</b><span class="pill pill-'+st+'">прогноз '+PCT(pr)+'</span></div><div class="cat-v">'+MLN(fa)+'</div><div class="cat-s">з плану '+MLN(pl)+' · '+PCT(pl?fa/pl*100:0)+'</div><span class="cat-bar"><i style="width:'+Math.min(100,pl?fa/pl*100:0)+'%"></i><em style="left:'+el*100+'%"></em></span></div>'}).join('')+'</div><div class="legend"><span>'+(title||'Дані 1С за 1–'+REAL_DAY+' грудня.')+' Прогноз — виконання плану на кінець місяця за поточним темпом. Риска — де маємо бути на сьогодні.</span></div>'}
function finAgg(list){const a={plan:0,fact:0,today:0,serv:0,acc:0,bu:0,buServ:0,checks:0,visitors:0,rass:0,days:Array(TODAY).fill(0)};list.forEach(s=>{const f=FIN[s.id];['plan','fact','today','serv','acc','bu','buServ','checks','visitors','rass'].forEach(k=>a[k]+=f[k]);f.days.forEach((v,i)=>a.days[i]+=v)});return a}
const nf=new Intl.NumberFormat('uk-UA',{maximumFractionDigits:0});
const UAH=v=>nf.format(Math.round(v))+' ₴';
const MLN=v=>v>=1e6?(v/1e6).toFixed(2).replace('.',',')+' млн ₴':v>=1e3?Math.round(v/1e3)+' тис ₴':UAH(v);
const PCT=v=>(Math.round(v*10)/10).toString().replace('.',',')+'%';
function finCalc(a){const elapsed=(TODAY-1+.5)/MDAYS,planToDate=a.plan*elapsed,pct=a.fact/a.plan*100,fc=a.fact/elapsed,left=Math.max(0,a.plan-a.fact),perDay=left/(MDAYS-TODAY+.5);
 return{pct,elapsedPct:elapsed*100,planToDate,dev:a.fact-planToDate,forecast:fc,fcPct:fc/a.plan*100,perDay,todayPlan:a.plan/MDAYS,servPct:a.serv/a.fact*100,accPct:a.acc/a.fact*100,buPct:a.bu/a.fact*100,buServPct:a.buServ/a.bu*100,avg:a.fact/a.checks,conv:a.checks/a.visitors*100,rassPct:a.rass/a.checks*100}}
const lvl3=(v,g,a)=>v>=g?'ok':v>=a?'wip':'bad';
const FM=[
 {k:'serv',l:'Частка послуг',ic:'trend',v:c=>c.servPct,f:PCT,t:TGT.serv,tf:PCT,sub:(a)=>'Сума '+MLN(a.serv),pp:1,sel:1},
 {k:'acc',l:'Частка аксесуарів',ic:'bag',v:c=>c.accPct,f:PCT,t:TGT.acc,tf:PCT,sub:(a)=>'Сума '+MLN(a.acc),pp:1,sel:1},
 {k:'bu',l:'Сума Б/В',ic:'shop',v:c=>c.buPct,f:PCT,t:TGT.bu,tf:PCT,big:(a)=>MLN(a.bu),sub:(a,c)=>PCT(c.buPct)+' від товарообороту',pp:1},
 {k:'buServ',l:'Послуги Б/В',ic:'check',v:c=>c.buServPct,f:PCT,t:TGT.buServ,tf:PCT,big:(a)=>MLN(a.buServ),sub:(a,c)=>PCT(c.buServPct)+' від суми Б/В',pp:1},
 {k:'avg',l:'Середній чек',ic:'money',v:c=>c.avg,f:UAH,t:TGT.avg,tf:UAH,sub:(a)=>nf.format(a.checks)+' чеків',sel:1},
 {k:'conv',l:'Конверсія',ic:'users',v:c=>c.conv,f:PCT,t:TGT.conv,tf:PCT,sub:(a)=>nf.format(a.visitors)+' відвідувачів',pp:1},
 {k:'rass',l:'Розстрочка / кредит',ic:'cal',v:c=>c.rassPct,f:PCT,t:TGT.rass,tf:PCT,sub:(a)=>nf.format(a.rass)+' чеків з розстрочкою',pp:1},
 {k:'fc',l:'Прогноз на місяць',ic:'target',v:c=>c.fcPct,f:PCT,t:TGT.fc,tf:PCT,sub:(a,c)=>MLN(c.forecast)+' при поточному темпі',pp:1,sel:1}];
const FMX=[{k:'plan',l:'Виконання плану',ic:'target',v:c=>c.pct/c.elapsedPct*100,f:PCT,t:100,tf:PCT,big:(a)=>MLN(a.fact),pp:1}];
const fmOf=k=>FM.find(m=>m.k===k)||FMX.find(m=>m.k===k);
const fmDelta=(m,v)=>{const d=v-m.t;return (d>=0?'+':'−')+(m.pp?PCT(Math.abs(d)).replace('%',' п.п.'):UAH(Math.abs(d)))};
let WOWL=null;const wwOf=k=>{const m=k==='fc'?WM[2]:WM.find(x=>x.k===k);return m&&WOWL?wDelta(m,WOWL):null};
function finTiles(a,c,drill){
 return '<div class="fk-grid">'+FM.map(m=>{const v=m.v(c),ok=v>=m.t,p=Math.max(4,Math.min(100,v/m.t*100));
  return '<button class="fk '+(ok?'fk-ok':'fk-bad')+'" data-fm="'+m.k+'"'+(drill?'':' disabled')+'><span class="fk-glow"></span><span class="fk-h"><span class="fk-ic">'+ic(m.ic)+'</span><span class="fk-l">'+m.l+'</span>'+(drill?'<span class="fk-go">'+ic('right')+'</span>':'')+'</span><span class="fk-v">'+(m.big?m.big(a):m.f(v))+'</span><span class="fk-bar"><i style="width:'+p+'%"></i></span><span class="fk-f"><span class="fk-d">'+(ok?'▲ ':'▼ ')+fmDelta(m,v)+'</span><span class="fk-t">ціль '+m.tf(m.t)+'</span></span>'+(WOWL&&wwOf(m.k)?'<span class="fk-w">тиж/тиж <b class="'+(wwOf(m.k).d>=0?'up':'dn')+'">'+wwOf(m.k).txt+'</b></span>':'')+'<span class="fk-s">'+m.sub(a,c)+'</span></button>'}).join('')+'</div>';
}
function finDrill(k){const m=fmOf(k),list=(FINSCOPE||[]).map(store),multi=list.length>1;let mode=S.fmMode||'Продавці';if(!multi)mode='Продавці';
 const a=finAgg(list),c=finCalc(a),tot=m.v(c);
 let rows=[];
 if(mode==='Магазини')rows=list.map(st=>{const x=finAgg([st]),cx=finCalc(x);return{name:st.name,sub:st.city+(S.role==='lead'?' · '+st.tu:''),v:m.v(cx),big:m.big?m.big(x):null,sid:st.id}});
 else list.forEach(st=>FIN[st.id].sellers.forEach(p=>{const sf=sellerFin(st.id,p.id),cx=finCalc(sf);rows.push({name:p.name,sub:p.role+' · '+st.name,v:m.v(cx),big:m.big?m.big(sf):null,pid:st.id+'|'+p.id,sf:1})}));
 rows.sort((x,y)=>y.v-x.v);const mx=Math.max(...rows.map(r=>r.v),m.t)*1.05,okN=rows.filter(r=>r.v>=m.t).length;
 const tabs=multi?'<div class="tabs">'+seg(['Продавці','Магазини'],mode,'fmMode')+'</div>':'';
 open(mhead(ic(m.ic)+' '+m.l,(multi?(list.length===STORES.length?'Уся мережа':S.role==='lead'?'Регіон '+S.finReg:TUREG()):esc(list[0].name))+' · рейтинг '+(mode==='Магазини'?'магазинів':'продавців'))+'<div class="mb">'+
  '<div class="fd-top '+(tot>=m.t?'fk-ok':'fk-bad')+'"><div><small>Разом</small><b>'+m.f(tot)+'</b></div><div><small>Ціль</small><b>'+m.tf(m.t)+'</b></div><div><small>Відхилення</small><b>'+fmDelta(m,tot)+'</b></div><div><small>У цілі</small><b>'+okN+' з '+rows.length+'</b></div></div>'+tabs+
  '<div class="fd-list">'+rows.map((r,i)=>{const ok=r.v>=m.t;return '<button class="fd-r '+(ok?'ok':'bad')+'" '+(r.sid?'data-finpick="'+r.sid+'"':'data-sfin="'+r.pid+'"')+'><span class="fd-n'+(i<3?' top':'')+'">'+(i+1)+'</span><span class="fd-t"><b>'+esc(r.name)+'</b><small>'+esc(r.sub)+'</small><span class="fd-bar"><i style="width:'+r.v/mx*100+'%"></i><em style="left:'+m.t/mx*100+'%"></em></span></span><span class="fd-v"><b>'+m.f(r.v)+'</b>'+(r.big?'<small>'+r.big+'</small>':'')+'<small class="d">'+fmDelta(m,r.v)+'</small></span></button>'}).join('')+'</div>'+
  '<div class="legend"><span>Риска на смузі — ціль '+m.tf(m.t)+'. Зелений — у цілі, червоний — нижче.</span></div></div>');
 modal.classList.add('mbig');
}
let FINSCOPE=null,BACKFN=null;
function addBack(fn,label){BACKFN=fn;const mh=modal.querySelector('.mh,.sc-hero');if(!mh)return;mh.insertAdjacentHTML('beforebegin','<button class="mback" data-a="mback">'+ic('left')+(label||'Назад')+'</button>')}
const fromDrill=()=>modal.open&&!!modal.querySelector('.fd-list');
function finHero(a,c,title){const st=lvl3(c.pct/c.elapsedPct*100,100,93);
 return '<section class="fin-hero st-'+st+'"><div class="fh-top"><div><span class="fh-l">'+ic('target')+title+' · грудень</span><div class="fh-big">'+MLN(a.fact)+'</div><span class="fh-s">факт на '+TODAY+' '+MONTH+' з плану <b>'+MLN(a.plan)+'</b></span></div><div class="fh-pct"><b>'+PCT(c.pct)+'</b><span class="pill pill-'+st+'">'+(c.dev>=0?'випереджаємо на ':'відстаємо на ')+MLN(Math.abs(c.dev))+'</span></div></div>'+
 '<div class="fh-bar"><span class="fh-fill" style="width:'+Math.min(100,c.pct)+'%"></span><span class="fh-mark" style="left:'+c.elapsedPct+'%"><i>має бути '+PCT(c.elapsedPct)+'</i></span></div>'+
 '<div class="fh-kv"><div><span>План на сьогодні</span><b>'+MLN(c.planToDate)+'</b></div><div><span>Сьогодні, факт</span><b>'+MLN(a.today)+'</b><small>з '+MLN(c.todayPlan)+' на день</small></div><div><span>Потрібно в день до кінця місяця</span><b>'+MLN(c.perDay)+'</b><small>'+(MDAYS-TODAY+1)+' дн. залишилось</small></div><div><span>Прогноз</span><b>'+MLN(c.forecast)+'</b><small>'+PCT(c.fcPct)+' плану</small></div></div></section>';
}
/* ---- тиждень до тижня ---- */
const FWEEKS=(()=>{const r=[];let st=1;for(let d=1;d<=TODAY;d++){if(d===TODAY||dow(d)===6){r.push({w:49+r.length,from:st,to:d});st=d+1}}return r})();
const hsh=(str)=>{let h=2166136261;for(const ch of str)h=Math.imul(h^ch.charCodeAt(0),16777619);return((h>>>0)%1000)/1000};
const FWC={};
function finWeeksStore(sid){return finWeeksOf(sid,FIN[sid])}
function finWeeksOf(sid,f){if(FWC[sid])return FWC[sid];const j=(w,k)=>(hsh(sid+w+k)-.5)*.24;
 const W=FWEEKS.map(x=>{const fact=f.days.slice(x.from-1,x.to).reduce((a,b)=>a+b,0),eff=x.to-x.from+(x.to===TODAY?.48:1);return{...x,fact,eff,plan:f.plan/MDAYS*eff}});
 const dist=(key,base)=>{const raw=W.map(x=>base(x)*(1+j(x.w,key))),t=raw.reduce((a,b)=>a+b,0)||1;W.forEach((x,i)=>x[key]=f[key]*raw[i]/t)};
 dist('serv',x=>x.fact);dist('acc',x=>x.fact);dist('bu',x=>x.fact);dist('buServ',x=>x.bu);dist('checks',x=>x.fact);dist('visitors',x=>x.checks);dist('rass',x=>x.checks);
 return FWC[sid]=W}
const SFC={};
function sellerFin(sid,pid){const key=sid+'|'+pid;if(SFC[key])return SFC[key];const f=FIN[sid],p=f.sellers.find(x=>x.id===pid);if(!p)return null;const sh=p.fact/f.fact,j=k=>1+(hsh(key+k)-.5)*.3;
 let days=f.days.map((v,i)=>v*sh*(1+(hsh(key+'d'+i)-.5)*.35));const t=days.reduce((a,b)=>a+b,0)||1;days=days.map(v=>v*p.fact/t);
 const bu=f.bu*sh*j('bu'),checks=p.checks;
 return SFC[key]={plan:p.plan,fact:p.fact,today:days[days.length-1],serv:p.serv,acc:p.acc,bu,buServ:bu*(f.buServ/f.bu)*j('bs'),checks,visitors:checks/((f.checks/f.visitors)*j('cv')),rass:checks*(f.rass/f.checks)*j('rs'),days,name:p.name,role:p.role}}
function sellerWeeks(sid,pid){const sf=sellerFin(sid,pid),W=finWeeksOf(sid+'|'+pid,sf).map(x=>({...x})),n=W.length;if(n>1){const cur=W[n-1],pv=W[n-2],k=cur.to-cur.from+1,ds=sf.days.slice(pv.from-1,pv.from-1+k);if(cur.to===TODAY)ds[k-1]*=.48;pv.same=ds.reduce((a,b)=>a+b,0)/pv.fact;pv.span=WDS[dow(cur.from)]+'–'+WDS[dow(cur.to)]}return W}
function wowTable(W){const n=W.length,TG={'Виконання плану':100,'Частка послуг':TGT.serv,'Частка аксесуарів':TGT.acc,'Послуги Б/В':TGT.buServ,'Середній чек':TGT.avg,'Конверсія':TGT.conv,'Розстрочка / кредит':TGT.rass};
 const lv=(m,v,up)=>{const t=TG[m.l];if(t!=null)return v>=t?'g':v>=t*.9?'a':'r';return up==null?'n':up?'g':'r'};
 return '<div class="pv-wrap pv1w"><table class="pv pv1"><thead><tr><th scope="col" class="tt">Показник</th>'+W.map((w,i)=>'<th scope="col" class="wh'+(i===n-1?' cur':'')+'">Тиждень '+w.w+' <small>'+w.from+'–'+w.to+' груд</small></th>').join('')+'<th scope="col" class="wh wdl">Δ т/т</th></tr></thead><tbody>'+
 WM.map((m,k)=>{const dd=wDelta(m,W);return '<tr class="'+(k%2?'odd':'')+'" style="--cc:'+WCOL[k]+'"><th scope="row" class="tt cat"><span class="cdot"></span>'+m.l+'</th>'+W.map((w,i)=>{const v=m.v(w),up=i?wDelta(m,W.slice(0,i+1)).d>=0:null;return '<td class="wv'+(i===n-1?' cur':'')+'"><span class="nv nv-'+lv(m,v,up)+'">'+m.f(v)+'</span>'+(up==null?'':'<i class="'+(up?'up':'dn')+'">'+(up?'▲':'▼')+'</i>')+'</td>'}).join('')+'<td class="wdl"><span class="wd '+(dd.d>=0?'up':'dn')+'">'+dd.txt+'</span></td></tr>'}).join('')+'</tbody></table></div>'}
function openSellerFin(key){const[sid,pid]=key.split('|'),a=sellerFin(sid,pid);if(!a)return;const c=finCalc(a),W=sellerWeeks(sid,pid),st=store(sid);
 const keep=WOWL;WOWL=W;const tiles=finTiles(a,c,false);WOWL=keep;
 const all=[];STORES.forEach(s2=>FIN[s2.id].sellers.forEach(x=>all.push(x)));const inStore=[...FIN[sid].sellers].sort((x,y)=>y.fact-x.fact),rs=inStore.findIndex(x=>x.id===pid)+1,mine=S.role==='lead'?all:(S.role==='tu'?MINE:[st]).flatMap(s2=>FIN[s2.id].sellers),rr=[...mine].sort((x,y)=>y.fact-x.fact).findIndex(x=>x.id===pid)+1;
 open(mhead(esc(a.name),esc(a.role)+' · '+esc(st.name)+', '+esc(st.city))+'<div class="mb sfin"><div class="sf-rk"><span>'+ic('trophy')+'Місце в ТТ: <b>'+rs+' з '+inStore.length+'</b></span>'+(mine.length>inStore.length?'<span>'+(S.role==='lead'?'У мережі':'У регіоні')+': <b>'+rr+' з '+mine.length+'</b></span>':'')+'<span>Чеків: <b>'+nf.format(a.checks)+'</b></span></div>'+finHero(a,c,esc(a.name))+(()=>{const p=FIN[sid].sellers.find(x=>x.id===pid);return p&&p.cat?'<h4 class="sf-h">Категорії · план / факт (1С)</h4>'+catBlock([p.cat],'Дані 1С за 1–'+REAL_DAY+' грудня'+(p.grade?' · '+esc(p.grade):'')+(p.bonus!=null?' · бонус '+UAH(p.bonus):'')+'.'):''})()+tiles+'<h4 class="sf-h">Тиждень до тижня</h4>'+wowTable(W)+'<h4 class="sf-h">Товарооборот по днях</h4>'+finChart(a)+
 '<div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn sec" data-person="'+key+'">'+ic('users')+'Картка співробітника</button></div></div>');modal.classList.add('mbig','msf')}
function finWeeks(list){const W=finWeeks0(list),n=W.length;if(n>1){const cur=W[n-1],pv=W[n-2],k=cur.to-cur.from+1,days=finAgg(list).days.slice(pv.from-1,pv.from-1+k);if(days.length===k){if(cur.to===TODAY)days[k-1]*=.48;const sf=days.reduce((a,b)=>a+b,0);pv.same=sf/pv.fact;pv.span=WDS[dow(cur.from)]+'–'+WDS[dow(cur.to)]}}return W}
function finWeeks0(list){return FWEEKS.map((x,i)=>{const o={...x,fact:0,plan:0,serv:0,acc:0,bu:0,buServ:0,checks:0,visitors:0,rass:0,eff:0};list.forEach(s=>{const w=finWeeksStore(s.id)[i];['fact','plan','serv','acc','bu','buServ','checks','visitors','rass'].forEach(k=>o[k]+=w[k]);o.eff=w.eff});return o})}
const WM=[
 {l:'Товарооборот',v:w=>w.fact,f:MLN,t:'sum',dk:'plan'},
 {l:'У середньому за день',v:w=>w.fact/w.eff,f:MLN,t:'rel',dk:'plan'},
 {l:'Виконання плану',v:w=>w.fact/w.plan*100,f:PCT,t:'pp',dk:'plan'},
 {l:'Частка послуг',v:w=>w.serv/w.fact*100,f:PCT,t:'pp',k:'serv'},
 {l:'Сума послуг',v:w=>w.serv,f:MLN,t:'sum',dk:'serv'},
 {l:'Частка аксесуарів',v:w=>w.acc/w.fact*100,f:PCT,t:'pp',k:'acc'},
 {l:'Сума аксесуарів',v:w=>w.acc,f:MLN,t:'sum',dk:'acc'},
 {l:'Сума Б/В',v:w=>w.bu,f:MLN,t:'sum',k:'bu'},
 {l:'Послуги Б/В',v:w=>w.buServ/w.bu*100,f:PCT,t:'pp',k:'buServ'},
 {l:'Середній чек',v:w=>w.fact/w.checks,f:UAH,t:'rel',k:'avg'},
 {l:'Кількість чеків',v:w=>w.checks,f:v=>nf.format(v),t:'sum',dk:'avg'},
 {l:'Конверсія',v:w=>w.checks/w.visitors*100,f:PCT,t:'pp',k:'conv'},
 {l:'Розстрочка / кредит',v:w=>w.rass/w.checks*100,f:PCT,t:'pp',k:'rass'}];
function wDelta(m,W){const n=W.length;if(n<2)return null;const a=W[n-1],b=W[n-2];let d;if(m.t==='pp')d=m.v(a)-m.v(b);else if(m.t==='sum'||(m.t==='rel'&&!m.k))d=b.same?(m.v(a)/(m.k||m.t==='rel'&&!m.k?1:1))/(m.v(b)*(m.t==='rel'?b.same*b.eff/a.eff:b.same))*100-100:(m.v(a)/a.eff)/(m.v(b)/b.eff)*100-100;else d=m.v(a)/m.v(b)*100-100;return{d,txt:(d>=0?'▲ +':'▼ −')+(m.t==='pp'?PCT(Math.abs(d)).replace('%',' п.п.'):PCT(Math.abs(d)))}}
function finWoW(list){const W=finWeeks(list),n=W.length;
 return '<div class="wow-wrap"><table class="wow pvs"><thead><tr><th scope="col">Показник</th>'+W.map((w,i)=>'<th scope="col"'+(i===n-1?' class="cur"':'')+'><b>Тиждень '+w.w+'</b><small>'+w.from+'–'+w.to+' груд'+(i===n-1?' · поточний':'')+'</small></th>').join('')+'<th scope="col" class="dl">Тиж / тиж</th></tr></thead><tbody>'+
 WM.map((m,mi)=>{const vals=W.map(m.v),dd=wDelta(m,W);return '<tr style="--cc:'+WCOL[mi]+'"><th scope="row"><span class="cdot"></span>'+m.l+'</th>'+vals.map((v,i)=>{const up=i?wDelta(m,W.slice(0,i+1)).d>=0:null;return '<td data-l="Тиж. '+W[i].w+'"'+(i===n-1?' class="cur"':'')+'><b>'+m.f(v)+'</b>'+(up==null?'':'<i class="'+(up?'up':'dn')+'">'+(up?'▲':'▼')+'</i>')+'</td>'}).join('')+'<td class="dl" data-l="Тиж/тиж"><span class="wd '+(dd&&dd.d>=0?'up':'dn')+'">'+(dd?dd.txt:'—')+'</span></td></tr>'}).join('')+
 '</tbody></table></div><div class="legend"><span>Поточний тиждень порівнюється з попереднім. Суми порівнюються з тими самими днями минулого тижня ('+(W[n-2]&&W[n-2].span||'')+'), бо поточний тиждень ще не закінчився; частки — у п.п. ▲ зелений — краще, ▼ червоний — гірше.</span></div>'}
const WCAT_DEF=['Товарооборот','Виконання плану','Частка послуг','Частка аксесуарів','Сума Б/В','Середній чек','Конверсія'];
const WCOL=['#ff9f4d','#4da3ff','#2fd47a','#b57cff','#ffbb3d','#3dd6d0','#ff6b9a','#9aa7ff','#7fd36b','#ff8a65','#64b5f6','#f06292','#aed581'];
function finWoWStores(list,big){const cats=WM.filter(m=>(S.wowCats||WCAT_DEF).includes(m.l)),W0=finWeeks(list),n=W0.length;
 const fsz=S.pvFs||'M',chips=(big?'<div class="pv-tb"><div class="pv-fs" role="group" aria-label="Розмір шрифту"><button data-a="pvFs" data-v="-" aria-label="Менший шрифт">A−</button><span>'+{S:'Дрібний',M:'Середній',L:'Великий'}[fsz]+'</span><button data-a="pvFs" data-v="+" aria-label="Більший шрифт">A+</button></div>':'')+((()=>{const sel=S.wowCats||WCAT_DEF;return '<div class="pvf"><button class="pvf-b'+(S.pvFilt?' on':'')+'" data-a="pvFilt" aria-expanded="'+!!S.pvFilt+'">'+ic('filter')+'Категорії <b>'+sel.length+' / '+WM.length+'</b><span class="cv">▾</span></button>'+
 '<div class="pvf-sel">'+sel.map(l=>'<span class="pvf-tag" style="--cc:'+WCOL[WM.findIndex(m=>m.l===l)]+'">'+l+'</span>').join('')+'</div>'+
 (S.pvFilt?'<div class="pvf-pop"><div class="pvf-top"><b>Що показувати в таблиці</b><span><button class="lnk" data-a="wowAll" data-v="all">Усі</button><button class="lnk" data-a="wowAll" data-v="def">Стандартні</button><button class="lnk" data-a="wowAll" data-v="none">Жодної</button></span></div><div class="pvf-list">'+WM.map((m,i)=>'<label class="pvf-i" style="--cc:'+WCOL[i]+'"><input type="checkbox" data-wc="'+m.l+'"'+(sel.includes(m.l)?' checked':'')+'><i></i>'+m.l+'</label>').join('')+'</div><button class="btn pri pvf-ok" data-a="pvFilt">Готово</button></div>':'')+'</div>'+(big?'</div>':'')})());
 const TG={'Виконання плану':100,'Частка послуг':TGT.serv,'Частка аксесуарів':TGT.acc,'Послуги Б/В':TGT.buServ,'Середній чек':TGT.avg,'Конверсія':TGT.conv,'Розстрочка / кредит':TGT.rass};
 const lvC=(m,v,up)=>{const t=TG[m.l];if(t!=null)return v>=t?'g':v>=t*(m.l==='Виконання плану'?.9:.9)?'a':'r';return up==null?'n':up?'g':'r'};
 const cell=(m,W,i)=>{const v=m.v(W[i]),up=i?wDelta(m,W.slice(0,i+1)).d>=0:null;return '<td class="wv'+(i===n-1?' cur':'')+(i===0?' gs':'')+'"><span class="nv nv-'+lvC(m,v,up)+'">'+m.f(v)+'</span>'+(up==null?'':'<i class="'+(up?'up':'dn')+'">'+(up?'▲':'▼')+'</i>')+'</td>'};
 const dcell=(m,W)=>{const dd=wDelta(m,W);return '<td class="wdl"><span class="wd '+(dd.d>=0?'up':'dn')+'">'+dd.txt+'</span></td>'};
 const row=(label,sub,W,cls,attr,k)=>{const d0=wDelta(WM[0],W).d,stc=d0>=0?'ok':d0>-8?'wip':'bad';return '<tr class="'+cls+' st-'+stc+'"'+(attr||'')+'><th scope="row" class="tt"><span class="tt-in">'+(k==null?'<span class="tt-av tot">'+ic('chart')+'</span>':'<span class="tt-av" style="--h:'+((k*47+20)%360)+'">'+label.replace(/&[^;]+;/g,'').replace(/№/g,'').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()+'</span>')+'<span class="tt-tx"><b>'+label+'</b><small>'+sub+'</small></span></span></th>'+cats.map(m=>W.map((_,i)=>cell(m,W,i)).join('')+dcell(m,W)).join('')+'</tr>'};
 const srtI=(l,c)=>{const p=S.pvSort,on=p&&p.k===l&&(c==='d'?(p.col==null||p.col==='d'):p.col===c);return '<i class="srt">'+(on?(p.dir>0?'▲':'▼'):'⇅')+'</i>'};
 let ord=[...list].sort((a,b)=>finAgg([b]).fact-finAgg([a]).fact);const ps=S.pvSort;if(ps){const m=WM.find(x=>x.l===ps.k);if(m){const val=st=>{const W=finWeeks([st]);return ps.col==null||ps.col==='d'?wDelta(m,W).d:m.v(W[ps.col])};ord.sort((a,b)=>(val(b)-val(a))*(ps.dir>0?-1:1))}}
 const head='<thead><tr><th scope="col" rowspan="2" class="tt">Торгова точка</th>'+cats.map(m=>'<th scope="colgroup" colspan="'+(n+1)+'" class="cg'+(S.pvSort&&S.pvSort.k===m.l?' srt':'')+'" style="--cc:'+WCOL[WM.indexOf(m)]+'"><button class="cgb" data-a="pvSort" data-v="'+m.l+'" title="Сортувати ТТ за Δ т/т">'+m.l+'<span>'+(S.pvSort&&S.pvSort.k===m.l?(S.pvSort.dir>0?'▲':'▼'):'⇅')+'</span></button><button class="cgpk" data-fm="'+(m.k||m.dk)+'" title="Рейтинг ПК: '+m.l+'">'+ic('users')+'ПК</button></th>').join('')+'</tr><tr>'+cats.map(m=>W0.map((w,i)=>'<th scope="col" class="wh'+(i===n-1?' cur':'')+(i===0?' gs':'')+'" style="--cc:'+WCOL[WM.indexOf(m)]+'"><button class="whb'+(S.pvSort&&S.pvSort.k===m.l&&S.pvSort.col===i?' on':'')+'" data-a="pvSort2" data-v="'+m.l+'|'+i+'" title="Сортувати за цим тижнем">Т'+w.w+' <small>'+w.from+'–'+w.to+'</small>'+srtI(m.l,i)+'</button></th>').join('')+'<th scope="col" class="wh wdl" style="--cc:'+WCOL[WM.indexOf(m)]+'"><button class="whb'+(S.pvSort&&S.pvSort.k===m.l&&(S.pvSort.col==null||S.pvSort.col==='d')?' on':'')+'" data-a="pvSort2" data-v="'+m.l+'|d" title="Сортувати за зміною">Δ т/т'+srtI(m.l,'d')+'</button></th>').join('')+'</tr></thead>';
 const body='<tbody>'+(list.length>1?row(list.length===STORES.length?'Уся мережа':S.role==='lead'?'Регіон '+esc(S.finReg||''):TUREG(),list.length+' ТТ · разом',W0,'tot'):'')+ord.map((s,k)=>row(esc(s.name),esc(s.city)+(S.role==='lead'?' · '+esc(s.tu):''),finWeeks([s]),k%2?'odd':'',' data-finpick="'+s.id+'" tabindex="0"',list.indexOf(s))).join('')+'</tbody>';
 const sortTxt=S.pvSort?S.pvSort.k+' · '+(S.pvSort.col==null||S.pvSort.col==='d'?'Δ т/т':'Т'+W0[S.pvSort.col].w)+' '+(S.pvSort.dir>0?'▲':'▼'):'';
 if(list.length===1){const W=W0,tb='<table class="pv pv1'+(big?' big fs-'+fsz:'')+'"><thead><tr><th scope="col" class="tt">Показник</th>'+W.map((w,i)=>'<th scope="col" class="wh'+(i===n-1?' cur':'')+'">Тиждень '+w.w+' <small>'+w.from+'–'+w.to+' груд'+(i===n-1?' · поточний':'')+'</small></th>').join('')+'<th scope="col" class="wh wdl">Δ т/т</th></tr></thead><tbody>'+cats.map((m,k)=>'<tr class="'+(k%2?'odd':'')+'" style="--cc:'+WCOL[WM.indexOf(m)]+'"><th scope="row" class="tt cat"><button class="cat-go" data-fm="'+(m.k||m.dk)+'" title="Рейтинг ПК: '+m.l+'"><span class="cdot"></span>'+m.l+'<span class="cat-pk">'+ic('users')+'ПК</span></button></th>'+W.map((_,i)=>cell(m,W,i)).join('')+dcell(m,W)+'</tr>').join('')+'</tbody></table>';
  const wrap=cats.length?'<div class="pv-wrap'+(big?' big':'')+' pv1w">'+tb+'</div>':'<div class="empty">Оберіть хоча б одну категорію</div>';
  return big?'<div class="pvh">'+S._pvT+chips+'<button class="ibtn pvh-x" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div>'+wrap:chips+wrap}
 if(big)return '<div class="pvh">'+S._pvT+chips+(S.pvSort?'<span class="pvh-s" title="Сортування">⇅ '+sortTxt+'<button data-a="pvSort" data-v="" aria-label="Скинути сортування">✕</button></span>':'')+'<button class="ibtn pvh-x" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div>'+(cats.length?'<div class="pv-wrap big"><table class="pv big fs-'+fsz+'">'+head+body+'</table></div>':'<div class="empty">Оберіть хоча б одну категорію</div>');
 return chips+(S.pvSort?'<div class="pv-sort">Сортування: <b>'+S.pvSort.k+' · '+(S.pvSort.col==null||S.pvSort.col==='d'?'Δ т/т':'Т'+W0[S.pvSort.col].w)+' · '+(S.pvSort.dir>0?'від гіршого до кращого':'від кращого до гіршого')+'</b> <button class="lnk" data-a="pvSort" data-v="">скинути</button></div>':'')+(cats.length?'<div class="pv-wrap'+(big?' big':'')+'"><table class="pv'+(big?' big fs-'+fsz:'')+'">'+head+body+'</table></div>':'<div class="empty">Оберіть хоча б одну категорію</div>')+(big?'':'<div class="legend"><span>Т49, Т50, Т51 — тижні грудня, Т'+W0[n-1].w+' — поточний (виділено). Δ т/т — поточний тиждень проти тих самих днів минулого ('+(W0[n-2]&&W0[n-2].span||'')+'). ▲ зелений — краще, ▼ червоний — гірше. Натисніть на назву категорії, щоб відсортувати ТТ за зміною; на ТТ — щоб відкрити її.'+(big?'':' Кнопка «Розгорнути» відкриває таблицю на весь екран.')+'</span></div>');
}
function pvOpen(){const list=(FINSCOPE||[]).map(store);S._pvT='<div class="pvh-t"><b>'+ic('expand')+'Тиждень до тижня</b><small>'+(list.length===1?esc(list[0].name)+' · '+esc(list[0].city)+'</small></div>':'')+(list.length===1?'':'')+(list.length===1?'':(list.length===STORES.length?'Уся мережа':S.role==='lead'?'Регіон '+esc(S.finReg||''):TUREG())+' · '+list.length+' ТТ</small></div>');open('<div class="mb pvm">'+finWoWStores(list,true)+'</div>');modal.classList.add('mfull')}
const CHM=[{k:'to',l:'Товарооборот'},{k:'serv',l:'Частка послуг'},{k:'acc',l:'Частка аксесуарів'},{k:'bu',l:'Б/В у ТО'},{k:'buServ',l:'Послуги Б/В'},{k:'avg',l:'Середній чек'},{k:'conv',l:'Конверсія'},{k:'rass',l:'Розстрочка'}];
const CHA={};let CHN=0;
function dayParts(a){const key=String(Math.round(a.fact)),C=['serv','acc','bu','buServ','checks','visitors','rass'],W={};C.forEach(c=>{const w=a.days.map((v,i)=>v*(1+(hsh(key+c+i)-.5)*.5)),t=w.reduce((x,y)=>x+y,0)||1;W[c]=w.map(v=>v*a[c]/t)});return a.days.map((v,i)=>{const o={fact:v,plan:a.plan/MDAYS};C.forEach(c=>o[c]=W[c][i]);return o})}
function finChartM(a,k,id){const m=FM.find(x=>x.k===k),P=dayParts(a),cv=o=>finCalc({...o,plan:a.plan}),val=P.map(o=>m.v(cv(o))),mx=Math.max(...val,m.t)*1.18;
 const bands=FWEEKS.map(w=>{const ds=P.slice(w.from-1,w.to),ag=ds.reduce((x,o)=>{Object.keys(o).forEach(q=>x[q]=(x[q]||0)+o[q]);return x},{}),wv=m.v(cv(ag)),st=w.to===TODAY?'wip':wv>=m.t?'ok':'bad';
  return '<div class="fwk" style="flex:'+ds.length+'"><div class="fwk-h st-'+st+'"><b>Тиждень '+w.w+'</b><span>'+m.f(wv)+' · ціль '+m.tf(m.t)+'</span></div><div class="fwk-b">'+ds.map((o,i)=>{const d=w.from+i,v=val[d-1],st2=d===TODAY?'wip':v>=m.t?'ok':'bad';
   return '<div class="fcb2" title="'+d+' '+MONTH+', '+WDS[dow(d)]+': '+m.f(v)+'"><span class="fcl">'+m.f(v).replace(' ₴','')+'</span><span class="fcv2 st-'+st2+'" style="height:'+(v/mx*100).toFixed(1)+'%"></span></div>'}).join('')+'<span class="fpl" style="bottom:'+(m.t/mx*100).toFixed(2)+'%"></span></div><div class="fwk-x">'+ds.map((o,i)=>{const d=w.from+i,v=val[d-1],dd=v-m.t;return '<div><b class="'+(dow(d)>=5?'we':'')+'">'+d+'</b><small>'+WDS[dow(d)]+'</small><i class="'+(v>=m.t?'g':d===TODAY?'a':'r')+'">'+(dd>=0?'+':'−')+(m.pp?(Math.round(Math.abs(dd)*10)/10+'').replace('.',','):Math.round(Math.abs(dd)/100)/10+'к')+'</i></div>'}).join('')+'</div></div>'}).join('');
 return '<div class="fch2-top"><span class="fpl-k"><i></i>ціль '+m.tf(m.t)+'</span><span class="m">'+m.l+' по днях</span></div><div class="fch2-scroll"><div class="fch2" style="--n:'+a.days.length+'">'+bands+'</div></div><div class="legend"><span>Під датою — відхилення від цілі'+(m.pp?' (п.п.)':' (тис ₴)')+'. Зелений — у цілі, червоний — нижче, жовтий — сьогодні (ще триває).</span></div>'}
function finChart(a){const id='ch'+(++CHN);CHA[id]=a;const k=S.chM||'to';return '<div class="fch-wrap" id="'+id+'"><div class="fch-sw">'+CHM.map(x=>'<button class="'+(x.k===k?'on':'')+'" data-a="chM" data-v="'+x.k+'" data-ch="'+id+'">'+x.l+'</button>').join('')+'</div>'+(k==='to'?finChartTO(a):finChartM(a,k,id))+'</div>'}
function finChartTO(a){const dp=a.plan/MDAYS,mx=Math.max(...a.days,dp)*1.18,mln=mx>=1.2e6,U=v=>mln?(v/1e6).toFixed(2).replace('.',','):Math.round(v/1e3);
 const bands=FWEEKS.map(w=>{const ds=a.days.slice(w.from-1,w.to),sum=ds.reduce((x,y)=>x+y,0),eff=w.to-w.from+(w.to===TODAY?.48:1),pp=sum/(dp*eff)*100,st=w.to===TODAY?'wip':pp>=100?'ok':'bad';
  return '<div class="fwk" style="flex:'+ds.length+'"><div class="fwk-h st-'+st+'"><b>Тиждень '+w.w+'</b><span>'+MLN(sum)+' · '+PCT(pp)+' плану</span></div><div class="fwk-b">'+ds.map((v,i)=>{const d=w.from+i,p=d===TODAY?v/(dp*.48)*100:v/dp*100,st2=d===TODAY?'wip':v>=dp?'ok':'bad';
   return '<div class="fcb2" title="'+d+' '+MONTH+', '+WDS[dow(d)]+': '+UAH(v)+' · '+Math.round(p)+'% денного плану"><span class="fcl">'+U(v)+'</span><span class="fcv2 st-'+st2+'" style="height:'+(v/mx*100).toFixed(1)+'%"></span></div>'}).join('')+'<span class="fpl" style="bottom:'+(dp/mx*100).toFixed(2)+'%"></span></div><div class="fwk-x">'+ds.map((v,i)=>{const d=w.from+i,p=d===TODAY?v/(dp*.48)*100:v/dp*100;return '<div><b class="'+(dow(d)>=5?'we':'')+'">'+d+'</b><small>'+WDS[dow(d)]+'</small><i class="'+(p>=100?'g':d===TODAY?'a':'r')+'">'+Math.round(p)+'%</i></div>'}).join('')+'</div></div>'}).join('');
 return '<div class="fch2-top"><span class="fpl-k"><i></i>план на день '+MLN(dp)+'</span><span class="m">Цифри над стовпчиками — '+(mln?'млн ₴':'тис ₴')+'</span></div><div class="fch2-scroll"><div class="fch2" style="--n:'+a.days.length+'">'+bands+'</div></div><div class="legend"><span>Під датою — % денного плану. Зелений — вище плану, червоний — нижче, жовтий — сьогодні (ще триває). Наведіть на стовпчик, щоб побачити точну суму.</span></div>';
}
const RKG={'Валові':[{l:'Товарооборот',s:'ТО',v:x=>x.fact,f:MLN},{l:'Виконання плану',s:'План',v:x=>x.fact/x.plan*100,f:PCT,pace:1},{l:'Сума послуг',s:'Послуги',v:x=>x.serv,f:MLN},{l:'Сума аксесуарів',s:'Аксес.',v:x=>x.acc,f:MLN},{l:'Сума Б/В',s:'Б/В',v:x=>x.bu||0,f:MLN}],
 'Фокусні':[{l:'Частка послуг',s:'Послуги',v:x=>x.serv/x.fact*100,f:PCT,t:TGT.serv},{l:'Частка аксесуарів',s:'Аксес.',v:x=>x.acc/x.fact*100,f:PCT,t:TGT.acc},{l:'Середній чек',s:'Сер. чек',v:x=>x.fact/x.checks,f:UAH,t:TGT.avg},{l:'Конверсія',s:'Конв.',v:x=>x.checks/x.visitors*100,f:PCT,t:TGT.conv},{l:'Розстрочка',s:'Розстр.',v:x=>x.rass/x.checks*100,f:PCT,t:TGT.rass}],
 'Б/В':[{l:'Сума Б/В',s:'Сума Б/В',v:x=>x.bu||0,f:MLN},{l:'Послуги Б/В',s:'Послуги Б/В',v:x=>x.buServ/x.bu*100,f:PCT,t:TGT.buServ},{l:'Частка Б/В у ТО',s:'Частка Б/В',v:x=>x.bu/x.fact*100,f:PCT,t:TGT.bu},{l:'Товарооборот',s:'ТО',v:x=>x.fact,f:MLN}]};
function rkSel(){const g=RKG[S.rkG]?S.rkG:'Валові',L=RKG[g],m=L.find(x=>x.l===S.rkM)||L[0];return{g,L,m}}
const rkFull=x=>x.sf&&x.pid&&x.bu==null?{...sellerFin(...x.pid.split('|')),...x}:x;
const rkSort=rows=>{const{m}=rkSel();return rows.map(rkFull).sort((a,b)=>(m.v(b)||0)-(m.v(a)||0))};
const rkSt=(x,m)=>m.t!=null?lvl3(m.v(x)/m.t*100,100,90):lvl3(x.fact/x.plan*100/finCalc(x).elapsedPct*100,100,93);
function rkTabs(){const{g,L,m}=rkSel();return '<div class="rk-tabs"><div class="tabs">'+seg(Object.keys(RKG),g,'rkG')+'</div><div class="rk-ms">'+L.map(x=>'<button class="rk-m'+(x===m?' on':'')+'" data-a="rkM" data-v="'+esc(x.l)+'">'+x.l+(x.t!=null?' <small>ціль '+x.f(x.t)+'</small>':'')+'</button>').join('')+'</div></div>'}
function finRank(rows,lim){const{g,L,m}=rkSel(),r=rkSort(rows).slice(0,lim||1e9);
 return rkTabs()+'<div class="rk">'+r.map((x,i)=>{const st=rkSt(x,m);return '<button class="rkr st-'+st+'" '+(x.sid?'data-finpick="'+x.sid+'"':x.sf?'data-sfin="'+x.pid+'"':x.pid?'data-person="'+x.pid+'"':'')+'>'+(i<3?'<span class="medal m'+(i+1)+'" title="'+(i+1)+' місце"><i></i><b>'+(i+1)+'</b></span>':'<span class="rkp">'+(i+1)+'</span>')+'<span class="t"><b>'+esc(x.name)+'</b><small>'+esc(x.sub||'')+'</small></span><span class="rkm">'+L.map(c=>{const v=c.v(x),cs=c.t!=null?(v>=c.t?'g':v>=c.t*.9?'a':'r'):c.pace?(rkSt(x,c)==='ok'?'g':rkSt(x,c)==='wip'?'a':'r'):'';return '<span class="'+(c===m?'rk-on':'')+'"><small>'+c.s+'</small><b class="'+cs+'">'+(isFinite(v)?c.f(v):'—')+'</b></span>'}).join('')+'</span></button>'}).join('')+'</div>';
}
function vRating(){
 let list,scopeSel='';
 if(S.role==='store')list=[store(S.me)];
 else if(S.role==='tu')list=S.sel==='all'?MINE:[store(S.sel)];
 else{const regs=[...new Set(STORES.map(s=>s.region))],F=S.finReg||'Уся мережа';list=F==='Уся мережа'?STORES:STORES.filter(s=>s.region===F);scopeSel='<div class="ptools" style="margin-bottom:12px">'+seg(['Уся мережа',...regs],F,'finReg')+'</div>'}
 const one=list.length===1,opts=one?['Рейтинг ПК']:S.role==='lead'?['Рейтинг ТТ','Рейтинг ПК','Директори']:['Рейтинг ТТ','Рейтинг ПК'];
 let K=S.rtK&&opts.includes(S.rtK)?S.rtK:opts[0];
 const scope=S.role==='lead'?(list.length===STORES.length?'уся мережа':'регіон '+S.finReg):one?esc(list[0].name):TUREG().toLowerCase();
 let rows;
 if(K==='Рейтинг ТТ')rows=list.map(s=>({...finAgg([s]),name:s.name,sid:s.id,sub:s.city+(S.role==='lead'?' · '+s.tu:'')}));
 else if(K==='Директори')rows=list.map(st=>{const d=STAFF[st.id].find(p=>p.role==='Директор');return d?{...finAgg([st]),name:d.name,pid:st.id+'|'+d.id,sub:'Директор · '+st.name}:null}).filter(Boolean);
 else{rows=[];list.forEach(st=>FIN[st.id].sellers.forEach(x=>rows.push({...x,sf:1,pid:st.id+'|'+x.id,sub:x.role+(one?'':' · '+st.name)})))}
 const sorted=rkSort(rows),RM=rkSel().m;
 const tot=rows.length,lim=K==='Рейтинг ПК'&&!S.finAll?30:1e9;
 const pod=sorted.slice(0,3).map((x,i)=>'<button class="pod pod'+(i+1)+'" '+(x.sid?'data-finpick="'+x.sid+'"':x.sf?'data-sfin="'+x.pid+'"':'data-person="'+x.pid+'"')+'><span class="medal m'+(i+1)+'"><i></i><b>'+(i+1)+'</b></span><b>'+esc(x.name)+'</b><small>'+esc(x.sub||'')+'</small><span class="pod-v">'+RM.f(RM.v(x))+'</span><span class="pod-p">'+(RM.l==='Товарооборот'?PCT(x.fact/x.plan*100)+' плану':RM.l+' · ТО '+MLN(x.fact))+'</span></button>').join('');
 const tabs='<!--ACT-->'+seg(opts,K,'rtK')+'<!--/ACT-->';
 return tabs+scopeSel+(tot>=3?'<div class="pods">'+pod+'</div>':'')+panel((K==='Рейтинг ТТ'?'Рейтинг торгових точок':K==='Рейтинг ПК'?'Рейтинг продавців-консультантів':'Рейтинг директорів')+' · '+scope+' · '+tot,finRank(rows,lim)+(tot>lim?'<button class="btn sec" style="margin:12px 0 0;width:100%" data-a="finAll">Показати всіх ('+tot+')</button>':''));
}
function vFin(){
 let list,title,scopeSel='',rankRows,rankTitle;
 if(S.role==='store'){list=[store(S.me)];title=store(S.me).name}
 else if(S.role==='tu'){list=S.sel==='all'?MINE:[store(S.sel)];title=S.sel==='all'?TUREG():store(S.sel).name;}
 else{const regs=[...new Set(STORES.map(s=>s.region))],F=S.finReg||'Уся мережа';list=F==='Уся мережа'?STORES:STORES.filter(s=>s.region===F);title=F==='Уся мережа'?'Мережа · '+STORES.length+' магазинів':'Регіон '+F;scopeSel='<div class="ptools" style="margin-bottom:16px">'+seg(['Уся мережа',...regs],F,'finReg')+'</div>'}
 const a=finAgg(list),c=finCalc(a);FINSCOPE=list.map(x=>x.id);WOWL=finWeeks(list);
 if(list.length===1){const sid=list[0].id;rankRows=FIN[sid].sellers.map(x=>({...x,pid:sid+'|'+x.id,sub:x.role+' · план '+MLN(x.plan)}));rankTitle='Рейтинг продавців · '+esc(list[0].name)}
 else{rankRows=list.map(s=>({...finAgg([s]),name:s.name,sid:s.id,sub:s.city+(S.role==='lead'?' · '+s.tu:'')}));rankTitle='Рейтинг магазинів'}
 let rankBody=finRank(rankRows);
 if(S.role==='lead'){const K=S.finRk||'Магазини',scope=list.length===STORES.length?'по всій мережі':'· регіон '+(S.finReg);
  if(K==='Директори'){const rows=list.map(st=>{const d=STAFF[st.id].find(p=>p.role==='Директор');return d?{...finAgg([st]),name:d.name,pid:st.id+'|'+d.id,sub:'Директор · '+st.name+', '+st.city}:null}).filter(Boolean);rankTitle='Рейтинг директорів '+scope;rankBody=finRank(rows)}
  else if(K==='Продавці'){let rows=[];list.forEach(st=>FIN[st.id].sellers.forEach(x=>rows.push({...x,pid:st.id+'|'+x.id,sub:x.role+' · '+st.name+', '+st.city})));const tot=rows.length,lim=S.finAll?tot:30;rankTitle='Рейтинг усіх продавців '+scope+' · '+tot+' осіб';rankBody=finRank(rows,lim)+(tot>lim?'<button class="btn sec" style="margin-top:12px;width:100%" data-a="finAll">Показати всіх ('+tot+')</button>':'')}
  else rankTitle='Рейтинг магазинів '+scope;
  rankBody='<div class="tabs" style="margin-bottom:10px">'+seg(['Магазини','Директори','Продавці'],K,'finRk')+'</div>'+rankBody}
 const realL=list.every(x=>FIN[x.id].real);return scopeSel+finHero(a,c,esc(title))+(realL?panel('Категорії · план / факт',catBlock(list.map(x=>FIN[x.id].cat)))+'<div style="height:16px"></div>':'')+finTiles(a,c,true)+'<div style="height:16px"></div>'+panel(list.length>1?'Тиждень до тижня по торгових точках':'Тиждень до тижня · '+esc(title),finWoWStores(list),'<button class="btn sec pvx" data-a="pvOpen">'+ic('expand')+'Розгорнути</button>')+'<div style="height:16px"></div>'+panel('Показники по днях і тижнях',finChart(a))+'<div class="foot" style="text-align:left">Демо-цифри. Цілі: послуги '+PCT(TGT.serv)+', аксесуари '+TGT.acc+'%, послуги Б/В '+TGT.buServ+'% — змінюються в налаштуваннях. Нові показники додаються блоками.</div>';
}

/* ================= ОТРИСОВКА ================= */
const app=document.getElementById('app'),modal=document.getElementById('modal');
const views={pen:vPen,rating:vRating,fin:vFin,overview:vOverview,tasks:vTasks,nps:vNps,staff:vStaff,marketing:vMarketing,bookings:vBookings,checkin:vCheckin,visits:vVisits,training:vTraining,coverage:vCoverage,lead:vLead,photos:vPhotos};
function render(){
 document.body.classList.toggle('login',!S.logged);
 if(!S.logged){const step=S.authStep==='lead';app.innerHTML='<div class="bgimg"></div><div class="auth"><form class="auth-card" id="authForm" autocomplete="off"><div class="auth-logo">Ц</div><span class="kick">ЦИТРУС · робочий дашборд</span>'+
 (step?'<h1>Оберіть профіль</h1><p>ID 333 — обліковий запис керівника</p><div class="auth-who"><button type="button" class="btn pri" data-a="login" data-v="lead" data-who="Андрій">'+ic('trend')+'Андрій</button><button type="button" class="btn pri" data-a="login" data-v="lead" data-who="Микита">'+ic('trend')+'Микита</button></div><button type="button" class="lnk auth-back" data-a="authBack">← Ввести інший ID</button>':
 '<h1>Вхід у дашборд</h1><p>Введіть свій особистий ID</p><div class="auth-f"><input id="auth-id" class="auth-in'+(S.authErr?' err':'')+'" inputmode="numeric" pattern="[0-9]*" maxlength="12" placeholder="••••" aria-label="Особистий ID" autofocus><button class="btn pri auth-go" type="submit" aria-label="Увійти">'+ic('right')+'</button></div><div class="auth-err" role="alert">'+(S.authErr?'Невірний ID. Перевірте і спробуйте ще раз':'')+'</div>')+
 '<small>Немає ID? Зверніться до свого ТУ або керівника</small></form></div>';setTimeout(()=>{const x=document.getElementById('auth-id');if(x)x.focus()},30);return}
 const nav=NAV[S.role],me=S.role==='store'?{short:'ТТ',name:store(S.me).name,role:'Магазин · '+store(S.me).city}:S.role==='tu'?{short:TUNAME().split(' ').slice(0,2).map(w=>w[0]).join(''),name:TUNAME().split(' ').slice(0,2).join(' '),role:'ТУ · '+MINE.length+' магазинів'}:{short:S.who[0],name:S.who,role:'Керівник · 47 магазинів'};
 const pending=S.role==='store'?tasksFor(TODAY).filter(t=>!isDone(S.me,t.key)).length:0;
 const tb='<button class="ibtn" data-a="theme" aria-label="'+(light?'Темна тема':'Світла тема')+'" title="'+(light?'Темна тема':'Світла тема')+'">'+ic(light?'moon':'sun')+'</button>';
 const perStore=['tasks','nps','staff','training','fin','rating','pen'].includes(S.view);
 const sub=(S.role==='tu'&&perStore?(S.sel==='all'?'Усі мої магазини':store(S.sel).name)+' · ':S.role==='store'?store(S.me).name+' · ':'')+WDF[dow(TODAY)]+', '+TODAY+' '+MONTH+' 2026';
 const tabs=nav.length>5?[...nav.slice(0,4),['more','Ще','more']]:nav;
 let VB=views[S.view](),ACT='';{const m=VB.match(/^<!--ACT-->([\s\S]*?)<!--\/ACT-->/);if(m){ACT=m[1];VB=VB.slice(m[0].length)}}
 app.innerHTML='<div class="bgimg"></div><div class="layout"><aside class="side"><div class="brand"><div class="mark">Ц</div><div><b>ЦИТРУС</b><small>'+(S.role==='store'?'Кабінет магазину':S.role==='tu'?'Кабінет ТУ':'Кабінет керівника')+'</small></div></div>'+nav.map(([id,n,i])=>'<button class="nav '+(S.view===id?'on':'')+'" data-go="'+id+'">'+ic(i)+n+(id==='tasks'&&pending?'<span class="cnt">'+pending+'</span>':'')+'</button>').join('')+'<div class="prof"><div class="ava">'+esc(me.short)+'</div><div><b>'+esc(me.name)+'</b><small>'+esc(me.role)+'</small></div><button class="ibtn" data-a="logout" aria-label="Вийти">'+ic('out')+'</button></div></aside>'+
 '<main class="main"><div class="mtop"><div class="mark">Ц</div><div><b>ЦИТРУС</b><small>'+esc(me.name)+'</small></div><span class="sp"></span>'+(window.__PROD?'':'<span class="demo">Демо</span>')+''+tb+'</div>'+
 '<div class="top"><span class="crumb">'+esc(me.name)+' / <b>'+(nav.find(n=>n[0]===S.view)||[0,''])[1]+'</b></span><span class="sp"></span>'+(window.__PROD?'':'<span class="demo">Демо-дані</span>')+''+tb+'</div>'+
 '<div class="head"><div class="hl">'+(S.view!==nav[0][0]||NAVH.length||(S.role==='tu'&&S.sel!=='all')?'<button class="pgback" data-a="navBack" aria-label="Назад">'+ic('left')+'<span>Назад</span></button>':'')+'<div><h1>'+TITLE[S.view]+'</h1><div class="sub">'+esc(sub)+'</div></div></div>'+'<div class="ctrls">'+ACT+(S.role==='tu'&&perStore?storeSelect(true):'')+'<span class="hd-tb">'+(window.__PROD?'':'<span class="demo">Демо</span>')+''+tb+'</span></div></div>'+
 '<div class="anim">'+VB+'</div><div class="foot">Цитрус · дашборд · демо-версія</div></main></div>'+
 '<nav class="tabbar" aria-label="Розділи">'+tabs.map(([id,n,i])=>'<button class="'+(S.view===id||(id==='more'&&!tabs.some(t=>t[0]===S.view))?'on':'')+'" '+(id==='more'?'data-a="more"':'data-go="'+id+'"')+'>'+ic(i)+n+'</button>').join('')+'</nav>';
}
const NAVH=[];
function navPush(){const t=NAVH[NAVH.length-1];if(!t||t.v!==S.view||t.sel!==S.sel)NAVH.push({v:S.view,sel:S.sel});if(NAVH.length>30)NAVH.shift()}
function navBack(){const t=NAVH.pop();if(t){S.view=t.v;S.sel=t.sel}else{S.view=NAV[S.role][0][0];if(S.role==='tu')S.sel='all'}if(modal.open)modal.close();render();scrollTo(0,0)}
function go(v){if(v!==S.view)navPush();S.view=v;try{history.replaceState(null,'','#'+v)}catch(e){}if(modal.open)modal.close();render();scrollTo(0,0)}
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('show'),2200)}
function open(html){modal.className='';modal.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
const mhead=(t,s)=>'<div class="mh"><div><h2>'+t+'</h2>'+(s?'<div class="sub">'+s+'</div>':'')+'</div><button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div>';
const now=()=>new Date().toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit'});
const PENDING={};
/* фото стискаються перед збереженням: до 1600 px, JPEG 80% — у 5–10 разів менше місця */
function shrink(file){if(!file.type.startsWith('image/'))return Promise.resolve({type:file.type,url:URL.createObjectURL(file),size:file.size});
 return createImageBitmap(file).then(bm=>{const k=Math.min(1,1600/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return new Promise(r=>c.toBlob(b=>r({type:'image/jpeg',url:URL.createObjectURL(b),size:b.size}),'image/jpeg',.8))}).catch(()=>({type:file.type,url:URL.createObjectURL(file),size:file.size}))}

/* ================= СОБЫТИЯ ================= */
const AUTH={};
function demoLogin(r,who,ac){ac=ac||{};setTU(ac.tu||(r==='tu'&&typeof who==='string'&&who&&STORES.some(x=>x.tu===who)?who:'Олег Соловйов'));S.me=ac.me||'kos';S.authStep=null;S.authErr=false;S.logged=true;S.role=r;S.sel='all';S.who=who||'';go(r==='store'?'tasks':r==='tu'?'overview':'lead');NAVH.length=0;render()}
document.addEventListener('submit',e=>{if(e.target.id!=='authForm')return;e.preventDefault();const v=(document.getElementById('auth-id')||{}).value?.trim()||'',a=AUTH[v];if(!a){S.authErr=true;render();const c=document.querySelector('.auth-card');if(c){c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}return}if(a.r==='lead'){S.authStep='lead';S.authErr=false;render();return}demoLogin(a.r,'',a)});
document.addEventListener('click',e=>{
 const tbx=e.target.closest('[data-tbx]');if(tbx){e.stopPropagation();tbcDetail(tbx.dataset.tbx);return}
 const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}
 const ph=e.target.closest('[data-ph]');if(ph){openPhoto(ph.dataset.ph);return}
 const sct=e.target.closest('[data-sctask]');if(sct){const[a1,k1,d1]=sct.dataset.sctask.split('|');if(S.role!=='store')S.sel=a1;openTask(k1,+d1);return}
 const tg=e.target.closest('[data-toggle]');if(tg){const sid=cur(),k=tg.dataset.toggle;setDone(sid,k,!isDone(sid,k));render();toast(isDone(sid,k)?'Виконано':'Знову в роботі');return}
 const tk=e.target.closest('[data-task]');if(tk){openTask(tk.dataset.task,+tk.dataset.day);return}
 const act=e.target.closest('[data-a]'),inside=el=>el&&!(act&&el.contains(act)&&act!==el);
 const sc=e.target.closest('[data-scard]');if(inside(sc)){openStoreCard(sc.dataset.scard);return}
 const pr=e.target.closest('[data-person]');if(inside(pr)){const[a1,b1]=pr.dataset.person.split('|'),dr=fromDrill(),k=S.fmK;openPerson(a1,b1);if(dr)addBack(()=>finDrill(k),'Назад до рейтингу');return}
 const vi=e.target.closest('[data-visit]');if(vi){openVisit(+vi.dataset.visit);return}
 const tn=e.target.closest('[data-trn]');if(tn){openTrn(+tn.dataset.trn);return}
 const sfn=e.target.closest('[data-sfin]');if(sfn){const dr=fromDrill(),k=S.fmK;openSellerFin(sfn.dataset.sfin);if(dr)addBack(()=>finDrill(k),'Назад до рейтингу');return}
 const fm=e.target.closest('[data-fm]');if(fm){const fromPv=modal.open&&!!modal.querySelector('.pv-wrap.big');S.fmMode=null;S.fmK=fm.dataset.fm;finDrill(fm.dataset.fm);if(fromPv)addBack(()=>pvOpen(),'Назад до таблиці');return}
 const ctb=e.target.closest('[data-ct]');if(ctb){ctOpen(ctb.dataset.ct,ctb.dataset.ctr);return}
 const ctm=e.target.closest('[data-ctm]');if(ctm){ctOpenMine(ctm.dataset.ctm);return}
 const fp=e.target.closest('[data-finpick]');if(fp){const dr=fromDrill(),k=S.fmK,fromPv=modal.open&&!!modal.querySelector('.pv-wrap.big');if(S.role==='tu'){navPush();S.sel=fp.dataset.finpick;if(modal.open)modal.close();render();scrollTo(0,0)}else{openStoreCard(fp.dataset.finpick);if(dr)addBack(()=>finDrill(k),'Назад до рейтингу');else if(fromPv)addBack(pvOpen,'Назад до таблиці')}return}
 const rg=e.target.closest('[data-reg]');if(rg){S.leadReg=rg.dataset.reg;render();scrollTo(0,0);return}
 const pk=e.target.closest('[data-pick]');if(pk&&S.role==='tu'){navPush();if(modal.open)modal.close();S.sel=pk.dataset.pick;if(pk.dataset.go2)S.view=pk.dataset.go2;render();scrollTo(0,0);return}
 const np=e.target.closest('[data-nps]');if(np){openNps(np.dataset.nps);return}
 const mt=e.target.closest('[data-mt]');if(mt){S.mStatus='Усі';openMT(+mt.dataset.mt);return}
 const mr=e.target.closest('[data-mrev]');if(mr){const[a,b]=mr.dataset.mrev.split('|');openReview(+a,b);return}
 const bk=e.target.closest('[data-bk]');if(bk){const[a,b]=bk.dataset.bk.split('|');openBk(a,b);return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
 if(a==='login'){S.authStep=null;S.authErr=false;S.logged=true;S.role=v;S.sel='all';S.who=b.dataset.who||'';go(v==='store'?'tasks':v==='tu'?'overview':'lead');NAVH.length=0;render()}
 else if(a==='authBack'){S.authStep=null;S.authErr=false;render()}
 else if(a==='logout'){if(window.__LOGOUT){window.__LOGOUT();return}S.logged=false;S.authStep=null;S.authErr=false;NAVH.length=0;if(modal.open)modal.close();try{history.replaceState(null,'','#')}catch(e){}render()}
 else if(a==='theme'){light=!light;document.documentElement.classList.toggle('light',light);try{localStorage.setItem('citrus-theme',light?'light':'dark')}catch(e){}render()}
 else if(a==='close'){modal.close()}
 else if(a==='more'){open(mhead('Розділи')+'<div class="sheet">'+NAV[S.role].map(([id,n,i])=>'<button class="nav '+(S.view===id?'on':'')+'" data-go="'+id+'">'+ic(i)+n+'</button>').join('')+'<button class="nav" data-a="logout">'+ic('out')+'Вийти</button></div>')}
 else if(a==='day'){S.day=+v;render()}
 else if(a==='tdone'){const sid=cur(),day=+b.dataset.day,c=document.getElementById('t-comm')?.value||'';const extra={comment:c};const f=document.getElementById('bu-fact');if(f)extra.extra={fact:f.value,docs:document.getElementById('bu-docs').value};const tt=tasksFor(day).find(x=>x.key===v);if(!isDone(sid,v)&&tt?.type==='photo'&&!phOf(sid,v).length&&!(PENDING.tfiles||[]).length){toast('Додайте хоча б одне фото');return}savePending(sid,v,tt?.t);setDone(sid,v,!isDone(sid,v),extra);modal.close();render();toast(isDone(sid,v)?'Завдання виконано':'Завдання знову в роботі')}
 else if(a==='tsave'){const sid=cur(),o=DONE[sid][v]||(DONE[sid][v]={});o.comment=document.getElementById('t-comm').value;const n=(PENDING.tfiles||[]).length;savePending(sid,v,(tasksFor(S.day).find(x=>x.key===v)||{}).t);modal.close();render();toast(n?'Збережено, фото: '+n:'Збережено')}
 else if(a==='phDel'){const[sid,pid]=v.split('|');PHOTOS[sid]=PHOTOS[sid].filter(p=>p.id!==pid);modal.close();render();toast('Фото видалено')}
 else if(a==='report'){openReport()}
 else if(a==='talks'){openTalks(v)}
 else if(a==='tkchk'){const row=b.closest('.tkp'),on=!row.classList.contains('on');row.classList.toggle('on',on);b.classList.toggle('on',on);b.setAttribute('aria-checked',on);b.innerHTML=on?ic('check'):'';if(on)row.querySelector('textarea')?.focus()}
 else if(a==='tksave'){const sid=cur(),day=+b.dataset.day;let n=0;modal.querySelectorAll('.tkp').forEach(row=>{const pid=row.dataset.pid,L=TLOG[sid][pid]||(TLOG[sid][pid]=[]),w=wkTalk(sid,pid),g=row.querySelector('#g-'+pid).value.trim(),c=row.querySelector('#c-'+pid).value.trim();if(row.classList.contains('on')){if(w){w.goal=g;w.comment=c}else{L.unshift({day:TODAY,at:now(),by:meName(),goal:g,comment:c});n++}TALKS[sid][pid]={done:true,goal:g,comment:c}}else if(w){L.splice(L.indexOf(w),1);delete TALKS[sid][pid]}});const all=talkStaff(sid).every(p=>wkTalk(sid,p.id));if(all!==isDone(sid,v))setDone(sid,v,all);render();openTask(v,day);toast(all?'Збережено. Усі бесіди проведено — задачу закрито':n?'Збережено нових бесід: '+n:'Збережено')}
 else if(a==='talkdone'){const sid=cur(),t=TALKS[sid][v]||(TALKS[sid][v]={});t.goal=document.getElementById('g-'+v).value;t.comment=document.getElementById('c-'+v).value;t.done=!t.done;openTalks(modal.querySelector('[data-a=talksave]').dataset.v)}
 else if(a==='talksave'){const sid=cur();STAFF[sid].slice(1).forEach(p=>{const g=document.getElementById('g-'+p.id);if(!g)return;const t=TALKS[sid][p.id]||(TALKS[sid][p.id]={});t.goal=g.value;t.comment=document.getElementById('c-'+p.id).value;if(t.comment&&t.goal)t.done=true});openTalks(v);toast('Збережено. Бот підготував рекомендації')}
 else if(a==='npsF'){S.npsF=v;render()}
 else if(a==='npsdone'){const sid=v.split('~')[0],x=NPS[sid].find(r=>r.id===v);x.st='Опрацьована';x.result=document.getElementById('n-res').value+'. '+document.getElementById('n-comm').value;modal.close();render();toast('Оцінку опрацьовано')}
 else if(a==='cell'){const[pid,key]=v.split('|');if(S.brush)return;openCell(pid,key)}
 else if(a==='brush'){S.brush=S.brush===v?null:v;render()}
 else if(a==='schMode'){S.schMode=v;if(v==='Місяць')S.schMonth=new Date(S.schWeek.getFullYear(),S.schWeek.getMonth(),1);else S.schWeek=monday(S.schMonth.getMonth()===D0.getMonth()&&S.schMonth.getFullYear()===D0.getFullYear()?D0:S.schMonth);render()}
 else if(a==='schPrev'||a==='schNext'){const k=a==='schPrev'?-1:1;if(S.schMode==='Місяць')S.schMonth=new Date(S.schMonth.getFullYear(),S.schMonth.getMonth()+k,1);else S.schWeek=addD(S.schWeek,(S.schMode==='2 тижні'?14:7)*k);render()}
 else if(a==='schToday'){S.schWeek=monday(D0);S.schMonth=new Date(D0.getFullYear(),D0.getMonth(),1);render()}
 else if(a==='empNew'){openEmp()}
 else if(a==='empEdit'){const[x,y]=v.split('|');if(S.role==='tu')S.sel=x;openEmp(y)}
 else if(a==='empFire'){if(b.dataset.ok!=='1'){b.dataset.ok='1';b.innerHTML=ic('x')+'Точно звільнити?';b.classList.add('pri');return}const sid=cur();STAFF[sid]=STAFF[sid].filter(p=>p.id!==v);modal.close();render();toast('Співробітника видалено з графіка')}
 else if(a==='tplOpen'){openTpl()}
 else if(a==='copyWeek'){const sid=cur();let n=0;STAFF[sid].forEach(p=>{for(let i=0;i<7;i++){const src=shAt(sid,p.id,dk(addD(S.schWeek,i-7)));if(src){SHIFTS[sid][p.id][dk(addD(S.schWeek,i))]={...src};n++}}});render();toast(n?'Тиждень скопійовано':'На попередньому тижні немає змін')}
 else if(a==='mType'){S.mType=v;render()}
 else if(a==='mStatus'){S.mStatus=v;openMT(S.openMT)}
 else if(a==='goStore'){const[x,y]=v.split('|');navPush();S.sel=x;if(y==='photos')S.phStore=x;modal.close();go(y)}
 else if(a==='remind'){toast('Нагадування надіслано в Telegram');modal.close()}
 else if(a==='phPer'){S.phPer=v;render()}
 else if(a==='phReg'){S.phReg=v;S.phStore='all';render()}
 else if(a==='phPick'){S.phStore=v;render();scrollTo(0,0)}
 else if(a==='finSort'){S.finSort=v;render()}
 else if(a==='mback'){const f=BACKFN;BACKFN=null;if(f)f()}
 else if(a==='navBack'){navBack()}
 else if(a==='wowCat'){const c=[...(S.wowCats||WCAT_DEF)];const i=c.indexOf(v);if(i>=0)c.splice(i,1);else c.push(v);S.wowCats=WM.map(m=>m.l).filter(l=>c.includes(l));const inM=modal.open&&modal.querySelector('.pv-wrap.big,.wc-chips');render();if(inM)pvOpen()}
 else if(a==='pvOpen'){S.pvFilt=false;pvOpen()}
 else if(a==='pvFilt'){S.pvFilt=!S.pvFilt;const sc=modal.querySelector('.pv-wrap'),x=sc?sc.scrollLeft:0,y=sc?sc.scrollTop:0;{const inM=modal.open&&!!modal.querySelector('.pv-wrap.big');render();if(inM)pvOpen()}const n2=modal.querySelector('.pv-wrap');if(n2){n2.scrollLeft=x;n2.scrollTop=y}}
 else if(a==='wowAll'){S.wowCats=v==='all'?WM.map(m=>m.l):v==='none'?[]:[...WCAT_DEF];{const inM=modal.open&&!!modal.querySelector('.pv-wrap.big');render();if(inM)pvOpen()}}
 else if(a==='pvFs'){const L=['S','M','L'],i=L.indexOf(S.pvFs||'M');S.pvFs=L[Math.max(0,Math.min(2,i+(v==='+'?1:-1)))];const sc=modal.querySelector('.pv-wrap'),x=sc?sc.scrollLeft:0,y=sc?sc.scrollTop:0;pvOpen();const n2=modal.querySelector('.pv-wrap');if(n2){n2.scrollLeft=x;n2.scrollTop=y}}
 else if(a==='ctNew'){S.ctT='tt';S.ctOne=null;ctNew()}
 else if(a==='ctNew1'){S.ctT='tt';S.ctOne=cur();ctNew();modal.querySelectorAll('input[name=ctr]').forEach(x=>x.checked=x.value===S.ctOne);ctCount()}
 else if(a==='ctT'){S.ctT=v==='ТУ'?'tu':'tt';const t=document.getElementById('ct-t').value,d=document.getElementById('ct-d').value;ctNew();document.getElementById('ct-t').value=t;document.getElementById('ct-d').value=d}
 else if(a==='ctAll'){modal.querySelectorAll('input[name=ctr]').forEach(x=>x.checked=v==='1');ctCount()}
 else if(a==='ctReg'){const bx=[...modal.querySelectorAll('input[name=ctr][data-reg="'+v+'"]')],on=!bx.every(x=>x.checked);bx.forEach(x=>x.checked=on);ctCount()}
 else if(a==='ctSave'){const ti=document.getElementById('ct-t'),title=ti.value.trim(),rcp=[...modal.querySelectorAll('input[name=ctr]:checked')].map(x=>x.value);if(!title){ti.focus();ti.classList.add('err');toast('Вкажіть назву задачі');return}if(!rcp.length){toast('Оберіть хоча б одного отримувача');return}
  const dv=document.getElementById('ct-due').value||'2026-12-19',due=Math.max(TODAY,+dv.slice(8,10));
  CT.unshift({id:'ct'+Date.now(),title,desc:document.getElementById('ct-d').value.trim(),due,by:meName(),byRole:S.role,target:S.ctT==='tu'?'tu':'tt',rcp,photo:document.getElementById('ct-ph').checked,urgent:document.getElementById('ct-urg').checked,created:TODAY,done:{}});
  modal.close();render();toast('Задачу надіслано: '+rcp.length+(S.ctT==='tu'?' ТУ':' ТТ'))}
 else if(a==='ctDone'){const[id,r]=v.split('|'),t=CT.find(x=>x.id===id);t.done[r]={at:TODAY+' груд, '+now(),by:meName(),comment:(document.getElementById('ct-c')||{}).value||''};render();ctOpen(id,r);toast('Задачу виконано')}
 else if(a==='ctUndo'){const[id,r]=v.split('|'),t=CT.find(x=>x.id===id);delete t.done[r];render();ctOpen(id,r)}
 else if(a==='ctDel'){const i=CT.findIndex(x=>x.id===v);if(i>=0)CT.splice(i,1);modal.close();render();toast('Задачу видалено')}
 else if(a==='ctRemind'){modal.close();toast('Нагадування надіслано в Telegram')}
 else if(a==='pvSort2'){const[k,c]=v.split('|'),col=c==='d'?'d':+c,p=S.pvSort,same=p&&p.k===k&&(p.col==null?'d':p.col)===col;S.pvSort=same?(p.dir<0?{k,col,dir:1}:null):{k,col,dir:-1};const inM=modal.open&&modal.querySelector('.wc-chips,.pvf');render();if(inM)pvOpen()}
 else if(a==='pvSort'){S.pvSort=!v?null:S.pvSort&&S.pvSort.k===v?(S.pvSort.dir<0?{k:v,dir:1}:null):{k:v,dir:-1};const inM=modal.open&&modal.querySelector('.wc-chips,.pvf');render();if(inM)pvOpen()}
 else if(a==='chM'){S.chM=v;const id=act.dataset.ch,w=document.getElementById(id);if(w&&CHA[id]){const nw=document.createElement('div');nw.innerHTML=finChart(CHA[id]);w.replaceWith(nw.firstChild)}}
 else if(a==='schDay'){schDay(v)}
 else if(a==='penP'){S.penP=v;render()}
 else if(a==='penG'){S.penG=v;render()}
 else if(a==='penP1'){penPerson(v)}
 else if(a==='penSt'){const st=store(v);open(mhead(esc(st.name),'Штрафні бали · '+esc(st.city))+'<div class="mb"><div class="pen-fd">'+penAll().filter(e=>e.sid===v).map(e=>'<button class="pen-fe sday-b" data-a="penP1" data-v="'+e.sid+'|'+e.pid+'"><span class="pen-p pen-'+(e.pts>=3?'bad':'wip')+' sm"><b>+'+e.pts+'</b></span><span class="pen-t"><b>'+esc(e.name)+'</b><small>'+esc(e.reason)+'</small></span><span class="pen-m">'+e.d+' груд</span></button>').join('')+'</div></div>')}
 else if(a==='scStaff'){scStaff()}
 else if(a==='scToday'){scToday()}
 else if(a==='scOne'){scOne()}
 else if(a==='scUnpl'){scUnpl()}
 else if(a==='scBrush'){modal.close();S.brush='full';render()}
 else if(a==='sdSet'){const[k,pid,b]=v.split('|'),sid=cur(),ob=S.brush;S.brush=b;paintCell(sid,pid,k);S.brush=ob;render();schDay(k);toast('Графік оновлено')}
 else if(a==='recSrc'){S.recSrc=v;render()}
 else if(a==='twCell'){const[q,d]=v.split('|');navPush();S.sel=q;S.day=+d;S.view='tasks';render();scrollTo(0,0)}
 else if(a==='ctTU'){const bx=[...modal.querySelectorAll('input[name=ctr][data-tu="'+v+'"]')],on=!bx.every(x=>x.checked);bx.forEach(x=>x.checked=on);ctCount()}
 else if(a==='ctMine'){modal.querySelectorAll('input[name=ctr]').forEach(x=>x.checked=x.dataset.mine==='1');ctCount()}
 else if(a==='rkG'){S.rkG=v;S.rkM=null;render()}
 else if(a==='rkM'){S.rkM=v;render()}
 else if(a==='rtK'){S.rtK=v;S.finAll=false;render()}
 else if(a==='npsW'){S.npsW=v;render()}
 else if(a==='npsSort'){S.npsSort=v;render()}
 else if(a==='finBack'){S.sel='all';render();scrollTo(0,0)}
 else if(a==='fmMode'){S.fmMode=v;finDrill(S.fmK)}
 else if(a==='finRk'){S.finRk=v;S.finAll=false;render()}
 else if(a==='finAll'){S.finAll=true;render()}
 else if(a==='finReg'){S.finReg=v;render()}
 else if(a==='leadReg'){S.leadReg=v;render()}
 else if(a==='covReg'){S.covReg=v;render()}
 else if(a==='msend'){const m=MR[+v][S.me];const f=PENDING.mfiles||[];if(!f.length&&!m.count){toast('Додайте фото або відео');return}m.files=[...m.files,...f];m.count=Math.max(m.count,m.files.length||1);m.comment=document.getElementById('m-comm').value;m.st='На перевірці';delete PENDING.mfiles;modal.close();render();toast('Надіслано керівнику на перевірку')}
 else if(a==='mok'||a==='mfix'){const[id,sid]=v.split('|'),m=MR[+id][sid];m.st=a==='mok'?'Прийнято':'Доопрацювати';m.review=a==='mfix'?(document.getElementById('r-comm').value||'Потрібно перезняти'):'';render();openMT(+id);toast(a==='mok'?'Прийнято':'Відправлено на доопрацювання')}
 else if(a==='mback'){openMT(+v)}
 else if(a==='mnew'){open(mhead('Нове завдання для магазинів')+'<form class="mb form" id="mf"><label>Назва<input class="inp" id="mf-title" name="title" required placeholder="Наприклад, фотозвіт викладки аксесуарів"></label><label>Тип звіту<select class="sel" name="type" id="mf-type"><option value="photo">Фото</option><option value="video">Відео (медіафасад)</option></select></label><label>Що зробити і як зняти<textarea class="inp" name="desc" id="mf-desc" rows="3" style="padding:10px 14px"></textarea></label><label>Термін, число грудня<input class="inp" type="number" min="1" max="31" name="deadline" id="mf-dl" value="'+(TODAY+2)+'"></label><label>Магазини<select class="sel" name="scope" id="mf-scope"><option>Усі магазини мережі</option><option>Регіон Південь</option><option>Регіон Центр</option><option>Регіон 3</option><option>Регіон 4</option></select></label><div class="acts"><button type="button" class="btn sec" data-a="close">Скасувати</button><button class="btn pri" type="submit">'+ic('send')+'Надіслати магазинам</button></div></form>')}
 else if(a==='bF'){S.bF=v;render()}
 else if(['bcall','bext','bcancel','bgive'].includes(a)){const[sid,num]=v.split('|'),x=BK[sid].find(y=>y.n===num);if(a==='bcall')x.log.push('Зателефонували клієнту '+TODAY+' груд, '+now());if(a==='bext'){x.until+=2;x.log.push('Продовжено до '+x.until+' груд')}if(a==='bcancel')x.st='Скасована';if(a==='bgive')x.st='Видана';render();openBk(sid,num);toast('Збережено')}
 else if(a==='ci'){const x=CHK[S.me][+v];open(mhead('Відмітка приходу',esc(x.p.name)+' · зміна з '+x.plan)+'<div class="mb">'+fileDrop('cifile','image/*','Зробити живе фото')+'<div class="acts"><button class="btn sec" data-a="close">Скасувати</button><button class="btn pri" data-a="cisave" data-v="'+v+'">'+ic('check')+'Відмітитися о '+now()+'</button></div></div>')}
 else if(a==='cisave'){const x=CHK[S.me][+v];if(!PENDING.cifile){toast('Потрібне живе фото');return}x.fact=now();x.photo=true;delete PENDING.cifile;modal.close();render();toast('Прихід відмічено')}
 else if(a==='vnew'){open(mhead('Відмітити візит')+'<form class="mb form" id="vf"><label>Магазин<select class="sel" name="sid" id="vf-sid">'+MINE.map(s=>'<option value="'+s.id+'">'+esc(s.name)+'</option>').join('')+'</select></label><label>Мета візиту<input class="inp" name="goal" id="vf-goal" required placeholder="Наприклад, перевірка журналів"></label><label>Підсумок<textarea class="inp" name="result" id="vf-res" rows="2" style="padding:10px 14px"></textarea></label>'+fileDrop('vfile','image/*','Фото з магазину')+'<div class="acts"><button type="button" class="btn sec" data-a="close">Скасувати</button><button class="btn pri" type="submit">'+ic('pin')+'Відмітитися · '+now()+'</button></div></form>')}
 else if(a==='shot'){open(mhead('Скриншот для бота','Результат тесту співробітника')+'<div class="mb">'+fileDrop('shotfile','image/*','Завантажити скриншот')+'<div class="acts"><button class="btn sec" data-a="close">Скасувати</button><button class="btn pri" data-a="shotsend" data-v="'+v+'">'+ic('bot')+'Надіслати боту</button></div></div>')}
 else if(a==='shotsend'){const sid=cur();if(!PENDING.shotfile){toast('Додайте скриншот');return}TR[sid][v].shot='Перевіряється ботом…';delete PENDING.shotfile;modal.close();render();setTimeout(()=>{TR[sid][v].shot='Прийнято ботом';if(S.view==='training')render();toast('Бот перевірив скриншот: прийнято')},1600)}
});
document.addEventListener('change',e=>{if(e.target.dataset.wc){const c=[...(S.wowCats||WCAT_DEF)],l=e.target.dataset.wc,i=c.indexOf(l);if(e.target.checked&&i<0)c.push(l);if(!e.target.checked&&i>=0)c.splice(i,1);S.wowCats=WM.map(m=>m.l).filter(x=>c.includes(x));const sc=modal.querySelector('.pv-wrap'),x=sc?sc.scrollLeft:0,y=sc?sc.scrollTop:0;{const inM=modal.open&&!!modal.querySelector('.pv-wrap.big');render();if(inM)pvOpen()}const n2=modal.querySelector('.pv-wrap');if(n2){n2.scrollLeft=x;n2.scrollTop=y}return}if(e.target.name==='ctr'){ctCount();return}
 if(e.target.id==='selStore'){navPush();S.sel=e.target.value;render();return}
 if(e.target.id==='phStore'){S.phStore=e.target.value;render();return}
 if(e.target.type==='file'){const id=e.target.id,th=document.getElementById(id+'-th');if(th)th.innerHTML='<span class="note2">Стискаю фото…</span>';Promise.all([...e.target.files].map(shrink)).then(files=>{PENDING[id]=[...(PENDING[id]||[]),...files];if(th)th.innerHTML=thumbsFor(0,PENDING[id])+'<span class="note2" style="grid-column:1/-1">Готово до збереження: '+PENDING[id].length+' · '+(sum(PENDING[id],f=>f.size||0)/1048576).toFixed(1).replace('.',',')+' МБ</span>'})}
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.target);
 if(e.target.id==='cf'){const sid=cur(),pid=e.target.dataset.pid,key=e.target.dataset.key,t=f.get('t'),rep=+f.get('rep');for(let w=0;w<=rep;w++){const k=dk(addD(pd(key),7*w));if(t==='none')delete SHIFTS[sid][pid][k];else SHIFTS[sid][pid][k]=t==='work'?{t,from:f.get('from'),to:f.get('to')}:{t}}modal.close();render();toast('Графік оновлено');return}
 if(e.target.id==='ef'){const sid=cur(),pid=e.target.dataset.pid,name=f.get('name').trim();if(!name)return;if(pid){Object.assign(STAFF[sid].find(p=>p.id===pid),{name,role:f.get('role'),phone:f.get('phone'),start:f.get('start')});modal.close();render();toast('Збережено');return}
  const id=sid+'_n'+Date.now();STAFF[sid].push({id,name,role:f.get('role'),phone:f.get('phone'),start:f.get('start')});SHIFTS[sid][id]={};TR[sid][id]={shot:''};TESTS.forEach(t=>TR[sid][id][t.id]={st:'Не розпочато'});
  if(f.get('pat'))fillPattern(sid,id,f.get('pat'),pd(f.get('start')||TK),pd(f.get('until')||'2027-01-31'),{from:f.get('from'),to:f.get('to')},STAFF[sid].length);
  modal.close();render();toast('Співробітника додано');return}
 if(e.target.id==='tf2'){const sid=cur(),ids=f.getAll('pp'),pat=f.get('pat'),from=pd(f.get('from')),to=pd(f.get('to')),keep=f.get('keep'),stag=f.get('stagger');if(!ids.length||isNaN(from)||isNaN(to)||to<from){toast('Перевірте дати та співробітників');return}
  ids.forEach((pid,j)=>{const saved={};if(keep)for(const k in SHIFTS[sid][pid]){const x=SHIFTS[sid][pid][k];if(x.t==='vac'||x.t==='sick')saved[k]=x}fillPattern(sid,pid,pat,from,to,{from:f.get('tf'),to:f.get('tt')},stag?j*2:0);Object.assign(SHIFTS[sid][pid],saved)});
  modal.close();render();toast('Графік заповнено');return}
 if(e.target.id==='mf'){const id=Math.max(...MT.map(t=>t.id))+1,scope=f.get('scope');MT.unshift({id,title:f.get('title'),type:f.get('type'),author:S.who,deadline:+f.get('deadline')||TODAY+2,desc:f.get('desc')||'—'});MR[id]={};STORES.forEach(s=>{MR[id][s.id]={st:'Не здано',files:[],count:0,comment:'',review:''}});modal.close();render();toast('Завдання надіслано: '+scope.toLowerCase())}
 if(e.target.id==='vf'){VISITS.unshift({day:TODAY,sid:f.get('sid'),from:now(),to:now(),goal:f.get('goal'),result:f.get('result')||'—',files:PENDING.vfile||[]});delete PENDING.vfile;modal.close();render();toast('Візит відмічено')}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('tr[data-pick],tr[data-reg],tr[data-scard],tr[data-person],[role=checkbox],[role=button]')){e.preventDefault();e.target.click()}});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.addEventListener('close',()=>{for(const k in PENDING)delete PENDING[k]});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(S.logged&&NAV[S.role].some(n=>n[0]===h)&&h!==S.view){S.view=h;render()}});
setInterval(()=>{const n=purgePhotos();if(n&&S.logged){render();toast('Автоматично видалено фото старші за 30 днів: '+n)}},36e5);
STORES.forEach(st=>WEEK.filter(d=>d<=TODAY).forEach(d=>tasksFor(d).filter(t=>t.type==='talks').forEach(t=>{const all=talkStaff(st.id).every(p=>wkTalk(st.id,p.id));const o=DONE[st.id][t.key]||(DONE[st.id][t.key]={});o.done=all;if(all&&!o.at){o.by='Директор';o.at=d+' дек, 18:40'}})));
window.__BOOT=me=>demoLogin(me.role,me.who||'',{tu:me.tu,me:me.sid});
if(!window.__PROD)render();
}