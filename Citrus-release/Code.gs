/**
 * Цитрус · робочий дашборд — сервер входу та даних (Google Apps Script).
 *
 * Що робить:
 *  - бот @<ваш бот> пускає в дашборд лише людей з аркуша «Доступ»;
 *  - вхід лише через Telegram і щоразу з Face ID / відбитком (біометрія телефона через Telegram Mini App);
 *    з браузера — посилання, яке підтверджується в боті теж через Face ID;
 *  - сесія 12 год, зберігається лише хеш токена; /logout — вихід на всіх пристроях;
 *  - кожен отримує тільки свої дані: магазин — свою ТТ, ТУ — свій регіон, керівник — усю мережу;
 *  - кожен вхід і відмова пишуться в аркуш «Журнал»; спроби чужих — сповіщення адміну.
 *
 * Налаштування — див. інструкцію. Властивості скрипта (Project Settings → Script properties):
 *  BOT_TOKEN   — токен нового бота від @BotFather
 *  BOT_NAME    — імʼя бота без @ (напр. CitrusDashBot)
 *  WEBAPP_URL  — адреса цього вебзастосунку (…/exec)
 *  PAGES_URL   — адреса дашборда на GitHub Pages (https://….github.io/…/)
 *  ADMIN_ID    — ваш Telegram ID (сповіщення про чужі спроби)
 *  HOOK_KEY    — створюється автоматично в setup()
 */

var SESSION_H = 12;          // скільки годин діє вхід
var CODE_TTL = 300;          // посилання для входу з браузера діє 5 хв

var SS = SpreadsheetApp.getActive();
var PROPS = PropertiesService.getScriptProperties();
var CACHE = CacheService.getScriptCache();
function cfg(k) { return PROPS.getProperty(k); }

/* ===================== 1. Одноразове налаштування ===================== */
function setup() {
  if (!cfg('BOT_TOKEN') || !cfg('WEBAPP_URL') || !cfg('PAGES_URL')) throw new Error('Заповніть BOT_TOKEN, WEBAPP_URL і PAGES_URL у Script properties');
  if (!cfg('HOOK_KEY')) PROPS.setProperty('HOOK_KEY', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''));
  ensureSheets_();
  var r1 = cfg('RELAY_URL') ? tg_('setWebhook', { url: cfg('RELAY_URL'), secret_token: cfg('HOOK_KEY'), drop_pending_updates: true, allowed_updates: ['message', 'callback_query'] })
    : tg_('setWebhook', { url: cfg('WEBAPP_URL') + '?k=' + cfg('HOOK_KEY'), drop_pending_updates: true, allowed_updates: ['message', 'callback_query'] });
  tg_('setChatMenuButton', { menu_button: { type: 'web_app', text: '📊 Дашборд', web_app: { url: cfg('PAGES_URL') } } });
  tg_('setMyCommands', { commands: [
    { command: 'start', description: 'Відкрити дашборд' },
    { command: 'logout', description: 'Вийти з дашборда на всіх пристроях' }] });
  Logger.log(JSON.stringify(r1));
}

function ensureSheets_() {
  sheet_('Доступ', ['Telegram ID', 'Нік (без @)', 'ПІБ', 'Роль (магазин / ТУ / керівник)', 'Код ТТ (для магазину)', 'ТУ (як у дашборді)', 'Активний (так/ні)', 'Імʼя в дашборді (для керівника)']);
  sheet_('ТТ', ['Код ТТ', 'Назва', 'ТУ', 'Місто', 'Закриття (год)', 'Ключ 1С']);
  sheet_('Дані', ['Тип', 'Код ТТ', 'JSON']);
  sheet_('Журнал', ['Час', 'Telegram ID', 'ПІБ', 'Дія', 'Результат']);
  sheet_('Задачі', ['ID', 'Створено', 'Автор', 'Роль автора', 'Кому (tt/tu)', 'Отримувачі', 'Назва', 'Опис', 'Термін', 'Терміново', 'Фото', 'Виконання (JSON)', 'Видалено']);
}
function sheet_(name, head) {
  var sh = SS.getSheetByName(name);
  if (!sh) { sh = SS.insertSheet(name); sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight('bold'); }
  return sh;
}

/* ===================== 2. Вхідні запити ===================== */
function doPost(e) {
  try {
    // Telegram webhook — тільки з секретним ключем в адресі
    if (e && e.parameter && e.parameter.k) {
      if (e.parameter.k !== cfg('HOOK_KEY')) return json_({ ok: false });
      var up = JSON.parse(e.postData.contents);
      // Telegram може надіслати те саме оновлення кілька разів — обробляємо кожне лише один раз
      var lock = LockService.getScriptLock(); lock.tryLock(10000);
      try {
        var seen = 'u_' + up.update_id;
        if (CACHE.get(seen)) return json_({ ok: true });
        CACHE.put(seen, '1', 21600);
      } finally { lock.releaseLock(); }
      onUpdate_(up);
      return json_({ ok: true });
    }
    var q = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    switch (q.a) {
      case 'tg': return json_(loginMiniApp_(q.initData, q.bio, q.dev));
      case 'confirm': return json_(confirm_(q.initData, q.bio, q.dev, q.nonce));
      case 'push': return json_(pushConfirm_(q.initData, q.nonce));
      case 'nonce': return json_(newNonce_());
      case 'poll': return json_(pollNonce_(q.nonce));
      case 'data': return json_(data_(q.token));
      case 'hello': return json_(hello_(q.token));
      case 'logout': dropSession_(q.token); return json_({ ok: true });
      case 'task_new': case 'task_done': case 'task_del': case 'task_remind': return json_(taskApi_(q));
      case 'task_list': return json_(taskList_(q));
      case 'task_photos': return json_(taskPhotos_(q));
      case 'photo_list': return json_(photoList_(q));
      case 'st_set': return json_(stateSet_(q));
      case 'prof_set': return json_(profSet_(q));
    }
    return json_({ ok: false, err: 'bad request' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, err: 'server' });
  }
}
function doGet() { return json_({ ok: true, service: 'citrus-dashboard' }); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ===================== 3. Користувачі ===================== */
function rows_(name) {
  var v = SS.getSheetByName(name).getDataRange().getValues(); v.shift(); return v;
}
function findUser_(tid, username) {
  var sh = SS.getSheetByName('Доступ'), v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    var id = String(v[i][0]).trim(), nick = String(v[i][1]).replace('@', '').trim().toLowerCase();
    var hit = (id && id === String(tid)) || (!id && username && nick && nick === String(username).toLowerCase());
    if (!hit) continue;
    if (!id) { sh.getRange(i + 1, 1).setValue(String(tid)); alertAdmin_(tid, username, 'привʼязано до рядка «' + v[i][2] + '» за ніком'); } // перший вхід за ніком — запамʼятовуємо ID
    var roleRaw = String(v[i][3]).trim().toLowerCase();
    var role = roleRaw.indexOf('кер') === 0 || roleRaw === 'lead' ? 'lead' : roleRaw === 'ту' || roleRaw === 'tu' ? 'tu' : 'store';
    var active = String(v[i][6]).trim().toLowerCase();
    return { tid: String(tid), name: String(v[i][2]).trim(), role: role, sid: String(v[i][4]).trim(), tu: String(v[i][5]).trim(),
      who: String(v[i][7]).trim(), active: !(active === 'ні' || active === 'нет' || active === 'no' || active === 'false') };
  }
  return null;
}

/* ===================== 4. Сесії ===================== */
function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function newSession_(u, how) {
  var token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  var exp = Date.now() + SESSION_H * 3600e3;
  PROPS.setProperty('s_' + hash_(token), JSON.stringify({ tid: u.tid, exp: exp }));
  cleanSessions_();
  log_(u.tid, u.name, 'вхід · ' + how, 'ok');
  return { ok: true, token: token, exp: exp };
}
function session_(token) {
  if (!token || String(token).length < 40) return null;
  var raw = PROPS.getProperty('s_' + hash_(token));
  if (!raw) return null;
  var s = JSON.parse(raw);
  if (s.exp < Date.now()) { PROPS.deleteProperty('s_' + hash_(token)); return { expired: true }; }
  return s;
}
function dropSession_(token) { if (token) PROPS.deleteProperty('s_' + hash_(token)); }
function dropAllSessions_(tid) {
  var all = PROPS.getProperties(), n = 0;
  Object.keys(all).forEach(function (k) { if (k.indexOf('s_') === 0 && JSON.parse(all[k]).tid === String(tid)) { PROPS.deleteProperty(k); n++; } });
  return n;
}
function cleanSessions_() {
  var all = PROPS.getProperties(), now = Date.now();
  Object.keys(all).forEach(function (k) { if (k.indexOf('s_') === 0 && JSON.parse(all[k]).exp < now) PROPS.deleteProperty(k); });
}

