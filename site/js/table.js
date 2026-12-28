window.ChamTable = m => {
  const { h, fmt } = window.Cham;
  return h('table', {}, h('thead', {}, h('tr', {}, ['Môn', 'Điểm', 'Xếp loại', 'Thấp nhất', 'Trung bình', 'Cao nhất', 'Độ lệch chuẩn'].map(t => h('th', { scope: 'col' }, t)))),
    h('tbody', {}, m.map(x => h('tr', {}, h('td', {}, x.name), h('td', {}, h('b', {}, fmt(x.score))), h('td', {}, x.letter || ''), h('td', {}, fmt(x.st.min)), h('td', {}, fmt(x.st.avg)), h('td', {}, fmt(x.st.max)), h('td', {}, x.st.sd == null ? '' : fmt(x.st.sd))))));
};
