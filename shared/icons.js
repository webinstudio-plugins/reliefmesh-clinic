const paths = {
  clinic: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  freight: '<path d="M3 17V5h12v12M15 9h3l4 5v3h-2m-13 0H5m11 0H9"/><circle cx="7" cy="17.5" r="2.3"/><circle cx="18" cy="17.5" r="2.3"/>',
  grid: '<path d="M14 2 4 14h7l-1 8L20 10h-7z"/>',
  spark: '<path d="M10 4c-1 6-1.8 7-8 8 6.2 1 7 2 8 8 1-6 1.8-7 8-8-6.2-1-7-2-8-8ZM19 2v6m-3-3h6M19 16v5m-2.5-2.5h5"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>', right: '<path d="m9 5 7 7-7 7"/>', down: '<path d="m6 9 6 6 6-6"/>',
  external: '<path d="M6 18 18 6M6 6h12v12"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  fit: '<path d="M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6"/>',
  flag: '<path d="M5 21V4c5-5 9 5 15 0v10c-5 5-10-5-15 0"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  box: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/>',
  hospital: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 9h6m-3-3v6M10 21v-5h4v5"/>',
  building: '<path d="M3 21h18M5 21V5h10v16M15 9h4v12M8 9h.5m3 0h.5M8 13h.5m3 0h.5M9 21v-4h2v4"/>',
  snow: '<path d="M12 2v20m-3-18 3 3 3-3M9 20l3-3 3 3M3 7l18 10M4 11l4-1-1-4m10 12-1-4 4-1M3 17 21 7M4 13l4 1-1 4M17 6l-1 4 4 1"/>',
  thermo: '<path d="M14.5 13.6V5a3.5 3.5 0 0 0-7 0v8.6a5 5 0 1 0 7 0ZM11 8v8m7-11h3m-3 4h2"/><circle cx="11" cy="17" r="1.2"/>',
  filter: '<path d="M3 6h18M6 12h12m-9 6h6"/>', close: '<path d="m6 6 12 12M6 18 18 6"/>',
  ledger: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="white"/><path d="M9 11h6m-6 5h5"/>',
  warn: '<path d="M10 4 2 18q-1 2 2 2h16q3 0 2-2L14 4q-2-3-4 0ZM12 9v4m0 3v.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.5"/>',
  cross: '<path stroke-width="4.4" stroke-linecap="butt" d="M5 12h14m-7-7v14"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  bell: '<path d="M5 10a7 7 0 0 1 14 0c0 4 1 5 2 7H3c1-2 2-3 2-7ZM10 20q2 3 4 0"/>',
  route: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h8a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h8"/>',
  tower: '<path d="M6 22 12 2l6 20M5 8h14M3 13h18M8 15l9 5M16 15l-9 5"/>',
  solar: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  battery: '<rect x="2" y="6" width="18" height="12" rx="3"/><path d="M22 10v4M6 10v4m4-4v4m4-4v4"/>',
  rain: '<path d="M6 15a5 5 0 0 1 0-10 7 7 0 0 1 13 3 4 4 0 0 1 0 7M10 13l-2 4m7-4-2 4m-2 2-1 2m7-2-1 2"/>',
  edit: '<path d="m3 21 1-5L17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20zM15 5l4 4"/>',
  history: '<path d="M3 5v5h5m-5 0a9 9 0 1 1 1 7M12 7v5l3 2"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M2 12h3m7-10v3m10 7h-3m-7 10v-3"/>',
  map: '<path d="M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
  drop: '<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13ZM9 15q0 3 3 3"/>',
  pause: '<path d="M8 5v14m8-14v14"/>'
};

export function icon(name, size = 18) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