/* ===================== 5. Способи входу ===================== */
// а) Кнопка «Дашборд» у Telegram (Mini App): перевірка підпису Telegram
function loginMiniApp_(initData, bio, dev) {
  var user = checkInitData_(initData);
  if (!user) return { ok: false, err: 'bad signature' };
  var u = findUser_(user.id, user.username);
  if (!u) { alertAdmin_(user.id, user.username, 'Mini App'); log_(user.id, '@' + (user.username || ''), 'вхід · Mini App', 'немає в списку'); return { ok: false, err: 'unknown', tid: user.id }; }
  if (!u.active) { log_(u.tid, u.name, 'вхід · Mini App', 'вимкнено'); return { ok: false, err: 'blocked' }; }
  var b = bioCheck_(u, bio, dev); if (b) return b;
  saveFn_(u.tid, user.first_name);
  return newSession_(u, 'Telegram · Face ID');
}
function checkInitData_(initData) {
  if (!initData) return null;
  var pairs = String(initData).split('&').map(function (p) { var i = p.indexOf('='); return [decodeURIComponent(p.slice(0, i)), decodeURIComponent(p.slice(i + 1))]; });
  var hash = '', rest = [];
  pairs.forEach(function (p) { if (p[0] === 'hash') hash = p[1]; else rest.push(p); });
  rest.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
  var dcs = rest.map(function (p) { return p[0] + '=' + p[1]; }).join('\n');
  var secret = Utilities.computeHmacSha256Signature(Utilities.newBlob(cfg('BOT_TOKEN')).getBytes(), Utilities.newBlob('WebAppData').getBytes());
  var sig = Utilities.computeHmacSha256Signature(Utilities.newBlob(dcs).getBytes(), secret);
  var hex = sig.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  if (hex !== hash) return null;
  var auth = 0, user = null, sp = '';
  rest.forEach(function (p) { if (p[0] === 'auth_date') auth = +p[1]; if (p[0] === 'user') user = JSON.parse(p[1]); if (p[0] === 'start_param') sp = p[1]; });
  if (user) user._sp = sp;
  if (!auth || Date.now() / 1000 - auth > 86400) return null;   // підпис старший за добу — не приймаємо
  return user;
}
// Біометрія: кожен пристрій має секрет у сховищі Face ID телефона; сервер зберігає лише його хеш
function bioCheck_(u, bio, dev) {
  dev = String(dev || '').slice(0, 128);
  if (!dev) return { ok: false, err: 'nobio' };
  var key = 'b_' + u.tid, map = JSON.parse(PROPS.getProperty(key) || '{}');
  if (map[dev]) {
    if (bio && hash_(String(bio)) === map[dev]) return null;
    log_(u.tid, u.name, 'Face ID', 'не збігся');
    return { ok: false, err: 'bio' };
  }
  var pk = 'pe_' + u.tid + '_' + hash_(dev).slice(0, 20), pend = CACHE.get(pk);
  if (bio && pend && String(bio) === pend) {
    var ks = Object.keys(map); if (ks.length >= 3) delete map[ks[0]];   // не більше 3 пристроїв на людину
    map[dev] = hash_(String(bio)); PROPS.setProperty(key, JSON.stringify(map)); CACHE.remove(pk);
    send_(u.tid, '🔐 Face ID для дашборда увімкнено на новому пристрої.\nЯкщо це не ви — одразу напишіть /logout і повідомте свого ТУ.');
    var a = cfg('ADMIN_ID'); if (a && String(a) !== String(u.tid)) send_(a, '🔐 ' + esc_(u.name) + ' підключив новий пристрій до дашборда (Face ID).');
    log_(u.tid, u.name, 'новий пристрій Face ID', 'ok');
    return null;
  }
  var secret = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  CACHE.put(pk, secret, 600);
  return { ok: false, err: 'enroll', enroll: secret };
}
// Підтвердження входу з браузера: міні-застосунок у боті після Face ID
function confirm_(initData, bio, dev, n) {
  var user = checkInitData_(initData);
  if (!user) return { ok: false, err: 'bad signature' };
  var u = findUser_(user.id, user.username);
  if (!u || !u.active) return { ok: false, err: 'blocked' };
  if (user._sp && user._sp !== 'c' + n) return { ok: false, err: 'expired' };
  var st = n ? CACHE.get('n_' + n) : null;
  if (st !== 'wait' && st !== 'ask:' + u.tid) return { ok: false, err: 'expired' };
  var b = bioCheck_(u, bio, dev); if (b) return b;
  CACHE.put('n_' + n, String(u.tid), CODE_TTL);
  saveFn_(u.tid, user.first_name);
  dropPush_(n);
  log_(u.tid, u.name, 'підтвердження входу з браузера · Face ID', 'ok');
  return { ok: true };
}
// Вхід з компʼютера через Telegram Desktop (без камери): надсилаємо запит на телефон
function pushConfirm_(initData, n) {
  var user = checkInitData_(initData);
  if (!user) return { ok: false, err: 'bad signature' };
  var u = findUser_(user.id, user.username);
  if (!u) return { ok: false, err: 'unknown', tid: user.id };
  if (!u.active) return { ok: false, err: 'blocked' };
  var st = n ? CACHE.get('n_' + n) : null;
  if (st !== 'wait' && st !== 'ask:' + u.tid) return { ok: false, err: 'expired' };
  CACHE.put('n_' + n, 'ask:' + u.tid, CODE_TTL);
  dropUserPush_(u.tid);                          // старі запити цього працівника більше не потрібні
  var r = tg_('sendMessage', { chat_id: u.tid, parse_mode: 'HTML',
    text: '🔐 <b>Вхід у дашборд на компʼютері</b>\n\nПідтвердіть на цьому телефоні через Face ID.\n⚠️ Якщо це не ви — натисніть «Це не я».',
    reply_markup: { inline_keyboard: [[{ text: '🔐 Підтвердити Face ID', web_app: { url: siteBase_() + '?c=' + n } }], [{ text: '✖️ Це не я', callback_data: 'no:' + n }]] } });
  if (r.ok) addPush_(n, u.tid, r.result.message_id);
  log_(u.tid, u.name, 'запит входу з компʼютера', r.ok ? 'надіслано' : 'помилка');
  return r.ok ? { ok: true } : { ok: false, err: 'send' };
}

// Повідомлення із запитом входу: запамʼятовуємо всі, щоб потім прибрати
function addPush_(n, tid, mid) {
  var a = (CACHE.get('nm_' + n) || '').split(',').filter(String); a.push(tid + ':' + mid);
  CACHE.put('nm_' + n, a.join(','), 21600);
  var b = (CACHE.get('pu_' + tid) || '').split(',').filter(String); b.push(tid + ':' + mid);
  CACHE.put('pu_' + tid, b.slice(-20).join(','), 21600);
}
function delMsgs_(list) {
  list.split(',').filter(String).forEach(function (x) {
    var p = x.split(':'); try { tg_('deleteMessage', { chat_id: p[0], message_id: +p[1] }); } catch (e) {}
  });
}
// Прибрати повідомлення із запитом після підтвердження чи відмови
function dropPush_(n) {
  var v = CACHE.get('nm_' + n); if (!v) return;
  CACHE.remove('nm_' + n); delMsgs_(v);
  var tid = v.split(':')[0], left = (CACHE.get('pu_' + tid) || '').split(',').filter(function (x) { return x && v.indexOf(x) < 0; });
  CACHE.put('pu_' + tid, left.join(','), 21600);
}
// Прибрати всі незавершені запити працівника (наприклад, повторні натискання)
function dropUserPush_(tid) {
  var v = CACHE.get('pu_' + tid); if (!v) return;
  CACHE.remove('pu_' + tid); delMsgs_(v);
}

// Скинути Face ID людини (якщо змінила телефон): виконайте resetFaceId('Telegram ID')
function resetFaceId(tid) { PROPS.deleteProperty('b_' + tid); }

// б) Посилання з браузера: сторінка просить nonce, людина підтверджує в боті кнопкою
function newNonce_() {
  var n = Utilities.getUuid().replace(/-/g, '');
  CACHE.put('n_' + n, 'wait', CODE_TTL);
  return { ok: true, nonce: n };
}
function pollNonce_(n) {
  if (!n) return { ok: false };
  var v = CACHE.get('n_' + n);
  if (!v) return { ok: false, err: 'expired' };
  if (v === 'wait') return { ok: false, err: 'wait' };
  if (v.indexOf('ask:') === 0) return { ok: false, err: 'asked' };   // запит надіслано на телефон
  if (v === 'denied') { CACHE.remove('n_' + n); return { ok: false, err: 'denied' }; }
  CACHE.remove('n_' + n);                       // одноразово
  var u = findUser_(v, null);
  if (!u || !u.active) return { ok: false, err: 'blocked' };
  return newSession_(u, 'посилання');
}
/* ===================== 6. Дані — тільки свої ===================== */
// Імʼя з Telegram — щоб вітати людину так, як вона підписана в Telegram
function saveFn_(tid, fn) { try { fn = String(fn || '').trim().slice(0, 40); if (fn && PROPS.getProperty('fn_' + tid) !== fn) PROPS.setProperty('fn_' + tid, fn); } catch (e) {} }
// Імʼя беремо з Telegram через бота (getChat) — навіть якщо людина входить з компʼютера
function tgName_(tid) {
  var ck = 'fnc_' + tid, c = CACHE.get(ck);
  if (c !== null) return c || PROPS.getProperty('fn_' + tid) || '';
  var fn = '';
  try { var r = tg_('getChat', { chat_id: tid }); if (r && r.ok && r.result) fn = String(r.result.first_name || '').trim(); } catch (e) {}
  if (fn) saveFn_(tid, fn);
  CACHE.put(ck, fn, 21600);
  return fn || PROPS.getProperty('fn_' + tid) || '';
}
// Запасний варіант: імʼя з ПІБ у таблиці «Доступ», якщо там людина, а не назва магазину
function sheetFirst_(nm) { nm = String(nm || '').trim(); if (!nm || /[()]|^(ТЦ|ТРЦ|ТРК|ТТ|Магазин)\b/i.test(nm)) return ''; var w = nm.split(/\s+/); return w.length >= 2 ? w[1] : w[0]; }
function hello_(token) {
  var s = session_(token); if (!s) return { ok: false, err: 'auth' }; if (s.expired) return { ok: false, err: 'expired' };
  var u = findUser_(s.tid, null); if (!u || !u.active) return { ok: false, err: 'blocked' };
  var sub = '';
  if (u.role === 'store') { rows_('ТТ').forEach(function (r) { if (String(r[0]).trim() === u.sid) sub = String(r[1]).replace(/\s*\([^)]*\)\s*$/, '').trim() + (r[3] ? ' · ' + String(r[3]).trim() : ''); }); }
  else if (u.role === 'tu') { var n = rows_('ТТ').filter(function (r) { return String(r[2]).trim() === u.tu; }).length; sub = 'Територіальний управляючий · ' + n + ' маг.'; }
  else sub = 'Керівник роздрібу';
  return { ok: true, tg: tgName_(u.tid) || sheetFirst_(u.name), role: u.role, sub: sub };
}
function data_(token) {
  var s = session_(token);
  if (!s) return { ok: false, err: 'auth' };
  if (s.expired) return { ok: false, err: 'expired' };
  var u = findUser_(s.tid, null);                     // при кожному запиті: якщо людину вимкнули — доступ одразу закривається
  if (!u || !u.active) { dropSession_(token); return { ok: false, err: 'blocked' }; }
  var allowed = {};
  if (u.role === 'store') allowed[u.sid] = 1;
  rows_('ТТ').forEach(function (r) { if (u.role === 'lead' || (u.role === 'tu' && String(r[2]).trim() === u.tu)) allowed[String(r[0]).trim()] = 1; });
  if (u.role === 'tu' && !Object.keys(allowed).length) return { ok: false, err: 'nostores' };
  var p = { me: { name: u.name, role: u.role, sid: u.sid, tu: u.tu, who: u.who || u.name.split(' ')[1] || u.name, tg: tgName_(u.tid) || sheetFirst_(u.name) },
    srd: {}, staff: {}, npsw: { weeks: [], period: '', rows: [] } };
  p.stores = [];
  rows_('ТТ').forEach(function (r) {
    var id = String(r[0]).trim(); if (!id || !allowed[id]) return;
    p.stores.push({ id: id, name: String(r[1]).replace(/\s*\([^)]*\)\s*$/, '').trim(), tu: String(r[2]).trim(), city: String(r[3] || '').trim(), close: +r[4] || 21 });
  });
  rows_('Дані').forEach(function (r) {
    var type = String(r[0]).trim(), sid = String(r[1]).trim(), j;
    if (!type) return;
    try { j = JSON.parse(r[2]); } catch (e) { return; }
    if (type === 'npsmeta') { p.npsw.weeks = j.weeks; p.npsw.period = j.period; return; }
    if (type === 'hist') { var h = {}; Object.keys(j).forEach(function (k) { if (allowed[k]) h[k] = j[k]; }); p.hist = p.hist || {}; p.hist[sid] = h; return; }
    var ok = sid ? !!allowed[sid] : u.role === 'lead';   // рядки без ТТ (інші регіони) — лише керівникам
    if (!ok) return;
    if (type === 'srd') p.srd[sid] = j;
    else if (type === 'staff') p.staff[sid] = j;
    else if (type === 'nps') p.npsw.rows.push(j);
  });
  p.tasks = tasksFor_(u, allowed);
  p.state = stateFor_(allowed);
  try { p.hx = histFor_(allowed, p.srd); } catch (e) { p.hx = null; }
  try { p.me.prof = profGet_(s.tid); } catch (e) {}
  try { p.pen = penFor_(u, allowed); } catch (e) { p.pen = []; }
  return { ok: true, p: p };
}

