(function () {
  const { h, start, stepper, who, compare, fmt, mean } = window.Cham;
  const view = document.getElementById('view');
  const glyph = () => h('svg', { viewBox: '0 0 12 10', 'aria-hidden': 'true' }, h('polygon', { points: '6,0 12,10 0,10' }));
  const LAB = [['Thấp nhất', 'min'], ['Trung bình', 'avg'], ['Cao nhất', 'max']];
  const card = m => h('article.card', { css: { '--c': m.color } },
    h('header', {}, h('h2', {}, m.name), m.letter && h('span.grade', { role: 'img', 'aria-label': 'Xếp loại ' + m.letter }, m.letter)),
    h('div', {}, h(m.score == null ? 'p.num.none' : 'p.num', {}, m.score == null ? 'Chưa có điểm' : fmt(m.score)), h('p.cmp', {}, m.score == null ? 'Lớp đã có điểm môn này' : compare(m.diff))),
    h('div.scale', { 'aria-hidden': 'true' }, h('div.track', {}, h('div.fill', { css: { '--w': (m.score || 0) + '%' } })), LAB.map(([, k]) => h('span.tick.g-' + k, { css: { '--x': m.st[k] + '%' } }, glyph()))),
    h('dl', {}, LAB.map(([t, k]) => h('div', {}, h('dt.g-' + k, {}, glyph(), h('span', {}, t)), h('dd', {}, fmt(m.st[k])))),
      h('div', {}, h('dt', {}, h('span', {}, 'Độ lệch chuẩn')), h('dd', {}, m.st.sd == null ? 'Cần 2 điểm' : fmt(m.st.sd)))));
  start((S, model) => {
    const a = mean(S.cur);
    view.replaceChildren(
      h('section.who', {}, h('div', {}, h('h1', {}, S.cur.name), h('p.sub', {}, who(S.cur))),
        h('div.sum', {}, a != null && h('div.avg', {}, h('b', {}, fmt(a)), h('span', {}, 'Trung bình các môn')), stepper())),
      h('section.cards', { 'aria-label': 'Điểm từng môn' }, model.map(card)));
  });
})();
