'use strict';
(() => {
  // Sửa dòng JSON này trước khi chạy node tools/release.cjs.
  const build = {"version":"2.20.0","notes":["Khôi phục ba chiêu dùng ngay theo bố cục vòng cung, giữ vị trí Đánh, Lướt và Pet. Đã vẽ lại hình cho cả 50 chiêu.","Sửa lỗi Mướp quay vòng hoặc biến mất khi zombie và lính cầm thương xuất hiện.","Quay đồ có thẻ đổi màu theo độ hiếm, lật tất cả và màn chúc mừng cho món từ Hiếm trở lên. Giữ tùy chọn mở ngay và giảm chuyển động.","Giữ tiến độ và trận lưu. Nếu trận cũ có hơn ba chiêu, chọn ba chiêu muốn giữ khi tiếp tục."]};
  const scope = new URL('./', document.currentScript.src).href;
  const key = 'muop25d:' + scope, current = scope + '__current';
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const trusted = location.protocol === 'https:' || (location.protocol === 'http:' && local);
  const native = window.MuopAndroid;
  const nativeManual = native && typeof native.download === 'function';
  const supported = !native && trusted && isSecureContext && 'serviceWorker' in navigator && 'caches' in window && !!crypto.subtle;
  const manual = location.protocol === 'file:'
    ? 'Bản cài thủ công. Dùng APK mới cùng chữ ký hoặc thay bộ tệp web từ nguồn gốc.'
    : 'Cần HTTPS hoặc localhost để kiểm tra bản mới. Hãy dùng bản phát hành từ chủ game.';
  const api = window.updater = {
    ...build, available: null, supported: !!nativeManual || supported, busy: false,
    status: native && !nativeManual ? 'Cần cài đè APK hỗ trợ cập nhật theo nút. Bản cũ không được dùng để tải tự động.' : nativeManual || supported ? 'Sẵn sàng kiểm tra.' : manual,
    check: () => refresh(false), apply: () => refresh(true),
    canApply: () => false, lobby: () => {}
  };
  let checked = 0;
  function report(values) {
    Object.assign(api, values);
    window.dispatchEvent(new Event('updatechange'));
  }
  const valid = v => typeof v === 'string' && /^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(v);
  function compare(a, b) {
    const x = a.split('.'), y = b.split('.');
    return x[0]-y[0] || x[1]-y[1] || x[2]-y[2];
  }
  function validate(m) {
    if (!valid(m?.version) || !Array.isArray(m.notes) || !m.notes.length ||
        !m.notes.every(n => typeof n === 'string' && n.length <= 300) ||
        !m.files?.['index.html'] || !m.files['update.js']) throw Error('manifest');
    for (const [name, sum] of Object.entries(m.files)) {
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name) || name === 'sw.js' || name === 'release.json' ||
          typeof sum !== 'string' || !/^[0-9a-f]{64}$/.test(sum)) throw Error('manifest');
    }
    return m;
  }
  async function read(name, json = false) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(scope + name, {
        signal: controller.signal, mode: 'same-origin', cache:'no-store', redirect:'error',
        headers: {'X-Muop-Release':'1','X-Muop-Update-Mode':'manual-v1',...(json?{}:{'X-Muop-Update-Phase':'assets'})}
      });
      if (res.status !== 200) throw Error('network');
      if (json) return await res.json();
      return {res, bytes:await res.clone().arrayBuffer()};
    } finally { clearTimeout(timer); }
  }
  async function active() {
    const r = await caches.match(current, {cacheName:key});
    return r && await r.json();
  }
  async function install(m) {
    const old = await active();
    if (old && compare(old.version, m.version) >= 0) return;
    const draft = key + ':' + m.version + ':' + Date.now() + ':' + Math.random();
    const cache = await caches.open(draft);
    try {
      const all = Object.entries(m.files);
      for (const [i, [name, expected]] of all.entries()) {
        report({status:'Đang kiểm tra tệp ' + (i+1) + '/' + all.length + '…'});
        const {res, bytes} = await read(name);
        const hash = await crypto.subtle.digest('SHA-256', bytes);
        const hex = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2,'0')).join('');
        if (hex !== expected) throw Error('hash');
        if (name === 'update.js') {
          const marker = new TextDecoder().decode(bytes).match(/const build = (\{[^\n]+\});/);
          if (!marker || JSON.parse(marker[1]).version !== m.version) throw Error('hash');
        }
        await cache.put(scope + name, res);
      }
      // Bước chuyển bản duy nhất. Không ghi đè bộ nhớ đệm đang sử dụng.
      const meta = await caches.open(key);
      if (compare(m.version, build.version) > 0 && (document.hidden || !api.canApply())) throw Error('defer');
      await meta.put(current, new Response(JSON.stringify({version:m.version, cache:draft})));
    } catch (err) {
      await caches.delete(draft).catch(() => {});
      throw err;
    }
    if (old) await caches.delete(old.cache).catch(() => {});
  }
  async function ensureWorker() {
    if (navigator.serviceWorker.controller?.scriptURL === scope+'sw.js') return;
    await navigator.serviceWorker.register(scope+'sw.js', {scope, updateViaCache:'none'});
    for (let n=0;n<100;n++) {
      if (navigator.serviceWorker.controller?.scriptURL === scope+'sw.js') return;
      await new Promise(next => setTimeout(next, 80));
    }
    throw Error('worker');
  }
  async function refresh(apply) {
    if (!supported || api.busy || (apply && (!api.available || document.hidden || !api.canApply()))) return false;
    checked = Date.now();
    report({busy:true, status:'Đang kiểm tra phiên bản…'});
    try {
      await ensureWorker();
      const m = validate(await read('release.json', true));
      const localCopy = await active();
      if (compare(m.version, localCopy?.version || build.version) < 0 || compare(m.version, build.version) < 0) {
        report({available:null, notes:build.notes, status:'Máy chủ đang giữ phiên bản cũ hơn. Đã giữ nguyên game.'});
        return false;
      }
      const newer = compare(m.version, build.version) > 0;
      if (newer && (!apply || m.version !== api.available)) {
        report({available:m.version, notes:m.notes, status:'Đã có bản '+m.version+'. Chỉ tải và cài khi bạn bấm Cập nhật ngay.'});
        return true;
      }
      if (newer || !localCopy) {
        if (navigator.locks) await navigator.locks.request(key, () => install(m));
        else await install(m);
      }
      if (newer) {
        if (document.hidden || !api.canApply()) {
          report({status:'Bản mới đã tải. Để mở bản mới, về sảnh rồi bấm Cập nhật ngay.'});
          return true;
        }
        report({status:'Đã cập nhật. Đang mở lại game…'});
        location.reload();
        return true;
      }
      report({available:null, notes:build.notes, status:'Đây là bản mới nhất. Có thể chơi ngoại tuyến.'});
      return true;
    } catch (err) {
      if (err.message === 'defer') {
        report({status:'Đã dừng cập nhật để không gián đoạn trận. Hãy bấm lại ở sảnh.'});
        return false;
      }
      const reason = err.message === 'hash' || err.message === 'manifest' || err instanceof SyntaxError
        ? 'Bản phát hành không hợp lệ.'
        : err.name === 'QuotaExceededError' ? 'Không đủ chỗ lưu game.'
        : !navigator.onLine ? 'Đang ngoại tuyến.' : 'Không thể kết nối hoặc lưu bản phát hành.';
      report({status:reason + ' Giữ nguyên phiên bản hiện tại. Hãy thử lại.'});
      return false;
    } finally {
      report({busy:false});

    }
  }
  if (native && !nativeManual) return;
  if (nativeManual) {
    let previous = '', approved = null, ready = false;
    function applyReady() {
      if (document.hidden || !api.canApply()) { approved = null; return false; }
      if (!approved || api.available !== approved || api.busy || !ready) return false;
      approved = null;
      if (native.apply()) { location.reload(); return true; }
      return false;
    }
    const sync = () => {
      // Only the page that received the tap may finish a download in progress.
      if (document.hidden || !api.canApply()) approved = null;
      const state = native.state();
      if (state === previous) return;
      previous = state;
      try {
        const {busy,status,available,notes,ready:staged} = JSON.parse(state);
        ready = !!staged;
        if (approved && (approved !== available || (!busy && !ready))) approved = null;
        report({busy:!!busy,status:status || api.status,available:available || null,notes:notes || build.notes});
        applyReady();
      } catch (e) { console.error('Android update status unavailable',e); }
    };
    api.lobby = () => { approved = null; sync(); };
    api.check = (force = true) => { native.check(force === true); sync(); };
    api.apply = () => {
      if (api.busy || !api.available || document.hidden || !api.canApply()) return false;
      approved = api.available;
      if (ready) return applyReady();
      if (native.download() !== true) { approved = null; sync(); return false; }
      sync();
      return true;
    };
    function bindPanel() {
      const panel = document.getElementById('modal'), status = document.getElementById('upState');
      if (!panel || !status || document.getElementById('androidFeed')) return;
      const button = document.createElement('button');
      button.id = 'androidFeed';
      button.textContent = 'Kênh cập nhật Android';
      button.addEventListener('click',event => { event.stopPropagation(); native.configure(); });
      status.after(button);
    }
    document.addEventListener('DOMContentLoaded', () => {
      const panel = document.getElementById('modal');
      if (panel) new MutationObserver(bindPanel).observe(panel,{childList:true});
      bindPanel(); api.check(false);
      setInterval(() => { if (!document.hidden) sync(); }, 650);
    }, {once:true});
    window.addEventListener('online', () => api.check(false));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) approved = null;
      else { sync(); api.check(false); }
    });
    setInterval(() => { if (!document.hidden) api.check(false); }, 300000);
    return;
  }
  if (supported) {
    window.addEventListener('online',api.check);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && Date.now() - checked > 60000) api.check();

    });
    setInterval(() => { if (!document.hidden) api.check(); }, 300000);
    api.check();
  }
})();
