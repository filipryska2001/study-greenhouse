// Model solution sheets for lecture 8: one function per exercise. It gets the generated exercise and a helper
// (refs/helper.js) and returns { cells, answers, names }: the solution step by step in cells, with a plain name
// for each step. "Explain my mistake" lines the student's cells up with these steps (js/align.js).
// Every sheet is checked on 300 random versions of its exercise.
export default {
  'forward-hedge': function ref(ex, d) {
  const X = d.at(/^Amount in/), F = d.at(/^Forward rate/), S = d.at(/^Exchange rate in 3 months/);
  return {
    cells: {
      D1: `=${X}*${F}`,
      D2: `=${X}*${S}`,
      D3: `=(${S}-${F})*${X}`,
    },
    answers: ['D1', 'D2', 'D3'],
    names: {
      D1: 'Cost in DKK with the forward: amount times the agreed forward rate',
      D2: 'Cost in DKK without a hedge: amount times the market rate in 3 months',
      D3: 'Gain or loss on the forward: market rate minus forward rate, times the amount',
    },
  };
},
  'futures': function ref(ex, d) {
  const n = d.at(/^Contracts$/), size = d.at(/Contract size/), start = d.at(/Price at start/);
  const p1 = d.at(/^Day 1$/), p2 = d.at(/^Day 2$/), p3 = d.at(/^Day 3$/);
  // a buyer (long) gains when the price rises, a seller (short) gains when the price falls
  const short = /sells/.test(ex.text);
  const day2 = short ? `(${p1}-${p2})` : `(${p2}-${p1})`;
  const total = short ? `(${start}-${p3})` : `(${p3}-${start})`;
  return {
    cells: {
      D1: `=${day2}*${size}*${n}`,
      D2: `=${total}*${size}*${n}`,
    },
    answers: ['D1', 'D2'],
    names: {
      D1: `Cash flow on day 2: ${short ? 'the day 1 price minus the day 2 price (a seller gains when the price falls)' : 'the day 2 price minus the day 1 price (a buyer gains when the price rises)'}, times the contract size and the number of contracts`,
      D2: `Total gain or loss after day 3: ${short ? 'the price at the start minus the day 3 price (a seller gains when the price falls)' : 'the day 3 price minus the price at the start (a buyer gains when the price rises)'}, times the contract size and the number of contracts`,
    },
  };
},
  'hedge-with-options': function ref(ex, d) {
  const q = d.at(/Quantity/), k = d.at(/Strike price/), prem = d.at(/Premium per unit/);
  const lo = d.at(/Low price/), hi = d.at(/High price/);
  const seller = /put options/.test(ex.text);   // a put (sell side) or a call (buy side)
  if (seller) {
    return {
      cells: {
        D1: `=IF(${lo}<${k},${k},${lo})`,
        D2: `=D1-${prem}`,
        D3: `=IF(${hi}<${k},${k},${hi})`,
        D4: `=D3-${prem}`,
        D5: `=D2*${q}`,
      },
      answers: ['D2', 'D4', 'D5'],
      names: {
        D1: 'Price used at the low price: the strike price if the market price is below it, otherwise the market price',
        D2: 'Net price received at the low price: the price the firm trades at (strike or market price) minus the premium for one unit',
        D3: 'Price used at the high price: the strike price if the market price is below it, otherwise the market price',
        D4: 'Net price received at the high price: the price the firm trades at (strike or market price) minus the premium for one unit',
        D5: 'Total net income in the low-price case: net price at the low price times the quantity sold',
      },
    };
  }
  return {
    cells: {
      D1: `=IF(${hi}>${k},${k},${hi})`,
      D2: `=D1+${prem}`,
      D3: `=IF(${lo}>${k},${k},${lo})`,
      D4: `=D3+${prem}`,
      D5: `=D2*${q}`,
    },
    answers: ['D2', 'D4', 'D5'],
    names: {
      D1: 'Price used at the high price: the strike price if the market price is above it, otherwise the market price',
      D2: 'Net price paid at the high price: the price the firm trades at (strike or market price) plus the premium for one unit',
      D3: 'Price used at the low price: the strike price if the market price is above it, otherwise the market price',
      D4: 'Net price paid at the low price: the price the firm trades at (strike or market price) plus the premium for one unit',
      D5: 'Total cost in the high-price case: net price at the high price times the quantity bought',
    },
  };
},
  'option-profit': function ref(ex, d) {
  // the question says whether the options are calls or puts
  const call = /call option/i.test(ex.text);
  const c = d.at(/^Contracts$/), sh = d.at(/Shares per contract/), K = d.at(/Strike/), prem = d.at(/Premium/), S = d.at(/Share price at expiry/);
  return {
    cells: {
      D1: call ? `=MAX(${S}-${K},0)` : `=MAX(${K}-${S},0)`,
      D2: `=(D1-${prem})*${sh}*${c}`,
      D3: '=-D2',
      D4: call ? `=${K}+${prem}` : `=${K}-${prem}`,
    },
    answers: ['D2', 'D3', 'D4'],
    names: {
      D1: call
        ? 'Payoff for one share: the share price at the end minus the strike price, never below zero'
        : 'Payoff for one share: the strike price minus the share price at the end, never below zero',
      D2: 'Buyer total profit: the payoff minus the premium, times the shares per contract, times the number of contracts',
      D3: 'Writer total profit: the opposite of the buyer total profit',
      D4: call
        ? 'Break-even share price: the strike price plus the premium per share'
        : 'Break-even share price: the strike price minus the premium per share',
    },
  };
},
  'swap': function ref(ex, d) {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // the two firm rows are the rows that are not the header and not the bank fee; the first one wants a floating rate, the second a fixed rate
  const names = ex.data.slice(1).map((r) => String(r[0])).filter((l) => l !== 'Bank fee');
  const fa = names[0], fb = names[1];
  const fixA = d.at(new RegExp('^' + esc(fa) + '$'), 'B'), flA = d.at(new RegExp('^' + esc(fa) + '$'), 'C');
  const fixB = d.at(new RegExp('^' + esc(fb) + '$'), 'B'), flB = d.at(new RegExp('^' + esc(fb) + '$'), 'C');
  return {
    cells: {
      D1: `=${fixB}-${fixA}`,
      D2: `=${flB}-${flA}`,
      D3: '=D1-D2',
      D4: `=(D3-${d.at(/Bank fee/)})/2`,
      D5: `=${fixB}-D4`,
      D6: `=${flA}-D4`,
    },
    answers: ['D3', 'D4', 'D5', 'D6'],
    names: {
      D1: 'Gap in fixed rates: the fixed rate of the fixed-rate firm minus the fixed rate of the floating-rate firm',
      D2: 'Gap in floating margins: the floating margin of the fixed-rate firm minus that of the floating-rate firm',
      D3: 'Total gain from the swap: the gap in fixed rates minus the gap in floating margins',
      D4: 'Saving for each firm: the total gain minus the bank fee, divided by 2 (the two firms share the rest equally)',
      D5: 'Fixed rate paid by the fixed-rate firm in the end: its own fixed rate minus its saving',
      D6: 'Margin over EURIBOR paid by the floating-rate firm in the end: its own floating margin minus its saving',
    },
  };
},
  'synthetic-forward': function ref(ex, d) {
  const q = d.at(/Quantity/), K = d.at(/Strike price/), lo = d.at(/Low price/), hi = d.at(/High price/);
  return {
    cells: {
      G1: '=D1+D2', // (before its parts: most students write both payoffs in one cell)
      G2: '=D4+D5',
      D1: `=MAX(${lo}-${K},0)`,
      D2: `=-MAX(${K}-${lo},0)`,
      D3: `=G1*${q}`,
      D4: `=MAX(${hi}-${K},0)`,
      D5: `=-MAX(${K}-${hi},0)`,
      D6: `=G2*${q}`,
      D7: `=${lo}-G1`,
      D8: `=${hi}-G2`,
    },
    answers: ['D3', 'D6', 'D7'],
    names: {
      D1: 'Call payoff per unit at the low price: the price minus the strike price, zero if below it',
      D2: 'Put payoff per unit at the low price: the strike price minus the price (zero if the price is above the strike), with a minus sign because you sold the put',
      G1: 'Payoff of both options for one unit at the low price: call payoff minus put payoff',
      G2: 'Payoff of both options for one unit at the high price: call payoff minus put payoff',
      D3: 'Total payoff at the low price: both option payoffs per unit times the quantity',
      D4: 'Call payoff per unit at the high price: the price minus the strike price, zero if below it',
      D5: 'Put payoff per unit at the high price: the strike price minus the price (zero if the price is above the strike), with a minus sign because you sold the put',
      D6: 'Total payoff at the high price: both option payoffs per unit times the quantity',
      D7: 'Effective cost per unit at the low price: the low price minus the option payoffs per unit',
      D8: 'Effective cost per unit at the high price: the high price minus the option payoffs per unit',
    },
  };
},
};