/* ===================== 7. Бот ===================== */
function onUpdate_(up) {
  if (up.callback_query) return onButton_(up.callback_query);
  var m = up.message;
  if (m && m.text && m.chat.type !== 'private') { try { penHook_(m); } catch (e) { console.error(e); } return; }
  if (!m || !m.text || m.chat.type !== 'private') return;
  var from = m.from, text = m.text.trim(), u = findUser_(from.id, from.username);
  if (!u) {
    send_(from.id, 'Немає доступу до дашборда.\nВаш Telegram ID: <code>' + from.id + '</code>\nПередайте його своєму ТУ, щоб вас додали.');
    alertAdmin_(from.id, from.username, text.slice(0, 40));
    log_(from.id, '@' + (from.username || ''), 'бот · ' + text.slice(0, 30), 'немає в списку');
    return;
  }
  if (!u.active) { send_(from.id, 'Ваш доступ до дашборда вимкнено. Зверніться до свого ТУ.'); return; }
  if (text.indexOf('/start L_') === 0) {
    var n = text.slice(9).trim();
    if (CACHE.get('n_' + n) !== 'wait') { send_(from.id, 'Посилання застаріло. Оновіть сторінку входу й спробуйте ще раз.'); return; }
    CACHE.put('n_' + n, 'ask:' + from.id, CODE_TTL);
    dropUserPush_(from.id);
    var rs = tg_('sendMessage', { chat_id: from.id, parse_mode: 'HTML',
      text: '🔐 <b>Вхід у дашборд з браузера</b>\n\nЦе ви щойно натиснули «Увійти» на сторінці дашборда? Підтвердіть Face ID.\n\n⚠️ Не підтверджуйте, якщо посилання вам хтось надіслав.',
      reply_markup: { inline_keyboard: [[{ text: '🔐 Так, це я — Face ID', web_app: { url: siteBase_() + '?c=' + n } }], [{ text: '✖️ Це не я', callback_data: 'no:' + n }]] } });
    if (rs.ok) addPush_(n, from.id, rs.result.message_id);
    try { tg_('deleteMessage', { chat_id: from.id, message_id: m.message_id }); } catch (e) {}
    return;
  }
  if (text === '/logout') {
    var n2 = dropAllSessions_(from.id);
    send_(from.id, 'Готово: вихід на всіх пристроях (' + n2 + ').');
    log_(u.tid, u.name, 'бот · /logout', String(n2));
    return;
  }
  var r = tg_('sendPhoto', { chat_id: from.id, photo: siteBase_() + 'login.jpg', parse_mode: 'HTML',
    caption: '👋 <b>Привіт, ' + esc_(u.name.split(' ')[1] || u.name) + '!</b>\n\n<b>Цитрус · Робочий дашборд</b>\nПоказники, задачі, графік і рейтинги вашої команди.\n\n🔐 Вхід — через Face ID.\n💻 На компʼютері: відкрийте сайт і натисніть «Увійти через Telegram».',
    reply_markup: { inline_keyboard: [[{ text: '📊  ВІДКРИТИ ДАШБОРД', web_app: { url: cfg('PAGES_URL') } }]] } });
  if (!r.ok) tg_('sendMessage', { chat_id: from.id, text: 'Привіт! Натисніть кнопку, щоб відкрити дашборд.', reply_markup: { inline_keyboard: [[{ text: '📊  ВІДКРИТИ ДАШБОРД', web_app: { url: cfg('PAGES_URL') } }]] } });
}
function onButton_(cq) {
  var d = String(cq.data || ''), n = d.slice(3), v = CACHE.get('n_' + n);
  tg_('answerCallbackQuery', { callback_query_id: cq.id });
  if (!v || v !== 'ask:' + cq.from.id) { try { tg_('deleteMessage', { chat_id: cq.message.chat.id, message_id: cq.message.message_id }); } catch (e) {} return; }
  CACHE.put('n_' + n, 'denied', 60); dropPush_(n);
  try { tg_('deleteMessage', { chat_id: cq.message.chat.id, message_id: cq.message.message_id }); } catch (e) {}
}

