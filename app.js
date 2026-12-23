(function(){
// Розбір двох вкладок графіка навчань: "Онлайн навчання 2026" і "ТЕСТУВАННЯ"
const UAM=['січ','лют','бер','квіт','трав','черв','лип','серп','вер','жовт','лист','груд'];
const pad=n=>String(n).padStart(2,'0');
const splitL=v=>{v=String(v??'');const i=v.indexOf('\u0001');return i<0?[v.trim(),'']:[v.slice(0,i).trim(),v.slice(i+1).trim()]};
const txt=v=>splitL(v)[0];
const urlOf=v=>{const [t,l]=splitL(v);if(l)return l;const m=t.match(/https?:\/\/\S+/);return m?m[0]:''};
const clean=v=>txt(v).replace(/\s+/g,' ').replace(/"([^"]*)"/g,'«$1»').replace(/"/g,'').trim();
function monthIdx(s){s=String(s||'').toLowerCase();return UAM.findIndex(m=>s.startsWith(m))}
function mkYear(){let ly=null,lm=null;return (d,mo,y,hintM)=>{
  if(y){y=+y;if(y<100)y+=2000}
  else{y=ly??new Date().getFullYear();if(lm!=null&&mo<lm-6)y++;if(lm!=null&&mo>lm+6)y--}
  ly=y;lm=mo;return y+'-'+pad(mo+1)+'-'+pad(d)}}
function pDate(s,yr){s=txt(s);let m=s.match(/^(\d{1,2})(?:-\d{1,2})?[./](\d{1,2})(?:[./](\d{2,4}))?/);if(!m)return '';
  const d=+m[1],mo=+m[2]-1;if(mo<0||mo>11||d<1||d>31)return '';return yr(d,mo,m[3])}
