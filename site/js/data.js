/* Đọc và tính điểm. Không có lệnh mạng nào trong file này. */
(function (root) {
  'use strict';
  const COLORS = ['#4F7A00', '#7A2FA8', '#A85F00', '#1F6FE0', '#C4254F', '#008370', '#4A3FBF', '#C2318D'];
  const NEUTRAL = '#5B5470';
  const CUTS = { A: 85, B: 70, C: 50, D: 35 };

  const fold = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();

  function parseTable(text) {
    text = String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const first = text.split('\n').find(l => l.trim()) || '';
    const count = d => first.split(d).length - 1;
    const sep = count('\t') ? '\t' : (count(';') > count(',') ? ';' : ',');
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"' && cell === '') q = true;
      else if (c === sep) { row.push(cell.trim()); cell = ''; }
      else if (c === '\n') { row.push(cell.trim()); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell.trim()); rows.push(row); }
    return rows.filter(r => r.some(x => x !== ''));
  }

  const toNum = s => {
    const t = String(s).replace(/\s|%/g, '').replace(',', '.');
    return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : NaN;
  };

  const ID = ['student id', 'studentid', 'ma hoc sinh', 'ma hs', 'mshs', 'sis user id', 'id'];
  const NAME = ['ho va ten', 'ho ten', 'ten hoc sinh', 'hoc sinh', 'student name', 'student', 'full name', 'name', 'ten'];
  const CLS = ['lop', 'class', 'section'];
  const SKIP = ['stt', 'no', 'no.', '#', 'id', 'sis login id', 'sis user id', 'integration id', 'root account', 'email', 'ngay sinh', 'ghi chu', 'dob'];
  const AVERAGE = /(^|[^a-z])(avg|average|gpa|trung binh|diem tb)([^a-z]|$)/;  // cột trung bình có sẵn, không phải một môn
  const label = s => s.replace(/\s*\(%\)\s*$/, '');
  const pick = (head, names) => { for (const n of names) { const i = head.indexOf(n); if (i >= 0) return i; } return -1; };

  const courseFromFile = f => String(f || '').replace(/\.[a-z]+$/i, '')
    .replace(/^\d{4}-\d{2}-\d{2}T\d+_Grades-/i, '').replace(/[_-]+/g, ' ').trim() || 'Môn chưa đặt tên';

  /* Một bảng -> {students:[{id,name,cls,scores:{môn:điểm}}], subjects:[], notes:[]} */
  function readTable(text, filename) {
    const rows = parseTable(text), notes = [];
    if (rows.length < 2) throw new Error('Bảng này chưa có dòng học sinh nào. Cần một dòng tiêu đề và ít nhất một học sinh.');
    const raw = rows[0], head = raw.map(fold);
    const iName = pick(head, NAME), iId = pick(head, ID), iCls = pick(head, CLS);
    if (iName < 0) throw new Error('Không thấy cột tên học sinh. Đặt tiêu đề cột là "Họ và tên" rồi nạp lại.');
    const canvas = head.indexOf('current score');
    const isCanvas = canvas >= 0;
    let cols = [];
    if (isCanvas) cols = [{ i: canvas, name: courseFromFile(filename) }];
    else head.forEach((h, i) => { if (h && ![iName, iId, iCls].includes(i) && !SKIP.includes(h) && !AVERAGE.test(h)) cols.push({ i, name: label(raw[i]) }); });
    const seenName = new Set();
    cols = cols.filter(c => {
      if (!rows.slice(1).some(r => !isNaN(toNum(r[c.i] || '')))) return false;
      if (seenName.has(c.name)) { notes.push('Cột "' + c.name + '" bị trùng tên, chỉ dùng cột đầu tiên.'); return false; }
      seenName.add(c.name); return true;
    });
    if (!cols.length) throw new Error('Không thấy cột điểm nào. Mỗi môn cần một cột, tiêu đề là tên môn, ô bên dưới là số.');
    const students = [];
    rows.slice(1).forEach((r, k) => {
      const name = r[iName] || '';
      if (isCanvas && /^(points possible|student, test|test student)$/.test(fold(name))) return;
      if (!name) { notes.push('Dòng ' + (k + 2) + ' không có tên nên bị bỏ qua.'); return; }
      const scores = {};
      cols.forEach(c => {
        const v = (r[c.i] || '').trim(); if (v === '') return;
        const n = toNum(v);
        if (isNaN(n) || n < 0 || n > 100) notes.push(name + ', ' + c.name + ': "' + v + '" không phải điểm từ 0 đến 100 nên để trống.');
        else scores[c.name] = n;
      });
      students.push({ id: iId >= 0 ? (r[iId] || '') : '', name, cls: iCls >= 0 ? (r[iCls] || '') : '', scores });
    });
    cols.forEach(c => {
      const v = students.map(s => s.scores[c.name]).filter(x => x != null);
      if (v.length > 2 && Math.max(...v) <= 10) notes.push('Môn ' + c.name + ' có toàn điểm từ 10 trở xuống. Kiểm tra lại, trang này dùng thang 100.');
    });
    if (!students.length) throw new Error('Không đọc được học sinh nào trong bảng này.');
    return { students, subjects: cols.map(c => c.name), notes };
  }

  function merge(tables) {
    const map = new Map(), subjects = [], notes = [];
    tables.forEach(t => {
      notes.push(...t.notes);
      t.subjects.forEach(s => { if (!subjects.includes(s)) subjects.push(s); });
      const inThis = new Set();
      t.students.forEach(s => {
        const key = s.id ? 'i' + s.id : 'n' + fold(s.name);
        if (inThis.has(key)) notes.push((s.id || s.name) + ' xuất hiện nhiều lần, dùng dòng cuối cùng.');
        inThis.add(key);
        const old = map.get(key);
        if (old) { Object.assign(old.scores, s.scores); if (!old.cls) old.cls = s.cls; }
        else map.set(key, { ...s, scores: { ...s.scores } });
      });
    });
    const students = [...map.values()];
    const last = s => fold(s.name.includes(',') ? s.name : s.name.split(/\s+/).slice(-1)[0] + ' ' + s.name);
    students.sort((a, b) => last(a).localeCompare(last(b)));
    return { students, subjects, notes };
  }

  function stats(values) {
    const v = values.filter(x => x != null), n = v.length;
    if (!n) return null;
    const avg = v.reduce((a, b) => a + b, 0) / n;
    const sd = n > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - avg) ** 2, 0) / (n - 1)) : null;
    return { n, min: Math.min(...v), max: Math.max(...v), avg, sd };
  }

  const letter = (x, cuts) => x == null ? null : x >= cuts.A ? 'A' : x >= cuts.B ? 'B' : x >= cuts.C ? 'C' : x >= cuts.D ? 'D' : 'E';
  const fmt = x => x == null ? 'Chưa có' : String(Math.round(x * 100) / 100);
  const mean = s => { const v = Object.values(s.scores); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

  function search(students, q) {
    const words = fold(q).split(' ').filter(Boolean);
    if (!words.length) return [];
    const hit = students.filter(s => { const t = fold(s.name) + ' ' + fold(s.id); return words.every(w => t.includes(w)); });
    const rank = s => { const parts = fold(s.name).split(/[\s,]+/); return parts[parts.length - 1].startsWith(words[words.length - 1]) ? 0 : parts.some(p => p.startsWith(words[0])) ? 1 : 2; };
    return hit.sort((a, b) => rank(a) - rank(b));
  }

  root.ChamData = { COLORS, NEUTRAL, CUTS, fold, parseTable, readTable, merge, stats, letter, fmt, mean, search };
})(typeof window !== 'undefined' ? window : globalThis);