/* ===================== 8. Допоміжне ===================== */
function tg_(method, body) {
  var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + cfg('BOT_TOKEN') + '/' + method,
    { method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true });
  return JSON.parse(r.getContentText());
}
function send_(chat, text) { return tg_('sendMessage', { chat_id: chat, text: text, parse_mode: 'HTML' }); }
function edit_(cq, text) { tg_('editMessageText', { chat_id: cq.message.chat.id, message_id: cq.message.message_id, text: text }); }
function siteBase_() { return String(cfg('PAGES_URL') || '').split('?')[0].replace(/\/?$/, '/'); }
function esc_(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
function alertAdmin_(tid, username, what) {
  var a = cfg('ADMIN_ID'); if (!a || String(a) === String(tid)) return;
  var key = 'al_' + tid; if (CACHE.get(key)) return; CACHE.put(key, '1', 3600);   // не частіше раза на годину
  send_(a, '⚠️ Спроба входу в дашборд не зі списку\n' + (username ? '@' + esc_(username) + ' · ' : '') + 'ID <code>' + tid + '</code>\n' + esc_(what));
}
function log_(tid, name, action, result) {
  try { SS.getSheetByName('Журнал').appendRow([new Date(), String(tid), name, action, result]); } catch (e) {}
}

/* ===================== 9. Діагностика ===================== */
// Стан бота: скільки повідомлень чекає і остання помилка
function diag() {
  Logger.log(JSON.stringify(tg_('getWebhookInfo', {})));
}
// Скинути чергу «застряглих» повідомлень і заново підключити бота
function fixHook() {
  if (cfg('RELAY_URL')) return useRelay();
  Logger.log(JSON.stringify(tg_('setWebhook', { url: cfg('WEBAPP_URL') + '?k=' + cfg('HOOK_KEY'), drop_pending_updates: true, allowed_updates: ['message', 'callback_query'] })));
  Logger.log(JSON.stringify(tg_('getWebhookInfo', {})));
}

/* ===================== 10. Імпорт цифр із звіту 1С (аркуші «ПК» і «Директора») ===================== */
// Властивість скрипта SOURCE_ID — ID Google-таблиці зі звітом 1С (з адреси …/d/<ID>/edit).
// На аркуші «ТТ» у колонці F «Ключ 1С» — частина адреси з 1С, за якою знаходимо магазин (кілька варіантів через |).
function num_(x) {
  if (typeof x === 'number') return x;
  var s = String(x || '').replace(/[\s\u00a0]/g, '').replace(',', '.');
  if (!s) return null; var n = parseFloat(s); return isNaN(n) ? null : n;
}
// Відкрити джерело: Google-таблиця або .xlsx на Диску (xlsx тимчасово конвертуємо і потім видаляємо)
function openSrc_(id) {
  var f = DriveApp.getFileById(id);
  if (f.getMimeType() === MimeType.GOOGLE_SHEETS) return { ss: SpreadsheetApp.openById(id), tmp: null };
  var tok = ScriptApp.getOAuthToken();
  var r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '/copy?supportsAllDrives=true', {
    method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true,
    payload: JSON.stringify({ name: 'tmp-import-dashboard', mimeType: 'application/vnd.google-apps.spreadsheet' })
  });
  if (r.getResponseCode() !== 200) throw new Error('Не вдалося відкрити файл: ' + r.getContentText());
  var tmp = JSON.parse(r.getContentText()).id;
  return { ss: SpreadsheetApp.openById(tmp), tmp: tmp };
}
function dropTmp_(tmp) {
  if (!tmp) return;
  try { DriveApp.getFileById(tmp).setTrashed(true); } catch (e) { Logger.log('Не вдалося видалити тимчасовий файл: ' + e); }
}
// Прибрати старі тимчасові копії, якщо лишились
function cleanTmp() {
  var it = DriveApp.getFilesByName('tmp-import-dashboard'), n = 0;
  while (it.hasNext()) { it.next().setTrashed(true); n++; }
  Logger.log('Видалено тимчасових файлів: ' + n);
}
// Властивості:
//   DIR_ID    — файл зі звітом по директорах (Google-таблиця або .xlsx), DIR_SHEET — назва аркуша (за замовч. «Лист6»)
//   SOURCE_ID — (необовʼязково) таблиця з аркушем «ПК» (продавці). Якщо немає — продавці лишаються з минулого імпорту.
function importData() {
  var tt = rows_('ТТ').filter(function (r) { return String(r[0]).trim() && String(r[5] || '').trim(); })
    .map(function (r) { return { id: String(r[0]).trim(), keys: String(r[5]).split('|').map(function (k) { return k.trim().toLowerCase(); }).filter(String) }; });
  var sidOf = function (name) {
    var n = String(name).toLowerCase();
    for (var i = 0; i < tt.length; i++) for (var j = 0; j < tt[i].keys.length; j++) if (n.indexOf(tt[i].keys[j]) >= 0) return tt[i].id;
    return null;
  };
  var CK = ['main', 'tech', 'acc', 'serv'];
  var cats = function (r) { var c = {}; CK.forEach(function (k, i) { c[k] = [num_(r[1 + i * 4]), num_(r[2 + i * 4]), num_(r[3 + i * 4]), num_(r[4 + i * 4])]; }); return c; };
  var isStore = function (n) { return /^м\./.test(n); };
  var isEnd = function (n) { return /^(итого|всього|разом|центральный|центральний|тт )/i.test(n); };
  var out = {}, day = 0, mon = 0, npsOut = null, buOut = null;
  var tt7 = rows_('ТТ').filter(function (r) { return String(r[0]).trim() && String(r[6] || '').trim(); })
    .map(function (r) { return { id: String(r[0]).trim(), keys: String(r[6]).split('|').map(function (k) { return k.trim().toLowerCase(); }).filter(String) }; });

  // Старі дані — щоб не втратити продавців, якщо аркуша «ПК» немає
  var sh = SS.getSheetByName('Дані'), v = sh.getDataRange().getValues(), old = {};
  v.slice(1).forEach(function (r) { if (String(r[0]).trim() === 'srd') { try { old[String(r[1]).trim()] = JSON.parse(r[2]); } catch (e) {} } });

  // Розбір аркуша «ПК»: магазин + його продавці
  var pkOk = false;
  var readPK = function (P) {
    var cur = null, got = 0;
    for (var k = 2; k < P.length; k++) {
      var nm = String(P[k][0]).trim(); if (!nm) continue;
      if (isStore(nm)) { cur = sidOf(nm); if (cur && !out[cur]) out[cur] = { addr: nm, cat: cats(P[k]), sellers: [], day: day, mon: mon }; if (cur) { out[cur].sellers = []; out[cur].kpi = num_(P[k][17]); out[cur].bonus = num_(P[k][18]); } continue; }
      if (isEnd(nm)) { cur = null; continue; }
      if (cur) { out[cur].sellers.push({ name: nm, cat: cats(P[k]), kpi: num_(P[k][17]), bonus: num_(P[k][18]), grade: String(P[k][19] || ''), acc: num_(P[k][24]) }); got++; }
    }
    return got > 0;
  };
  var sheetCI = function (ss, name) { var l = name.toLowerCase(); return ss.getSheets().filter(function (x) { return x.getName().trim().toLowerCase() === l; })[0] || null; };

  // 1. Директора (і «пк», якщо заповнений) з основного файлу
  var dirId = cfg('DIR_ID') || cfg('SOURCE_ID'), dirSheet = cfg('DIR_SHEET') || (cfg('DIR_ID') ? 'Лист6' : 'Директора');
  var o = openSrc_(dirId);
  try {
    var ws = sheetCI(o.ss, dirSheet); if (!ws) throw new Error('Немає аркуша «' + dirSheet + '»');
    var D = ws.getDataRange().getValues(), last = null;
    var m = String(D[1][0]).match(/по\s*(\d{1,2})\.(\d{1,2})?/); if (m) { day = +m[1]; if (m[2]) mon = +m[2]; }
    for (var i = 2; i < D.length; i++) {
      var n = String(D[i][0]).trim(); if (!n) continue;
      if (isStore(n)) { var sid = sidOf(n); last = sid; if (sid) out[sid] = { addr: n, cat: cats(D[i]), sellers: [], to: num_(D[i][17]), nps: num_(D[i][20]), convF: num_(D[i][26]), day: day, mon: mon }; continue; }
      if (isEnd(n)) { last = null; continue; }
      if (last && out[last] && !out[last].dir) {      // рядок директора: KPI (сума Квп), бонус, грейд
        var o2 = out[last], dk = 0; ['main', 'tech', 'acc', 'serv'].forEach(function (k) { dk += o2.cat[k][3] || 0; });
        o2.dir = n; o2.dk = Math.round(dk * 100) / 100; o2.dq = num_(D[i][18]); o2.dgr = String(D[i][23] || ''); o2.dkf = num_(D[i][24]);
        o2.db = num_(D[i][29]) != null ? num_(D[i][29]) : num_(D[i][28]);
      }
      last = null;
    }
    var nw = sheetCI(o.ss, 'nps'); if (nw) npsOut = readNps_(nw.getDataRange().getValues(), tt7);
    var bw = sheetCI(o.ss, 'БУ'); if (bw) buOut = readBu_(bw.getDataRange().getValues(), tt);
    var pw = sheetCI(o.ss, 'ПК');
    if (pw && pw.getLastRow() > 2) pkOk = readPK(pw.getDataRange().getValues());
  } finally { dropTmp_(o.tmp); }

  // 2. Якщо в основному файлі «пк» порожній — пробуємо стару таблицю SOURCE_ID
  if (!pkOk && cfg('DIR_ID') && cfg('SOURCE_ID')) {
    var p = openSrc_(cfg('SOURCE_ID'));
    try { var pw2 = sheetCI(p.ss, 'ПК'); if (pw2) pkOk = readPK(pw2.getDataRange().getValues()); }
    finally { dropTmp_(p.tmp); }
  }
  if (buOut) Object.keys(buOut).forEach(function (sid) { if (out[sid]) out[sid].bu = buOut[sid]; });
  // Продавців немає в новому звіті — беремо з минулого імпорту
  Object.keys(out).forEach(function (sid) {
    var od = old[sid]; if (!od) return;
    if (!out[sid].sellers.length && od.sellers && od.sellers.length) out[sid].sellers = od.sellers;
    if (out[sid].kpi == null && od.kpi != null) { out[sid].kpi = od.kpi; out[sid].bonus = od.bonus; }
  });

  // Історія: знімок факту по днях, щоб рахувати продажі за кожен день
  var hist = {};
  v.slice(1).forEach(function (r) { if (String(r[0]).trim() === 'hist') { try { hist[String(r[1]).trim()] = JSON.parse(r[2]); } catch (e) {} } });
  if (day) { var snap = {}; Object.keys(out).forEach(function (sid) { snap[sid] = out[sid].to; }); hist[String(day)] = snap; }
  // Записуємо: старі рядки srd/hist прибираємо, нові додаємо
  var keep = [v[0]].concat(v.slice(1).filter(function (r) { var t = String(r[0]).trim(); return t !== 'srd' && t !== 'hist' && !(npsOut && (t === 'nps' || t === 'npsmeta')); }));
  if (npsOut) { keep.push(['npsmeta', '', JSON.stringify(npsOut.meta)]); npsOut.rows.forEach(function (r) { keep.push(['nps', r.sid || '', JSON.stringify(r)]); }); }
  Object.keys(hist).forEach(function (d) { if (+d <= day) keep.push(['hist', d, JSON.stringify(hist[d])]); });
  Object.keys(out).forEach(function (sid) { keep.push(['srd', sid, JSON.stringify(out[sid])]); });
  sh.clearContents();
  sh.getRange(1, 1, keep.length, 3).setNumberFormat('@').setValues(keep.map(function (r) { return [String(r[0]), String(r[1]), String(r[2])]; }));
  try { histSave_(out, day, mon); } catch (e) { Logger.log('Історія: ' + e); }
  log_('', 'імпорт 1С', 'дані по ' + day + ' число', Object.keys(out).length + ' ТТ');
  Logger.log('Імпортовано ТТ (' + Object.keys(out).length + '): ' + Object.keys(out).join(', ') + ' · дані по ' + day + ' число' + (pkOk ? '' : ' · продавці з минулого імпорту'));
}