// Original miniature illustrations. Their labels are always accompanied by real text.
export function medicine(id) {
  const plasma = `<g transform="rotate(10 24 24)"><path fill="#ffcfba" d="M19 7v-4h10v4h5q4 0 4 4v22l-5 4H15l-5-4V11q0-4 4-4z"/><path fill="#ee6954" d="M13 16q7-3 12 0t10 0v16l-3 2H16l-3-2Z"/><path fill="#fff4ea" d="M18 18h12v11H18z"/><path d="M24 20v7m-3.5-3.5h7" stroke="#b83f2e" stroke-width="2.4"/><path d="M18 36v5m10-5v7" stroke="#b54a3b" stroke-width="4"/><path d="M13 10h20" stroke="white" stroke-width="2.5"/></g>`;
  const colors = { insulin: ["#2974c6","#bbddff","#134b88"], vaccines:["#317964","#a5decc","#155546"], antivenom:["#8856a4","#e0c4f4","#60387d"] };
  const [tone,glass,shadow] = colors[id] || colors.insulin;
  const vial = `<rect x="17" y="7" width="14" height="9" rx="3" fill="${glass}"/><path fill="${glass}" d="M16 14h16q4 3 4 7v17q0 4-4 4H16q-4 0-4-4V21q0-4 4-7"/><rect x="12" y="22" width="24" height="18" rx="3" fill="${tone}"/><path fill="white" d="M12 22h24v14H12z"/><path d="M24 24v10m-5-5h10" stroke="${tone}" stroke-width="3.2"/><path d="M16 12h16" stroke="${shadow}" stroke-width="3"/><rect x="14" y="4" width="20" height="7" rx="2" fill="${tone}"/><path d="M17 6v3m3-3v3m3-3v3m3-3v3m3-3v3M16 17v3" stroke="white" opacity=".45" stroke-width="1.7"/><path d="M33 18v20" stroke="${shadow}" opacity=".14" stroke-width="4"/>`;
  return `<svg viewBox="0 0 48 48" aria-hidden="true" width="42" height="42">${id === "plasma" ? plasma : id === "vaccines" ? `<g transform="translate(15,2) scale(.82)">${vial}</g><g transform="translate(-1,9) scale(.8)">${vial}</g>` : `<g transform="rotate(${id==="insulin" ? -12 : 9} 24 24)">${vial}</g>`}</svg>`;
}

export function vehicle(v) {
  const tone = v.cold === "−20°C" ? "#3568a4" : "#148575";
  const wheel = x => `<circle cx="${x}" cy="43" r="8" fill="#243845"/><circle cx="${x}" cy="43" r="4.7" fill="#bdcbd0"/><circle cx="${x}" cy="43" r="2" fill="#425d61"/>`;
  const van = `<path d="M7 12q0-3 4-3h55q3 0 3 3v31H7Z" fill="#eaf0f1" stroke="#789299" stroke-width="1.4"/><path d="M69 16h14q4 0 7 5l6 10 8 4v9H69Z" fill="${tone}"/><path d="M73 19h9q3 0 5 3l5 9H73Z" fill="#274957"/><path d="M77 19h4l-3 12h-4z" fill="#63838e"/><path d="M7 35h62v8H7Z" fill="${tone}"/><path d="M5 43h101" stroke="#445c67" stroke-width="4"/><path d="M13 6h47" stroke="#365d75" stroke-width="3"/><path d="M17 5h8m4 0h8m4 0h8" stroke="#6883a6" stroke-width="2"/><path d="M38 15v15m-8-7h16" stroke="${tone}" stroke-width="5"/><path d="M100 37h4" stroke="#ffdc87" stroke-width="3"/>${wheel(24)}${wheel(86)}`;
  const drone = `<path d="M20 10v10l20 8h32l20-8V10M12 19h14m60 0h14M38 27l-6 16h-7m49-16 6 16h7" fill="none" stroke="#435865" stroke-width="3"/><path d="M37 20q3-8 19-8t19 8v7H37z" fill="${tone}"/><rect x="41" y="28" width="30" height="19" rx="3" fill="#e0e8eb" stroke="#698391"/><path d="M56 31v12m-6-6h12" stroke="${tone}" stroke-width="4"/><path d="M3 10h34m38 0h34" stroke="#496978" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="10" r="4" fill="${tone}"/><circle cx="92" cy="10" r="4" fill="${tone}"/><path d="M40 22h32" stroke="#263e4e" stroke-width="4"/>`;
  return `<svg width="94" height="48" viewBox="0 0 112 56" class="vehicle" aria-hidden="true"><ellipse cx="55" cy="50" rx="48" ry="3" fill="#25363e" opacity=".11"/>${v.type === "Solar van" ? van : drone}</svg>`;
}
