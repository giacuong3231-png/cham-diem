(function () {
  const { h, start, stepper, who, compare, fmt, select } = window.Cham;
  const view = document.getElementById('view'), R = 5.5, RM = 10;
  const tip = h('div.tip', { hidden: true, 'aria-hidden': 'true' }); document.body.append(tip);
  const show = (text, e) => { tip.textContent = text; tip.style.setProperty('--x', Math.max(90, Math.min(innerWidth - 90, e.clientX)) + 'px'); tip.style.setProperty('--y', e.clientY + 'px'); tip.hidden = false; };
  const hide = () => { tip.hidden = true; };
  let S, model, lo = 0, strips = new Map(), ro = null, built = '', builtData = null;

  /* Xếp chấm không đè nhau: học sinh đang xem nằm giữa dải, các bạn khác né lên xuống */
  function swarm(pts, me, X) {
    const placed = [], order = [...pts].sort((a, b) => (b.s === me) - (a.s === me) || a.x - b.x);
    for (const p of order) {
      const r = p.s === me ? RM : R, x = X(p.x); let y = 0;
      for (let k = 0; k < 60; k++) {
        y = Math.ceil(k / 2) * 3 * (k % 2 ? 1 : -1);
        if (!placed.some(q => Math.hypot(q.px - x, q.y - y) < q.r + r + 1)) break;
      }
      placed.push({ ...p, px: x, y: Math.max(-38, Math.min(38, y)), r });
    }
    return placed;
  }
  const scaleX = W => v => RM + (v - lo) / (100 - lo) * (W - 2 * RM);
  function layout() {
    model.forEach(m => {
      const st = strips.get(m.name), W = st.box.clientWidth, H = st.box.clientHeight, X = scaleX(W);
      const vline = (l, x, a, b) => { l.setAttribute('x1', x); l.setAttribute('x2', x); l.setAttribute('y1', a); l.setAttribute('y2', b); };
      st.cuts.forEach((l, i) => vline(l, X([S.cuts.C, S.cuts.B, S.cuts.A][i]), 0, H));
      [...st.avg.children].forEach(l => vline(l, X(m.st.avg), 2, H - 2));
      swarm(m.pts, S.cur, X).forEach(p => {
        const g = st.dots.get(p.s), me = p.s === S.cur;
        g.style.transform = `translate(${p.px}px,${H / 2 + p.y}px)`;
        g.setAttribute('class', me ? 'dot me' : 'dot'); g.lastChild.setAttribute('r', me ? RM : R);
      });
    });
    const marks = view.querySelector('.marks'), X = scaleX(marks.clientWidth);
    marks.replaceChildren(...['C', 'B', 'A'].map(k => h('span', { css: { '--x': X(S.cuts[k]) + 'px' } }, k + ' từ ' + S.cuts[k])));
  }
  function build() {
    strips = new Map(); lo = Math.min(90, Math.floor(Math.min(S.cuts.C, ...model.map(m => m.st.min)) / 10) * 10);
    const lines = model.map(m => {
      const dots = new Map(), layer = h('g', {});
      m.pts.forEach(p => {
        const g = h('g.dot', {
          onclick: () => { hide(); select(p.s); },
          onpointermove: e => { const near = Math.abs(e.clientX - avg.lastChild.getBoundingClientRect().x) <= 13; show(p.s.name + ', ' + fmt(p.x) + (near ? '. ' + avgText : ''), e); },
          onpointerleave: hide
        }, h('circle.hit', { r: 9 }), h('circle', { r: R }));
        dots.set(p.s, g); layer.append(g);
      });
      const cuts = [0, 1, 2].map(() => h('line.cut', {})), avgText = 'Trung bình lớp ' + fmt(m.st.avg);
      const avg = h('g.avg', { onpointermove: e => show(avgText, e), onpointerdown: e => show(avgText, e), onpointerleave: hide }, h('line.grab', {}), h('line.mark', {}));
      const box = h('div.strip', { role: 'img' }, h('svg', {}, cuts, avg, layer)), cmp = h('p.cmp', {}), res = h('div.res', {});
      strips.set(m.name, { box, dots, cuts, avg, cmp, res });
      return h('section.line', {}, h('div', {}, h('h2', {}, m.name), cmp), box, res);
    });
    view.replaceChildren(h('section.who', {}, h('div', {}, h('h1', {}), h('p.sub', {})), stepper()),
      h('div.axis', { 'aria-hidden': 'true' }, h('div.legends', {}, h('span.legend', {}, h('i', {}), 'Mỗi chấm là một bạn'), h('span.legend', {}, h('i.me', {}), 'Học sinh đang xem')), h('div.marks', {}), h('span', {}, 'Vạch đậm: trung bình lớp')),
      ...lines, h('section.all', {}, h('h2', {}, 'Số liệu từng môn'), h('div.scroll', { tabindex: 0, role: 'region', 'aria-label': 'Bảng số liệu từng môn' })));
    if (ro) ro.disconnect(); ro = new ResizeObserver(layout); ro.observe(view.querySelector('.marks'));
  }
  start((state, m) => {
    S = state; model = m;
    const sig = JSON.stringify([S.cls, S.cuts]);
    if (sig !== built || S.data !== builtData) { build(); built = sig; builtData = S.data; }
    const has = m.filter(x => x.score != null), up = has.filter(x => x.diff > 0).length;
    view.querySelector('h1').replaceChildren(S.cur.name, h('i', { 'aria-hidden': 'true' }));
    view.querySelector('.sub').textContent = (who(S.cur) ? who(S.cur) + '. ' : '') + (has.length ? 'Trên trung bình lớp ở ' + up + ' trong ' + has.length + ' môn.' : 'Chưa có điểm môn nào.');
    m.forEach(x => {
      const st = strips.get(x.name); st.cmp.textContent = compare(x.diff);
      st.box.setAttribute('aria-label', `${x.name}: ${S.cur.name} ${x.score == null ? 'chưa có điểm' : fmt(x.score)}. Lớp thấp nhất ${fmt(x.st.min)}, trung bình ${fmt(x.st.avg)}, cao nhất ${fmt(x.st.max)}.`);
      st.res.replaceChildren(...(x.score == null ? [h('b.none', {}, 'Chưa có')] : [h('b', {}, fmt(x.score)), h('span', { role: 'img', 'aria-label': 'Xếp loại ' + x.letter }, x.letter)]));
    });
    view.querySelector('.scroll').replaceChildren(window.ChamTable(m));
    layout();
  });
})();