// NPS з аркуша «nps» (тижні + Total; на кожен тиждень 5 колонок: NPS, оцінок, промоутери, нейтральні, критики)
function readNps_(V, tt7) {
  var H = V[0] || [], weeks = [], cols = [], tcol = -1;
  for (var c = 1; c < H.length; c += 5) {
    var h = String(H[c] || '').trim(); if (!h) continue;
    if (/total/i.test(h)) { tcol = c; break; }
    var m = h.match(/(\d{1,2})\s*$/); if (m) { weeks.push(+m[1]); cols.push(c); }
  }
  var g = function (r, c) { var n = num_(r[c]); if (n == null) return null; var a = [n <= 1 && n >= -1 ? Math.round(n * 1000) / 10 : n, num_(r[c + 1]) || 0, num_(r[c + 2]) || 0, num_(r[c + 3]) || 0, num_(r[c + 4]) || 0]; return a; };
  var rows = [], period = '';
  V.forEach(function (r) { var t = String(r[0] || ''); var m = t.match(/(\d{2}\.\d{2})\.\d{4}[^\d]+(\d{2}\.\d{2}\.\d{4})/); if (m && /date/i.test(t)) period = m[1] + '–' + m[2]; });
  for (var i = 2; i < V.length; i++) {
    var n = String(V[i][0] || '').trim(); if (!n || /^total$/i.test(n) || /^примен/i.test(n)) continue;
    var low = n.toLowerCase(), sid = '';
    for (var a = 0; a < tt7.length && !sid; a++) for (var b = 0; b < tt7[a].keys.length; b++) if (low.indexOf(tt7[a].keys[b]) >= 0) { sid = tt7[a].id; break; }
    var parts = n.split('_'), city = parts.length > 1 ? parts[0] : '', addr = parts.length > 1 ? parts.slice(1).join('_') : n;
    rows.push({ n: n, w: cols.map(function (c) { return g(V[i], c); }), t: tcol >= 0 ? g(V[i], tcol) : null, sid: sid, c: city, a: addr });
  }
  return { meta: { weeks: weeks, period: period }, rows: rows };
}

/* ===================== 12. Задачі від ТУ / керівників (зберігаються на сервері) ===================== */
function taskSheet_() { return sheet_('Задачі', ['ID', 'Створено', 'Автор', 'Роль автора', 'Кому (tt/tu)', 'Отримувачі', 'Назва', 'Опис', 'Термін', 'Терміново', 'Фото', 'Виконання (JSON)', 'Видалено']); }
function taskRows_() {
  var sh = taskSheet_(), v = sh.getDataRange().getValues(), out = [];
  for (var i = 1; i < v.length; i++) {
    var r = v[i]; if (!String(r[0]).trim() || String(r[12]).trim()) continue;
    var done = {}; try { done = JSON.parse(r[11] || '{}'); } catch (e) {}
    var d = r[8] instanceof Date ? Utilities.formatDate(r[8], 'Europe/Kiev', 'yyyy-MM-dd') : String(r[8]).slice(0, 10);
    var c = r[1] instanceof Date ? Utilities.formatDate(r[1], 'Europe/Kiev', 'yyyy-MM-dd') : String(r[1]).slice(0, 10);
    out.push({ id: String(r[0]), created: c, by: String(r[2]), byRole: String(r[3]), target: String(r[4]) === 'tu' ? 'tu' : 'tt', rcp: String(r[5]).split(',').map(function (x) { return x.trim(); }).filter(String),
      title: String(r[6]), desc: String(r[7]), due: d, urgent: String(r[9]) === 'так', photo: String(r[10]) === 'так', done: done, _row: i + 1 });
  }
  return out;
}
function authorOf_(u) { return u.role === 'tu' ? (u.tu || u.name) : u.role === 'lead' ? (u.who || u.name) : u.name; }
function tasksFor_(u, allowed) {
  return taskRows_().filter(function (t) {
    if (u.role === 'lead') return true;
    if (t.by === authorOf_(u)) return true;
    if (u.role === 'store') return t.target === 'tt' && t.rcp.indexOf(u.sid) >= 0;
    if (t.target === 'tu') return t.rcp.indexOf(u.tu) >= 0;
    return t.rcp.some(function (r) { return allowed[r]; });
  }).map(function (t) { var o = {}; for (var k in t) if (k !== '_row') o[k] = t[k]; return o; });
}
function taskPhotoSheet_() { return sheet_('Фото задач', ['ID задачі', 'ТТ', 'Час', 'Хто', 'Фото', 'Мітка часу']); }
function photoList_(q) {
  var s = session_(q.token); if (!s || s.expired) return { ok: false, err: 'auth' };
  var u = findUser_(s.tid, null); if (!u || !u.active) return { ok: false, err: 'blocked' };
  var allowed = {};
  if (u.role === 'store') allowed[u.sid] = 1;
  rows_('ТТ').forEach(function (x) { if (u.role === 'lead' || (u.role === 'tu' && String(x[2]).trim() === u.tu)) allowed[String(x[0]).trim()] = 1; });
  var titles = {}; taskRows_().forEach(function (t) { titles[t.id] = t.title; });
  var since = Date.now() - 30 * 864e5, yr = new Date().getFullYear();
  var v = taskPhotoSheet_().getDataRange().getValues(); v.shift();
  var out = [];
  v.forEach(function (x, i) {
    var sid = String(x[1]); if (!allowed[sid]) return;
    var ts = Number(x[5]) || 0;
    if (!ts) { var m = String(x[2]).match(/(\d+)\.(\d+),\s*(\d+):(\d+)/); if (m) ts = new Date(yr, +m[2] - 1, +m[1], +m[3], +m[4]).getTime(); }
    if (ts && ts < since) return;
    out.push({ id: 'sp' + (i + 2), task: String(x[0]), title: titles[String(x[0])] || 'Задача', sid: sid, at: ts || Date.now(), by: String(x[3]), src: String(x[4]) });
  });
  out.sort(function (a, b) { return b.at - a.at; });
  return { ok: true, photos: out.slice(0, 120) };
}
function taskPhotos_(q) {
  var s = session_(q.token); if (!s || s.expired) return { ok: false, err: 'auth' };
  var u = findUser_(s.tid, null); if (!u || !u.active) return { ok: false, err: 'blocked' };
  var id = String(q.id || ''), r = String(q.r || '');
  var tk = taskRows_().filter(function (x) { return x.id === id; })[0]; if (!tk) return { ok: false, err: 'notfound' };
  var allowed = {};
  rows_('ТТ').forEach(function (x) { if (u.role === 'lead' || (u.role === 'tu' && String(x[2]).trim() === u.tu)) allowed[String(x[0]).trim()] = 1; });
  var can = u.role === 'lead' || tk.by === authorOf_(u) || (u.role === 'store' ? r === u.sid : allowed[r]);
  if (!can) return { ok: false, err: 'forbidden' };
  var v = taskPhotoSheet_().getDataRange().getValues(); v.shift();
  var out = v.filter(function (x) { return String(x[0]) === id && String(x[1]) === r; }).map(function (x) { return { at: String(x[2]), by: String(x[3]), src: String(x[4]) }; });
  return { ok: true, photos: out };
}
function taskList_(q) {
  var s = session_(q.token); if (!s || s.expired) return { ok: false, err: 'auth' };
  var u = findUser_(s.tid, null); if (!u || !u.active) return { ok: false, err: 'blocked' };
  var allowed = {};
  if (u.role === 'store') allowed[u.sid] = 1;
  rows_('ТТ').forEach(function (r) { if (u.role === 'lead' || (u.role === 'tu' && String(r[2]).trim() === u.tu)) allowed[String(r[0]).trim()] = 1; });
  return { ok: true, tasks: tasksFor_(u, allowed) };
}
function taskApi_(q) {
  var s = session_(q.token); if (!s || s.expired) return { ok: false, err: 'auth' };
  var u = findUser_(s.tid, null); if (!u || !u.active) return { ok: false, err: 'blocked' };
  var allowed = {};
  if (u.role === 'store') allowed[u.sid] = 1;
  rows_('ТТ').forEach(function (r) { if (u.role === 'lead' || (u.role === 'tu' && String(r[2]).trim() === u.tu)) allowed[String(r[0]).trim()] = 1; });
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = taskSheet_();
    if (q.a === 'task_new') {
      if (u.role === 'store') return { ok: false, err: 'forbidden' };
      var t = q.t || {}, target = t.target === 'tu' ? 'tu' : 'tt';
      if (target === 'tu' && u.role !== 'lead') return { ok: false, err: 'forbidden' };
      var rcp = (t.rcp || []).map(String).filter(function (r) { return target === 'tu' || allowed[r]; });
      var title = String(t.title || '').trim().slice(0, 200);
      if (!title || !rcp.length) return { ok: false, err: 'empty' };
      var id = 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
      var due = /^\d{4}-\d{2}-\d{2}$/.test(t.due) ? t.due : Utilities.formatDate(new Date(), 'Europe/Kiev', 'yyyy-MM-dd');
      var today = Utilities.formatDate(new Date(), 'Europe/Kiev', 'yyyy-MM-dd'), who = authorOf_(u);
      sh.appendRow([id, today, who, u.role, target, rcp.join(','), title, String(t.desc || '').slice(0, 2000), due, t.urgent ? 'так' : '', t.photo ? 'так' : '', '{}', '']);
      sh.getRange(sh.getLastRow(), 9).setNumberFormat('@').setValue(due);
      notifyTask_(rcp, target, { title: title, due: due, urgent: !!t.urgent, by: who });
      log_(s.tid, 'задача', title, rcp.length + ' отрим.');
      return { ok: true, task: { id: id, created: today, by: who, byRole: u.role, target: target, rcp: rcp, title: title, desc: String(t.desc || ''), due: due, urgent: !!t.urgent, photo: !!t.photo, done: {} } };
    }
    var all = taskRows_(), tk = all.filter(function (x) { return x.id === String(q.id); })[0];
    if (!tk) return { ok: false, err: 'notfound' };
    if (q.a === 'task_done') {
      var r = String(q.r || '');
      var can = tk.rcp.indexOf(r) >= 0 && ((tk.target === 'tt' && (u.role === 'store' ? r === u.sid : allowed[r])) || (tk.target === 'tu' && (u.role === 'lead' || r === u.tu)));
      if (!can) return { ok: false, err: 'forbidden' };
      if (q.undo) delete tk.done[r];
      else {
        tk.done[r] = { at: Utilities.formatDate(new Date(), 'Europe/Kiev', 'd.MM, HH:mm'), by: u.name, comment: String(q.comment || '').slice(0, 500) };
        var ph = (Array.isArray(q.ph) ? q.ph : []).filter(function (x) { return typeof x === 'string' && /^data:image\/jpeg;base64,/.test(x) && x.length <= 49000; }).slice(0, 4);
        if (ph.length) {
          var psh = taskPhotoSheet_(), at = tk.done[r].at;
          ph.forEach(function (x) { psh.appendRow([tk.id, r, at, u.name, x, Date.now()]); });
          tk.done[r].ph = ph.length;
        }
      }
      sh.getRange(tk._row, 12).setValue(JSON.stringify(tk.done));
      return { ok: true, done: tk.done };
    }
    if (q.a === 'task_del') {
      if (tk.by !== authorOf_(u) && u.role !== 'lead') return { ok: false, err: 'forbidden' };
      sh.getRange(tk._row, 13).setValue('так');
      return { ok: true };
    }
    if (q.a === 'task_remind') {
      var left = tk.rcp.filter(function (r) { return !tk.done[r]; });
      var n = notifyTask_(left, tk.target, { title: tk.title, due: tk.due, urgent: tk.urgent, by: authorOf_(u), remind: true });
      return { ok: true, sent: n };
    }
  } finally { lock.releaseLock(); }
  return { ok: false, err: 'bad request' };
}
// Повідомлення в Telegram тим, кому прийшла задача (магазини — за кодом ТТ, ТУ — за полем «ТУ»)
function notifyTask_(rcp, target, t) {
  var v = SS.getSheetByName('Доступ').getDataRange().getValues(), n = 0, url = siteBase_();
  var dd = String(t.due).split('-'), dueTxt = dd.length === 3 ? dd[2] + '.' + dd[1] : t.due;
  var text = (t.remind ? '⏰ <b>Нагадування про задачу</b>' : (t.urgent ? '🔴 <b>Термінова задача</b>' : '📌 <b>Нова задача</b>')) + '\n\n<b>' + esc_(t.title) + '</b>\nвід ' + esc_(t.by) + ' · до ' + dueTxt;
  for (var i = 1; i < v.length; i++) {
    var tid = String(v[i][0]).trim(), role = String(v[i][3]).trim().toLowerCase(), act = String(v[i][6]).trim().toLowerCase();
    if (!tid || act === 'ні' || act === 'нет') continue;
    var hit = target === 'tt' ? (role !== 'ту' && role.indexOf('кер') !== 0 && rcp.indexOf(String(v[i][4]).trim()) >= 0) : (role === 'ту' && rcp.indexOf(String(v[i][5]).trim()) >= 0);
    if (!hit) continue;
    try { tg_('sendMessage', { chat_id: tid, text: text, parse_mode: 'HTML', reply_markup: JSON.stringify({ inline_keyboard: [[{ text: '📋 Відкрити задачник', web_app: { url: url + '#tasks' } }]] }) }); n++; } catch (e) {}
  }
  return n;
}

