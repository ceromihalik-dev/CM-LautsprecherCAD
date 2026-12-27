'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=2)=>Number(n).toLocaleString(document.documentElement.lang||'de',{maximumFractionDigits:d});
const icons={
  zone:'M3 4h18v16H3zM3 11l7-7M3 18 17 4M8 20 21 7M15 20l6-6',
  inspect:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10l2 2 4-4',
  external:'M14 4h6v6M20 4 10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
  heart:'M12 21 3.8 12.8C-1 7.8 5.5.2 11 5.5l1 1 1-1C18.5.2 25 7.8 20.2 12.8Z',
  import:'M12 16V3m-5 5 5-5 5 5M3 14v5q0 2 2 2h14q2 0 2-2v-5',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5.5 5.5',
  sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4.3 4.3l1.5 1.5m12.4 12.4 1.5 1.5M4.3 19.7l1.5-1.5M18.2 5.8l1.5-1.5',
  moon:'M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11Z',
  wood:'M2 5h20v14H2zM2 10q5-4 10-1t10-1M2 15c7-8 9 7 20-2M7 15l1 .2',
  colors:'M12 3a9 9 0 1 0 0 18c5 0-5-7 5-7 7 0 4-11-5-11ZM7 11h.2M12 7h.2M17 10h.2M7 15h.2',
  expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  shrink:'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
  surface:'M3 5h18v14H3zm0 10L13 5M3 10l5-5m-1 14L21 5M12 19l9-9m-4 9 4-4',
  box:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  target:'M12 1v4m0 14v4M1 12h4m14 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M11 12h2',
  inset:'M3 3h18v18H3zM8 8h8v8H8z',
  done:'M20 12v8H4V4h11M8 11l4 4 9-10',
  mouse:'M5 8a7 7 0 1 1 14 0v8a7 7 0 0 1-14 0zM12 5v4',
  chevron:'M6 9l6 6 6-6',

  add:'M12 5v14M5 12h14',minus:'M5 12h14',x:'M5 5l14 14M19 5L5 19',
  edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',new:'M14 2H5v20h14V7l-5-5v5h5M8 14h8m-4-4v8',
  folder:'M3 19V5h7l3 3h7v3M3 19l3-8h16l-3 8z',
  save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2c-1.6 1-2 1.5-2 3M12 17v.1',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  layout:'M3 4h18v16H3zM12 4v16m0-7h9',lasso:'M6 17c-8-4-3-14 6-14 13 0 13 14 0 15M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M8 20c1 3 7 3 8-2',
  tag:'M3 3h9l9 9-9 9-9-9zM8 8h.1M7 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  ruler:'M2 16L16 2l6 6L8 22zM6 12l3 3m0-6 2 2m1-5 3 3',library:'M3 4h4v16H3zM10 4h3v16h-3zM16 5l3-1 3 15-3 1z',
  undo:'M9 5l-6 6 6 6M3 11h11a6 6 0 0 1 6 6v2',
  fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 9h6v6H9z',
  margin:'M2 3h20v18H2zM7 8h10v8H7z',gaps:'M6 4H2v16h4M18 4h4v16h-4M7 12h10M10 9l-3 3 3 3M14 9l3 3-3 3',
  swap:'M3 7h17l-4-4M21 17H4l4 4',nest:'M3 3h11v10H3zM18 3h3v10h-3zM3 17h7v4H3zM14 17h7v4h-7z',
  layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  sliders:'M3 7h4m4 0h10M3 17h11m4 0h3M7 4h4v6H7zM14 14h4v6h-4z',
  file:'M14 2H5v20h14V7l-5-5v5h5M8 17l3-5 5 5z',
  arrow:'M4 12h15m-5-5 5 5-5 5',pointer:'M4 3l5 17 3-7 8-3zM12 13l7 7',
  pan:'M7 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8c0 8-10 8-13 3l-4-7q1-3 3-1l2 2',
  rotate:'M20 3v6h-6M20 9a8.5 8.5 0 1 0 0 7',warn:'M12 3L1 21h22zM12 9v5m0 3v.2',
  check:'M4 12l6 6L20 6',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  auto:'M3 18L15 6l3 3L6 21zM12 9l3 3M6 3v5M3.5 5.5h5M19 14v6m-3-3h6'
};
const icon=(name)=>`<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]||''}"/></svg>`;
