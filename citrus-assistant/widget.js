/* Citrus Assistant · автономный виджет без внешних библиотек */
(() => {
  'use strict';
  if (window.CitrusAssistant) return;
  const script = document.currentScript;
  const media = new URL('media/', script.src || document.baseURI);
  const file = name => new URL(name, media).href;
  const icons = {
    close: 'M6 6l12 12M18 6L6 18',
    volume: 'M3 9h4l5-4v14l-5-4H3zM15 8c2.7 1.8 2.7 6.2 0 8M18 5c4.3 3.4 4.3 10.6 0 14',
    mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
    bars: 'M3 10v4m4-9v14m5-16v18m5-14v10m4-7v4',
    down: 'M6 9l6 6 6-6',
    check: 'M4 12l5 5 11-11',
    tick: 'M4 12l5 5L20 6',
    copy: 'M10 8h9a2 2 0 012 2v10a2 2 0 01-2 2h-9a2 2 0 01-2-2V10a2 2 0 012-2zM15 5V4a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h.6',
    add: 'M12 4v16M4 12h16',
    clock: 'M21 12a9 9 0 11-18 0 9 9 0 0118 0M12 7v5l3 2',
    trend: 'M3 18l7-7 4 4 7-8M3 5h3M21 14v5m-4 0h4',
    store: 'M4 10v11h16V10m-18 0 3-7h14l3 7M2 10a2.5 2.5 0 005 0 2.5 2.5 0 005 0 2.5 2.5 0 005 0 2.5 2.5 0 005 0M9 21v-6h6v6',
    date: 'M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2M7 3v4m10-4v4M3 10h18M8 15h3',
    stop: 'M6 6h12v12H6z',
    search: 'M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0M16 16l5 5',
    help: 'M21 12a9 9 0 11-18 0 9 9 0 0118 0M9.6 9a2.5 2.5 0 114.2 1.8L12 12.2v1M12 16v.3',
    sort: 'M3 6h16M3 12h11M3 18h6',
    play: 'M6 4l13 8-13 8Z'
  };
  const I = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[n]}"/></svg>`;
  const txt = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const word = (n,one,few,many) => n%100>=11&&n%100<=14 ? many : n%10===1 ? one : (n%10>=2&&n%10<=4 ? few : many);
  const num = (v,digits=2) => v.toLocaleString('ru-RU',{maximumFractionDigits:digits});
  const money = v => num(v/100)+' ₴';
  const pct = v => num(v,1)+'%';
  const cash = n => Number.isFinite(n)&&Number.isSafeInteger(Math.round(n*100));
  const idOf = v => v == null ? '' : String(v);
  const plain = (s,limit=160) => typeof s==='string' ? s.trim().slice(0,limit) : '';
  const fold = s => s.toLocaleLowerCase('uk').replace(/ё/g,'е').replace(/\s+/g,' ').trim();
  function parse(data={}) {
    const raw=Array.isArray(data.stores)?data.stores:[];
    const stores=raw.map((v,i)=>{
      if(!v || !idOf(v.id)||!plain(v.name)||!cash(v.fact)||!cash(v.plan)||v.plan<0) {
        throw new Error('Перевірте назву магазину, план і факт у рядку '+(i+1)+'.');
      }
      const plan=Math.round(v.plan*100),fact=Math.round(v.fact*100);
      return {id:idOf(v.id),name:plain(v.name),fact,plan,ratio:plan ? fact/plan*100 : null};
    });
    const ids=new Set(stores.map(s=>s.id));
    if(ids.size!==stores.length) throw new Error('У магазинів мають бути різні ідентифікатори.');
    const pace=Number.isFinite(+data.pace)&&data.pace!==''&&data.pace!=null?+data.pace:null;
    const storeId=idOf(data.storeId);
    if(storeId&&!ids.has(storeId)) throw new Error('Обраного магазину немає в даних.');
    const tasks=Array.isArray(data.tasks)?data.tasks.map(v=>{
      if(!v||!idOf(v.id)||!plain(v.title)||typeof v.done!=='boolean'||(!v.done&&typeof v.overdue!=='boolean')) {
        throw new Error('Перевірте назви та статуси задач.');
      }
      return {id:idOf(v.id),title:plain(v.title),storeId:idOf(v.storeId),dueLabel:plain(v.dueLabel,80),done:v.done,overdue:!v.done&&v.overdue===true};
    }):null;
    if(tasks&&new Set(tasks.map(t=>t.id)).size!==tasks.length) throw new Error('У задач мають бути різні ідентифікатори.');
    return {stores,storeId,tasks,daysLeft:Number.isInteger(data.daysLeft)&&data.daysLeft>=0 ? data.daysLeft : null,
       period:plain(data.period,60),name:plain(data.name,40),pace,tips:(Array.isArray(data.tips)?data.tips:[]).slice(0,8).map(t=>({id:idOf(t&&t.id),text:plain(t&&t.text,240),level:['risk','warn','ok'].includes(t&&t.level)?t.level:'warn',acts:(Array.isArray(t&&t.acts)?t.acts:[]).slice(0,2).map(a=>({id:idOf(a&&a.id),label:plain(a&&a.label,28)})).filter(a=>a.id&&a.label)})).filter(t=>t.id&&t.text),demo:data.demo===true,theme:data.theme==='dark'?'dark':data.theme==='light'?'light':'auto'};
  }
  function compute(d){
    const chosen=d.stores.find(v=>v.id===d.storeId);
    const rows=chosen?[chosen]:d.stores;
    const sum=key=>rows.reduce((v,x)=>v+x[key],0);
    const plan=sum('plan'),fact=sum('fact'),gap=Math.max(0,plan-fact);
    const ratio=plan?fact/plan*100:null;
    const scope=chosen?chosen.name:'Усі магазини';
    const daily=d.daysLeft ? Math.ceil(gap/d.daysLeft) : null;
    const ranking=d.stores.filter(v=>v.plan>0).sort((a,b)=>a.ratio-b.ratio||a.name.localeCompare(b.name,'ru'));
    const tasks=d.tasks?.filter(t=>!chosen||!t.storeId||t.storeId===chosen.id).sort((a,b)=>
      Number(b.overdue)-Number(a.overdue)||Number(a.done)-Number(b.done));
    const late=tasks?.filter(t=>t.overdue).length;
    const active=tasks?.filter(t=>!t.done).length;
    return {plan,fact,gap,ratio,scope,daily,ranking,tasks,late,active,chosen};
  }

  const host=document.createElement('citrus-assistant');
  host.setAttribute('lang','ru');
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`
    <style>:host{all:initial;position:fixed;right:var(--citrus-right,22px);bottom:calc(var(--citrus-bottom,20px) + env(safe-area-inset-bottom,0px));z-index:var(--citrus-layer,900);display:block;--panel:#fff;--card:#f4f5f7;--line:#e6e8ee;--ink:#1e2128;--sub:#616974;--hot:#ff7c25;--orange:#b74804;--soft:#fff0e3;--red:#bc3733;--pink:#fff0ec;--pos:#107856;--yes:#dff5eb;--active:#fff;--shadow:rgba(29,32,38,.21);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;font-size:16px;font-weight:400;color:var(--ink);font-variant-numeric:tabular-nums;line-height:1.34;isolation:isolate;direction:ltr;text-align:left}
:host([data-appearance=dark]){color-scheme:dark;--panel:#20242b;--card:#2b3039;--line:#3b424c;--ink:#f5f7fc;--sub:#b5bdca;--orange:#ffac65;--soft:#443025;--red:#ff9d94;--pink:#492b2d;--pos:#7ae1b2;--yes:#244336;--active:#414955;--shadow:#0007}
*{box-sizing:border-box} [hidden]{display:none!important}
button,input,select,textarea{font:inherit;color:inherit;min-width:0;line-height:1.25}
button,select{border:none;cursor:pointer;appearance:none;-webkit-appearance:none;background:none;padding:0;-webkit-tap-highlight-color:transparent}
button{transition:background .15s,color .15s,transform .18s;touch-action:manipulation}
button:disabled{opacity:.5;cursor:default}button:active{transform:scale(.98)}
button:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--hot);outline-offset:-2px}
svg{width:20px;height:20px;stroke-linecap:round;stroke-linejoin:round;stroke:currentColor;stroke-width:1.85;fill:none;flex:none;display:block}
.launcher{display:flex;position:relative;align-items:center;gap:12px;background:var(--panel);border:1px solid var(--line);box-shadow:0 12px 40px var(--shadow);border-radius:44px;padding:6px 20px 6px 6px;font-size:15px}
.launcher img{border-radius:50%;border:2px solid var(--hot);width:53px;height:53px;object-fit:cover;object-position:center 16%}.smallWave{color:var(--orange)}
.badge{position:absolute;left:43px;top:-2px;font-weight:700;font-size:12px;line-height:19px;min-width:23px;border:2px solid var(--panel);padding:0 4px;color:white;border-radius:20px;background:#cf413e}
#drawer{background:var(--panel);border:1px solid var(--line);border-radius:25px;width:min(425px,calc(100vw - 32px));max-height:calc(100vh - 46px);max-height:calc(100dvh - 46px - env(safe-area-inset-bottom,0px));box-shadow:0 24px 80px var(--shadow),0 4px 16px #0002;display:flex;flex-direction:column;overflow:hidden;animation:in .24s ease-out}
@keyframes in{from{opacity:.2;transform:translateY(9px)}}
header,.title,.tools,.intro,.scope,.tabs,.label,.ends,.quick,.sectionLine,.textBtn,.filters,.job,.rank,.new,footer,#ask,.listen,#fallback{display:flex;align-items:center}
header,footer{flex:none}
header{padding:11px 13px 10px 20px;justify-content:space-between;border-bottom:1px solid var(--line)}
.title{font-size:18px;font-weight:710;gap:9px;letter-spacing:-.42px}.title small{letter-spacing:0;font-size:12px;color:var(--orange);background:var(--soft);padding:3px 7px;border-radius:7px;font-weight:650}
.soundlogo{color:var(--hot)}.soundlogo svg{stroke-width:2.6;width:23px;height:23px}.tools{gap:3px}.ico,.lookup{display:grid;place-items:center;width:39px;height:39px;flex:none;border-radius:13px;color:var(--sub)}
.ico:hover,.lookup:hover,.rank:hover,.quick:hover,.border:hover,.filters button:hover{background:var(--card)}
.ico[aria-pressed=true]{color:var(--orange);background:var(--soft)}
.main{flex:1 1 auto;min-height:0;overflow:auto;scrollbar-width:thin;scrollbar-color:var(--line) transparent;overscroll-behavior:contain;padding:0 19px 8px}
.intro{gap:19px;padding:18px 0}
.portrait{flex:none;position:relative;width:116px;height:129px;overflow:hidden;border-radius:22px;box-shadow:inset 0 0 0 1px #0001;background:#f1ece3}
.portrait img,.portrait video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 14%;border-radius:inherit;pointer-events:none}
.speaking .portrait{outline:3px solid var(--hot);outline-offset:2px}
#headline{font-size:22px;letter-spacing:-.75px;display:block;line-height:1.18;overflow-wrap:anywhere}
#subtitle{margin:6px 0 13px;color:var(--sub);font-size:14px}
.listen{border-radius:100px;padding:10px 16px;gap:8px;color:#23190e;background:#ff8c36;font-weight:720;font-size:14px;min-height:39px}
.listen:hover{background:#ff9b51}.listen svg{width:15px;height:15px;fill:currentColor;stroke-width:1.3}
.wave{display:flex;align-items:center;gap:2px;height:14px}.wave i{width:2px;height:6px;background:currentColor;animation:wave .47s ease-in-out infinite alternate;border-radius:4px}
.wave i:nth-child(2){animation-delay:-.38s}.wave i:nth-child(3){animation-delay:-.27s}.wave i:nth-child(4){animation-delay:-.11s}
@keyframes wave{to{height:16px}}
.scope{position:relative;color:var(--sub);margin-bottom:14px;border:1px solid var(--line);border-radius:12px}
.scope select{width:100%;height:41px;border-radius:12px;padding:0 40px;font-size:14px;font-weight:550;color:var(--ink);text-overflow:ellipsis}
option{background:var(--panel);color:var(--ink)}
.scope svg{position:absolute;left:13px;width:17px;height:17px;pointer-events:none}.scope svg:last-child{left:auto;right:12px}
.tabs{gap:3px;background:var(--card);border-radius:13px;padding:4px;margin-bottom:14px}.tabs button{flex:1 1 0;border-radius:10px;min-height:35px;font-size:14px;font-weight:615;color:var(--sub)}
.tabs button[aria-pressed=true]{color:var(--ink);background:var(--active);box-shadow:0 1px 4px #0002}
.tabs button:hover,.textBtn:hover{color:var(--orange)}
.content{font-size:15px}
.plan{display:block;text-align:left;padding:15px 16px;border:1px solid var(--line);border-radius:17px;background:linear-gradient(116deg,var(--card) 38%,var(--soft) 173%);width:100%;margin-bottom:6px}
.plan:hover,.new:hover{border-color:var(--hot)}
.label,.ends,.sectionLine{justify-content:space-between}.label{font-size:14px;font-weight:560}
.percent{background:var(--soft);color:var(--orange);padding:4px 9px;font-weight:720;font-size:14px;border-radius:8px}
.amount{display:block;font-size:clamp(23px,7.4vw,32px);font-weight:740;line-height:1.17;letter-spacing:-1.1px;overflow-wrap:anywhere;margin:1px 0 13px}
.bar{height:7px;display:block;background:var(--line);overflow:hidden;border-radius:12px}
.bar i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#ff7023,#ffa334)}
.success .percent,.yes{color:var(--pos);background:var(--yes)}.success .bar i{background:#33b285}
.ends{margin-top:13px;font-size:12px;color:var(--sub);gap:6px}
.ends b{display:block;font-size:15px;letter-spacing:-.32px;overflow-wrap:anywhere;color:var(--ink);margin-top:2px}.ends span+span{text-align:right}
.quick{width:100%;text-align:left;gap:11px;min-height:55px;padding:8px 7px;border-radius:12px;font-size:14px;font-weight:540}
.quick small,.job small{font-size:12px;display:block;color:var(--sub);margin-top:3px;font-weight:450}
.quick b{margin-left:auto;font-size:16px;letter-spacing:-.25px}
.qicon{flex:none;border-radius:11px;width:33px;height:33px;display:grid;place-items:center;background:var(--card);color:var(--sub)}
.qicon svg{width:18px}.risk,.flag{color:var(--red);background:var(--pink)}.ok{color:var(--pos)}.red{color:var(--red)}.yes{background:var(--yes);color:var(--pos)}.quick.current{background:var(--soft)}.ended{padding:9px 0;text-align:center}
.sectionLine{min-height:42px;font-size:15px}.textBtn{color:var(--orange);font-size:14px;gap:4px;font-weight:630;padding:6px 0}.textBtn svg{width:17px;height:17px}
.rank{width:100%;padding:12px 7px;gap:13px;min-height:57px;text-align:left;font-size:15px;border-bottom:1px solid var(--line)}
.rank small{color:var(--sub);width:18px}.rank>span{flex:1;overflow-wrap:anywhere}.rank b{min-width:48px;text-align:right}
.rank .bar{height:4px;margin-top:7px}
.filters{justify-content:space-between;gap:3px;margin-bottom:10px;flex-wrap:wrap}
.filters button{border-radius:9px;font-size:13px;padding:9px 7px;font-weight:590}
.filters button.chosen{color:var(--orange);background:var(--soft)}
.new{justify-content:center;width:100%;gap:6px;border-radius:11px;min-height:38px;font-size:14px;border:1px solid var(--line);margin-bottom:4px;font-weight:600}.new svg{width:16px}
.job{border-bottom:1px solid var(--line);padding:12px 0;gap:4px;min-height:61px;overflow-wrap:anywhere}.job strong{font-size:15px;font-weight:610}.job small{line-height:1.45}
.mark{display:grid;place-items:center;width:36px;height:38px;flex:none}
.mark i{border:1.5px solid var(--sub);border-radius:6px;width:20px;height:20px;color:transparent;display:grid;place-items:center}
.mark:hover i{border-color:var(--hot)}.mark.checked i{color:var(--pos);background:var(--yes);border-color:var(--pos)}
.mark svg{width:15px;height:15px}.flag{font-size:12px;border-radius:8px;font-weight:610;padding:5px 7px;white-space:nowrap;margin-left:auto}
.empty{font-size:15px;color:var(--sub);padding:20px 2px 29px;line-height:1.45}
footer{gap:10px;padding:13px 18px 16px;border-top:1px solid var(--line)}
#ask{border-radius:14px;flex:1;min-width:0;background:var(--card);border:1px solid var(--line);padding:2px}
#ask input{padding:0 0 0 12px;min-width:0;flex:1;height:40px;background:none;border:none;font-size:16px;outline:none}
#ask input::placeholder{color:var(--sub);font-size:14px}
#ask:focus-within{border-color:var(--hot)}
.lookup{color:var(--orange);width:38px;height:38px}
footer .ico{width:44px;height:44px;border:1px solid var(--line)}
#hint{padding:11px 19px;font-size:14px;line-height:1.4;background:var(--soft);color:var(--orange);flex:none}
#fallback{flex-direction:column;gap:6px;padding:5px 14px}textarea{width:100%;min-height:115px;background:var(--card);color:var(--ink);padding:8px;font-size:14px;resize:none}.border{font-size:14px;color:var(--orange)}
@media(max-width:520px){:host{right:var(--citrus-right,10px);bottom:calc(var(--citrus-bottom,10px) + env(safe-area-inset-bottom,0px))}
#drawer{width:calc(100vw - 20px);max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px - env(safe-area-inset-bottom,0px) - env(safe-area-inset-top,0px));border-radius:22px}
.launcher{padding:5px}.launcher b,.smallWave{display:none}.intro{gap:14px;padding:14px 0}.portrait{width:103px;height:118px}.main{padding:0 15px 7px}
#headline{font-size:21px}#subtitle{margin:5px 0 11px}.tabs{margin-bottom:11px}.filters button{font-size:12px}.scope{margin-bottom:11px}.scope select{font-size:16px}
header{padding:8px 10px 8px 15px}footer{padding:11px 14px}.quick{gap:8px;padding:8px 4px}
}
@media(max-width:370px),(max-height:675px){.portrait{height:91px;width:81px;border-radius:16px}#headline{font-size:18px}#subtitle{font-size:13px;margin:4px 0 8px}.listen{min-height:32px;padding:7px 12px}.title{font-size:16px}.main{padding-inline:11px}.intro{padding:10px 0}.plan{padding:12px}.ends b{font-size:13px}.quick b{font-size:14px}.quick{font-size:13px}.filters button{padding:6px 4px}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}
#drawer{height:715px}
@media(max-width:520px){#drawer{height:682px}.content{padding-bottom:4px}}
@media(max-width:346px){.ends b{font-size:12px}.qicon{display:none}.tabs button{font-size:13px}#subtitle{font-size:12px}.title{gap:6px}.filters button{font-size:12px}}
@media(max-width:520px){
  :host{left:10px;pointer-events:none}
  #drawer{width:100%;pointer-events:auto}
  .launcher{margin-left:auto;pointer-events:auto}
}

/* Великий портрет: видно міміку */
.intro{flex-direction:column!important;align-items:stretch!important;gap:12px!important;padding:14px 0 12px!important}
.portrait{height:clamp(230px,40vh,330px)!important;width:auto!important;aspect-ratio:4/5;align-self:center;border-radius:22px!important}
.portrait img,.portrait video{object-fit:cover!important;object-position:50% 50%!important}
.welcome{display:grid!important;grid-template-columns:1fr auto;align-items:center;column-gap:12px;row-gap:2px}
.welcome #headline{grid-column:1}.welcome #subtitle{grid-column:1}.welcome .listen{grid-column:2;grid-row:1/span 2;margin:0!important}
@media(max-height:700px){.portrait{height:clamp(200px,34vh,260px)!important}}

.tabs button{font-size:13.5px}
.todo{display:flex;flex-direction:column;gap:8px}
.tip{display:flex;gap:11px;align-items:flex-start;padding:12px;border:1px solid var(--line);border-radius:16px;background:var(--card,transparent)}
.tip.risk{border-color:#e5484d55;background:#e5484d12}.tip.warn{border-color:#ff7a1a44;background:#ff7a1a10}.tip.ok{border-color:#2fb36a44;background:#2fb36a10}
.tip .qicon{flex:none;margin-top:1px}
.tipb{flex:1;min-width:0}.tipb p{margin:0;font-size:14px;line-height:1.38}
.tipa{display:flex;gap:6px;margin-top:9px;flex-wrap:wrap}
.tipa button{font:600 13px/1 inherit;font-family:inherit;padding:8px 12px;border-radius:10px;cursor:pointer;border:1px solid var(--line);background:transparent;color:inherit}
.tipa button.go{background:var(--hot,#ff7a1a);border-color:transparent;color:#fff}
.qicon.warn{color:#ff7a1a}
.tip .qicon{display:grid!important}
.tipb p{color:var(--ink)!important}
.tip.risk .qicon{color:var(--red)}
</style>
    <button class="launcher" title="Відкрити помічника" aria-label="Відкрити помічника" aria-expanded="false" aria-controls="drawer" data-act="open">
      <img src="${file('cover.jpg')}" width="62" height="62" alt="">
      <b>Помічник</b><span class="smallWave">${I('bars')}</span><span class="badge" hidden></span>
    </button>
    <section id="drawer" role="dialog" aria-label="Помічник Цитрус" hidden>
      <header><div class="title"><span class="soundlogo">${I('bars')}</span>Помічник <small id="demo" hidden>Демо</small></div>
        <div class="tools"><button class="ico" id="sound" data-act="sound"></button>
        <button class="ico" data-act="close" aria-label="Згорнути помічника" title="Згорнути">${I('close')}</button></div>
      </header>
      <div class="main">
        <div class="intro">
          <button class="portrait" aria-label="Відтворити або зупинити озвучення" data-act="play">
            <img src="${file('cover.jpg')}" alt="">
            <video id="idle" preload="none" muted loop playsinline disablepictureinpicture></video>
            <video id="speech" preload="none" playsinline disablepictureinpicture hidden></video>
          </button>
          <div class="welcome">
            <strong id="headline"></strong>
            <div id="subtitle"></div>
            <button class="listen" data-act="play"></button>
          </div>
        </div>
        <div class="scope">${I('store')}<select id="scope" aria-label="Магазин для зведення"></select>${I('down')}</div>
        <div class="tabs" role="group" aria-label="Оберіть розділ">
          <button data-tab="todo">Справи</button><button data-tab="plan">План</button><button data-tab="rating">Магазини</button><button data-tab="tasks">Задачі</button>
        </div>
        <div class="content"></div>
      </div>
      <div id="hint" role="status" aria-live="polite" hidden></div>
      <div id="fallback" hidden><textarea readonly aria-label="Готове зведення"></textarea><button class="border" data-act="hidecopy">Готово</button></div>
      <footer>
        <form id="ask"><input type="text" maxlength="180" placeholder="Скільки до плану?" autocomplete="off" aria-label="Питання про план, магазини чи задачі"><button class="lookup" type="submit" aria-label="Знайти відповідь" title="Знайти відповідь">${I('search')}</button></form>
        <button class="ico" data-act="copy" aria-label="Скопіювати зведення" title="Скопіювати зведення">${I('copy')}</button>
      </footer>
    </section>`;
  const $=q=>root.querySelector(q);
  const modal=$('#drawer'), trigger=$('.launcher'), idle=$('#idle'), speech=$('#speech'), scope=$('#scope'), main=$('.main');
  const hooks={};
  let data=parse(), stats=compute(data), error='',tab='plan', intro=true, taskMode='open',reverse=false,playing=false, sound=false;
  let clip='', run=0, noticeTimer, busy=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const dark=matchMedia('(prefers-color-scheme: dark)');
  function appearance(){
    host.dataset.appearance=(data.theme==='auto'?dark.matches:data.theme==='dark')?'dark':'light';
  }
  function hint(text='',ms=3700){
    clearTimeout(noticeTimer);
    $('#hint').textContent=text;$('#hint').hidden=!text;
    if(text&&ms)noticeTimer=setTimeout(()=>hint(),ms);
  }
  function setButtons(){
    const b=$('#sound'), label=sound?'Вимкнути звук':'Увімкнути озвучення';
    b.innerHTML=I(sound?'volume':'mute');b.title=label;b.setAttribute('aria-label',label);
    b.setAttribute('aria-pressed',String(sound));
    $('.listen').innerHTML=playing?`<span class="wave"><i></i><i></i><i></i><i></i></span>Стоп`:I('play')+'Слухати';
    modal.classList.toggle('speaking',playing);
  }
  function rest(){
    if(!modal.hidden&&!document.hidden&&!reduced.matches&&!playing){
      if(!idle.getAttribute('src'))idle.src=file('idle.mp4');
      idle.muted=true;
      idle.play().catch(()=>{});
    } else idle.pause();
  }
  function stop(){
    run++;playing=false;
    speech.pause();speech.hidden=true;
    idle.hidden=false;
    setButtons();rest();
  }
  function speak(){
    if(modal.hidden)return;
    if(tab==='tasks'&&stats.late&&taskMode==='done'){taskMode='open';paint();}
    stop();
    const token=++run;
    playing=true;sound=true;
    setButtons();
    speech.src=file(clip+'.mp4'); speech.muted=false;
    speech.onplaying=()=>{if(token===run){idle.pause();idle.hidden=true;speech.hidden=false;}};
    speech.onended=()=>{if(token===run)stop();};
    speech.play().catch(()=>{if(token===run){sound=false;stop();hint('Не вдалося увімкнути звук. Перевір файли віджета й спробуй ще раз.');}});
  }
  function present(){
    const s=stats,d=data,canDemo=d.demo&&!s.chosen;
    let title='План продажів',note=d.period||'Обраний період';
    clip='welcome';
    if(error||(!d.stores.length&&!d.tasks)){
      title='Помічник готовий';note='Очікую дані дашборду';
    }else if(tab==='tasks'){
      title='Задачі';
      if(!s.tasks)note='Список не підключено';
      else {
        clip=s.late?'late':'clear';
        note=s.late?`Прострочено · ${s.late} з ${s.active} відкритих`:'Прострочених задач немає';
      }
    }else if(tab==='todo'&&!intro){
      title='Що зробити зараз';const n=(d.tips||[]).filter(t=>t.level!=='ok').length;note=n?n+' '+word(n,'справа потребує','справи потребують','справ потребують')+' рішення':'Термінових справ немає';clip=n?'store':'clear';
    }else if(tab==='rating'){
      title='Магазини';clip='rating';note=reverse?'Спочатку лідери':'Спочатку відстаючі';
    }else if(intro){
      const hr=new Date().getHours(),gr=hr<5?'Доброї ночі':hr<12?'Доброго ранку':hr<18?'Добрий день':'Добрий вечір';
      title=d.name?gr+', '+d.name+'!':gr+'!';
      const parts=[];
      if(s.plan)parts.push((s.chosen?'План магазину':'План')+' виконано на '+pct(s.ratio));
      if(!s.chosen&&d.pace!=null){const lag=s.ranking.filter(x=>x.ratio!==null&&x.ratio<d.pace-5).length;if(lag)parts.push(lag+' '+word(lag,'магазин потребує','магазини потребують','магазинів потребують')+' уваги')}
      if(s.tasks&&s.late)parts.push(s.late+' '+word(s.late,'прострочена задача','прострочені задачі','прострочених задач'));
      else if(s.tasks)parts.push('прострочених задач немає');
      note=parts.length?parts.join(' · '):(d.period||'Продажі та задачі');
      clip=canDemo&&d.name==='Олег'?'hello':'welcome';
    }else if(!s.plan){
      title='Продажі';note=s.chosen?'План не задано':'Немає загального плану';clip=s.chosen?'store':'welcome';
    }else if(!s.gap){
      title='План виконано!';clip='win';
      note=s.fact>s.plan?'Понад план '+money(s.fact-s.plan):'Рівно 100% плану';
    }else if(tab==='pace'&&s.gap){
      title='Темп продажів'; note=s.daily!==null?'У середньому за день':'Потрібен термін до кінця періоду';
      clip=canDemo&&s.daily===40000000?'pace':s.chosen?'store':'plan';
    }else{
      title=s.chosen?'По магазину':'По мережі';
      clip=canDemo&&s.gap===160000000?'balance':s.chosen?'store':'plan';
    }
    $('#headline').textContent=title;
    $('#subtitle').textContent=note;
    $('.listen').title='Відтворити репліку';
  }
  const blank=s=>`<div class="empty">${txt(s)}</div>`;
  function planPage(){
    const s=stats;
    if(!data.stores.length)return blank('Передайте план і суму продажів через CitrusAssistant.update().');
    if(!s.plan)return `<div class="plan"><div class="label">Продажі</div><strong class="amount">${money(s.fact)}</strong>План не задано</div>`;
    const met=!s.gap, unknown=data.daysLeft===null;
    const daily=!met&&!unknown&&data.daysLeft>0;
    const days=data.daysLeft;
    const amount=met?s.fact-s.plan:s.gap;
    const subtitle=met?(amount?'Понад план':'План виконано'):'Залишилось до плану';
    const pctLabel=(!met&&s.ratio>=99.95)?'<100%':pct(s.ratio);
    const showDaily=daily?`<button class="quick ${tab==='pace'?'current':''}" data-act="pace">
      <span class="qicon">${I('date')}</span><span>У середньому на день<small>Ще ${days} ${word(days,'день','дні','днів')}</small></span><b>${money(s.daily)}</b></button>`:
      (!met&&days===0?'<div class="label ended">Період завершено</div>':'');
    const overview=`<button class="plan ${met?'success':''}" data-act="plan" aria-label="Зведення з продажів">
      <div class="label">${subtitle}<span class="percent">${txt(pctLabel)}</span></div>
      <strong class="amount">${met&&!amount?money(s.fact):money(amount)}</strong>
      <div class="bar"><i style="width:${Math.min(100,Math.max(0,s.ratio))}%"></i></div>
      <div class="ends"><span>Факт<b>${money(s.fact)}</b></span><span>План<b>${money(s.plan)}</b></span></div>
    </button>`;
    const bottom=s.tasks ? `<button class="quick" data-act="late">
      <span class="qicon ${s.late?'risk':'yes'}">${I(s.late?'clock':'check')}</span><span>${s.late?'Прострочені задачі':'Без прострочень'}</span>
      <b class="${s.late?'red':'ok'}">${s.late}</b></button>` : '';
    return overview+showDaily+bottom;
  }
  function todoPage(){
    const L=data.tips||[];
    if(!L.length)return blank('Зараз усе гаразд — термінових справ немає.');
    const lv={risk:['risk','clock'],warn:['warn','trend'],ok:['yes','check']};
    return '<div class="todo">'+L.map(t=>`<div class="tip ${t.level}"><span class="qicon ${lv[t.level][0]}">${I(lv[t.level][1])}</span><div class="tipb"><p>${txt(t.text)}</p>${t.acts.length?'<div class="tipa">'+t.acts.map((a,i)=>`<button class="${i?'ghost':'go'}" data-tip="${txt(t.id)}" data-ta="${txt(a.id)}">${txt(a.label)}</button>`).join('')+'</div>':''}</div></div>`).join('')+'</div>';
  }
  function ratingPage(){
    const rows=reverse?[...stats.ranking].reverse():stats.ranking;
    if(!rows.length)return blank('Немає магазинів із заданим планом.');
    return `<div class="sectionLine"><strong>Виконання плану</strong><button class="textBtn" data-act="sort">${I('sort')}${reverse?'Лідери':'Відстаючі'}</button></div>
      <div class="list">${rows.map((s,i)=>`<button class="rank" data-id="${txt(s.id)}">
        <small>${i+1}</small><span>${txt(s.name)}<span class="bar"><i style="width:${Math.max(0,Math.min(s.ratio,100))}%"></i></span></span>
        <b class="${s.ratio>=100?'ok':s.ratio<90?'red':''}">${s.ratio<100&&s.ratio>=99.95?'&lt;100%':pct(s.ratio)}</b>
      </button>`).join('')}</div>`;
  }
  function tasksPage(){
    const s=stats;
    if(!s.tasks)return blank('Підключіть задачі дашборду, щоб бачити терміни.');
    const rows=s.tasks.filter(t=>taskMode==='late'?t.overdue:taskMode==='done'?t.done:!t.done);
    const filters=[['open','В роботі',s.active],['late','Прострочено',s.late],['done','Готово',s.tasks.length-s.active]];
    return `<div class="filters">${filters.map(([k,t,n])=>`<button data-mode="${k}" class="${taskMode===k?'chosen':''}">${t} ${n}</button>`).join('')}</div>
      ${hooks.onCreate?`<button class="new" data-act="create">${I('add')}Нова задача</button>`:''}
      <div class="list">${rows.map(t=>{
        const name=data.stores.find(v=>v.id===t.storeId)?.name;
        return `<div class="job">
          ${hooks.onTask?`<button class="mark ${t.done?'checked':''}" aria-label="${t.done?'Повернути в роботу':'Завершити'} · ${txt(t.title)}" data-task="${txt(t.id)}" ${busy?'disabled':''}><i>${t.done?I('check'):''}</i></button>`:''}
          <div><strong>${txt(t.title)}</strong><small>${txt([name,t.dueLabel].filter(Boolean).join(' · '))}</small></div>
          ${t.overdue?'<span class="flag">Термін минув</span>':''}</div>`;
      }).join('')||blank(taskMode==='open'?'Відкритих задач немає.':taskMode==='late'?'Усі терміни дотримано.':'Завершених задач немає.')}</div>`;
  }
  function paint(reset=true){
    appearance();
    const count=stats.late||0;
    $('.badge').hidden=!count;$('.badge').textContent=count>99?'99+':count;
    trigger.setAttribute('aria-label','Відкрити помічника'+(count?' · прострочено задач '+count:''));
    $('#demo').hidden=!data.demo;
    if(modal.hidden)return;
    const pos=main.scrollTop;
    scope.innerHTML=`<option value="">Усі магазини${data.stores.length?' · '+data.stores.length:''}</option>`+
      data.stores.map(s=>`<option value="${txt(s.id)}">${txt(s.name)}</option>`).join('');
    scope.value=data.storeId;
    scope.parentElement.hidden=!data.stores.length;
    root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===(tab==='pace'?'plan':tab))));
    present();
    $('.content').innerHTML=error?blank(error):tab==='todo'?todoPage():tab==='rating'?ratingPage():tab==='tasks'?tasksPage():planPage();
    $('#fallback').hidden=true;
    $('[data-act=copy]').disabled=!!error||(!stats.tasks&&!data.stores.length);
    main.scrollTop=reset?0:pos;
    setButtons();
  }
  function open(){
    if(!modal.hidden)return;
    modal.hidden=false;trigger.hidden=true;trigger.setAttribute('aria-expanded','true');
    tab=(data.tips&&data.tips.length)?'todo':'plan';intro=true;
    document.dispatchEvent(new CustomEvent('citrus-assistant:visibility',{detail:{open:true}}));
    hint();paint();rest();
    $('[data-act=close]').focus({preventScroll:true});
  }
  function close(){
    if(modal.hidden)return;
    modal.hidden=true;trigger.hidden=false;trigger.setAttribute('aria-expanded','false');
    document.dispatchEvent(new CustomEvent('citrus-assistant:visibility',{detail:{open:false}}));
    stop();hint(); trigger.focus({preventScroll:true});
  }
  function move(target,voice=true){
    if(modal.hidden)open();
    stop();hint();intro=false;
    tab=target;
    if(tab==='rating'&&data.storeId){
      data.storeId='';stats=compute(data);hooks.onSelect?.('');
    }
    paint();
    if(sound&&voice&&!error&&(data.stores.length||stats.tasks))speak();
  }
  function choose(id){
    if(id&&!data.stores.some(s=>s.id===id))return;
    data.storeId=id;
    stats=compute(data);
    hooks.onSelect?.(id);
    taskMode='open';move(tab==='tasks'?'tasks':'plan');
  }
  function report(){
    const s=stats, lines=[[data.demo?'Демо':'',s.scope,data.period].filter(Boolean).join(' · ')];
    if(data.stores.length){
      lines.push('Продажі '+money(s.fact));
      if(s.plan){
        lines.push('План '+money(s.plan)+' · '+(s.gap&&s.ratio>=99.95?'<100%':pct(s.ratio)));
        lines.push(s.gap?'До плану '+money(s.gap):'План виконано');
        if(s.gap&&s.daily!==null)lines.push('Потрібно на день '+money(s.daily));
      }
      if(!s.chosen&&s.ranking[0]?.ratio<100){
        const v=s.ranking[0];lines.push('Найнижчий відсоток у '+v.name+' · '+pct(v.ratio));
      }
    }
    if(s.tasks)lines.push('Відкриті задачі · '+s.active+'  /  прострочено · '+s.late);
    return lines.join('\n');
  }
  async function copy(){
    const line=report();
    try {await navigator.clipboard.writeText(line);hint('Зведення скопійовано. Можна вставити в повідомлення.');}
    catch{
      $('#fallback').hidden=false;const a=$('textarea');a.value=line;a.focus();a.select();
      hint('Скопіюй виділене зведення.'); 
    }
  }
  async function changeTask(id){
    const t=stats.tasks?.find(t=>t.id===id);
    if(!t||busy||!hooks.onTask)return;
    busy=true;stop();paint(false);
    try{
      await hooks.onTask(t.id,!t.done);
      const updated=data.tasks?.find(k=>k.id===t.id);
      hint(updated&&updated.done!==t.done?(updated.done?'Задачу виконано':'Задачу повернуто в роботу'):'Очікую оновлення від дашборду.');
    }catch{hint('Не вдалося змінити задачу. Перевір статус у задачнику.');}
    finally{busy=false;paint(false);}
  }
  function ask(text){
    const q=fold(text);
    if(!q){hint('Наприклад, «Хто відстає?» або «Що прострочено?»');return;}
    const store=[...data.stores].sort((a,b)=>b.name.length-a.name.length).find(s=>q.includes(fold(s.name)));
    if(store){data.storeId=store.id;stats=compute(data);hooks.onSelect?.(store.id);}
    if(/просроч|простроч|задач|срок|термін|сделать|зробити|готово|поручен|доруч/.test(q)){
      taskMode=/просроч|простроч|срок|термін/.test(q)?'late':/готово|заверш|выполненн|виконан/.test(q)?'done':'open';
      move('tasks');return;
    }
    if(/лидер|лідер|лучш|кращ|отста|відста|рейтинг|худш|гірш|слаб|сравн|порівн|топ|первы|перш|аутсайд/.test(q)){
      reverse=/лидер|лідер|лучш|кращ|топ|первы|перш/.test(q); move('rating');return;
    }
    if(/в день|на день|темп|ежедневно|щодня|за день|каждый день|кожен день/.test(q)){move('pace');return;}
    if(store||/план|продаж|факт|выруч|виручк|остал|залиш|сводк|зведен|оборот|цели|ціл/.test(q)){move('plan');return;}
    if(/магазин/.test(q)){reverse=false;move('rating');return;}
    hint('Можу показати план, темп продажів, рейтинг і задачі. Спробуй «Хто відстає?»',5200);
  }
  function update(payload){
    let changed=false;
    try{const next=parse(payload);changed=data.storeId!==next.storeId;data=next;error='';}
    catch(e){data=parse();error=e.message;}
    stats=compute(data);stop();
    if(changed){intro=false;if(tab==='rating'&&data.storeId)tab='plan';}
    paint(changed);
    return !error;
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const ds=b.dataset;
    if(ds.tip!==undefined){hooks.onTip?.(ds.tip,ds.ta);return;}
    if(ds.tab){taskMode='open';reverse=false;move(ds.tab);return;}
    if(ds.id!==undefined){choose(ds.id);return;}
    if(ds.task!==undefined){changeTask(ds.task);return;}
    if(ds.mode){stop();taskMode=ds.mode;paint();return;}
    switch(ds.act){
      case 'open':open();break;
      case 'close':close();break;
      case 'play':if(playing)stop();else speak();break;
      case 'sound':if(sound){sound=false;stop();}else speak();break;
      case 'sort':reverse=!reverse;move('rating',false);break;
      case 'late':taskMode=stats.late?'late':'open';move('tasks');break;
      case 'create':close();hooks.onCreate?.(data.storeId);break;
      case 'copy':copy();break;
      case 'hidecopy':$('#fallback').hidden=true;hint();break;
      case 'plan':case 'pace':move(ds.act);break;
    }
  });
  root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close();}});
  scope.addEventListener('change',()=>choose(scope.value));
  $('#ask').addEventListener('submit',e=>{
    e.preventDefault();const input=$('#ask input');ask(input.value);input.value='';input.blur();
  });
  const visibility=()=>{if(document.hidden)stop();else rest();};
  document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener?.('change',rest);
  dark.addEventListener?.('change',appearance);
  document.body.append(host);
  window.CitrusAssistant={
    update,open,close,report,
    configure(callbacks={}){for(const k of ['onSelect','onTask','onCreate','onTip'])hooks[k]=typeof callbacks[k]==='function'?callbacks[k]:null;paint(false);},
    destroy(){close();idle.pause();host.remove();clearTimeout(noticeTimer);
      document.removeEventListener('visibilitychange',visibility);
      reduced.removeEventListener?.('change',rest);
      dark.removeEventListener?.('change',appearance);delete window.CitrusAssistant;}
  };
  paint();
  document.dispatchEvent(new CustomEvent('citrus-assistant:ready'));
})();