// Б/В з аркуша «БУ»: зліва факт (Магазин | Б/В грн | ПСО OUTLET), справа план (ТТ | План ТО Outlet | План послуги Outlet)
function readBu_(V, tt) {
  var norm = function (x) { return String(x || '').toLowerCase().replace(/(\D)6\.(\d)/g, '$1б.$2').replace(/[\s,]/g, ''); };
  var keys = tt.map(function (t) { return { id: t.id, k: t.keys.map(norm) }; });
  var sid = function (n) { var x = norm(n); for (var i = 0; i < keys.length; i++) for (var j = 0; j < keys[i].k.length; j++) if (keys[i].k[j] && x.indexOf(keys[i].k[j]) >= 0) return keys[i].id; return null; };
  var out = {};
  V.forEach(function (r) {
    var n = String(r[0] || '').trim();
    if (/^м\./.test(n)) { var s1 = sid(n); if (s1) { out[s1] = out[s1] || {}; out[s1].f = num_(r[1]) || 0; out[s1].s = num_(r[2]) || 0; } }
    var p = String(r[10] || '').trim();
    if (p && !/^tt$/i.test(p)) { var s2 = sid(p); if (s2) { out[s2] = out[s2] || {}; out[s2].pf = num_(String(r[11]).replace(/^З/, '3')); out[s2].ps = num_(r[12]); } }
  });
  return out;
}
// Щоденне автооновлення о 8:00 (запустіть один раз)
function installDailyImport() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'importData') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('importData').timeBased().everyDays(1).atHour(8).create();
  Logger.log('Готово: importData щодня о 8:00');
}

/* ===================== 11. Миттєві відповіді бота через Cloudflare ===================== */
// Після створення воркера Cloudflare впишіть RELAY_URL у властивості й запустіть useRelay()
function useRelay() {
  var url = cfg('RELAY_URL'); if (!url) throw new Error('Додайте RELAY_URL');
  Logger.log(JSON.stringify(tg_('setWebhook', { url: url, secret_token: cfg('HOOK_KEY'), drop_pending_updates: true, allowed_updates: ['message', 'callback_query'] })));
  Logger.log(JSON.stringify(tg_('getWebhookInfo', {})));
}
function showHookKey() { Logger.log(cfg('HOOK_KEY')); }

/* ===================== Робочі дані (графік, задачі магазинів, візити, чек-іни, бесіди, працівники) =====================
   Лист «Стан»: Вид | ТТ | Кошик (місяць або all) | JSON записів | Оновлено | Хто. Клієнт шле лише змінені записи. */
var ST_KINDS = { sh: 1, dn: 1, vis: 1, chk: 1, tlk: 1, emp: 1, gl: 1, cfg: 1, inv: 1 };
function stateSheet_() { return sheet_('Стан', ['Вид', 'ТТ', 'Кошик', 'Дані (JSON)', 'Оновлено', 'Хто']); }
function stateFor_(allowed) {
  var sh = stateSheet_(), n = sh.getLastRow(); if (n < 2) return [];
  var now = new Date(), prev = Utilities.formatDate(new Date(now.getFullYear(), now.getMonth() - 1, 1), 'Europe/Kiev', 'yyyy-MM');
  return sh.getRange(2, 1, n - 1, 4).getValues().filter(function (r) {
    var b = String(r[2]); return allowed[String(r[1])] && (b === 'all' || b >= prev);
  }).map(function (r) { var v = {}; try { v = JSON.parse(r[3] || '{}'); } catch (e) {} return { k: String(r[0]), s: String(r[1]), b: String(r[2]), v: v }; });
}
function stateSet_(q) {
  var s = session_(q.token); if (!s || s.expired) return { ok: false, err: 'auth' };
  var u = findUser_(s.tid, null); if (!u || !u.active) return { ok: false, err: 'blocked' };
  var allowed = {};
  if (u.role === 'store') allowed[u.sid] = 1;
  else rows_('ТТ').forEach(function (r) { if (u.role === 'lead' || (u.role === 'tu' && String(r[2]).trim() === u.tu)) allowed[String(r[0]).trim()] = 1; });
  var items = Array.isArray(q.items) ? q.items.slice(0, 300) : [];
  if (!items.length) return { ok: true, n: 0 };
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    if (!it || !ST_KINDS[it.k] || !allowed[String(it.s)] || !/^(all|\d{4}-\d{2})$/.test(String(it.b)) || !it.e) return { ok: false, err: 'forbidden' };
    if (it.k === 'vis' && u.role === 'store') return { ok: false, err: 'forbidden' };
  }
  var lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    var sh = stateSheet_(), n = sh.getLastRow(), idx = {}, vals = n > 1 ? sh.getRange(2, 1, n - 1, 4).getValues() : [];
    vals.forEach(function (r, j) { idx[r[0] + '|' + r[1] + '|' + r[2]] = j; });
    var touched = {}, now = Utilities.formatDate(new Date(), 'Europe/Kiev', 'dd.MM.yyyy HH:mm'), who = authorOf_(u);
    items.forEach(function (it) {
      var key = it.k + '|' + it.s + '|' + it.b, j = idx[key], obj;
      if (j === undefined) { vals.push([it.k, String(it.s), String(it.b), '{}']); j = idx[key] = vals.length - 1; }
      if (!touched[j]) { try { vals[j][3] = JSON.parse(vals[j][3] || '{}'); } catch (e) { vals[j][3] = {}; } touched[j] = 1; }
      obj = vals[j][3];
      if (it.v === null || it.v === undefined) delete obj[String(it.e)]; else obj[String(it.e)] = it.v;
    });
    Object.keys(touched).forEach(function (j) {
      j = +j; var txt = JSON.stringify(vals[j][3]);
      if (txt.length > 48000) throw new Error('big');
      var row = j + 2;
      sh.getRange(row, 1, 1, 6).setNumberFormat('@').setValues([[vals[j][0], vals[j][1], vals[j][2], txt, now, who]]);
    });
  } catch (e) { return { ok: false, err: String(e.message || e) === 'big' ? 'забагато даних' : 'помилка сервера' }; }
  finally { lock.releaseLock(); }
  return { ok: true, n: items.length };
}

/* ===================== Історія 1С (для порівняння з минулим місяцем, історії продавців і цілей) =====================
   Лист «Історія»: Тип | Місяць (yyyy-MM) | ТТ | JSON | Оновлено
   d — щоденні знімки місяця одним рядком на ТТ: {"20":{...},"21":{...}}
   m — підсумок місяця (останній знімок) */
