/* Khung chung: thanh tìm kiếm, nạp điểm, chọn học sinh. Mỗi bản giao diện gọi Cham.start(render). */
(function () {
  'use strict';
  const D = window.ChamData, KEY = 'cham.data', CKEY = 'cham.cuts';
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch {} } };
  const S = { data: null, demo: true, kept: false, cls: '', cur: null, cuts: { ...D.CUTS, ...(store.get(CKEY) || {}) } };
  let render = () => {};

  /* h('div.a.b', {attr, on..., css:{}}, ...con) — chữ luôn vào bằng textNode nên tên học sinh không thể chèn mã */
  function h(sel, props, ...kids) {
    const [tag, ...cl] = sel.split('.'); const svg = ['svg', 'path', 'circle', 'line', 'g', 'text', 'rect', 'polygon'].includes(tag);
    const el = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    if (cl.length) el.setAttribute('class', cl.join(' '));
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'css') for (const [a, b] of Object.entries(v)) el.style.setProperty(a, b);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(k => { if (k != null && k !== false) el.append(k); });
    return el;
  }
  const chev = d => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7' }));

  const classes = () => [...new Set(S.data.students.map(s => s.cls).filter(Boolean))].sort();
  const roster = () => S.cls ? S.data.students.filter(s => s.cls === S.cls) : S.data.students;

  function model(st) {
    const all = roster();
    return S.data.subjects.map((name, i) => {
      const pts = all.filter(s => s.scores[name] != null).map(s => ({ s, x: s.scores[name] }));
      const score = st.scores[name] ?? null, stt = D.stats(pts.map(p => p.x));
      return { name, color: D.COLORS[i] || D.NEUTRAL, score, letter: D.letter(score, S.cuts), st: stt, pts, diff: score == null || !stt ? null : score - stt.avg };
    }).filter(m => m.st);
  }
  const compare = d => d == null ? 'Chưa có điểm' : Math.abs(d) < 0.005 ? 'Bằng trung bình lớp' : (d > 0 ? '+' : '\u2212') + D.fmt(Math.abs(d)) + ' so với trung bình lớp';

  function draw() {
    const r = roster(); if (!r.includes(S.cur)) S.cur = r[0];
    paintBanner(); document.title = 'Chấm, tra điểm lớp'; render(S, model(S.cur));
  }
  function select(st) { S.cur = st; if (S.cls && st.cls !== S.cls) S.cls = st.cls; draw(); live.textContent = 'Đang xem ' + st.name; }
  function move(d) { const r = roster(); select(r[(r.indexOf(S.cur) + d + r.length) % r.length]); }
  function use(data, demo, kept) { S.data = data; S.demo = demo; S.kept = kept; const c = classes(); S.cls = c.length > 1 ? c[0] : ''; S.cur = null; draw(); }

  /* ---- thanh trên ---- */
  const live = h('p.sr', { 'aria-live': 'polite' });
  const input = h('input', { type: 'search', placeholder: 'Tìm tên học sinh hoặc Student ID', 'aria-label': 'Tìm học sinh', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'hits', 'aria-autocomplete': 'list', autocomplete: 'off', spellcheck: 'false' });
  const list = h('ul.hits', { id: 'hits', role: 'listbox', 'aria-label': 'Kết quả', hidden: true });
  let hits = [], at = 0;
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  function mark() { [...list.children].forEach((li, i) => { li.setAttribute('aria-selected', i === at); if (i === at) { input.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } }); }
  function find() {
    if (!input.value.trim()) return close();
    hits = D.search(S.data.students, input.value).slice(0, 8); at = 0;
    list.replaceChildren(...(hits.length ? hits.map((s, i) => h('li', { role: 'option', id: 'hit' + i, onpointerdown: e => { e.preventDefault(); go(i); } }, s.name, h('span', {}, [s.id, s.cls && 'Lớp ' + s.cls].filter(Boolean).join(', '))))
      : [h('li.none', { role: 'option', 'aria-disabled': 'true' }, 'Không có học sinh nào khớp. Thử gõ riêng tên hoặc Student ID.')]));
    list.hidden = false; input.setAttribute('aria-expanded', 'true'); if (hits.length) mark();
  }
  function go(i) { if (!hits[i]) return; const s = hits[i]; input.value = ''; close(); input.blur(); select(s); scrollTo({ top: 0 }); }
  input.addEventListener('input', find); input.addEventListener('focus', find); input.addEventListener('blur', close);
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') { input.value = ''; close(); return; }
    if (list.hidden || !hits.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; mark(); }
    if (e.key === 'Enter') { e.preventDefault(); go(at); }
  });
  addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !dlg.open) { e.preventDefault(); input.focus(); } });

  const banner = h('div.demo');
  function paintBanner() {
    banner.className = S.demo ? 'demo' : 'demo mine';
    banner.replaceChildren(...(S.demo ? ['Dữ liệu minh họa, không có học sinh thật. ', h('button', { type: 'button', onclick: openLoad }, 'Nạp điểm lớp')]
      : [S.kept ? 'Điểm đang được nhớ trên trình duyệt này. ' : 'Điểm chỉ mở trong tab này, đóng tab là mất. ', h('button', { type: 'button', onclick: wipe }, 'Xóa điểm khỏi máy')]));
  }
  function wipe() { store.del(KEY); keep.checked = false; use(window.ChamDemo, true, false); say(); live.textContent = 'Đã xóa điểm khỏi máy'; }

  /* ---- hộp nạp điểm ---- */
  const file = h('input', { type: 'file', accept: '.csv,.tsv,.txt', multiple: true, hidden: true, onchange: () => { takeFiles(file.files); file.value = ''; } });
  const paste = h('textarea', { placeholder: 'Chép cả bảng trong Google Sheet rồi dán vào đây', oninput: () => { if (paste.value.includes('\n')) take([{ text: paste.value, name: '' }]); } });
  const keep = h('input', { type: 'checkbox' });
  const msg = h('div', { role: 'status' });
  const drop = h('div.drop', {}, h('button.pill', { type: 'button', onclick: () => file.click() }, 'Chọn file CSV'), h('p', {}, 'Hoặc kéo file vào đây. Mỗi môn một file cũng được, chọn cùng lúc nhiều file.'), file);
  const cuts = ['A', 'B', 'C', 'D'].map(k => h('input', { type: 'number', min: 0, max: 100, step: 0.5, value: S.cuts[k], 'aria-label': 'Điểm thấp nhất của loại ' + k, onchange: e => setCut(k, e.target) }));
  function setCut(k, el) {
    const next = { ...S.cuts, [k]: parseFloat(el.value) };
    if (!(next[k] >= 0 && next[k] <= 100 && next.A > next.B && next.B > next.C && next.C > next.D)) { el.value = S.cuts[k]; return say('Ngưỡng phải giảm dần từ A xuống D. Đã giữ số cũ.', [], true); }
    S.cuts = next; store.set(CKEY, next); say('Đã đổi ngưỡng xếp loại.'); draw();
  }
  const dlg = h('dialog.load', { 'aria-labelledby': 'loadh', onclick: e => { if (e.target === dlg) dlg.close(); } },
    h('form', { method: 'dialog' },
      h('div.top', {}, h('h2', { id: 'loadh' }, 'Nạp điểm lớp'), h('button.pill.quiet', { type: 'submit' }, 'Đóng')),
      h('p.safe', {}, 'Điểm được đọc ngay trong trình duyệt của bạn. Trang này không gửi điểm đi đâu.'),
      drop, h('label.f', {}, 'Dán từ Google Sheet', paste),
      h('label.keep', {}, keep, h('span', {}, 'Nhớ điểm trên trình duyệt này. Chỉ bật trên máy của riêng bạn.')),
      msg,
      h('fieldset.cuts', {}, h('legend', {}, 'Điểm thấp nhất của mỗi loại'), ['A', 'B', 'C', 'D'].map((k, i) => h('label', {}, k, cuts[i]))),
      h('div.row', {}, h('a.pill.quiet', { href: 'mau-nhap-diem.csv', download: 'mau-nhap-diem.csv' }, 'Tải file mẫu'))));
  function say(text, notes, bad) {
    msg.className = text ? (bad ? 'msg bad' : 'msg') : '';
    msg.replaceChildren(...(text ? [h('b', {}, text), notes && notes.length ? h('ul', {}, notes.map(n => h('li', {}, n))) : ''] : []));
  }
  function openLoad() { say(); paste.value = ''; dlg.showModal(); }
  async function takeFiles(files) {
    const fs = [...files]; if (!fs.length) return;
    if (!dlg.open) openLoad();
    const odd = fs.find(f => !/\.(csv|tsv|txt)$/i.test(f.name));
    if (odd) return say('"' + odd.name + '" không phải file CSV. Trong Google Sheet hoặc Excel, chọn Tải xuống hoặc Lưu thành .csv rồi nạp lại.', [], true);
    take(await Promise.all(fs.map(async f => ({ text: await f.text(), name: f.name }))));
  }
  function take(items) {
    let data;
    try { data = D.merge(items.map(i => D.readTable(i.text, i.name))); } catch (e) { return say(e.message, [], true); }
    let kept = false; if (keep.checked) kept = store.set(KEY, data); else store.del(KEY);
    use(data, false, kept); paste.value = '';
    say('Đã nạp ' + data.students.length + ' học sinh, ' + data.subjects.length + ' môn.' + (keep.checked && !kept ? ' Trình duyệt không cho lưu nên điểm sẽ mất khi đóng tab.' : ''), data.notes);
    if (!data.notes.length) { dlg.close(); live.textContent = msg.textContent; }
  }
  ['dragenter', 'dragover'].forEach(t => addEventListener(t, e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); drop.classList.add('over'); if (!dlg.open) openLoad(); } }));
  addEventListener('dragleave', e => { if (!e.relatedTarget) drop.classList.remove('over'); });
  addEventListener('drop', e => { if (e.dataTransfer?.files.length) { e.preventDefault(); drop.classList.remove('over'); takeFiles(e.dataTransfer.files); } });

  function start(fn) {
    render = fn;
    const bar = h('header.bar', {}, h('a.logo', { href: './', 'aria-label': 'Chấm, về trang chính' }, h('img', { src: 'brand/cham-wordmark.svg', alt: 'Chấm' })),
      h('div.find', { role: 'search' }, h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('circle', { cx: 10.5, cy: 10.5, r: 6.5 }), h('path', { d: 'M15.5 15.5L21 21' })), input, list),
      h('button.pill', { type: 'button', onclick: openLoad }, 'Nạp điểm'));
    document.body.prepend(bar, banner); document.body.append(live, dlg);
    const saved = store.get(KEY);
    if (saved && saved.students && saved.students.length) { keep.checked = true; use(saved, false, true); } else use(window.ChamDemo, true, false);
  }
  const stepper = () => h('div.step', {}, classes().length > 1 && h('select.classpick', { 'aria-label': 'Lớp', onchange: e => { S.cls = e.target.value; draw(); } }, classes().map(c => h('option', { value: c, selected: c === S.cls }, 'Lớp ' + c))),
    h('button', { type: 'button', 'aria-label': 'Học sinh trước', onclick: () => { move(-1); refocus(0); } }, chev(-1)), h('button', { type: 'button', 'aria-label': 'Học sinh sau', onclick: () => { move(1); refocus(1); } }, chev(1)));
  const refocus = i => document.querySelectorAll('.step button')[i]?.focus();
  const who = st => [st.cls && 'Lớp ' + st.cls, st.id && 'Student ID ' + st.id].filter(Boolean).join(', ');
  window.Cham = { start, select, h, compare, stepper, who, chev, roster, fmt: D.fmt, mean: D.mean, letter: x => D.letter(x, S.cuts), state: S };
})();
