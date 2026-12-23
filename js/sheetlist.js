// The formulas panel of the newer courses is written as short lists:
//   sheet([['Heading', [name, formula, excel, note], ...], ...])
// excel and note may be left out. Each formula: its name, the formula, how to type it in Excel, what the letters mean.
const row = ([name, formula, excel, note]) => `<div class="frow"><b>${name}</b>${formula ? `<span class="fx">${formula}</span>` : ''}${excel ? `<span class="fxl">Excel: <code>${excel}</code></span>` : ''}${note ? `<span class="fnote">${note}</span>` : ''}</div>`;
export const sheet = (groups) => groups.map(([title, ...rows]) => `<h3>${title}</h3><div class="formulas">${rows.map(row).join('')}</div>`).join('');