function histSheet_() { return sheet_('Історія', ['Тип', 'Місяць', 'ТТ', 'Дані (JSON)', 'Оновлено']); }
function histMonth_(mon) {           // місяць даних 1С → yyyy-MM (січневі дані в грудні — минулий рік і навпаки)
  var now = new Date(), y = now.getFullYear(), m = mon || (now.getMonth() + 1);
  if (m > now.getMonth() + 1 + 1) y--;
  return y + '-' + (m < 10 ? '0' : '') + m;
}
function histSnap_(o, day) {
  var CK = ['main', 'tech', 'acc', 'serv'], c = {}, p = 0;
  CK.forEach(function (k) { var x = (o.cat && o.cat[k]) || []; c[k] = [x[0] || 0, x[1] || 0]; p += x[0] || 0; });
  var b = o.bu ? [o.bu.pf || 0, o.bu.f || 0, o.bu.ps || 0, o.bu.s || 0] : null;
  var sl = (o.sellers || []).map(function (x) {
    var pl = 0, fa = 0; CK.forEach(function (k) { pl += (x.cat[k] && x.cat[k][0]) || 0; fa += (x.cat[k] && x.cat[k][1]) || 0; });
    return [x.name, Math.round(pl), Math.round(fa), Math.round((x.cat.serv && x.cat.serv[1]) || 0), Math.round((x.cat.acc && x.cat.acc[1]) || 0)];
  });
  return { d: day, p: Math.round(p), f: Math.round(o.to || (c.main[1] + c.tech[1] + c.acc[1] + c.serv[1])), c: c, b: b, s: sl };
}
function histSave_(out, day, mon) {
  if (!day) return;
  var ym = histMonth_(mon), sh = histSheet_(), n = sh.getLastRow(), now = Utilities.formatDate(new Date(), 'Europe/Kiev', 'dd.MM.yyyy HH:mm');
  var vals = n > 1 ? sh.getRange(2, 1, n - 1, 4).getValues() : [], idx = {};
  vals.forEach(function (r, i) { idx[r[0] + '|' + r[1] + '|' + r[2]] = i; });
  var put = function (t, sid, txt) {
    var k = t + '|' + ym + '|' + sid, i = idx[k];
    if (i === undefined) { sh.appendRow([t, ym, sid, txt, now]); idx[k] = vals.length; vals.push([t, ym, sid, txt]); }
    else sh.getRange(i + 2, 4, 1, 2).setValues([[txt, now]]);
  };
  sh.getRange('A:C').setNumberFormat('@');
  Object.keys(out).forEach(function (sid) {
    var snap = histSnap_(out[sid], day), i = idx['d|' + ym + '|' + sid], days = {};
    if (i !== undefined) { try { days = JSON.parse(vals[i][3] || '{}'); } catch (e) {} }
    days[String(day)] = snap;
    var txt = JSON.stringify(days);
    while (txt.length > 48000 && Object.keys(days).length > 1) { delete days[Object.keys(days).sort(function (a, b) { return a - b; })[0]]; txt = JSON.stringify(days); }
    put('d', sid, txt);
    put('m', sid, JSON.stringify(snap));
  });
}
// Для клієнта: минулий місяць на той самий день, останні 9 днів поточного місяця, підсумки 6 місяців
function histFor_(allowed, srd) {
  var sh = SS.getSheetByName('Історія'); if (!sh || sh.getLastRow() < 2) return null;
  var any = Object.keys(srd)[0]; if (!any) return null;
  var day = srd[any].day || 0, ym = histMonth_(srd[any].mon);
  var y = +ym.slice(0, 4), m = +ym.slice(5), pm = m === 1 ? (y - 1) + '-12' : y + '-' + (m - 1 < 10 ? '0' : '') + (m - 1);
  var from = new Date(y, m - 7, 1), fromYm = from.getFullYear() + '-' + (from.getMonth() + 1 < 10 ? '0' : '') + (from.getMonth() + 1);
  var V = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues(), need = [];
  V.forEach(function (r, i) {
    var t = String(r[0]), mm = String(r[1]), sid = String(r[2]);
    if (!allowed[sid]) return;
    if ((t === 'd' && (mm === ym || mm === pm)) || (t === 'm' && mm >= fromYm && mm < ym)) need.push(i);
  });
  var out = { ym: ym, pm: pm, day: day, prev: {}, cur: {}, mon: {} };
  if (!need.length) return out;
  var lo = Math.min.apply(null, need), hi = Math.max.apply(null, need), D = sh.getRange(lo + 2, 4, hi - lo + 1, 1).getValues();   // один запит блоком
  need.forEach(function (i) {
    var r = V[i], t = String(r[0]), mm = String(r[1]), sid = String(r[2]), j;
    try { j = JSON.parse(D[i - lo][0] || '{}'); } catch (e) { return; }
    if (t === 'm') { out.mon[sid] = out.mon[sid] || {}; out.mon[sid][mm] = j; return; }
    var ds = Object.keys(j).map(Number).sort(function (a, b) { return a - b; });
    if (mm === pm) { var best = null; ds.forEach(function (d) { if (d <= day) best = d; }); if (best) out.prev[sid] = j[String(best)]; }
    else { var c = {}; ds.filter(function (d) { return d >= day - 8; }).forEach(function (d) { c[d] = j[String(d)]; }); out.cur[sid] = c; }
  });
  return out;
}

/* ===================== Профіль користувача (аватар, звертання, телефон, стартова сторінка) =====================
   Лист «Профілі»: TID | Імʼя | Дані (JSON) | Оновлено. Кожен змінює лише свій профіль. */
function profSheet_() { return sheet_('Профілі', ['TID', 'Імʼя', 'Дані (JSON)', 'Оновлено']); }
function profGet_(tid) {
  var sh = SS.getSheetByName('Профілі'); if (!sh || sh.getLastRow() < 2) return {};
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]) === String(tid)) { try { return JSON.parse(v[i][2] || '{}'); } catch (e) { return {}; } }
  return {};
}
function profSet_(q) {
  var s = session_(q.token); if (!s || s.expired) return { ok: false, err: 'auth' };
  var u = findUser_(s.tid, null); if (!u || !u.active) return { ok: false, err: 'blocked' };
  var p = q.prof || {}, out = {};
  if (p.ava) {
    var a = String(p.ava);
    if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(a) && a.length <= 45000) out.ava = a;
    else if (/^https:\/\/t\.me\/i\/userpic\/[\w\/.-]+$/.test(a) && a.length < 300) out.ava = a;
    else return { ok: false, err: 'Фото завелике або невідомого формату' };
  }
  if (p.nick) out.nick = String(p.nick).replace(/[<>]/g, '').trim().slice(0, 40);
  if (p.phone) { var ph = String(p.phone).replace(/[^\d+()\- ]/g, '').trim().slice(0, 20); if (ph) out.phone = ph; }
  if (p.start && /^[a-z]{2,20}$/.test(String(p.start))) out.start = String(p.start);
  var txt = JSON.stringify(out), sh = profSheet_(), n = sh.getLastRow(), now = Utilities.formatDate(new Date(), 'Europe/Kiev', 'dd.MM.yyyy HH:mm');
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var v = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues() : [], row = 0;
    for (var i = 0; i < v.length; i++) if (String(v[i][0]) === String(s.tid)) { row = i + 2; break; }
    if (row) sh.getRange(row, 2, 1, 3).setValues([[u.name, txt, now]]);
    else { sh.appendRow([String(s.tid), u.name, txt, now]); sh.getRange(sh.getLastRow(), 1).setNumberFormat('@'); }
  } finally { lock.releaseLock(); }
  return { ok: true, prof: out };
}



