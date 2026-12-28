import test from 'node:test'; import assert from 'node:assert/strict';
await import('../site/js/data.js'); await import('../site/js/demo.js');
const D = globalThis.ChamData;
test('dán từ Google Sheet (tab), dấu phẩy thập phân', () => {
  const t = D.readTable('Student ID\tHọ và tên\tLớp\tToán\tVăn\nA1\tĐỗ Ổi\t10.2\t83,41\t\nA2\tLê Na\t10.2\t70\t90\n');
  assert.deepEqual(t.subjects, ['Toán', 'Văn']); assert.deepEqual(t.students[0].scores, { 'Toán': 83.41 }); assert.equal(t.students[0].cls, '10.2');
});
test('CSV có ngoặc kép, chấm phẩy, BOM', () => {
  assert.equal(D.readTable('\uFEFFHọ và tên,Toán\n"Na, Lê ""Bé""",70').students[0].name, 'Na, Lê "Bé"');
  assert.equal(D.readTable('Họ tên;Toán\nLê Na;70,5').students[0].scores['Toán'], 70.5);
});
test('ô sai được báo, không âm thầm bỏ', () => {
  const t = D.readTable('Họ tên,Toán\nLê Na,abc\nLê Ổi,105\nLê Mơ,60');
  assert.equal(t.notes.length, 2); assert.deepEqual(t.students[0].scores, {});
});
test('bảng Summary của lớp: bỏ Email và cột trung bình, giữ đủ 16 môn', () => {
  const head = 'Student ID\tStudent Name\tClass\tEmail\tBIO (%)\tCHE (%)\tDGT (%)\tENG (%)\tMAT (%)\tMAP (%)\tPE (%)\tPHY (%)\tPM (%)\tRP (%)\tUP (%)\tVNGEO (%)\tVNHIS (%)\tVNLIT (%)\tVNPDT (%)\tSEM1 Avg (%)\tIL SEM2 (%)';
  const t = D.readTable(head + '\nMAU-01\tNguyễn Thanh Mận\t10.2\tmau@example.com\t' + Array(15).fill('80.5').join('\t') + '\t99\t70%');
  assert.equal(t.subjects.length, 16); assert.equal(t.subjects[0], 'BIO'); assert.ok(!t.subjects.some(s => /avg|email/i.test(s)));
  assert.equal(t.students[0].scores['IL SEM2'], 70); assert.equal(t.students[0].cls, '10.2'); assert.deepEqual(t.notes, []);
});
test('thang 10 được cảnh báo', () => assert.match(D.readTable('Họ tên,Toán\na,8\nb,9\nc,7').notes[0], /thang 100/));
test('thiếu cột tên hoặc cột điểm thì báo lỗi rõ', () => {
  assert.throws(() => D.readTable('x,Toán\na,8'), /Họ và tên/); assert.throws(() => D.readTable('Họ tên,Toán\na,'), /cột điểm/);
});
test('gradebook Canvas nhiều môn gộp theo ID', () => {
  const h = 'Student,ID,SIS User ID,SIS Login ID,Section,Quiz (1),Current Score,Final Score\n    Points Possible,,,,,10,(read only),(read only)\n';
  const a = D.readTable(h + '"Na, Lê",1,S1,x,10.2,9,88.5,80\n"Student, Test",9,,x,10.2,,,', '2026-12-01T0900_Grades-10_MATH.csv');
  const b = D.readTable(h + '"Na, Lê",1,S1,x,10.2,9,77,70', '2026-12-01T0900_Grades-10_SCI.csv');
  const m = D.merge([a, b]); assert.equal(m.students.length, 1); assert.deepEqual(m.students[0].scores, { '10 MATH': 88.5, '10 SCI': 77 }); assert.equal(m.students[0].id, 'S1');
});
test('thống kê khớp STDEV của Sheet', () => { const s = D.stats([83.5, 71, null]); assert.equal(s.n, 2); assert.equal(s.avg, 77.25); assert.ok(Math.abs(s.sd - 8.838835) < 1e-5); assert.equal(D.stats([null]), null); });
test('xếp loại khớp hình mẫu', () => { for (const [x, l] of [[83.41,'B'],[86.5,'A'],[78.5,'B'],[89.46,'A'],[93.4,'A'],[78,'B']]) assert.equal(D.letter(x, D.CUTS), l); });
test('tìm không cần dấu, theo tên hoặc ID', () => {
  const s = globalThis.ChamDemo.students; assert.equal(D.search(s, 'sau rieng')[0].name, 'Ngô Hải Sầu Riêng');
  assert.equal(D.search(s, 'đào')[0].name, 'Đặng Hồng Đào'); assert.equal(D.search(s, 'demo-05')[0].id, 'DEMO-05'); assert.equal(D.search(s, 'zzz').length, 0);
});
