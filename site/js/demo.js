/* Học sinh giả, tên theo trái cây. Không có người thật trong file này. */
(function (root) {
  const names = ['Nguyễn Thanh Mận','Trần Bảo Mít','Lê Ngọc Ổi','Phạm Gia Bưởi','Hoàng Minh Dừa','Vũ Khánh Xoài','Đặng Hồng Đào','Bùi Tuấn Khế','Đỗ An Nho','Hồ Kim Quýt','Ngô Hải Sầu Riêng','Dương Thảo Mơ','Lý Quốc Cam','Nguyễn Hạ Vải','Trần Phúc Nhãn','Lê Diệu Chanh','Phạm Đức Cóc','Hoàng Yến Lê','Vũ Nhật Me','Đặng Trúc Na','Bùi Song Táo','Đỗ Mỹ Lựu','Hồ Thiên Bơ','Ngô Lan Chuối'];
  const subs = [['Mathematics',72,13],['Visual Art',78,10],['Research Practices',72,14],['Science',80,10],['English',76,9],['Vietnamese History',88,7],['Vietnamese Literature',84,6],['Health',82,8]];
  let seed = 149; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const norm = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
  const students = names.map((name, i) => {
    const base = norm() * 0.75, scores = {};
    subs.forEach(([s, m, d]) => { scores[s] = Math.round(Math.max(22, Math.min(99, m + d * (base + norm() * 0.65))) * 100) / 100; });
    return { id: 'DEMO-' + String(i + 1).padStart(2, '0'), name, cls: '10.2', scores };
  });
  delete students.find(s => s.name === 'Đỗ An Nho').scores['Health'];
  root.ChamDemo = root.ChamData.merge([{ students, subjects: subs.map(s => s[0]), notes: [] }]);
})(typeof window !== 'undefined' ? window : globalThis);