/* ===================== Штрафні бали з бота CTRSbs ===================== */
// Наш бот сидить у чаті «Штрафи Цитрус» адміністратором (Bot-to-Bot Communication Mode увімкнено, Group Privacy вимкнено)
// і читає записи «🛑 НОВИЙ ЗАПИС» від бота CTRSbs. Властивості (необовʼязково):
//   PEN_BOT  — юзернейм бота-джерела (за замовч. CTRSbs — підходить і CTRSbs_bot)
//   PEN_CHAT — ID чату штрафів; якщо порожньо, запамʼятовується автоматично з першого запису від PEN_BOT.
var PEN_VER = 'pen-3';
var PEN_HEAD = ['Дата', 'Час', 'ТТ', 'Адреса', 'Співробітник', 'Причина', 'Бали', 'Всього', 'Хто поставив', 'Повідомлення'];
function penSheet_() {
  var sh = SS.getSheetByName('Штрафи');
  if (!sh) { sh = SS.insertSheet('Штрафи'); sh.appendRow(PEN_HEAD); sh.setFrozenRows(1); sh.getRange(1, 1, 1, PEN_HEAD.length).setFontWeight('bold'); }
  return sh;
}
function penTT_() {
  return rows_('ТТ').filter(function (r) { return String(r[0]).trim(); }).map(function (r) {
    var keys = String(r[5] || '').split('|').map(function (k) { return k.replace(/[()]/g, '').trim().toLowerCase(); })
      .concat([String(r[1] || '').replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase()]).filter(function (k) { return k.length >= 3; });
    return { id: String(r[0]).trim(), keys: keys };
  });
}
function penSid_(addr, tt) {
  var n = String(addr).toLowerCase().replace(/\s+/g, ' '), best = '', bl = 0;
  tt.forEach(function (t) { t.keys.forEach(function (k) { if (k.length > bl && n.indexOf(k) >= 0) { best = t.id; bl = k.length; } }); });
  return best;
}
// Розбір тексту запису: 👤 ПІБ / 🏠 адреса / 📝 причина / 📊 Зміна: +1.0 (Всього: 4.5) / 👮 хто поставив
function penParse_(text) {
  var L = String(text).split('\n').map(function (x) { return x.trim(); }).filter(String);
  if (!L.length || !/НОВИЙ ЗАПИС/i.test(L[0])) return null;
  var o = { name: '', addr: '', reason: '', pts: null, tot: null, by: '' }, rest = [];
  var clean = function (x) { return x.replace(/^[^\wА-Яа-яІіЇїЄєҐґ'ʼ+\-]+/, '').trim(); };
  L.slice(1).forEach(function (x) {
    if (/^👤/.test(x)) o.name = clean(x);
    else if (/^🏠|^🏡|^🏪|^🏬/.test(x)) o.addr = clean(x);
    else if (/^📝|^✏|^🖊/.test(x)) o.reason = clean(x);
    else if (/Зміна\s*:/i.test(x)) { var m = x.match(/Зміна\s*:\s*([+\-−]?\s*[\d.,]+)/i), t = x.match(/Всього\s*:\s*([\-−]?[\d.,]+)/i); o.pts = m ? num_(m[1].replace('−', '-').replace(/\s/g, '')) : null; o.tot = t ? num_(t[1].replace('−', '-')) : null; }
    else if (/^👮|^👨‍✈|^🧑‍✈|^👩‍✈/.test(x)) o.by = clean(x);
    else rest.push(clean(x));
  });
  // запасний варіант, якщо емодзі не прийшли: порядок рядків
  if (!o.name && rest.length) o.name = rest.shift();
  if (!o.addr && rest.length) o.addr = rest.shift();
  if (!o.reason && rest.length) o.reason = rest.shift();
  if (!o.by && rest.length) o.by = rest.shift();
  if (!o.name || o.pts == null) return null;
  return o;
}
function penHook_(m) {
  // для перевірки: останнє повідомлення з групи, яке побачив бот
  var seenSet = function (res) { try { PropertiesService.getScriptProperties().setProperty('PEN_SEEN', JSON.stringify({ v: PEN_VER, at: new Date().toISOString(), chat: m.chat.id, title: m.chat.title || '', from: (m.from && (m.from.username || m.from.first_name)) || '', bot: !!(m.from && m.from.is_bot), res: res, id: m.message_id, date: m.date, text: String(m.text).slice(0, 1500) })); } catch (e) {} };
  if (!/НОВИЙ ЗАПИС/i.test(m.text)) return seenSet('не запис');
  var bot = (cfg('PEN_BOT') || 'CTRSbs').replace('@', '').toLowerCase().replace(/_bot$/, '');
  var un = String((m.from && m.from.username) || '').toLowerCase();
  if (!m.from || !m.from.is_bot || (un !== bot && un !== bot + '_bot' && un.indexOf(bot) !== 0)) return seenSet('інший відправник');
  var chat = String(m.chat.id), pc = cfg('PEN_CHAT');
  if (!pc) { PropertiesService.getScriptProperties().setProperty('PEN_CHAT', chat); pc = chat; }
  if (pc !== chat) return seenSet('інший чат');
  if (!penParse_(m.text)) return seenSet('не розібрано');
  seenSet(penSave_(m.text, new Date(m.date * 1000), chat + ':' + m.message_id) ? 'збережено' : 'вже був');
}
function penSave_(text, when, key, tt, sh, seen) {
  var o = penParse_(text); if (!o) return false;
  sh = sh || penSheet_();
  if (!seen) { var last = sh.getLastRow(); seen = {}; if (last > 1) sh.getRange(Math.max(2, last - 3000), 10, Math.min(3000, last - 1) + 1, 1).getValues().forEach(function (r) { seen[r[0]] = 1; }); }
  if (seen[key]) return false; seen[key] = 1;
  tt = tt || penTT_();
  var tz = Session.getScriptTimeZone();
  sh.appendRow([Utilities.formatDate(when, tz, 'yyyy-MM-dd'), Utilities.formatDate(when, tz, 'HH:mm'), penSid_(o.addr, tt), o.addr, o.name, o.reason, o.pts, o.tot, o.by, key]);
  return true;
}
// Що бачить користувач: магазин — свою ТТ, ТУ — свої, керівник — усе (за останні 100 днів)
function penFor_(u, allowed) {
  var sh = SS.getSheetByName('Штрафи'); if (!sh || sh.getLastRow() < 2) return [];
  var tz = Session.getScriptTimeZone(), from = Utilities.formatDate(new Date(Date.now() - 100 * 864e5), tz, 'yyyy-MM-dd');
  var V = sh.getRange(2, 1, sh.getLastRow() - 1, 9).getValues(), out = [];
  V.forEach(function (r) {
    var dt = r[0] instanceof Date ? Utilities.formatDate(r[0], tz, 'yyyy-MM-dd') : String(r[0]);
    if (dt < from) return;
    var sid = String(r[2]).trim();
    if (u.role !== 'lead' && !(sid && allowed[sid])) return;
    var tm = r[1] instanceof Date ? Utilities.formatDate(r[1], tz, 'HH:mm') : String(r[1]);
    out.push({ dt: dt, tm: tm, sid: sid, addr: String(r[3]), name: String(r[4]), reason: String(r[5]), pts: num_(r[6]) || 0, tot: num_(r[7]), by: String(r[8]) });
  });
  return out;
}
// Разовий імпорт минулих записів з експорту чату Telegram Desktop (result.json, формат JSON).
// Завантажте файл на Google Диск, вкажіть його ID у властивості PEN_EXPORT_ID і запустіть importPenHistory.
function importPenHistory() {
  var id = cfg('PEN_EXPORT_ID'); if (!id) throw new Error('Вкажіть PEN_EXPORT_ID');
  var j = JSON.parse(DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8'));
  var bot = (cfg('PEN_BOT') || 'CTRSbs').replace('@', '').toLowerCase(), chat = String(j.id || 'export');
  var sh = penSheet_(), tt = penTT_(), seen = {}, last = sh.getLastRow(), n = 0, rows = [];
  if (last > 1) sh.getRange(2, 10, last - 1, 1).getValues().forEach(function (r) { seen[r[0]] = 1; });
  var tz = Session.getScriptTimeZone();
  (j.messages || []).forEach(function (m) {
    if (m.type !== 'message') return;
    var txt = typeof m.text === 'string' ? m.text : (m.text || []).map(function (p) { return typeof p === 'string' ? p : p.text; }).join('');
    if (!/НОВИЙ ЗАПИС/i.test(txt)) return;
    if (m.from && String(m.from).toLowerCase().indexOf(bot.toLowerCase()) < 0 && !/ctrs/i.test(m.from)) return;
    var key = (cfg('PEN_CHAT') || chat) + ':' + m.id; if (seen[key]) return; seen[key] = 1;
    var o = penParse_(txt); if (!o) return;
    var when = m.date_unixtime ? new Date(+m.date_unixtime * 1000) : new Date(m.date);
    rows.push([Utilities.formatDate(when, tz, 'yyyy-MM-dd'), Utilities.formatDate(when, tz, 'HH:mm'), penSid_(o.addr, tt), o.addr, o.name, o.reason, o.pts, o.tot, o.by, key]); n++;
  });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, PEN_HEAD.length).setValues(rows);
  Logger.log('Імпортовано записів: ' + n);
}
// Перевірка: які адреси з «Штрафи» не привʼязались до ТТ (додайте їх у «Ключ 1С» на аркуші «ТТ» через |)
function penUnmatched() {
  var sh = SS.getSheetByName('Штрафи'); if (!sh || sh.getLastRow() < 2) return;
  var tt = penTT_(), V = sh.getRange(2, 3, sh.getLastRow() - 1, 2).getValues(), miss = {};
  V.forEach(function (r, i) { if (!String(r[0]).trim()) { var sid = penSid_(r[1], tt); if (sid) sh.getRange(i + 2, 3).setValue(sid); else miss[r[1]] = (miss[r[1]] || 0) + 1; } });
  Logger.log(JSON.stringify(miss, null, 1));
}

// Перевірка підключення до чату штрафів: запустіть penCheck і подивіться журнал виконання
function penCheck() {
  var me = tg_('getMe', {}), wh = tg_('getWebhookInfo', {}), P = PropertiesService.getScriptProperties();
  Logger.log('Бот: @' + (me.result && me.result.username) + ' · читає всі повідомлення груп (Group Privacy вимкнено): ' + (me.result && me.result.can_read_all_group_messages));
  Logger.log('Вебхук: ' + (wh.result && wh.result.url ? 'є' : 'НЕМАЄ') + ' · allowed_updates: ' + JSON.stringify(wh.result && wh.result.allowed_updates) + ' · остання помилка: ' + ((wh.result && wh.result.last_error_message) || 'немає') + ' · в черзі: ' + (wh.result && wh.result.pending_update_count));
  var ps = P.getProperty('PEN_SEEN'), po = null; try { po = JSON.parse(ps); } catch (e) {}
  Logger.log('Код у редакторі: ' + PEN_VER + ' · код, що обробив останнє повідомлення: ' + ((po && po.v) || 'СТАРИЙ — створіть нову версію розгортання'));
  Logger.log('Останнє повідомлення з групи: ' + (po ? po.at + ' · від ' + po.from + ' · результат: ' + (po.res || '—') + '\n' + po.text : 'ще жодного'));
  if (po && po.res === 'не розібрано') Logger.log('Розбір цього тексту: ' + JSON.stringify(penParse_(po.text)));
  var pc = P.getProperty('PEN_CHAT');
  Logger.log('Чат штрафів (PEN_CHAT): ' + (pc || 'ще не визначено — запамʼятається з першого запису CTRSbs'));
  if (pc && me.result) { var cm = tg_('getChatMember', { chat_id: pc, user_id: me.result.id }); Logger.log('Статус бота в чаті: ' + (cm.result && cm.result.status)); }
  var sh = SS.getSheetByName('Штрафи'); Logger.log('Записів у «Штрафи»: ' + (sh ? sh.getLastRow() - 1 : 'аркуша ще немає'));
  var t = penParse_('🛑 НОВИЙ ЗАПИС\n\n👤 Кузьміч Віктор Олександрович\n🏠 м.Київ вул.Кільцева дорога б.1 (ТЦ Республіка)\n📝 поведінка\n📊 Зміна: +1.0 (Всього: 4.5)\n👮 Сухомлинський Володимир Вікторович');
  Logger.log('Тест розбору: ' + JSON.stringify(t) + ' → ТТ: ' + penSid_(t.addr, penTT_()));
}

// Зберегти останній запис, який бачив бот, якщо його пропустили (наприклад, до оновлення коду)
function penSaveLastSeen() {
  var po = JSON.parse(PropertiesService.getScriptProperties().getProperty('PEN_SEEN') || 'null');
  if (!po || !po.text || po.text.length < 30) { Logger.log('Немає повного тексту останнього запису — дочекайтеся наступного'); return; }
  var ok = penSave_(po.text, new Date((po.date || Date.parse(po.at) / 1000) * 1000), po.chat + ':' + (po.id || po.at));
  Logger.log(ok ? 'Збережено: ' + po.text.split('\n').slice(0, 3).join(' ') : 'Не збережено (не розібрано або вже є)');
}
