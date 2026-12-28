(function () {
  const { h, start, stepper, who, compare, fmt, mean, chev } = window.Cham;
  const view = document.getElementById('view'); let at = 0;
  const numClass = m => m.score == null ? 'p.num.none' : fmt(m.score).length > 4 ? 'p.num.long' : 'p.num';
  const tile = m => h('article.tile', { css: { '--c': m.color }, 'aria-label': m.name },
    h('header', {}, h('h2', {}, m.name), m.letter && h('span.grade', { role: 'img', 'aria-label': 'Xếp loại ' + m.letter }, m.letter)),
    h(numClass(m), {}, m.score == null ? 'Chưa có điểm' : fmt(m.score)),
    h('div', {}, h('p.cmp', {}, m.score == null ? 'Lớp đã có điểm môn này' : compare(m.diff)),
      h('div.rng', { 'aria-hidden': 'true' }, [m.st.min, m.st.avg, m.st.max].map(v => h('i', { css: { '--x': v + '%' } })), m.score != null && h('i.me', { css: { '--x': m.score + '%' } })),
      h('div.ends', {}, h('span', {}, 'Thấp nhất ' + fmt(m.st.min)), h('span', {}, 'Trung bình ' + fmt(m.st.avg)), h('span', {}, 'Cao nhất ' + fmt(m.st.max)))));
  start((S, model) => {
    const last = model.length - 1; at = Math.min(at, last); let goal = at;
    const a = mean(S.cur), tiles = model.map(tile), rail = h('section.rail', { 'aria-label': 'Điểm từng môn', tabindex: 0 }, tiles);
    const leftOf = i => tiles[i].offsetLeft - (rail.clientWidth - tiles[i].clientWidth) / 2;
    const go = i => { goal = Math.max(0, Math.min(last, i)); rail.scrollTo({ left: leftOf(goal) }); };
    const pips = model.map((m, i) => h('button', { type: 'button', 'aria-label': m.name, onclick: () => go(i) }));
    const prev = h('button', { type: 'button', 'aria-label': 'Môn trước', onclick: () => go(goal - 1) }, chev(-1)), next = h('button', { type: 'button', 'aria-label': 'Môn sau', onclick: () => go(goal + 1) }, chev(1));
    const paint = () => { pips.forEach((p, i) => p.setAttribute('aria-current', i === at)); prev.disabled = at === 0; next.disabled = at === last; };
    view.replaceChildren(
      h('section.who', {}, h('h1', {}, S.cur.name), h('p.sub', {}, [who(S.cur), a != null && 'Trung bình các môn ' + fmt(a)].filter(Boolean).join('. ') + '.'), stepper()),
      rail, h('div.pager', {}, h('div.step', {}, prev), h('div.pips', {}, pips), h('div.step', {}, next)),
      h('section.all', {}, h('h2', {}, 'Tất cả các môn'), h('div.scroll', {}, window.ChamTable(model))));
    rail.style.scrollBehavior = 'auto'; go(at); rail.style.scrollBehavior = ''; paint();
    rail.addEventListener('scroll', () => { let b = 0; tiles.forEach((t, i) => { if (Math.abs(leftOf(i) - rail.scrollLeft) < Math.abs(leftOf(b) - rail.scrollLeft)) b = i; }); if (b !== at) { at = b; paint(); } }, { passive: true });
    rail.addEventListener('scrollend', () => { goal = at; });
  });
})();