// Період: "15 - 30.11", "15-30.11", "15.11 - 30.11", "28.11 - 05.12.2026"
function pRange(s,yr){const t=txt(s).replace(/^(з|с|від|от)\s+/i,'').replace(/\s+(по|до)\s+/i,' - ');
  const k=t.match(/^(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?\s*[-–—]\s*(\d{1,2})(?![./\d])/);
  if(k){const mo=+k[2]-1,d1=+k[1],d2=+k[4];if(mo<0||mo>11||d1<1||d2<1||d1>31||d2>31)return {s:'',e:''};const e=yr(d2,mo,k[3]);const s0=e.slice(0,8)+pad(d1);return s0<=e?{s:s0,e}:{s:e,e:s0}}
  const m=t.match(/^(\d{1,2})(?:[./](\d{1,2})(?:[./](\d{2,4}))?)?\s*[-–—]\s*(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?/);
  if(!m){const d=pDate(t,yr);return {s:d,e:d}}
  const d1=+m[1],d2=+m[4],m2=+m[5]-1,m1=m[2]?+m[2]-1:m2;if(m2<0||m2>11||m1<0||m1>11||d1<1||d1>31||d2<1||d2>31)return {s:'',e:''};
  const e=yr(d2,m2,m[6]);let y=+e.slice(0,4);if(m[3]){y=+m[3];if(y<100)y+=2000}else if(m1>m2)y--;
  const s0=y+'-'+pad(m1+1)+'-'+pad(d1);return s0<=e?{s:s0,e}:{s:e,e:s0}}
function pTime(s){s=txt(s);const a=[...s.matchAll(/(\d{1,2})[:.](\d{2})/g)];return [a[0]?pad(a[0][1])+':'+a[0][2]:'',a[1]?pad(a[1][1])+':'+a[1][2]:'']}
function findHdr(rows,need){return rows.findIndex(r=>need.every(re=>r.some(c=>re.test(txt(c).toLowerCase()))))}
function colMap(h,spec){const m={};h.forEach((c,i)=>{c=txt(c).toLowerCase().replace(/\s+/g,' ');for(const [k,re] of spec)if(!(k in m)&&re.test(c)){m[k]=i;break}});return m}
function kindOf(t){t=t.toLowerCase();if(/атестац/.test(t))return 'Атестація';if(/радіошоу|радиошоу/.test(t))return 'Радіошоу';if(/вебінар|вебинар/.test(t))return 'Вебінар';if(/тест/.test(t))return 'Тест';if(/тренінг|тренинг/.test(t))return 'Тренінг';return 'Вебінар'}
function impOf(s){s=txt(s).toLowerCase();if(!s)return 0;const kpi=/[кk][рp][іi1]/i.test(s);if(/не\s*в+пли/.test(s))return 1;if(/директор/.test(s)&&kpi)return 4;if(kpi)return 3;if(/впли/.test(s))return 2;return 0}
function parseTrainings(rows){
  const hi=findHdr(rows,[/^дата$/,/^тема/]);if(hi<0)throw new Error('Не знайшов заголовки «Дата» і «Тема» у вкладці тренінгів');
  const m=colMap(rows[hi],[['month',/місяць/],['date',/^дата$/],['imp',/важлив/],['title',/^тема/],['type',/^тип$/],['aud',/для кого/],['reg',/регіон/],['time',/^час/],['org',/(кто|хто) проводит/],['trainer',/тренер/],['link',/підключен/],['reg2',/реєстрац|посилання \//],['note',/примітк/]]);
  const yr=mkYear(),out=[];
  for(const r of rows.slice(hi+1)){const g=k=>k in m?r[m[k]]??'':'';
    const title=clean(g('title'));const rg=pRange(g('date'),yr),date=rg.s;if(!date||!title)continue;
    if(/^(одеса|запоріжжя|львів|київ|дніпро|харків)$/i.test(title))continue;
    const [start,end]=pTime(g('time'));
    const tp=txt(g('type'));out.push({kind:/^(Вебінар|Тренінг|Радіошоу|Атестація|Тест)$/i.test(tp)?tp[0].toUpperCase()+tp.slice(1).toLowerCase():kindOf(title),date,end_date:rg.e,start,end,title,imp:impOf(g('imp')),star:/⭐|★/.test(txt(g('imp'))),impText:txt(g('imp')).replace(/⭐️?/g,'').trim(),
      aud:txt(g('aud')),org:txt(g('org')),trainer:txt(g('trainer')),link:urlOf(g('link'))||urlOf(g('reg2')),linkText:txt(g('reg2'))||txt(g('link')),note:txt(g('note'))})}
  return out}
function parseTests(rows){
  const hi=findHdr(rows,[/тематика/,/старт/]);if(hi<0)throw new Error('Не знайшов заголовки «Тематика» і «Старт тестування» у вкладці тестів');
  const m=colMap(rows[hi],[['month',/місяць/],['title',/тематика/],['start',/старт/],['end',/кінцев|термін/],['format',/формат/],['cat',/категор/],['dur',/час/],['aud',/для кого/],['res',/успішн/]]);
  const yr=mkYear(),out=[];
  for(const r of rows.slice(hi+1)){const g=k=>k in m?r[m[k]]??'':'';
    const title=clean(g('title'));if(!title)continue;
    let s=pDate(g('start'),yr),e=pDate(g('end'),yr);if(!s&&!e)continue;s=s||e;e=e||s;if(e<s){const y=+e.slice(0,4)+1;e=y+e.slice(4)}
    let dur=txt(g('dur'));if(/^\d+$/.test(dur))dur+=' хв';
    out.push({kind:'Тест',date:s,end_date:e,start:'',end:'',title,imp:/атестац/i.test(txt(g('res'))+txt(g('cat')))?3:2,impText:txt(g('res')),
      aud:txt(g('aud')),org:txt(g('format')),trainer:'',cat:txt(g('cat')),dur,link:'',linkText:'',note:/^\d+\/\d+$/.test(txt(g('res')))?'Пройшли: '+txt(g('res')):''})}
  return out}
function csvRows(s){const out=[];let row=[],f='',q=false;for(let i=0;i<s.length;i++){const c=s[i];
 if(q){if(c==='"'){if(s[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
 else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(f);f='';if(row.some(x=>x.trim()))out.push(row);row=[]}else f+=c}
 row.push(f);if(row.some(x=>x.trim()))out.push(row);return out}
// Якщо роки у вкладці «з'їхали» (старі рядки 2023…), зсуваємо так, щоб останні записи були біля сьогодні
function fixYears(list){if(!list.length)return list;const now=new Date(),t0=new Date(now.getTime()-300*864e5).toISOString().slice(0,10);
 let mx=list.reduce((m,e)=>e.date>m?e.date:m,'');let k=0;while(k<6){const y=(+mx.slice(0,4)+k)+mx.slice(4);if(y>=t0)break;k++}
 if(!k)return list;const sh=d=>d?(+d.slice(0,4)+k)+d.slice(4):d;return list.map(e=>Object.assign({},e,{date:sh(e.date),end_date:sh(e.end_date)}))}
const SHEET={id:'1AEhLYIOssVe5RBC8qla7RloF0Or9ES3swhgJ0M_tno8',tr:'101',te:'102',my:'0'};
const csvUrl=g=>'https://docs.google.com/spreadsheets/d/'+SHEET.id+'/export?format=csv&gid='+g;
function load(){return Promise.all([SHEET.tr,SHEET.te,SHEET.my].map(g=>fetch(csvUrl(g)).then(r=>{if(!r.ok)throw new Error(r.status);return r.text()}))).then(([a,b,c])=>{
 let mine=[];try{mine=parseTrainings(csvRows(c)).filter(e=>!/^приклад рядка/i.test(e.note))}catch(e){}
 return fixYears(parseTrainings(csvRows(a))).concat(mine,fixYears(parseTests(csvRows(b))))})}
window.GNP={parseTrainings,parseTests,csvRows,fixYears,load};
})();

{
/* ================= ДАННЫЕ (демо) =================
   В рабочей версии всё это приходит из Google-таблиц / базы.
   Структура задачника взята из таблицы «Дорожня карта для дашборда». */
const _NW=new Date(),YR=_NW.getFullYear(),MI=_NW.getMonth(),TODAY=_NW.getDate(),MGEN=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'],MSH=['січ','лют','бер','квіт','трав','черв','лип','серп','вер','жовт','лист','груд'],MNOM=['січень','лютий','березень','квітень','травень','червень','липень','серпень','вересень','жовтень','листопад','грудень'],MLOC=['січні','лютому','березні','квітні','травні','червні','липні','серпні','вересні','жовтні','листопаді','грудні'],MONTH=MGEN[MI],MS=MSH[MI],MDIM=new Date(YR,MI+1,0).getDate(), _MON=TODAY-((new Date(YR,MI,TODAY).getDay()+6)%7), WEEK=[0,1,2,3,4,5,6].map(i=>_MON+i);
const WD=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'], WDF=['Понеділок','Вівторок','Середа','Четвер','П’ятниця','Субота','Неділя'];
const dow=d=>(d+((new Date(YR,MI,1).getDay()+6)%7)-1)%7;
let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;

const MY=[['kos','Космонавтів 5','Одеса',20],['city','Сіті Центр','Одеса',21],['gag','Гагарін Плаза','Одеса',21],['atl','Атланти','Одеса',20],['zab','Заболотного 52','Одеса',20],['dob','Добровольського 114/2','Одеса',20],['pan','Пантелеймонівська 21','Одеса',20],['cen','Центральний 69','Миколаїв',20],['pot','Потьомкінська 65/7','Миколаїв',20],['nep','ТЦ Нептун','Чорноморськ',20],['suv','Суворова 56','Ізмаїл',19],['pus','Пушкіна 52','Ізмаїл',18]];
const STORES=MY.map(([id,name,city,close])=>({id,name,city,close,tu:'Олег Соловйов',region:'Південь'}));
const SEREDA="Середа Дмитро Володимирович";
const KV=[["kvv", "Велика Васильківська 66-68", "Київ", 20], ["resp", "ТЦ Республіка", "Київ", 21], ["rayon", "ТРЦ РайON", "Київ", 21], ["khr", "Хрещатик 29", "Київ", 20], ["blok", "Блокбастер", "Київ", 21], ["hit", "ТЦ Хіт Молл", "Київ", 21], ["glob", "ТЦ Глобус", "Київ", 21], ["lub", "ТЦ Любава", "Черкаси", 21], ["tsum", "ЦУМ", "Чернігів", 21]],KVADDR={"kvv": "вул. Велика Васильківська, 66-68", "resp": "Кільцева дорога, 1 (ТЦ Республіка)", "rayon": "вул. Миколи Лаврухіна, 4 (ТРЦ РайON)", "khr": "вул. Хрещатик, 29", "blok": "пр-т Степана Бандери, 36 (Блокбастер)", "hit": "пр-т Берестейський, 134/1 (ТЦ Хіт Молл)", "glob": "м-н Незалежності, 1 (ТЦ Глобус)", "lub": "б-р Шевченка, 208/1 (ТЦ Любава)", "tsum": "пр-т Миру, 49 (ЦУМ)"};
KV.forEach(([id,name,city,close])=>STORES.push({id,name,city,close,tu:SEREDA,region:'Центр',addr:KVADDR[id]}));
((window.__P&&window.__P.stores)||[]).forEach(x=>{if(x&&x.id&&!STORES.some(y=>y.id===x.id))STORES.push({id:String(x.id),name:String(x.name||x.id),city:String(x.city||''),close:+x.close||21,tu:String(x.tu||'Без ТУ'),region:String(x.region||(x.tu?'Регіон '+String(x.tu).split(' ')[0]:x.city)||'')})});
const SRD=(window.__P.srd||{}),REAL_DAY=(Object.values(SRD).map(x=>x&&x.day).find(Boolean))||18;
const _DM=(Object.values(SRD).map(x=>x&&x.mon).find(Boolean)||0),DMI=_DM?_DM-1:MI,DYR=DMI>MI?YR-1:YR,DSAME=DMI===MI&&DYR===YR,DMONTH=MGEN[DMI],DMS=MSH[DMI];
const FDAY=Object.keys(SRD).length?(DSAME?Math.min(REAL_DAY,TODAY):REAL_DAY):TODAY;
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
 for(const d of WEEK)if(d<=TODAY)tasksFor(d).forEach((t,i)=>{if(d<TODAY?rnd()<q+.25:i<3&&rnd()<q)DONE[s.id][t.key]={done:true,by:'Директор',at:d+' '+MS+', '+(10+i)+':'+(10+i*7%50)}});
 for(let d=1;d<14;d++)tasksFor(d).forEach(t=>{if(rnd()<.92)DONE[s.id][t.key]={done:true,by:'Директор',at:d+' '+MS}});
});
/* ---- Фото задач: хранятся 30 дней, потом удаляются автоматически ----
   В рабочей версии: облачное хранилище с правилом автоудаления через 30 дней (lifecycle). */
const RET=30,DAY=864e5,T_LOAD=Date.now(),NOWF=()=>new Date(YR,MI,TODAY,12).getTime()+(Date.now()-T_LOAD);
const PHOTOS={};
function svgPh(label,hue){const sv='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl('+hue+',70%,58%)"/><stop offset="1" stop-color="hsl('+(hue+40)+',45%,22%)"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><g fill="none" stroke="rgba(255,255,255,.8)" stroke-width="8" stroke-linejoin="round"><path d="M150 120h22l12-16h32l12 16h22v70H150z"/><circle cx="200" cy="155" r="20"/></g></svg>';return 'data:image/svg+xml,'+encodeURIComponent(sv)}
const daysLeft=p=>Math.ceil((p.at+RET*DAY-NOWF())/DAY);
const fmtD=ms=>{const d=new Date(ms);return d.getDate()+'.'+String(d.getMonth()+1).padStart(2,'0')};
const PURGED_BY={};function purgePhotos(){let n=0;for(const sid in PHOTOS){const keep=PHOTOS[sid].filter(p=>NOWF()-p.at<RET*DAY),d=PHOTOS[sid].length-keep.length;n+=d;PURGED_BY[sid]=(PURGED_BY[sid]||0)+d;PHOTOS[sid]=keep}return n}
const phOf=(sid,key)=>(PHOTOS[sid]||[]).filter(p=>p.key===key);
const isDone=(sid,key)=>!!DONE[sid]?.[key]?.done;
STORES.forEach((s,k)=>{PHOTOS[s.id]=[];let pid=0;const add=(key,title,ms,n)=>{for(let i=0;i<n;i++)PHOTOS[s.id].push({id:s.id+'p'+(pid++),key,task:title,at:ms+i*6e5,by:'Директор',url:svgPh(fmtD(ms),(k*37+pid*23)%360),size:180000+((pid*7919)%220000)})};
 for(let d=1;d<=TODAY;d++)tasksFor(d).forEach(t=>{if(t.type==='photo'&&DONE[s.id][t.key]?.done&&!phOf(s.id,t.key).length)add(t.key,t.t,new Date(YR,MI,d,11+(k%6)).getTime(),2)});
 if(k%5<3)tasksFor(TODAY).filter(t=>t.type==='photo'&&!t.win).forEach(t=>{add(t.key,t.t,new Date(YR,MI,TODAY,9+(k%3),10*(k%5)).getTime(),2);DONE[s.id][t.key]={done:true,by:'Директор',at:TODAY+' '+MS+', '+(9+k%3)+':'+(10+k%40)}});
 for(let d=12+(k%5);d<=30;d+=3)add('old'+d,['Фотозвіт усіх зон','Прибирання складу','Чек-лист відкритої вітрини'][d%3],new Date(YR,MI-1,d,12).getTime(),1+(d%2));});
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
 L.map(p=>{const w=wkTalk(sid,p.id),h=(TLOG[sid][p.id]||[]).filter(e=>e!==w).slice(0,3);return '<div class="tkp'+(w?' on':'')+'" data-pid="'+p.id+'"><div class="tkp-h">'+chk(!!w,'data-a="tkchk" data-v="'+p.id+'" role="checkbox" aria-checked="'+!!w+'" tabindex="0" aria-label="Бесіду проведено: '+esc(p.name)+'"')+'<span class="t"><b>'+esc(p.name)+'</b><small>'+p.role+'</small></span>'+(w?'<span class="pill pill-ok">Проведено · '+w.day+' '+MS+', '+w.at+'</span>':'<span class="pill pill-wip">Ще не було</span>')+'</div>'+
 '<div class="tkp-b"><input class="inp" id="g-'+p.id+'" placeholder="Ціль на тиждень" value="'+esc(w?.goal||'')+'"><textarea class="inp" id="c-'+p.id+'" rows="2" placeholder="Коментар за підсумками бесіди">'+esc(w?.comment||'')+'</textarea>'+(w?.comment?'<div class="bot"><b>Бот:</b> '+esc(botTip(w.comment))+'</div>':'')+
 (h.length?'<div class="tkhist"><small>Попередні бесіди</small>'+h.map(e=>'<div><b>'+e.day+' '+MS+', '+e.at+'</b> · '+esc(e.goal||'—')+'<br><span>'+esc(e.comment||'')+'</span></div>').join('')+'</div>':'')+'</div></div>'}).join('')+'</div>';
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
const D0=new Date(YR,MI,TODAY), TK=dk(D0);
const monday=d=>addD(d,-((d.getDay()+6)%7));
const MON=['січень','лютий','березень','квітень','травень','червень','липень','серпень','вересень','жовтень','листопад','грудень'];
const MONG=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
const WDS=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'];
const hoursOf=s=>({from:s.close<=18?'09:00':'10:00',to:s.close+':00'});
const SHIFTS={};
function fillPattern(sid,pid,pat,from,to,tm,startIdx){for(let d=new Date(from),i=0;d<=to;d=addD(d,1),i++){const w=(d.getDay()+6)%7;let on=pat==='5/2'?w<5:pat==='2/2'?((i+(startIdx||0))%4)<2:pat==='щодня'?true:pat==='вихідні'?w>=5:false;SHIFTS[sid][pid][dk(d)]=on?{t:'work',from:tm.from,to:tm.to}:{t:'off'}}}
STORES.forEach(s=>{SHIFTS[s.id]={};STAFF[s.id].forEach((p,k)=>{SHIFTS[s.id][p.id]={};fillPattern(s.id,p.id,k===0?'5/2':'2/2',new Date(YR,MI,1),new Date(YR,MI,MDIM),hoursOf(s),k)})});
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
let light=false;try{var _sm=localStorage.getItem('citrus-side')==='1'}catch(e){var _sm=false}

try{light=localStorage.getItem('citrus-theme')==='light'}catch(e){}
document.documentElement.classList.toggle('light',light);
const S={schMode:'Тиждень',schWeek:monday(D0),schMonth:new Date(YR,MI,1),logged:false,role:'store',me:'kos',who:'',view:'tasks',day:TODAY,sel:'all',npsF:'Усі',mType:'Усі',mStatus:'Усі',bF:'Активні'};
S.sideMin=typeof _sm!=='undefined'&&_sm;

/* ================= ПОМОЩНИКИ ================= */
const P={shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',grad:'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',warn:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',store:'<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',panel:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/>',down:'<path d="m6 9 6 6 6-6"/>',tdown:'<path d="M16 17h6v-6"/><path d="m22 17-8.5-8.5-5 5L2 7"/>',lchk:'<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',imgs:'<path d="M18 22H4a2 2 0 0 1-2-2V6"/><path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18"/><circle cx="12" cy="8" r="2"/><rect width="16" height="16" x="6" y="2" rx="2"/>',crown:'<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>',db:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',table:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/>',sortd:'<path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="M11 4h10"/><path d="M11 8h7"/><path d="M11 12h4"/>',dl:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',refresh:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',click:'<path d="M14 4.1 12 6"/><path d="m5.1 8-2.9-.8"/><path d="m6 12-1.9 2"/><path d="M7.2 2.2 8 5.1"/><path d="M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"/>',swap:'<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',wallet:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',phone:'<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',head:'<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',tv:'<rect width="20" height="15" x="2" y="7" rx="2"/><path d="m17 2-5 5-5-5"/>',clockw:'<path d="M12 6v6l4 2"/><path d="M16 21.16a10 10 0 1 1 5-8.66"/><path d="M22 22h.01"/><path d="M22 16v3"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',filter:'<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',expand:'<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',money:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',shop:'<path d="M3 10l2-6h14l2 6M4 10v11h16V10M9 21v-7h6v7M3 10h18"/>',task:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7.5 12 3 3 6-7"/>',users:'<circle cx="9" cy="7" r="3.2"/><path d="M2.5 21v-1.5a6.5 6.5 0 0 1 13 0V21M16 4a3.2 3.2 0 0 1 0 6.2M18.5 14.5a5.5 5.5 0 0 1 3 4.9V21"/>',star:'<path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',bell:'<path d="M18 9a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 21h4"/>',out:'<path d="M10 4H5v16h5M9 12h12m-4-4 4 4-4 4"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12.5 4.5 4.5L19 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',send:'<path d="m3 11 18-8-7 18-3.5-7.5zM10.5 13.5 21 3"/>',left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',moon:'<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',cam:'<path d="M3 8a2 2 0 0 1 2-2h2.5l1.5-2h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',video:'<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>',bag:'<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21a2 2 0 0 1 2-2h13v2"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>',megaphone:'<path d="M3 10v4h4l8 5V5L7 10zM18 9a3 3 0 0 1 0 6"/>',trend:'<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/>',alarm:'<path d="M12 2v3M5 5l2 2M19 5l-2 2"/><path d="M6 21v-6a6 6 0 0 1 12 0v6zM4 21h16"/>'};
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
function srchOpen(){const L=S.role==='lead'?STORES:S.role==='tu'?MINE:[store(S.me)],nav=NAV[S.role];
 open('<div class="mh srh"><span class="srh-i">'+ic('search')+'</span><div><h2>Пошук</h2><div class="sub">Магазини та розділи</div></div><button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div><div class="mb"><label class="srin">'+ic('search')+'<input id="srq" placeholder="Знайти магазин або розділ" autocomplete="off"><kbd>Esc</kbd></label><div id="srl"></div></div>');
 modal.classList.add('srm');
 const draw=q=>{q=(q||'').toLowerCase();const a=nav.filter(n=>n[1].toLowerCase().includes(q)).map(n=>'<button class="sri" data-go="'+n[0]+'">'+ic(({overview:'grid',lead:'grid',fin:'chart',rating:'trophy',nps:'star',tasks:'task',photos:'cam',staff:'cal',visits:'pin',checkin:'pin',pen:'shield',training:'grad'})[n[0]]||n[2])+'<span>'+esc(n[1])+'</span>'+ic('right','chv')+'</button>'),b=L.filter(x=>(x.name+' '+x.city).toLowerCase().includes(q)).slice(0,40).map(x=>'<button class="sri" data-scard="'+x.id+'">'+ic('store')+'<span>'+esc(x.name)+'</span>'+ic('right','chv')+'</button>');
  document.getElementById('srl').innerHTML=(a.length?'<div class="srs"><h4>Розділи</h4><div class="srg">'+a.join('')+'</div></div>':'')+(b.length&&S.role!=='store'?'<div class="srs"><h4>Магазини</h4><div class="srg">'+b.join('')+'</div></div>':'')+(!a.length&&!b.length?'<div class="gn-empty">Нічого не знайдено</div>':'')};
 draw('');const inp=document.getElementById('srq');inp.oninput=()=>draw(inp.value);setTimeout(()=>inp.focus(),50)}
function storeSelect(withAll=true){if(S.role!=='tu')return '';return '<select class="sel" id="selStore" aria-label="Магазин">'+(withAll?'<option value="all">Усі магазини</option>':'')+MINE.map(s=>'<option value="'+s.id+'" '+(S.sel===s.id?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select>'}
function fileDrop(id,accept,label){return '<label class="drop">'+ic(accept.startsWith('video')?'video':'cam')+'<span>'+label+'</span><input type="file" id="'+id+'" accept="'+accept+'" multiple></label><div class="thumbs" id="'+id+'-th"></div>'}
const thumbsFor=(n,files,type)=>(files&&files.length?files.map(f=>'<div class="thumb">'+(f.type.startsWith('video')?'<video src="'+f.url+'" muted playsinline></video>':'<img src="'+f.url+'" alt="">')+'</div>').join(''):Array.from({length:n},(_,i)=>'<div class="thumb">'+(type==='video'?'відео':'фото '+(i+1))+'</div>').join(''));

/* ================= НАВИГАЦИЯ ================= */
const NAV={
 store:[['tasks','Задачник','task'],['fin','Показники','chart'],['rating','Рейтинг','trophy'],['nps','NPS','star'],['staff','Графік','users'],['checkin','Чек-ін','pin'],['pen','Штрафні бали','alarm'],['training','Навчання','book']],
 tu:[['overview','Огляд','grid'],['fin','Показники','chart'],['rating','Рейтинг','trophy'],['tasks','Задачник','task'],['photos','Фото завдань','cam'],['nps','NPS','star'],['staff','Графік','users'],['visits','Мої візити','pin'],['pen','Штрафні бали','alarm'],['training','Навчання','book']],
 lead:[['lead','Огляд мережі','grid'],['fin','Показники','chart'],['rating','Рейтинг','trophy'],['tasks','Задачник','task'],['nps','NPS','star'],['photos','Фото завдань','cam'],['pen','Штрафні бали','alarm'],['training','Навчання','book']]
};
const TITLE={pen:'Штрафні бали',rating:'Рейтинг',fin:'Показники',photos:'Фото завдань',overview:'Огляд магазинів',tasks:'Задачник',nps:'NPS',staff:'Графік персоналу',marketing:'Маркетинг',bookings:'Броні',checkin:'Чек-ін адмінскладу',visits:'Мої візити',training:'Навчання',coverage:'Фото- та відеозвіти по магазинах',lead:'Огляд мережі'};

/* ================= ЗАДАЧНИК ================= */
function weekStrip(sid){return '<div class="wkgrid">'+WEEK.map((d,i)=>{const l=tasksFor(d),sts=l.map(t=>tState(sid,t,d)),c={ok:0,wip:0,bad:0,plan:0};sts.forEach(x=>c[x]++);const st=!l.length?'plan':d>TODAY?'plan':c.bad?'bad':c.wip?'wip':'ok';const sub=!l.length?'вихідний':d>TODAY?l.length+' зав.':c.bad?c.bad+' не закрито':c.wip?c.ok+'/'+l.length+' · в роботі':'усе виконано';return '<button class="wk wks st-'+st+(d===S.day?' on':'')+(d===TODAY?' today':'')+'" data-a="day" data-v="'+d+'"><span class="wkh"><small>'+WD[i]+'</small>'+(d===TODAY?'<em>сьогодні</em>':'')+'</span><b>'+DN(d)+'</b><small class="wsub">'+sub+'</small>'+(l.length?'<span class="wbar">'+['ok','wip','bad','plan'].filter(k=>c[k]).map(k=>'<span class="sb-'+k+'" style="flex:'+c[k]+'"></span>').join('')+'</span>':'')+'</button>'}).join('')+'</div>'}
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
const DN=d=>new Date(YR,MI,d).getDate();
const ddate=d=>{const x=new Date(YR,MI,d);return x.getDate()+' '+MONG[x.getMonth()]};
const CT=[
 {id:'ct1',title:'Перевірити цінники на новорічну акцію',desc:'Звірити цінники на вітрині та стелажах з акційним прайсом. Невідповідності виправити, фото вітрини після перевірки.',due:19,by:'Андрій',byRole:'lead',target:'tt',rcp:STORES.map(s=>s.id),photo:true,urgent:false,created:16,done:{}},
 {id:'ct2',title:'Надіслати графік роботи на святкові дні',desc:'Погодити з директорами графік 31.12–02.01 і надіслати у загальний чат керівників.',due:18,by:'Микита',byRole:'lead',target:'tu',rcp:TUS,photo:false,urgent:true,created:15,done:{}},
 {id:'ct3',title:'Новорічний декор у вітрині',desc:'Оформити вітрину за гайдом маркетингу. Фото загального виду та зблизька.',due:17,by:'Олег Соловйов',byRole:'tu',target:'tt',rcp:MINE.map(s=>s.id),photo:true,urgent:false,created:14,done:{}},
 {id:'ct4',title:'Інвентаризація аксесуарів',desc:'Перерахувати чохли та захисні скла, розбіжності внести в акт.',due:15,by:'Андрій',byRole:'lead',target:'tt',rcp:['zab','kos','atl'],photo:false,urgent:true,created:12,done:{}}];
CT[0].rcp.forEach((r,i)=>{if(i%5<3)CT[0].done[r]={at:'17 груд, '+(10+i%8)+':'+(10+i%40),by:'Директор',comment:'Цінники звірено'}});
CT[1].done[TUS[1]]={at:'16 груд, 18:20',by:TUS[1],comment:'Надіслано'};CT[1].done[TUS[2]]={at:'17 груд, 09:05',by:TUS[2],comment:''};
CT[2].rcp.forEach((r,i)=>{if(i%3!==1)CT[2].done[r]={at:'17 груд, '+(9+i%6)+':'+(15+i*3)%60,by:'Директор',comment:'Готово, фото додано'}});
CT[3].done.kos={at:'15 груд, 17:40',by:'Директор',comment:'Розбіжностей немає'};
const ctDayN=iso=>Math.round((new Date(String(iso).slice(0,10)+'T12:00:00')-new Date(YR,MI,1,12))/864e5)+1;
const ctMap=t=>({id:t.id,title:t.title,desc:t.desc||'',due:ctDayN(t.due),dueIso:t.due,by:t.by,byRole:t.byRole,target:t.target,rcp:t.rcp||[],photo:!!t.photo,urgent:!!t.urgent,created:ctDayN(t.created),done:t.done||{}});
if(window.__PROD||(window.__P&&Array.isArray(window.__P.tasks))){CT.length=0;((window.__P&&window.__P.tasks)||[]).forEach(t=>CT.push(ctMap(t)));CT.sort((a,b)=>b.created-a.created)}
const ctApi=(o,ok,fail)=>{if(!window.__API){ok&&ok({ok:true});return}window.__API(o).then(r=>{if(r&&r.ok)ok&&ok(r);else{toast('Не вдалося зберегти: '+((r&&r.err)||'помилка'));fail&&fail()}}).catch(()=>{toast('Немає звʼязку з сервером');fail&&fail()})};
const ctName=(t,r)=>t.target==='tu'?r:(store(r)||{name:r}).name;
const ctSt=(t,r)=>t.done[r]?'ok':t.due<TODAY?'bad':'wip';
const ctFor=(kind,id)=>CT.filter(t=>t.target===kind&&t.rcp.includes(id));
const ctMine=()=>CT.filter(t=>t.by===meName());
const ctDue=t=>t.due<TODAY?'<span class="r">термін минув '+ddate(t.due)+'</span>':t.due===TODAY?'<span class="a">до кінця сьогодні</span>':'до '+ddate(t.due);
function ctRow(t,r){const st=ctSt(t,r);return '<button class="ctr st-'+st+'" data-ct="'+t.id+'" data-ctr="'+esc(r)+'">'+stIco(st)+'<span class="t"><b>'+esc(t.title)+(t.urgent?' <em class="urg">терміново</em>':'')+'</b><small>від '+esc(t.by)+' · '+ctDue(t)+(t.photo?' · '+ic('cam')+'фото':'')+'</small></span><span class="pill pill-'+st+'">'+ST_L[st]+'</span></button>'}
function ctMineRow(t){const n=t.rcp.length,d=t.rcp.filter(r=>t.done[r]).length,late=t.due<TODAY?n-d:0,st=d===n?'ok':late?'bad':'wip';
 return '<button class="ctm st-'+st+'" data-ctm="'+t.id+'"><span class="t"><b>'+esc(t.title)+(t.urgent?' <em class="urg">терміново</em>':'')+'</b><small>'+(t.target==='tu'?'Для ТУ':'Для ТТ')+' · '+n+' отримувачів · '+ctDue(t)+'</small>'+stBar(t.rcp.map(r=>ctSt(t,r)))+'</span><span class="ctm-n"><b>'+d+'<small>/'+n+'</small></b>виконали</span></button>'}
function ctBlock(){
 const btn='<button class="btn pri hbt" data-a="ctNew">'+ic('plus')+'Створити задачу</button>';
 const mine=ctMine(),forMe=S.role==='tu'?ctFor('tu',meName()):[];
 const head='<div class="ctb2"><div><b>Задачі для команди</b><small>'+(S.role==='tu'?'Для своїх магазинів, інших торгових точок і ТУ':'Для ТУ або торгових точок')+'</small></div>'+btn+'</div>';
 const others=S.role==='lead'?CT.filter(t=>t.by!==meName()):[];
 const pMine='<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('lchk')+'</span><h2>Створені вами задачі</h2><span class="cbadge">'+mine.length+'</span>'+(mine.length?'':'<span class="sp"></span><span class="m">Ви ще не створили жодної задачі</span>')+'</div>'+(mine.length?'<div class="sec-b"><div class="ctl">'+mine.map(ctMineRow).join('')+'</div></div>':'')+'</section>';
 const p2=forMe.length?'<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('send')+'</span><h2>Задачі для вас від керівництва</h2><span class="cbadge">'+forMe.length+'</span></div><div class="sec-b"><div class="lrs">'+forMe.map(t=>ctRow2(t,meName())).join('')+'</div></div></section>':others.length?'<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('users')+'</span><h2>Задачі колег і ТУ</h2><span class="cbadge">'+others.length+'</span></div><div class="sec-b"><div class="ctl">'+others.map(t=>ctMineRow(t).replace('<small>','<small>від '+esc(t.by)+' · ')).join('')+'</div></div></section>':'';
 return head+p2+pMine;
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
 open(mhead2('task','Нова задача','Виберіть одержувачів і термін виконання')+'<div class="mb ctform"><div class="tabs">'+seg(['Торговим точкам','ТУ'],tg==='tu'?'ТУ':'Торговим точкам','ctT')+'</div>'+'<label class="fl">Назва задачі *<input class="inp" id="ct-t" maxlength="90" placeholder="Наприклад: перевірити цінники на акцію"></label>'+
  '<label class="fl">Опис<textarea class="inp" id="ct-d" rows="3" placeholder="Що саме зробити, як звітувати"></textarea></label>'+
  '<div class="ctrow"><label class="fl">Термін<input class="inp" type="date" id="ct-due" min="'+gnT()+'" max="'+gnAdd(90)+'" value="'+gnAdd(2)+'"></label><label class="ckl inl"><input type="checkbox" id="ct-urg"><span><b>Терміново</b></span></label><label class="ckl inl"><input type="checkbox" id="ct-ph"><span><b>Потрібне фото</b></span></label></div>'+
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
 const cell=(sid,d)=>{const l=tasksFor(d);if(!l.length)return{st:'off',txt:'Вихідний'};if(d>TODAY)return{st:'plan',txt:l.length+' завд.'};const c={ok:0,wip:0,bad:0,plan:0};l.forEach(t=>c[tState(sid,t,d)]++);const st=c.bad?'bad':c.wip?'wip':'ok';return{st,n:c.ok+'/'+l.length,txt:st==='ok'?'закрито':st==='bad'?c.bad+' не закрито':'в роботі'}};
 const W=MINE.map(s=>weekPct(s.id)),mx=Math.max(...W);
 const head=WEEK.map((d,i)=>{const past=d<=TODAY,cs=MINE.map(s=>cell(s.id,d).st),ok=cs.filter(x=>x==='ok').length;return '<th class="c'+(d===TODAY?' today':'')+'"><b>'+WD[i]+' '+DN(d)+'</b><small>'+(d===TODAY?'Сьогодні':past?ok+' з '+N+' закрито':'План')+'</small></th>'}).join('');
 const rows=MINE.map((s,k)=>{const w=W[k];return '<tr class="rc"><td><button class="twn" data-pick="'+s.id+'" data-go2="tasks"><b>'+esc(s.name)+'</b><small>'+esc(s.city)+'</small></button></td>'+WEEK.map(d=>{const c=cell(s.id,d);return '<td class="c'+(d===TODAY?' today':'')+'">'+(c.st==='off'?'<span class="m">Вихідний</span>':c.st==='plan'?'<span>'+c.txt+'</span>':'<button class="twp '+c.st+'" data-a="twCell" data-v="'+s.id+'|'+d+'" title="'+esc(s.name)+', '+ddate(d)+': '+c.txt+'">'+ic('clock')+c.n+'</button>')+'</td>'}).join('')+'<td class="c">'+(w===mx&&N>1&&w>0?'<span class="crw">'+ic('crown')+w+'%</span>':'<b>'+w+'%</b>')+'<span class="mini"><i style="width:'+w+'%"></i></span></td></tr>'}).join('');
 return '<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('cal')+'</span><h2>Виконання за тиждень</h2><span class="cbadge">'+ddate(WEEK[0])+' – '+ddate(WEEK[6])+'</span><span class="sp"></span><span class="m">Виберіть клітинку, щоб відкрити задачі за день</span></div><div class="scroll"><table class="dt dtc tw2"><thead><tr><th>Торгова точка</th>'+head+'<th class="c">Тиждень</th></tr></thead><tbody>'+rows+'</tbody></table></div><div class="tw2-l"><span class="r">'+ic('clock')+'Не закрито вчасно</span><span class="a">'+ic('clock')+'У роботі</span><span class="m">Показано виконані задачі з усіх запланованих</span></div></section>'}
function tRow(sid,t,day,showDate){const d=DONE[sid][t.key],on=!!(d&&d.done),st=tState(sid,t,day),n=phOf(sid,t.key).length;
 return '<button class="lr" data-task="'+t.key+'" data-day="'+day+'"><span class="lr-i '+st+'">'+ic(st==='ok'?'check':st==='bad'?'clock':st==='plan'?'cal':'clock')+'</span><span class="lr-t"><b>'+esc(t.t)+'</b><small>'+esc(t.d||t.grp.split(' · ')[0])+(n?' · фото '+n:'')+(d&&d.comment?' · є коментар':'')+'</small></span>'+(showDate?'<span class="lr-d">'+ddate(day)+'</span>':on&&d.at?'<span class="lr-d">'+esc(String(d.at).split(', ').pop())+'</span>':'')+pillSt(st,st==='wip'?'У роботі':null)+ic('right','chv')+'</button>'}
function ctRow2(t,r){const st=ctSt(t,r);return '<button class="lr" data-ct="'+t.id+'" data-ctr="'+esc(r)+'"><span class="lr-i '+st+'">'+ic(st==='ok'?'check':'send')+'</span><span class="lr-t"><b>'+esc(t.title)+(t.urgent?' <em class="urg">терміново</em>':'')+'</b><small>від '+esc(t.by)+(t.photo?' · потрібне фото':'')+'</small></span><span class="lr-d">'+ctDue(t)+'</span>'+pillSt(st,st==='wip'?'У роботі':null)+ic('right','chv')+'</button>'}
function vTasks(){
 if(S.role==='lead')return ctBlock();
 const rg=(p,v)=>ring(p);
 const tile=(icon,lab,val,sub,extra,act)=>'<'+(act?'button '+act:'div')+' class="sk"><div class="sk-t"><span class="sk-i">'+ic(icon)+'</span>'+lab+(act?ic('right'):'')+'</div><div class="sk-r"><div><b>'+val+'</b><small>'+sub+'</small></div>'+(extra||'')+'</div></'+(act?'button':'div')+'>';
 if(S.role==='tu'&&S.sel==='all'){
  const cards=MINE.map(s=>{const tl=tasksFor(TODAY),sts=tl.map(t=>tState(s.id,t,TODAY)),dn=sts.filter(x=>x==='ok').length,all=tl.length,p=all?Math.round(dn/all*100):0,w=weekPct(s.id);
   let late=0;WEEK.filter(x=>x<TODAY&&x>=1).forEach(d=>tasksFor(d).forEach(t=>{if(tState(s.id,t,d)==='bad')late++}));
   const tk=Object.keys(TALKS[s.id]).length,tkA=STAFF[s.id].filter(q=>q.role!=='Директор').length,st=sts.includes('bad')?'bad':sts.includes('wip')?'wip':'ok';
   return{st,p,html:'<button class="tsc" data-pick="'+s.id+'" data-go2="tasks"><div class="tsc-h"><span class="tsc-r">'+ring(p,st==='bad'?'red':'')+'<b>'+dn+'/'+all+'</b></span><div><b>'+esc(s.name)+'</b><small>'+esc(s.city)+' · до '+s.close+':00</small></div>'+ic('right','chv')+'</div><div class="tsc-m"><div><small>Тиждень</small><b>'+w+'%</b></div><div><small>Прострочено</small><b class="'+(late?'r':'')+'">'+late+'</b></div><div><small>Бесіди з ПК</small><b>'+tk+'/'+tkA+'</b></div></div></button>'}});
  const ord={bad:0,wip:1,ok:2};cards.sort((x,y)=>ord[x.st]-ord[y.st]||x.p-y.p);
  const cnt=k=>cards.filter(c=>c.st===k).length,F=S.tbF||'wip',shown=cards.filter(c=>c.st===F);
  const allT=sum(MINE,s=>dayStat(s.id,TODAY).all),allD=sum(MINE,s=>dayStat(s.id,TODAY).done),wav=Math.round(sum(MINE,s=>weekPct(s.id))/MINE.length),tks=sum(MINE,s=>Object.keys(TALKS[s.id]).length),tkA=sum(MINE,s=>STAFF[s.id].length-1);
  return '<div class="skg">'+tile('task','Сьогодні по магазинах',allD+'<small> / '+allT+'</small>','Виконано на '+ddate(TODAY),ring(allT?allD/allT*100:0))+tile('cal','За тиждень',wav+'%','Середнє з понеділка',ring(wav))+tile('alarm','Відстають сьогодні','<span class="r">'+MINE.filter(s=>{const d=dayStat(s.id,TODAY);return d.all&&d.done/d.all<.5}).length+'</span>','Виконано менше ніж 50%')+tile('chat','Бесіди з ПК',tks+'<small> / '+tkA+'</small>','Проведено за тиждень',ring(tkA?tks/tkA*100:0))+'</div>'+
   ctBlock()+tuWeek()+'<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('lchk')+'</span><h2>Задачник магазинів</h2><span class="cbadge">'+ddate(TODAY)+'</span><span class="sp"></span><div class="vp-sw2"><button class="'+(F==='bad'?'on':'')+'" data-a="tbF" data-v="bad">Не закрито · '+cnt('bad')+'</button><button class="'+(F==='wip'?'on':'')+'" data-a="tbF" data-v="wip">У роботі · '+cnt('wip')+'</button><button class="'+(F==='ok'?'on':'')+'" data-a="tbF" data-v="ok">Виконано · '+cnt('ok')+'</button></div></div><div class="sec-b">'+(shown.length?'<div class="tscg">'+shown.map(c=>c.html).join('')+'</div>':'<div class="gn-empty">Немає магазинів у цьому статусі</div>')+'</div></section>';
 }
 const sid=cur(),st=dayStat(sid,S.day),wp=weekPct(sid),mw=winOf(TODAY)>=0?MONTHLY[winOf(TODAY)]:null,mt=mw?mw.list.map((x,i)=>isDone(sid,'m'+winOf(TODAY)+'_'+i)):[],tk=Object.keys(TALKS[sid]).length,tkAll=STAFF[sid].length-1;
 const CTL=ctFor('tt',sid),isUrg=t=>!t.done[sid]&&(t.urgent||t.due<TODAY),urgCT=CTL.filter(isUrg),restCT=CTL.filter(t=>!isUrg(t)),openRest=restCT.filter(t=>!t.done[sid]).sort((a,b)=>a.due-b.due),doneCT=restCT.filter(t=>t.done[sid]);
 const lateDaily=[];if(S.day===TODAY)WEEK.filter(x=>x<TODAY&&x>=1).forEach(d=>tasksFor(d).forEach(t=>{if(tState(sid,t,d)==='bad')lateDaily.push({t,d})}));
 const urgN=urgCT.length+lateDaily.length,isT=S.day===TODAY;
 const tiles='<div class="skg">'+tile('lchk',isT?'Сьогодні':WDF[dow(S.day)],st.done+'<small> / '+st.all+'</small>',isT?WDF[dow(TODAY)]+' · '+(st.done===st.all?'усе виконано':'у роботі'):ddate(S.day))+tile('cal','Тиждень',wp+'%','Виконання з понеділка')+tile('cal','За числами',mw?mt.filter(Boolean).length+'<small> / '+mt.length+'</small>':'—',mw?(mt.every(Boolean)?'Усе виконано':'До '+ddate(mw.to)):'Зараз немає вікна')+tile('chat','Бесіди з ПК',tk+'<small> / '+tkAll+'</small>','Проведено за тиждень',ring(tkAll?tk/tkAll*100:0),'data-a="talks"')+'</div>';
 const wk='<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('cal')+'</span><h2>Виконання</h2><span class="cbadge">'+ddate(WEEK[0])+' – '+ddate(WEEK[6])+'</span></div><div class="sec-b"><div class="wkc">'+WEEK.map((d,i)=>{const l=tasksFor(d),sts=l.map(t=>tState(sid,t,d)),c={ok:0,wip:0,bad:0};sts.forEach(x=>c[x]=(c[x]||0)+1);const s2=!l.length?'off':d>TODAY?'plan':c.bad?'bad':c.wip?'wip':'ok';const sub=!l.length?'Вихідний':d>TODAY?l.length+' завдань':c.bad?c.bad+' не закрито':c.wip?c.ok+'/'+l.length+' · у роботі':'усе виконано';return '<button class="wkd st-'+s2+(d===S.day?' on':'')+'" data-a="day" data-v="'+d+'"><b>'+WD[i]+' '+DN(d)+'</b><small>'+sub+'</small></button>'}).join('')+'</div></div></section>';
 const urg=isT&&urgN?'<section class="crd sec"><div class="crd-h"><span class="ic-w r">'+ic('alarm')+'</span><h2>Термінові</h2><span class="cbadge">'+urgN+'</span><span class="sp"></span><span class="r b6">Закрийте першими</span></div><div class="sec-b"><div class="lrs">'+urgCT.sort((a,b)=>a.due-b.due).map(t=>ctRow2(t,sid)).join('')+lateDaily.map(x=>tRow(sid,x.t,x.d,1)).join('')+'</div></div></section>':'';
 const l=tasksFor(S.day),F=S.tdF||'all',stOf=t=>tState(sid,t,S.day),wipN=l.filter(t=>stOf(t)!=='ok').length,okN2=l.filter(t=>stOf(t)==='ok').length;
 let daily;
 if(!l.length)daily='<div class="gn-empty">У цей день обовʼязкових задач немає</div>';
 else if(isT){const L2=l.filter(t=>F==='all'||(F==='ok'?stOf(t)==='ok':stOf(t)!=='ok')).sort((a,b)=>(stOf(a)==='ok')-(stOf(b)==='ok'));daily='<div class="lrs">'+L2.map(t=>tRow(sid,t,S.day)).join('')+'</div>'}
 else{const op=l.filter(t=>stOf(t)!=='ok'),dn=l.filter(t=>stOf(t)==='ok');daily='<div class="lrs">'+op.map(t=>tRow(sid,t,S.day,1)).join('')+'</div>'+(dn.length?'<details class="tdd"><summary>Виконано · '+dn.length+ic('down')+'</summary><div class="lrs">'+dn.map(t=>tRow(sid,t,S.day)).join('')+'</div></details>':'')}
 const dly='<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('task')+'</span><h2>Щоденні задачі'+(isT?'':' · '+ddate(S.day))+'</h2><span class="cbadge">'+st.done+' з '+st.all+'</span>'+(isT&&l.length?'<span class="sp"></span><div class="vp-sw2"><button class="'+(F==='all'?'on':'')+'" data-a="tdF" data-v="all">Усі · '+l.length+'</button><button class="'+(F==='wip'?'on':'')+'" data-a="tdF" data-v="wip">У роботі · '+wipN+'</button><button class="'+(F==='ok'?'on':'')+'" data-a="tdF" data-v="ok">Виконано · '+okN2+'</button></div>':'')+'</div><div class="sec-b">'+daily+'</div></section>';
 const fromTU=CTL.length?'<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('send')+'</span><h2>Від ТУ та керівництва</h2><span class="cbadge">'+openRest.length+'</span></div><div class="sec-b">'+(openRest.length?'<div class="lrs">'+openRest.map(t=>ctRow2(t,sid)).join('')+'</div>':'<div class="gn-empty">Усі задачі виконано</div>')+(doneCT.length?'<details class="tdd"><summary>Виконано · '+doneCT.length+ic('down')+'</summary><div class="lrs">'+doneCT.map(t=>ctRow2(t,sid)).join('')+'</div></details>':'')+'</div></section>':'';
 const act=S.role==='tu'?'<!--ACT--><button class="btn pri hbt" data-a="ctNew1">'+ic('plus')+'Створити задачу</button><!--/ACT-->':'';
 return act+tiles+wk+urg+dly+fromTU+photoArchive(sid);
}
function phThumb(p,big){const dl=daysLeft(p);return '<button class="phx" data-ph="'+p.id+'" aria-label="Фото від '+fmtD(p.at)+'"><img src="'+p.url+'" alt=""><span class="ph-d">'+fmtD(p.at)+'</span><span class="ph-l '+(dl<=3?'r':dl<=7?'a':'')+'">'+(dl<=0?'сьогодні':'ще '+dl+' дн.')+'</span></button>'}
function photoBlock(sid,key,req){const l=phOf(sid,key);return '<div class="phb"><div class="phh"><b>Фото'+(l.length?' · '+l.length:'')+(req?' <span class="chip o">обов’язково</span>':'')+'</b><span class="note2">Зберігаються '+RET+' днів, потім видаляються автоматично</span></div>'+(l.length?'<div class="phs">'+l.map(p=>phThumb(p)).join('')+'</div>':'')+fileDrop('tfiles','image/*','Додати фото · можна кілька')+'</div>'}
function openPhoto(id){const sid=Object.keys(PHOTOS).find(k=>PHOTOS[k].some(x=>x.id===id));if(!sid)return;const p=PHOTOS[sid].find(x=>x.id===id);const dl=daysLeft(p),del=new Date(p.at+RET*DAY);
 open(mhead2('cam',esc(p.task),esc(store(sid).name)+' · '+esc(p.by)+' · '+new Date(p.at).toLocaleString('uk-UA',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).replace(', ',' об '))+'<div class="mb"><img src="'+p.url+'" alt="" class="phbig"><div class="dmt"><div><small>Видалиться</small><b class="'+(dl<=3?'r':'')+'">'+del.getDate()+' '+MONG[del.getMonth()]+'</b></div><div><small>Залишилось</small><b>'+Math.max(dl,0)+' дн.</b></div><div><small>Розмір</small><b>'+(p.size/1048576).toFixed(1).replace('.',',')+' МБ</b></div></div><div class="acts dma">'+(S.role!=='lead'?'<button class="btn lnkr" data-a="phDel" data-v="'+sid+'|'+p.id+'">'+ic('x')+'Видалити</button>':'')+'<span class="sp"></span><button class="btn sec" data-a="close">Закрити</button></div></div>');modal.classList.add('mbig')}
function photoArchive(sid){const l=[...(PHOTOS[sid]||[])].sort((a,b)=>b.at-a.at),soon=l.filter(p=>daysLeft(p)<=3).length,mb=sum(l,p=>p.size)/1048576;
 return '<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('imgs')+'</span><h2>Фотоархів завдань</h2><span class="cbadge">'+l.length+' фото · '+mb.toFixed(1).replace('.',',')+' МБ</span><span class="sp"></span><span class="m">Останні '+RET+' днів</span></div><div class="sec-b">'+(l.length?'<div class="phg">'+l.map(phTile).join('')+'</div>':'<div class="emp2"><span>'+ic('cam')+'</span><b>Фото ще немає</b><small>Фото до задач зберігаються тут '+RET+' днів.</small></div>')+(soon||(!window.__PROD&&PURGED_BY[sid])?'<div class="phn"><span>'+ic('clock')+(soon?soon+' фото буде видалено протягом трьох днів.':'')+'</span><span>Автовидалення через '+RET+' днів'+(!window.__PROD&&PURGED_BY[sid]?' · Сьогодні видалено '+PURGED_BY[sid]+' фото':'')+'</span></div>':'')+'</div></section>'}
function vPhotos(){
 const base=S.role==='lead'?STORES:MINE,regs=[...new Set(base.map(s=>s.region))];
 const per=S.phPer||'Тиждень',from=per==='Сьогодні'?new Date(YR,MI,TODAY).getTime():NOWF()-(per==='Тиждень'?7:RET)*DAY;
 let L=base;if(S.role==='lead'&&S.phReg&&S.phReg!=='Уся мережа')L=L.filter(s=>s.region===S.phReg);if(S.sel&&S.sel!=='all'&&S.role==='tu')L=L.filter(s=>s.id===S.sel);if(S.role==='lead'&&S.phStore&&S.phStore!=='all')L=L.filter(s=>s.id===S.phStore);
 const ph=sid=>(PHOTOS[sid]||[]).filter(p=>p.at>=from).sort((a,b)=>b.at-a.at);
 const all=L.flatMap(s=>ph(s.id)),withPh=L.filter(s=>ph(s.id).length).length;
 const tpt=tasksFor(TODAY).filter(t=>t.type==='photo'&&!t.win),missing=L.filter(s=>tpt.some(t=>!phOf(s.id,t.key).length));
 const soon=L.reduce((a,s)=>a+(PHOTOS[s.id]||[]).filter(p=>daysLeft(p)<=3).length,0);
 const act='<!--ACT-->'+seg(['Сьогодні','Тиждень','30 днів'],per,'phPer')+'<!--/ACT-->';
 const tile=(icon,cls,lab,val,sub,extra)=>'<div class="sk"><div class="sk-t"><span class="sk-i '+cls+'">'+ic(icon)+'</span>'+lab+'</div><div class="sk-r"><div><b class="'+cls+'">'+val+'</b><small>'+sub+'</small></div>'+(extra||'')+'</div></div>';
 const kp='<div class="skg">'+tile('cam','','Фото за період',all.length,per==='Сьогодні'?'Завантажено сьогодні':per==='Тиждень'?'За останні 7 днів':'За 30 днів')+tile('store','','Магазинів із фото',withPh+'<small> / '+L.length+'</small>','Хоча б одне фото',ring(L.length?withPh/L.length*100:0,withPh===L.length&&L.length?'grn':''))+tile('check',missing.length?'r':'g','Без фотозвіту сьогодні',missing.length,tpt.length?esc(tpt.map(t=>t.t).join(', ')):'Сьогодні фотозавдань немає')+tile('clock','a','Видаляться за 3 дні',soon,'Фото старші за 27 днів')+'</div>';
 const regSel=S.role==='lead'?'<div class="ptools" style="margin-bottom:16px">'+seg(['Уся мережа',...regs],S.phReg||'Уся мережа','phReg')+'</div>':'';
 const one=L.length===1;
 const groups=L.filter(s=>ph(s.id).length).map(s=>{const l=ph(s.id),lim=one?999:2;return '<section class="phc"><div class="phc-h"><div><b>'+esc(s.name)+'</b><small>'+esc(s.city)+(S.role==='lead'?' · '+esc(s.tu):'')+'</small></div><span>'+l.length+' фото</span></div><div class="phc-g'+(one?' all':'')+'">'+l.slice(0,lim).map(p=>{const d=new Date(p.at);return '<button class="pht" data-ph="'+p.id+'"><span class="pht-i" style="background-image:url(&quot;'+p.url+'&quot;)"><em>'+String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'</em><i>Ще '+Math.max(daysLeft(p),0)+' дн.</i></span>'+(one?'<span class="pht-t">'+esc(p.task)+'</span>':'')+'</button>'}).join('')+'</div>'+(one?'':'<button class="phc-f" data-a="phPick" data-v="'+s.id+'"><span>'+esc(l[0].task)+(l.length>2?' · ще '+(l.length-2):'')+'</span>'+ic('right')+'</button>')+'</section>'}).join('');
 const empty='<section class="crd"><div class="emp2" style="padding:80px 20px"><span>'+ic('cam')+'</span><b>'+(per==='Сьогодні'?'За сьогодні фото немає':'Фото за цей період немає')+'</b><small>'+(per==='30 днів'?'Фото до задач зʼявляться тут, щойно магазини їх завантажать.':(per==='Сьогодні'?'Спробуйте обрати тиждень або останні 30 днів.':'Спробуйте переглянути останні 30 днів.'))+'</small>'+(per!=='30 днів'?'<button class="btn sec" data-a="phPer" data-v="'+(per==='Сьогодні'?'Тиждень':'30 днів')+'" style="margin-top:14px">'+ic('cal')+'Переглянути '+(per==='Сьогодні'?'тиждень':'30 днів')+'</button>':'')+'</div></section>';
 return act+kp+regSel+(groups?'<div class="phcg'+(one?' one':'')+'">'+groups+'</div>':empty);
}
function openTask(key,day){
 const sid=cur(),t=tasksFor(day).find(x=>x.key===key);if(!t)return;const d=DONE[sid][key]||{},on=!!d.done;
 let special='';
 if(t.type==='report')special='<button class="btn sec" data-a="report">'+ic('chart')+'Відкрити звіт за минулий тиждень</button>';
 if(t.type==='talks'){open(mhead2('chat',esc(t.t),ddate(day)+' · '+(on?'Виконано':day<TODAY?'Не виконано':'До виконання'))+'<div class="mb">'+talkList(sid,key,day)+(on?'<span class="note2">Задачу закрито: '+esc(d.by||'')+' · '+esc(d.at||'')+'</span>':'')+'<div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-a="tksave" data-v="'+key+'" data-day="'+day+'">'+ic('check')+'Зберегти бесіди</button></div></div>');modal.classList.add('mbig');return}
 
 if(t.type==='edu')special='<button class="btn sec" data-go="training">'+ic('book')+'Перейти до навчання</button>';
 if(t.type==='bu')special='<div class="mini"><label class="form" style="display:grid;gap:6px;font-size:13px">Факт Б/В, шт<input class="inp" type="number" id="bu-fact" value="'+(d.extra?.fact??'')+'"></label><label class="form" style="display:grid;gap:6px;font-size:13px">Документів, шт<input class="inp" type="number" id="bu-docs" value="'+(d.extra?.docs??'')+'"></label></div><span class="note2">IMEI в документах і на пристроях звірено — відмітьте завдання виконаним.</span>';
 open(mhead2('lchk',esc(t.t),esc(t.grp)+' · '+(on?'Виконано':day<TODAY?'Не виконано':'До виконання'))+'<div class="mb">'+(t.d?'<p style="margin:0">'+esc(t.d)+'</p>':'')+special+
 photoBlock(sid,key,t.type==='photo')+'<label class="form" style="display:grid;gap:6px;font-size:13.5px;font-weight:600">Коментар<textarea class="inp" id="t-comm" rows="3" style="padding:10px 14px;resize:vertical" placeholder="Що зроблено, що знайшли">'+esc(d.comment||'')+'</textarea></label>'+
 (on?'<span class="note2">Відмітив: '+esc(d.by||'')+' · '+esc(d.at||'')+'</span>':'')+
 '<div class="acts"><button class="btn sec" data-a="tsave" data-v="'+key+'" data-day="'+day+'">Зберегти коментар</button><button class="btn '+(on?'sec':'pri')+'" data-a="tdone" data-v="'+key+'" data-day="'+day+'">'+ic(on?'left':'check')+(on?'Повернути в роботу':'Виконано')+'</button></div></div>');
}
function savePending(sid,key,title){(PENDING.tfiles||[]).forEach((f,i)=>PHOTOS[sid].push({id:sid+'u'+Date.now()+i,key,task:title||'Завдання',at:NOWF(),by:meName(),url:f.url,size:f.size||0}));delete PENDING.tfiles}
function setDone(sid,key,val,extra){const o=DONE[sid][key]||(DONE[sid][key]={});o.done=val;o.by=meName();o.at=TODAY+' '+MS+', '+new Date().toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit'});Object.assign(o,extra||{})}
function openReport(){
 const sid=cur(),s=store(sid);const r=k=>70+((k*37+sid.length*11)%45);
 const ttRows=MINE.map((x,i)=>'<tr><td data-l="ТТ"'+(x.id===sid?' style="color:var(--or2);font-weight:700"':'')+'>'+esc(x.name)+'</td><td data-l="КПІ">'+chip(r(i)+'%',r(i)>=100?'g':r(i)>=90?'a':'r')+'</td><td data-l="Послуги">'+(3.2+((i*3)%17)/10).toFixed(1).replace('.',',')+'%</td><td data-l="Смартфони">'+r(i+3)+'%</td><td data-l="Фокус">'+r(i+5)+'%</td></tr>').join('');
 const pk=STAFF[sid].slice(1).map((p,i)=>'<tr><td data-l="ПК">'+esc(p.name)+'</td><td data-l="План">'+chip(r(i+2)+'%',r(i+2)>=100?'g':r(i+2)>=90?'a':'r')+'</td><td data-l="Послуги">'+(3+((i*5)%20)/10).toFixed(1).replace('.',',')+'%</td><td data-l="Середній чек">'+(9+i*1.3).toFixed(1).replace('.',',')+' тис</td><td data-l="Співвідношення акс./смартф.">'+(0.6+i*.12).toFixed(2).replace('.',',')+'</td></tr>').join('');
 open(mhead('Аналіз тижня 8–14 '+MONTH,esc('Регіон '+s.region)+' · '+esc(s.name)+' · демо-цифри')+'<div class="mb"><div class="kv"><div>КПІ регіону<b>93%</b></div><div>Частка послуг<b>4,2%</b></div><div>Смартфони<b>91%</b></div><div>Аксесуари<b>97%</b></div><div>Фокус: захист<b>88%</b></div><div>Фокус: розстрочка<b>76%</b></div></div><b>У розрізі ТТ</b><div class="scroll"><table class="tbl stack"><thead><tr><th scope="col">ТТ</th><th scope="col">КПІ</th><th scope="col">Послуги</th><th scope="col">Смартфони</th><th scope="col">Фокус</th></tr></thead><tbody>'+ttRows+'</tbody></table></div><b>У розрізі ПК · '+esc(s.name)+'</b><div class="scroll"><table class="tbl stack"><thead><tr><th scope="col">ПК</th><th scope="col">План</th><th scope="col">Послуги</th><th scope="col">Середній чек</th><th scope="col">Акс./смартф.</th></tr></thead><tbody>'+pk+'</tbody></table></div><div class="acts"><button class="btn sec" data-a="close">Закрити</button></div></div>');
 modal.classList.add('mbig');
}
function openTalks(part){
 const sid=cur(),pn=part==null||part===''||isNaN(+part)?null:+part,list=STAFF[sid].slice(1).filter((p,i)=>pn==null||i%2===pn),done=list.filter(p=>(TALKS[sid][p.id]||{}).done).length;
 const ini=n=>n.split(' ').map(w=>w[0]).slice(0,2).join('');
 open('<div class="mh dmh"><span class="srh-i">'+ic('chat')+'</span><div><h2>Бесіди з ПК'+(pn!=null?' · день '+(pn+1):'')+'</h2><div class="sub">'+esc(store(sid).name)+' · проведено '+done+' з '+list.length+'</div></div><button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div><div class="mb"><p class="dmn">'+ic('alarm')+'Позначте співробітника, запишіть ціль і короткий коментар. Дату й час буде додано автоматично.</p>'+
  list.map(p=>{const t=TALKS[sid][p.id]||{},H=((TLOG[sid]||{})[p.id]||[]).slice(0,3);return '<div class="tkc"><div class="tkc-h"><span class="ava2">'+esc(ini(p.name))+'</span><div><b>'+esc(p.name)+'</b><small>'+esc(p.role)+'</small></div><label class="tkc-c" data-a="talkdone" data-v="'+p.id+'">'+chk(t.done,'role="checkbox" aria-checked="'+!!t.done+'"')+'Бесіду проведено</label></div><div class="tkc-f"><label>Ціль<input class="inp" id="g-'+p.id+'" placeholder="Визначте ціль на тиждень" value="'+esc(t.goal||'')+'"></label><label>Коментар<input class="inp" id="c-'+p.id+'" placeholder="Додайте підсумок бесіди" value="'+esc(t.comment||'')+'"></label></div>'+(t.comment?'<span class="bot2">'+ic('bot')+esc(botTip(t.comment))+'</span>':'')+'<div class="tkc-p"><small>'+(H.length?'Попередні бесіди':'Попередніх бесід немає')+'</small>'+H.map(e=>'<div><span>'+ddate(e.day)+' · '+esc(e.at||'')+'</span><b>'+esc(e.goal||'—')+'</b><span>'+esc(e.comment||'')+'</span></div>').join('')+'</div></div>'}).join('')+
  '<div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-a="talksave" data-v="'+(pn==null?'':pn)+'">'+ic('check')+'Зберегти бесіди</button></div></div>');
 modal.classList.add('mbig','fdm');
}

/* ================= NPS ================= */
/* реальний звіт NPS (вивантаження 01.12–17.12.2026) */
const NPSW=(window.__P.npsw||{weeks:[49,50,51],period:"",rows:[]});
const npsR=a=>a&&a[1]?Math.round((a[2]-a[4])/a[1]*1000)/10:null;
const npsSum=list=>{const t=[0,0,0,0,0];list.forEach(a=>{if(a)for(let i=1;i<5;i++)t[i]+=a[i]});t[0]=npsR(t);return t[1]?t:null};
const npsLv=v=>v==null?'plan':v>=95?'ok':v>=90?'wip':'bad';
const npsP=v=>v==null?'—':(Math.round(v*10)/10).toLocaleString('uk-UA')+'%';
function npsReport(){
 const W=NPSW.weeks,mode=S.npsW||'Усього',wi=mode==='Усього'?-1:W.indexOf(+mode.replace('Тиждень ',''));
 let rows=NPSW.rows;if(S.role==='tu')rows=rows.filter(r=>r.sid);const one=S.role==='tu'&&S.sel!=='all';if(one)rows=rows.filter(r=>r.sid===S.sel);if(S.role==='store')rows=rows.filter(r=>r.sid===S.me);
 const val=r=>wi<0?r.t:r.w[wi];
 const nameOf=r=>r.sid?store(r.sid).name:r.a,cityOf=r=>r.sid?store(r.sid).city:r.c;
 const tot=npsSum(rows.map(val)),so=S.npsSort||'За NPS';
 let L=rows.map(r=>({r,v:val(r)})).filter(x=>x.v);
 const key=x=>so==='За детракторами'?-x.v[4]:so==='За кількістю оцінок'?x.v[1]:x.v[0];
 L.sort((x,y)=>so==='За детракторами'?y.v[4]-x.v[4]||x.v[0]-y.v[0]:so==='За кількістю оцінок'?y.v[1]-x.v[1]:y.v[0]-x.v[0]||y.v[1]-x.v[1]);
 let place=0,last=null;const pl=L.map((x,i)=>{const k=so==='За NPS'?r1(x.v[0]):so==='За кількістю оцінок'?x.v[1]:x.v[4]*1000-r1(x.v[0]);if(k!==last){place=i+1;last=k}return place});
 const pc=(n)=>tot&&tot[1]?Math.round(n/tot[1]*100):0;
 const tile=(icon,cls,l,v,sub)=>'<div class="sk nt"><div class="sk-t"><span class="sk-i '+cls+'">'+ic(icon)+'</span>'+l+'</div><div class="sk-r"><div><b class="'+cls+'">'+v+'</b><small>'+sub+'</small></div></div></div>';
 const head=tot?'<div class="ntop"><div class="ovh nh"><div class="ovh-l"><span class="ovh-t">NPS</span><div class="ovh-v">'+npsP(tot[0])+'</div><div class="ovh-s0">'+(wi<0?NPSW.period:'Тиждень '+W[wi])+'</div></div><div class="ovh-g">'+vpGauge(Math.max(0,tot[0]))+'</div></div>'+tile('chat','','Оцінок',nf.format(tot[1]),'Позначені замовлення')+tile('check','g','Промоутери',tot[2],pc(tot[2])+'% · оцінки 9–10')+tile('alarm','a','Нейтрали',tot[3],pc(tot[3])+'% · оцінки 7–8')+tile('tdown','r','Детрактори',tot[4],pc(tot[4])+'% · оцінки 0–6')+'</div>':'<div class="emp2"><b>Немає оцінок за цей період</b></div>';
 const body=L.length?'<div class="scroll"><table class="dt dtc npt2"><thead><tr><th class="c">№</th><th>Торгова точка</th><th class="c">Промоутери</th><th class="c">Нейтрали</th><th class="c">Детрактори</th><th class="c">Оцінок</th><th class="c">NPS</th></tr></thead><tbody>'+L.map((x,i)=>{const v=x.v,st=npsLv(v[0]),p=pl[i],med=p<=3&&L.length>1&&so==='За NPS',pk=x.r.sid&&S.role==='tu'?' data-pick="'+x.r.sid+'" tabindex="0"':'';
  return '<tr class="rc'+(med?' m'+p:'')+'"'+pk+'><td class="c">'+(med?'<span class="medal m'+p+'">'+p+'</span>':'<span class="rkn">'+p+'</span>')+'</td><td><b>'+esc(nameOf(x.r))+'</b><small>'+esc(cityOf(x.r))+(x.r.sid&&S.role==='lead'?' · '+esc(store(x.r.sid).tu):'')+'</small></td><td class="c g"><b>'+(v[2]||'—')+'</b></td><td class="c a"><b>'+(v[3]||'—')+'</b></td><td class="c r"><b>'+(v[4]||'—')+'</b></td><td class="c"><b>'+v[1]+'</b></td><td class="c"><span class="pl '+({ok:'ok',wip:'wip',bad:'bad'}[st]||'mut')+'">'+npsP(v[0])+'</span></td></tr>'}).join('')+'</tbody></table></div>':'<div class="gn-empty" style="padding:20px">Немає оцінок за цей тиждень</div>';
 return head+'<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('star')+'</span><h2>NPS по магазинах</h2><span class="cbadge">'+L.length+'</span><span class="sp"></span>'+seg(['Усього',...W.map(w=>'Тиждень '+w)],mode,'npsW')+'</div><div class="nps-t">'+seg(['За NPS','За детракторами','За кількістю оцінок'],so,'npsSort')+'<span class="sp"></span>'+(one?'<button class="btn sec ldb" data-a="finBack">'+ic('store')+'Показати всі ТТ</button>':'<span class="m">'+ic('trophy')+'Однаковий NPS — спільне місце</span>')+'</div>'+body+'<div class="nps-f"><span>'+ic('alarm')+'NPS = (промоутери − детрактори) / усі оцінки × 100%.</span><span class="sp"></span><span class="pl ok">95% і вище</span><span class="pl wip">90–94,9%</span><span class="pl bad">Менше 90%</span></div></section>';
}
function vNps(){
 const L=scoped(),all=L.flatMap(s=>NPS[s.id].map(x=>({...x,sid:s.id})));
 if(window.__PROD)return npsReport()+'<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('chat')+'</span><h2>Оцінки клієнтів</h2></div><div class="emp2"><span>'+ic('chat')+'</span><b>Відгуки клієнтів ще не підключено</b><small>Коментарі та низькі оцінки зʼявляться тут після підключення бота NPS.</small></div></section>';
 const open_=all.filter(x=>x.score<=6&&x.st!=='Опрацьована').length,F=S.npsF||'Усі';
 let list=all;if(F==='Низькі 0–6')list=all.filter(x=>x.score<=6);if(F==='Не опрацьовані')list=all.filter(x=>x.score<=6&&x.st!=='Опрацьована');
 list=list.sort((a,b)=>(b.score<=6&&b.st!=='Опрацьована')-(a.score<=6&&a.st!=='Опрацьована')||b.day-a.day).slice(0,40);
 const ban=open_?'<div class="nban"><span class="srh-i">'+ic('chat')+'</span><div><b>'+open_+' низьк'+(open_===1?'а оцінка чекає':'их оцінок чекають')+' на дзвінок</b><small>Термін опрацювання оцінок від 0 до 6 — 24 години.</small></div><button class="btn pri" data-a="npsF" data-v="Не опрацьовані">'+ic('chat')+'Опрацювати</button></div>':'<div class="nban ok"><span class="srh-i">'+ic('check')+'</span><div><b>Усі низькі оцінки опрацьовано</b><small>Термін опрацювання оцінок від 0 до 6 — 24 години.</small></div></div>';
 return npsReport()+ban+'<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('chat')+'</span><h2>Оцінки клієнтів</h2><span class="cbadge">'+list.length+'</span><span class="sp"></span>'+seg(['Усі','Низькі 0–6','Не опрацьовані'],F,'npsF')+'</div><div class="scroll"><table class="dt nrv"><thead><tr><th class="c">Оцінка</th><th>Коментар</th><th>Магазин</th><th>Продавець</th><th class="c">Дата</th><th class="c">Статус</th><th></th></tr></thead><tbody>'+list.map(x=>{const c=x.score>=9?'ok':x.score>=7?'wip':'bad';return '<tr data-nps="'+x.id+'" tabindex="0"><td class="c"><span class="pl '+c+' sc">'+x.score+'</span></td><td><b>'+esc(x.text)+'</b></td><td class="m">'+esc(store(x.sid).name)+'</td><td class="m">'+esc(x.seller)+'</td><td class="c m">'+ddate(x.day).replace(/(\S+) (\S{4})\S*/,'$1 $2.')+'</td><td class="c">'+(x.score<=6?(x.st==='Опрацьована'?'<span class="pl ok">Опрацьована</span>':'<span class="pl wip">Нова</span>'):'<span class="dash">—</span>')+'</td><td class="c chev">'+ic('right')+'</td></tr>'}).join('')+'</tbody></table></div></section>';
}
function openNps(id){
 const sid=id.split('~')[0],x=NPS[sid].find(r=>r.id===id);
 open('<div class="mh dmh"><span class="srh-i">'+ic('chat')+'</span><div><h2>Оцінка '+x.score+' з 10</h2><div class="sub">'+esc(store(sid).name)+' · '+ddate(x.day)+' · '+esc(x.seller)+'</div></div><button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div><div class="mb"><div class="nq">«'+esc(x.text)+'»</div>'+(x.score<=6?(x.st==='Опрацьована'?'<div class="nq ok">'+ic('check')+'Опрацьовано'+(x.result?': '+esc(x.result):'')+'</div><div class="acts"><button class="btn sec" data-a="close">Закрити</button></div>':'<label class="form fl">Результат опрацювання<select class="sel" id="n-res"><option>Зв’язалися</option><option>Зв’язалися, проблему вирішено</option><option>Зв’язалися, клієнт незадоволений</option><option>Не додзвонилися</option><option>Запропонували компенсацію</option></select></label><label class="form fl">Коментар<textarea class="inp" id="n-comm" rows="3" placeholder="Що вдалося з’ясувати під час розмови?">'+esc(x.result||'')+'</textarea></label><div class="acts"><button class="btn sec" data-a="close">Закрити</button><button class="btn pri" data-a="npsdone" data-v="'+id+'">'+ic('check')+'Відмітити опрацьованою</button></div>'):'<div class="acts"><button class="btn sec" data-a="close">Закрити</button></div>')+'</div>');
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
const visKey=v=>dk(new Date(YR,MI,v.day));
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
 open(mhead('Не заплановано · '+L.reduce((a,x)=>a+x.ds.length,0),esc(s.name)+' · клітинки без зміни')+'<div class="mb"><div class="sday-l">'+(L.length?L.map(x=>'<div class="sday-r"><b>'+esc(x.p.name)+'</b><small>'+esc(x.p.role)+'</small><span class="sday-m">'+x.ds.slice(0,6).map(d=>d.getDate()).join(', ')+(x.ds.length>6?'…':'')+' '+MS+'</span></div>').join(''):'<div class="empty">Період повністю заповнено</div>')+'</div><div class="acts"><button class="btn sec" data-a="close">Закрити</button>'+(L.length?'<button class="btn sec" data-a="scBrush">'+ic('edit')+'Заповнити пензлем</button><button class="btn pri" data-a="tplOpen">'+ic('cal')+'Заповнити за шаблоном</button>':'')+'</div></div>')}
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
 const act='<!--ACT-->'+seg(['Тиждень','Місяць'],per,'penP')+'<!--/ACT-->';
 const tile=(icon,cls,lab,val,sub)=>'<div class="sk"><div class="sk-t"><span class="sk-i '+cls+'">'+ic(icon)+'</span>'+lab+'</div><div class="sk-r"><div><b class="'+cls+'">'+val+'</b><small>'+sub+'</small></div></div></div>';
 const kp='<div class="skg">'+tile('shield',tot?'r':'g','Штрафні бали',tot,per==='Тиждень'?'За поточний тиждень':'За '+MNOM[MI])+tile('task','','Порушення',E.length,'Записи у боті')+tile('users','','Працівники з балами',ppl.length,multi?'У '+new Set(ppl.map(x=>x.sid)).size+' магазинах':'У магазині')+tile('alarm',red?'r':'g','Червона зона',red,'Від '+PEN_RED+' балів за місяць')+'</div>';
 const src='<p class="dmn">'+ic('bot')+'Демодані Telegram-бота. Після підключення таблиці бота тут з’являться фактичні нарахування.</p>';
 const ini=n=>String(n).split(' ').map(w=>w[0]).slice(0,2).join('');
 const lvc=v=>v>=PEN_RED?'bad':v>=5?'wip':'ok';
 const rows=ppl.length?'<div class="scroll"><table class="dt pnt"><thead><tr><th class="c">№</th><th>Співробітник</th>'+(multi?'<th>Магазин</th>':'')+'<th>Причина</th><th class="c">Останнє</th><th class="c">Порушень</th><th class="c">Бали</th><th></th></tr></thead><tbody>'+ppl.map((x,i)=>{const tr=Object.entries(x.R).sort((a,b)=>b[1]-a[1])[0];return '<tr data-a="penP1" data-v="'+x.k+'" tabindex="0"><td class="c rkn">'+(i+1)+'</td><td><span class="stc"><span class="ava2">'+esc(ini(x.name))+'</span><span><b>'+esc(x.name)+'</b><small>'+esc(x.role)+'</small></span></span></td>'+(multi?'<td class="m">'+esc(store(x.sid).name)+'</td>':'')+'<td>'+esc(tr[0])+'</td><td class="c m nw">'+x.last.d+' '+MS+'.</td><td class="c"><b>'+x.n+'</b></td><td class="c"><span class="pl '+lvc(x.pts)+' sc">'+x.pts+'</span></td><td class="c chev">'+ic('right')+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="gn-empty" style="padding:20px">За цей період штрафних балів немає</div>';
 const rating='<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('lchk')+'</span><h2>Рейтинг штрафних балів</h2><span class="cbadge">'+ppl.length+'</span><span class="sp"></span><div class="vp-sw2">'+['Усі','Директори','Адміни','ПК'].map(x=>'<button class="'+(x===g?'on':'')+'" data-a="penG" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>'+rows+'</section>';
 let byS='';if(multi){const SS=scoped().map(st=>{const e=E.filter(x=>x.sid===st.id);return{st,pts:e.reduce((a,x)=>a+x.pts,0),n:e.length,pp:new Set(e.map(x=>x.pid)).size}}).sort((a,b)=>b.pts-a.pts),smx=Math.max(1,...SS.map(x=>x.pts));
  byS='<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('store')+'</span><h2>За магазинами</h2><span class="cbadge">'+SS.length+'</span></div><div class="scroll"><table class="dt pnt2"><thead><tr><th>Магазин</th><th class="c">Порушень</th><th class="c">Людей</th><th>Балів</th></tr></thead><tbody>'+SS.map(x=>'<tr '+(S.role==='tu'?'data-pick="'+x.st.id+'"':'data-a="penSt" data-v="'+x.st.id+'"')+' tabindex="0"><td><b>'+esc(x.st.name)+'</b></td><td class="c">'+x.n+'</td><td class="c">'+x.pp+'</td><td><span class="pbv"><span class="pb"><i style="width:'+(x.pts/smx*100)+'%"></i></span><b>'+x.pts+'</b></span></td></tr>').join('')+'</tbody></table></div></section>'}
 const why='<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('chart')+'</span><h2>Причини</h2><span class="cbadge">'+rs.length+'</span></div>'+(rs.length?'<div class="scroll"><table class="dt pnt2"><thead><tr><th>Порушення</th><th class="c">Кількість</th><th>Балів</th></tr></thead><tbody>'+rs.map(([r,v])=>'<tr><td>'+esc(r)+'</td><td class="c m">'+v.n+'×</td><td><span class="pbv"><span class="pb"><i style="width:'+(v.pts/rmx*100)+'%"></i></span><b>'+v.pts+'</b></span></td></tr>').join('')+'</tbody></table></div><p class="dmn" style="padding:0 22px 14px">'+ic('alarm')+'За кількістю балів за період</p>':'<div class="gn-empty" style="padding:20px">Немає</div>')+'</section>';
 const feed='<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('bot')+'</span><h2>Стрічка з бота</h2><span class="cbadge">'+Math.min(14,E.length)+' останніх записів</span></div>'+(E.length?'<div class="scroll"><table class="dt pnt2"><thead><tr><th>Дата і час</th><th>Працівник</th>'+(multi?'<th>Магазин</th>':'')+'<th>Причина</th><th>Хто поставив</th><th class="c">Бали</th></tr></thead><tbody>'+E.slice(0,14).map(e=>'<tr><td class="m">'+e.d+' '+MS+'. · '+e.t+'</td><td><b>'+esc(e.name)+'</b></td>'+(multi?'<td class="m">'+esc(store(e.sid).name)+'</td>':'')+'<td>'+esc(e.reason)+'</td><td class="m">'+esc(e.by)+'</td><td class="c"><span class="pl '+(e.pts>=5?'wip':'mut')+' sc">+'+e.pts+'</span></td></tr>').join('')+'</tbody></table></div>':'<div class="gn-empty" style="padding:20px">Немає записів</div>')+'</section>';
 return act+src+kp+rating+'<div class="pgrid">'+(byS||'')+why+'</div>'+feed+'<div class="nps-f" style="border:0;padding:12px 0"><span class="pl ok">0–4 бали</span><span class="pl wip">5–9 балів</span><span class="pl bad">'+PEN_RED+' і більше</span><span>Поріг червоної зони визначено за місяць.</span></div>'}
function penPerson(k){const[sid,pid]=k.split('|'),L=penAll().filter(e=>e.sid===sid&&e.pid===pid),p=STAFF[sid].find(x=>x.id===pid),t=L.reduce((a,e)=>a+e.pts,0),w=L.filter(e=>e.d>=FWEEKS[FWEEKS.length-1].from).reduce((a,e)=>a+e.pts,0);
 const pl=n=>n+' '+(n%10===1&&n%100!==11?'бал':n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'бали':'балів');
 open(mhead2('shield',esc(p?p.name:L[0].name),esc((p||L[0]).role)+' · '+esc(store(sid).name))+'<div class="mb"><div class="dmt st4"><div><small>За '+MNOM[MI]+'</small><b class="'+(t>=PEN_RED?'r':t>=5?'a':'')+'">'+pl(t)+'</b></div><div><small>За тиждень</small><b>'+pl(w)+'</b></div><div><small>Порушення</small><b>'+L.length+'</b></div><div><small>До червоної зони</small><b>'+(t>=PEN_RED?'вже':pl(PEN_RED-t))+'</b></div></div><h3 class="dmh3">Історія з бота</h3><div class="lrs">'+L.map(e=>'<div class="lr"><span class="pl '+(e.pts>=5?'wip':'mut')+' sc">+'+e.pts+'</span><span class="lr-t"><b>'+esc(e.reason)+'</b><small>'+esc(e.by)+'</small></span><span class="lr-d">'+ddate(e.d)+' · '+e.t+'</span></div>').join('')+'</div><div class="acts dma"><span class="sp"></span><button class="btn sec" data-a="close">Закрити</button>'+(p?'<button class="btn pri" data-person="'+sid+'|'+pid+'">'+ic('users')+'Картка співробітника</button>':'')+'</div></div>')}

/* ---- Новий дизайн: перемикач магазинів, сторінка магазину ---- */
function stDrop(){const L=S.role==='lead'?STORES:MINE,cs=S.view==='store'?S.sel:S.sel,name=cs==='all'||!store(cs)?'Усі магазини':store(cs).name;
 return '<div class="sdw"><button class="hdd" data-a="stDrop" aria-haspopup="listbox">'+ic('store')+'<span>'+esc(name)+'</span>'+ic('down')+'</button><div class="sdm" role="listbox">'+(S.view==='store'?'':'<button class="'+(cs==='all'?'on':'')+'" data-a="stPick" data-v="all">'+ic('grid')+'<span>Усі магазини</span>'+(cs==='all'?ic('check'):'')+'</button>')+L.map(x=>'<button class="'+(cs===x.id?'on':'')+'" data-a="stPick" data-v="'+x.id+'">'+ic('store')+'<span>'+esc(x.name)+'</span>'+(cs===x.id?ic('check'):'')+'</button>').join('')+'</div></div>'}
function ring(p,cls){const r=16,c=2*Math.PI*r,v=Math.max(0,Math.min(100,p||0));return '<svg class="ring '+(cls||'')+'" viewBox="0 0 40 40"><circle cx="20" cy="20" r="'+r+'" class="rb"/><circle cx="20" cy="20" r="'+r+'" class="rf" stroke-dasharray="'+(c*v/100)+' '+c+'" transform="rotate(-90 20 20)"/></svg>'}
const pillSt=(st,t)=>'<span class="pl '+({ok:'ok',wip:'wip',bad:'bad',plan:'mut'}[st]||st)+'">'+esc(t||ST_L[st]||st)+'</span>';
function vStore(){const sid=S.sel;if(!store(sid)){S.view=NAV[S.role][0][0];return views[S.view]()}
 const st=store(sid),d=dayStat(sid,TODAY),wk=weekPct(sid),lv=lastVisit(sid),nrow=NPSW.rows.find(r=>r.sid===sid),nps=nrow&&nrow.t?nrow.t[0]:null,det=nrow&&nrow.t?nrow.t[4]:0,tr=trPct(sid);
 const tile=(icon,lab,val,sub,extra,go)=>'<'+(go?'button data-a="stTab" data-v="'+go+'"':'div')+' class="sk"><div class="sk-t"><span class="sk-i">'+ic(icon)+'</span>'+lab+(go?ic('right'):'')+'</div><div class="sk-r"><div><b>'+val+'</b><small>'+sub+'</small></div>'+(extra||'')+'</div></'+(go?'button':'div')+'>';
 const tiles='<div class="skg">'+tile('task','Задачі сьогодні',d.done+' / '+d.all,wk+'% за тиждень',ring(d.all?d.done/d.all*100:0))+tile('star','NPS',nps!=null?npsP(nps):'—',nps!=null?det+' '+(det===1?'детрактор':'детракторів'):'немає оцінок','',null)+(window.__PROD?'':tile('grad','Навчання',tr+'%','Команда магазину',ring(tr)))+tile('pin','Візит ТУ',lv?ddate(lv):'—',lv?esc(st.tu):'Ще не було візиту','',null)+'</div>';
 const tab=S.stTab||'Задачник',tabs=['Задачник','Фото','NPS','Графік'];
 let body='';
 if(tab==='Задачник'){
  const tl=tasksFor(TODAY),rows=tl.map(t=>{const x=tState(sid,t,TODAY);return '<button class="lr" data-sctask="'+sid+'|'+t.key+'|'+TODAY+'"><span class="lr-i '+x+'">'+ic(x==='ok'?'check':x==='bad'?'alarm':'clock')+'</span><span class="lr-t"><b>'+esc(t.t)+'</b><small>'+esc(t.d||t.grp.split(' · ')[0])+'</small></span>'+pillSt(x)+ic('right','chv')+'</button>'}).join('');
  const late=[];WEEK.filter(x=>x<TODAY&&x>=1).forEach(day=>tasksFor(day).forEach(t=>{if(tState(sid,t,day)==='bad')late.push({t,day})}));
  const lrows=late.map(({t,day})=>'<button class="lr" data-sctask="'+sid+'|'+t.key+'|'+day+'"><span class="lr-i bad">'+ic('clock')+'</span><span class="lr-t"><b>'+esc(t.t)+'</b><small>'+esc(t.d||t.grp.split(' · ')[0])+'</small></span><span class="lr-d">'+ddate(day)+'</span>'+pillSt('bad')+ic('right','chv')+'</button>').join('');
  const ph=(PHOTOS[sid]||[]).slice().sort((a,b)=>b.at-a.at).slice(0,8);
  const team=STAFF[sid].map(pp=>{const x=shAt(sid,pp.id,TK);const ini=pp.name.split(' ').map(w=>w[0]).slice(0,2).join('');return '<button class="lr" data-person="'+sid+'|'+pp.id+'"><span class="ava2">'+esc(ini)+'</span><span class="lr-t"><b>'+esc(pp.name)+'</b></span><span class="lr-m">'+esc(pp.role)+'</span>'+(x&&x.t==='work'?'<span class="pl ok">'+x.from+'–'+x.to+'</span>':'<span class="pl mut">'+(x?({off:'Вихідний',vac:'Відпустка',sick:'Лікарняний'}[x.t]||'—'):'Не заплановано')+'</span>')+ic('right','chv')+'</button>'}).join('');
  const onShift=STAFF[sid].filter(pp=>(shAt(sid,pp.id,TK)||{}).t==='work').length;
  body=sec('lchk','Завдання сьогодні',d.done+' із '+d.all,'<div class="lrs">'+(rows||'<div class="gn-empty">Сьогодні завдань немає</div>')+'</div>')+
   (late.length?sec('clock','Не закрито цього тижня',late.length,'<div class="lrs">'+lrows+'</div>','r'):'')+
   (window.__PROD?'':sec('megaphone','Маркетинг',MT.length,'<div class="lrs">'+MT.map(t=>{const m=MR[t.id][sid],c=m.st==='Прийнято'?'ok':m.st==='На перевірці'?'wip':'bad';return '<button class="lr mk" data-mrev="'+t.id+'|'+sid+'"><span class="lr-t"><b>'+esc(t.title)+'</b></span><span class="lr-m">'+esc(t.author)+'</span><span class="lr-m">Термін '+ddate(t.deadline)+'</span><span class="pl '+c+'">'+esc(m.st)+'</span>'+ic('right','chv')+'</button>'}).join('')+'</div>'))+
   sec('imgs','Останні фото завдань',ph.length,ph.length?'<div class="phg">'+ph.map(phTile).join('')+'</div>':'<div class="gn-empty">Фото ще немає</div>')+
   sec('users','Команда','На зміні '+onShift+' з '+STAFF[sid].length,'<div class="lrs">'+team+'</div>');
 }else if(tab==='Фото'){const ph=(PHOTOS[sid]||[]).slice().sort((a,b)=>b.at-a.at);body=sec('imgs','Фото завдань · 30 днів',ph.length,ph.length?'<div class="phg">'+ph.map(phTile).join('')+'</div>':'<div class="gn-empty">Фото ще немає</div>')}
 else if(tab==='NPS'){body=sec('star','NPS магазину',nps!=null?npsP(nps):'—',nrow&&nrow.t?'<div class="npsm"><div><small>Промоутери</small><b class="g">'+nrow.t[2]+'</b></div><div><small>Нейтрали</small><b class="a">'+nrow.t[3]+'</b></div><div><small>Детрактори</small><b class="r">'+nrow.t[4]+'</b></div><div><small>Усього оцінок</small><b>'+nrow.t[1]+'</b></div></div>':'<div class="gn-empty">Немає оцінок за період</div>')+'<div style="margin-top:12px"><button class="btn sec" data-a="stGo" data-v="nps">'+ic('star')+'Відкрити NPS магазину</button></div>'}
 else{const days=Array.from({length:7},(_,i)=>addD(monday(D0),i));body=sec('cal','Графік цього тижня',STAFF[sid].length+' осіб','<div class="scroll"><table class="dt sg"><thead><tr><th>Працівник</th>'+days.map(dd=>'<th class="c'+(dk(dd)===TK?' today':'')+'">'+WD[(dd.getDay()+6)%7]+' '+dd.getDate()+'</th>').join('')+'</tr></thead><tbody>'+STAFF[sid].map(pp=>'<tr><td><b>'+esc(pp.name)+'</b><small style="display:block;color:var(--muted)">'+esc(pp.role)+'</small></td>'+days.map(dd=>{const x=shAt(sid,pp.id,dk(dd));return '<td class="c">'+(x&&x.t==='work'?'<span class="pl ok">'+x.from+'–'+x.to+'</span>':x?'<span class="pl mut">'+({off:'Вих.',vac:'Відп.',sick:'Лік.'}[x.t]||'—')+'</span>':'<span class="dash">—</span>')+'</td>'}).join('')+'</tr>').join('')+'</tbody></table></div><div style="margin-top:12px"><button class="btn sec" data-a="stGo" data-v="staff">'+ic('cal')+'Редагувати графік</button></div>')}
 return tiles+'<div class="fin-tabs">'+seg(tabs,tab,'stTab')+'</div>'+body;
}
function sec(icon,title,badge,body,cls){return '<section class="crd sec"><div class="crd-h"><span class="ic-w '+(cls||'o')+'">'+ic(icon)+'</span><h2>'+title+'</h2>'+(badge!=null&&badge!==''?'<span class="cbadge">'+badge+'</span>':'')+'</div><div class="sec-b">'+body+'</div></section>'}
function phTile(p){const dl=daysLeft(p),d=new Date(p.at);return '<button class="pht" data-ph="'+p.id+'"><span class="pht-i" style="background-image:url(&quot;'+p.url+'&quot;)"><em>'+String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'</em><i>Ще '+Math.max(dl,0)+' дн.</i></span><span class="pht-t">'+esc(p.task)+'</span></button>'}
function vStaff(){
 const days=periodDays(),m=S.schMode==='Місяць',keys=days.map(dk);
 const dcls=(d,i)=>(keys[i]===TK?' td':'')+((d.getDay()+6)%7>=5?' we':'');
 const label=m?MON[S.schMonth.getMonth()][0].toUpperCase()+MON[S.schMonth.getMonth()].slice(1)+' '+S.schMonth.getFullYear():days[0].getDate()+' '+MONG[days[0].getMonth()]+' – '+days[6].getDate()+' '+MONG[days[6].getMonth()];
 const tools='<div class="ptools">'+seg(['Тиждень','Місяць'],S.schMode,'schMode')+'<button class="ibtn" data-a="schPrev" aria-label="Попередній період">'+ic('left')+'</button><b style="min-width:150px;text-align:center">'+label+'</b><button class="ibtn" data-a="schNext" aria-label="Наступний період">'+ic('right')+'</button><button class="btn sec" data-a="schToday">Сьогодні</button></div>';
 const head0=first=>'<tr><th scope="col" class="sc-name">'+first+'</th>'+days.map((d,i)=>'<th scope="col" class="sc-day'+dcls(d,i)+'"><span>'+WDS[(d.getDay()+6)%7]+'</span><b>'+d.getDate()+'</b>'+(keys[i]===TK?'<em>сьогодні</em>':'')+'</th>').join('')+'<th scope="col" class="sc-tot">Разом</th></tr>';
 if(S.role==='tu'&&S.sel==='all'){
  const vRows=MINE.map(st=>{const n=keys.reduce((a,k)=>a+visOn(st.id,k).length,0),l=lastVis(st.id),ago=l?TODAY-l:null;return '<tr><th scope="row" class="sc-name"><button class="sc-who" data-scard="'+st.id+'"><span class="ava">'+ic('shop')+'</span><span><b>'+esc(st.name)+'</b><small>'+st.city+'</small></span></button></th>'+keys.map((k,i)=>'<td class="sc-cell'+dcls(days[i],i)+'">'+visCell(st.id,k,m)+'</td>').join('')+'<td class="sc-tot"><b>'+n+'</b><small>'+(ago===null?'<span class="r">у '+MLOC[MI]+' не було</span>':'<span class="'+(ago>=14?'r':ago>=7?'a':'g')+'">'+ago+' дн. тому</span>')+'</small></td></tr>'}).join('');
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
 open(mhead2('cal',esc(p.name),WDF[(d.getDay()+6)%7]+', '+d.getDate()+' '+MONG[d.getMonth()]+' · '+esc(s.name))+'<form class="mb form" id="cf" data-pid="'+pid+'" data-key="'+key+'"><div class="seg" role="radiogroup" style="flex-wrap:wrap">'+[['work','Зміна'],['off','Вихідний'],['vac','Відпустка'],['sick','Лікарняний'],['none','Не заплановано']].map(([v,l])=>'<label style="display:inline-flex"><input type="radio" name="t" value="'+v+'" '+(t===v||(!x.t&&v==='work')?'checked':'')+' style="position:absolute;opacity:0"><span class="segb">'+l+'</span></label>').join('')+'</div><div class="mini"><label>З<input class="inp" type="time" name="from" id="cf-from" value="'+(x.from||h.from)+'"></label><label>До<input class="inp" type="time" name="to" id="cf-to" value="'+(x.to||h.to)+'"></label></div><label>Повторити на тому ж дні тижня<select class="sel" name="rep" id="cf-rep"><option value="0">Тільки цей день</option><option value="1">+1 тиждень</option><option value="3">+3 тижні</option><option value="7">+7 тижнів</option></select></label><div class="acts"><button type="button" class="btn sec" data-a="close">Скасувати</button><button class="btn pri" type="submit">'+ic('check')+'Зберегти</button></div></form>');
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
 const V=[...VISITS].sort((a,b)=>b.day-a.day||String(b.from).localeCompare(String(a.from))),cov=new Set(VISITS.map(v=>v.sid)).size,mins=VISITS.reduce((a,v)=>a+Math.max(0,(+v.to.slice(0,2)*60+ +v.to.slice(3))-(+v.from.slice(0,2)*60+ +v.from.slice(3))),0),no14=MINE.filter(s=>!last(s.id)||TODAY-last(s.id)>=14).length,lv=V[0];
 const tile=(icon,cls,lab,val,sub,extra)=>'<div class="sk"><div class="sk-t"><span class="sk-i">'+ic(icon)+'</span>'+lab+'</div><div class="sk-r"><div><b class="'+cls+'">'+val+'</b><small>'+sub+'</small></div>'+(extra||'')+'</div></div>';
 const act='<!--ACT--><button class="btn pri hbt" data-a="vnew">'+ic('pin')+'Відмітити візит</button><!--/ACT-->';
 const kp='<div class="skg">'+tile('pin','','Візити у '+MLOC[MI],VISITS.length,'У '+cov+' з '+MINE.length+' магазинів',ring(MINE.length?cov/MINE.length*100:0))+tile('alarm',no14?'r':'','Без візиту 14+ днів',no14,'Заплануйте відвідування')+tile('clock','','Час у магазинах',Math.floor(mins/60)+' год '+(mins%60)+' хв','За місяць')+tile('cal','','Останній візит',lv?ddate(lv.day):'—',lv?esc(store(lv.sid).name):'Ще не було візитів')+'</div>';
 const jr='<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('pin')+'</span><h2>Журнал візитів</h2><span class="cbadge">'+V.length+'</span></div><div class="sec-b">'+(V.length?'<div class="vtl">'+V.map((v,k)=>'<button class="vti'+(k===0?' on':'')+'" data-visit="'+VISITS.indexOf(v)+'"><i></i><div><div class="vti-h"><b>'+esc(store(v.sid).name)+'</b><span>'+ddate(v.day)+' · '+esc(v.from)+'–'+esc(v.to)+'</span></div><span class="vti-g">'+esc(v.goal)+'</span><small>'+esc(v.result)+'</small></div>'+ic('right','chv')+'</button>').join('')+'</div>':'<div class="emp2"><span>'+ic('pin')+'</span><b>Ще немає візитів</b><small>Натисніть «Відмітити візит», коли будете в магазині.</small></div>')+'</div></section>';
 const cv='<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('store')+'</span><h2>Покриття магазинів</h2><span class="cbadge">'+cov+' / '+MINE.length+'</span></div><div class="sec-b"><div class="cvl">'+MINE.map(s=>{const d=last(s.id),ago=d?TODAY-d:null;return '<button class="cvi" data-scard="'+s.id+'"><div><b>'+esc(s.name)+'</b><small>'+(d?'Останній візит '+ddate(d):'У '+MLOC[MI]+' не було')+'</small></div><span class="pl '+(ago==null||ago>=14?'bad':'mut')+'">'+(ago==null?'Немає':ago+' дн.')+'</span></button>'}).join('')+'</div></div></section>';
 return act+kp+'<div class="vgrid">'+jr+cv+'</div>';
}
const gnPD=x=>new Date(String(x)+'T12:00:00');
const gnDM=x=>{const d=gnPD(x);return d.getDate()+' '+MONG[d.getMonth()]};
const GNK={'Вебінар':'tv','Тест':'task','Тренінг':'users','Атестація':'grad','Радіошоу':'chat'};
function vTraining(){
 if(GNEV===null)return gnPanel();
 const t=gnT(),u14=gnUpcoming(14),act=(GNEV||[]).filter(e=>e.kind==='Тест'&&e.date<=t&&(e.end_date||e.date)>=t),kpi=u14.filter(e=>e.imp>=3),nx=(GNEV||[]).find(e=>(e.end_date||e.date)>=t&&!(e.kind==='Тест'&&e.date<=t));
 const m0=t.slice(0,8)+'01',to=gnAdd(45),all=(GNEV||[]).filter(e=>(e.end_date||e.date)>=m0&&e.date<=to);
 const fut=all.filter(e=>(e.end_date||e.date)>=t),past=all.filter(e=>(e.end_date||e.date)<t).reverse();
 const act0='<!--ACT--><button class="btn pri hbt" data-a="gnPop">'+ic('bell')+'Нагадування</button><!--/ACT-->';
 const nd=nx?gnPD(nx.date):null;
 const hero=nx?'<div class="trh"><div><span class="trh-l">'+ic(GNK[nx.kind]||'cal')+'Наступн'+(nx.kind==='Тест'?'ий тест':nx.kind==='Атестація'?'я атестація':'ий '+nx.kind.toLowerCase())+'</span><h2>'+esc(String(nx.title).replace(/^Вебінар\s*«(.*)»$/,'$1'))+'</h2><div class="trh-d"><span>'+ic('cal')+WDF[(nd.getDay()+6)%7]+', '+nd.getDate()+' '+MONG[nd.getMonth()]+' '+nd.getFullYear()+'</span>'+(nx.start?'<span>'+ic('clock')+esc(nx.start)+'</span>':'')+'</div><div class="trh-t">'+(nx.imp>=3?'<span>'+ic('target')+'Впливає на KPI</span>':'')+(nx.star?'<span>'+ic('star')+'Важливо</span>':'')+'</div></div><div class="trh-art"><i></i></div></div>':'<div class="trh"><div><span class="trh-l">'+ic('cal')+'Наступне навчання</span><h2>Поки не заплановано</h2></div></div>';
 const side='<div class="trs"><h3>Найближчі 14 днів</h3><div><span>'+ic('cal')+'Навчання</span><b>'+u14.length+'</b></div><div><span>'+ic('target')+'Впливають на KPI</span><b>'+kpi.length+'</b></div><div><span>'+ic('book')+'Активні тести</span><b>'+act.length+'</b></div></div>';
 const futL=fut.map(e=>{const d=gnPD(e.date);return '<div class="tru"><span class="tru-d"><b>'+d.getDate()+'</b><small>'+MONG[d.getMonth()]+'</small></span><span class="tru-w"><b>'+WD[(d.getDay()+6)%7]+(e.start?' · '+esc(e.start):'')+'</b><small>'+esc(e.kind)+'</small></span><span class="tru-t"><b>'+esc(String(e.title).replace(/^Вебінар\s*«(.*)»$/,'$1'))+'</b><small>'+esc([e.star?'Важливо':'',e.imp>=3?'Впливає на KPI':'',e.aud].filter(Boolean).join(' · '))+'</small></span>'+(e.link&&e.date===t?'<a class="btn pri hbt" href="'+esc(e.link)+'" target="_blank" rel="noopener">'+ic('tv')+'Підключитись</a>':e.link&&gnUpcoming(5).includes(e)?'<a class="btn pri hbt" href="'+esc(e.link)+'" target="_blank" rel="noopener">'+ic('tv')+'Підключитись</a>':e.imp>=3?'<span class="pl wip">'+ic('star')+'Впливає на KPI</span>':'')+'</div>'}).join('');
 const pastT=past.length?'<div class="scroll"><table class="dt trt"><thead><tr><th>Дата</th><th>Формат</th><th>Назва</th><th class="c">Пріоритет</th><th class="c">Посилання</th></tr></thead><tbody>'+past.map(e=>'<tr><td class="nw"><b>'+(e.end_date&&e.end_date!==e.date?gnPD(e.date).getDate()+'–'+gnDM(e.end_date):gnDM(e.date))+'</b>'+(e.start?'<small>'+esc(e.start)+'</small>':'')+'</td><td><span class="trk '+(e.kind==='Тест'?'b':'')+'">'+ic(GNK[e.kind]||'cal')+esc(e.kind)+'</span></td><td><b>'+esc(String(e.title).replace(/^Вебінар\s*«(.*)»$/,'$1'))+'</b>'+(e.aud?'<small>'+esc(e.aud)+'</small>':'')+'</td><td class="c">'+(e.star?'<span class="pl wip">★ Важливо</span>':'')+(e.imp>=3?'<small>Впливає на KPI</small>':'')+(!e.star&&e.imp<3?'<span class="dash">—</span>':'')+'</td><td class="c">'+(e.link?'<a class="trl" href="'+esc(e.link)+'" target="_blank" rel="noopener">Відкрити ↗</a>':'<span class="dash">—</span>')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="gn-empty" style="padding:20px">Минулих навчань немає</div>';
 return act0+'<div class="trtop">'+hero+side+'</div><section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('tv')+'</span><h2>Попереду</h2><span class="cbadge">'+fut.length+'</span></div><div class="sec-b">'+(fut.length?'<div class="lrs">'+futL+'</div>':'<div class="gn-empty">Попереду подій поки немає</div>')+'</div></section><section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('clock')+'</span><h2>Минулі навчання</h2><span class="cbadge">'+past.length+'</span><span class="sp"></span><span class="m">Спочатку найновіші</span></div>'+pastT+'<p class="dmn" style="padding:0 22px 14px">'+ic('alarm')+'Графік відділу навчання · Дані станом на '+ddate(TODAY)+' '+YR+' року.</p></section>';
}
function vTraining0(){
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
  (()=>{const u=GNEV?gnUpcoming(7):[],nx=GNEV?GNEV.find(e=>(e.end_date||e.date)>=gnT()):null,k=u.filter(e=>e.imp>=3).length;return ovk(u.length?(k?'wip':'ok'):'ok','book','Навчання',GNEV?String(u.length):'…',GNEV?(u.length?'за 7 днів'+(k?' · '+k+' на KPI':''):nx?'наступне: '+gnDay(nx.date).toLowerCase():'навчань немає'):'завантажую графік',null,'training')})()+
 '</div>'}
function vOverview(){
 const L=MINE,a=finAgg(L),c=finCalc(a),pace=c.elapsedPct,dpp=c.pct-pace;
 const M=L.map(st=>{const ca=finCalc(finAgg([st])),r=SRD[st.id]||{},row=NPSW.rows.find(x=>x.sid===st.id),nt=row&&row.t?row.t:null,d=dayStat(st.id,TODAY),lv=lastVisit(st.id);
  let late=0;WEEK.filter(x=>x<TODAY).forEach(dd=>tasksFor(dd).forEach(t=>{if(tState(st.id,t,dd)==='bad')late++}));
  const ctl=CT.filter(t=>t.target==='tt'&&t.rcp.includes(st.id)&&!t.done[st.id]&&t.due<TODAY).length;
  return{st,pct:ca.pct,pr:ca.pct/ca.elapsedPct*100,kpi:r.dk,nps:nt?nt[0]:null,det:nt?nt[4]:0,dd:d.done,da:d.all,late:late+ctl,vis:lv?TODAY-lv:null}});
 const npsT=npsSum(M.map(x=>{const row=NPSW.rows.find(y=>y.sid===x.st.id);return row&&row.t}).filter(Boolean)),K=M.filter(x=>x.kpi!=null),kav=K.length?K.reduce((q,x)=>q+x.kpi,0)/K.length:null,tD=sum(M,x=>x.dd),tA=sum(M,x=>x.da);
 const fl={plan:x=>x.pr<90,nps:x=>x.nps!=null&&x.nps<95,tasks:x=>x.late>0,vis:x=>x.vis==null||x.vis>=14};
 const issue=x=>(fl.plan(x)?1:0)+(fl.nps(x)?1:0)+(fl.tasks(x)?1:0)+(fl.vis(x)?1:0);
 const F=S.ovF||'all',flt=F==='all'?M:M.filter(fl[F]);const need=M.filter(x=>issue(x)>0);
 const R=flt.slice().sort((p,q)=>issue(q)-issue(p)||p.pr-q.pr),RP=R;
 const segs=n=>{let h='';for(let k=0;k<20;k++)h+='<i class="'+(k<Math.round((n||0)/5)?'on':'')+'"></i>';return '<span class="seg20">'+h+'</span>'};
 const hero='<div class="ovh"><div class="ovh-l"><span class="ovh-t">'+ic('trend')+'Товарообіг'+(DSAME?'':' · '+MNOM[DMI])+'</span><div class="ovh-v">'+MLN(a.fact)+'</div><div class="ovh-s">з '+MLN(a.plan)+' за місяць</div><div class="ovh-d '+(dpp>=0?'g':'r')+'">'+(dpp>=0?'↗ +':'↘ −')+pctT(Math.abs(dpp))+' в. п.<span>від темпу</span></div></div><div class="ovh-g">'+vpGauge(c.pct)+'<div class="ovh-gi"><b>'+pctT(c.pct)+'%</b><span>плану</span></div><div class="ovh-gt">Темп '+PCT(pace)+'</div></div></div>';
 const sc=(go,icon,cls,label,val,sub,bar)=>'<button class="ovc" data-go="'+go+'"><div class="ovc-h"><span class="ovc-i '+cls+'">'+ic(icon)+'</span>'+ic('right')+'</div><span class="ovc-l">'+label+'</span><b class="ovc-v">'+val+'</b>'+bar+'<span class="ovc-s">'+sub+'</span></button>';
 const npB=npsT?'<span class="npbar"><i class="p" style="flex:'+npsT[2]+'"></i><i class="a" style="flex:'+Math.max(npsT[3],.001)+'"></i><i class="d" style="flex:'+Math.max(npsT[4],.001)+'"></i></span>':'';
 const cards=sc('fin','target','o','Середній KPI',kav!=null?pctT(kav)+'%':'—',K.length+' директорів магазинів',segs(kav))+sc('nps','star','g','NPS',npsT?pctT(npsT[0])+'%':'—',npsT?npsT[1]+' оцінки · '+npsT[4]+' детракторів':'немає оцінок',npB)+sc('tasks','task','o','Задачі на сьогодні',tD+'<small> / '+tA+'</small>',Math.round(tA?tD/tA*100:0)+'% виконано','<span class="obar"><i style="width:'+(tA?tD/tA*100:0)+'%"></i></span>');
 const npPill=v=>v==null?'<span class="dash">—</span>':'<span class="pl '+(v>=95?'ok':v>=90?'wip':'bad')+'">'+npsP(v)+'</span>';
 const visT=x=>x.vis==null?'<span class="pl wip">Без візиту</span>':x.vis>=14?'<span class="tw">'+x.vis+' дн. тому</span>':'<span class="tm">'+(x.vis===0?'сьогодні':x.vis+' дн. тому')+'</span>';
 const tbl='<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('warn')+'</span><h2>Потребують уваги</h2><span class="cbadge">'+need.length+'</span><span class="sp"></span>'+seg(['Усі','План','NPS','Задачі','Візити'],{all:'Усі',plan:'План',nps:'NPS',tasks:'Задачі',vis:'Візити'}[F],'ovF')+'</div><div class="scroll"><table class="dt dtc"><thead><tr><th>Магазин</th><th>Виконання плану<span class="pm">'+PCT(pace)+'</span></th><th class="c">NPS</th><th class="c">Прострочені задачі</th><th class="c">Останній візит</th><th></th></tr></thead><tbody>'+
  (RP.length?RP.map(x=>'<tr class="rc" data-pick="'+x.st.id+'" data-go2="store" tabindex="0"><td><span class="stc"><span class="sti2">'+ic('store')+'</span><span><b>'+esc(x.st.name)+'</b><small>'+esc(x.st.city)+'</small></span></span></td><td><span class="pbar"><b>'+PCT(x.pct)+'</b><span class="pb"><i style="width:'+Math.min(100,x.pct)+'%"></i><em style="left:'+pace+'%"></em></span></span></td><td class="c">'+npPill(x.nps)+'</td><td class="c">'+(x.late?'<span class="lt">'+ic('clock')+x.late+'</span>':'<span class="dash">—</span>')+'</td><td class="c">'+visT(x)+'</td><td class="c chev">'+ic('right')+'</td></tr>').join(''):'<tr><td colspan="6" class="empty">Усе в нормі ✓</td></tr>')+'</tbody></table></div></div></section>';
 return '<div class="ovtop">'+hero+cards+'</div>'+tbl;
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
 const mini=[['Низьких оцінок',npsOpen(sid),npsOpen(sid)?'bad':'ok'],['Навчання',trPct(sid)+'%',lvl(trPct(sid),90,70)],['Візит ТУ',lv?lv+' '+MS:'немає',!lv||TODAY-lv>=14?'bad':TODAY-lv>=7?'wip':'ok']];
 const tBlock=(t,day)=>{const st=tState(sid,t,day),ph=phOf(sid,t.key).length;return '<button class="sblk st-'+st+'" data-sctask="'+sid+'|'+t.key+'|'+day+'">'+stIco(st)+'<span class="t"><b>'+esc(t.t)+'</b><small>'+(day!==TODAY?WD[dow(day)]+', '+ddate(day)+' · ':'')+esc(t.grp.split(' · ')[0])+(ph?' · фото '+ph:'')+'</small></span><span class="pill pill-'+st+'">'+ST_L[st]+'</span></button>'};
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
 const p=STAFF[sid].find(x=>x.id===pid),s=store(sid);if(!p)return;const wk=Array.from({length:7},(_,i)=>addD(monday(D0),i)),tr=TR[sid]&&TR[sid][pid],ci=(CHK[sid]||[]).find(x=>x.p.id===pid);
 const shifts=wk.filter(d=>(shAt(sid,pid,dk(d))||{}).t==='work').length,hours=wk.reduce((q,d)=>q+hrs(shAt(sid,pid,dk(d))),0);
 const days='<div class="pdays">'+wk.map((d,i)=>{const x=shAt(sid,pid,dk(d));return '<div class="pday'+(dk(d)===TK?' today':'')+'"><small>'+WD[i]+' '+d.getDate()+'</small><b>'+(!x?'—':x.t==='work'?x.from.slice(0,5)+'–'+x.to.slice(0,5):({off:'Вихідний',vac:'Відпустка',sick:'Лікарняний'}[x.t]||'—'))+'</b></div>'}).join('')+'</div>';
 const info='<div class="pinf">'+(ci?'<span>'+ic('clock')+'Відмітка приходу '+(ci.fact||'— немає')+'</span><span>'+ic('clock')+'Початок зміни '+ci.plan+'</span>':'')+(p.phone?'<span>'+ic('phone')+esc(p.phone)+'</span>':'')+(p.start?'<span>'+ic('cal')+'Працює з '+esc(p.start.split('-').reverse().join('.'))+'</span>':'')+'</div>';
 const tests=!window.__PROD&&tr?'<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('book')+'</span><h2>Тести</h2><span class="cbadge">'+passed(sid,pid)+' із '+TESTS.length+' складено</span><span class="sp"></span><span class="m">Прохідний бал 70% · '+(tr.shot?esc(tr.shot):'Скрін боту не надіслано')+'</span></div><div class="scroll"><table class="dt pt"><thead><tr><th>Назва тесту</th><th class="c">Термін</th><th class="c">Спроби</th><th class="c">Статус</th></tr></thead><tbody>'+TESTS.map(t=>{const x=tr[t.id]||{};return '<tr><td><b>'+esc(t.title.replace(/^Тест:\s*/,'').replace(/^./,c=>c.toUpperCase()))+'</b></td><td class="c m">'+esc(t.due)+'</td><td class="c">'+(x.tries||'—')+'</td><td class="c">'+(x.st==='Склав'?'<span class="pl ok">Склав · '+x.score+'%</span>':x.st==='Не склав'?'<span class="pl bad">Не склав · '+x.score+'%</span>':t.cur?'<span class="pl mut">Не розпочато</span>':'<span class="pl bad">Пропущено</span>')+'</td></tr>'}).join('')+'</tbody></table></div></section>':'';
 const L=(TLOG[sid]&&TLOG[sid][pid])||[];
 const talks=p.role!=='Директор'?'<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('chat')+'</span><h2>Бесіди з ПК</h2>'+(wkTalk(sid,pid)?'<span class="cbadge">Цього тижня проведено</span>':'<span class="cbadge">Цього тижня ще не проведено</span>')+'</div><div class="sec-b">'+(L.length?'<div class="lrs">'+L.map((e,i)=>'<div class="tlk"><div><b>'+ddate(e.day)+' · '+esc(e.at||'')+'</b><small>'+esc(e.by||'')+'</small></div><div><b>'+esc(e.goal||'—')+'</b><small>'+esc(e.comment||'')+'</small>'+(i===0&&e.comment?'<span class="bot2">'+ic('bot')+esc(botTip(e.comment))+'</span>':'')+'</div></div>').join('')+'</div>':'<div class="gn-empty">Бесід ще не було</div>')+'</div></section>':'';
 open('<div class="mh"><div><h2>Картка співробітника</h2><div class="sub">'+esc(s.name)+' · '+esc(s.city)+'</div></div>'+(S.role!=='lead'?'<button class="btn pri" data-a="empEdit" data-v="'+sid+'|'+pid+'">'+ic('edit')+'Редагувати</button>':'')+'<button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div><div class="mb">'+
  '<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('users')+'</span><h2>'+esc(p.name)+'</h2><span class="cbadge">'+esc(p.role)+'</span><span class="sp"></span><b class="phs">'+shifts+' змін'+(shifts===1?'а':shifts>=2&&shifts<=4?'и':'')+' · '+Math.round(hours)+' год</b></div><div class="sec-b">'+days+info+'</div></section>'+tests+talks+'</div>');
 modal.classList.add('mbig','fdm');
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
const MDAYS=new Date(DYR,DMI+1,0).getDate(),TGT={serv:4.5,acc:12,buServ:15,bu:7,avg:6000,conv:25,rass:25,fc:100};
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
  const base=f.days.slice(0,FDAY).reduce((a,b)=>a+b,0)||1,k2=fact/base;f.days=f.days.map((v,i)=>i<FDAY?Math.round(v*k2):0);
  const H=(window.__P&&window.__P.hist)||{},known={};for(let d=2;d<=FDAY;d++){const a1=H[d]&&H[d][sid],a0=H[d-1]&&H[d-1][sid];if(a1!=null&&a0!=null&&a1>=a0)known[d]=a1-a0}
  if(Object.keys(known).length){const kn=Object.values(known).reduce((a,b)=>a+b,0),rest=f.days.reduce((a,b,i)=>a+(known[i+1]==null&&i<FDAY?b:0),0)||1,kr=Math.max(0,fact-kn)/rest;f.days=f.days.map((v,i)=>i>=FDAY?0:known[i+1]!=null?Math.round(known[i+1]):Math.round(v*kr));f.daysExact=Object.keys(known).map(Number)}
  const df=fact-f.days.reduce((a,b)=>a+b,0);f.days[FDAY-1]+=df;
  const avg=f.fact/f.checks;f.plan0=f.plan;f.plan=plan;f.fact=fact;f.today=f.days[FDAY-1];f.serv=r.cat.serv[1];f.acc=r.cat.acc[1];f.bu*=k;f.buServ*=k;f.checks=Math.round(fact/avg);f.rass=Math.round(f.rass*k);
  f.visitors=r.convF>1?Math.round(f.checks/(r.convF/100)):Math.round(f.visitors*k);
  f.cat=r.cat;f.real=1;if(r.bu){f.bu=r.bu.f||0;f.buServ=r.bu.s||0;f.buPlan=r.bu.pf;f.buServPlan=r.bu.ps}f.kpi=r.kpi;f.bonus=r.bonus;f.dirName=r.dir;f.npsDir=r.nps;f.to1c=r.to;
  const byN={};r.sellers.forEach(x=>byN[x.name]=x);
  f.sellers=f.sellers.map(p=>{const x=byN[p.name];if(!x)return{...p,plan:Math.max(p.plan,1),fact:0,serv:0,acc:0,checks:1,nodata:1};const pl=sm(x.cat,0),fa=Math.max(0,sm(x.cat,1));
   return{...p,plan:pl||fa||1,fact:fa,serv:Math.max(0,x.cat.serv[1]||0),acc:Math.max(0,x.cat.acc[1]||0),checks:Math.max(1,Math.round(fa/avg)),cat:x.cat,grade:x.grade,bonus:x.bonus,kpi:x.kpi,real:1}})})})();
const CATN={main:'Основа',serv:'Послуги',acc:'Аксесуари',tech:'БТ'},CATW={main:30,serv:25,acc:25,tech:20};
function catBlock(cats,title){const C={};cats.forEach(c=>Object.keys(CATN).forEach(k=>{C[k]=C[k]||[0,0];C[k][0]+=c[k][0]||0;C[k][1]+=c[k][1]||0}));const el=REAL_DAY/MDAYS;
 return '<div class="cat-grid">'+Object.keys(CATN).map(k=>{const[pl,fa]=C[k],pr=pl?fa/pl/el*100:0,st=lvl3(pr,100,90);return '<div class="cat-c st-'+st+'"><div class="cat-h"><b>'+CATN[k]+'</b><span class="pill pill-'+st+'">прогноз '+PCT(pr)+'</span></div><div class="cat-v">'+MLN(fa)+'</div><div class="cat-s">з плану '+MLN(pl)+' · '+PCT(pl?fa/pl*100:0)+'</div><span class="cat-bar"><i style="width:'+Math.min(100,pl?fa/pl*100:0)+'%"></i><em style="left:'+el*100+'%"></em></span></div>'}).join('')+'</div><div class="legend"><span>'+(title||'Дані 1С за 1–'+REAL_DAY+' '+DMONTH+'.')+' Прогноз — виконання плану на кінець місяця за поточним темпом. Риска — де маємо бути на сьогодні.</span></div>'}
function finAgg(list){const a={plan:0,fact:0,today:0,serv:0,acc:0,bu:0,buServ:0,checks:0,visitors:0,rass:0,days:Array(TODAY).fill(0)};list.forEach(s=>{const f=FIN[s.id];['plan','fact','today','serv','acc','bu','buServ','checks','visitors','rass'].forEach(k=>a[k]+=f[k]);f.days.forEach((v,i)=>a.days[i]+=v)});return a}
const nf=new Intl.NumberFormat('uk-UA',{maximumFractionDigits:0});
const UAH=v=>nf.format(Math.round(v))+' ₴';
const MLN=v=>v>=1e6?(v/1e6).toFixed(2).replace('.',',')+' млн ₴':v>=1e3?Math.round(v/1e3)+' тис ₴':UAH(v);
const PCT=v=>(Math.round(v*10)/10).toString().replace('.',',')+'%';
function finCalc(a){const real=Object.keys(SRD).length>0,elapsed=real?FDAY/MDAYS:(TODAY-1+.5)/MDAYS,planToDate=a.plan*elapsed,pct=a.fact/a.plan*100,fc=a.fact/elapsed,left=Math.max(0,a.plan-a.fact),perDay=left/Math.max(1,MDAYS-(real?FDAY:TODAY-.5));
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
function finDrill(k){const m=fmOf(k),list=(FINSCOPE||[]).map(store),multi=list.length>1;
 const hasSel=list.some(st=>(FIN[st.id].sellers||[]).some(p=>{const sf=sellerFin(st.id,p.id);return sf&&okN(m.v(finCalc(sf)))}));
 let mode=S.fmMode||(hasSel?'Продавці':'Магазини');if(!multi)mode='Продавці';
 const a=finAgg(list),c=finCalc(a),tot=m.v(c),pct=m.f===PCT;
 let rows=[];
 if(mode==='Магазини')rows=list.map(st=>{const x=finAgg([st]),cx=finCalc(x);return{name:st.name,sub:st.city+(S.role==='lead'?' · '+st.tu:''),v:m.v(cx),sid:st.id}});
 else list.forEach(st=>FIN[st.id].sellers.forEach(p=>{const sf=sellerFin(st.id,p.id),cx=sf?finCalc(sf):null;rows.push({name:p.name,role:p.role,sub:st.name,v:cx?m.v(cx):NaN,pid:st.id+'|'+p.id})}));
 rows.sort((x,y)=>(okN(y.v)?y.v:-1e18)-(okN(x.v)?x.v:-1e18));
 const V=rows.filter(r=>okN(r.v)),mx=Math.max(m.t/.82,...V.map(r=>r.v*1.02)),nOk=V.filter(r=>r1(r.v)>=r1(m.t)).length;
 let place=0,last=null;const pl=rows.map((r,i)=>{if(!okN(r.v))return null;if(r1(r.v)!==last){place=i+1;last=r1(r.v)}return place});const ge=(v,t)=>r1(v)>=r1(t);
 const dlt=v=>pct?vpp(v-m.t):(v>=m.t?'+':'−')+m.f(Math.abs(v-m.t));
 const tiles='<div class="skg fdt"><div class="sk"><div class="sk-t"><span class="sk-i">'+ic('chart')+'</span>Разом</div><div class="sk-r"><div><b>'+(okN(tot)?m.f(tot):'—')+'</b><small>'+(m.k==='serv'?MLN(a.serv):m.k==='acc'?MLN(a.acc):m.k==='bu'?MLN(a.bu):m.k==='buServ'?MLN(a.buServ):'&nbsp;')+'</small></div></div></div><div class="sk"><div class="sk-t"><span class="sk-i">'+ic('target')+'</span>Ціль</div><div class="sk-r"><div><b>'+m.tf(m.t)+'</b><small>'+(pct?'Частка в товарообігу':'Ціль на місяць')+'</small></div></div></div><div class="sk"><div class="sk-t"><span class="sk-i r">'+ic('tdown')+'</span>Відхилення</div><div class="sk-r"><div><b class="'+(okN(tot)&&tot>=m.t?'g':'r')+'">'+(okN(tot)?dlt(tot):'—')+'</b><small>До цілі</small></div></div></div><div class="sk"><div class="sk-t"><span class="sk-i g">'+ic('check')+'</span>У цілі</div><div class="sk-r"><div><b class="g">'+nOk+' / '+rows.length+'</b><small>'+(mode==='Магазини'?'Магазинів':'Продавців')+'</small></div></div></div></div>';
 const ini=n=>n.split(' ').map(w=>w[0]).slice(0,2).join('');
 const body='<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('lchk')+'</span><h2>Рейтинг за '+m.l.toLowerCase().replace('частка','часткою').replace('сума','сумою').replace('конверсія','конверсією').replace('послуги б/в','послугами Б/В')+'</h2><span class="cbadge">'+rows.length+'</span><span class="sp"></span>'+(multi?'<div class="vp-sw2"><button class="'+(mode==='Продавці'?'on':'')+'" data-a="fmMode" data-v="Продавці">Продавці</button><button class="'+(mode==='Магазини'?'on':'')+'" data-a="fmMode" data-v="Магазини">Магазини</button></div>':'')+'</div>'+
  '<div class="scroll"><table class="dt dtc fdt2"><thead><tr><th class="c">№</th><th>'+(mode==='Магазини'?'Магазин':'Продавець')+'</th><th>'+(mode==='Магазини'?'Місто':'Торгова точка')+'</th><th>'+esc(m.l)+'</th><th class="c">Відхилення</th><th></th></tr></thead><tbody>'+
  rows.map((r,i)=>{const p=pl[i],ok=okN(r.v)&&ge(r.v,m.t),top=p===1&&okN(r.v);return '<tr class="rc'+(p&&p<=3?' m'+p:'')+'" '+(r.sid?'data-finpick="'+r.sid+'"':'data-sfin="'+r.pid+'"')+' tabindex="0"><td class="c">'+(p&&p<=3?'<span class="medal m'+p+'">'+p+'</span>':'<span class="rkn">'+(i+1)+'</span>')+'</td><td>'+(r.pid?'<span class="stc"><span class="ava2">'+esc(ini(r.name))+'</span><span><b>'+esc(r.name)+'</b><small>'+esc(r.role||'')+'</small></span></span>':'<b>'+esc(r.name)+'</b>')+'</td><td class="m">'+esc(r.sub)+'</td><td>'+(okN(r.v)?'<span class="fdv">'+(top?'<span class="crw">'+ic('crown')+m.f(r.v)+'</span>':'<b>'+m.f(r.v)+'</b>')+'<span class="pb '+(ok?'g':'')+'"><i style="width:'+Math.min(100,r.v/mx*100)+'%"></i><em style="left:'+(m.t/mx*100)+'%"></em></span></span>':'<span class="m">Немає даних</span>')+'</td><td class="c">'+(okN(r.v)?'<span class="dp '+(ok?'g':'r')+'">'+dlt(r.v)+'</span>':'<span class="dash">—</span>')+'</td><td class="c chev">'+ic('right')+'</td></tr>'}).join('')+'</tbody></table></div></section>';
 open('<div class="mh"><div><h2>'+esc(m.l)+'</h2><div class="sub">'+(multi?(list.length===STORES.length?'Уся мережа':S.role==='lead'?'Регіон '+S.finReg:TUREG()):esc(list[0].name))+'</div></div><button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div><div class="mb">'+tiles+body+'</div>');
 modal.classList.add('mbig');modal.classList.add('fdm');
}
let FINSCOPE=null,BACKFN=null;
function addBack(fn,label){BACKFN=fn;const mh=modal.querySelector('.mh,.sc-hero');if(!mh)return;mh.insertAdjacentHTML('beforebegin','<button class="mback" data-a="mback">'+ic('left')+(label||'Назад')+'</button>')}
const fromDrill=()=>modal.open&&!!modal.querySelector('.fdt2');
function finHero(a,c,title){const st=lvl3(c.pct/c.elapsedPct*100,100,93);
 return '<section class="fin-hero st-'+st+'"><div class="fh-top"><div><span class="fh-l">'+ic('target')+title+' · '+MNOM[DMI]+'</span><div class="fh-big">'+MLN(a.fact)+'</div><span class="fh-s">факт на '+FDAY+' '+DMONTH+' з плану <b>'+MLN(a.plan)+'</b></span></div><div class="fh-pct"><b>'+PCT(c.pct)+'</b><span class="pill pill-'+st+'">'+(c.dev>=0?'випереджаємо на ':'відстаємо на ')+MLN(Math.abs(c.dev))+'</span></div></div>'+
 '<div class="fh-bar"><span class="fh-fill" style="width:'+Math.min(100,c.pct)+'%"></span><span class="fh-mark" style="left:'+c.elapsedPct+'%"><i>має бути '+PCT(c.elapsedPct)+'</i></span></div>'+
 '<div class="fh-kv"><div><span>'+(Object.keys(SRD).length?'План на '+FDAY+' '+DMONTH:'План на сьогодні')+'</span><b>'+MLN(c.planToDate)+'</b></div><div><span>'+(Object.keys(SRD).length?'Факт за '+FDAY+' '+DMONTH:'Сьогодні, факт')+'</span><b>'+MLN(a.today)+'</b><small>з '+MLN(c.todayPlan)+' на день</small></div><div><span>Потрібно в день до кінця місяця</span><b>'+MLN(c.perDay)+'</b><small>'+(MDAYS-(Object.keys(SRD).length?FDAY:TODAY-1))+' дн. залишилось</small></div><div><span>Прогноз</span><b>'+MLN(c.forecast)+'</b><small>'+PCT(c.fcPct)+' плану</small></div></div></section>';
}

/* ---- KPI і заробіток (з 1С) ---- */
const kpiCls=v=>v==null?'n':v>=90?'g':v>=80?'a':'r';
function catCell(c,k){const pl=c&&c[k]?c[k][0]||0:0,fa=c&&c[k]?c[k][1]||0:0,p=pl?fa/pl*100:0,pace=FDAY/MDAYS*100,cl=!pl?'n':p>=pace?'g':p>=pace*.9?'a':'r';return '<td class="kcv"><b class="nv-'+cl+'">'+(pl?PCT(p):'—')+'</b><small>'+(fa?MLN(fa):'')+'</small></td>'}
function kpiPanel(list){const R=list.map(st=>({st,r:SRD[st.id]})).filter(x=>x.r);if(!R.length)return '';
 const head='<th scope="col">KPI</th><th scope="col">Заробіток</th>'+Object.keys(CATN).map(k=>'<th scope="col">'+CATN[k]+'<small>'+CATW[k]+'%</small></th>').join('');
 if(list.length===1){const{st,r}=R[0],qv=Object.keys(CATN).map(k=>'<div class="kq"><span>'+CATN[k]+'</span><b>'+(r.cat[k][3]!=null?(Math.round(r.cat[k][3]*10)/10+'').replace('.',','):'—')+'<small> / '+CATW[k]+'</small></b><i style="width:'+Math.min(100,(r.cat[k][3]||0)/CATW[k]*100)+'%"></i></div>').join('');
  const dir=r.dk!=null?'<div class="kd"><div class="kd-top"><div><span class="kd-l">Директор · '+esc(r.dir||'')+'</span><div class="kd-v"><b style="font-size:15px">Як складається KPI директора</b>'+(r.dgr?'<span class="chip">'+esc(r.dgr)+'</span>':'')+'</div></div></div><div class="kq-grid">'+qv+'</div><div class="legend" style="padding:8px 0 0"><span>KPI = сума Квп за категоріями (макс. 30 + 25 + 25 + 20 = 100). Дані 1С за 1–'+FDAY+' '+DMONTH+'.</span></div></div>':'';
  const hasPl=x=>Object.keys(CATN).some(k=>x.cat&&x.cat[k]&&(x.cat[k][0]||0)>0),all0=(r.sellers||[]).filter(x=>x.kpi!=null||x.bonus!=null),wp=all0.filter(hasPl),sel=(wp.length?wp:all0).sort((a,b)=>(b.kpi||0)-(a.kpi||0)||(b.bonus||0)-(a.bonus||0)),oth=wp.length?all0.length-wp.length:0;
  const tbl=sel.length?'<div class="scroll"><table class="kt"><thead><tr><th scope="col">Продавець</th>'+head+'</tr></thead><tbody>'+sel.map(x=>'<tr><th scope="row"><b>'+esc(x.name)+'</b>'+(x.grade?'<small>'+esc(x.grade)+'</small>':'')+'</th><td class="kcv"><b class="nv-'+kpiCls(x.kpi)+'">'+(x.kpi!=null?PCT(x.kpi):'—')+'</b></td><td class="kcv"><b>'+(x.bonus!=null?UAH(x.bonus):'—')+'</b></td>'+Object.keys(CATN).map(k=>catCell(x.cat,k)).join('')+'</tr>').join('')+'</tbody></table></div>'+(oth?'<div class="legend" style="padding:8px 0 0"><span>Ще '+oth+' співробітників без плану в цьому місяці приховано.</span></div>':''):'<div class="gn-empty">Немає даних по продавцях у вивантаженні «ПК».</div>';
  return panel('KPI і заробіток · '+esc(st.name),'<div class="kp-body">'+dir+'<h4 class="sf-h" style="margin-top:14px">Продавці · KPI, заробіток і виконання категорій</h4>'+tbl+'</div>')}
 const sk=(S.ktSort||'kpi').replace('-asc',''),asc=/-asc$/.test(S.ktSort||''),plT=r=>Object.keys(CATN).reduce((x,k)=>x+(r.cat[k][0]||0),0);
 const val=x=>sk==='kpi'?(x.r.dk??-1):sk==='bonus'?(x.r.db??-1):sk==='to'?(x.r.to||0)/(plT(x.r)||1):(x.r.cat[sk][0]?x.r.cat[sk][1]/x.r.cat[sk][0]:-1);
 const rows=R.slice().sort((a,b)=>asc?val(a)-val(b):val(b)-val(a)),kAvg=rows.filter(x=>x.r.dk!=null),bSum=rows.reduce((a,x)=>a+(x.r.db||0),0);
 const tot=Object.keys(CATN).reduce((o,k)=>{o[k]=[0,0];rows.forEach(x=>{o[k][0]+=x.r.cat[k][0]||0;o[k][1]+=x.r.cat[k][1]||0});return o},{}),toT=rows.reduce((a,x)=>a+(x.r.to||0),0),plA=rows.reduce((a,x)=>a+plT(x.r),0);
 const H=(k,l,sub)=>'<th scope="col"><button class="kt-s'+(sk===k?' on':'')+'" data-a="ktSort" data-v="'+k+'">'+l+(sk===k?(asc?' ▲':' ▼'):'')+(sub?'<small>'+sub+'</small>':'')+'</button></th>';
 const toCell=(to,pl)=>{const p=pl?to/pl*100:0,pace=FDAY/MDAYS*100,cl=!pl?'n':p>=pace?'g':p>=pace*.9?'a':'r';return '<td class="kcv"><b class="nv-'+cl+'">'+(pl?PCT(p):'—')+'</b><small>'+MLN(to)+'</small></td>'};
 const body='<div class="scroll"><table class="kt"><thead><tr><th scope="col">ТТ · директор</th>'+H('kpi','KPI')+H('bonus','Заробіток')+H('to','ТО','усього')+Object.keys(CATN).map(k=>H(k,CATN[k],CATW[k]+'%')).join('')+'</tr></thead><tbody><tr class="kt-tot"><th scope="row"><b>Разом · '+rows.length+' ТТ</b></th><td class="kcv"><b class="nv-'+kpiCls(kAvg.length?kAvg.reduce((a,x)=>a+x.r.dk,0)/kAvg.length:null)+'">'+(kAvg.length?PCT(kAvg.reduce((a,x)=>a+x.r.dk,0)/kAvg.length):'—')+'</b><small>середній</small></td><td class="kcv"><b>'+UAH(bSum)+'</b><small>сума</small></td>'+toCell(toT,plA)+Object.keys(CATN).map(k=>catCell(tot,k)).join('')+'</tr>'+
  rows.map(({st,r})=>'<tr data-finpick="'+st.id+'" tabindex="0"><th scope="row"><b>'+esc(st.name)+'</b><small>'+esc((r.dir||'').split(' ').slice(0,2).join(' '))+(S.role==='lead'?' · '+esc(st.tu):'')+'</small></th><td class="kcv"><b class="nv-'+kpiCls(r.dk)+'">'+(r.dk!=null?PCT(r.dk):'—')+'</b>'+(r.dgr?'<small>'+esc(r.dgr)+'</small>':'')+'</td><td class="kcv"><b>'+(r.db!=null?UAH(r.db):'—')+'</b></td>'+toCell(r.to||0,plT(r))+Object.keys(CATN).map(k=>catCell(r.cat,k)).join('')+'</tr>').join('')+'</tbody></table></div><p class="ft-note">% — виконання плану, під ним факт у ₴. Колір — від темпу '+PCT(FDAY/MDAYS*100)+' на '+FDAY+' '+DMONTH+'. Клацніть заголовок — сортування, рядок — показники ТТ.</p>';
 return panel('KPI, заробіток і категорії по ТТ',body)}

/* ---- графік по днях: тиждень / місяць-календар / аналіз дня ---- */
const DLAST=()=>Object.keys(SRD).length?FDAY:TODAY;
function chWi(){const n=FWEEKS.length;let i=S.chWk;if(i==null||i>=n){i=FWEEKS.findIndex(w=>w.from<=DLAST()&&w.to>=DLAST());if(i<0)i=n-1}return i}
function unitL(v){return v>=1e6?{n:(v/1e6).toFixed(2).replace('.',','),u:'млн ₴'}:{n:String(Math.round(v/1e3)),u:'тис ₴'}}
function chCtl(){const v=S.chView||'Тиждень',wi=chWi();return '<div class="fch-ctl">'+(v==='Тиждень'?'<div class="seg fwk-nav2">'+FWEEKS.map((w,i)=>'<button class="'+(i===wi?'on':'')+'" data-a="chWk" data-v="'+i+'">Т'+w.w+' · '+w.from+'–'+w.to+'</button>').join('')+'</div>':'<b class="fmn">'+MNOM[DMI].replace(/^./,c=>c.toUpperCase())+' '+DYR+'</b>')+'</div>'}
function calGrid(vals,cellF){const off=dow(1),cells=[];for(let i=0;i<off;i++)cells.push('<div class="cal-c emp"></div>');for(let d=1;d<=MDAYS;d++)cells.push(cellF(d,vals[d-1]));
 return '<div class="cal"><div class="cal-h">'+WDS.map((w,i)=>'<span class="'+(i>=5?'we':'')+'">'+w+'</span>').join('')+'</div><div class="cal-g">'+cells.join('')+'</div></div>'}
function dayModal(d){const a=CHA[S.chLast];if(!a)return;const dp=a.plan/MDAYS,v=a.days[d-1]||0,cum=a.days.slice(0,d).reduce((x,y)=>x+y,0),tot=a.days.slice(0,DLAST()).reduce((x,y)=>x+y,0),has=d<=DLAST(),dd=v-dp,scope=(FINSCOPE||[]).length>1?(S.role==='tu'?'Усі магазини':'Мережа'):esc((store((FINSCOPE||[])[0])||{}).name||'');
 const bar=(l,r,p)=>'<div class="dmb"><div><span>'+l+'</span><b>'+r+'</b></div><span class="pb"><i style="width:'+Math.min(100,p)+'%"></i></span></div>';
 open('<div class="mh dmh"><span class="srh-i">'+ic('cal')+'</span><div><h2>Аналіз дня · '+d+' '+DMONTH+'</h2><div class="sub">'+WDF[dow(d)]+' · '+scope+'</div></div><button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div><div class="mb">'+
  '<div class="dmt"><div><small>Факт за день</small><b>'+(has?UAH(v):'—')+'</b></div><div><small>План на день</small><b>'+UAH(dp)+'</b></div><div><small>Відхилення</small><b class="'+(has?(dd>=0?'g':'r'):'')+'">'+(has?(dd>=0?'+':'−')+UAH(Math.abs(dd)):'—')+'</b></div></div>'+
  (has?bar('Денний план',PCT(v/dp*100),v/dp*100)+bar('Наростом з 1 '+DMONTH,UAH(cum)+' з '+UAH(tot)+' · '+PCT(tot?cum/tot*100:0),tot?cum/tot*100:0):'<div class="gn-empty">Даних за цей день ще немає</div>')+
  (has&&Object.keys(SRD).length?'<p class="dmn">'+ic('alarm')+'Дані за день є оцінкою на основі місячного факту 1С.</p>':'')+
  '<div class="acts dma">'+(d>1?'<button class="btn sec" data-a="chDay" data-v="'+(d-1)+'">'+ic('left')+(d-1)+' '+DMS+'</button>':'')+(d<MDAYS?'<button class="btn sec" data-a="chDay" data-v="'+(d+1)+'">'+ic('right')+(d+1)+' '+DMS+'</button>':'')+'<span class="sp"></span><button class="btn pri" data-a="close">Закрити</button></div></div>')}
/* ---- тиждень до тижня ---- */
const isoW=dt=>{const d=new Date(Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate())),n=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-n);const y=new Date(Date.UTC(d.getUTCFullYear(),0,1));return Math.ceil(((d-y)/864e5+1)/7)};
const FWEEKS=(()=>{const r=[],LD=Object.keys(SRD).length?FDAY:TODAY;let st=1;for(let d=1;d<=LD;d++){if(d===LD||dow(d)===6){r.push({w:isoW(new Date(DYR,DMI,st)),from:st,to:d});st=d+1}}return r})();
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
 return '<div class="pv-wrap pv1w"><table class="pv pv1"><thead><tr><th scope="col" class="tt">Показник</th>'+W.map((w,i)=>'<th scope="col" class="wh'+(i===n-1?' cur':'')+'">Тиждень '+w.w+' <small>'+w.from+'–'+w.to+' '+MS+'</small></th>').join('')+'<th scope="col" class="wh wdl">Δ т/т</th></tr></thead><tbody>'+
 WM.map((m,k)=>{const dd=wDelta(m,W);return '<tr class="'+(k%2?'odd':'')+'" style="--cc:'+WCOL[k]+'"><th scope="row" class="tt cat"><span class="cdot"></span>'+m.l+'</th>'+W.map((w,i)=>{const v=m.v(w),up=i?wDelta(m,W.slice(0,i+1)).d>=0:null;return '<td class="wv'+(i===n-1?' cur':'')+'"><span class="nv nv-'+lv(m,v,up)+'">'+m.f(v)+'</span>'+(up==null?'<i class="sp"></i>':'<i class="'+(up?'up':'dn')+'">'+(up?'▲':'▼')+'</i>')+'</td>'}).join('')+'<td class="wdl"><span class="wd '+(dd.d>=0?'up':'dn')+'">'+dd.txt+'</span></td></tr>'}).join('')+'</tbody></table></div>'}
function openSellerFin(key){const[sid,pid]=key.split('|'),a=sellerFin(sid,pid);if(!a)return;const c=finCalc(a),W=sellerWeeks(sid,pid),st=store(sid);
 const all=[];STORES.forEach(s2=>FIN[s2.id].sellers.forEach(x=>all.push(x)));const inStore=[...FIN[sid].sellers].sort((x,y)=>y.fact-x.fact),rs=inStore.findIndex(x=>x.id===pid)+1,mine=S.role==='lead'?all:(S.role==='tu'?MINE:[st]).flatMap(s2=>FIN[s2.id].sellers),rr=[...mine].sort((x,y)=>y.fact-x.fact).findIndex(x=>x.id===pid)+1;
 const ini=String(a.name).split(' ').map(w=>w[0]).slice(0,2).join(''),pct=okN(c.pct)?c.pct:0,left=MDAYS-FDAY;
 const hero='<div class="sfh"><div class="ovh fh2"><div class="ovh-l"><span class="ovh-t">План на '+MNOM[DMI]+'</span><div class="ovh-v">'+UAH(a.fact)+'</div><div class="ovh-s">з '+MLN(a.plan)+'</div><div class="ovh-d r">'+(c.dev>=0?'Випередження ':'Відставання ')+MLN(Math.abs(c.dev))+'</div></div><div class="ovh-g">'+vpGauge(pct)+'<div class="ovh-gi"><b>'+pctT(pct)+'%</b><span>плану</span></div></div></div>'+
  '<div class="sfi"><div class="kc2-d"><span class="ava2">'+esc(ini)+'</span><div><b>'+esc(a.name)+'</b><small>'+esc(a.role||'')+' · '+esc(st.name)+'</small></div></div><div class="dmt"><div><small>Місце в ТТ</small><b>'+rs+' із '+inStore.length+'</b></div>'+(mine.length>inStore.length?'<div><small>'+(S.role==='lead'?'У мережі':'У регіоні')+'</small><b>'+rr+' із '+mine.length+'</b></div>':'')+'<div><small>Чеків</small><b>'+nf.format(a.checks||0)+'</b></div><div><small>Прогноз</small><b>'+(okN(c.forecast)?MLN(c.forecast):'—')+'</b></div></div></div></div>';
 const strip='<div class="dmt st4"><div><small>План на '+FDAY+' '+DMONTH+'</small><b>'+MLN(c.planToDate)+'</b></div><div><small>Факт за '+FDAY+' '+DMONTH+'</small><b>'+UAH(a.today||0)+' з '+MLN(c.todayPlan)+'</b></div><div><small>Потрібно за день</small><b>'+MLN(c.perDay)+'</b></div><div><small>До кінця місяця</small><b>'+left+' '+(left%10===1&&left!==11?'день':left%10>=2&&left%10<=4&&(left<10||left>20)?'дні':'днів')+'</b></div></div>';
 const cards='<div class="sfc">'+FM.filter(m=>['serv','acc','bu','buServ','avg','conv','rass','fc'].includes(m.k)).map(m=>{const v=m.v(c),has=okN(v)&&!(m.big&&!a[m.k==='bu'?'bu':'buServ']&&false),ok=has&&r1(v)>=r1(m.t),val=m.big?m.big(a):has?m.f(v):'—';const nodata=!has||(['serv','acc','bu','buServ'].includes(m.k)&&!a.fact);
  return '<div class="sfx"><span class="sfx-l">'+esc(m.l)+'</span><div class="sfx-v"><b>'+(nodata&&!m.big?'—':val.replace(/ млн ₴| тис ₴/,x=>x))+'</b>'+(nodata?'':'<span class="dp '+(ok?'g':'r')+'">'+(m.f===PCT?vpp(v-m.t):(v>=m.t?'+':'−')+m.f(Math.abs(v-m.t)))+'</span>')+'</div><div class="sfx-f"><span>Ціль '+m.tf(m.t)+'</span>'+(nodata?'<span>Немає даних</span>':'')+'</div></div>'}).join('')+'</div>';
 const ch=a.fact?finChart(a):'<div class="emp2"><span>'+ic('trend')+'</span><b>Немає даних для розрахунку</b><small>Товарообіг за цей період дорівнює нулю.</small></div>';
 open('<div class="mh"><div><h2>'+esc(a.name)+'</h2><div class="sub">'+esc(st.name)+' · '+esc(st.city)+'</div></div><button class="btn pri" data-person="'+key+'">'+ic('users')+'Картка співробітника</button><button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div><div class="mb sfin">'+hero+strip+cards+
  '<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('table')+'</span><h2>Тиждень до тижня</h2></div><div class="sec-b">'+wowTable(W)+'</div></section><section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('chart')+'</span><h2>Товарообіг по днях</h2></div><div class="sec-b">'+ch+'</div></section></div>');modal.classList.add('mbig','msf','fdm')}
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
for(let i=WM.length-1;i>=0;i--)if(['Середній чек','Кількість чеків','Розстрочка / кредит'].includes(WM[i].l))WM.splice(i,1);
function wDelta(m,W){const n=W.length;if(n<2)return null;const a=W[n-1],b=W[n-2];let d;if(m.t==='pp')d=m.v(a)-m.v(b);else if(m.t==='sum'||(m.t==='rel'&&!m.k))d=b.same?(m.v(a)/(m.k||m.t==='rel'&&!m.k?1:1))/(m.v(b)*(m.t==='rel'?b.same*b.eff/a.eff:b.same))*100-100:(m.v(a)/a.eff)/(m.v(b)/b.eff)*100-100;else d=m.v(a)/m.v(b)*100-100;if(!isFinite(d))return{d:0,txt:'—'};return{d,txt:(d>=0?'+':'−')+(m.t==='pp'?PCT(Math.abs(d)).replace('%',' п.п.'):PCT(Math.abs(d)))}}
function finWoW(list){const W=finWeeks(list),n=W.length;
 return '<div class="wow-wrap"><table class="wow pvs"><thead><tr><th scope="col">Показник</th>'+W.map((w,i)=>'<th scope="col"'+(i===n-1?' class="cur"':'')+'><b>Тиждень '+w.w+'</b><small>'+w.from+'–'+w.to+' '+DMS+(i===n-1?' · поточний':'')+'</small></th>').join('')+'<th scope="col" class="dl">Тиж / тиж</th></tr></thead><tbody>'+
 WM.map((m,mi)=>{const vals=W.map(m.v),dd=wDelta(m,W);return '<tr style="--cc:'+WCOL[mi]+'"><th scope="row"><span class="cdot"></span>'+m.l+'</th>'+vals.map((v,i)=>{const up=i?wDelta(m,W.slice(0,i+1)).d>=0:null;return '<td data-l="Тиж. '+W[i].w+'"'+(i===n-1?' class="cur"':'')+'><b>'+m.f(v)+'</b>'+(up==null?'<i class="sp"></i>':'<i class="'+(up?'up':'dn')+'">'+(up?'▲':'▼')+'</i>')+'</td>'}).join('')+'<td class="dl" data-l="Тиж/тиж"><span class="wd '+(dd&&dd.d>=0?'up':'dn')+'">'+(dd?dd.txt:'—')+'</span></td></tr>'}).join('')+
 '</tbody></table></div><div class="legend"><span>Поточний тиждень порівнюється з попереднім. Суми порівнюються з тими самими днями минулого тижня ('+(W[n-2]&&W[n-2].span||'')+'), бо поточний тиждень ще не закінчився; частки — у п.п. ▲ зелений — краще, ▼ червоний — гірше.</span></div>'}
const WCAT_DEF=['Товарооборот','Виконання плану','Частка послуг','Сума послуг','Частка аксесуарів','Сума аксесуарів','Сума Б/В','Послуги Б/В','Конверсія'];
const WCOL=['#ff9f4d','#4da3ff','#2fd47a','#b57cff','#ffbb3d','#3dd6d0','#ff6b9a','#9aa7ff','#7fd36b','#ff8a65','#64b5f6','#f06292','#aed581'];
function finWoWStores(list,big){const cats=WM.filter(m=>(S.wowCats||WCAT_DEF).includes(m.l)),W0=finWeeks(list),n=W0.length;
 const fsz=S.pvFs||'M',chips=(big?'<div class="pv-tb"><div class="pv-fs" role="group" aria-label="Розмір шрифту"><button data-a="pvFs" data-v="-" aria-label="Менший шрифт">A−</button><span>'+{S:'Дрібний',M:'Середній',L:'Великий'}[fsz]+'</span><button data-a="pvFs" data-v="+" aria-label="Більший шрифт">A+</button></div>':'')+((()=>{const sel=S.wowCats||WCAT_DEF;return '<div class="pvf"><button class="pvf-b'+(S.pvFilt?' on':'')+'" data-a="pvFilt" aria-expanded="'+!!S.pvFilt+'">'+ic('filter')+'Категорії <b>'+sel.length+' / '+WM.length+'</b><span class="cv">▾</span></button>'+
 '<div class="pvf-sel">'+sel.map(l=>'<span class="pvf-tag" style="--cc:'+WCOL[WM.findIndex(m=>m.l===l)]+'">'+l+'</span>').join('')+'</div>'+
 (S.pvFilt?'<div class="pvf-pop"><div class="pvf-top"><b>Що показувати в таблиці</b><span><button class="lnk" data-a="wowAll" data-v="all">Усі</button><button class="lnk" data-a="wowAll" data-v="def">Стандартні</button><button class="lnk" data-a="wowAll" data-v="none">Жодної</button></span></div><div class="pvf-list">'+WM.map((m,i)=>'<label class="pvf-i" style="--cc:'+WCOL[i]+'"><input type="checkbox" data-wc="'+m.l+'"'+(sel.includes(m.l)?' checked':'')+'><i></i>'+m.l+'</label>').join('')+'</div><button class="btn pri pvf-ok" data-a="pvFilt">Готово</button></div>':'')+'</div>'+(big?'</div>':'')})());
 const TG={'Виконання плану':100,'Частка послуг':TGT.serv,'Частка аксесуарів':TGT.acc,'Послуги Б/В':TGT.buServ,'Середній чек':TGT.avg,'Конверсія':TGT.conv,'Розстрочка / кредит':TGT.rass};
 const lvC=(m,v,up)=>{const t=TG[m.l];if(t!=null)return v>=t?'g':v>=t*(m.l==='Виконання плану'?.9:.9)?'a':'r';return up==null?'n':up?'g':'r'};
 const MXW={};if(list.length>1)cats.forEach(m=>{const v=list.map(st=>m.v(finWeeks([st])[n-1])).filter(x=>isFinite(x));MXW[m.l]=v.length?Math.max(...v):null});
 const cell=(m,W,i,isSt)=>{const v=m.v(W[i]),up=i?wDelta(m,W.slice(0,i+1)).d>=0:null,cr=isSt&&i===n-1&&MXW[m.l]!=null&&isFinite(v)&&Math.round(v*10)===Math.round(MXW[m.l]*10);return '<td class="wv'+(i===n-1?' cur':'')+(i===0?' gs':'')+'"><span class="nv nv-'+lvC(m,v,up)+(cr?' crw':'')+'">'+(cr?ic('crown'):'')+m.f(v)+'</span>'+(up==null?'<i class="sp"></i>':'<i class="'+(up?'up':'dn')+'">'+(up?'▲':'▼')+'</i>')+'</td>'};
 const dcell=(m,W)=>{const dd=wDelta(m,W);return '<td class="wdl"><span class="wd '+(dd.d>=0?'up':'dn')+'">'+dd.txt+'</span></td>'};
 const row=(label,sub,W,cls,attr,k)=>{const d0=wDelta(WM[0],W).d,stc=d0>=0?'ok':d0>-8?'wip':'bad';return '<tr class="'+cls+' st-'+stc+'"'+(attr||'')+'><th scope="row" class="tt"><span class="tt-in">'+(k==null?'<span class="tt-av tot">'+ic('chart')+'</span>':'<span class="tt-av" style="--h:'+((k*47+20)%360)+'">'+label.replace(/&[^;]+;/g,'').replace(/№/g,'').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()+'</span>')+'<span class="tt-tx"><b>'+label+'</b><small>'+sub+'</small></span></span></th>'+cats.map(m=>W.map((_,i)=>cell(m,W,i,k!=null)).join('')+dcell(m,W)).join('')+'</tr>'};
 const srtI=(l,c)=>{const p=S.pvSort,on=p&&p.k===l&&(c==='d'?(p.col==null||p.col==='d'):p.col===c);return '<i class="srt">'+(on?(p.dir>0?'▲':'▼'):'⇅')+'</i>'};
 let ord=[...list].sort((a,b)=>finAgg([b]).fact-finAgg([a]).fact);const ps=S.pvSort;if(ps){const m=WM.find(x=>x.l===ps.k);if(m){const val=st=>{const W=finWeeks([st]);return ps.col==null||ps.col==='d'?wDelta(m,W).d:m.v(W[ps.col])};ord.sort((a,b)=>(val(b)-val(a))*(ps.dir>0?-1:1))}}
 const head='<thead><tr><th scope="col" rowspan="2" class="tt">Торгова точка</th>'+cats.map(m=>'<th scope="colgroup" colspan="'+(n+1)+'" class="cg'+(S.pvSort&&S.pvSort.k===m.l?' srt':'')+'" style="--cc:'+WCOL[WM.indexOf(m)]+'"><button class="cgb" data-a="pvSort" data-v="'+m.l+'" title="Сортувати ТТ за Δ т/т">'+m.l+'<span>'+(S.pvSort&&S.pvSort.k===m.l?(S.pvSort.dir>0?'▲':'▼'):'⇅')+'</span></button><button class="cgpk" data-fm="'+(m.k||m.dk)+'" title="Рейтинг ПК: '+m.l+'">'+ic('users')+'ПК</button></th>').join('')+'</tr><tr>'+cats.map(m=>W0.map((w,i)=>'<th scope="col" class="wh'+(i===n-1?' cur':'')+(i===0?' gs':'')+'" style="--cc:'+WCOL[WM.indexOf(m)]+'"><button class="whb'+(S.pvSort&&S.pvSort.k===m.l&&S.pvSort.col===i?' on':'')+'" data-a="pvSort2" data-v="'+m.l+'|'+i+'" title="Сортувати за цим тижнем">Т'+w.w+' <small>'+w.from+'–'+w.to+'</small>'+srtI(m.l,i)+'</button></th>').join('')+'<th scope="col" class="wh wdl" style="--cc:'+WCOL[WM.indexOf(m)]+'"><button class="whb'+(S.pvSort&&S.pvSort.k===m.l&&(S.pvSort.col==null||S.pvSort.col==='d')?' on':'')+'" data-a="pvSort2" data-v="'+m.l+'|d" title="Сортувати за зміною">Δ т/т'+srtI(m.l,'d')+'</button></th>').join('')+'</tr></thead>';
 const body='<tbody>'+(list.length>1?row(list.length===STORES.length?'Уся мережа':S.role==='lead'?'Регіон '+esc(S.finReg||''):TUREG(),list.length+' ТТ · разом',W0,'tot'):'')+ord.map((s,k)=>row(esc(s.name),esc(s.city)+(S.role==='lead'?' · '+esc(s.tu):''),finWeeks([s]),k%2?'odd':'',' data-finpick="'+s.id+'" tabindex="0"',list.indexOf(s))).join('')+'</tbody>';
 const sortTxt=S.pvSort?S.pvSort.k+' · '+(S.pvSort.col==null||S.pvSort.col==='d'?'Δ т/т':'Т'+W0[S.pvSort.col].w)+' '+(S.pvSort.dir>0?'▲':'▼'):'';
 if(list.length===1){const W=W0,tb='<table class="pv pv1'+(big?' big fs-'+fsz:'')+'"><thead><tr><th scope="col" class="tt">Показник</th>'+W.map((w,i)=>'<th scope="col" class="wh'+(i===n-1?' cur':'')+'">Тиждень '+w.w+' <small>'+w.from+'–'+w.to+' '+DMS+(i===n-1?' · поточний':'')+'</small></th>').join('')+'<th scope="col" class="wh wdl">Δ т/т</th></tr></thead><tbody>'+cats.map((m,k)=>'<tr class="'+(k%2?'odd':'')+'" style="--cc:'+WCOL[WM.indexOf(m)]+'"><th scope="row" class="tt cat"><button class="cat-go" data-fm="'+(m.k||m.dk)+'" title="Рейтинг ПК: '+m.l+'"><span class="cdot"></span>'+m.l+'<span class="cat-pk">'+ic('users')+'ПК</span></button></th>'+W.map((_,i)=>cell(m,W,i)).join('')+dcell(m,W)+'</tr>').join('')+'</tbody></table>';
  const wrap=cats.length?'<div class="pv-wrap'+(big?' big':'')+' pv1w">'+tb+'</div>':'<div class="empty">Оберіть хоча б одну категорію</div>';
  return big?'<div class="pvh">'+S._pvT+chips+'<button class="ibtn pvh-x" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div>'+wrap:chips+wrap}
 if(big)return '<div class="pvh">'+S._pvT+chips+(S.pvSort?'<span class="pvh-s" title="Сортування">⇅ '+sortTxt+'<button data-a="pvSort" data-v="" aria-label="Скинути сортування">✕</button></span>':'')+'<button class="ibtn pvh-x" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div>'+(cats.length?'<div class="pv-wrap big"><table class="pv big fs-'+fsz+'">'+head+body+'</table></div>':'<div class="empty">Оберіть хоча б одну категорію</div>');
 return chips+(S.pvSort?'<div class="pv-sort">Сортування: <b>'+S.pvSort.k+' · '+(S.pvSort.col==null||S.pvSort.col==='d'?'Δ т/т':'Т'+W0[S.pvSort.col].w)+' · '+(S.pvSort.dir>0?'від гіршого до кращого':'від кращого до гіршого')+'</b> <button class="lnk" data-a="pvSort" data-v="">скинути</button></div>':'')+(cats.length?'<div class="pv-wrap'+(big?' big':'')+'"><table class="pv'+(big?' big fs-'+fsz:'')+'">'+head+body+'</table></div>':'<div class="empty">Оберіть хоча б одну категорію</div>')+(big?'':'<div class="legend"><span>Тижні '+DMONTH+', Т'+W0[n-1].w+' — поточний (виділено). Δ т/т — поточний тиждень проти тих самих днів минулого ('+(W0[n-2]&&W0[n-2].span||'')+'). ▲ зелений — краще, ▼ червоний — гірше. Натисніть на назву категорії, щоб відсортувати ТТ за зміною; на ТТ — щоб відкрити її.'+(big?'':' Кнопка «Розгорнути» відкриває таблицю на весь екран.')+'</span></div>');
}
function pvOpen(){const list=(FINSCOPE||[]).map(store);S._pvT='<div class="pvh-t"><b>'+ic('expand')+'Тиждень до тижня</b><small>'+(list.length===1?esc(list[0].name)+' · '+esc(list[0].city)+'</small></div>':'')+(list.length===1?'':'')+(list.length===1?'':(list.length===STORES.length?'Уся мережа':S.role==='lead'?'Регіон '+esc(S.finReg||''):TUREG())+' · '+list.length+' ТТ</small></div>');open('<div class="mb pvm">'+finWoWStores(list,true)+'</div>');modal.classList.add('mfull')}
const CHM=[{k:'to',l:'Товарооборот'},{k:'serv',l:'Частка послуг'},{k:'acc',l:'Частка аксесуарів'},{k:'bu',l:'Б/В у ТО'},{k:'buServ',l:'Послуги Б/В'},{k:'conv',l:'Конверсія'}];
const CHA={};let CHN=0;
function dayParts(a){const key=String(Math.round(a.fact)),C=['serv','acc','bu','buServ','checks','visitors','rass'],W={};C.forEach(c=>{const w=a.days.map((v,i)=>v*(1+(hsh(key+c+i)-.5)*.5)),t=w.reduce((x,y)=>x+y,0)||1;W[c]=w.map(v=>v*a[c]/t)});return a.days.map((v,i)=>{const o={fact:v,plan:a.plan/MDAYS};C.forEach(c=>o[c]=W[c][i]);return o})}
function finChartM(a,k,id){const m=FM.find(x=>x.k===k),P=dayParts(a),cv=o=>finCalc({...o,plan:a.plan}),L=DLAST(),val=P.map((o,i)=>i<L?m.v(cv(o)):0),mx=Math.max(...val.filter(isFinite),m.t)*1.18;
 let WV=null;const bands=FWEEKS.filter((w,i)=>i===chWi()).map(w=>{const ds=P.slice(w.from-1,w.to),ag=ds.reduce((x,o)=>{Object.keys(o).forEach(q=>x[q]=(x[q]||0)+o[q]);return x},{}),wv=m.v(cv(ag));WV=wv;const st=w.to===TODAY?'wip':wv>=m.t?'ok':'bad';
  return '<div class="fwk" style="flex:'+ds.length+'"><div class="fwk-h st-'+st+'"><b>Тиждень '+w.w+'</b><span>'+m.f(wv)+' · ціль '+m.tf(m.t)+'</span></div><div class="fwk-b">'+ds.map((o,i)=>{const d=w.from+i,v=val[d-1],st2=d===TODAY?'wip':v>=m.t?'ok':'bad';
   return '<div class="fcb2" title="'+d+' '+MONTH+', '+WDS[dow(d)]+': '+m.f(v)+'"><span class="fcl">'+m.f(v).replace(' ₴','')+'</span><span class="fcv2 st-'+st2+'" style="height:'+(v/mx*100).toFixed(1)+'%"></span></div>'}).join('')+'<span class="fpl" style="bottom:'+(m.t/mx*100).toFixed(2)+'%"></span></div><div class="fwk-x">'+ds.map((o,i)=>{const d=w.from+i,v=val[d-1],dd=v-m.t;return '<div><b class="'+(dow(d)>=5?'we':'')+'">'+d+'</b><small>'+WDS[dow(d)]+'</small><i class="'+(v>=m.t?'g':d===TODAY?'a':'r')+'">'+(dd>=0?'+':'−')+(m.pp?(Math.round(Math.abs(dd)*10)/10+'').replace('.',','):Math.round(Math.abs(dd)/100)/10+'к')+'</i></div>'}).join('')+'</div></div>'}).join('');
 return '<div class="fch2-top"><span class="fpl-k"><i></i>ціль '+m.tf(m.t)+'</span><span class="fsum">'+(WV!=null&&isFinite(WV)?m.f(WV)+' за тиждень · Ціль '+m.tf(m.t):m.l+' по днях')+'</span></div><div class="fch2-scroll"><div class="fch2" style="--n:1;min-width:0">'+bands+'</div></div><div class="legend"><span>Під датою — відхилення від цілі'+(m.pp?' (п.п.)':' (тис ₴)')+'. Зелений — у цілі, червоний — нижче, жовтий — сьогодні (ще триває).</span></div>'}
function finChart(a){const id='ch'+(++CHN);CHA[id]=a;S.chLast=id;const k=S.chM||'to';return '<div class="fch-wrap m-'+k+'" id="'+id+'"><div class="fch-sw seg">'+CHM.map(x=>'<button class="'+(x.k===k?'on':'')+'" data-a="chM" data-v="'+x.k+'" data-ch="'+id+'">'+x.l+'</button>').join('')+'</div>'+chCtl()+(k==='to'?finChartTO(a):finChartM(a,k,id))+'</div>'}
function finChartTO(a){const dp=a.plan/MDAYS,L=DLAST(),view=S.chView||'Тиждень';a.exact=null;
 if(view==='Місяць'){const tot=a.days.slice(0,L).reduce((x,y)=>x+y,0);
  return '<div class="fch2-top"><span class="fpl-k"><i></i>план на день '+MLN(dp)+'</span><span class="fsum m">Факт '+MLN(tot)+' за 1–'+L+' '+DMONTH+' · План '+MLN(dp)+' на день</span></div><div class="cal-wrap">'+calGrid(a.days,(d,v)=>{const has=d<=L,p=has?v/dp*100:0,st=!has?'plan':p>=100?'ok':p>=90?'wip':'bad',u=unitL(v||0);
   return '<button class="cal-c st-'+st+(d===TODAY?' today':'')+(dow(d)>=5?' we':'')+'" data-a="chDay" data-v="'+d+'"><span class="cd">'+d+'</span>'+(has?'<b>'+u.n+'<small> '+u.u+'</small></b><i>'+Math.round(p)+'%</i>':'<small class="cn">'+(d>L&&d<=TODAY?'немає даних':'план '+unitL(dp).n+' '+unitL(dp).u)+'</small>')+'</button>'})+'</div><div class="legend"><span>% — від денного плану. Натисніть на день, щоб побачити аналіз дня.</span></div>'}
 const w=FWEEKS[chWi()],ds=[];for(let d=w.from;d<=w.to;d++)ds.push(d);const mx=Math.max(...ds.map(d=>a.days[d-1]||0),dp)*1.2;
 const has=d=>d<=L,sum=ds.filter(has).reduce((x,d)=>x+(a.days[d-1]||0),0),nd=ds.filter(has).length,pp=nd?sum/(dp*nd)*100:0,st=!nd?'plan':pp>=100?'ok':'bad';
 return '<div class="fch2-top"><span class="fpl-k"><i></i>план на день '+MLN(dp)+'</span><span class="fsum">'+(nd?MLN(sum)+' за тиждень · '+PCT(pp)+' плану':'Даних ще немає')+'</span></div><div class="fwk1 st-'+st+'"><div class="fwk-b">'+ds.map(d=>{const v=a.days[d-1]||0,p=v/dp*100,s2=!has(d)?'plan':v>=dp?'ok':'bad',u=unitL(v);
   return '<button class="fcb2" data-a="chDay" data-v="'+d+'" title="'+d+' '+DMONTH+', '+WDS[dow(d)]+(has(d)?': '+UAH(v)+' · '+Math.round(p)+'% денного плану':': даних ще немає')+'">'+(has(d)?'<span class="fcl">'+u.n+'<small>'+u.u+'</small></span><span class="fcv2 st-'+s2+'" style="height:'+(v/mx*100).toFixed(1)+'%"></span>':'<span class="fcl nd">—</span><span class="fcv2 nd" style="height:8%"></span>')+'</button>'}).join('')+'<span class="fpl" style="bottom:'+(dp/mx*100).toFixed(2)+'%"></span></div><div class="fwk-x">'+ds.map(d=>{const v=a.days[d-1]||0,p=v/dp*100;return '<div><b class="'+(dow(d)>=5?'we':'')+'">'+d+'</b><small>'+WDS[dow(d)]+'</small>'+(has(d)?'<i class="'+(p>=100?'g':'r')+'">'+Math.round(p)+'%</i>':'<i class="n">—</i>')+'</div>'}).join('')+'</div></div><div class="legend"><span>Над стовпчиком — факт за день у ₴, під датою — % денного плану. Натисніть на день — аналіз дня (план / факт / наростом).</span></div>';
}
const RKG={'Валові':[{l:'Товарооборот',s:'ТО',v:x=>x.fact,f:MLN},{l:'Виконання плану',s:'План',v:x=>x.fact/x.plan*100,f:PCT,pace:1},{l:'Сума послуг',s:'Послуги',v:x=>x.serv,f:MLN},{l:'Сума аксесуарів',s:'Аксес.',v:x=>x.acc,f:MLN},{l:'Сума Б/В',s:'Б/В',v:x=>x.bu||0,f:MLN}],
 'Фокусні':[{l:'Частка послуг',s:'Послуги',v:x=>x.serv/x.fact*100,f:PCT,t:TGT.serv},{l:'Частка аксесуарів',s:'Аксес.',v:x=>x.acc/x.fact*100,f:PCT,t:TGT.acc},{l:'Середній чек',s:'Сер. чек',v:x=>x.fact/x.checks,f:UAH,t:TGT.avg},{l:'Конверсія',s:'Конв.',v:x=>x.checks/x.visitors*100,f:PCT,t:TGT.conv},{l:'Розстрочка',s:'Розстр.',v:x=>x.rass/x.checks*100,f:PCT,t:TGT.rass}],
 'Б/В':[{l:'Сума Б/В',s:'Сума Б/В',v:x=>x.bu||0,f:MLN},{l:'Послуги Б/В',s:'Послуги Б/В',v:x=>x.buServ/x.bu*100,f:PCT,t:TGT.buServ},{l:'Частка Б/В у ТО',s:'Частка Б/В',v:x=>x.bu/x.fact*100,f:PCT,t:TGT.bu},{l:'Товарооборот',s:'ТО',v:x=>x.fact,f:MLN}]};
Object.values(RKG).forEach(L=>{for(let i=L.length-1;i>=0;i--)if(['Середній чек','Розстрочка / кредит','Розстрочка','Кількість чеків'].includes(L[i].l))L.splice(i,1)});
function rkSel(){const g=RKG[S.rkG]?S.rkG:'Валові',L=RKG[g],m=L.find(x=>x.l===S.rkM)||L[0];return{g,L,m}}
const rkFull=x=>x.sf&&x.pid&&x.bu==null?{...sellerFin(...x.pid.split('|')),...x}:x;
const rkSort=rows=>{const{m}=rkSel();return rows.map(rkFull).sort((a,b)=>(m.v(b)||0)-(m.v(a)||0))};
const rkSt=(x,m)=>m.t!=null?lvl3(m.v(x)/m.t*100,100,90):lvl3(x.fact/x.plan*100/finCalc(x).elapsedPct*100,100,93);
function rkTabs(){const{g,L,m}=rkSel();return '<div class="rk-tabs"><div class="tabs">'+seg(Object.keys(RKG),g,'rkG')+'</div><div class="rk-ms">'+L.map(x=>'<button class="rk-m'+(x===m?' on':'')+'" data-a="rkM" data-v="'+esc(x.l)+'">'+x.l+(x.t!=null?' <small>ціль '+x.f(x.t)+'</small>':'')+'</button>').join('')+'</div></div>'}
function finRank(rows,lim,isP,one){const{g,L,m}=rkSel(),all=rkSort(rows),r=all.slice(0,lim||1e9),MX={};
 L.forEach(c=>{const v=all.map(c.v).filter(x=>isFinite(x)&&x>0);MX[c.l]=v.length?r1(Math.max(...v)):null});
 let place=0,last=null;const pl=r.map((x,i)=>{const v=m.v(x);if(!isFinite(v))return null;if(r1(v)!==last){place=i+1;last=r1(v)}return place});
 const allSame=all.length>1&&all.every(x=>r1(m.v(x)||0)===r1(m.v(all[0])||0));
 const ini=n=>String(n).split(' ').map(w=>w[0]).slice(0,2).join('');
 const td=(x,c)=>{const v=c.v(x);if(!isFinite(v))return '<td class="ra'+(c===m?' srt':'')+'"><span class="dash">—</span></td>';const top=!allSame&&MX[c.l]!=null&&v>0&&r1(v)===MX[c.l];return '<td class="ra'+(c===m?' srt':'')+'">'+(top?'<span class="crw">'+ic('crown')+c.f(v)+'</span>':c===m?'<b>'+c.f(v)+'</b>':c.f(v))+'</td>'};
 return '<div class="rkt">'+L.map(x=>'<button class="'+(x===m?'on':'')+'" data-a="rkM" data-v="'+esc(x.l)+'">'+x.l+'</button>').join('')+'</div><div class="scroll"><table class="dt dtc rk2"><thead><tr><th class="c">№</th><th>'+(isP?'Співробітник':'Магазин')+'</th>'+(isP?'<th>Торгова точка</th>':'')+L.map(c=>'<th class="ra'+(c===m?' srt':'')+'"><button data-a="rkM" data-v="'+esc(c.l)+'">'+c.s.replace('ТО','Товарообіг')+(c===m?' ↓':'')+'</button></th>').join('')+'<th></th></tr></thead><tbody>'+
  r.map((x,i)=>{const p=allSame?i+1:pl[i],med=!allSame&&p&&p<=3;const who=isP?'<td><span class="stc"><span class="ava2">'+esc(ini(x.name))+'</span><span><b>'+esc(x.name)+'</b><small>'+esc((x.sub||'').split(' · ')[0])+'</small></span></span></td><td class="m">'+esc(x.stn||'')+'</td>':'<td><b>'+esc(x.name)+'</b><small>'+esc(x.sub||'')+'</small></td>';
   return '<tr class="rc'+(med?' m'+p:'')+'" '+(x.sid?'data-finpick="'+x.sid+'"':x.sf?'data-sfin="'+x.pid+'"':x.pid?'data-person="'+x.pid+'"':'')+' tabindex="0"><td class="c">'+(med?'<span class="medal m'+p+'">'+p+'</span>':'<span class="rkn">'+(p||'—')+'</span>')+'</td>'+who+L.map(c=>td(x,c)).join('')+'<td class="c chev">'+ic('right')+'</td></tr>'}).join('')+'</tbody></table></div>'}
function vRating(){
 let list,scopeSel='';
 if(S.role==='store')list=[store(S.me)];
 else if(S.role==='tu')list=S.sel==='all'?MINE:[store(S.sel)];
 else{const regs=[...new Set(STORES.map(s=>s.region))],F=S.finReg||'Уся мережа';list=F==='Уся мережа'?STORES:STORES.filter(s=>s.region===F);scopeSel='<div class="ptools" style="margin-bottom:12px">'+seg(['Уся мережа',...regs],F,'finReg')+'</div>'}
 const one=list.length===1,opts=one?['Рейтинг ПК']:S.role==='lead'?['Рейтинг ТТ','Рейтинг ПК','Директори']:['Рейтинг ТТ','Рейтинг ПК'];
 let K=S.rtK&&opts.includes(S.rtK)?S.rtK:opts[0];
 const scopeN=S.role==='lead'?(list.length===STORES.length?'Уся мережа':'Регіон '+S.finReg):one?list[0].name:TUREG();
 let rows;
 if(K==='Рейтинг ТТ')rows=list.map(s=>({...finAgg([s]),name:s.name,sid:s.id,sub:s.city+(S.role==='lead'?' · '+s.tu:'')}));
 else if(K==='Директори')rows=list.map(st=>{const d=STAFF[st.id].find(p=>p.role==='Директор');return d?{...finAgg([st]),name:d.name,pid:st.id+'|'+d.id,sub:'Директор',stn:st.name}:null}).filter(Boolean);
 else{rows=[];list.forEach(st=>FIN[st.id].sellers.forEach(x=>rows.push({...x,sf:1,pid:st.id+'|'+x.id,sub:x.role,stn:st.name})))}
 const isP=K!=='Рейтинг ТТ',sorted=rkSort(rows),RM=rkSel().m,tot=rows.length,lim=isP&&!S.finAll?60:1e9;
 const same=tot>1&&sorted.every(x=>r1(RM.v(x)||0)===r1(RM.v(sorted[0])||0));
 const tabs='<!--ACT-->'+seg(opts,K,'rtK')+'<!--/ACT-->';
 const plp=x=>x.plan?x.fact/x.plan*100:0;
 const pod=!same&&tot>=3?'<div class="pod2">'+sorted.slice(0,3).map((x,i)=>'<button class="pd'+(i===0?' dk':'')+'" '+(x.sid?'data-finpick="'+x.sid+'"':x.sf?'data-sfin="'+x.pid+'"':'data-person="'+x.pid+'"')+'><div class="pd-t"><div><b>'+esc(x.name)+'</b><small>'+ic('pin')+esc(x.stn||(x.sub||'').split(' · ')[0])+'</small></div><span class="medal big m'+(i+1)+'">'+(i+1)+'</span></div><div class="pd-v">'+RM.f(RM.v(x))+'</div><div class="pd-b"><span>'+PCT(plp(x))+' плану</span><span class="pb"><i style="width:'+Math.min(100,plp(x))+'%"></i></span></div></button>').join('')+'</div>':
  (isP?'<div class="pbn"><div><b>'+ic('users')+'Рейтинг '+(K==='Директори'?'директорів':'продавців-консультантів')+'</b><span>'+(same?'Усі результати однакові. Лідерів буде видно після оновлення продажів.':'Найкращі за обраним показником')+'</span></div><div class="r"><b>'+tot+' '+(tot%10===1&&tot%100!==11?'учасник':tot%10>=2&&tot%10<=4&&(tot%100<10||tot%100>=20)?'учасники':'учасників')+'</b><span>'+esc(scopeN)+'</span></div></div>':'');
 const title=K==='Рейтинг ТТ'?'Рейтинг магазинів':K==='Директори'?'Директори':'Продавці-консультанти';
 const foot=one?(()=>{const a=finAgg(list);return '<div class="rkf"><div><small>Магазин</small><b>'+esc(list[0].name)+'</b></div><div><small>Місто</small><b>'+esc(list[0].city)+'</b></div><div><small>ТО магазину</small><b>'+MLN(a.fact)+'</b></div><div><small>План</small><b>'+PCT(plp(a))+'</b></div></div><p class="ft-note">'+ic('alarm')+'Суми продавців із вивантаження «ПК» показано окремо від обороту магазину.</p>'})():'';
 return tabs+scopeSel+pod+'<section class="crd"><div class="crd-h"><span class="ic-w o">'+ic('trophy')+'</span><h2>'+title+'</h2><span class="cbadge">'+tot+'</span><span class="sp"></span><div class="vp-sw2">'+Object.keys(RKG).map(gk=>'<button class="'+(gk===rkSel().g?'on':'')+'" data-a="rkG" data-v="'+gk+'">'+gk+'</button>').join('')+'</div></div>'+(tot?finRank(rows,lim,isP,one):'<div class="emp2"><span>'+ic('db')+'</span><b>Немає даних</b><small>У вивантаженні «ПК» за цей період немає записів.</small></div>')+(tot>lim?'<button class="btn sec" style="margin:0 22px 18px;width:calc(100% - 44px)" data-a="finAll">Показати всіх ('+tot+')</button>':'')+'</section>'+foot;
}
function finTop(a,c,title,list){const R=list.map(x=>SRD[x.id]).filter(Boolean),K=R.filter(r=>r.dk!=null),kav=K.length?K.reduce((x,r)=>x+r.dk,0)/K.length:null,bs=R.reduce((x,r)=>x+(r.db||0),0),one=list.length===1;
 const kv=one?(R[0]&&R[0].dk!=null?R[0].dk:null):kav,bv=one?(R[0]&&R[0].db!=null?R[0].db:null):(bs||null);
 const sc=(icon,label,val,sub,cls)=>'<div class="ovc nb"><div class="ovc-h"><span class="ovc-i o">'+ic(icon)+'</span></div><span class="ovc-l">'+label+'</span><b class="ovc-v '+(cls||'')+'">'+val+'</b><span class="ovc-s">'+sub+'</span></div>';
 return '<div class="ovtop ft2"><div class="ovh fh"><div class="ovh-l"><span class="ovh-t">'+ic('trend')+'Товарообіг · '+title+(DSAME?'':' · дані 1С за '+MNOM[DMI])+'</span><div class="ovh-v">'+MLN(a.fact)+'<small> з '+MLN(a.plan)+'</small></div><div class="fhb"><i style="width:'+Math.min(100,c.pct)+'%"></i><em style="left:'+Math.min(100,c.elapsedPct)+'%"></em></div><div class="fhl"><b>'+PCT(c.pct)+' плану</b><span>Темп '+PCT(c.elapsedPct)+'</span></div></div></div>'+
  sc('chart','Прогноз на місяць',PCT(c.fcPct),MLN(c.forecast))+sc('target',one?'KPI директора':'Середній KPI',kv!=null?PCT(kv):'—',one?esc((R[0]&&R[0].dir||'').split(' ').slice(0,2).join(' ')||'Директор ТТ'):K.length+' директорів')+sc('money',one?'Заробіток директора':'Заробіток',bv!=null?UAH(bv):'—',one?'За поточний місяць':'Сума по директорах')+'</div>'}
function finOverview(a,c,list){const real=list.every(x=>FIN[x.id].real),pace=FDAY/MDAYS*100,T=[];
 if(real){const C={};list.forEach(x=>{const cat=FIN[x.id].cat;Object.keys(CATN).forEach(k=>{C[k]=C[k]||[0,0];C[k][0]+=cat[k][0]||0;C[k][1]+=cat[k][1]||0})});
  Object.keys(CATN).forEach(k=>{const[pl,fa]=C[k],p=pl?fa/pl*100:0,st=lvl3(p/pace*100,100,90);T.push('<button class="ft st-'+st+'" data-a="finTab" data-v="'+(list.length>1?'По ТТ':'По ПК')+'"><span class="ft-l">'+CATN[k]+'<small>вага KPI '+CATW[k]+'%</small></span><b>'+PCT(p)+'</b><span class="ft-bar"><i style="width:'+Math.min(100,p)+'%"></i><em style="left:'+pace+'%"></em></span><span class="ft-s">'+MLN(fa)+' з '+MLN(pl)+'</span></button>')})}
 [['avg','money'],['conv','users'],['rass','cal'],['bu','shop']].forEach(([k])=>{const m=FM.find(x=>x.k===k),v=m.v(c),st=v>=m.t?'ok':v>=m.t*.9?'wip':'bad';T.push('<button class="ft st-'+st+'" data-fm="'+k+'"><span class="ft-l">'+({rass:'Розстрочка',bu:'Сума Б/В',avg:'Середній чек',conv:'Конверсія'}[k]||m.l)+'<small>ціль '+m.tf(m.t)+'</small></span><b>'+(m.big?m.big(a):m.f(v))+'</b><span class="ft-bar"><i style="width:'+Math.max(4,Math.min(100,v/m.t*100))+'%"></i></span><span class="ft-s">'+m.sub(a,c)+'</span></button>')});
 return '<div class="ft-grid">'+T.join('')+'</div><p class="ft-note">'+(real?'Категорії — % виконання плану; риска — темп на '+FDAY+' '+DMONTH+' ('+PCT(pace)+'). ':'')+'Натисніть на плитку — деталі по '+(list.length>1?'ТТ':'продавцях')+'.</p>'}

/* ---- Виконання плану (макет: шкали / список) ---- */
const VPI={main:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/></svg>',
 serv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
 acc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="7" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.5"/></svg>',
 tech:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><circle cx="12" cy="13" r="4.5"/><path d="M8 6h.01M11 6h.01"/></svg>',
 avg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5h12v19l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
 conv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="m16 11 2 2 4-4"/></svg>',
 rass:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/></svg>',
 bu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/></svg>',
 head:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 20V12M12 20V5M18 20v-6"/></svg>',
 grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
 list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17"/></svg>',
 ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16 9.8"/></svg>'};
const pctT=v=>{const r=Math.round(v*10)/10;return (r%1?r.toFixed(1).replace('.',','):String(Math.round(r)))};
function vpGauge(p){const R=64,C=2*Math.PI*R,L=C*.75,f=Math.max(0,Math.min(1,p/100)),a=(135+270*f)*Math.PI/180,kx=80+R*Math.cos(a),ky=80+R*Math.sin(a);let t='';
 for(let i=0;i<=20;i++){const g=(135+270*i/20)*Math.PI/180,r1=50,r2=i%5?47:45;t+='<line x1="'+(80+r1*Math.cos(g)).toFixed(1)+'" y1="'+(80+r1*Math.sin(g)).toFixed(1)+'" x2="'+(80+r2*Math.cos(g)).toFixed(1)+'" y2="'+(80+r2*Math.sin(g)).toFixed(1)+'"/>'}
 return '<svg class="vpg-svg" viewBox="0 0 160 140" aria-hidden="true"><defs><linearGradient id="vpgG" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f26a10"/><stop offset="1" stop-color="#ffa64d"/></linearGradient></defs><circle cx="80" cy="80" r="'+R+'" class="vpg-tr" stroke-dasharray="'+L.toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(135 80 80)"/><circle cx="80" cy="80" r="'+R+'" class="vpg-fg" stroke-dasharray="'+(L*f).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(135 80 80)"/><g class="vpg-tk">'+t+'</g>'+(f>0?'<circle cx="'+kx.toFixed(1)+'" cy="'+ky.toFixed(1)+'" r="6" class="vpg-kn"/>':'')+'</svg>'}

/* ===== Показники · новий дизайн ===== */
const MC=[{k:'serv',l:'Частка послуг',i:'wrench',v:c=>c.servPct,t:()=>TGT.serv,sum:a=>MLN(a.serv)},{k:'acc',l:'Частка аксесуарів',i:'head',v:c=>c.accPct,t:()=>TGT.acc,sum:a=>MLN(a.acc)},{k:'conv',l:'Конверсія',i:'click',v:c=>c.conv,t:()=>TGT.conv,sum:()=>'з 1С'},
 {k:'bu',l:'Частка Б/В',i:'refresh',v:c=>c.buPct,t:()=>TGT.bu,sum:a=>MLN(a.bu)},{k:'buServ',l:'Послуги Б/В',i:'swap',v:c=>c.buServPct,t:()=>TGT.buServ,sum:a=>MLN(a.buServ)}];
const okN=v=>v!=null&&isFinite(v);
const vpp=d=>{d=Math.round(d*10)/10;return d===0?'0 в. п.':(d>0?'+':'−')+pctT(Math.abs(d))+' в. п.'};
function stRows(list){const pace=FDAY/MDAYS*100;return list.map(st=>{const a=finAgg([st]),c=finCalc(a),r=SRD[st.id]||{},f=FIN[st.id]||{},o={st,a,c,r,pace,kpi:r.dk,bonus:r.db,grade:r.dgr,dir:r.dir,cat:{}};
 Object.keys(CATN).forEach(k=>{const x=f.cat&&f.cat[k];o.cat[k]=x&&x[0]?x[1]/x[0]*100:null;o['c_'+k]=o.cat[k]});
 const plT=r.cat?Object.keys(CATN).reduce((q,k)=>q+(r.cat[k][0]||0),0):0;o.toP=plT?(r.to||a.fact)/plT*100:c.pct;
 MC.forEach(m=>{const v=m.v(c);o['m_'+m.k]=okN(v)?v:null});const nr=NPSW.rows.find(x=>x.sid===st.id);o.nps=nr&&nr.t?nr.t[0]:null;o.npsN=nr&&nr.t?nr.t[1]:0;return o})}
const r1=v=>Math.round(v*10);
function leadersOf(rows,key,places){const L=rows.filter(o=>okN(o[key])).sort((x,y)=>y[key]-x[key]);let place=0,last=null,out=[];L.forEach((o,i)=>{if(r1(o[key])!==last){place=out.length+1;last=r1(o[key])}if(place<=places)out.push({o,place})});return out}
const crownTxt=(L,f)=>{if(!L.length)return'';const top=L.filter(x=>x.place===1);return '<div class="ldr">'+ic('crown')+'<span>'+(top.length>1?top.length+' лідери':esc(top[0].o.st.name))+'</span><b>'+f(top[0].o)+'</b></div>'};
function mcCard(m,a,c,rows){const v=m.v(c),t=m.t(),ok=okN(v)&&r1(v)>=r1(t),sc=Math.max(t/.82,okN(v)?v*1.02:0);
 const L=rows&&rows.length>1?leadersOf(rows,'m_'+m.k,1):[];
 return '<button class="mc" data-fm="'+m.k+'"><div class="mc-h"><span class="mc-i">'+ic(m.i)+'</span>'+m.l+ic('right','chv')+'</div><div class="mc-v"><b>'+(okN(v)?pctT(v)+'%':'—')+'</b><small>'+m.sum(a)+'</small>'+(okN(v)?'<span class="dp '+(ok?'g':'r')+'">'+vpp(v-t)+'</span>':'')+'</div><span class="mc-bar '+(ok?'g':'')+'"><i style="width:'+(okN(v)?Math.min(100,v/sc*100):0)+'%"></i><em style="left:'+(t/sc*100)+'%"></em></span><div class="mc-f"><span>Ціль '+pctT(t)+'%</span><b class="'+(ok?'g':'r')+'">'+(ok?'Цілі досягнуто':'Нижче цілі')+'</b></div>'+(L.length?crownTxt(L,o=>pctT(o['m_'+m.k])+'%'):'')+'</button>'}
function mcNps(list,rows){const rr=list.map(st=>NPSW.rows.find(r=>r.sid===st.id)).filter(r=>r&&r.t),t=npsSum(rr.map(r=>r.t));if(!t)return '';const v=t[0],ok=v>=95,sc=Math.max(95/.82,v*1.02);const L=rows&&rows.length>1?leadersOf(rows,'nps',1):[];
 return '<button class="mc" data-go="nps"><div class="mc-h"><span class="mc-i">'+ic('star')+'</span>NPS'+ic('right','chv')+'</div><div class="mc-v"><b>'+pctT(v)+'%</b><small>'+t[1]+' оцінк'+(t[1]%10===1&&t[1]%100!==11?'а':'и')+'</small><span class="dp '+(ok?'g':'r')+'">'+vpp(v-95)+'</span></div><span class="mc-bar '+(ok?'g':'')+'"><i style="width:'+Math.min(100,v/sc*100)+'%"></i><em style="left:'+(95/sc*100)+'%"></em></span><div class="mc-f"><span>Ціль 95%</span><b class="'+(ok?'g':'r')+'">'+(ok?'Цілі досягнуто':'Нижче цілі')+'</b></div>'+(L.length?crownTxt(L,o=>pctT(o.nps)+'%'):'')+'</button>'}
function ttTable(list){const rows=stRows(list),pace=FDAY/MDAYS*100,ks=Object.keys(CATN);
 const COL=[...ks.map(k=>({k:'c_'+k,l:CATN[k],s:'темп '+PCT(pace),t:pace})),{k:'m_serv',l:'Частка послуг',s:'ціль '+PCT(TGT.serv),t:TGT.serv,sep:1},{k:'m_acc',l:'Частка акс.',s:'ціль '+PCT(TGT.acc),t:TGT.acc},{k:'m_bu',l:'Частка Б/В',s:'ціль '+PCT(TGT.bu),t:TGT.bu},{k:'m_conv',l:'Конверсія',s:'ціль '+PCT(TGT.conv),t:TGT.conv}];
 const sk=S.ttSort||'c_main',col=COL.find(x=>x.k===sk)||COL[0];const R=rows.slice().sort((x,y)=>(okN(y[sk])?y[sk]:-1e9)-(okN(x[sk])?x[sk]:-1e9));
 const MX={};COL.forEach(x=>{const v=rows.map(o=>o[x.k]).filter(okN);MX[x.k]=v.length?r1(Math.max(...v)):null});
 let place=0,last=null;const rk=R.map((o,i)=>{if(okN(o[sk])&&r1(o[sk])!==last){place=i+1;last=r1(o[sk])}return okN(o[sk])?place:null});
 const cell=(o,x)=>{const v=o[x.k];if(!okN(v))return '<td class="c"><span class="dash">—</span></td>';const top=rows.length>1&&r1(v)===MX[x.k],ok=v>=x.t;return '<td class="c'+(x.sep?' sep':'')+(x.k===sk?' srt':'')+'">'+(top?'<span class="crw">'+ic('crown')+pctT(v)+'%'+(ok?ic('check','ok'):'')+'</span>':'<span class="'+(ok&&x.k!==sk?'okv':'')+'">'+pctT(v)+'%'+(ok&&x.k!==sk?ic('check','ok'):'')+'</span>')+(x.k===sk?'<span class="mini"><i style="width:'+Math.min(100,v/Math.max((MX[x.k]||10)/10,x.t)*100)+'%"></i></span>':'')+'</td>'};
 return '<section class="crd tt2"><div class="crd-h"><span class="ic-w o">'+ic('table')+'</span><h2>Показники в розрізі ТТ</h2><span class="cbadge">'+rows.length+'</span><span class="sp"></span><div class="vp-sw2"><button class="on">'+ic('store')+'За магазинами</button><button data-a="finTab" data-v="Лідери">'+ic('trophy')+'За показниками</button></div></div>'+
  '<div class="tt2-l"><span>'+ic('sortd')+'Місце за '+(col.k.startsWith('c_')?'виконанням плану «'+col.l+'»':'показником «'+col.l+'»')+'</span><span class="sp"></span><span>'+ic('crown','cr')+'Лідер за показником</span><span>'+ic('check','ok')+'На рівні цілі або вище</span></div>'+
  '<div class="scroll"><table class="dt dtc tt2t"><thead><tr><th class="c">№</th><th>Магазин</th>'+COL.map(x=>'<th class="c'+(x.sep?' sep':'')+(x.k===sk?' srt':'')+'"><button data-a="ttSort" data-v="'+x.k+'">'+x.l+(x.k===sk?' ↓':'')+'<small>'+x.s+'</small></button></th>').join('')+'<th></th></tr></thead><tbody>'+
  R.map((o,i)=>{const p=rk[i];return '<tr class="rc'+(p&&p<=3?' m'+p:'')+'" data-finpick="'+o.st.id+'" tabindex="0"><td class="c">'+(p&&p<=3?'<span class="medal m'+p+'">'+p+'</span>':'<span class="rkn">'+(p||'—')+'</span>')+'</td><td><b>'+esc(o.st.name)+'</b><small>'+esc(o.st.city)+(S.role==='lead'?' · '+esc(o.st.tu):'')+'</small></td>'+COL.map(x=>cell(o,x)).join('')+'<td class="c chev">'+ic('right')+'</td></tr>'}).join('')+'</tbody></table></div></section>'}
function finLeaders(list){const rows=stRows(list),pace=FDAY/MDAYS*100;
 const C=[{k:'toP',l:'Виконання плану ТО',i:'trend',lt:'Темп '+PCT(pace),t:pace,ok:'У темпі',fm:'plan'},{k:'kpi',l:'KPI директора',i:'target',lt:rows.filter(o=>okN(o.kpi)).length+' директорів',rt:o=>'Середній KPI '+PCT(o),avg:1},{k:'nps',l:'NPS',i:'star',lt:'Ціль 95%',t:95,ok:'Досягли цілі',go:'nps'},
  ...Object.keys(CATN).map(k=>({k:'c_'+k,l:CATN[k],i:{main:'phone',serv:'wrench',acc:'head',tech:'tv'}[k],lt:'Темп '+PCT(pace),t:pace,ok:'У темпі'})),
  {k:'m_conv',l:'Конверсія',i:'click',lt:'Ціль '+PCT(TGT.conv),t:TGT.conv,ok:'Досягли цілі',fm:'conv'},{k:'m_serv',l:'Частка послуг',i:'wrench',lt:'Ціль '+PCT(TGT.serv),t:TGT.serv,ok:'Досягли цілі',fm:'serv'},{k:'m_acc',l:'Частка аксесуарів',i:'head',lt:'Ціль '+PCT(TGT.acc),t:TGT.acc,ok:'Досягли цілі',fm:'acc'},{k:'m_bu',l:'Частка Б/В',i:'refresh',lt:'Ціль '+PCT(TGT.bu),t:TGT.bu,ok:'Досягли цілі',fm:'bu'},{k:'m_buServ',l:'Послуги Б/В',i:'swap',lt:'Ціль '+PCT(TGT.buServ),t:TGT.buServ,ok:'Досягли цілі',fm:'buServ'}];
 const card=x=>{const L=leadersOf(rows,x.k,3),have=rows.filter(o=>okN(o[x.k])),nOk=x.t!=null?have.filter(o=>o[x.k]>=x.t).length:0,avg=have.length?have.reduce((q,o)=>q+o[x.k],0)/have.length:null;
  const right=x.avg?'Середній KPI '+(avg!=null?PCT(avg):'—'):'<span class="'+(nOk?'g':'')+'">'+x.ok+' '+nOk+' з '+have.length+'</span>';
  return '<'+(x.fm||x.go?'button '+(x.fm?'data-fm="'+x.fm+'"':'data-go="'+x.go+'"'):'div')+' class="ldc"><div class="mc-h"><span class="mc-i">'+ic(x.i)+'</span>'+x.l+(x.fm||x.go?ic('right','chv'):'')+'</div><div class="ldc-s"><span>'+x.lt+'</span><span>'+right+'</span></div><div class="ldc-l">'+(L.length?L.map(({o,place})=>'<div class="ldr2'+(place===1?' p1':'')+'"><span class="medal m'+place+'">'+place+'</span><span>'+esc(o.st.name)+'</span><b>'+PCT(o[x.k])+'</b>'+(x.t!=null&&o[x.k]>=x.t?ic('check','ok'):'<i class="ph"></i>')+'</div>').join(''):'<div class="gn-empty">Немає даних</div>')+'</div></'+(x.fm||x.go?'button':'div')+'>'};
 return '<div class="ldh"><span>'+ic('trophy')+'Три призові місця за кожним показником</span><span>'+ic('check','ok')+'На рівні цілі або вище</span><span class="sp"></span><div class="vp-sw2"><button data-a="finTab" data-v="Огляд">'+ic('store')+'За магазинами</button><button class="on">'+ic('trophy')+'За показниками</button></div></div><div class="ldg">'+C.map(card).join('')+'</div><p class="ft-note">'+ic('alarm')+' За однакового результату магазини ділять місце. Точки без даних не беруть участі в рейтингу. <span class="sp"></span>Дані 1С за 1–'+FDAY+' '+DMONTH+'</p>'}
function sellersBlock(st){const r=SRD[st.id];const all=(r&&r.sellers||[]).filter(x=>x.kpi!=null||x.bonus!=null);
 if(!all.length)return '<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('users')+'</span><h2>Продавці · KPI, заробіток та категорії</h2></div><div class="emp2"><span>'+ic('db')+'</span><b>Немає даних по продавцях</b><small>У вивантаженні «ПК» за цей період немає записів.</small></div></section>';
 return kpiPanel([st]).replace(/<div class="kd">[\s\S]*?<h4 class="sf-h"/,'<h4 class="sf-h"')}
function kpiCard(st){const r=SRD[st.id];if(!r||r.dk==null)return '';const ini=(r.dir||'').split(' ').map(w=>w[0]).slice(0,2).join('');
 const seg=(v,w)=>{let h='';const n=Math.round(w);for(let i=0;i<n;i++)h+='<i class="'+(i<Math.round(v||0)?'on':'')+'"></i>';return '<span class="kseg" style="grid-template-columns:repeat('+n+',1fr)">'+h+'</span>'};
 return '<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('target')+'</span><h2>KPI і заробіток · '+esc(st.name)+'</h2></div><div class="sec-b kc2"><div class="kc2-l"><div class="kc2-d"><span class="ava2">'+esc(ini)+'</span><div><b>'+esc(r.dir||'Директор')+'</b><small>Директор'+(r.dgr?' · '+esc(r.dgr):'')+'</small></div></div><div class="kc2-v">'+Math.round(r.dk)+' зі 100</div><small>Сума балів за категоріями</small>'+(r.db!=null?'<div class="kc2-b"><small>Заробіток</small><b>'+UAH(r.db)+'</b></div>':'')+'</div><div class="kc2-r">'+Object.keys(CATN).map(k=>{const v=r.cat&&r.cat[k]?r.cat[k][3]:null;return '<div class="kc2-row"><span class="mc-i0">'+ic({main:'phone',serv:'wrench',acc:'head',tech:'tv'}[k])+'</span><span class="kn">'+CATN[k]+'</span>'+seg(v,CATW[k])+'<b>'+(v!=null?Math.round(v):'—')+' / '+CATW[k]+'</b></div>'}).join('')+'</div></div></section>'}
function vpBlock(a,c,list){const real=list.every(x=>FIN[x.id]&&FIN[x.id].real),view=S.vpView||(()=>{try{return localStorage.getItem('vp-view')}catch(e){return null}})()||'grid',multi=list.length>1,rows=stRows(list),pace=FDAY/MDAYS*100;
 const C={};if(real)list.forEach(x=>{const cat=FIN[x.id].cat;Object.keys(CATN).forEach(k=>{C[k]=C[k]||[0,0];C[k][0]+=cat[k][0]||0;C[k][1]+=cat[k][1]||0})});
 const ks=Object.keys(CATN),CI={main:'phone',serv:'wrench',acc:'head',tech:'tv'};
 const lead=k=>{if(!multi)return '';const L=leadersOf(rows,'c_'+k,1);if(!L.length)return '';const t=L[0].o;return '<div class="ldr">'+ic('crown')+'<span>'+(L.length>1?L.length+' лідери':esc(t.st.name))+'</span><b>'+pctT(t['c_'+k])+'%</b></div>'};
 const grid='<div class="vpg">'+ks.map(k=>{const[pl,fa]=C[k]||[0,0],p=pl?fa/pl*100:0;return '<div class="vpg-c"><div class="vpg-n"><i>'+ic(CI[k])+'</i>'+CATN[k]+'</div><div class="vpg-w">'+vpGauge(p)+'<div class="vpg-in"><b>'+pctT(p)+'%</b><span>виконано</span></div></div><div class="vpg-f"><strong>'+UAH(fa)+'</strong><small>план '+UAH(pl)+'</small></div>'+lead(k)+'</div>'}).join('')+'</div>';
 const tbl='<div class="scroll"><table class="dt dtc vpt"><thead><tr><th>Категорія</th><th>Виконання</th><th class="ra">Факт</th><th class="ra">План</th><th class="ra">Залишок</th>'+(multi?'<th class="ls">Лідер за виконанням плану</th>':'')+'</tr></thead><tbody>'+ks.map(k=>{const[pl,fa]=C[k]||[0,0],p=pl?fa/pl*100:0,L=multi?leadersOf(rows,'c_'+k,1):[];return '<tr class="rc"><td><span class="vpt-n">'+ic(CI[k])+CATN[k]+'</span></td><td><span class="pbar"><b>'+pctT(p)+'%</b><span class="pb"><i style="width:'+Math.min(100,p)+'%"></i><em style="left:'+pace+'%"></em></span></span></td><td class="ra"><b>'+UAH(fa)+'</b></td><td class="ra m">'+UAH(pl)+'</td><td class="ra m">'+UAH(Math.max(0,pl-fa))+'</td>'+(multi?'<td class="ls">'+(L.length?'<span class="ldr0">'+ic('crown')+'<span>'+(L.length>1?L.length+' лідери':esc(L[0].o.st.name))+'</span><b>'+pctT(L[0].o['c_'+k])+'%</b></span>':'—')+'</td>':'')+'</tr>'}).join('')+'</tbody></table></div>';
 const strip='<div class="vps"><div><span><small>Темп на сьогодні</small><b>'+PCT(c.elapsedPct)+' плану</b></span></div><div><span><small>'+(c.dev>=0?'Випередження темпу':'Відставання від темпу')+'</small><b class="'+(c.dev>=0?'g':'r')+'">'+MLN(Math.abs(c.dev))+'</b></span></div><div><span><small>Залишилось до плану</small><b>'+MLN(Math.max(0,a.plan-a.fact))+'</b></span></div></div>';
 return '<section class="vp"><div class="vp-h"><span class="ic-w o">'+ic('chart')+'</span><h2>Виконання плану</h2><div class="vp-sw2" role="group" aria-label="Вигляд"><button class="'+(view==='grid'?'on':'')+'" data-a="vpView" data-v="grid">'+ic('grid')+'Огляд</button><button class="'+(view==='list'?'on':'')+'" data-a="vpView" data-v="list">'+ic('table')+'Таблиця</button></div></div>'+(real?(view==='list'?tbl:grid):'<div class="gn-empty">Немає даних 1С по категоріях.</div>')+strip+'</section>'+
  '<div class="mcg">'+MC.map(m=>mcCard(m,a,c,rows)).join('')+mcNps(list,rows)+'</div>'}
function npsCard(list){const rows=list.map(st=>NPSW.rows.find(r=>r.sid===st.id)).filter(r=>r&&r.t),t=npsSum(rows.map(r=>r.t));if(!t)return '';const v=t[0],ok=v>=95,mid=v>=90;
 return '<button class="vpm '+(ok?'ok':'bad')+'" data-go="nps"><div class="vpm-h"><span class="vpg-n"><i>'+ic('star')+'</i>NPS</span><span class="vpm-p">'+(ok?VPI.ok+'У цілі':'Нижче цілі')+'</span></div><div class="vpm-main"><b>'+pctT(v)+'<small>%</small></b><span>'+t[1]+' оцінок · '+t[4]+' детр.</span></div><div class="vpm-kv"><div><span>Ціль</span><b>95%</b></div><div><span>'+(ok?'Понад ціль':'До цілі')+'</span><b class="'+(ok?'g':'r')+'">'+(ok?'+':'−')+pctT(Math.abs(v-95))+' п.п.</b></div></div></button>'}
/* ---- Показники в розрізі ТТ (для ТУ / керівника) ---- */
function ttBreak(list){const pace=FDAY/MDAYS*100,ks=Object.keys(CATN);
 const M=list.map(st=>{const f=FIN[st.id],ag=finAgg([st]),cc=finCalc(ag),o={st,cc,cat:{}};ks.forEach(k=>{const x=f&&f.cat&&f.cat[k];o.cat[k]=x&&x[0]?x[1]/x[0]*100:null});return o});
 const COLS=[...ks.map(k=>({k,l:CATN[k],v:o=>o.cat[k],f:v=>v==null?'—':PCT(v),cl:v=>v==null?'n':v>=pace?'g':v>=pace*.9?'a':'r'})),
  {k:'serv',l:'Доля послуг',v:o=>o.cc.servPct,f:PCT,cl:v=>v>=TGT.serv?'g':v>=TGT.serv*.9?'a':'r'},
  {k:'acc',l:'Доля акс.',v:o=>o.cc.accPct,f:PCT,cl:v=>v>=TGT.acc?'g':v>=TGT.acc*.9?'a':'r'},
  {k:'bu',l:'Доля Б/В',v:o=>o.cc.buPct,f:PCT,cl:v=>v>=TGT.bu?'g':v>=TGT.bu*.9?'a':'r'},
  {k:'conv',l:'Конверсія',v:o=>o.cc.conv,f:PCT,cl:v=>v>=TGT.conv?'g':v>=TGT.conv*.9?'a':'r'}];
 const sk=(S.tbSort||'main').replace('-asc',''),asc=/-asc$/.test(S.tbSort||''),col=COLS.find(x=>x.k===sk)||COLS[0];
 const R=M.slice().sort((p,q)=>{const a1=col.v(p)??-1,b1=col.v(q)??-1;return asc?a1-b1:b1-a1});
 return '<section class="tb" style="margin-top:16px"><div class="tb-h tb-day"><span class="tb-i">'+ic('shop')+'</span><div><h2>Показники в розрізі ТТ <span class="tb-n">'+list.length+'</span></h2><small>Категорії — % виконання плану (темп '+PCT(pace)+'); частки, чек і конверсія — від цілі. Натисніть на ТТ — її показники.</small></div></div><div class="scroll"><table class="ovt ttb"><thead><tr><th>ТТ</th>'+COLS.map(x=>'<th><button class="kt-s'+(sk===x.k?' on':'')+'" data-a="tbSort" data-v="'+x.k+'">'+x.l+(sk===x.k?(asc?' ▲':' ▼'):'')+'</button></th>').join('')+'</tr></thead><tbody>'+
  R.map(o=>'<tr data-finpick="'+o.st.id+'" tabindex="0"><th><b>'+esc(o.st.name)+'</b><small>'+esc(o.st.city)+(S.role==='lead'?' · '+esc(o.st.tu):'')+'</small></th>'+COLS.map(x=>{const v=x.v(o);return '<td><b class="nv-'+(v==null||!isFinite(v)?'n':x.cl(v))+'">'+(v==null||!isFinite(v)?'—':x.f(v))+'</b></td>'}).join('')+'</tr>').join('')+'</tbody></table></div></section>'}

/* ---- Результати мережі / регіону (По ТТ, за макетом) ---- */
VPI.crown='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>';
VPI.store='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-4h4v4"/></svg>';
VPI.table='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9.5h17M9.5 9.5V20"/></svg>';
VPI.scale='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/></svg>';
function ttResults(list){const ks=Object.keys(CATN),R0=list.map(st=>({st,r:SRD[st.id]})).filter(x=>x.r);if(!R0.length)return panel('По ТТ','<div class="gn-empty">Немає даних 1С.</div>');
 const plT=r=>ks.reduce((q,k)=>q+(r.cat[k][0]||0),0);
 const rows=R0.map(({st,r})=>{const o={st,r,kpi:r.dk,bonus:r.db,to:r.to||0,toP:plT(r)?(r.to||0)/plT(r)*100:null};ks.forEach(k=>{o[k]=r.cat[k][0]?r.cat[k][1]/r.cat[k][0]*100:null;o[k+'F']=r.cat[k][1]||0});return o});
 const K=rows.filter(x=>x.kpi!=null),kav=K.length?K.reduce((q,x)=>q+x.kpi,0)/K.length:null,bs=rows.reduce((q,x)=>q+(x.bonus||0),0),bav=rows.filter(x=>x.bonus!=null).length?bs/rows.filter(x=>x.bonus!=null).length:0;
 const C={};ks.forEach(k=>{C[k]=[0,0];rows.forEach(x=>{C[k][0]+=x.r.cat[k][0]||0;C[k][1]+=x.r.cat[k][1]||0})});const toT=rows.reduce((q,x)=>q+x.to,0),plA=rows.reduce((q,x)=>q+plT(x.r),0),toPct=plA?toT/plA*100:0;
 const AVG={kpi:kav,bonus:bav,toP:toPct};ks.forEach(k=>AVG[k]=C[k][0]?C[k][1]/C[k][0]*100:null);
 const cols=['kpi','bonus','toP',...ks],MX={};cols.forEach(c=>{const v=rows.map(x=>x[c]).filter(x=>x!=null);MX[c]=v.length?Math.max(...v):null});
 const sk=(S.rsSort||'kpi').replace('-asc',''),asc=/-asc$/.test(S.rsSort||''),R=rows.slice().sort((p,q)=>{const a1=p[sk]??-1e9,b1=q[sk]??-1e9;return asc?a1-b1:b1-a1});
 const cmp=S.rsMode==='cmp',title=S.role==='lead'&&list.length===STORES.length?'Результати мережі':S.role==='lead'?'Результати · '+esc(S.finReg||''):'Результати регіону';
 const r1x=v=>Math.round(v*10),crown=(c,v,txt,cls)=>MX[c]!=null&&r1x(v)===r1x(MX[c])&&R.length>1?'<span class="crw">'+ic('crown')+txt+'</span>':'<span class="'+(cls||'')+'">'+txt+'</span>';
 const dl=(c,v,money)=>{if(v==null||AVG[c]==null)return '<span class="dash">—</span>';const d=v-AVG[c];return '<span class="'+(d>=0?'g':'r')+'">'+(money?(d>=0?'+':'−')+UAH(Math.abs(d)):vpp(d))+'</span>'};
 let place=0,last=null;const rk=R.map((o,i)=>{const v=o[sk];if(v==null)return null;if(r1x(v)!==last){place=i+1;last=r1x(v)}return place});
 const cell=(o,c,sub,money,cls)=>{const v=o[c];const main=cmp?dl(c,v,money):v==null?'<span class="dash">—</span>':crown(c,v,money?UAH(v):PCT(v));return '<td class="c'+(cls?' '+cls:'')+(c===sk?' srt':'')+'"><b>'+main+'</b>'+(c===sk&&!cmp&&v!=null&&c!=='bonus'?'<span class="mini"><i style="width:'+Math.min(100,v)+'%"></i></span>':'')+(sub!=null?'<small>'+sub+'</small>':'')+'</td>'};
 const H=(c,l,sub,cls)=>'<th class="c'+(cls?' '+cls:'')+(c===sk?' srt':'')+'"><button data-a="rsSort" data-v="'+c+'">'+l+(c===sk?(asc?' ↑':' ↓'):'')+(sub?'<small>'+sub+'</small>':'')+'</button></th>';
 const top='<section class="crd sec"><div class="crd-h"><span class="ic-w o">'+ic('pin')+'</span><h2>'+title+'</h2><span class="cbadge">'+list.length+' ТТ</span></div><div class="sec-b rs2"><div class="rs2-g">'+ring(kav||0,'big')+'<div><b>'+(kav!=null?pctT(kav):'—')+'%</b><small>KPI</small></div></div><div class="rs2-m"><small>Товарообіг</small><b>'+MLN(toT)+'</b><span class="or">'+PCT(toPct)+' плану</span></div><div class="rs2-m"><small>Заробіток</small><b>'+UAH(bs)+'</b><span>'+K.length+' директорів</span></div><div class="rs2-c">'+ks.map(k=>{const p=AVG[k]||0;return '<div><span>'+CATN[k]+'</span><span class="pb"><i style="width:'+Math.min(100,p)+'%"></i></span><b>'+PCT(p)+'</b><span class="m">'+MLN(C[k][1])+'</span></div>'}).join('')+'</div></div></section>';
 const head='<div class="crd-h"><span class="ic-w o">'+ic('store')+'</span><h2>Магазини</h2><span class="cbadge">'+R.length+' ТТ</span><span class="sp"></span><button class="btn sec ldb" data-a="finTab" data-v="Лідери">'+ic('trophy')+'За показниками</button><div class="vp-sw2"><button class="'+(cmp?'':'on')+'" data-a="rsMode" data-v="val">Показники</button><button class="'+(cmp?'on':'')+'" data-a="rsMode" data-v="cmp">Порівняння</button></div></div><div class="tt2-l"><span>'+ic('sortd')+'Місце за '+({kpi:'KPI директора',bonus:'заробітком',toP:'виконанням ТО'}[sk]||'«'+(CATN[sk]||sk)+'»')+'</span><span>'+ic('crown','cr')+'Лідер за показником</span><span class="sp"></span><span class="m">'+(cmp?'Відхилення від середнього по '+(S.role==='tu'?'регіону':'мережі'):'Вага категорії в KPI вказана під її назвою')+'</span></div>';
 const tbl='<div class="scroll rs-tw"><table class="dt dtc tt2t rs3"><thead><tr><th class="c">№</th><th>Магазин і директор</th>'+H('kpi','KPI')+'<th class="c">Грейд</th>'+H('bonus','Заробіток')+H('toP','ТО','план','sep')+ks.map(k=>H(k,CATN[k],'вага '+CATW[k]+'%')).join('')+'<th></th></tr></thead><tbody>'+
  R.map((o,i)=>{const p=rk[i];return '<tr class="rc'+(p&&p<=3?' m'+p:'')+'" data-finpick="'+o.st.id+'" tabindex="0"><td class="c">'+(p&&p<=3?'<span class="medal m'+p+'">'+p+'</span>':'<span class="rkn">'+(p||'—')+'</span>')+'</td><td><b>'+esc(o.st.name)+'</b><small>'+esc((o.r.dir||'').split(' ').slice(0,2).join(' ')||'—')+'</small></td>'+cell(o,'kpi')+'<td class="c">'+(o.r.dgr?esc(String(o.r.dgr).replace(/\D/g,''))||'—':'<span class="dash">—</span>')+'</td>'+cell(o,'bonus',null,1)+cell(o,'toP',MLN(o.to),0,'sep')+ks.map(k=>cell(o,k,MLN(o[k+'F']))).join('')+'<td class="c chev">'+ic('right')+'</td></tr>'}).join('')+'</tbody></table></div>';
 const cards='<div class="rs-cards">'+R.map(o=>'<details class="rs-cd"><summary><div><b>'+esc(o.st.name)+'</b><small>'+esc((o.r.dir||'').split(' ').slice(0,2).join(' '))+'</small></div><div class="rs-cs"><span>KPI</span><b>'+(cmp?dl('kpi',o.kpi):o.kpi!=null?crown('kpi',o.kpi,PCT(o.kpi)):'—')+'</b></div><div class="rs-cs"><span>ТО</span><b>'+(cmp?dl('toP',o.toP):o.toP!=null?PCT(o.toP):'—')+'</b></div></summary><div class="rs-cg"><div><span>Заробіток</span><b>'+(cmp?dl('bonus',o.bonus,1):o.bonus!=null?crown('bonus',o.bonus,UAH(o.bonus)):'—')+'</b></div><div><span>ТО</span><b>'+MLN(o.to)+'</b></div>'+ks.map(k=>'<div><span>'+CATN[k]+'</span><b>'+(cmp?dl(k,o[k]):o[k]!=null?crown(k,o[k],PCT(o[k])):'—')+'</b><small>'+MLN(o[k+'F'])+'</small></div>').join('')+'</div><button class="btn sec" data-finpick="'+o.st.id+'" style="width:100%;margin-top:10px">Відкрити показники ТТ</button></details>').join('')+'</div>';
 return top+'<section class="crd">'+head+tbl+cards+'</section>'}
function vFin(){
 let list,title,scopeSel='';
 if(S.role==='store'){list=[store(S.me)];title=store(S.me).name}
 else if(S.role==='tu'){list=S.sel==='all'?MINE:[store(S.sel)];title=S.sel==='all'?TUREG():store(S.sel).name;}
 else{const regs=[...new Set(STORES.map(s=>s.region))],F=S.finReg||'Уся мережа';list=F==='Уся мережа'?STORES:STORES.filter(s=>s.region===F);title=F==='Уся мережа'?'Мережа · '+STORES.length+' магазинів':F;scopeSel='<div class="ptools" style="margin-bottom:12px">'+seg(['Уся мережа',...regs],F,'finReg')+'</div>'}
 const a=finAgg(list),c=finCalc(a);FINSCOPE=list.map(x=>x.id);WOWL=finWeeks(list);
 const multi=list.length>1,tabs=['Огляд',multi?'По ТТ':'По ПК','По днях','Тиждень до тижня'];let tab=S.finTab||'Огляд';if(tab==='Лідери'&&!multi)tab='Огляд';if(tab==='По ТТ'&&!multi)tab='По ПК';if(tab==='По ПК'&&multi)tab='По ТТ';
 let body='';
 if(tab==='Лідери'&&multi)body=finLeaders(list);
 else if(tab==='Огляд')body=vpBlock(a,c,list)+(multi?ttTable(list):'');
 else if(tab==='По ТТ')body=ttResults(list);
 else if(tab==='По ПК'){body=kpiCard(list[0])+sellersBlock(list[0])}
 else if(tab==='По днях')body='<section class="crd sec fdays"><div class="crd-h"><span class="ic-w o">'+ic('chart')+'</span><h2>Показники по днях</h2><span class="sp"></span>'+seg(['Тиждень','Місяць'],S.chView||'Тиждень','chView')+'</div><div class="sec-b">'+finChart(a)+'</div></section>';
 else body='<section class="crd sec wow2"><div class="crd-h"><span class="ic-w o">'+ic('table')+'</span><h2>'+(multi?'Тиждень до тижня':'Тиждень до тижня · '+esc(title))+'</h2>'+(multi?'<span class="cbadge">'+list.length+' ТТ</span>':'')+'<span class="sp"></span><button class="btn sec pvx" data-a="pvOpen">'+ic('expand')+'Розгорнути</button></div><div class="sec-b">'+finWoWStores(list)+'</div></section>';
 if(tab==='Лідери')return scopeSel+body;
 return scopeSel+'<div class="fin-tabs ft3">'+seg(tabs,tab,'finTab')+'<span class="sp"></span>'+(multi?'<button class="btn sec ldb" data-a="finTab" data-v="Лідери">'+ic('trophy')+'Лідери за показниками</button>':'')+'<span class="dlab">'+ic('db')+'Дані 1С за 1–'+FDAY+' '+DMONTH+'</span></div>'+finTop(a,c,esc(title),list)+body;
}

/* ================= ОТРИСОВКА ================= */
const app=document.getElementById('app'),modal=document.getElementById('modal');

/* ================= ГРАФІК НАВЧАНЬ (з таблиці відділу навчання) ================= */
let GNEV=null,GNSRC='';
const gp2=n=>String(n).padStart(2,'0'),gnD=d=>d.getFullYear()+'-'+gp2(d.getMonth()+1)+'-'+gp2(d.getDate());
const gnT=()=>gnD(new Date()),gnAdd=(n)=>gnD(new Date(Date.now()+n*864e5));
const GNWD=['Нд','Пн','Вт','Ср','Чт','Пт','Сб'],GNM=['січ','лют','бер','квіт','трав','черв','лип','серп','вер','жовт','лист','груд'];
function gnDay(iso){const t=gnT();if(iso===t)return 'Сьогодні';if(iso===gnAdd(1))return 'Завтра';const d=new Date(iso+'T12:00');return GNWD[d.getDay()]+', '+d.getDate()+' '+GNM[d.getMonth()]}
function gnSet(ev,src){GNEV=(ev||[]).filter(e=>e&&e.date&&e.title).sort((a,b)=>(a.date+(a.start||'99')).localeCompare(b.date+(b.start||'99')));GNSRC=src||'';}
function gnUpcoming(days){const t=gnT(),to=gnAdd(days);return (GNEV||[]).filter(e=>(e.end_date||e.date)>=t&&e.date<=to)}
function gnRow(e){const t=gnT(),act=e.kind==='Тест'&&e.date<=t&&(e.end_date||e.date)>=t,kpi=e.imp>=3;
 const when=e.kind==='Тест'?(act?'Триває · до '+gnDay(e.end_date).toLowerCase():'Старт '+gnDay(e.date).toLowerCase()+(e.end_date&&e.end_date!==e.date?' · до '+gnDay(e.end_date).toLowerCase():'')):gnDay(e.date)+(e.start?' · '+e.start+(e.end?'–'+e.end:''):'');
 const k={'Тест':'b','Тренінг':'o','Вебінар':'','Радіошоу':'','Атестація':'r'}[e.kind]||'';
 return '<div class="gn-r'+(kpi?' kpi':'')+(act||e.date===t?' now':'')+'"><div class="gn-w"><b>'+esc(when)+'</b></div><div class="gn-t"><span class="gn-tags">'+chip(e.kind,k)+(kpi?chip('Впливає на KPI','r'):'')+(e.star?chip('★ Важливо','a'):'')+'</span><b>'+esc(e.title)+'</b>'+(e.aud||e.dur||e.trainer?'<small>'+esc([e.aud,e.dur,e.trainer].filter(Boolean).join(' · '))+'</small>':'')+'</div>'+(e.link?'<a class="gn-l" href="'+esc(e.link)+'" target="_blank" rel="noopener">Підключитись</a>':'')+'</div>'}
function gnPanel(){if(GNEV===null)return panel('Графік навчань','<div class="gn-empty">Завантажую графік…</div>');
 const L=gnUpcoming(14),act=L.filter(e=>e.kind==='Тест'),tr=L.filter(e=>e.kind!=='Тест'),next=(GNEV||[]).find(e=>(e.end_date||e.date)>gnAdd(14));
 return panel('Графік навчань · найближчі 14 днів',(L.length?'<div class="gn-list">'+[...act,...tr].map(gnRow).join('')+'</div>':'<div class="gn-empty">На найближчі 14 днів навчань і тестів немає.'+(next?' Наступне: <b>'+esc(gnDay(next.date))+'</b> — '+esc(next.title):'')+'</div>')+'<div class="legend"><span>Дані з графіка відділу навчання'+(GNSRC?' · '+esc(GNSRC):'')+'.</span></div>','<button class="btn sec" data-a="gnPop">'+ic('bell')+'Нагадування</button>')}
function gnPopup(force){let L=gnUpcoming(7);if(!L.length&&force){const n=(GNEV||[]).filter(e=>(e.end_date||e.date)>=gnT()).slice(0,3);L=n}
 if(!L.length){if(force)toast('Найближчим часом навчань немає');return}
 const kpi=L.filter(e=>e.imp>=3).length,t=gnT();
 open(mhead2('bell','Найближчі навчання',kpi?(kpi===L.length?(L.length===2?'Обидва':'Усі')+' впливають на KPI':kpi+' з '+L.length+' впливають на KPI'):L.length+' подій · не пропустіть')+'<div class="mb"><div class="gnp">'+L.slice(0,8).map(e=>'<div class="gnc"><div class="gnc-h"><b>'+gnDM(e.date)+(e.start?' · '+esc(e.start):'')+'</b>'+(e.star?'<span class="pl wip">★ Важливо</span>':'')+(e.imp>=3&&!e.star?'<span class="pl wip">Впливає на KPI</span>':'')+'</div><h4>'+esc(String(e.title).replace(/^Вебінар\s*«(.*)»$/,'$1'))+'</h4>'+(e.link&&(e.date===t||gnUpcoming(5).includes(e))?'<a class="btn pri hbt" href="'+esc(e.link)+'" target="_blank" rel="noopener">'+ic('tv')+'Підключитись</a>':e.aud?'<small>'+esc(e.aud)+'</small>':'')+'</div>').join('')+'</div><div class="acts dma"><span class="sp"></span><button class="btn sec" data-a="close">Зрозуміло</button><button class="btn pri" data-a="gnAll">'+ic('cal')+'Увесь графік</button></div></div>')}
let GNSHOWN=false;
function gnMaybePop(){if(GNSHOWN||!S.logged||GNEV===null)return;const k='gn-pop-'+gnT();let seen=false;try{seen=localStorage.getItem(k)==='1'}catch(e){}
 if(seen){GNSHOWN=true;return}if(!gnUpcoming(7).length)return;GNSHOWN=true;try{localStorage.setItem(k,'1')}catch(e){}if(!modal.open)setTimeout(()=>gnPopup(false),500)}
function gnBoot(){if(GNEV!==null){gnMaybePop();return}
 if(window.__GNEV){gnSet(window.__GNEV,window.__GNSRC||'');if(!modal.open)render();gnMaybePop();return}
 if(!window.GNP){gnSet([],'');return}
 window.GNP.load().then(ev=>{gnSet(ev,'оновлено о '+new Date().toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit'}));if(!modal.open)render();gnMaybePop()}).catch(()=>{gnSet([],'не вдалося завантажити');if(S.view==='training')render()})}
const views={store:vStore,pen:vPen,rating:vRating,fin:vFin,overview:vOverview,tasks:vTasks,nps:vNps,staff:vStaff,marketing:vMarketing,bookings:vBookings,checkin:vCheckin,visits:vVisits,training:vTraining,coverage:vCoverage,lead:vLead,photos:vPhotos};
function render(){stSched();
 document.body.classList.toggle('login',!S.logged);
 if(!S.logged){const step=S.authStep==='lead';app.innerHTML='<div class="bgimg"></div><div class="auth"><form class="auth-card" id="authForm" autocomplete="off"><div class="auth-logo">Ц</div><span class="kick">ЦИТРУС · робочий дашборд</span>'+
 (step?'<h1>Оберіть профіль</h1><p>ID 333 — обліковий запис керівника</p><div class="auth-who"><button type="button" class="btn pri" data-a="login" data-v="lead" data-who="Андрій">'+ic('trend')+'Андрій</button><button type="button" class="btn pri" data-a="login" data-v="lead" data-who="Микита">'+ic('trend')+'Микита</button></div><button type="button" class="lnk auth-back" data-a="authBack">← Ввести інший ID</button>':
 '<h1>Вхід у дашборд</h1><p>Введіть свій особистий ID</p><div class="auth-f"><input id="auth-id" class="auth-in'+(S.authErr?' err':'')+'" inputmode="numeric" pattern="[0-9]*" maxlength="12" placeholder="••••" aria-label="Особистий ID" autofocus><button class="btn pri auth-go" type="submit" aria-label="Увійти">'+ic('right')+'</button></div><div class="auth-err" role="alert">'+(S.authErr?'Невірний ID. Перевірте і спробуйте ще раз':'')+'</div>')+
 '<small>Немає ID? Зверніться до свого ТУ або керівника</small></form></div>';setTimeout(()=>{const x=document.getElementById('auth-id');if(x)x.focus()},30);return}
 const nav=NAV[S.role],me=S.role==='store'?{short:'ТТ',name:store(S.me).name,role:'Магазин · '+store(S.me).city}:S.role==='tu'?{short:TUNAME().split(' ').slice(0,2).map(w=>w[0]).join(''),name:TUNAME().split(' ').slice(0,2).join(' '),role:'ТУ · '+MINE.length+' магазинів'}:{short:S.who[0],name:S.who,role:'Керівник · 47 магазинів'};
 const pending=S.role==='store'?tasksFor(TODAY).filter(t=>!isDone(S.me,t.key)).length:0;
 const tb='<button class="ibtn" data-a="theme" aria-label="'+(light?'Темна тема':'Світла тема')+'" title="'+(light?'Темна тема':'Світла тема')+'">'+ic(light?'moon':'sun')+'</button>';
 const perStore=['tasks','nps','staff','training','fin','rating','pen','photos'].includes(S.view);
 const sub=(S.role==='tu'&&perStore?(S.sel==='all'?'Усі мої магазини':store(S.sel).name)+' · ':S.role==='store'?store(S.me).name+' · ':'')+WDF[dow(TODAY)]+', '+TODAY+' '+MONTH+' '+YR;
 const tabs=nav.length>5?[...nav.slice(0,4),['more','Ще','more']]:nav;
 let VB=views[S.view](),ACT='';{const m=VB.match(/^<!--ACT-->([\s\S]*?)<!--\/ACT-->/);if(m){ACT=m[1];VB=VB.slice(m[0].length)}}
 const GRP=[['Аналітика',['overview','lead','fin','rating','nps']],['Робота магазинів',['tasks','photos','staff','visits','checkin']],['Команда',['pen','training']]];
 const NVI={overview:'grid',lead:'grid',fin:'chart',rating:'trophy',nps:'star',tasks:'task',photos:'cam',staff:'cal',visits:'pin',checkin:'pin',pen:'shield',training:'grad'};
 const navBtn=([id,n,i])=>'<button class="nav '+(S.view===id||(S.view==='store'&&id===nav[0][0])?'on':'')+'" data-go="'+id+'" title="'+n+'">'+ic(NVI[id]||i)+'<span>'+n+'</span>'+(id==='tasks'&&pending?'<span class="cnt">'+pending+'</span>':'')+'</button>';
 const used=new Set();const groups=GRP.map(([g,ids])=>{const items=nav.filter(x=>ids.includes(x[0]));items.forEach(x=>used.add(x[0]));return items.length?'<div class="ng"><div class="ngh">'+g+'</div>'+items.map(navBtn).join('')+'</div>':''}).join('')+(nav.filter(x=>!used.has(x[0])).map(navBtn).join(''));
 const region=S.role==='tu'?(MINE[0]&&MINE[0].region?(/^Регіон/.test(MINE[0].region)?MINE[0].region:'Регіон '+MINE[0].region):''):S.role==='store'?store(S.me).city:'Уся мережа';
 const role2=S.role==='store'?'Кабінет магазину':S.role==='tu'?'Кабінет ТУ':'Кабінет керівника';
 const dateTxt=WDF[dow(TODAY)]+', '+TODAY+' '+MONTH+' '+YR;
 const back=(S.view!==nav[0][0]||(S.role==='tu'&&S.sel!=='all'&&S.view!=='overview'))?'<button class="pgback" data-a="navBack" aria-label="Назад">'+ic('left')+'</button>':'';
 const stSel=(S.role==='tu'&&perStore)||S.view==='store'?stDrop():'';
 app.innerHTML='<div class="layout ds'+(S.sideMin?' smin':'')+'"><aside class="side"><div class="brand2"><img class="lg lg-o" src="brand-o.png" alt="Цитрус"><img class="lg lg-w" src="brand-w.png" alt="Цитрус"><span class="lgc">Ц</span><button class="scol" data-a="sideMin" aria-label="Згорнути меню" title="Згорнути меню">'+ic('panel')+'</button></div><nav class="navs">'+groups+'</nav><div class="side-b"><div class="thsw" role="group" aria-label="Тема"><button class="'+(light?'on':'')+'" data-a="themeSet" data-v="light">'+ic('sun')+'Світла</button><button class="'+(light?'':'on')+'" data-a="themeSet" data-v="dark">'+ic('moon')+'Темна</button></div><div class="prof"><div class="ava">'+esc(me.short)+'</div><div><b>'+esc(me.name)+'</b><small>'+role2+'</small></div><button class="ibtn" data-a="logout" aria-label="Вийти">'+ic('out')+'</button></div></div></aside>'+
 '<main class="main"><div class="mtop"><img class="lg lg-o" src="brand-o.png" alt="Цитрус"><img class="lg lg-w" src="brand-w.png" alt="Цитрус"><span class="sp"></span>'+tb+'</div>'+
 '<header class="head2"><div class="hl2">'+back+'<div><h1>'+(S.view==='store'?esc(store(S.sel).name):S.view==='fin'&&S.finTab==='Лідери'&&(S.role==='lead'||S.sel==='all')?'Лідери за показниками':TITLE[S.view])+'</h1><div class="sub2"><span>'+(S.view==='store'?esc(store(S.sel).city)+' · до '+store(S.sel).close+':00':esc(dateTxt))+'</span>'+(region?'<i></i><b>'+esc(region)+'</b>':'')+(S.role==='store'?'<i></i><b>'+esc(store(S.me).name)+'</b>':'')+'</div></div></div><div class="hc2">'+ACT+stSel+'<span class="hpill">'+ic('cal')+''+MNOM[MI].replace(/^./,c=>c.toUpperCase())+' '+YR+'</span><button class="hib" data-a="srch" aria-label="Пошук">'+ic('search')+'</button><button class="hib" data-a="gnPop" aria-label="Сповіщення">'+ic('bell')+(GNEV&&gnUpcoming(7).length?'<em></em>':'')+'</button></div></header>'+
 '<div class="anim">'+VB+'</div></main></div>'+
 '<nav class="tabbar" aria-label="Розділи">'+tabs.map(([id,n,i])=>'<button class="'+(S.view===id||(id==='more'&&!tabs.some(t=>t[0]===S.view))?'on':'')+'" '+(id==='more'?'data-a="more"':'data-go="'+id+'"')+'>'+ic(i)+n+'</button>').join('')+'</nav>';
}
const NAVH=[];
function navPush(){const t=NAVH[NAVH.length-1];if(!t||t.v!==S.view||t.sel!==S.sel)NAVH.push({v:S.view,sel:S.sel,ft:S.finTab});if(NAVH.length>30)NAVH.shift()}
function navBack(){const t=NAVH.pop();if(t){S.view=t.v;S.sel=t.sel;if(t.ft!==undefined)S.finTab=t.ft}else{S.view=NAV[S.role][0][0];if(S.role==='tu')S.sel='all'}if(modal.open)modal.close();render();scrollTo(0,0)}
function go(v){if(v!==S.view)navPush();if(S.role==='lead'||(S.view==='store'&&v==='overview'))S.sel='all';S.view=v;if(!window.__NOHASH)try{history.replaceState(null,'','#'+v)}catch(e){}if(modal.open)modal.close();render();scrollTo(0,0)}
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('show'),2200)}
function open(html){modal.className='';modal.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
const mhead2=(icon,t,s)=>'<div class="mh dmh"><span class="srh-i">'+ic(icon)+'</span><div><h2>'+t+'</h2>'+(s?'<div class="sub">'+s+'</div>':'')+'</div><button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div>';
const mhead=(t,s)=>'<div class="mh"><div><h2>'+t+'</h2>'+(s?'<div class="sub">'+s+'</div>':'')+'</div><button class="ibtn" data-a="close" aria-label="Закрити">'+ic('x')+'</button></div>';
const now=()=>new Date().toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit'});
const PENDING={};
/* фото стискаються перед збереженням: до 1600 px, JPEG 80% — у 5–10 разів менше місця */
function shrink(file){if(!file.type.startsWith('image/'))return Promise.resolve({type:file.type,url:URL.createObjectURL(file),size:file.size});
 return createImageBitmap(file).then(bm=>{const k=Math.min(1,1600/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return new Promise(r=>c.toBlob(b=>r({type:'image/jpeg',url:URL.createObjectURL(b),size:b.size}),'image/jpeg',.8))}).catch(()=>({type:file.type,url:URL.createObjectURL(file),size:file.size}))}

/* ================= СОБЫТИЯ ================= */
const AUTH={};
function demoLogin(r,who,ac){ac=ac||{};setTU(ac.tu||(r==='tu'&&typeof who==='string'&&who&&STORES.some(x=>x.tu===who)?who:'Олег Соловйов'));S.me=ac.me||'kos';S.authStep=null;S.authErr=false;S.logged=true;S.role=r;S.sel='all';S.who=who||'';go(r==='store'?'tasks':r==='tu'?'overview':'lead');NAVH.length=0;render();setTimeout(gnBoot,300)}
document.addEventListener('submit',e=>{if(e.target.id!=='authForm')return;e.preventDefault();const v=(document.getElementById('auth-id')||{}).value?.trim()||'',a=AUTH[v];if(!a){S.authErr=true;render();const c=document.querySelector('.auth-card');if(c){c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}return}if(a.r==='lead'){S.authStep='lead';S.authErr=false;render();return}demoLogin(a.r,'',a)});
document.addEventListener('click',e=>{
 if(!e.target.closest('.sdw'))document.querySelectorAll('.sdw.open').forEach(x=>x.classList.remove('open'));
 const tbx=e.target.closest('[data-tbx]');if(tbx){e.stopPropagation();tbcDetail(tbx.dataset.tbx);return}
 const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}
 const ph=e.target.closest('[data-ph]');if(ph){openPhoto(ph.dataset.ph);return}
 const sct=e.target.closest('[data-sctask]');if(sct){const[a1,k1,d1]=sct.dataset.sctask.split('|');if(S.role!=='store')S.sel=a1;openTask(k1,+d1);return}
 const tg=e.target.closest('[data-toggle]');if(tg){const sid=cur(),k=tg.dataset.toggle;setDone(sid,k,!isDone(sid,k));render();toast(isDone(sid,k)?'Виконано':'Знову в роботі');return}
 const tk=e.target.closest('[data-task]');if(tk){openTask(tk.dataset.task,+tk.dataset.day);return}
 const act=e.target.closest('[data-a]'),inside=el=>el&&!(act&&el.contains(act)&&act!==el);
 const og=e.target.closest('[data-ovgo]');if(og){const[sid,v]=og.dataset.ovgo.split('|');navPush();S.sel=sid;S.view=v;render();scrollTo(0,0);return}
 const sc=e.target.closest('[data-scard]');if(inside(sc)){if(S.role!=='store'){navPush();if(modal.open)modal.close();S.sel=sc.dataset.scard;S.view='store';S.stTab='Задачник';render();scrollTo(0,0)}else openStoreCard(sc.dataset.scard);return}
 const pr=e.target.closest('[data-person]');if(inside(pr)){const[a1,b1]=pr.dataset.person.split('|'),dr=fromDrill(),k=S.fmK;openPerson(a1,b1);if(dr)addBack(()=>finDrill(k),'Назад до рейтингу');return}
 const vi=e.target.closest('[data-visit]');if(vi){openVisit(+vi.dataset.visit);return}
 const tn=e.target.closest('[data-trn]');if(tn){openTrn(+tn.dataset.trn);return}
 const sfn=e.target.closest('[data-sfin]');if(sfn){const dr=fromDrill(),k=S.fmK;openSellerFin(sfn.dataset.sfin);if(dr)addBack(()=>finDrill(k),'Назад до рейтингу');return}
 const fm=e.target.closest('[data-fm]');if(fm){const fromPv=modal.open&&!!modal.querySelector('.pv-wrap.big');S.fmMode=null;S.fmK=fm.dataset.fm;finDrill(fm.dataset.fm);if(fromPv)addBack(()=>pvOpen(),'Назад до таблиці');return}
 const ctb=e.target.closest('[data-ct]');if(ctb){ctOpen(ctb.dataset.ct,ctb.dataset.ctr);return}
 const ctm=e.target.closest('[data-ctm]');if(ctm){ctOpenMine(ctm.dataset.ctm);return}
 const fp=e.target.closest('[data-finpick]');if(fp){const dr=fromDrill(),k=S.fmK,fromPv=modal.open&&!!modal.querySelector('.pv-wrap.big');if(S.role==='tu'){navPush();S.sel=fp.dataset.finpick;if(modal.open)modal.close();render();scrollTo(0,0)}else{openStoreCard(fp.dataset.finpick);if(dr)addBack(()=>finDrill(k),'Назад до рейтингу');else if(fromPv)addBack(pvOpen,'Назад до таблиці')}return}
 const rg=e.target.closest('[data-reg]');if(rg){S.leadReg=rg.dataset.reg;render();scrollTo(0,0);return}
 const pk=e.target.closest('[data-pick]');if(pk&&S.role==='tu'){navPush();if(modal.open)modal.close();S.sel=pk.dataset.pick;if(pk.dataset.go2){S.view=pk.dataset.go2;if(S.view==='store')S.stTab='Задачник'}render();scrollTo(0,0);return}
 const np=e.target.closest('[data-nps]');if(np){openNps(np.dataset.nps);return}
 const mt=e.target.closest('[data-mt]');if(mt){S.mStatus='Усі';openMT(+mt.dataset.mt);return}
 const mr=e.target.closest('[data-mrev]');if(mr){const[a,b]=mr.dataset.mrev.split('|');openReview(+a,b);return}
 const bk=e.target.closest('[data-bk]');if(bk){const[a,b]=bk.dataset.bk.split('|');openBk(a,b);return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
 if(a==='login'){S.authStep=null;S.authErr=false;S.logged=true;S.role=v;S.sel='all';S.who=b.dataset.who||'';go(v==='store'?'tasks':v==='tu'?'overview':'lead');NAVH.length=0;render()}
 else if(a==='authBack'){S.authStep=null;S.authErr=false;render()}
 else if(a==='logout'){if(window.__LOGOUT){window.__LOGOUT();return}S.logged=false;S.authStep=null;S.authErr=false;NAVH.length=0;if(modal.open)modal.close();try{history.replaceState(null,'','#')}catch(e){}render()}
 else if(a==='sideMin'){S.sideMin=!S.sideMin;try{localStorage.setItem('citrus-side',S.sideMin?'1':'')}catch(e){}render()}
 else if(a==='stDrop'){b.parentElement.classList.toggle('open')}
 else if(a==='stPick'){if(v==='all'){S.sel='all';if(S.view==='store')S.view=NAV[S.role][0][0]}else{navPush();S.sel=v}render();scrollTo(0,0)}
 else if(a==='stTab'){S.stTab=v;render()}
 else if(a==='stGo'){navPush();S.view=v;render();scrollTo(0,0)}
 else if(a==='tbF'){S.tbF=v;render()}
 else if(a==='tdF'){S.tdF=v;render()}
 else if(a==='themeSet'){light=v==='light';document.documentElement.classList.toggle('light',light);try{localStorage.setItem('citrus-theme',light?'light':'dark')}catch(e){}render()}
 else if(a==='srch'){srchOpen()}
 else if(a==='theme'){light=!light;document.documentElement.classList.toggle('light',light);try{localStorage.setItem('citrus-theme',light?'light':'dark')}catch(e){}render()}
 else if(a==='close'){modal.close()}
 else if(a==='gnPop'){gnPopup(true)}
 else if(a==='gnAll'){modal.close();go('training')}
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
 else if(a==='empFire'){if(b.dataset.ok!=='1'){b.dataset.ok='1';b.innerHTML=ic('x')+'Точно звільнити?';b.classList.add('pri');return}const sid=cur();STAFF[sid]=STAFF[sid].filter(p=>p.id!==v);STAFF_EDIT[sid]=1;modal.close();render();toast('Співробітника видалено з графіка')}
 else if(a==='tplOpen'){openTpl()}
 else if(a==='copyWeek'){const sid=cur();let n=0;STAFF[sid].forEach(p=>{for(let i=0;i<7;i++){const src=shAt(sid,p.id,dk(addD(S.schWeek,i-7)));if(src){SHIFTS[sid][p.id][dk(addD(S.schWeek,i))]={...src};n++}}});render();toast(n?'Тиждень скопійовано':'На попередньому тижні немає змін')}
 else if(a==='mType'){S.mType=v;render()}
 else if(a==='mStatus'){S.mStatus=v;openMT(S.openMT)}
 else if(a==='goStore'){const[x,y]=v.split('|');navPush();S.sel=x;if(y==='photos')S.phStore=x;modal.close();go(y)}
 else if(a==='remind'){toast('Нагадування надіслано в Telegram');modal.close()}
 else if(a==='phPer'){S.phPer=v;render()}
 else if(a==='phReg'){S.phReg=v;S.phStore='all';render()}
 else if(a==='phPick'){if(S.role==='tu'){navPush();S.sel=v}else S.phStore=v;render();scrollTo(0,0)}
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
  const dv=document.getElementById('ct-due').value||gnAdd(2),due=Math.max(TODAY,ctDayN(dv));
  const nt={title,desc:document.getElementById('ct-d').value.trim(),due:dv,target:S.ctT==='tu'?'tu':'tt',rcp,photo:document.getElementById('ct-ph').checked,urgent:document.getElementById('ct-urg').checked};
  const sb=act;sb.disabled=true;sb.textContent='Надсилаю…';
  if(window.__API){ctApi({a:'task_new',t:nt},r=>{CT.unshift(ctMap(r.task));modal.close();render();toast('Задачу надіслано: '+rcp.length+(nt.target==='tu'?' ТУ':' ТТ')+' · прийде їм у Telegram')},()=>{sb.disabled=false;sb.textContent='Надіслати'});return}
  CT.unshift({id:'ct'+Date.now(),title:nt.title,desc:nt.desc,due,by:meName(),byRole:S.role,target:nt.target,rcp,photo:nt.photo,urgent:nt.urgent,created:TODAY,done:{}});
  modal.close();render();toast('Задачу надіслано: '+rcp.length+(S.ctT==='tu'?' ТУ':' ТТ'))}
 else if(a==='ctDone'){const[id,r]=v.split('|'),t=CT.find(x=>x.id===id),cm=(document.getElementById('ct-c')||{}).value||'';t.done[r]={at:TODAY+' '+MS+', '+now(),by:meName(),comment:cm};modal.close();render();toast('Задачу виконано ✓');ctApi({a:'task_done',id,r,comment:cm},null,()=>{delete t.done[r];render()})}
 else if(a==='ctUndo'){const[id,r]=v.split('|'),t=CT.find(x=>x.id===id),was=t.done[r];delete t.done[r];modal.close();render();toast('Виконання скасовано');ctApi({a:'task_done',id,r,undo:1},null,()=>{t.done[r]=was;render()})}
 else if(a==='ctDel'){const i=CT.findIndex(x=>x.id===v),bk=CT[i];if(i>=0)CT.splice(i,1);modal.close();render();toast('Задачу видалено');ctApi({a:'task_del',id:v},null,()=>{if(bk)CT.unshift(bk);render()})}
 else if(a==='ctRemind'){modal.close();if(window.__API)ctApi({a:'task_remind',id:v},r=>toast('Нагадування надіслано в Telegram: '+(r.sent||0)));else toast('Нагадування надіслано в Telegram')}
 else if(a==='pvSort2'){const[k,c]=v.split('|'),col=c==='d'?'d':+c,p=S.pvSort,same=p&&p.k===k&&(p.col==null?'d':p.col)===col;S.pvSort=same?(p.dir<0?{k,col,dir:1}:null):{k,col,dir:-1};const inM=modal.open&&modal.querySelector('.wc-chips,.pvf');render();if(inM)pvOpen()}
 else if(a==='pvSort'){S.pvSort=!v?null:S.pvSort&&S.pvSort.k===v?(S.pvSort.dir<0?{k:v,dir:1}:null):{k:v,dir:-1};const inM=modal.open&&modal.querySelector('.wc-chips,.pvf');render();if(inM)pvOpen()}
 else if(a==='chView'){S.chView=v;render()}
 else if(a==='chWk'){S.chWk=+v;render()}
 else if(a==='chDay'){dayModal(+v)}
 else if(a==='chM'){S.chM=v;const id=act.dataset.ch,w=document.getElementById(id);if(w&&CHA[id]){const nw=document.createElement('div');nw.innerHTML=finChart(CHA[id]);w.replaceWith(nw.firstChild)}}
 else if(a==='schDay'){schDay(v)}
 else if(a==='penP'){S.penP=v;render()}
 else if(a==='penG'){S.penG=v;render()}
 else if(a==='penP1'){penPerson(v)}
 else if(a==='penSt'){const st=store(v);open(mhead(esc(st.name),'Штрафні бали · '+esc(st.city))+'<div class="mb"><div class="pen-fd">'+penAll().filter(e=>e.sid===v).map(e=>'<button class="pen-fe sday-b" data-a="penP1" data-v="'+e.sid+'|'+e.pid+'"><span class="pen-p pen-'+(e.pts>=3?'bad':'wip')+' sm"><b>+'+e.pts+'</b></span><span class="pen-t"><b>'+esc(e.name)+'</b><small>'+esc(e.reason)+'</small></span><span class="pen-m">'+e.d+' '+MS+'</span></button>').join('')+'</div></div>')}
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
 else if(a==='rsSort'){S.rsSort=S.rsSort===v?v+'-asc':v;render()}
 else if(a==='rsMode'){S.rsMode=v;render()}
 else if(a==='tbSort'){S.tbSort=S.tbSort===v?v+'-asc':v;render()}
 else if(a==='ovF'){S.ovF={'Усі':'all','План':'plan','NPS':'nps','Задачі':'tasks','Візити':'vis'}[v]||'all';S.ovPg=1;render()}
 else if(a==='ovPg'){S.ovPg=+v;render()}
 else if(a==='ovSort'){S.ovSort=S.ovSort===v?v+'-asc':v;render()}
 else if(a==='ovAll'){S.ovAll=!S.ovAll;render()}
 else if(a==='vpView'){S.vpView=v;try{localStorage.setItem('vp-view',v)}catch(e){}render()}
 else if(a==='ttSort'){S.ttSort=v;render()}
 else if(a==='finTab'){if(v==='Лідери'||S.finTab==='Лідери')navPush();S.finTab=v;if(v==='Лідери')scrollTo(0,0);render();const t=document.querySelector('.fin-tabs');if(t&&t.getBoundingClientRect().top<0)t.scrollIntoView({block:'start'})}
 else if(a==='ktSort'){S.ktSort=S.ktSort===v?v+'-asc':v;render()}
 else if(a==='leadReg'){S.leadReg=v;render()}
 else if(a==='covReg'){S.covReg=v;render()}
 else if(a==='msend'){const m=MR[+v][S.me];const f=PENDING.mfiles||[];if(!f.length&&!m.count){toast('Додайте фото або відео');return}m.files=[...m.files,...f];m.count=Math.max(m.count,m.files.length||1);m.comment=document.getElementById('m-comm').value;m.st='На перевірці';delete PENDING.mfiles;modal.close();render();toast('Надіслано керівнику на перевірку')}
 else if(a==='mok'||a==='mfix'){const[id,sid]=v.split('|'),m=MR[+id][sid];m.st=a==='mok'?'Прийнято':'Доопрацювати';m.review=a==='mfix'?(document.getElementById('r-comm').value||'Потрібно перезняти'):'';render();openMT(+id);toast(a==='mok'?'Прийнято':'Відправлено на доопрацювання')}
 else if(a==='mback'){openMT(+v)}
 else if(a==='mnew'){open(mhead('Нове завдання для магазинів')+'<form class="mb form" id="mf"><label>Назва<input class="inp" id="mf-title" name="title" required placeholder="Наприклад, фотозвіт викладки аксесуарів"></label><label>Тип звіту<select class="sel" name="type" id="mf-type"><option value="photo">Фото</option><option value="video">Відео (медіафасад)</option></select></label><label>Що зробити і як зняти<textarea class="inp" name="desc" id="mf-desc" rows="3" style="padding:10px 14px"></textarea></label><label>Термін, число місяця<input class="inp" type="number" min="1" max="31" name="deadline" id="mf-dl" value="'+(TODAY+2)+'"></label><label>Магазини<select class="sel" name="scope" id="mf-scope"><option>Усі магазини мережі</option><option>Регіон Південь</option><option>Регіон Центр</option><option>Регіон 3</option><option>Регіон 4</option></select></label><div class="acts"><button type="button" class="btn sec" data-a="close">Скасувати</button><button class="btn pri" type="submit">'+ic('send')+'Надіслати магазинам</button></div></form>')}
 else if(a==='bF'){S.bF=v;render()}
 else if(['bcall','bext','bcancel','bgive'].includes(a)){const[sid,num]=v.split('|'),x=BK[sid].find(y=>y.n===num);if(a==='bcall')x.log.push('Зателефонували клієнту '+TODAY+' '+MS+', '+now());if(a==='bext'){x.until+=2;x.log.push('Продовжено до '+x.until+' '+MS)}if(a==='bcancel')x.st='Скасована';if(a==='bgive')x.st='Видана';render();openBk(sid,num);toast('Збережено')}
 else if(a==='ci'){const x=CHK[S.me][+v];open(mhead('Відмітка приходу',esc(x.p.name)+' · зміна з '+x.plan)+'<div class="mb">'+fileDrop('cifile','image/*','Зробити живе фото')+'<div class="acts"><button class="btn sec" data-a="close">Скасувати</button><button class="btn pri" data-a="cisave" data-v="'+v+'">'+ic('check')+'Відмітитися о '+now()+'</button></div></div>')}
 else if(a==='cisave'){const x=CHK[S.me][+v];if(!PENDING.cifile){toast('Потрібне живе фото');return}x.fact=now();x.photo=true;delete PENDING.cifile;modal.close();render();toast('Прихід відмічено')}
 else if(a==='vnew'){open(mhead2('pin','Відмітити візит',WDF[dow(TODAY)]+', '+ddate(TODAY)+' · '+esc(TUNAME()))+'<form class="mb form" id="vf"><label>Магазин<select class="sel" name="sid" id="vf-sid">'+MINE.map(s=>'<option value="'+s.id+'">'+esc(s.name)+'</option>').join('')+'</select></label><label>Мета візиту<input class="inp" name="goal" id="vf-goal" required placeholder="Наприклад, перевірка журналів"></label><label>Підсумок<textarea class="inp" name="result" id="vf-res" rows="2" style="padding:10px 14px"></textarea></label>'+fileDrop('vfile','image/*','Фото з магазину')+'<div class="acts"><button type="button" class="btn sec" data-a="close">Скасувати</button><button class="btn pri" type="submit">'+ic('pin')+'Відмітитися · '+now()+'</button></div></form>')}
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
 if(e.target.id==='ef'){const sid=cur(),pid=e.target.dataset.pid,name=f.get('name').trim();if(!name)return;STAFF_EDIT[sid]=1;if(pid){Object.assign(STAFF[sid].find(p=>p.id===pid),{name,role:f.get('role'),phone:f.get('phone'),start:f.get('start')});modal.close();render();toast('Збережено');return}
  const id=sid+'_n'+Date.now();STAFF[sid].push({id,name,role:f.get('role'),phone:f.get('phone'),start:f.get('start')});STAFF_EDIT[sid]=1;SHIFTS[sid][id]={};TR[sid][id]={shot:''};TESTS.forEach(t=>TR[sid][id][t.id]={st:'Не розпочато'});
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
STORES.forEach(st=>WEEK.filter(d=>d<=TODAY).forEach(d=>tasksFor(d).filter(t=>t.type==='talks').forEach(t=>{const all=talkStaff(st.id).every(p=>wkTalk(st.id,p.id));const o=DONE[st.id][t.key]||(DONE[st.id][t.key]={});o.done=all;if(all&&!o.at){o.by='Директор';o.at=d+' '+MS+', 18:40'}})));

/* ================= СИНХРОНІЗАЦІЯ РОБОЧИХ ДАНИХ З СЕРВЕРОМ =================
   Графік, щоденні задачі, візити ТУ, чек-іни, бесіди, склад працівників.
   Сервер зберігає «кошики» (вид|ТТ|місяць) з записами; клієнт шле лише змінені записи. */
const MK=YR+'-'+String(MI+1).padStart(2,'0'),SYNC_ON=!!(window.__PROD&&window.__API);
const strip=o=>{if(!o||typeof o!=='object')return o;const c={};for(const k in o)if(k!=='files'&&k!=='url')c[k]=o[k];return c};
const SYNCK={
 sh:{get(sid){const o={},S2=SHIFTS[sid]||{};for(const pid in S2)for(const d in S2[pid]){const b=d.slice(0,7);(o[b]=o[b]||{})[pid+'|'+d]=S2[pid][d]}return o},
     put(sid,b,e,v){const[pid,d]=e.split('|');SHIFTS[sid]=SHIFTS[sid]||{};SHIFTS[sid][pid]=SHIFTS[sid][pid]||{};if(v==null)delete SHIFTS[sid][pid][d];else SHIFTS[sid][pid][d]=v}},
 dn:{get(sid){const o={};for(const k in (DONE[sid]||{}))o[k]=strip(DONE[sid][k]);return{[MK]:o}},
     put(sid,b,e,v){if(b!==MK)return;DONE[sid]=DONE[sid]||{};if(v==null)delete DONE[sid][e];else DONE[sid][e]=v}},
 vis:{get(sid){const o={};VISITS.forEach(x=>{if(x.sid!==sid)return;x.id=x.id||('v'+Date.now().toString(36)+Math.random().toString(36).slice(2,6));o[x.id]=strip(x)});return{[MK]:o}},
     put(sid,b,e,v){if(b!==MK)return;const i=VISITS.findIndex(x=>x.id===e);if(v==null){if(i>=0)VISITS.splice(i,1)}else if(i>=0)VISITS[i]=v;else VISITS.push(v)}},
 chk:{get(sid){const o={};(CHK[sid]||[]).forEach(x=>{if(x.fact)o[TODAY+'|'+x.p.id]={fact:x.fact,photo:!!x.photo}});return{[MK]:o}},
     put(sid,b,e,v){if(b!==MK)return;const[d,pid]=e.split('|');if(+d!==TODAY)return;const x=(CHK[sid]||[]).find(y=>y.p.id===pid);if(x){x.fact=v?v.fact:'';x.photo=v?v.photo:false}}},
 tlk:{get(sid){const o={},T=TALKS[sid]||{},L=TLOG[sid]||{};for(const pid in T)o['t|'+pid]=T[pid];for(const pid in L)if(L[pid]&&L[pid].length)o['l|'+pid]=L[pid].slice(0,40);return{all:o}},
     put(sid,b,e,v){const[t,pid]=e.split('|');if(t==='t'){TALKS[sid]=TALKS[sid]||{};if(v==null)delete TALKS[sid][pid];else TALKS[sid][pid]=v}else{TLOG[sid]=TLOG[sid]||{};TLOG[sid][pid]=v||[]}}},
 emp:{get(sid){return STAFF_EDIT[sid]?{all:{list:STAFF[sid]}}:{}},
     put(sid,b,e,v){if(Array.isArray(v)&&v.length){STAFF[sid]=v;STAFF_EDIT[sid]=1;STAFF[sid].forEach(p=>{SHIFTS[sid]=SHIFTS[sid]||{};SHIFTS[sid][p.id]=SHIFTS[sid][p.id]||{};TR[sid]&&(TR[sid][p.id]=TR[sid][p.id]||{t1:{st:'Не розпочато'},t2:{st:'Не розпочато'}})})}}}
};
const STAFF_EDIT={};
function stSnap(){const m={};const ids=STORES.map(x=>x.id);for(const k in SYNCK)ids.forEach(sid=>{const B=SYNCK[k].get(sid);for(const b in B)for(const e in B[b])m[k+'\u0001'+sid+'\u0001'+b+'\u0001'+e]=JSON.stringify(B[b][e])});return m}
let ST_LAST=null,ST_T=0,ST_Q=[];
function stSched(){if(!SYNC_ON||!ST_LAST)return;clearTimeout(ST_T);ST_T=setTimeout(stFlush,600)}
function stFlush(){const now=stSnap(),out=[];
 for(const key in now)if(now[key]!==ST_LAST[key]){const[k,sid,b,e]=key.split('\u0001');out.push({k,s:sid,b,e,v:JSON.parse(now[key])})}
 for(const key in ST_LAST)if(!(key in now)){const[k,sid,b,e]=key.split('\u0001');out.push({k,s:sid,b,e,v:null})}
 if(!out.length)return;const prev=ST_LAST;ST_LAST=now;
 for(let i=0;i<out.length;i+=150){const part=out.slice(i,i+150);window.__API({a:'st_set',items:part}).then(r=>{if(!r||!r.ok){toast('Не вдалося зберегти зміни: '+((r&&r.err)||'помилка')+'. Оновіть сторінку.');ST_LAST=prev}}).catch(()=>{toast('Немає звʼязку — зміни не збережено');ST_LAST=prev})}}
if(SYNC_ON){
 /* у робочій версії — без прикладів: лише те, що внесли люди */
 STORES.forEach(s=>{DONE[s.id]={};TALKS[s.id]={};TLOG[s.id]={};(CHK[s.id]||[]).forEach(x=>{x.fact='';x.photo=false});SHIFTS[s.id]={};STAFF[s.id].forEach(p=>SHIFTS[s.id][p.id]={})});
 VISITS.length=0;for(const k in PHOTOS)PHOTOS[k]=[];
 const ST=(window.__P&&window.__P.state)||[];
 ST.filter(r=>r.k==='emp').concat(ST.filter(r=>r.k!=='emp')).forEach(r=>{const h=SYNCK[r.k];if(!h||!r.v)return;for(const e in r.v)try{h.put(r.s,r.b,e,r.v[e])}catch(x){}});
 ST_LAST=stSnap();
 window.addEventListener('beforeunload',()=>{if(ST_T){clearTimeout(ST_T);stFlush()}});
}
window.__BOOT=me=>{demoLogin(me.role,me.who||'',{tu:me.tu,me:me.sid});const h=(location.hash||'').slice(1);if(h&&h!==S.view&&NAV[S.role].some(n=>n[0]===h)){S.view=h;render()}};
if(!window.__PROD)render();
}