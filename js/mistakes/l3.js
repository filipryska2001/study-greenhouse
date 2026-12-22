// Typical mistakes for lecture 3 (see js/libcheck.js). Each exercise id maps to (ex, d, ref) => [{ id, step, wrong, why, fix }].
// step = a cell of the model solution in js/refs/l3.js; wrong = the formula a student typically uses there instead,
// written with the model's own cells; why / fix = the explanation, in plain words for a beginner.
import { last, e11, two, lit, before } from './last.js';
import { SheetModel } from '../sheet.js';
const base = {
  'rate-risk': function lib(ex, d, ref) {
    const c = d.at(/Coupon/), y = d.at(/New yield/), y0 = d.at(/Old yield/), face = d.at(/Face value/);
    const nS = d.at(/bond S/), nL = d.at(/bond L/);
    const L = [
      { id: 'full-year-coupon', step: 'D2', wrong: `=${c}*${face}`,
        why: 'You used the whole yearly coupon as the payment for each half-year. The bond pays twice a year, so each payment is only half of the yearly coupon.',
        fix: 'Divide the yearly coupon (coupon rate times face value) by 2.' },
      { id: 'yield-as-coupon', step: 'D2', wrong: `=${y}*${face}/2`,
        why: 'You took the new market yield as the coupon rate. The coupon is fixed in the bond contract and does not change when market yields move; only the discount rate changes.',
        fix: 'Compute the coupon with the coupon rate of the bond, not with the yield.' },
      { id: 'coupon-percent-whole', step: 'D2', wrong: `=${c}*100*${face}/2`,
        why: 'You turned the coupon rate into a whole number (for example 5 instead of 5%), so the coupon became a hundred times too big.',
        fix: 'Use the coupon rate cell as it is (it is already a percent).' },
      { id: 'old-yield', step: 'D1', wrong: `=${y0}/2`,
        why: 'You discounted with the old yield. At the old yield the bonds are worth exactly their face value, so nothing changes; the question is what happens after yields move.',
        fix: 'Use the new yield (divided by 2) as the rate for each half-year.' },
      { id: 'yield-not-halved', step: 'D1', wrong: `=${y}`,
        why: 'You used the yearly yield as the rate for each half-year. When the periods are half-years, the rate must also be per half-year.',
        fix: 'Divide the new yearly yield by 2.' },
      { id: 'yield-percent-whole', step: 'D1', wrong: `=${y}*100/2`,
        why: 'You typed the yield as a whole number (for example 2 instead of 2%). The spreadsheet then reads it as 200%.',
        fix: 'Keep the yield as a percent: new yield divided by 2, with no times 100.' },
      { id: 'periods-not-doubled-S', step: 'D3', wrong: `=${nS}`,
        why: 'You used the years of bond S as the number of periods. The coupon is paid twice a year, so there are twice as many periods as years.',
        fix: 'Multiply the years of bond S by 2.' },
      { id: 'periods-not-doubled-L', step: 'D4', wrong: `=${nL}`,
        why: 'You used the years of bond L as the number of periods. The coupon is paid twice a year, so there are twice as many periods as years.',
        fix: 'Multiply the years of bond L by 2.' },
      { id: 'periods-doubled-twice-S', step: 'D3', wrong: `=${nS}*2*2`,
        why: 'You doubled the number of periods of bond S twice. Years times 2 already gives the number of half-years.',
        fix: 'Multiply the years by 2 only once.' },
      { id: 'periods-doubled-twice-L', step: 'D4', wrong: `=${nL}*2*2`,
        why: 'You doubled the number of periods of bond L twice. Years times 2 already gives the number of half-years.',
        fix: 'Multiply the years by 2 only once.' },
    ];
    for (const [P, N, Nx, name, other] of [['D5', 'D3', 'D4', 'S', 'L'], ['D7', 'D4', 'D3', 'L', 'S']]) {
      const s = name.toLowerCase();
      L.push(
        { id: `periods-of-${other.toLowerCase()}-for-${s}`, step: P, wrong: `=-PV(D1,${Nx},D2,${face})`,
          why: `You priced bond ${name} with the number of half-years of bond ${other}. Each bond must be priced with its own time to maturity.`,
          fix: `Use the number of half-years of bond ${name} in PV.` },
        { id: `no-face-${s}`, step: P, wrong: `=-PV(D1,${N},D2)`,
          why: `You left the face value out for bond ${name}, so only the coupons are counted. The bond also repays its face value at maturity.`,
          fix: 'Bring the face value back to today too, and add it to the value of the coupons.' },
        { id: `face-not-discounted-${s}`, step: P, wrong: `=-PV(D1,${N},D2)+${face}`,
          why: `You added the face value of bond ${name} at full size. It is only paid at maturity, so it must be discounted like the coupons.`,
          fix: 'Bring the face value back to today over the years to maturity before you add it.' },
        { id: `no-coupons-${s}`, step: P, wrong: `=-PV(D1,${N},0,${face})`,
          why: `You discounted only the face value of bond ${name} and left out the coupons. The bond pays a coupon every half-year, and those payments are part of its price.`,
          fix: 'Put the coupon per half-year as the 3rd argument of PV.' },
        { id: `one-coupon-${s}`, step: P, wrong: `=-PV(D1,${N},0,${face})+D2`,
          why: `You added just one coupon to the discounted face value of bond ${name}. The bond pays a coupon every half-year until maturity, and all of them must be discounted.`,
          fix: 'Put the coupon per half-year as the 3rd argument of PV; PV then counts every coupon.' },
        { id: `annual-coupon-in-pv-${s}`, step: P, wrong: `=-PV(D1,${N},${c}*${face},${face})`,
          why: `In the PV for bond ${name} you used the whole yearly coupon for each half-year, so the bond pays twice as much as it really does.`,
          fix: 'Use the coupon per half-year (yearly coupon divided by 2).' },
        { id: `old-yield-in-pv-${s}`, step: P, wrong: `=-PV(${y0}/2,${N},D2,${face})`,
          why: `You priced bond ${name} with the old yield. At the old yield a bond that sold at par is still worth its face value, so you miss the effect of the yield change.`,
          fix: 'Use the new half-year yield as the rate in PV.' },
        { id: `rate-nper-swapped-${s}`, step: P, wrong: `=-PV(${N},D1,D2,${face})`,
          why: 'You swapped the rate and the number of periods in PV. PV needs the rate first and the number of periods second.',
          fix: 'Use the yield per half-year as the rate, and the number of half-years as the number of periods.' },
        { id: `pv-sign-${s}`, step: P, wrong: `=PV(D1,${N},D2,${face})`,
          why: 'PV gives a negative number when the payments are positive (it shows what you must pay). Without the minus sign the price is negative.',
          fix: 'The price must be positive. If you use PV, put a minus sign in front of it.' },
      );
    }
    L.push(
      { id: 'extra-discount-s', step: 'D5', wrong: `=-PV(D1,D3,D2,${face})/(1+D1)`,
        why: 'You discounted bond S one more half-year after PV. The value of the payments is already in money of today.',
        fix: 'The value of the coupons and the face value at that date is already the price. Do not divide it again.' },
      { id: 'perpetuity-l', step: 'D7', wrong: '=D2/D1',
        why: 'You priced bond L as if it paid coupons forever (coupon divided by the rate). Bond L ends at a fixed date and then repays its face value, so it must be priced with PV over its real number of half-years.',
        fix: 'Use PV with the half-year rate, the number of half-years of bond L, the coupon and the face value.' },
    );
    for (const [A, P, N, name] of [['D6', 'D5', nS, 'S'], ['D8', 'D7', nL, 'L']]) {
      const s = name.toLowerCase();
      L.push(
        { id: `rule-of-thumb-${s}`, step: A, wrong: `=-(${y}-${y0})*${N}`,
          why: `You estimated the change of bond ${name} as the yield change times its years. That shortcut is not the price change; it ignores the coupons and discounting.`,
          fix: 'Price the bond at the new yield with PV, then compare the new price with the old price.' },
        { id: `yield-change-as-price-change-${s}`, step: A, wrong: `=${y0}-${y}`,
          why: `You said the price of bond ${name} changes by the same percent as the yield. The price change depends on how long the bond runs; you have to price it at the new yield.`,
          fix: 'Compute the new price with PV, then divide it by the old price and subtract 1.' },
        { id: `no-minus-one-${s}`, step: A, wrong: `=${P}/${face}`,
          why: 'New price divided by old price shows the new price as a share of the old one, not the change. You still need to subtract 1.',
          fix: 'Subtract 1 after dividing the new price by the old price.' },
        { id: `money-change-${s}`, step: A, wrong: `=${P}-${face}`,
          why: 'You gave the change in money, but the question asks for the change in percent.',
          fix: 'Divide the new price by the old price and subtract 1.' },
        { id: `wrong-direction-${s}`, step: A, wrong: `=${face}/${P}-1`,
          why: 'You divided the old price by the new price. A change is always measured from the old value: new divided by old, minus 1.',
          fix: 'Put the new price on top and the old price (face value) below.' },
        { id: `sign-flip-${s}`, step: A, wrong: `=1-${P}/${face}`,
          why: 'You wrote 1 minus new/old, which flips the sign: a price rise shows as a fall and the other way round.',
          fix: 'Write new price divided by old price, minus 1.' },
        { id: `minus-old-yield-${s}`, step: A, wrong: `=${P}/${face}-1-${y0}`,
          why: 'You also subtracted the old yield. The price change is only new price over old price minus 1; the yield is not part of it.',
          fix: 'Remove the yield from this formula.' },
        { id: `bracket-face-minus-one-${s}`, step: A, wrong: `=${P}/(${face}-1)-1`,
          why: 'The brackets are in the wrong place: you divided by (face value minus 1) instead of dividing by the face value and then subtracting 1.',
          fix: 'Write new price / face value - 1, with no bracket around face value - 1.' },
        { id: `divided-by-coupon-rate-${s}`, step: A, wrong: `=${P}/${c}-1`,
          why: 'You divided the new price by the coupon rate. The change must compare the new price with the old price, which is the face value here (the bond sold at par).',
          fix: 'Divide the new price by the face value, then subtract 1.' },
      );
    }
    const drop = new Set(['annual-coupon-in-pv-s', 'divided-by-coupon-rate-s', 'bracket-face-minus-one-s']);
    return L.filter((e) => !drop.has(e.id));
  },
  'ytm': function lib(ex, d, ref) {
    const price = d.at(/Price/), face = d.at(/Face value/), coupon = d.at(/Coupon rate/), years = d.at(/Years/), m = d.at(/Coupons per year/);
    const k = +d.raw[m];
    const L = [
      { id: 'years-not-times-m', step: 'D1', wrong: `=${years}`, only: k > 1,
        why: 'You used the number of years as the number of periods. The coupon is paid more than once a year, so there are more periods than years.',
        fix: 'Multiply the years by the number of coupons per year.' },
      { id: 'one-year-short', step: 'D3', wrong: `=RATE((${years}-1)*${m},D2,-${price},${face})`,
        why: 'You counted one year too few. The bond pays a coupon every period until maturity, including the last year.',
        fix: 'Use all the years to maturity times the coupons per year.' },
      { id: 'yearly-coupon-per-period', step: 'D2', wrong: `=${coupon}*${face}`, only: k > 1,
        why: 'You used the whole yearly coupon as the payment for each period. When coupons are paid several times a year, each payment is only part of the yearly coupon.',
        fix: 'Divide the yearly coupon by the number of coupons per year.' },
      { id: 'coupon-on-price-rate', step: 'D2', wrong: `=${coupon}*${price}/${m}`,
        why: 'You worked out the coupon on the price. The coupon rate is always applied to the face value, whatever the bond sells for.',
        fix: 'Multiply the coupon rate by the face value.' },
      { id: 'coupon-rate-as-money-rate', step: 'D2', wrong: `=${coupon}*100/${m}`,
        why: 'You typed the coupon rate number as the coupon in money (for example 4.5 instead of 45). The coupon in money is the coupon rate times the face value.',
        fix: 'Multiply the coupon rate by the face value to get the coupon in money.' },
      { id: 'no-face-in-rate', step: 'D3', wrong: `=RATE(D1,D2,-${price})`,
        why: 'You left the face value out of RATE, so it ignores the face value repaid at maturity.',
        fix: 'Put the face value as the 4th argument of RATE.' },
      { id: 'signs-swapped-in-rate', step: 'D3', wrong: `=RATE(D1,D2,${price},-${face})`,
        why: 'You gave the price and the face value the wrong signs. In RATE money you pay is negative and money you get is positive: you pay the price and get the coupons and the face value.',
        fix: 'Write the price with a minus sign and the coupon and face value as positive numbers.' },
      { id: 'coupon-rate-as-ytm', step: 'D4', wrong: `=${coupon}`,
        why: 'Your yield equals the coupon rate. That happens when you take the coupon rate (or yearly coupon divided by face value) as the yield, or put the face value instead of the price into RATE. The coupon rate is only the yield when the bond sells at its face value; here the price is different.',
        fix: 'Use RATE with the periods, the coupon per period, the price you pay (negative) and the face value.' },
      { id: 'current-yield-as-ytm', step: 'D4', wrong: `=D5/${price}`,
        why: 'You gave the current yield as the yield to maturity. The current yield only looks at the coupon; the yield to maturity also counts the gain or loss between the price and the face value.',
        fix: 'Solve for the yield to maturity with RATE.' },
      { id: 'approximation-ytm', step: 'D4', wrong: `=(D5+(${face}-${price})/${years})/((${face}+${price})/2)`,
        why: 'You used the rough approximation formula. It only comes close to the yield to maturity; the exact yield is the rate that makes the discounted payments equal the price.',
        fix: 'Use RATE to find the exact yield.' },
      { id: 'cy-plus-gain-ytm', step: 'D4', wrong: `=D5/${price}+(${face}-${price})/${years}/${price}`,
        why: 'You added the current yield and the yearly price gain as separate pieces. That shortcut ignores discounting, so it is not the yield to maturity.',
        fix: 'Use RATE to find the exact yield.' },
      { id: 'zero-coupon-ytm', step: 'D4', wrong: `=(${face}/${price})^(1/${years})-1`,
        why: 'You used the zero-coupon formula, as if the bond paid no coupons. This bond pays coupons, and they are part of its yield.',
        fix: 'Use RATE, which counts both the coupons and the face value.' },
      { id: 'premium-as-ytm', step: 'D4', wrong: `=${price}/${face}-1`,
        why: 'You turned the price difference into a yield. That ignores the coupons and how many years the bond runs.',
        fix: 'Use RATE with the periods, the coupon per period, the price (negative) and the face value.' },
      { id: 'coupon-rate-added', step: 'D4', wrong: `=D3*${m}+${coupon}`,
        why: 'You added the coupon rate on top of the RATE result. RATE already includes the coupons, so they are counted twice.',
        fix: 'Use the RATE result times the coupons per year, nothing added.' },
      { id: 'not-times-m', step: 'D4', wrong: '=D3', only: k > 1,
        why: 'You gave the yield per period as the yearly yield. The yield to maturity is quoted per year, so the period yield must be multiplied by the coupons per year.',
        fix: 'Multiply the yield per period by the coupons per year.' },
      { id: 'divided-by-m', step: 'D4', wrong: `=D3/${m}`, only: k > 1,
        why: 'You divided the yield per period by the coupons per year. A year has several periods, so you must multiply, not divide.',
        fix: 'Multiply the yield per period by the coupons per year.' },
      k > 1
        ? { id: 'effective-instead-of-quoted', step: 'D4', wrong: `=(1+D3)^${m}-1`,
            why: 'You compounded the period yield into an effective yearly rate. The yield to maturity is quoted per year as the period yield times the number of periods, without compounding.',
            fix: 'Multiply the yield per period by the coupons per year.' }
        : { id: 'compounded-twice', step: 'D4', wrong: '=(1+D3)^2-1',
            why: 'You compounded the yield as if coupons were paid twice a year. This bond pays once a year, so the RATE result already is the yearly yield.',
            fix: 'Use the RATE result times the coupons per year (here 1), with no compounding.' },
      { id: 'coupon-on-price-cy', step: 'D5', wrong: `=${coupon}*${price}`,
        why: 'You worked out the yearly coupon on the price. The coupon rate is always applied to the face value.',
        fix: 'Multiply the coupon rate by the face value.' },
      { id: 'coupon-rate-as-money-cy', step: 'D5', wrong: `=${coupon}*100`,
        why: 'You typed the coupon rate number as the coupon in money (for example 4.5 instead of 45). The coupon in money is the coupon rate times the face value.',
        fix: 'Multiply the coupon rate by the face value.' },
      { id: 'period-coupon-cy', step: 'D6', wrong: `=D2/${price}`, only: k > 1,
        why: 'You used the coupon of one period. The current yield uses the coupons of a whole year.',
        fix: 'Divide the yearly coupon (coupon rate times face value) by the price.' },
      { id: 'cy-face', step: 'D6', wrong: `=D5/${face}`,
        why: 'You divided by the face value, which just gives the coupon rate. The current yield compares the coupon with what you pay for the bond, the price.',
        fix: 'Divide the yearly coupon by the price.' },
      { id: 'cy-from-ytm', step: 'D6', wrong: `=D4*${face}/${price}`,
        why: 'You used the yield to maturity instead of the coupon rate to get the coupon. The coupon in money comes from the coupon rate.',
        fix: 'Divide the yearly coupon (coupon rate times face value) by the price.' },
      { id: 'cy-premium', step: 'D6', wrong: `=D5/(${price}-${face})`,
        why: 'You divided by the difference between price and face value. The current yield divides by the whole price.',
        fix: 'Divide the yearly coupon by the price.' },
      { id: 'cy-price-plus-face', step: 'D6', wrong: `=D5/(${price}+${face})`,
        why: 'You divided by price plus face value. The current yield divides by the price only.',
        fix: 'Divide the yearly coupon by the price.' },
      { id: 'cy-negative', step: 'D6', wrong: `=D5/-${price}`,
        why: 'You divided by minus the price, so the current yield came out negative. The minus sign is only needed inside RATE.',
        fix: 'Divide the yearly coupon by the price as a positive number.' },
      { id: 'cy-times-1-plus-ytm', step: 'D6', wrong: `=D5/${price}*(1+D4)`,
        why: 'You multiplied the current yield by one plus the yield. The current yield is simply the yearly coupon divided by the price.',
        fix: 'Remove the extra factor.' },
      { id: 'cy-amortised', step: 'D6', wrong: `=(D5-(${price}-${face})/${years})/${price}`,
        why: 'You took the yearly share of the price difference off the coupon. The current yield uses only the coupon, without any gain or loss on the price.',
        fix: 'Divide the yearly coupon by the price.' },
      { id: 'cy-rounded', step: 'D6', wrong: `=ROUND(D5/${price},2)`,
        why: 'You rounded the current yield to whole percents before giving it, so the answer is not exact.',
        fix: 'Give the unrounded value; change only the number format if you want fewer decimals.' },
    ];
    return L.filter((e) => e.only !== false);
  },
  'gordon-solve': function lib(ex, d, ref) {
    const P = d.at(/Share price/);
    // version 1: find the dividend just paid D0 from the price, required return and growth
    if (!d.has(/Dividend just paid/)) {
      const R = d.at(/Required return/), g = d.at(/growth/);
      const back = 'Then divide next year\'s dividend by (1 + growth rate) to get the dividend just paid.';
      const stop = ' There is a second mistake: the last step is missing. Price × (required return − growth) gives NEXT year\'s dividend. The question asks for the dividend just paid, one year earlier, so you must still divide by (1 + growth).';
      const stopFix = ' Then divide by (1 + growth rate).';
      // a mistake in next year's dividend (model D1); students either go on correctly to D0 or stop at it
      const first = [
        ['no-growth', `${P}*${R}`, 'both',
          'You used the no-growth formula (dividend = price times required return). With growing dividends, price = next year\'s dividend / (required return − growth), so the growth must be taken off the required return.',
          'Multiply the price by (required return − growth rate).'],
        ['plus-growth', `${P}*(${R}+${g})`, 'both',
          'You added the growth to the required return. In the Gordon formula the price is next year\'s dividend divided by (required return MINUS growth).',
          'Multiply the price by (required return − growth rate).'],
        ['spread-reversed', `${P}*(${g}-${R})`, 'both',
          'You subtracted the required return from the growth, so the dividend came out negative. It must be the required return minus the growth.',
          'Multiply the price by (required return − growth rate).'],
        ['growth-twice', `${P}*(${R}-${g}-${g})`, 'both',
          'You subtracted the growth rate twice. The spread in the Gordon formula is the required return minus the growth rate, once.',
          'Multiply the price by (required return − growth rate).'],
        ['divided-by-spread', `${P}/(${R}-${g})`, 'both',
          'You divided the price by the spread. Price = dividend / spread, so turned around, dividend = price TIMES the spread.',
          'Multiply the price by (required return − growth rate).'],
        ['price-over-r', `${P}/${R}`, 'stop',
          'You divided the price by the required return. That is how you get a price from a dividend, not a dividend from a price.',
          'Multiply the price by (required return − growth rate).'],
        ['spread-over-r', `${P}*(${R}-${g})/${R}`, 'stop',
          'After price times the spread you also divided by the required return. That step is not part of the formula: price times (required return − growth) already is next year\'s dividend.',
          'Remove the division by the required return.'],
        ['growth-off-money', `${P}*${R}-${g}`, 'both',
          'You subtracted the growth rate from a money amount (price times required return). The growth is a rate, so it must be subtracted from the required return inside the bracket.',
          'Multiply the price by (required return − growth rate), with the bracket.'],
        ['price-discounted', `${P}/(1+${R})`, 'stop',
          'You discounted the price one year as if it were a single payment. The price is the value of all future dividends; the dividend comes from price times (required return − growth).',
          'Multiply the price by (required return − growth rate).'],
        ['d1-rounded', `ROUND(${P}*(${R}-${g}),0)`, 'go',
          'You rounded next year\'s dividend before using it, so the answer is off. Keep full precision in the middle steps.',
          'Do not round; change only the number format if you want fewer decimals.'],
      ];
      first.push(
        ['price-times-growth', `${P}*${g}`, 'stop',
          'You took the dividend as a simple share of the price (price times the growth rate, like a rule of thumb). The Gordon formula gives next year\'s dividend as price times (required return − growth).',
          'Multiply the price by (required return − growth rate).'],
      );
      // D1 entries first: when the student's own D1 cell shows the mistake, it is named there (not in D2).
      // "D2: =D1" lets the same entry explain a sheet that stops at D1; the fix then also names the step back.
      const L = [];
      for (const [id, X, mode, why, fix] of first) {
        const over = { D1: `=${X}` };
        L.push({ id: `${id}-d1`, step: 'D1', wrong: `=${X}`, over, why, fix });
        if (mode !== 'none') L.push({ id: `${id}-d1-stop`, step: 'D1', wrong: `=${X}`, over: { ...over, D2: '=D1' }, why: why + stop, fix: `${fix} That gives next year's dividend. Then divide it by (1 + growth rate).` });
      }
      // the step back to D0 done wrong on top of a wrong next-year dividend (D2 worked out with the wrong D1)
      const d2m = [
        ['grew', '=D1*(1+' + g + ')', 'In the step back you multiplied by one plus the growth (one more year forward) instead of dividing. The dividend just paid is one year BEFORE next year\'s dividend.', 'Divide next year\'s dividend by (1 + growth rate).'],
        ['back-r', '=D1/(1+' + R + ')', 'In the step back you divided by one plus the required return. Dividends change by the growth rate from year to year, so you divide by one plus the growth.', 'Divide next year\'s dividend by (1 + growth rate).'],
      ];
      const combos = [];
      for (const [id, X, , why1, fix1] of first) for (const [k, W, why, fix] of d2m) {
        combos.push({ id: `${id}-then-${k}`, step: 'D2', wrong: W, over: { D1: `=${X}`, D2: W }, why: `Two things are wrong. First, in next year's dividend: ${why1} Second: ${why}`, fix: `${fix1} ${fix}` });
      }
      for (const [id, X, mode, why, fix] of first) {
        if (mode === 'none') continue;
        if (mode !== 'stop') L.push({ id, step: 'D2', wrong: `=(${X})/(1+${g})`, why: `In next year's dividend: ${why}`, fix: `${fix} ${back}` });
        if (mode !== 'go') L.push({ id: `${id}-stopped`, step: 'D2', wrong: `=${X}`, why: why + stop, fix: fix + stopFix });
      }
      L.push(
        { id: 'no-growth-then-grown', step: 'D2', wrong: `=${P}*${R}*(1+${g})`,
          why: 'Two mistakes: you used the no-growth formula (price times required return), and then grew the dividend one more year instead of going back. With growth, next year\'s dividend is price times (required return − growth), and the dividend just paid is one year earlier.',
          fix: 'Multiply the price by (required return − growth), then divide by (1 + growth).' },
        { id: 'grew-instead-of-back', step: 'D2', wrong: `=D1*(1+${g})`,
          why: 'You multiplied by one plus the growth (one more year forward) instead of dividing (one year back). The dividend just paid is one year BEFORE next year\'s dividend, so you divide by one plus the growth.',
          fix: 'Divide next year\'s dividend by (1 + growth rate).' },
        { id: 'back-two-years', step: 'D2', wrong: `=D1/(1+${g})^2`,
          why: 'You went back two years (divided by one plus the growth twice). Next year\'s dividend is only one year after the dividend just paid.',
          fix: 'Divide next year\'s dividend by (1 + growth rate) once.' },
        { id: 'back-with-r', step: 'D2', wrong: `=D1/(1+${R})`,
          why: 'You divided by one plus the required return. Dividends change from year to year by the growth rate, so the dividend just paid is next year\'s dividend divided by one plus the growth.',
          fix: 'Divide next year\'s dividend by (1 + growth rate).' },
        { id: 'back-with-spread', step: 'D2', wrong: `=D1/(1+${R}-${g})`,
          why: 'You went back one year with the spread (required return minus growth). The dividend grows by the growth rate each year, so going back means dividing by one plus the growth.',
          fix: 'Divide next year\'s dividend by (1 + growth rate).' },
        { id: 'missing-bracket-1g', step: 'D2', wrong: `=D1/1+${g}`,
          why: 'Your number is still next year\'s dividend with the growth rate added to it. To go back one year, divide by the whole (1 + growth), with brackets.',
          fix: 'Put brackets: next year\'s dividend / (1 + growth rate).' },
        { id: 'growth-whole-number', step: 'D2', wrong: `=D1/(1+${g}*100)`,
          why: 'You typed the growth as a whole number (for example 5 instead of 5%), so you divided by a number far too big.',
          fix: 'Use the growth rate cell as it is (it is already a percent).' },
        { id: 'growth-off-money-after', step: 'D2', wrong: `=${P}*${R}/(1+${g})-${g}`,
          why: 'You subtracted the growth rate from a money amount, after dividing. The growth is a rate, so it belongs inside the bracket with the required return: price times (required return − growth).',
          fix: 'First multiply the price by (required return − growth), then divide that by (1 + growth).' },
        { id: 'discount-growth-part-only', step: 'D2', wrong: `=${P}*(${R}-${g}/(1+${g}))`,
          why: 'Your brackets divide only the growth part by (1 + growth). The whole of next year\'s dividend must be divided by (1 + growth).',
          fix: 'Write price times (required return − growth), and divide that whole result by (1 + growth).' },
        { id: 'rounded-d1-typed', step: 'D2', wrong: `=ROUND(D1,1)/(1+${g})`,
          why: 'You typed a rounded value of next year\'s dividend instead of pointing to its cell, so the answer is slightly off.',
          fix: 'Refer to the cell with next year\'s dividend instead of typing its number.' },
        // last: a correct next-year dividend given as the answer (kept last so a more specific step-2 mistake wins)
        { id: 'stopped-at-d1', step: 'D2', wrong: '=D1',
          why: 'Price times (required return − growth) gives NEXT year\'s dividend. The question asks for the dividend just paid, which is one year earlier.',
          fix: 'Divide next year\'s dividend by (1 + growth rate).' },
      );
      L.push(...combos); // after the plain step-back mistakes, so a sheet with a right D1 gets those
      return L;
    }
    const D0 = d.at(/Dividend just paid/);
    // version 2: find the required return from the price, the dividend just paid and growth
    if (d.has(/Dividend growth/)) {
      const g = d.at(/Dividend growth/);
      const noG = ' On top of that you forgot to add the growth rate: the required return is the dividend yield PLUS the growth.';
      return [
        // a mistake in next year's dividend (model D1): named in the student's D1 cell
        { id: 'discounted-d0-d1', step: 'D1', wrong: `=${D0}/(1+${g})`,
          why: 'You went the wrong way in time: you divided the dividend just paid by (1 + growth). Next year\'s dividend is one year LATER, so it is bigger: multiply.',
          fix: 'Multiply the dividend just paid by (1 + growth rate).' },
        { id: 'two-years-d1', step: 'D1', wrong: `=${D0}*(1+${g})^2`,
          why: 'You grew the dividend two years. Next year\'s dividend is only one year after the dividend just paid.',
          fix: 'Multiply the dividend just paid by (1 + growth rate) once.' },
        { id: 'added-growth-d1', step: 'D1', wrong: `=${D0}+${g}`,
          why: 'You added the growth rate to the dividend in money. Growth is a percent of the dividend, so you multiply the dividend by (1 + growth).',
          fix: 'Multiply the dividend just paid by (1 + growth rate).' },
        { id: 'growth-whole-number-d1', step: 'D1', wrong: `=${D0}*(1+${g}*100)`,
          why: 'You typed the growth as a whole number (for example 2.5 instead of 2.5%) when growing the dividend, so the dividend grew far too much.',
          fix: 'Use the growth rate cell as it is (it is already a percent).' },
        { id: 'growth-no-one-d1', step: 'D1', wrong: `=${D0}*${g}`,
          why: 'You left out the 1 in (1 + growth): dividend times growth is only the increase of the dividend, not next year\'s dividend.',
          fix: 'Multiply the dividend just paid by (1 + growth rate).' },
        { id: 'divided-by-dividend', step: 'D2', wrong: `=D1/${D0}+${g}`,
          why: 'You divided next year\'s dividend by the dividend just paid instead of by the share price. The dividend yield is the dividend divided by the price.',
          fix: 'Divide next year\'s dividend by the share price, then add the growth rate.' },
        { id: 'no-brackets-one-formula', step: 'D2', wrong: `=${D0}*1+${g}/${P}+${g}`,
          why: 'The brackets are missing: the spreadsheet multiplies and divides first, so only the growth rate is divided by the price and the dividend is never divided.',
          fix: 'Write dividend just paid × (1 + growth) / price + growth, with the bracket around 1 + growth.' },
        { id: 'r-grown-d1', step: 'D1', wrong: `=${D0}*(1+${D0}/${P})`,
          why: 'You grew the dividend by the dividend yield. The dividend grows by the growth rate.',
          fix: 'Multiply the dividend just paid by (1 + growth rate).' },
        { id: 'yield-one-year-short', step: 'D2', wrong: `=${D0}/${P}+${g}`,
          why: 'Your dividend yield is one year of growth too small. The yield in the Gordon formula is NEXT year\'s dividend (the dividend just paid times (1 + growth)) divided by TODAY\'s price, as it is.',
          fix: 'Divide next year\'s dividend by today\'s price, then add the growth rate.' },
        { id: 'used-d0-minus-g', step: 'D2', wrong: `=${D0}/${P}-${g}`,
          why: 'Two slips: you used the dividend just paid instead of next year\'s dividend (the dividend just paid times (1 + growth)), and you subtracted the growth. From price = next year\'s dividend / (R − g) you get R = next year\'s dividend / price PLUS g.',
          fix: 'Multiply the dividend just paid by (1 + growth), divide by the price, then add the growth rate.' },
        { id: 'no-growth-at-all', step: 'D2', wrong: `=${D0}/${P}`,
          why: 'You used the no-growth formula (dividend divided by price). With growing dividends you need next year\'s dividend, and the required return is the dividend yield plus the growth rate.',
          fix: 'Multiply the dividend just paid by (1 + growth), divide by the price, then add the growth rate.' },
        { id: 'discounted-d0', step: 'D2', wrong: `=${D0}/(1+${g})/${P}+${g}`,
          why: 'You went the wrong way in time: you divided the dividend just paid by (1 + growth). Next year\'s dividend is bigger, so you multiply.',
          fix: 'Multiply the dividend just paid by (1 + growth rate).' },
        { id: 'discounted-d0-no-g', step: 'D2', wrong: `=${D0}/(1+${g})/${P}`,
          why: 'You went the wrong way in time: you divided the dividend just paid by (1 + growth) instead of multiplying.' + noG,
          fix: 'Multiply the dividend just paid by (1 + growth), divide by the price, then add the growth rate.' },
        // compounding gives the same number as a dividend grown two years; with that D1 hit the D2 hit is dropped
        { id: 'compounded', step: 'D2', wrong: `=${D0}*(1+${g})^2/${P}+${g}`, over: { D1: `=${D0}*(1+${g})^2`, D2: `=D1/${P}+${g}` },
          why: 'You compounded the dividend yield and the growth ((1 + yield) times (1 + growth), minus 1). In the Gordon formula they are simply added: required return = dividend yield + growth.',
          fix: 'Write next year\'s dividend / price + growth rate.' },
        { id: 'two-years-no-g', step: 'D2', wrong: `=${D0}*(1+${g})^2/${P}`,
          why: 'You grew the dividend two years; next year\'s dividend is only one year after the dividend just paid.' + noG,
          fix: 'Multiply the dividend just paid by (1 + growth) once, divide by the price, then add the growth rate.' },
        { id: 'forgot-growth', step: 'D2', wrong: `=D1/${P}`,
          why: 'Next year\'s dividend divided by the price is only the dividend yield. Investors also earn the growth of the share, so the required return is the dividend yield plus the growth rate.',
          fix: 'Add the growth rate to next year\'s dividend divided by the price.' },
        { id: 'minus-growth', step: 'D2', wrong: `=D1/${P}-${g}`,
          why: 'You subtracted the growth. From price = next year\'s dividend / (R − g) you get R = next year\'s dividend / price PLUS g.',
          fix: 'Add the growth rate to next year\'s dividend divided by the price.' },
        { id: 'price-inverted', step: 'D2', wrong: `=${P}/D1+${g}`,
          why: 'You divided the price by the dividend. The dividend yield is the dividend divided by the price.',
          fix: 'Divide next year\'s dividend by the price, then add the growth rate.' },
        { id: 'money-growth', step: 'D2', wrong: `=D1/${P}+(D1-${D0})`,
          why: 'You added the increase of the dividend in money instead of the growth rate. The required return adds a rate, the growth rate, to the dividend yield.',
          fix: 'Add the growth rate to next year\'s dividend divided by the price.' },
        { id: 'growth-in-numerator', step: 'D2', wrong: `=(D1+${g})/${P}`,
          why: 'The brackets are wrong: you added the growth rate to the dividend in money and then divided by the price. The growth rate must be added after the division.',
          fix: 'Write next year\'s dividend / price + growth rate.' },
        { id: 'growth-in-denominator', step: 'D2', wrong: `=D1/(${P}+${g})`,
          why: 'The brackets are wrong: you added the growth rate to the price. The growth rate must be added to the result of dividend divided by price.',
          fix: 'Write next year\'s dividend / price + growth rate.' },
        { id: 'yield-rounded', step: 'D2', wrong: `=ROUND(D1/${P},2)+${g}`,
          why: 'You rounded the dividend yield before adding the growth, so the answer is off. Keep full precision in the middle steps.',
          fix: 'Do not round; change only the number format if you want fewer decimals.' },
        { id: 'dividend-as-percent', step: 'D2', wrong: `=${D0}/100+${g}`,
          why: 'You read the dividend in money as if it were a percent yield. The dividend yield is the dividend divided by the share price.',
          fix: 'Grow the dividend one year, divide it by the price, then add the growth rate.' },
      ];
    }
    // version 3: find the growth rate from the price, the dividend just paid and the required return
    const R = d.at(/Required return/);
    return [
      { id: 'used-d0-for-d1', step: 'D1', wrong: `=${R}-${D0}/${P}`,
        why: 'You used the dividend just paid as if it were next year\'s dividend. The Gordon formula uses next year\'s dividend, which is the dividend just paid times (1 + growth), so the growth also appears there.',
        fix: 'Solve price = dividend just paid × (1 + g) / (R − g) for g: g = (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'sign-flipped', step: 'D1', wrong: `=(${D0}-${P}*${R})/(${P}+${D0})`,
        why: 'Your growth has the wrong sign: you subtracted price times required return from the dividend. It must be price times required return minus the dividend.',
        fix: 'Use g = (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'denominator-minus', step: 'D1', wrong: `=(${P}*${R}-${D0})/(${P}-${D0})`,
        why: 'When you collected the growth terms on one side, you subtracted the dividend in the bottom part. Collecting them gives price PLUS dividend.',
        fix: 'Use g = (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'r-plus-yield', step: 'D1', wrong: `=${R}+${D0}/${P}`,
        why: 'You added the dividend yield to the required return. The required return is the dividend yield plus growth, so the growth is what is left after taking the dividend yield off the required return.',
        fix: 'Use g = (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'yield-as-growth', step: 'D1', wrong: `=${D0}/${P}`,
        why: 'You took the dividend yield (dividend divided by price) as the growth rate. The yield is the part of the return paid out as dividend; the growth is the rest of the required return.',
        fix: 'Use g = (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'yield-minus-r', step: 'D1', wrong: `=${D0}/${P}-${R}`,
        why: 'Two slips: you used the dividend just paid as if it were next year\'s dividend, and you subtracted the wrong way round (yield minus required return), so the growth came out negative. The growth is the required return minus the yield, and next year\'s dividend is the dividend just paid times (1 + growth).',
        fix: 'Use g = (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'yield-rounded', step: 'D1', wrong: `=${R}-ROUND(${D0}/${P},2)`,
        why: 'Two slips: you rounded the dividend yield before subtracting it, and you used the dividend just paid as if it were next year\'s dividend (next year\'s dividend is the dividend just paid times (1 + growth), so the growth appears there too).',
        fix: 'Use g = (price × R − dividend just paid) / (price + dividend just paid), with the full numbers.' },
      { id: 'numerator-plus', step: 'D1', wrong: `=(${P}*${R}+${D0})/(${P}+${D0})`,
        why: 'Sign slip in the top part: you added the dividend. From price × (R − g) = dividend just paid × (1 + g) you get price × R − dividend just paid on top.',
        fix: 'Use g = (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'denominator-r', step: 'D1', wrong: `=(${P}*${R}-${D0})/(${P}+${R})`,
        why: 'Wrong cell in the bottom part: you added the required return to the price. Collecting the growth terms gives price PLUS the dividend just paid.',
        fix: 'Use g = (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'r-not-times-price', step: 'D1', wrong: `=(${R}-${D0})/(${P}+${D0})`,
        why: 'In the top part you subtracted the dividend (money) from the required return (a rate). The required return must first be multiplied by the price.',
        fix: 'Use g = (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'brackets-denominator', step: 'D1', wrong: `=(${P}*${R}-${D0})/${P}+${D0}`,
        why: 'The bracket around the bottom part is missing: the spreadsheet divides by the price only and then adds the dividend.',
        fix: 'Put brackets around price + dividend: (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'no-brackets', step: 'D1', wrong: `=${P}*${R}-${D0}/(${P}+${D0})`,
        why: 'The bracket around the top part is missing: the spreadsheet divides only the dividend by the bottom part.',
        fix: 'Put brackets around the top part: (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'd0-grown-by-r', step: 'D1', wrong: `=(${P}*${R}-${D0}*(1+${R}))/(${P}+${D0}*(1+${R}))`,
        why: 'You grew the dividend with the required return first and then used that in the formula. The formula g = (price × R − dividend just paid) / (price + dividend just paid) already uses the dividend just paid as it is.',
        fix: 'Use the dividend just paid directly: g = (price × R − dividend just paid) / (price + dividend just paid).' },
      { id: 'grown-by-r-plus', step: 'D1', wrong: `=${R}+${D0}*(1+${R})/${P}`,
        why: 'Two slips: you grew the dividend with the required return instead of the growth rate, and you added the dividend yield to the required return instead of subtracting it. Solving price = dividend just paid × (1 + g) / (R − g) for g gives the formula below.',
        fix: 'Use g = (price × R − dividend just paid) / (price + dividend just paid).' },
    ];
  },
  'pull-to-par': function lib(ex, d, ref) {
    const face = d.at(/Face value/), cpn = d.at(/Coupon rate/), ytm = d.at(/YTM/), n = d.at(/Years to maturity/), t = d.at(/Years from now/);
    return [
      // D1 yearly coupon
      { id: 'coupon-rate-as-money', step: 'D1', wrong: `=${cpn}`,
        why: 'You used the coupon rate itself as the coupon. The coupon is money: the coupon rate is a percent of the face value, so it must be multiplied by the face value.',
        fix: 'Compute the yearly coupon as the face value times the coupon rate.' },
      // D2 price today
      { id: 'perpetuity-today', step: 'D2', wrong: `=D1/${ytm}`,
        why: 'You divided the coupon by the yield, which is the price of a bond that pays coupons forever. This bond stops paying after a fixed number of years and then repays its face value.',
        fix: 'Count only the coupons up to maturity, plus the face value, each brought back to today with the yield.' },
      { id: 'simple-disc-today', step: 'D2', wrong: `=(D1*${n}+${face})/(1+${ytm}*${n})`,
        why: 'You added up all the coupons and the face value and divided once by (1 + yield × years). That is simple interest. Each payment must be discounted with compound interest for its own year.',
        fix: 'Discount every payment with the yield for its own number of years, with compound interest.' },
      { id: 'coupon-rate-as-yield-today', step: 'D2', wrong: `=-PV(${cpn},${n},D1,${face})`,
        why: 'Your price today is exactly the face value. That happens when you discount with the coupon rate instead of the yield, or simply take the face value. A bond is only worth its face value when its coupon rate equals the yield (YTM); here they differ.',
        fix: 'Use the yield to maturity as the discount rate, over the years to maturity.' },
      { id: 'face-not-discounted-today', step: 'D2', wrong: `=-PV(${ytm},${n},D1)+${face}`,
        why: 'You added the face value at full size. The face value is only repaid at maturity, so it must be discounted like the coupons.',
        fix: 'Bring the face value back to today over the years to maturity before you add it.' },
      { id: 'no-face-today', step: 'D2', wrong: `=-PV(${ytm},${n},D1)`,
        why: 'You left the face value out, so only the coupons are counted. The bond also repays its face value at maturity.',
        fix: 'Bring the face value back to today too, and add it to the value of the coupons.' },
      { id: 'one-coupon-today', step: 'D2', wrong: `=-PV(${ytm},${n},0,${face})+D1`,
        why: 'You counted just one coupon. The bond pays a coupon every year until maturity, and all of them must be discounted.',
        fix: 'Bring the coupon of every year back to today, not only one, and add the value of the face value.' },
      { id: 'coupons-not-discounted-today', step: 'D2', wrong: `=-PV(${ytm},${n},0,${face})+D1*${n}`,
        why: 'You discounted only the face value and added all the coupons at full size. Coupons paid in later years are worth less today, so they must be discounted too.',
        fix: 'Bring the coupon of every year back to today before you add it.' },
      { id: 'extra-coupon-today', step: 'D2', wrong: `=-PV(${ytm},${n},D1,${face})+D1`,
        why: 'You added one coupon on top of the price. The price already counts every coupon, including the first one, so that coupon is counted twice.',
        fix: 'The value today of the coupons and the face value is already the price. Do not add a coupon.' },
      { id: 'years-left-as-today', step: 'D2', wrong: `=-PV(${ytm},${n}-${t},D1,${face})`,
        why: 'For the price today you used the years left at the later date. Today the bond still has its full years to maturity.',
        fix: 'Use the years to maturity as the number of periods for the price today.' },
      { id: 'pv-sign-today', step: 'D2', wrong: `=PV(${ytm},${n},D1,${face})`,
        why: 'PV gives a negative number when the payments are positive (it shows what you must pay). Without the minus sign the price is negative.',
        fix: 'The price must be positive. If you use PV, put a minus sign in front of it.' },
      { id: 'coupon-percent-whole', step: 'D2', wrong: `=-PV(${ytm},${n},${cpn}*100,${face})`,
        why: 'You typed the coupon rate as the coupon (for example 5 instead of 5% of the face value). The coupon is the face value times the coupon rate.',
        fix: 'Yearly coupon = face value times the coupon rate, as an amount of money.' },
      // D3 years left
      { id: 'years-from-now-as-left', step: 'D3', wrong: `=${t}`,
        why: 'You used the years from now as the years left. At that later date the bond has the years to maturity minus the years that have passed still to run.',
        fix: 'Compute the years left as years to maturity minus years from now.' },
      // D4 price at the later date
      { id: 'perpetuity-later', step: 'D4', wrong: `=D1/${ytm}`,
        why: 'You divided the coupon by the yield, which is the price of a bond that pays coupons forever. At the later date the bond still ends after the years left and repays its face value.',
        fix: 'Count only the coupons that are still to come, plus the face value, each discounted with the yield.' },
      { id: 'coupon-rate-as-yield-later', step: 'D4', wrong: `=-PV(${cpn},D3,D1,${face})`,
        why: 'Your price at the later date is exactly the face value. That happens when you discount with the coupon rate instead of the yield, or simply take the face value. While the coupon rate and the yield differ, the price stays above or below face value until maturity.',
        fix: 'Use the yield to maturity as the discount rate, over the years left.' },
      { id: 'years-from-now-in-pv', step: 'D4', wrong: `=-PV(${ytm},${t},D1,${face})`,
        why: 'You discounted over the years from now. At that later date the bond still has the years to maturity minus the years from now to run.',
        fix: 'Use years to maturity minus years from now as the number of periods.' },
      { id: 'years-from-now-typed', step: 'D4', wrong: `=-PV(${ytm},${d.raw[t]},D1,${face})`,
        why: 'You discounted over the years from now. At that later date the bond still has the years to maturity minus the years from now to run.',
        fix: 'Use years to maturity minus years from now as the number of periods.' },
      { id: 'grow-price-compound', step: 'D4', wrong: `=D2*(1+${ytm})^${t}`,
        why: 'You grew today\'s price with interest. But the bond pays coupons along the way, so its price does not grow at the yield. The price at a later date is the value of the payments still to come.',
        fix: 'Price the bond again: discount the coupons still to come and the face value with the yield, over the years left at that date.' },
      { id: 'grow-price-simple', step: 'D4', wrong: `=D2*(1+${ytm}*${t})`,
        why: 'You grew today\'s price with simple interest. The price at a later date is not today\'s price moved forward; it is the value of the coupons and face value still to come.',
        fix: 'Price the bond again: discount the coupons still to come and the face value with the yield, over the years left at that date.' },
      { id: 'price-plus-coupons', step: 'D4', wrong: `=D2+D1*${t}`,
        why: 'You added the coupons of the years that passed to today\'s price. Coupons already paid out belong to the owner, not to the bond; the later price is the value of the payments still to come.',
        fix: 'Price the bond again: discount the coupons still to come and the face value with the yield, over the years left at that date.' },
      { id: 'price-minus-coupons', step: 'D4', wrong: `=D2-D1*${t}`,
        why: 'You took the coupons of the years that passed off today\'s price. That does not give the later price; the later price is the value of the coupons and face value still to come.',
        fix: 'Price the bond again: discount the coupons still to come and the face value with the yield, over the years left at that date.' },
      { id: 'later-same-as-today', step: 'D4', wrong: '=D2',
        why: 'You used today\'s price again. As time passes the bond has fewer years left, and its price moves towards face value, so it must be priced again.',
        fix: 'Discount with the yield over the years left at the later date, not over all the years from today.' },
      { id: 'no-face-later', step: 'D4', wrong: `=-PV(${ytm},D3,D1)`,
        why: 'You left the face value out, so only the coupons are counted. The bond also repays its face value at maturity.',
        fix: 'Bring the face value back to today too, and add it to the value of the coupons.' },
      { id: 'extra-discount-later', step: 'D4', wrong: `=-PV(${ytm},D3,D1,${face})/(1+${ytm})`,
        why: 'You divided the price by (1 + yield) once more. It already was the value at that later date, so this discounts it a year too far.',
        fix: 'The value of the coupons and the face value at that date is already the price. Do not divide it again.' },
      { id: 'years-left-minus-twice', step: 'D4', wrong: `=-PV(${ytm},${n}-2*${t},D1,${face})`,
        why: 'You took the years from now off twice. The years left at the later date are the years to maturity minus the years from now, only once.',
        fix: 'Use years to maturity minus years from now as the number of periods.' },
      { id: 'rate-nper-swapped-later', step: 'D4', wrong: `=-PV(D3,${ytm},D1,${face})`,
        why: 'You swapped the rate and the number of years in PV. PV needs the rate first and the number of periods second.',
        fix: 'Use the yield as the rate, and the years left as the number of periods.' },
      // D5 one year before maturity
      { id: 'coupon-not-discounted-last', step: 'D5', wrong: `=D1+${face}/(1+${ytm})`,
        why: 'You discounted only the face value. The last coupon is paid at the same time as the face value, one year from then, so it must be discounted too.',
        fix: 'Put the coupon and the face value together in brackets, then divide by (1 + yield).' },
      { id: 'face-not-discounted-last', step: 'D5', wrong: `=D1/(1+${ytm})+${face}`,
        why: 'You discounted only the coupon. The face value is paid at the same time as the last coupon, one year from then, so it must be discounted too.',
        fix: 'Put the coupon and the face value together in brackets, then divide by (1 + yield).' },
      { id: 'no-last-coupon', step: 'D5', wrong: `=${face}/(1+${ytm})`,
        why: 'You discounted only the face value and forgot the last coupon. At maturity the bond pays its last coupon together with the face value.',
        fix: 'Add the coupon to the face value before you divide by (1 + yield).' },
      { id: 'not-discounted-last', step: 'D5', wrong: `=D1+${face}`,
        why: 'You added the last coupon and the face value but did not discount them. They are paid one year later, so they are worth less one year before maturity.',
        fix: 'Divide (coupon + face value) by (1 + yield).' },
      { id: 'pv-years-minus-one', step: 'D5', wrong: `=-PV(${ytm},${n}-1,D1,${face})`,
        why: 'You priced the bond with the years to maturity minus one, which is its price one year from now. One year before maturity only one year, with one last coupon, is left.',
        fix: 'Discount the last coupon plus the face value for just one year: (coupon + face value) / (1 + yield).' },
      { id: 'price-today-as-face', step: 'D5', wrong: `=(D1+D2)/(1+${ytm})`,
        why: 'You used today\'s price where the face value belongs. At maturity the bond repays its face value, not a market price.',
        fix: 'Use the face value: (coupon + face value) / (1 + yield).' },
      { id: 'later-price-as-face', step: 'D5', wrong: `=(D1+D4)/(1+${ytm})`,
        why: 'You used the price at the later date where the face value belongs. At maturity the bond repays its face value, not a market price.',
        fix: 'Use the face value: (coupon + face value) / (1 + yield).' },
      { id: 'discount-twice-last', step: 'D5', wrong: `=(D1+${face})/(1+${ytm})^2`,
        why: 'You discounted two years. One year before maturity the last payment is only one year away.',
        fix: 'Divide by (1 + yield) only once.' },
      { id: 'yield-not-plus-one-last', step: 'D5', wrong: `=(D1+${face})/${ytm}`,
        why: 'You divided by the yield instead of by (1 + yield). Discounting one year means dividing by 1 plus the rate.',
        fix: 'Divide by (1 + yield).' },
      { id: 'coupon-rate-as-yield-last', step: 'D5', wrong: `=(D1+${face})/(1+${cpn})`,
        why: 'Your price one year before maturity is exactly the face value. That happens when you discount with the coupon rate instead of the yield, or simply take the face value. The last coupon plus the face value must be discounted one year at the yield (YTM).',
        fix: 'Divide (last coupon + face value) by (1 + yield).' },
      { id: 'brackets-last', step: 'D5', wrong: `=(D1+${face})/1+${ytm}`,
        why: 'Your number is the last payment itself: it is not brought back one year. Divide it by the whole (1 + yield), with brackets.',
        fix: 'Write the bottom part in brackets: /(1 + yield).' },
    ];
  },
  'two-stage': function lib(ex, d, ref) {
    const D0 = d.at(/Dividend just paid/), g1 = d.at(/Growth years/), T = d.at(/Years of fast/), g2 = d.at(/Growth after/), R = d.at(/Required return/);
    const y = +d.raw[T], Dy = `D${y}`, all = `D1:D${y}`;
    const L = [];
    const add = (e) => { if (ref.cells[e.step] !== undefined) L.push(e); };
    // the fast-growth dividends
    add({ id: 'brackets-growth', step: 'D1', wrong: `=${D0}*1+${g1}`,
      why: 'Your number is the old dividend plus the growth rate itself. The growth is a percent of the dividend, so multiply the dividend by the whole (1 + growth), with brackets.',
      fix: 'Write the dividend times (1 + fast growth rate), with the brackets.' });
    add({ id: 'growth-percent-whole', step: 'D1', wrong: `=${D0}*(1+${g1}*100)`,
      why: 'You typed the growth rate as a whole number (for example 20 instead of 20%), so the dividend becomes far too big.',
      fix: 'Use the growth cell as it is (it is already a percent).' });
    if (y >= 2) add({ id: 'fast-growth-too-short', step: Dy, wrong: `=D${y - 1}*(1+${g2})`,
      why: 'You started the slow growth one year too early: the dividend of the last fast year must still grow at the fast rate. Only the dividend of the year after the fast years grows at the slow rate.',
      fix: 'Grow every dividend of the fast years with the fast growth rate.' });
    // E1 the first slow-growth dividend
    const gd = `=E1/(${R}-${g2})`;
    add({ id: 'next-div-fast-growth', step: 'E2', over: { E1: `=${Dy}*(1+${g1})`, E2: gd }, wrong: `=${Dy}*(1+${g1})/(${R}-${g2})`,
      why: 'You grew the first dividend after the fast years with the fast growth rate. From that year on the dividend grows with the slow rate.',
      fix: 'Multiply the last fast-growth dividend by (1 + slow growth rate).' });
    add({ id: 'next-div-grown-twice', step: 'E2', over: { E1: `=${Dy}*(1+${g2})^2`, E2: gd }, wrong: `=${Dy}*(1+${g2})^2/(${R}-${g2})`,
      why: 'You grew the dividend by the slow growth rate twice. The first dividend after the fast years is just one year of slow growth after the last fast dividend.',
      fix: 'Multiply the last fast-growth dividend by (1 + slow growth rate) once.' });
    add({ id: 'simple-growth', step: 'E2', over: { E1: `=${D0}*(1+${g1}*${T})*(1+${g2})`, E2: gd }, wrong: `=${D0}*(1+${g1}*${T})*(1+${g2})/(${R}-${g2})`,
      why: 'You grew the dividend with simple growth (rate × years). Dividends grow on top of last year\'s dividend, so growth is compound: (1 + rate) to the power of the years.',
      fix: 'Grow the dividend by (1 + fast growth) once for every fast year, or use ^ with the number of years.' });
    add({ id: 'average-growth', step: 'E2', over: { E1: `=${D0}*(1+AVERAGE(${g1},${g2}))^${T}*(1+${g2})`, E2: gd }, wrong: `=${D0}*(1+AVERAGE(${g1},${g2}))^${T}*(1+${g2})/(${R}-${g2})`,
      why: 'You used the average of the two growth rates. In the fast years the dividend grows at the fast rate only; the slow rate starts after them. Averaging mixes the two stages.',
      fix: 'Grow the dividend at the fast rate for the fast years, then once at the slow rate.' });
    if (y >= 2) add({ id: 'one-year-short', step: 'E2', over: { E1: `=D${y - 1}*(1+${g2})`, E2: gd }, wrong: `=D${y - 1}*(1+${g2})/(${R}-${g2})`,
      why: 'You started the slow growth from the dividend one year too early, so the last fast year of growth is missing. The first slow-growth dividend comes one year after the last fast-growth dividend.',
      fix: 'Multiply the dividend of the last fast year by (1 + slow growth rate).' });
    // E2 price at the end of the fast years
    add({ id: 'no-next-dividend', step: 'E2', wrong: `=${Dy}/(${R}-${g2})`,
      why: 'You divided the last fast-growth dividend by (required return − growth). The growing-perpetuity formula needs the NEXT dividend, one year of slow growth later.',
      fix: 'First grow the last fast dividend by (1 + slow growth), then divide by (required return − slow growth).' });
    add({ id: 'gordon-from-d0', step: 'E2', wrong: `=${D0}*(1+${g2})/(${R}-${g2})`,
      why: 'You put the dividend just paid, grown only at the slow rate, into the growth formula, so the fast-growth years are left out. The price at the end of the fast years needs the dividend of the year after them, which is much larger after the fast growth.',
      fix: 'Use the first dividend after the fast years: last fast dividend × (1 + slow growth).' });
    add({ id: 'gordon-today-grown', step: 'E2', wrong: `=${D0}*(1+${g2})/(${R}-${g2})*(1+${R})^${T}`,
      why: 'You used (1 + required return) to the power of the fast years to move forward in time. The required return is only for discounting. During the fast years the dividend grows with the fast growth rate, and the price at the end of them comes from the dividend of the year after.',
      fix: 'Grow the dividend at the fast rate for the fast years and once at the slow rate, then divide by (required return − slow growth).' });
    add({ id: 'no-minus-g', step: 'E2', wrong: `=E1/${R}`,
      why: 'You divided by the required return alone. For a dividend that keeps growing, the formula divides by (required return − growth).',
      fix: 'Divide by (required return − slow growth rate).' });
    add({ id: 'plus-g', step: 'E2', wrong: `=E1/(${R}+${g2})`,
      why: 'You added the growth rate in the bottom part. The growing-perpetuity formula takes the growth off the required return.',
      fix: 'Divide by (required return − slow growth rate).' });
    add({ id: 'brackets-gordon', step: 'E2', wrong: `=E1/${R}-${g2}`,
      why: 'You divided by the required return alone, so the growth of the dividends is not in your price. The growth must be taken off the required return first, in brackets, and then you divide.',
      fix: 'Write the bottom part in brackets: /(required return − slow growth).' });
    add({ id: 'fast-g-in-gordon', step: 'E2', wrong: `=E1/(${R}-${g1})`,
      why: 'You used the fast growth rate in the bottom part. The formula is for the years after the fast growth, so it needs the slow growth rate.',
      fix: 'Divide by (required return − slow growth rate).' });
    add({ id: 'cum-dividend', step: 'E2', wrong: `=${Dy}+E1/(${R}-${g2})`,
      why: 'You added the last fast-growth dividend into the price at the end of the fast years. That dividend is already counted with the other dividends, so it is now counted twice.',
      fix: 'The price at the end of the fast years is only the next dividend divided by (required return − slow growth).' });
    // E3 present value of the fast-growth dividends
    add({ id: 'no-discount-divs', step: 'E3', wrong: `=SUM(${all})`,
      why: 'You added up the dividends without discounting them. Money paid in later years is worth less today, so each dividend must be discounted.',
      fix: 'Use NPV with the required return on the dividends of the fast years.' });
    add({ id: 'annuity-divs', step: 'E3', wrong: `=PV(${R},${T},-D1)`,
      why: 'You treated the dividends as the same amount every year (an annuity). They grow fast every year, so each one must be discounted on its own.',
      fix: 'Use NPV with the required return on the list of the growing dividends.' });
    add({ id: 'growth-as-rate', step: 'E3', wrong: `=NPV(${g1},${all})`,
      why: 'You discounted with the growth rate. Dividends grow with the growth rate but are discounted with the required return.',
      fix: 'Put the required return as the rate in NPV.' });
    add({ id: 'shifted-divs', step: 'E3', wrong: `=NPV(${R},${all})*(1+${g1})`,
      why: 'Your dividends are one year too late: you used the dividends from year 2 to one year past the fast years (the same as growing the whole sum once more by the fast rate). The price today needs the dividends of year 1 up to the last fast year.',
      fix: 'Use NPV on the dividends of year 1 to the last fast year, without growing the result.' });
    add({ id: 'next-div-no-gordon', step: 'E4', over: { E2: '=E1', E4: `=E3+E2/(1+${R})^${T}` }, wrong: `=E3+E1/(1+${R})^${T}`,
      why: 'You used the first dividend after the fast years in place of the share price at the end of the fast years. That price is the value of all dividends from then on, forever: next dividend divided by (required return − slow growth).',
      fix: 'Compute the later price with the growth formula first, then discount it back to today.' });
    add({ id: 'extra-next-div', step: 'E3', wrong: `=NPV(${R},${all},E1)`,
      why: 'You put the first dividend after the fast years into the NPV. That dividend is already inside the price at the end of the fast years, so it is counted twice.',
      fix: 'Use the dividends of years 1 to the last fast year only.' });
    add({ id: 'd0-in-npv', step: 'E3', wrong: `=NPV(${R},${D0},${all})`,
      why: 'You put the dividend just paid into NPV as the first payment. That dividend is already paid and does not belong to a new buyer, and it shifts every dividend one year later.',
      fix: 'Start NPV with the year 1 dividend.' });
    add({ id: 'd0-in-npv-today', step: 'E4', over: { E3: `=NPV(${R},${D0},${all})`, E4: `=E3+E2/(1+${R})^${T}` }, wrong: `=NPV(${R},${D0},${all})+E2/(1+${R})^${T}`,
      why: 'In the price today you put the dividend just paid into NPV as the first payment. That dividend is already paid and does not belong to a new buyer, and it shifts every dividend one year later.',
      fix: 'Start NPV with the year 1 dividend and end it with the last fast-year dividend.' });
    add({ id: 'extra-next-div-today', step: 'E4', over: { E3: `=NPV(${R},${all},E1)`, E4: `=E3+E2/(1+${R})^${T}` }, wrong: `=NPV(${R},${all},E1)+E2/(1+${R})^${T}`,
      why: 'In the price today your NPV also takes the first dividend after the fast years. That dividend is already inside the later price, so it is counted twice.',
      fix: 'Put only the dividends of year 1 to the last fast year into NPV.' });
    add({ id: 'd0-added', step: 'E3', wrong: `=${D0}+NPV(${R},${all})`,
      why: 'You added the dividend just paid. A buyer today does not get that dividend; it was already paid.',
      fix: 'Count only the dividends from year 1 on.' });
    if (y >= 2) add({ id: 'last-div-missing', step: 'E3', wrong: `=NPV(${R},D1:D${y - 1})`,
      why: 'Your NPV stops one year early, so the dividend of the last fast year is missing. That dividend is not part of the later price, so it must be in this sum.',
      fix: 'Use the dividends of years 1 to the last fast year.' });
    if (y >= 2) add({ id: 'last-div-one-year', step: 'E3', wrong: `=NPV(${R},D1:D${y - 1})+${Dy}/(1+${R})`,
      why: 'You discounted the dividend of the last fast year for only one year. Each dividend must be discounted for the number of years until it is paid.',
      fix: 'Use NPV on all the fast-year dividends; it discounts each one for its own year.' });
    // E4 price today
    const simple = {};
    let s = '=';
    for (let k = 1; k <= y; k++) s += `${k > 1 ? '+' : ''}D${k}/(1+${k}*${R})`;
    simple.E3 = s; simple.E4 = `=E3+E2/(1+${T}*${R})`;
    add({ id: 'simple-disc', step: 'E4', over: simple, wrong: simple.E4,
      why: 'You discounted with simple interest: divided by (1 + years × rate). Discounting is compound, so for each year you divide by (1 + rate) to the power of the years.',
      fix: 'Divide by (1 + required return)^years, or use NPV for the dividends.' });
    add({ id: 'simple-disc-price', step: 'E4', wrong: `=E3+E2/(1+${T}*${R})`,
      why: 'You discounted the later price with simple interest: divided by (1 + years × rate). Discounting is compound: divide by (1 + rate) to the power of the years.',
      fix: 'Divide the later price by (1 + required return)^(number of fast years).' });
    add({ id: 'price-not-discounted', step: 'E4', wrong: '=E3+E2',
      why: 'You added the later price without discounting it. It is a price at the end of the fast years, so it must be brought back to today.',
      fix: 'Divide the later price by (1 + required return)^(number of fast years).' });
    add({ id: 'no-dividends', step: 'E4', wrong: `=E2/(1+${R})^${T}`,
      why: 'You only discounted the later price and forgot the dividends of the fast years. A buyer today also gets those dividends.',
      fix: 'Add the present value of the fast-year dividends.' });
    add({ id: 'one-stage-gordon', step: 'E4', wrong: `=${D0}*(1+${g2})/(${R}-${g2})`,
      why: 'You used the one-stage growth formula with the slow growth from today. That ignores the fast-growth years, when dividends grow much faster.',
      fix: 'Value the fast years dividend by dividend, add the later price discounted back to today.' });
    add({ id: 'zero-growth-perp', step: 'E4', wrong: `=${D0}/${R}`,
      why: 'You divided the dividend just paid by the required return, as if dividends never grew. Here dividends grow, first fast and then slowly.',
      fix: 'Add the present value of the fast-year dividends and the later price discounted back to today.' });
    add({ id: 'growth-as-disc-rate', step: 'E4', wrong: `=E3+E2/(1+${g2})^${T}`,
      why: 'You discounted the later price with the growth rate. Discounting always uses the required return.',
      fix: 'Divide the later price by (1 + required return)^(number of fast years).' });
    add({ id: 'd0-discounted', step: 'E4', wrong: `=E3+${D0}/(1+${R})^${T}`,
      why: 'You discounted the dividend just paid instead of the later price. The amount at the end of the fast years is the share price at that time.',
      fix: 'Discount the price at the end of the fast years.' });
    add({ id: 'one-year-too-few', step: 'E4', wrong: `=E3+E2/(1+${R})^(${T}-1)`,
      why: 'You discounted the later price one year too few. The price is at the end of the last fast year, so it is that many years away.',
      fix: 'Use the number of fast years as the power.' });
    add({ id: 'one-year-too-many', step: 'E4', wrong: `=E3+E2/(1+${R})^(${T}+1)`,
      why: 'You discounted the later price one year too many. The price is at the end of the last fast year, not one year after it.',
      fix: 'Use the number of fast years as the power.' });
    add({ id: 'price-one-year-only', step: 'E4', wrong: `=E3+E2/(1+${R})`,
      why: 'You discounted the later price for only one year. It is at the end of the last fast year, so it must be discounted for all the fast years.',
      fix: 'Divide the later price by (1 + required return)^(number of fast years).' });
    add({ id: 'extra-year-total', step: 'E4', wrong: `=(E3+E2/(1+${R})^${T})/(1+${R})`,
      why: 'You divided the whole price by (1 + required return) once more. The dividends and the later price are already brought back to today.',
      fix: 'Do not divide the total again.' });
    add({ id: 'grow-after-discount', step: 'E4', wrong: `=E3+E2/(1+${R})^${T}*(1+${g2})`,
      why: 'You multiplied the discounted later price by (1 + growth). The growth is already inside the later price; after discounting nothing more is needed.',
      fix: 'Only divide the later price by (1 + required return)^years.' });
    add({ id: 'all-discounted-full', step: 'E4', wrong: `=(E2+E3)/(1+${R})^${T}`,
      why: 'You added the present value of the dividends to the later price and then discounted the total. The dividends were already discounted, so they are discounted twice.',
      fix: 'Discount only the later price, then add the present value of the dividends.' });
    add({ id: 'all-summed-discounted', step: 'E4', wrong: `=(SUM(${all})+E2)/(1+${R})^${T}`,
      why: 'You added all dividends and the later price and discounted the sum for all the fast years. The early dividends come sooner, so they must be discounted for fewer years.',
      fix: 'Discount each dividend for its own year (NPV) and the later price for all the fast years.' });
    add({ id: 'minus-dividends', step: 'E4', wrong: `=E2/(1+${R})^${T}-E3`,
      why: 'You took the dividends off. The buyer gets those dividends, so they add to the value of the share.',
      fix: 'Add the present value of the dividends to the discounted later price.' });
    add({ id: 'rate-percent-whole', step: 'E4', wrong: `=E3+E2/(1+${R}*100)^${T}`,
      why: 'You typed the required return as a whole number (for example 7.5 instead of 7.5%), so the discount is far too big.',
      fix: 'Use the required return cell as it is (it is already a percent).' });
    add({ id: 'brackets-disc', step: 'E4', wrong: `=E3+E2/1+${R}^${T}`,
      why: 'The later price is not brought back to today: it is in your number at its full amount. Divide it by the whole (1 + required return), with brackets, once for every year.',
      fix: 'Write /(1 + required return)^years with the brackets.' });
    return L;
  },
  'changing-r': function lib(ex, d, ref) {
    const d0 = d.at(/Dividend just paid/), g = d.at(/Dividend growth/);
    const r13 = d.at(/years 1-3/), r46 = d.at(/years 4-6/), rA = d.at(/after year 6/);
    return [
      // dividends
      { id: 'no-first-growth', step: 'D1', wrong: `=${d0}`,
        why: 'You used the dividend just paid as a future dividend without growing it. The year 1 dividend is already one year of growth after the dividend just paid, and each later year grows once more.',
        fix: 'Multiply the dividend just paid by (1 + growth) for year 1, and each dividend by (1 + growth) for the next year.' },
      { id: 'growth-percent-whole', step: 'D1', wrong: `=${d0}*(1+${g}*100)`,
        why: 'You typed the growth rate as a whole number (for example 5.5 instead of 5.5%), so every dividend and price is far too big.',
        fix: 'Use the growth cell as it is (it is already a percent).' },
      // D8 price at year 6
      { id: 'no-minus-g', step: 'D8', wrong: `=D7/${rA}`,
        why: 'You divided by the required return alone. For a dividend that keeps growing, the formula divides by (required return − growth).',
        fix: 'Divide by (rate after year 6 − growth).' },
      { id: 'plus-g', step: 'D8', wrong: `=D7/(${rA}+${g})`,
        why: 'You added the growth rate in the bottom part. The growing-perpetuity formula takes the growth off the required return.',
        fix: 'Divide by (rate after year 6 − growth).' },
      { id: 'negative-price', step: 'D8', wrong: `=-D7/(${rA}-${g})`,
        why: 'You put a minus sign in front, so the price is negative. A share price is a positive amount.',
        fix: 'Remove the minus sign: year 7 dividend / (rate after year 6 − growth).' },
      { id: 'year6-div', step: 'D8', wrong: `=D6/(${rA}-${g})`,
        why: 'Your dividend has one year of growth too few: it is as big as the dividend of year 6. The price at year 6 is the value of the dividends from year 7 on, so the formula needs the year 7 dividend.',
        fix: 'Divide the year 7 dividend by (rate after year 6 − growth).' },
      { id: 'd0-in-gordon', step: 'D8', wrong: `=${d0}/(${rA}-${g})`,
        why: 'Your year 6 price is built on the dividend just paid, without growth. The price at year 6 needs the year 7 dividend, which has grown for seven years.',
        fix: 'Divide the year 7 dividend by (rate after year 6 − growth).' },
      { id: 'grown-twice', step: 'D8', wrong: `=D7*(1+${g})/(${rA}-${g})`,
        why: 'You grew the year 7 dividend once more. The formula for the price at year 6 uses the year 7 dividend as it is.',
        fix: 'Divide the year 7 dividend by (rate after year 6 − growth), without growing it again.' },
      { id: 'avg-rate-gordon', step: 'D8', wrong: `=D7/(AVERAGE(${r13},${r46},${rA})-${g})`,
        why: 'You used the average of the three required returns. Each period has its own required return; the price at year 6 is about the years after year 6, so it uses only the rate after year 6.',
        fix: 'Use the rate after year 6 here, the rate for years 4 to 6 for the year 3 price and the rate for years 1 to 3 for today.' },
      { id: 'year6-div-no-g-rate13', step: 'D8', wrong: `=D6/${r13}`,
        why: 'You divided the year 6 dividend by the rate for years 1 to 3. The price at year 6 is the year 7 dividend divided by (rate after year 6 − growth): it needs the next dividend, the rate for the years after year 6, and the growth taken off.',
        fix: 'Divide the year 7 dividend by (rate after year 6 − growth).' },
      { id: 'rate-46-in-gordon', step: 'D8', wrong: `=D7/(${r46}-${g})`,
        why: 'You used the rate for years 4 to 6. The price at year 6 is the value of the dividends after year 6, so it uses the rate after year 6.',
        fix: 'Divide by (rate after year 6 − growth).' },
      { id: 'rate-13-in-gordon', step: 'D8', wrong: `=D7/(${r13}-${g})`,
        why: 'You used the rate for years 1 to 3. The price at year 6 is the value of the dividends after year 6, so it uses the rate after year 6.',
        fix: 'Divide by (rate after year 6 − growth).' },
      // D9 price at year 3
      { id: 'no-discount-y3', step: 'D9', wrong: '=D4+D5+D6+D8',
        why: 'You added the dividends and the year 6 price without discounting them. They come later than year 3, so they are worth less at year 3.',
        fix: 'Use NPV with the rate for years 4 to 6 on the year 4, 5 and 6 payments.' },
      { id: 'compound-forward-y3', step: 'D9', wrong: `=D4*(1+${r46})+D5*(1+${r46})^2+(D6+D8)*(1+${r46})^3`,
        why: 'You multiplied by (1 + rate), which moves money forward in time. To find the value at year 3 of later payments, you must divide by (1 + rate) for each year.',
        fix: 'Use NPV with the rate for years 4 to 6, or divide each payment by (1 + rate)^years.' },
      { id: 'gordon-y3', step: 'D9', wrong: `=D4/(${r46}-${g})`,
        why: 'You used the growth formula with the rate for years 4 to 6 as if that rate held forever. It only holds for three years; after year 6 the rate changes, which the year 6 price takes care of.',
        fix: 'Discount the year 4 to 6 dividends and the year 6 price with the rate for years 4 to 6.' },
      { id: 'price6-not-discounted', step: 'D9', wrong: `=NPV(${r46},D4,D5,D6)+D8`,
        why: 'You added the year 6 price without discounting it. It is paid at year 6, so it must be brought back three years to year 3, like the year 6 dividend.',
        fix: 'Put the year 6 price together with the year 6 dividend inside NPV: NPV(rate, dividend of year 4, dividend of year 5, dividend of year 6 + year 6 price).' },
      { id: 'price6-missing', step: 'D9', wrong: `=NPV(${r46},D4,D5,D6)`,
        why: 'You left out the year 6 price. The owner at year 3 gets the dividends of years 4 to 6 and can then sell the share at the year 6 price.',
        fix: 'Add the year 6 price to the year 6 dividend inside NPV.' },
      { id: 'div6-missing', step: 'D9', wrong: `=NPV(${r46},D4,D5,D8)`,
        why: 'You put the year 6 price in place of the year 6 dividend. At year 6 the owner gets both the dividend and the price.',
        fix: 'Use dividend of year 6 + year 6 price as the last payment in NPV.' },
      { id: 'div5-missing', step: 'D9', wrong: `=NPV(${r46},D4,D6+D8)`,
        why: 'You left out the year 5 dividend. NPV takes the payments in order, one per year, so the year 6 payment is also discounted one year too little.',
        fix: 'List the year 4, 5 and 6 payments in NPV, each in its own place.' },
      { id: 'start-early-y3', step: 'D9', wrong: `=NPV(${r46},D3,D4,D5,D6+D8)`,
        why: 'You started with the year 3 dividend. The price at year 3 is the value of what comes after year 3, and the year 3 dividend is already paid by then. It also shifts every later payment one year.',
        fix: 'Start NPV with the year 4 dividend.' },
      { id: 'rate-13-y3', step: 'D9', wrong: `=NPV(${r13},D4,D5,D6+D8)`,
        why: 'You discounted years 4 to 6 with the rate for years 1 to 3. Each period uses its own rate.',
        fix: 'Use the rate for years 4 to 6 in the year 3 price.' },
      { id: 'rate-after-y3', step: 'D9', wrong: `=NPV(${rA},D4,D5,D6+D8)`,
        why: 'You discounted years 4 to 6 with the rate after year 6. Each period uses its own rate.',
        fix: 'Use the rate for years 4 to 6 in the year 3 price.' },
      { id: 'extra-disc-y3', step: 'D9', wrong: `=NPV(${r46},D4,D5,D6+D8)/(1+${r13})`,
        why: 'You divided the year 3 price once more by (1 + rate). NPV already gives the value at year 3; bringing it back to today is the next step.',
        fix: 'Use the NPV result as the year 3 price without dividing again.' },
      { id: 'minus-price6', step: 'D9', wrong: `=NPV(${r46},D4,D5,D6-D8)`,
        why: 'You took the year 6 price off instead of adding it. At year 6 the owner gets the dividend and can also sell the share, so both add to the value.',
        fix: 'Use dividend of year 6 + year 6 price as the last payment in NPV.' },
      // D10 price today
      { id: 'no-discount-today', step: 'D10', wrong: '=D1+D2+D3+D9',
        why: 'You added the dividends and the year 3 price without discounting them. They come in the future, so they are worth less today.',
        fix: 'Use NPV with the rate for years 1 to 3 on the year 1, 2 and 3 payments.' },
      { id: 'gordon-today', step: 'D10', wrong: `=D1/(${r13}-${g})`,
        why: 'You used the growth formula with the rate for years 1 to 3 as if it held forever. That rate only holds for three years; the later rates are inside the year 3 price.',
        fix: 'Discount the year 1 to 3 dividends and the year 3 price with the rate for years 1 to 3.' },
      { id: 'price3-not-discounted', step: 'D10', wrong: `=NPV(${r13},D1,D2,D3)+D9`,
        why: 'You added the year 3 price without discounting it. It is a price at year 3, so it must be brought back three years to today.',
        fix: 'Put the year 3 price together with the year 3 dividend inside NPV.' },
      { id: 'div3-not-discounted', step: 'D10', wrong: `=NPV(${r13},D1,D2)+D3+D9`,
        why: 'You added the year 3 dividend and the year 3 price after the NPV, so they are not discounted. Both are paid at year 3 and must be brought back three years.',
        fix: 'Use dividend of year 3 + year 3 price as the third payment inside NPV.' },
      { id: 'price6-for-today', step: 'D10', wrong: `=NPV(${r13},D1,D2,D3+D8)`,
        why: 'You used the year 6 price where the year 3 price belongs. At year 3 the owner can sell the share at the year 3 price.',
        fix: 'Use dividend of year 3 + year 3 price as the last payment in NPV.' },
      { id: 'grow-price3', step: 'D10', wrong: `=NPV(${r13},D1,D2,D3+D9*(1+${g}))`,
        why: 'You grew the year 3 price by one year of growth. The year 3 price is already the value at year 3, so it is used as it is.',
        fix: 'Use dividend of year 3 + year 3 price as the last payment in NPV.' },
      { id: 'div3-twice', step: 'D10', wrong: `=NPV(${r13},D1,D2,D3,D3+D9)`,
        why: 'You listed the year 3 dividend twice. NPV then counts it twice and pushes the year 3 price to year 4.',
        fix: 'List each year once: dividend of year 1, dividend of year 2, dividend of year 3 + year 3 price.' },
      { id: 'extra-disc-today', step: 'D10', wrong: `=NPV(${r13},D1,D2,D3+D9)/(1+${r13})`,
        why: 'You divided by (1 + rate) once more after NPV. NThe value of the payments is already in money of today.',
        fix: 'Use the NPV result as the price today.' },
      { id: 'div1-missing', step: 'D10', wrong: `=NPV(${r13},D2,D3+D9)`,
        why: 'You left out the year 1 dividend. NPV takes the payments in order, one per year, so the others are now also discounted one year too little.',
        fix: 'List the year 1, 2 and 3 payments in NPV: dividend of year 1, dividend of year 2, dividend of year 3 + year 3 price.' },
      { id: 'rate-46-today', step: 'D10', wrong: `=NPV(${r46},D1,D2,D3+D9)`,
        why: 'You discounted years 1 to 3 with the rate for years 4 to 6. Each period uses its own rate.',
        fix: 'Use the rate for years 1 to 3 for the price today.' },
    ];
  },
  // BEGIN bond-semi
  'bond-semi': function lib(ex, d, ref) {
    const F = d.at(/^Face value/), c = d.at(/^Coupon rate/), T = d.at(/^Years/), y = d.at(/^YTM/), m = d.at(/^Coupons per year/);
    const PV = `-PV(D2,D3,D1,${F})`;
    return [
      // D1: coupon per half-year
      { id: 'coupon-full-year', step: 'D1', wrong: `=${c}*${F}`,
        why: 'You used the whole yearly coupon as the payment for each period. The bond pays the coupon in two halves, so each half-year payment is only part of the yearly coupon.',
        fix: 'Divide the yearly coupon (coupon rate times face value) by the number of coupons per year.' },
      { id: 'coupon-is-rate', step: 'D1', wrong: `=${c}`,
        why: 'You put the coupon rate itself in the coupon cell. A rate is a percent, not money: the coupon is the amount paid, so the rate must be applied to the face value.',
        fix: 'Multiply the coupon rate by the face value, then divide by the number of coupons per year.' },
      // (shown at the price: a coupon as big as the face value gives a price at par = the face value, the same number
      // as a sheet that discounts at the coupon rate, so this slip is matched on the price, after the rate slips)
      { id: 'coupon-is-face', step: 'D4', over: { D1: `=${F}`, D4: `=${PV}` }, wrong: `=-PV(D2,D3,${F},${F})`,
        why: 'You used the face value as the coupon. The face value is paid back only once, at the end; the coupon is a small part of it paid every half-year.',
        fix: 'Coupon per half-year = coupon rate × face value / coupons per year.' },
      { id: 'coupon-times-m', step: 'D1', wrong: `=${c}*${F}*${m}`,
        why: 'You multiplied the yearly coupon by the number of coupons per year. Splitting a yearly amount into half-years means dividing, not multiplying.',
        fix: 'Divide the yearly coupon by the number of coupons per year.' },
      { id: 'coupon-halved-twice', step: 'D1', wrong: `=${c}*${F}/${m}/${m}`,
        why: 'You split the coupon into half-years twice. Dividing the yearly coupon once by the number of coupons per year already gives the half-year payment.',
        fix: 'Divide the yearly coupon by the number of coupons per year only once.' },
      { id: 'coupon-percent-whole', step: 'D1', wrong: `=${c}*100*${F}/${m}`,
        why: 'You turned the coupon rate into a whole number (for example 5 instead of 5%), so the coupon became a hundred times too big.',
        fix: 'Use the coupon rate cell as it is: it is already a percent.' },
      // D2: yield per half-year
      { id: 'yield-not-halved', step: 'D2', wrong: `=${y}`,
        why: 'You used the yearly yield as the rate for each half-year. When the periods are half-years, the rate must also be per half-year, otherwise every period is discounted far too hard.',
        fix: 'Divide the yearly yield by the number of coupons per year.' },
      { id: 'yield-effect', step: 'D2', wrong: `=EFFECT(${y},${m})`,
        why: 'You used EFFECT, which turns the quoted yearly yield into an effective rate for a whole YEAR. Each period here is a half-year, so the rate must be the half-year rate, and the quoted yield compounded twice a year simply splits in two.',
        fix: 'Use the yearly yield divided by the number of coupons per year as the rate per period; EFFECT is not needed here.' },
      { id: 'yield-is-coupon-rate', step: 'D2', wrong: `=${c}/${m}`,
        why: 'You discounted at the coupon rate. The coupon rate only sets the size of the payments; the bond is priced with the yield to maturity, the return the market asks for.',
        fix: 'Use the yield to maturity divided by the number of coupons per year as the rate.' },
      { id: 'yield-halved-twice', step: 'D2', wrong: `=${y}/${m}/${m}`,
        why: 'You split the yearly yield into half-years twice. One division by the number of coupons per year already gives the half-year rate.',
        fix: 'Divide the yearly yield by the number of coupons per year only once.' },
      { id: 'yield-rounded', step: 'D2', wrong: `=ROUND(${y}/${m},2)`,
        why: 'You rounded the half-year yield to a whole percent. Over many periods a small change in the rate moves the price a lot, so the rate must not be rounded.',
        fix: 'Link to the exact half-year yield (yearly yield / coupons per year) without rounding.' },
      { id: 'yield-percent-whole', step: 'D2', wrong: `=${y}*100/${m}`,
        why: 'You typed the yield as a whole number (for example 6.5 instead of 6.5%). The spreadsheet then reads it as hundreds of percent per half-year.',
        fix: 'Use the yield cell as it is (a percent) and divide it by the number of coupons per year.' },
      // D3: number of half-years
      { id: 'periods-years', step: 'D3', wrong: `=${T}`,
        why: 'You used the number of years as the number of periods. The coupon is paid twice a year, so there are twice as many half-year periods as years.',
        fix: 'Multiply the years by the number of coupons per year.' },
      { id: 'periods-divided', step: 'D3', wrong: `=${T}/${m}`,
        why: 'You divided the years by the coupons per year. Paying twice a year gives MORE periods than years, so you must multiply.',
        fix: 'Multiply the years by the number of coupons per year.' },
      { id: 'periods-is-m', step: 'D3', wrong: `=${m}`,
        why: 'You used the number of coupons per year as the number of periods. That is only how many payments come in ONE year; the bond runs for many years.',
        fix: 'Number of periods = years × coupons per year.' },
      // D4: price
      { id: 'pv-sign', step: 'D4', wrong: `=PV(D2,D3,D1,${F})`,
        why: 'PV gives a negative number when the payments are entered as positive (it sees them as money coming to you, so the price is money going out). A price must be shown as a positive amount.',
        fix: 'The price must be positive. If you use PV, put a minus sign in front of it.' },
      // the same sign slip on a sheet that also kept the years as periods
      { id: 'pv-sign-years', step: 'D4', over: { D3: `=${T}`, D4: `=PV(D2,D3,D1,${F})` }, wrong: `=PV(D2,${T},D1,${F})`,
        why: 'PV gives a negative number when the payments are entered as positive (it sees them as money coming to you, so the price is money going out). A price must be shown as a positive amount.',
        fix: 'The price must be positive. If you use PV, put a minus sign in front of it.' },
      { id: 'pv-args-swapped', step: 'D4', wrong: `=-PV(D3,D2,D1,${F})`,
        why: 'You swapped the rate and the number of periods inside PV. PV wants the rate per period first and then the number of periods.',
        fix: 'Use the yield per half-year as the rate, and the number of half-years as the number of periods.' },
      { id: 'no-coupons', step: 'D4', wrong: `=-PV(D2,D3,0,${F})`,
        why: 'You left the coupons out, so only the face value at the end is discounted. The holder also receives a coupon every half-year, and those are worth money today.',
        fix: 'Bring every half-year coupon back to today too, and add them to the value of the face value.' },
      { id: 'no-face', step: 'D4', wrong: `=-PV(D2,D3,D1)`,
        why: 'You discounted only the coupons and forgot the face value that is paid back at the end. The price is the coupons PLUS the repayment.',
        fix: 'Bring the face value back to today too, and add it to the value of the coupons.' },
      { id: 'perpetuity', step: 'D4', wrong: '=D1/D2',
        why: 'Coupon divided by yield is the value of coupons that go on forever. This bond stops after a fixed number of half-years and then pays back the face value, so it needs the full bond formula.',
        fix: 'Discount only the coupons that are really paid, up to maturity, and the face value. Use the half-year yield.' },
      { id: 'fv-not-pv', step: 'D4', wrong: `=FV(D2,D3,-D1,-${F})`,
        why: 'Your number is money moved forward to the end of the bond. The price is what the bond is worth TODAY, so the money must be brought back to today.',
        fix: 'Bring the coupons and the face value back to today (present value) instead of forward to maturity.' },
      { id: 'no-discount', step: 'D4', wrong: `=${F}+D1*D3`,
        why: 'You simply added up all the coupons and the face value. Money that comes later is worth less today, so every payment must be discounted at the yield.',
        fix: 'Discount every half-year coupon and the face value with the half-year yield, and add them up.' },
      { id: 'halve-price', step: 'D4', over: { D1: `=${c}*${F}`, D4: `=${PV}/${m}` }, wrong: `=-PV(D2,D3,${c}*${F},${F})/${m}`,
        why: 'You discounted the full yearly coupon and then halved the whole price. Halving the result also halves the face value, which is paid back in full. Only the coupon is split into two payments.',
        fix: 'Halve the coupon at the start, not the price at the end.' },
      { id: 'halve-price-yearly', step: 'D4', over: { D1: `=${c}*${F}`, D2: `=${y}`, D3: `=${T}`, D4: `=${PV}/${m}` }, wrong: `=-PV(${y},${T},${c}*${F},${F})/${m}`,
        why: 'You priced the bond with yearly numbers and then divided the price by the number of coupons per year. The price is not split; the coupon, the rate and the number of periods are each changed to half-years.',
        fix: 'Use the half-year coupon, the half-year yield and the number of half-years, and do not divide the price.' },
      { id: 'coupon-today', step: 'D4', wrong: `=${PV}+D1`,
        why: 'You added one more coupon on top of the price, as if a coupon were paid today. The first coupon comes at the end of the first half-year and the price already counts it.',
        fix: 'The value today of the coupons and the face value is already the price. Do not add a coupon.' },
      { id: 'minus-coupon', step: 'D4', wrong: `=${PV}-D1`,
        why: 'You took one coupon away from the price. All the coupons belong to the buyer, and the price already counts each of them once.',
        fix: 'The value today of the coupons and the face value is already the price. Do not take a coupon off.' },
      { id: 'extra-discount', step: 'D4', wrong: `=${PV}/(1+D2)`,
        why: 'You discounted the price one more half-year. The value of the payments is already in money of today.',
        fix: 'The value today of the coupons and the face value is already the price. Do not divide it again.' },
      { id: 'annuity-type1', step: 'D4', wrong: `=-PV(D2,D3,D1,${F},1)`,
        why: 'You counted the coupons as if they come at the START of each half-year. Bond coupons are paid at the END of each period.',
        fix: 'Count every coupon at the end of its half-year, so the first one is one half-year away.' },
      { id: 'annuity-no-division', step: 'D4', wrong: `=D1*(1-(1+D2)^(-D3))+${F}*(1+D2)^(-D3)`,
        why: 'In the coupon part of your hand formula the division by the half-year yield is missing. The value of the coupons is coupon × (1 − 1/(1+r)^n) / r.',
        fix: 'Divide the coupon part by the half-year yield.' },
      { id: 'face-years', step: 'D4', wrong: `=-PV(D2,D3,D1)+${F}/(1+D2)^${T}`,
        why: 'You discounted the face value over the number of years, but with the half-year rate. The face value is paid at the end of the last half-year, so it must be discounted over the number of half-years.',
        fix: 'Discount the face value over the number of half-years, with the half-year yield.' },
    ];
  },
  // END bond-semi
  // BEGIN fisher
  'fisher': function lib(ex, d, ref) {
    const T = d.at(/Target/), N = d.at(/^Years$/), n = d.at(/Return on investments/), i = d.at(/Inflation/);
    const FIX_RATE = 'Use (1 + nominal return) / (1 + inflation) − 1.';
    const FIX_PMT = 'Use PMT with the real rate, the number of years, 0 today, and minus the target as the future value.';
    return [
      // D1: real rate
      { id: 'real-subtract', step: 'D1', wrong: `=${n}-${i}`,
        why: 'You took the nominal return minus inflation. That is only a rough shortcut; the exact real rate comes from dividing the growth factors, because inflation also eats into the return on the return.',
        fix: FIX_RATE },
      { id: 'real-is-nominal', step: 'D1', wrong: `=${n}`,
        why: 'You used the nominal return as the real rate. The nominal return still contains inflation; the real rate is what is left after prices have gone up.',
        fix: FIX_RATE },
      { id: 'real-no-minus1', step: 'D1', wrong: `=(1+${n})/(1+${i})`,
        why: 'You forgot the "− 1" at the end. (1 + nominal) / (1 + inflation) is a growth factor a bit above 1, not a rate; the rate is only the part above 1.',
        fix: 'Subtract 1 from the ratio: (1 + nominal return) / (1 + inflation) − 1.' },
      { id: 'real-inverted', step: 'D1', wrong: `=(1+${i})/(1+${n})-1`,
        why: 'You turned the Fisher ratio upside down. The real rate is the nominal growth divided by the inflation growth, so (1 + nominal) must be on top.',
        fix: FIX_RATE },
      { id: 'real-inverted-no-minus1', step: 'D1', wrong: `=(1+${i})/(1+${n})`,
        why: 'Two slips: the Fisher ratio is upside down (inflation must be at the bottom) and the "− 1" at the end is missing, so you get a growth factor instead of a rate.',
        fix: FIX_RATE },
      { id: 'real-multiplied', step: 'D1', wrong: `=(1+${n})*(1+${i})-1`,
        why: 'You multiplied by (1 + inflation). Multiplying ADDS inflation on top of the return; to take inflation out you must divide by it.',
        fix: FIX_RATE },
      { id: 'real-inflation-twice', step: 'D1', wrong: `=(1+${n})/(1+${i})-1-${i}`,
        why: 'You took inflation out twice: the division by (1 + inflation) already removes it, and then you subtracted it again.',
        fix: FIX_RATE },
      { id: 'real-add', step: 'D1', wrong: `=${n}+${i}`,
        why: 'You added inflation to the return. Inflation makes your money buy less, so it must be taken OUT of the nominal return, not added.',
        fix: FIX_RATE },
      // D2: yearly saving
      { id: 'pmt-nominal-rate', step: 'D2', wrong: `=PMT(${n},${N},0,-${T})`,
        why: 'You used the nominal return in PMT. The target is in today\'s money (real terms), so the saving must be found with the REAL rate, otherwise inflation is ignored.',
        fix: 'Use the real rate from your first answer inside PMT.' },
      { id: 'pmt-inflation-rate', step: 'D2', wrong: `=PMT(${i},${N},0,-${T})`,
        why: 'You used the inflation rate as the interest rate in PMT. The money grows at the real rate of return, which is the nominal return with inflation taken out.',
        fix: 'Use the real rate from your first answer inside PMT.' },
      { id: 'pmt-real-minus-inflation', step: 'D2', wrong: `=PMT(D1-${i},${N},0,-${T})`,
        why: 'You took inflation off the real rate once more. The real rate already has inflation removed, so it goes into PMT as it is.',
        fix: 'Use the real rate from your first answer inside PMT, without changing it.' },
      { id: 'pmt-rate-times-inflation', step: 'D2', wrong: `=PMT(D1*(1+${i}),${N},0,-${T})`,
        why: 'You multiplied the real rate by (1 + inflation). The real rate is already the right rate for a target in today\'s money and must not be adjusted again.',
        fix: 'Use the real rate from your first answer inside PMT, without changing it.' },
      { id: 'pv-not-pmt', step: 'D2', wrong: `=PV(D1,${N},0,-${T})`,
        why: 'You used PV, which gives ONE amount to put in today. The question asks for the amount to save at the end of EACH year, which is PMT.',
        fix: FIX_PMT },
      // (PMT type 1 = the PMT result divided by (1 + rate): both slips give the same number)
      { id: 'pmt-type1', step: 'D2', wrong: `=PMT(D1,${N},0,-${T},1)`,
        why: 'Your saving is the end-of-year saving divided by (1 + real rate). That is what PMT gives when it is told the savings come at the START of each year (type 1), and also what you get by dividing the PMT result by (1 + rate). The question says you save at the END of each year, and plain PMT already gives that amount.',
        fix: 'Use PMT(real rate, years, 0, −target) with no last argument, and do not divide the result.' },
      { id: 'pmt-target-as-pv', step: 'D2', wrong: `=PMT(D1,${N},-${T},0)`,
        why: 'You put the target in the "pv" place of PMT. That gives the yearly payment on a loan of that size taken today. The target is an amount you want to HAVE at the end, so it belongs in the "fv" place.',
        fix: 'Use PMT(real rate, years, 0, −target).' },
      { id: 'pmt-sign', step: 'D2', wrong: `=PMT(D1,${N},0,${T})`,
        why: 'You entered the target as a positive future value, so PMT shows the saving as a negative number. PMT treats money in and money out with opposite signs.',
        fix: 'Put a minus sign in front of the target (fv) in PMT.' },
      { id: 'pmt-one-year-short', step: 'D2', wrong: `=PMT(D1,${N}-1,0,-${T})`,
        why: 'You saved for one year too few. With a saving at the end of every year until you retire, the number of payments equals the number of years.',
        fix: 'Use the number of years as it is in PMT.' },
      { id: 'pmt-target-inflated', step: 'D2', wrong: `=PMT(D1,${N},0,-${T}*(1+${i})^${N})`,
        why: 'You grew the target with inflation. The target is already in today\'s money and you use the real rate, so inflation is then counted twice.',
        fix: 'Use the target as it is, with the real rate.' },
      { id: 'pmt-target-deflated', step: 'D2', wrong: `=PMT(D1,${N},0,-${T}/(1+${i})^${N})`,
        why: 'You discounted the target for inflation. The target is already in today\'s money, so it must not be shrunk again.',
        fix: 'Use the target as it is, with the real rate.' },
      { id: 'pmt-target-deflated-once', step: 'D2', wrong: `=PMT(D1,${N},0,-${T}/(1+${i}))`,
        why: 'You divided the target by one year of inflation. The target is already in today\'s money, so it needs no inflation adjustment at all.',
        fix: 'Use the target as it is, with the real rate.' },
      { id: 'nominal-saving', step: 'D2', wrong: `=PMT(${n},${N},0,-${T}*(1+${i})^${N})`,
        why: 'You found a saving with the nominal return and the target grown with inflation. That gives a saving that stays the same in FUTURE money (whose value shrinks every year), not the saving in real terms that the question asks for.',
        fix: 'Stay in real terms: use the real rate and the target in today\'s money in PMT.' },
      { id: 'nominal-pmt-deflated', step: 'D2', wrong: `=PMT(${n},${N},0,-${T})/(1+${i})^${N}`,
        why: 'You divided by the whole inflation over all the years and saved with the nominal return. The target is already in the money of today, so nothing has to be divided. Inflation belongs in the RATE: the real rate.',
        fix: 'Use the real rate inside PMT, with the target as it is.' },
      { id: 'nominal-pmt-deflated-once', step: 'D2', wrong: `=PMT(${n},${N},0,-${T})/(1+${i})`,
        why: 'You worked out the saving with the nominal return and then divided it by one year of inflation. Inflation must go into the RATE used in PMT, not be taken off the result afterwards.',
        fix: 'Use the real rate inside PMT, with the target as it is.' },
      { id: 'nominal-pmt-fisher-ratio', step: 'D2', wrong: `=PMT(${n},${N},0,-${T})/((1+${n})/(1+${i}))`,
        why: 'You worked out the saving with the nominal return and then divided it by the Fisher ratio. Dividing the result does not take inflation out; the real rate must go INSIDE PMT.',
        fix: 'Use the real rate inside PMT, with the target as it is.' },
      { id: 'pmt-times-inflation', step: 'D2', wrong: `=PMT(D1,${N},0,-${T})*(1+${i})`,
        why: 'You multiplied the real saving by (1 + inflation). The question asks for the saving in real terms, which is exactly what PMT with the real rate gives.',
        fix: 'Use the PMT result as it is.' },
      { id: 'no-interest', step: 'D2', wrong: `=${T}/${N}`,
        why: 'You split the target evenly over the years. That ignores the return: the money you save earns interest, so you need to put in less each year.',
        fix: FIX_PMT },
      { id: 'interest-on-target', step: 'D2', wrong: `=${T}*D1`,
        why: 'Target times rate is the yearly interest the target WOULD earn once you have it. It is not the saving that builds the target up over the years.',
        fix: FIX_PMT },
      { id: 'simple-interest', step: 'D2', wrong: `=${T}*D1/${N}`,
        why: 'You used a simple formula that leaves out compounding (interest earned on earlier interest). The saving that grows to the target must be found with the annuity formula.',
        fix: FIX_PMT },
      { id: 'annuity-no-minus1', step: 'D2', wrong: `=${T}*D1/(1+D1)^${N}`,
        why: 'In your hand formula the "− 1" is missing in the bottom: the saving is target × r / ((1 + r)^years − 1).',
        fix: 'Write target × r / ((1 + r)^years − 1), or use PMT.' },
    ];
  },
  // END fisher
  // BEGIN gordon
  'gordon': function lib(ex, d, ref) {
    const g = d.at(/Dividend growth/), R = d.at(/Required return/), D0 = d.at(/just paid/), k = d.at(/Years ahead/);
    const FIX_P = 'Price today = next year\'s dividend / (required return − growth).';
    const FIX_P5 = 'Grow today\'s price with the dividend growth, compounded: price today × (1 + growth) to the power of the years.';
    return [
      // D1: next year's dividend
      { id: 'd1-not-grown', step: 'D1', wrong: `=${D0}`,
        why: 'You used the dividend that was just paid. The price formula needs NEXT year\'s dividend, because the buyer of the share today only gets the dividends still to come.',
        fix: 'Grow the dividend just paid by one year: dividend × (1 + growth).' },
      { id: 'd1-add-growth', step: 'D1', wrong: `=${D0}+${g}`,
        why: 'You added the growth rate to the dividend. The growth rate is a percent of the dividend, so it must multiply the dividend, not be added to it.',
        fix: 'Use dividend × (1 + growth).' },
      { id: 'd1-grown-at-r', step: 'D1', wrong: `=${D0}*(1+${R})`,
        why: 'You grew the dividend with the required return. The dividend grows at the dividend growth rate; the required return is only used to discount.',
        fix: 'Use dividend × (1 + dividend growth).' },
      { id: 'd1-grown-twice', step: 'D1', wrong: `=${D0}*(1+${g})^2`,
        why: 'You grew the dividend for two years. Next year\'s dividend is only one year of growth away from the dividend just paid.',
        fix: 'Use dividend × (1 + growth), one year only.' },
      { id: 'd1-rounded', step: 'D1', wrong: `=ROUND(${D0}*(1+${g}),0)`,
        why: 'You rounded next year\'s dividend to a whole number. The price divides it by a small number, so even a small rounding moves the price a lot.',
        fix: 'Keep next year\'s dividend unrounded and link to it.' },
      // D2: price today
      { id: 'p0-uses-d0', step: 'D2', wrong: `=${D0}/(${R}-${g})`,
        why: 'You divided the dividend just paid by (required return − growth). The formula needs NEXT year\'s dividend on top: the dividend just paid has already gone to the old owner.',
        fix: FIX_P },
      { id: 'p0-no-growth-d0', step: 'D2', wrong: `=${D0}/${R}`,
        why: 'You priced the share as if the dividend never grows (dividend / required return). Here the dividends grow every year, which makes the share worth more.',
        fix: FIX_P },
      { id: 'p0-no-minus-g', step: 'D2', wrong: `=D1/${R}`,
        why: 'You divided by the required return only and forgot to subtract the growth. Because the dividends grow, the bottom of the formula is (required return − growth).',
        fix: FIX_P },
      { id: 'p0-no-brackets', step: 'D2', wrong: `=D1/${R}-${g}`,
        why: 'You divided by the required return alone, so the growth of the dividends is not in your price. The growth must be taken off the required return first, in brackets, and then you divide.',
        fix: 'Put brackets around the bottom: next year\'s dividend / (required return − growth).' },
      { id: 'p0-plus-g', step: 'D2', wrong: `=D1/(${R}+${g})`,
        why: 'You added the growth to the required return. The growth belongs to the dividend, not to the return you ask for. So the growth is subtracted from the required return in the bottom.',
        fix: FIX_P },
      { id: 'p0-grown-twice', step: 'D2', wrong: `=D1*(1+${g})/(${R}-${g})`,
        why: 'You grew next year\'s dividend one more year. The formula already uses next year\'s dividend, so it must not grow again.',
        fix: FIX_P },
      { id: 'p0-extra-discount', step: 'D2', wrong: `=D1/(${R}-${g})/(1+${R})`,
        why: 'You discounted the price one more year. The formula with next year\'s dividend already gives the value TODAY.',
        fix: FIX_P },
      { id: 'p0-percent-whole', step: 'D2', wrong: `=D1/(${R}*100-${g})`,
        why: 'You typed the required return as a whole number (for example 12 instead of 12%). The spreadsheet then reads it as 1200%, so the price is far too small.',
        fix: 'Use the required return as a percent (the cell as it is).' },
      { id: 'p0-three-dividends', step: 'D2', wrong: `=NPV(${R},D1,D1*(1+${g}),D1*(1+${g})^2)`,
        why: 'You added up the present value of only three dividends. The share pays growing dividends FOREVER, and the constant-growth formula counts all of them.',
        fix: FIX_P },
      // D3: dividend yield
      { id: 'dy-uses-d0', step: 'D3', wrong: `=${D0}/D2`,
        why: 'You used the dividend just paid. The dividend yield is the NEXT dividend the buyer will receive, divided by the price today.',
        fix: 'Dividend yield = next year\'s dividend / price today.' },
      { id: 'dy-times-100', step: 'D3', wrong: '=D1/D2*100',
        why: 'You multiplied the yield by 100. The spreadsheet shows a decimal as a percent through the cell format; times 100 makes it a hundred times too big.',
        fix: 'Use next year\'s dividend / price today, without × 100 (format the cell as %).' },
      { id: 'dy-is-r', step: 'D3', wrong: `=${R}`,
        why: 'You took the required return as the dividend yield. The required return is the WHOLE return: dividend yield plus capital-gains yield.',
        fix: 'Dividend yield = next year\'s dividend / price today.' },
      { id: 'dy-later-price', step: 'D3', wrong: '=D1/D5',
        why: 'You divided by the price in a few years. The dividend yield uses the price you pay TODAY.',
        fix: 'Dividend yield = next year\'s dividend / price today.' },
      { id: 'dy-div-over-div', step: 'D3', wrong: `=D1/${D0}`,
        why: 'You divided next year\'s dividend by the dividend just paid. That is the dividend growth factor, not a yield; a yield compares the dividend with the price of the share.',
        fix: 'Dividend yield = next year\'s dividend / price today.' },
      // D4: capital-gains yield
      { id: 'cg-sign', step: 'D4', wrong: `=D3-${R}`,
        why: 'You subtracted the other way round, so the capital-gains yield is negative. It is the required return minus the dividend yield, and here it equals the growth rate.',
        fix: 'Capital-gains yield = required return − dividend yield (= the dividend growth).' },
      // a dividend yield typed as a whole number (accepted as an answer) that then goes into required return − dividend yield
      { id: 'cg-from-dy-times-100', step: 'D4', over: { D3: '=D1/D2*100', D4: `=${R}-D3` }, wrong: `=${R}-D1/D2*100`,
        why: 'You took the required return minus your dividend yield, but your dividend yield cell is multiplied by 100 (a whole number like 6 instead of 6%). A whole number minus a percent gives nonsense.',
        fix: 'Remove the × 100 from the dividend yield (format the cell as %), or simply use the dividend growth as the capital-gains yield.' },
      { id: 'cg-total', step: 'D4', wrong: '=D5/D2-1',
        why: 'You took the whole price rise over several years. The capital-gains yield is the rise in ONE year, which is the dividend growth rate.',
        fix: 'Capital-gains yield = the dividend growth rate (or required return − dividend yield).' },
      { id: 'cg-minus-g', step: 'D4', wrong: `=${R}-D3-${g}`,
        why: 'You subtracted the growth again after taking off the dividend yield. Required return − dividend yield is already the capital-gains yield.',
        fix: 'Capital-gains yield = required return − dividend yield.' },
      { id: 'cg-is-r', step: 'D4', wrong: `=${R}`,
        why: 'You took the whole required return as the capital-gains yield. Part of the return comes as dividends, so take the dividend yield off first.',
        fix: 'Capital-gains yield = required return − dividend yield (= the dividend growth).' },
      // D5: price in some years
      { id: 'p5-simple', step: 'D5', wrong: `=D2*(1+${g}*${k})`,
        why: 'You used simple growth (growth × years). The price grows each year on top of the previous year\'s growth, so it must be compounded.',
        fix: FIX_P5 },
      { id: 'p5-exponent-on-g', step: 'D5', wrong: `=D2*(1+${g}^${k})`,
        why: 'Your price is still about the price of today: it did not grow. The price must grow by the whole (1 + growth) for every year.',
        fix: 'Write price today × (1 + growth) to the power of the years.' },
      { id: 'p5-at-r', step: 'D5', wrong: `=D2*(1+${R})^${k}`,
        why: 'You grew the price with the required return. Part of the required return is paid out as dividends; the price itself grows only at the dividend growth rate.',
        fix: FIX_P5 },
      { id: 'p5-one-year-short', step: 'D5', wrong: `=D2*(1+${g})^(${k}-1)`,
        why: 'This is the price ONE YEAR EARLIER than the question asks. A price at some date comes from the dividend of the year AFTER that date, and it is today\'s price grown once for every year ahead.',
        fix: 'Use price today × (1 + growth) to the power of the years. In a list of dividends: divide the dividend one year after the asked date by (required return minus growth).' },
      { id: 'p5-one-year-more', step: 'D5', wrong: `=D2*(1+${g})^(${k}+1)`,
        why: 'You grew the price for one year too many. From today to that later date the price grows once for every year, no more.',
        fix: FIX_P5 },
      { id: 'p5-is-dividend', step: 'D5', wrong: `=D1*(1+${g})^${k}`,
        why: 'You grew next year\'s dividend, not the price. That gives a later dividend; the question asks for the price of the share at that time.',
        fix: FIX_P5 },
      { id: 'p5-not-grown', step: 'D5', wrong: '=D2',
        why: 'You kept today\'s price. Because the dividends keep growing, the share price grows at the same rate every year.',
        fix: FIX_P5 },
      { id: 'p5-discounted', step: 'D5', wrong: `=D2/(1+${g})^${k}`,
        why: 'You divided by the growth, which moves the price back in time. The price in the future is BIGGER than today: multiply by the growth.',
        fix: FIX_P5 },
    ];
  },
  // END gordon
  'bond-price': function lib(ex, d, ref) {
    const F = d.at(/Face value/), c = d.at(/Coupon rate/), n = d.at(/Years to maturity/), y = d.at(/^Required yield/), y2 = d.at(/^New yield/);
    const L = [];
    const add = (id, step, wrong, why, fix) => L.push({ id, step, wrong, why, fix });
    const both = (id, f, why, fix) => { L.push({ id, step: 'D2', wrong: f(y), why, fix }); L.push({ id: id + '-new', step: 'D3', wrong: f(y2), why, fix }); };
    // D1: coupon
    add('rate-as-coupon', 'D1', `=${c}`,
      'You used the coupon rate itself as the coupon. The coupon is money: the coupon rate times the face value.',
      'Use coupon rate × face value.');
    add('yield-as-coupon', 'D1', `=${y}*${F}`,
      'You used the required yield to find the coupon. The coupon is fixed by the bond: coupon rate × face value. The yield is only used for discounting.',
      'Use coupon rate × face value.');
    add('coupon-halved', 'D1', `=${F}*${c}/2`,
      'You halved the coupon as if it were paid twice a year. This bond pays its coupon once a year.',
      'Use coupon rate × face value, without dividing by 2.');
    add('coupon-times-100', 'D1', `=${c}*100`,
      'You turned the coupon rate into a number by times 100. The coupon in money is coupon rate × face value.',
      'Use coupon rate × face value.');
    // D2 and D3: prices
    both('perpetuity', (r) => `=D1/${r}`,
      'Coupon divided by the yield is the price of a bond that pays forever. This bond stops after a fixed number of years and then pays back the face value.',
      'Discount every coupon and the face value to today with the required yield, and add them up.');
    add('coupon-rate-discount', 'D2', `=-PV(${c},${n},D1,${F})`,
      'You discounted with the coupon rate. The price is found with the yield investors require, not with the coupon rate (that would always give the face value).',
      'Discount every coupon and the face value to today with the required yield, and add them up.');
    both('rule-of-thumb', (r) => `=${F}-(${r}-${c})*${F}*${n}`,
      'This shortcut (face value minus the yield gap for every year) is not how a bond is priced. It ignores discounting.',
      'Discount every coupon and the face value to today with the required yield, and add them up.');
    both('coupons-only', (r) => `=-PV(${r},${n},D1)`,
      'You only valued the coupons and forgot the face value that is paid back at maturity.',
      'Bring the face value back to today too, and add it to the value of the coupons.');
    both('face-only', (r) => `=-PV(${r},${n},0,${F})`,
      'You only valued the face value and left out the yearly coupons, which are also part of what the bond pays.',
      'Bring every coupon back to today too, and add them to the value of the face value.');
    both('fv-not-pv', (r) => `=FV(${r},${n},-D1,-${F})`,
      'Your number is money moved forward to maturity. A price is what the bond is worth today, so the money must be brought back to today.',
      'Discount every coupon and the face value to today with the yield, and add them up.');
    add('no-discount', 'D2', `=${F}+D1*${n}`,
      'You added up the coupons and the face value without discounting. Money paid in later years is worth less today.',
      'Discount every coupon and the face value to today with the required yield, and add them up.');
    add('old-yield-again', 'D3', `=-PV(${y},${n},D1,${F})`,
      'For the new price you used the old yield again, so nothing changes. The new price uses the new yield.',
      'Discount every coupon and the face value to today with the new yield, and add them up.');
    both('one-year-short', (r) => `=-PV(${r},${n}-1,D1,${F})`,
      'You used one year less than the bond has left. The number of periods is the years to maturity.',
      'Use the years to maturity as they are, for the coupons and for the face value.');
    both('annuity-not-divided', (r) => `=D1*(1-(1+${r})^(-${n}))+${F}*(1+${r})^(-${n})`,
      'In the coupon part you forgot to divide by the yield. The annuity factor is (1 − (1 + yield)^−years) / yield.',
      'Divide the coupon part by the yield. Then add the value today of the face value.');
    both('face-one-year', (r) => `=-PV(${r},${n},D1)+${F}/(1+${r})`,
      'You discounted the face value for one year only. It is paid at maturity, so it is discounted over all the years.',
      'Divide the face value by (1 + yield) to the power of the years to maturity.');
    both('minus-coupon', (r) => `=-PV(${r},${n},D1,${F})-D1`,
      'You subtracted one coupon from the price. The price already counts every coupon exactly once.',
      'The value today of the coupons plus the value today of the face value is the price. Take nothing off.');
    add('plus-coupon', 'D3', `=-PV(${y2},${n},D1,${F})+D1`,
      'You added one more coupon to the price, as if one were paid today. The first coupon comes in one year and is already in the price.',
      'The value today of the coupons plus the value today of the face value is the price. Add nothing to it.');
    add('extra-discount', 'D2', `=-PV(${y},${n},D1,${F})/(1+${y})`,
      'You divided the price by (1 + yield) once more. The value of the payments is already in money of today.',
      'The value today of the coupons plus the value today of the face value is the price. Do not divide it again.');
    both('pv-sign', (r) => `=PV(${r},${n},D1,${F})`,
      'Without the minus in front of PV, Excel shows the price as a negative number, because PV gives the opposite sign of the payments.',
      'The price must be positive. If you use PV, put a minus in front of it.');
    both('pv-args-swapped', (r) => `=-PV(${n},${r},D1,${F})`,
      'You swapped the first two parts of PV. PV wants the rate first, then the number of years.',
      'Use the yield as the rate, and the years to maturity as the number of periods.');
    add('rate-whole-number', 'D2', `=-PV(${y}*100,${n},D1,${F})`,
      'The yield was typed as a whole number (like 6 instead of 6%), so Excel discounts at several hundred percent.',
      'Type the yield with the % sign, or refer to the yield cell.');
    add('at-par', 'D2', `=${F}`,
      'A bond only sells at its face value when the yield equals the coupon rate. Here they differ, so the price must be worked out.',
      'Discount every coupon and the face value to today with the required yield, and add them up.');
    both('monthly-yield', (r) => `=-PV(${r}/12,${n},D1,${F})`,
      'You divided the yield by 12, but the coupons and the periods are yearly. Rate and periods must match.',
      'Use the yearly yield with the number of years.');
    // D4: change
    add('ratio-no-minus-one', 'D4', `=D3/D2`,
      'New price divided by old price is a ratio, not a change. Subtract 1 to get the percentage change.',
      'Use new price / old price − 1.');
    add('ratio-inverted', 'D4', `=D2/D3-1`,
      'You divided the old price by the new one. A change is measured from the old price: new price / old price − 1.',
      'Use new price / old price − 1.');
    add('over-new-price', 'D4', `=(D3-D2)/D3`,
      'You divided the change by the new price. A percentage change is always measured against the starting (old) price.',
      'Use (new price − old price) / old price.');
    add('over-face', 'D4', `=(D3-D2)/${F}`,
      'You divided the change by the face value. The change in price is measured against the old price of the bond.',
      'Use (new price − old price) / old price.');
    add('change-in-money', 'D4', `=D3-D2`,
      'This is the change in money. The question asks for the change in percent, so divide it by the old price.',
      'Use new price / old price − 1.');
    return L;
  },
  'zeros': function lib(ex, d, ref) {
    const A = d.at(/Amount to raise/), T = d.at(/Years/), R = d.at(/Required return/), t = d.at(/Tax rate/), F = d.at(/Face value/);
    const L = [];
    const add = (id, step, wrong, why, fix) => L.push({ id, step, wrong, why, fix });
    // D3: price
    for (const [id, st, w] of [['simple-interest', 'D3', `=${F}/(1+${R}*${T})`], ['simple-interest-year1', 'D6', `=${F}/(1+${R}*(${T}-1))`]]) add(id, st, w,
      'You discounted with simple interest (1 + return × years). A bond is discounted with compound interest: the interest also earns interest every half year.',
      'Use face value / (1 + half-year rate)^(number of half-years).');
    for (const [id, st, w] of [['annual-compounding', 'D3', `=${F}/(1+${R})^${T}`], ['annual-compounding-year1', 'D6', `=${F}/(1+${R})^(${T}-1)`]]) add(id, st, w,
      'You discounted once a year with the full yearly return. The return here is compounded every half year, so use half the rate over twice as many periods.',
      'Use face value / (1 + return/2)^(2 × years).');
    add('coupon-bond', 'D3', `=PV(D2,D1,-${F}*${R}/2,-${F})`,
      'A zero coupon bond pays no coupons at all: only the face value at the end. Adding coupons makes it a normal bond, priced near its face value.',
      'Use face value / (1 + half-year rate)^(number of half-years).');
    add('face-as-price', 'D3', `=${F}`,
      'A zero pays its face value only at maturity, so today it costs much less: the face value discounted back.',
      'Use face value / (1 + half-year rate)^(number of half-years).');
    add('tax-as-rate', 'D3', `=${F}/(1+${t}/2)^D1`,
      'You used the tax rate to discount. The price is found with the required return.',
      'Use the required return divided by 2 as the half-year rate.');
    add('extra-half-year', 'D3', `=${F}/(1+D2)^D1/(1+D2)`,
      'You discounted one half-year too many. The face value is paid exactly after the number of half-years to maturity.',
      'Use face value / (1 + half-year rate)^(number of half-years).');
    add('two-outside-power', 'D3', `=${F}/(1+D2)^${T}*2`,
      'The 2 for the half-years must be inside the power (2 × years), not multiplied at the end.',
      'Write face value/(1+half-year rate)^(2*years), with brackets around 2*years.');
    add('years-not-halfyears', 'D3', `=${F}/(1+D2)^${T}`,
      'With a half-year rate the power must count half-years, which is twice the number of years.',
      'Use 2 × years as the power.');
    // D4: number
    add('count-by-face', 'D4', `=${A}/${F}`,
      'You divided the amount by the face value. Investors pay the price today, not the face value, so the number is the amount divided by the price.',
      'Use amount to raise / price of one zero.');
    add('count-by-year1-price', 'D4', `=${A}/D6`,
      'You used the price after one year. The bonds are sold today, at today\'s price.',
      'Use amount to raise / price of one zero today.');
    add('count-grown', 'D4', `=${A}/D3*(1+D2)`,
      'You added half a year of interest to the number of bonds. The number is just the amount divided by the price.',
      'Use amount to raise / price of one zero.');
    add('count-times-years', 'D4', `=${A}/D3*${T}`,
      'You multiplied the number of bonds by the years. The bonds are sold once, today: the number is just amount / price.',
      'Use amount to raise / price of one zero.');
    // D5: repayment
    add('repay-discount', 'D5', `=D4*(${F}-D3)`,
      'This is the total discount (face value minus price), not the repayment. At maturity the firm pays the full face value on every bond.',
      'Use number of zeros × face value.');
    add('repay-is-amount', 'D5', `=${A}`,
      'The amount raised today is not what is paid back. At maturity each bond pays its full face value, which is much more.',
      'Use number of zeros × face value.');
    add('repay-times-years', 'D5', `=D4*${F}*${T}`,
      'The face value is paid once, at maturity, not every year.',
      'Use number of zeros × face value.');
    // D6: price after a year
    add('year1-four-fewer', 'D6', `=${F}/(1+D2)^(D1-4)`,
      'After one year two half-years have passed, not four. The power is the number of half-years minus 2.',
      'Use face value / (1 + half-year rate)^(number of half-years − 2).');
    add('year1-one-fewer', 'D6', `=${F}/(1+D2)^(D1-1)`,
      'You took away only one half-year. One year is two half-years, so the power is the number of half-years minus 2.',
      'Use face value / (1 + half-year rate)^(number of half-years − 2).');
    add('year1-in-years', 'D6', `=${F}/(1+D2)^(${T}-1)`,
      'With a half-year rate the power must count half-years. After one year there are 2 × years − 2 half-years left.',
      'Use face value / (1 + half-year rate)^(number of half-years − 2).');
    // D7: interest
    add('straight-line-interest', 'D8', `=D4*(${F}-D3)/${T}*${t}`,
      'You spread the discount evenly over the years. For tax the interest of a zero is the rise in its price over the year, which grows every year.',
      'Use price after one year − price today.');
    L.push({ id: 'tax-on-wrong-number', step: 'D8', wrong: `=D4*(D6*${t}-D3)`, over: { D7: `=D6*${t}-D3`, D8: `=D4*D7` },
      why: 'You applied the tax rate to the price after one year before subtracting. The tax saving is the tax rate times the interest (the rise in price).',
      fix: 'First take price after one year − price today, then multiply by the number of zeros and the tax rate.' });
    // D8: saving
    add('after-tax-interest', 'D8', `=D4*D7*(1-${t})`,
      'Interest × (1 − tax rate) is the interest after tax. The tax saving is the part the firm does not pay in tax: interest × tax rate.',
      'Use number of zeros × interest per zero × tax rate.');
    add('times-repayment', 'D8', `=D5*D7*${t}`,
      'You multiplied by the total repayment. The interest per zero must be multiplied by the number of zeros.',
      'Use number of zeros × interest per zero × tax rate.');
    add('times-amount', 'D8', `=${A}*D7*${t}`,
      'You multiplied by the amount raised. The interest per zero must be multiplied by the number of zeros.',
      'Use number of zeros × interest per zero × tax rate.');
    add('tax-twice', 'D8', `=D4*D7*${t}*${t}`,
      'You multiplied by the tax rate twice. The saving is the interest times the tax rate once.',
      'Use number of zeros × interest per zero × tax rate.');
    add('no-tax', 'D8', `=D4*D7`,
      'This is the full interest. The firm only saves the tax on that interest, so multiply by the tax rate.',
      'Use number of zeros × interest per zero × tax rate.');
    add('one-zero', 'D8', `=D7*${t}`,
      'This is the saving for one bond. The firm issued many, so multiply by the number of zeros.',
      'Use number of zeros × interest per zero × tax rate.');
    add('year1-years-inline', 'D8', `=D4*(${F}/(1+D2)^(${T}-1)-D3)*${t}`,
      'For the price after one year you counted the remaining years, but the rate is per half-year, so the power must count half-years: 2 × years − 2.',
      'Price after one year = face value / (1 + half-year rate)^(number of half-years − 2); then the saving is number × (that price − price today) × tax rate.');
    add('saving-negative', 'D8', `=-D4*D7*${t}`,
      'You put a minus in front of the saving. A tax saving is money the firm keeps, so it is a positive amount.',
      'Use number of zeros × interest per zero × tax rate, without the minus.');
    return L;
  },
};
// ==== more: other layouts and more mistakes ====
// ---- helpers for the extra part below (other layouts and mistakes that come together)
// rows [id, formula, why, fix] -> library entries of one step
const at = (step, rows, pre = '') => rows.map(([id, f, why, fix]) => ({ id: pre + id, step, wrong: '=' + f, why, fix }));
// pairs that cancel each other: together they give the right number again
const CANCEL = new Set(`paid-percent~D4 all-discounted-full+pv-future c-halved+rate-yearly-numbers~D4 cy-times-m+c5-half div-no-first-growth+next-fast-too~E2 div-year-early+next-fast-too~E2 extra-half-year+n-minus face-full+coupon-gap~D2 grown-twice+no-first-growth n-doubled+rate-yearly-numbers~D4 n-minus+rate-long~D4 n-plus+rate-short~D4 next-div-fast-growth+div-slow-first next-div-fast-growth+fast-growth-too-short one-year-short+div-year-late p0-grown-twice+d1-not-grown p0-ratio+d1-not-grown p6-div8+no-first-growth price-grown+two-years-d1 rate-long+n-minus rate-short+n-plus rate-yearly-numbers+c-halved rate-yearly-numbers+n-doubled saving-negative+i-reversed sp-ratio+d1-not-grown~D2 spr-ratio+mult-next~D2 tp-with-dividend+last-div-missing~E4 year6-div+first-twice years-not-halfyears+r-effective yr-effective+gf-yearly~D3 left-plus-one~D4 left-minus-one~D4 coupon-rate-as-yield-today+cpn-yield cpn-one-many-later+face-one-many-later~D4 cpn-one-short-later+face-one-short-later~D4`.split(' '));
// not shown in a later cell: there another mistake with the same number is more likely
const NOLIFT = new Set(['next-r', 'd1-grown-at-r', 'flat-dividends']);
// the first sentence of a reason: enough when a second mistake is explained next to it
const brief = (w) => (/^.*?[.!?](?=\s|$)/.exec(w) || [w])[0];
const overOf = (e) => e.over || { [e.step]: e.wrong };
// A student often writes several steps in one cell. grow: the same mistakes of the steps `ups`, seen in the later cell t,
// and two mistakes together in t.
const grow = (cells, lib, t, ups, own = true) => {
  const U = lib.filter((e) => ups.includes(e.step) && !(e.over && e.over[t])), T = own ? lib.filter((e) => e.step === t && !e.nopair) : [], out = [];
  // write the formula of t with data cells only, so it does not change when another mistake is found in an earlier cell
  const flat = (over) => { const all = { ...cells, ...over }; let bad = false;
    const go = (f, k) => { if (k > 12 || f.length > 900) bad = true; return bad ? '0' : f.replace(/[A-Z]\d+:[A-Z]\d+|[A-Z]\d+/g, (r) => { if (r.includes(':')) { if (r.split(':').some((q) => all[q] !== undefined)) bad = true; return r; } return all[r] === undefined ? r : `(${go(String(all[r]).slice(1), k + 1)})`; }); };
    const f = go(String(over[t]).slice(1), 0); return bad ? over : { ...over, [t]: '=' + f }; };
  const put = (id, over0, why, fix) => { if (CANCEL.has(id)) return; const over = flat(over0); out.push({ id, step: t, wrong: over[t], over, why, fix }); };
  if (own !== 'pairs') U.forEach((a) => NOLIFT.has(a.id) || put(`${a.id}~${t}`, { ...overOf(a), [t]: cells[t] }, a.why, a.fix));
  U.forEach((a) => T.forEach((b) => { const o = overOf(a), p = overOf(b); if (!Object.keys(o).some((c) => p[c])) put(`${b.id}+${a.id}`, { ...o, ...p }, `${b.why} An earlier step is wrong too: ${brief(a.why)}`, `${a.fix} ${b.fix}`); }));
  if (own === 0 || own === 'pairs') return out; // no two mistakes that both come before t
  U.forEach((a, i) => U.slice(i + 1).forEach((b) => { const o = overOf(a), p = overOf(b); if (a.step !== b.step && !Object.keys(o).some((c) => p[c])) put(`${a.id}+${b.id}~${t}`, { ...o, ...p, [t]: cells[t] }, `Two things are wrong on the way to this number. First: ${brief(a.why)} Second: ${brief(b.why)}`, `${a.fix} ${b.fix}`); }));
  return out;
};
// the cells in the order of the work: a cell comes after the cells it uses
const inOrder = (cells) => {
  const out = {}, uses = (f) => { const s = new Set(); String(f).replace(/([A-Z])(\d+)(?::([A-Z])(\d+))?/g, (_, a, b, c, d) => { if (!c) s.add(a + b); else for (let x = a.charCodeAt(0); x <= c.charCodeAt(0); x++) for (let y = +b; y <= +d; y++) s.add(String.fromCharCode(x) + y); return ''; }); return s; };
  const go = (c, up) => { if (out[c] !== undefined || up.includes(c)) return; uses(cells[c]).forEach((q) => { if (cells[q] !== undefined) go(q, [...up, c]); }); out[c] = cells[c]; };
  Object.keys(cells).forEach((c) => go(c, [])); return out;
};
// one other layout. plan: [[t, [earlier steps], own, from], ...] for grow. own: false = no pairs with t's own mistakes,
// 0 = single mistakes only, 'pairs' = no single ones; from = another list of mistakes
const layout = (ref, base, alt, names, lib, plan = []) => {
  const cells = inOrder({ ...ref.cells, ...alt }), all = [...lib, ...base];
  return { alt: cells, names, lib: [...lib, ...plan.flatMap(([t, ups, own, from]) => grow(cells, from || all, t, ups, own))] };
};
// order of the entries of one step. Plain mistakes come before the same mistake seen in a later cell and before two
// mistakes together. In the other layouts a mistake from an earlier cell comes first: then a sheet that carries one
// mistake through several cells is not read as a new mistake in the later cell.
const rank = (list, first) => { const k = (e) => (/\+/.test(e.id) ? 2 : /~/.test(e.id) ? (first ? 0 : 1) : first ? 1 : 0); return [0, 1, 2].flatMap((r) => list.filter((e) => k(e) === r)); };
// place: { alt: ids that stand only in the first other layout (there they do not hide a mistake with the same number in a
// later answer), top: ids that come first in their step, drop: ids that are replaced by a better text }
const join = (L, M, place = {}) => {
  const has = (k) => { const S = new Set((place[k] || '').split(' ')); return (e) => e.id.split(/[+~]/).some((p) => S.has(p)); }, inAlt = has('alt'), top = has('top'), drop = has('drop');
  const own = (e) => !/from-two$/.test(e.id); // this one is only for a sheet that does everything in one cell
  const later = (e) => e.id.includes('+') || inAlt(e); // two mistakes together also stand only in the first other layout
  const E0 = [...L, ...M.filter((e) => !e.alt)].filter((e) => !drop(e)), E = [...E0.filter(top), ...E0.filter((e) => !top(e))], A = M.filter((e) => e.alt);
  if (!A.length) return rank(E, false);
  const main = has('main'); // main: ids that stand only in the first solution. plain: two mistakes together also stand in a layout like the first solution
  if (place.plain) return [...rank(E.filter((e) => !later(e)), false), { alt: { ...place.cells }, names: {}, lib: rank(E.filter(own), false) }, ...A.map((a, i) => ({ ...a, lib: rank([...a.lib.filter((e) => !drop(e)), ...E.filter((e) => own(e) && !main(e) && (!i || !later(e)))], true) }))];
  return [...rank(E.filter((e) => !later(e)), false), ...A.map((a, i) => ({ ...a, lib: rank([...a.lib.filter((e) => !drop(e)), ...E.filter((e) => own(e) && !main(e) && (!i || !later(e)))], true) }))];
};
// ---- bonds: the price as value of the coupons plus value of the face value, also with factor cells (columns J to M)
// s: { k: row, P: price cell, C: coupon, F, r, n, w: 'year', cr: coupon rate per period }
const bondParts = (s) => {
  const { k, P, C, F, r, n, w, cr } = s, A = 'J' + k, B = 'K' + k, X = 'L' + k, Y = 'M' + k, pw = `(1+${r})^${n}`;
  const fA = `The value today of 1 paid every ${w} is (1 minus 1/(1 + rate)^periods) / rate.`, fB = 'Divide the face value by (1 + rate) to the power of all the periods until maturity.';
  return {
    cells: { [A]: `=(1-1/${pw})/${r}`, [B]: `=1/${pw}`, [X]: `=${C}*${A}`, [Y]: `=${F}*${B}`, [P]: `=${X}+${Y}` },
    names: {
      [A]: `Annuity factor: the value today of 1 paid at the end of every ${w} until maturity`,
      [B]: 'Discount factor of the last period: 1 divided by (1 + rate) to the power of the number of periods',
      [X]: 'Value today of all the coupons', [Y]: 'Value today of the face value that is paid back at maturity',
    },
    lib: [
      ...at(A, [
        ['cpn-start', `(1-1/${pw})/${r}*(1+${r})`, `You valued the coupons as if each one came at the START of the ${w}. A bond pays its coupon at the end of each ${w}, so every coupon was discounted one ${w} too little.`, 'Count every coupon at the end of its period, so the first one is one period away.'],
        ['cpn-one-short', `(1-1/(1+${r})^(${n}-1))/${r}`, `You counted one coupon too few. The bond pays a coupon in every ${w} until maturity, also in the last one.`, 'Use all the periods until maturity for the coupons.'],
        ['cpn-one-many', `(1-1/(1+${r})^(${n}+1))/${r}`, 'You counted one coupon too many. The number of coupons is the number of periods until maturity.', 'Use the number of periods until maturity, without adding 1.'],
        ['cpn-not-divided', `(1-1/${pw})`, 'You did not divide the coupon part by the rate. The factor for a row of equal payments ends with a division by the rate.', fA],
        ['cpn-no-one-minus', `(1/${pw})/${r}`, 'You left out the "1 minus" in the factor for the coupons, so you valued the coupons after maturity and not the ones before it.', fA],
        ['cpn-only-last', `1/${pw}`, `You counted only the last coupon. The bond pays a coupon in every ${w} until maturity.`, 'Bring every coupon back to today, from the first one to the last one, and add them up.'],
        ['cpn-undiscounted', `${n}`, 'You added up the coupons without discounting them. A coupon that comes later is worth less today.', fA],
        ['cpn-forever', `1/${r}`, 'You valued the coupons as if they were paid forever (coupon divided by the rate). They stop at maturity.', fA],
        ['cpn-future', `(${pw}-1)/${r}`, 'You moved the coupons forward to maturity. A price is the value today, so they must be moved back to today.', fA],
        ['cpn-sum-at-end', `${n}/${pw}`, 'You added all the coupons first and discounted the total as if everything was paid at maturity. Each coupon must be discounted from its own date.', fA],
        ...(cr ? [['cpn-at-coupon-rate', `(1-1/(1+${cr})^${n})/${cr}`, 'You discounted the coupons with the coupon rate. The coupon rate only tells how much the bond pays; discounting uses the yield.', 'Use the yield as the rate.']] : []),
      ]),
      ...at(B, [
        ['face-one-short', `1/(1+${r})^(${n}-1)`, `You discounted the face value one ${w} too little. It is paid back at the very end, so it is discounted over all the periods.`, fB],
        ['face-one-many', `1/(1+${r})^(${n}+1)`, `You discounted the face value one ${w} too much. It is paid back at maturity, not later.`, fB],
        ['face-one-period', `1/(1+${r})`, `You discounted the face value for only one ${w}. It is paid back at maturity, so it is discounted over all the periods.`, fB],
        ['face-simple', `1/(1+${r}*${n})`, 'You discounted the face value with simple interest (rate times periods). Interest is earned on interest, so the periods must be a power.', fB],
        ['face-full', '1', 'You counted the face value at its full amount. It is paid back only at maturity, so today it is worth less.', fB],
        ['face-forward', pw, 'You multiplied the face value by (1 + rate)^periods. That moves money forward in time; to find the value today you must divide.', fB],
        ['face-power-on-rate', `1/(1+${r}^${n})`, 'Your number is about the face value itself, so it is hardly discounted. The whole (1 + rate) must be repeated for every period, not only the rate.', fB],
        ...(cr ? [['face-at-coupon-rate', `1/(1+${cr})^${n}`, 'You discounted the face value with the coupon rate. Discounting uses the yield that investors want now.', 'Use the yield as the rate.']] : []),
      ]),
    ],
    plan: [[X, [A]], [Y, [B]]],
  };
};
const merge = (...ps) => ({ cells: Object.assign({}, ...ps.map((p) => p.cells)), names: Object.assign({}, ...ps.map((p) => p.names)), lib: ps.flatMap((p) => p.lib), plan: ps.flatMap((p) => p.plan) });

// extra mistakes and other layouts, added to the lists above: (ex, d, ref, base) => list
const more = {
  'bond-price': (ex, d, ref, base) => {
    const F = d.at(/Face value/), c = d.at(/Coupon rate/), n = d.at(/Years to maturity/), y = d.at(/^Required yield/), y2 = d.at(/^New yield/);
    const fixN = 'Discount every coupon and the face value to today with the new yield, and add them up.', fixC = 'Use coupon rate times face value.';
    const L = [
      ...at('D1', [
        ['new-yield-as-coupon', `${y2}*${F}`, 'You used the new market yield to find the coupon. The coupon is fixed when the bond is issued: coupon rate times face value.', fixC],
        ['coupon-all-years', `${c}*${F}*${n}`, 'You multiplied the coupon by the number of years. The coupon in PV is what the bond pays in ONE year; PV counts the years itself.', fixC],
        ['coupon-monthly', `${c}*${F}/12`, 'You divided the coupon by 12. This bond pays its coupon once a year, so the whole yearly coupon is one payment.', fixC],
        ['coupon-is-face', `${F}`, 'You used the face value as the yearly payment. The bond pays only the coupon each year; the face value comes once, at maturity.', fixC],
        ['coupon-minus-yield', `(${y}-${c})*${F}`, 'You used the difference between the yield and the coupon rate as the yearly payment. The bond pays its full coupon every year.', fixC],
        ['coupon-gap', `(${c}-${y})*${F}`, 'You used the difference between the coupon rate and the yield as the yearly payment. The bond pays its full coupon every year.', fixC],
      ]),
      ...at('D2', [
        ['semi-bond', `-PV(${y}/2,${n}*2,D1/2,${F})`, 'You priced the bond as if it paid a coupon twice a year. This bond pays once a year, so nothing is halved and the years are not doubled.', 'This bond pays once a year: use the yearly yield, the number of years and the yearly coupon.'],
        ['yield-halved', `-PV(${y}/2,${n},D1,${F})`, 'You halved the yield. The coupons and the periods are yearly here, so the yearly yield is needed.', 'Use the yearly yield as it is.'],
        ['with-new-yield', `-PV(${y2},${n},D1,${F})`, 'You used the new yield already for the first price. Question (a) asks for the price at the required yield, before the market changes.', 'Discount every coupon and the face value to today with the required yield, and add them up.'],
        ['minus-face', `-PV(${y},${n},D1,-${F})`, 'You gave the face value a minus sign inside PV, so the money paid back at maturity was taken away and not added.', 'Give the coupon and the face value the same sign.'],
        ['pay-c-over-y', `${F}*${c}/${y}`, 'You multiplied the face value by coupon rate divided by yield. That is the price of a bond that pays coupons forever; this one ends and pays back the face value.', 'Discount every coupon and the face value to today with the required yield, and add them up.'],
        ['gap-once', `${F}*(1+${c}-${y})`, 'You changed the face value by the gap between coupon rate and yield once. The gap counts in every year, and each year must be discounted.', 'Discount every coupon and the face value to today with the required yield, and add them up.'],
        ['sum-then-discount', `(D1*${n}+${F})/(1+${y})^${n}`, 'You added all the payments first and discounted the total as if everything came at maturity. Each coupon must be discounted from its own year.', 'Discount every coupon and the face value to today with the required yield, and add them up.'],
      ]),
      ...at('D3', [
        ['new-price-is-face', `${F}`, 'Your new price is exactly the face value. That is only right when the coupon rate equals the yield, for example when the coupon is moved along with the new yield. The coupon of this bond stays fixed.', `Keep the coupon at coupon rate times face value. ${fixN}`],
        ['new-average-yield', `-PV((${y}+${y2})/2,${n},D1,${F})`, 'You discounted with the average of the old and the new yield. After the change investors want the new yield for all the years.', fixN],
        ['new-yield-gap', `-PV(${y2}-${y},${n},D1,${F})`, 'You discounted with the change in the yield. The price needs the whole new yield, not only the part that changed.', fixN],
        ['new-yield-added', `-PV(${y}+${y2},${n},D1,${F})`, 'You added the old and the new yield together. The new yield replaces the old one.', fixN],
        ['new-price-shortcut', `D2*(1-(${y2}-${y}))`, 'You changed the old price by the change in the yield. The price does not move by the same percent as the yield; the bond must be priced again.', fixN],
        ['new-price-duration', `D2*(1-(${y2}-${y})*${n})`, 'You took the change in the yield times the years off the old price. That is a rough rule, not the price; the coupons and the discounting are ignored.', fixN],
        ['new-price-yield-ratio', `D2*${y}/${y2}`, 'You scaled the old price by old yield divided by new yield. That only works for payments that go on forever; this bond ends and pays back the face value.', fixN],
        ['new-price-one-year', `D2*(1+${y})/(1+${y2})`, 'You changed the discounting for one year only. The new yield counts for every year until maturity.', fixN],
        ['new-coupon-rate', `-PV(${c},${n},D1,${F})`, 'You discounted with the coupon rate, which always gives the face value. The new price is found with the new yield.', fixN],
        ['new-extra-discount', `-PV(${y2},${n},D1,${F})/(1+${y2})`, 'You divided the price by (1 + yield) once more. The value of the payments is already in money of today.', fixN],
        ['new-no-discount', `${F}+D1*${n}`, 'You added the coupons and the face value without discounting. Money that comes later is worth less today.', fixN],
        ['new-whole-number', `-PV(${y2}*100,${n},D1,${F})`, 'You used the new yield as a whole number and not as a percent, so the discounting is far too strong.', 'Use the cell with the new yield as it is.'],
        ['new-semi', `-PV(${y2}/2,${n}*2,D1/2,${F})`, 'You priced the bond as if it paid a coupon twice a year. This bond pays once a year.', fixN],
        ['new-halved', `-PV(${y2}/2,${n},D1,${F})`, 'You halved the new yield. The coupons and the periods are yearly here, so the yearly yield is needed.', fixN],
        ['new-discount-old-price', `D2/(1+${y2})^${n}`, 'You discounted the old price with the new yield. The new price comes from the payments of the bond (coupons and face value), not from the old price.', fixN],
      ]),
      ...at('D4', [
        ['chg-sign', '1-D3/D2', 'You wrote 1 minus new price / old price, so the sign is the wrong way round: a fall shows as a rise.', 'Use new price / old price minus 1.'],
        ['chg-old-minus-new-over-new', '(D2-D3)/D3', 'You took old price minus new price and divided by the new price. A change is new minus old, measured against the old price.', 'Use (new price minus old price) / old price.'],
        ['chg-money-100', '(D3-D2)/100', 'You divided the change in money by 100. That does not give a percent; the change must be compared with the old price.', 'Use (new price minus old price) / old price.'],
        ['chg-yield', `${y2}-${y}`, 'You gave the change in the yield. The question asks how much the PRICE changed.', 'Use new price / old price minus 1.'],
        ['chg-yield-minus', `${y}-${y2}`, 'You gave the change in the yield with the other sign. The question asks how much the PRICE changed, and that must be worked out from the two prices.', 'Use new price / old price minus 1.'],
        ['chg-yield-relative', `${y2}/${y}-1`, 'You worked out the percentage change of the yield. The question asks for the change of the price.', 'Use new price / old price minus 1.'],
        ['chg-new-vs-face', `D3/${F}-1`, 'You compared the new price with the face value. The change is measured from the old price of the bond.', 'Use new price / old price minus 1.'],
        ['chg-average', '(D3-D2)/((D2+D3)/2)', 'You divided the change by the average of the two prices. A percentage change is measured against the old price.', 'Use (new price minus old price) / old price.'],
        ['chg-times-100', '(D3/D2-1)*100', 'You multiplied the change by 100. The sheet reads 1 as 100%, so the answer is now a hundred times too big.', 'Leave out the times 100 and show the cell as a percent.'],
        ['chg-per-year', `(D3/D2-1)/${n}`, 'You divided the price change by the years. The price changes at once when the yield moves, so nothing is spread over the years.', 'Use new price / old price minus 1.'],
      ]),
    ];
    const all = [...base, ...L], out = [...L, ...grow(ref.cells, all, 'D2', ['D1']), ...grow(ref.cells, all, 'D3', ['D1'])];
    const b = merge(bondParts({ k: 1, P: 'D2', C: 'D1', F, r: y, n, w: 'year', cr: c }), bondParts({ k: 2, P: 'D3', C: 'D1', F, r: y2, n, w: 'year', cr: c }));
    b.lib.forEach((e) => { if (/2$/.test(e.step)) e.id += '-new'; });
    out.push(layout(ref, all, b.cells, b.names, b.lib, [...b.plan, ['D2', ['D1', 'J1', 'K1'], false], ['D3', ['D1', 'J2', 'K2'], false]]));
    out.push(layout(ref, all, { G1: `=${c}*${F}`, G2: `=${y2}*1`, D3: `=-PV(G2,${n},G1,${F})` },
      { G1: 'Yearly coupon for the new price: the same as before, coupon rate times face value', G2: 'Rate for the new price: the new yield' }, [
        ...at('G1', [
          ['cpn-moves', `${y2}*${F}`, 'You let the coupon move with the market yield: you took the new yield times the face value. The coupon is fixed when the bond is issued and stays the same in question (b).', 'Use the same coupon as in question (a): coupon rate times face value.'],
          ['cpn-moves-gap', `(${c}+${y2}-${y})*${F}`, 'You raised the coupon by the change in the yield. The coupon is fixed when the bond is issued and does not change.', 'Use the same coupon as in question (a): coupon rate times face value.'],
          ['cpn-on-old-price', `${c}*D2`, 'You took the coupon rate of the price. The coupon is always the coupon rate times the FACE value.', 'Use coupon rate times face value.'],
        ]),
        ...at('G2', [
          ['rate-average', `(${y}+${y2})/2`, 'You used the average of the old and the new yield. After the change investors want the new yield for all the years, so the old one does not count any more.', 'Use only the new yield.'],
          ['rate-gap', `${y2}-${y}`, 'You used only the change in the yield as the rate. Discounting needs the whole new yield.', 'Use the new yield itself.'],
          ['rate-sum', `${y}+${y2}`, 'You added the old and the new yield. The new yield replaces the old one.', 'Use only the new yield.'],
          ['rate-plus-coupon', `${y2}+${c}`, 'You added the coupon rate to the yield. The coupon rate only sets the coupon; the rate for discounting is the yield alone.', 'Use only the new yield.'],
        ]),
      ], [['D3', ['G1', 'G2'], false]]));
    return out;
  },
  'bond-semi': (ex, d, ref, base) => {
    const F = d.at(/^Face value/), c = d.at(/^Coupon rate/), T = d.at(/^Years/), y = d.at(/^YTM/), m = d.at(/^Coupons per year/);
    const fix1 = 'Use coupon rate times face value, divided by the coupons per year.', fix2 = 'Divide the yearly yield by the number of coupons per year.', fix3 = 'Multiply the years by the coupons per year.', fix4 = 'Discount every half-year coupon and the face value with the half-year yield, over the number of half-years.';
    const L = [
      ...at('D1', [
        ['cpn-from-yield', `${y}*${F}/${m}`, 'You used the yield to find the coupon. The coupon is fixed by the coupon rate; the yield is only for discounting.', fix1],
        ['cpn-compound', `${F}*((1+${c})^(1/${m})-1)`, 'You took a root to get the half-year coupon. A coupon rate is simply split: half of the yearly coupon is paid every half-year.', fix1],
        ['cpn-monthly', `${c}*${F}/12`, 'You divided the yearly coupon by 12. The bond pays every half-year, so the yearly coupon is split in two.', fix1],
        ['cpn-all-years', `${c}*${F}*${T}`, 'You multiplied the coupon by the years. PV needs the payment of ONE half-year and counts the periods itself.', fix1],
        ['cpn-over-periods', `${c}*${F}/D3`, 'You spread one yearly coupon over all the half-years until maturity. Every year pays a full yearly coupon, so each half-year pays half of it.', fix1],
      ]),
      ...at('D2', [
        ['yield-root', `(1+${y})^(1/${m})-1`, 'You took a root to get the half-year yield. This yield is quoted with half-year compounding, so the half-year yield is simply the quoted yield divided by 2.', fix2],
        ['yield-effective', `(1+${y}/${m})^${m}-1`, 'You turned the yield into an effective yearly rate. The periods are half-years, so you need the rate of one half-year.', fix2],
        ['yield-effective-halved', `((1+${y}/${m})^${m}-1)/${m}`, 'You turned the yield into an effective yearly rate first and halved that. The quoted yield itself must be halved.', fix2],
        ['yield-monthly', `${y}/12`, 'You divided the yield by 12. The periods are half-years, not months.', fix2],
        ['yield-times-m', `${y}*${m}`, 'You multiplied the yield by the coupons per year. A half-year is shorter than a year, so its rate is smaller: divide.', fix2],
        ['yield-coupon-gap', `(${y}-${c})/${m}`, 'You used the gap between the yield and the coupon rate as the rate. Discounting needs the whole yield.', fix2],
      ]),
      ...at('D3', [
        ['n-plus-one', `${T}*${m}+1`, 'You counted one half-year too many. The number of coupons is years times coupons per year, nothing more.', fix3],
        ['n-minus-one', `${T}*${m}-1`, 'You counted one half-year too few. The last coupon at maturity counts too.', fix3],
        ['n-months', `${T}*12`, 'You counted months. The coupons come every half-year, so the periods are half-years.', fix3],
        ['n-doubled-twice', `${T}*${m}*${m}`, 'You multiplied by the coupons per year twice. Years times coupons per year already gives the number of half-years.', fix3],
        ['n-short-year', `(${T}-1)*${m}`, 'You left out one whole year. The bond pays coupons in all the years until maturity.', fix3],
      ]),
      ...at('D4', [
        ['price-start', `-PV(D2,D3,D1,${F},1)`, 'You valued the coupons as if each one came at the START of the half-year. A bond pays at the end of each half-year.', 'Count every coupon at the end of its period, so the first one is one period away.'],
        ['price-times-m', `-PV(D2,D3,D1,${F})*${m}`, 'You multiplied the price by the coupons per year. The half-year numbers already take care of that; the result is the full price.', 'The value today of the coupons and the face value is already the price. Do not multiply it.'],
        ['price-yearly-bond', `-PV(${y},${T},${c}*${F},${F})`, 'You priced the bond as if it paid once a year: yearly coupon, yearly yield and years. The coupons come every half-year, so all three must be in half-years.', fix4],
        ['price-face-yearly', `-PV(D2,D3,D1)+${F}/(1+${y})^${T}`, 'You discounted the face value with the yearly yield over the years, while the coupons are in half-years. The yield is quoted with half-year compounding, so the face value needs the half-year yield and the half-years too.', fix4],
        ['price-minus-face', `-PV(D2,D3,D1,-${F})`, 'You gave the face value a minus sign inside PV, so the money paid back at maturity was taken away and not added.', 'Give the coupon and the face value the same sign.'],
        ['price-sum-then-disc', `(D1*D3+${F})/(1+D2)^D3`, 'You added all the payments first and discounted the total as if everything came at maturity. Each coupon must be discounted from its own date.', fix4],
        ['price-next', `-PV(D2,D3,D1,${F})*(1+D2)`, 'You moved the price one half-year forward by multiplying by (1 + rate). The value of the payments is already the price today.', 'The value today of the coupons and the face value is already the price. Add nothing more.'],
      ]),
    ];
    const all = [...base, ...L], out = [...L, ...grow(ref.cells, all, 'D4', ['D1', 'D2', 'D3'])];
    const b = bondParts({ k: 1, P: 'D4', C: 'D1', F, r: 'D2', n: 'D3', w: 'half-year', cr: `(${c}/${m})` });
    b.lib.push(
      ...at('J1', [['cpn-years', `(1-1/(1+D2)^${T})/D2`, 'For the coupons you used the number of years as the number of periods. The coupons come every half-year, so there are twice as many periods.', fix3]]),
      ...at('K1', [
        ['face-years', `1/(1+D2)^${T}`, 'You discounted the face value with the half-year yield but only over the number of YEARS. With a half-year yield you must count half-years, so twice as many periods.', 'Use the number of half-years as the power for the face value: years times coupons per year.'],
        ['face-year-rate', `1/(1+${y})^${T}`, 'You discounted the face value with the yearly yield over the years. The yield is quoted with half-year compounding, so the face value needs the half-year yield and the number of half-years, just like the coupons.', 'Divide the face value by (1 + half-year yield) to the power of the number of half-years.'],
        ['face-year-rate-half-years', `1/(1+${y})^D3`, 'You discounted the face value with the YEARLY yield over the number of half-years. When you count half-years, the rate must be per half-year.', 'Divide the face value by (1 + half-year yield) to the power of the number of half-years.'],
      ]));
    out.push(layout(ref, all, b.cells, b.names, b.lib, [...b.plan, ['D4', ['D1', 'D2', 'D3', 'J1', 'K1'], false]]));
    return out;
  },
  'changing-r': (ex, d, ref, base) => {
    const d0 = d.at(/Dividend just paid/), g = d.at(/Dividend growth/), a = d.at(/years 1-3/), b = d.at(/years 4-6/), c = d.at(/after year 6/);
    const fixD = 'Every year: the dividend of the year before times (1 + growth), always with the same growth cell.', fix8 = 'Use the dividend of year 7 divided by (rate after year 6 minus growth).';
    const fix9 = 'Discount the dividends of years 4, 5 and 6 by 1, 2 and 3 years and the price at year 6 by 3 years, all with the rate for years 4 to 6.', fix10 = 'Discount the dividends of years 1, 2 and 3 by 1, 2 and 3 years and the price at year 3 by 3 years, all with the rate for years 1 to 3.';
    const col = (f) => Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((t) => ['D' + t, '=' + f(t)])), V = (id, o, step, why, fix) => ({ id, step, wrong: o[step], over: o, why, fix });
    const L = [
      ...at('D1', [
        ['first-at-r', `${d0}*(1+${a})`, 'You let the first dividend grow with the required return. Dividends grow with the dividend growth rate; the required return is only for discounting.', fixD],
        ['first-plus-g', `${d0}+${g}`, 'You added the growth rate to the dividend as if it was money. A growth rate is a percent, so multiply by (1 + growth).', fixD],
        ['first-twice', `${d0}*(1+${g})^2`, 'You let the first dividend grow two years. From today to year 1 is one year of growth.', fixD],
        ['first-minus-g', `${d0}*(1-${g})`, 'You made the dividend smaller. It grows, so multiply by (1 + growth).', fixD],
      ]),
      V('no-dollar', { D2: `=D1*(1+${a})`, D3: `=D2*(1+${b})`, D4: `=D3*(1+${c})`, D5: '=D4', D6: '=D5', D7: '=D6' }, 'D7', 'The growth cell moved when you copied the dividend formula down. The later years use the required returns and then empty cells as the growth rate.', 'Put $ signs around the growth cell before you copy the formula, so every year uses the same growth.'),
      V('no-dollar-six', { D2: `=D1*(1+${a})`, D3: `=D2*(1+${b})`, D4: `=D3*(1+${c})`, D5: '=D4', D6: '=D5' }, 'D6', 'The growth cell moved down when you copied the dividend formula. The later years then use the required returns, and after that empty cells, as the growth rate. All years need the same growth cell.', 'Put $ signs in the growth cell before you copy the formula. Then every year uses the same growth.'),
      V('simple-growth', col((t) => `${d0}*(1+${g}*${t})`), 'D7', 'You let the dividends grow by the same amount every year. Growth of a percent per year builds on the dividend of the year before.', fixD),
      V('flat-dividends', Object.fromEntries([2, 3, 4, 5, 6, 7].map((t) => ['D' + t, '=D' + (t - 1)])), 'D7', 'You kept the dividend the same after year 1. It grows every year.', fixD),
      ...at('D8', [
        ['p6-one-discount', `D7/(${c}-${g})/(1+${c})`, 'You discounted the price at year 6 one more year. The formula with the dividend of year 7 already gives the value at year 6.', fix8],
        ['p6-today', `D7/(${c}-${g})/(1+${c})^6`, 'You discounted the price back to today. The question asks for the price AT year 6, so it stays in year 6.', fix8],
        ['p6-div8', `D7*(1+${g})/(${c}-${g})`, 'You used the dividend of year 8. The price at year 6 comes from the next dividend, the one of year 7.', fix8],
        ['p6-d1', `D1/(${c}-${g})`, 'You used the dividend of year 1. The price at year 6 comes from the dividend that follows it, the one of year 7.', fix8],
        ['p6-reversed', `D7/(${g}-${c})`, 'You subtracted the wrong way round: growth minus rate. It must be rate minus growth.', fix8],
        ['p6-no-brackets', `D7/${c}-${g}`, 'The brackets around (rate minus growth) are missing, so the sheet divides by the rate first and then takes the growth off.', fix8],
        ['p6-times', `D7*(${c}-${g})`, 'You multiplied by (rate minus growth). To get a price from a dividend you must divide.', fix8],
        ['p6-sum-rates', `D7/(${a}+${b}+${c}-${g})`, 'You added the three required returns. After year 6 only the last rate counts.', fix8],
        ['p6-six-years-only', `NPV(${c},D1:D6)`, 'You added the discounted dividends of the first 6 years. The price at year 6 is the value of the dividends AFTER year 6.', fix8],
        ['p6-div6-plus', `D6+D7/(${c}-${g})`, 'You added the dividend of year 6. The price at year 6 is the value just after that dividend is paid.', fix8],
      ]),
      ...at('D9', [
        ['p3-only-price', `D8/(1+${b})^3`, 'You only discounted the price at year 6 and left out the dividends of years 4, 5 and 6. The owner of the share gets them too.', fix9],
        ['p3-six-years', `NPV(${b},D4,D5,D6)+D8/(1+${b})^6`, 'You discounted the price at year 6 over 6 years. You only go back to year 3, so it is 3 years.', fix9],
        ['p3-price-after-rate', `NPV(${b},D4,D5,D6)+D8/(1+${c})^3`, 'You discounted the price at year 6 with the rate for after year 6. The way from year 6 back to year 3 lies in years 4 to 6, so use the rate for those years.', fix9],
        ['p3-price-one-year', `NPV(${b},D4,D5,D6)+D8/(1+${b})`, 'You discounted the price at year 6 for one year only. From year 6 back to year 3 is 3 years.', fix9],
        ['p3-price-four', `NPV(${b},D4,D5,D6,D8)`, 'You put the price at year 6 as a separate cash flow after the dividend of year 6, so NPV discounts it 4 years. It belongs to the same date as the dividend of year 6: 3 years.', 'Add the price at year 6 to the dividend of year 6 inside NPV.'],
        ['p3-powers-456', `D4/(1+${b})^4+D5/(1+${b})^5+(D6+D8)/(1+${b})^6`, 'You discounted all the way back to today (4, 5 and 6 years). The price at year 3 needs only the years back to year 3: 1, 2 and 3.', fix9],
        ['p3-all-dividends', `NPV(${b},D1:D6)+D8/(1+${b})^6`, 'You counted the dividends of years 1 to 3 too and went back to today. A price at year 3 only holds what comes after year 3, moved back to year 3.', fix9],
        ['p3-all-dividends-three', `NPV(${b},D1:D3)+D8/(1+${b})^3`, 'You used the dividends of years 1, 2 and 3. A price at year 3 holds what comes after it: the dividends of years 4, 5 and 6.', fix9],
        ['p3-back-by-growth', `D8/(1+${g})^3`, 'You went back from year 6 to year 3 with the growth rate. Here the rate changes on the way, so the price must be worked out by discounting.', fix9],
        ['p3-gordon-after', `D4/(${c}-${g})`, 'You used the growing-dividend formula at year 3 with the rate after year 6. That formula needs one rate for all later years, and years 4 to 6 have another rate.', fix9],
        ['p3-two-years', `NPV(${b},D4,D5+D8)`, 'You stopped at year 5 and put the price at year 6 there. It belongs in year 6, together with the dividend of year 6.', fix9],
      ]),
      ...at('D10', [
        ['p0-only-price', `D9/(1+${a})^3`, 'You only discounted the price at year 3 and left out the dividends of years 1, 2 and 3.', fix10],
        ['p0-one-rate-all', `NPV(${a},D1:D6)+D8/(1+${a})^6`, 'You discounted everything from years 1 to 6 with the rate for years 1 to 3. The way from year 6 back to year 3 has its own rate, the one for years 4 to 6.', 'Start from the price at year 3, which already holds years 4 to 6, and discount it 3 years with the rate for years 1 to 3.'],
        ['p0-rates-by-year', `NPV(${a},D1:D3)+D4/(1+${b})^4+D5/(1+${b})^5+(D6+D8)/(1+${b})^6`, 'For the way from year 3 back to today you used the rate for years 4 to 6 on the money that comes after year 3. The first three years have their own rate: the one for years 1 to 3.', fix10],
        ['p0-rates-by-year-after', `NPV(${a},D1:D3)+D4/(1+${b})^4+D5/(1+${b})^5+D6/(1+${b})^6+D8/(1+${c})^6`, 'You discounted each part all the way to today with the rate of its own period. Money must pass through every period on its way back, with the rate of that period.', fix10],
        ['p0-price6-skips', `NPV(${a},D1:D3)+D8/(1+${b})^3/(1+${a})^3`, 'You left out the dividends of years 4, 5 and 6. The price at year 3 holds them, so use that price.', fix10],
        ['p0-price3-one-year', `NPV(${a},D1:D3)+D9/(1+${a})`, 'You discounted the price at year 3 for one year only. It lies 3 years ahead.', fix10],
        ['p0-price3-four', `NPV(${a},D1:D3,D9)`, 'You put the price at year 3 as a separate cash flow after the dividend of year 3, so NPV discounts it 4 years. It belongs to year 3.', 'Add the price at year 3 to the dividend of year 3 inside NPV.'],
        ['p0-price3-rate46', `NPV(${a},D1:D3)+D9/(1+${b})^3`, 'You discounted the price at year 3 with the rate for years 4 to 6. The way from year 3 back to today lies in years 1 to 3.', fix10],
        ['p0-rate-after', `NPV(${c},D1,D2,D3+D9)`, 'You used the rate for after year 6. The way from year 3 back to today lies in years 1 to 3, so use the rate for those years.', fix10],
        ['p0-rate-average', `NPV(AVERAGE(${a},${b},${c}),D1,D2,D3+D9)`, 'You discounted with the average of the three rates. Years 1 to 3 have their own rate.', fix10],
        ['p0-back-by-growth', `D9/(1+${g})^3`, 'You went back from year 3 to today with the growth rate. The rate changes later on, so the price must be worked out by discounting.', fix10],
        ['p0-with-d0', `${d0}+NPV(${a},D1,D2,D3+D9)`, 'You added the dividend that was just paid. A buyer today does not get it any more.', fix10],
        ['p0-d0-inside', `NPV(${a},${d0},D1,D2,D3+D9)`, 'You put the dividend that was just paid into NPV as the first cash flow. It is already paid, and it pushes all the others one year too far.', fix10],
        ['p0-both-prices', `NPV(${a},D1,D2,D3+D9)+D8/(1+${a})^6`, 'You counted the price at year 6 on top of the price at year 3. The price at year 3 already holds it.', fix10],
        ['p0-d1-from-gordon-after', `D1/(${c}-${g})`, 'You used the growing-dividend formula from today with the rate after year 6. The first six years have other rates.', fix10],
      ]),
    ];
    const all = [...base, ...L], out = [...L, ...grow(ref.cells, all, 'D8', ['D1', 'D7'])];
    out.push(layout(ref, all, { G1: `=NPV(${b},D4:D6)`, G2: `=D8/(1+${b})^3`, D9: '=G1+G2', G3: `=NPV(${a},D1:D3)`, G4: `=D9/(1+${a})^3`, D10: '=G3+G4' },
      { G1: 'Value at year 3 of the dividends of years 4, 5 and 6', G2: 'Value at year 3 of the price at year 6', G3: 'Value today of the dividends of years 1, 2 and 3', G4: 'Value today of the price at year 3' }, [
        ...[['G1', 'D4:D6', b, 'D4+D5+D6', 'D3:D5', 'D4:D5', '4, 5 and 6', 'year 3', a, 'y3'], ['G3', 'D1:D3', a, 'D1+D2+D3', 'D2:D4', 'D1:D2', '1, 2 and 3', 'today', b, 'y0']].flatMap(([s, rg, r, sum, sh, sho, yy, to, ro, p]) => at(s, [
          ['divs-raw', sum, `You added the dividends of years ${yy} without discounting them back to ${to}.`, `Use NPV with the dividends of years ${yy}.`],
          ['divs-shifted', `NPV(${r},${sh})`, `Your NPV range is one year off. It must hold the dividends of years ${yy}.`, `Use NPV with the dividends of years ${yy}.`],
          ['divs-short', `NPV(${r},${sho})`, `Your NPV range stops one year too early. It must hold the dividends of years ${yy}.`, `Use NPV with the dividends of years ${yy}.`],
          ['divs-other-rate', `NPV(${ro},${rg})`, `You discounted the dividends of years ${yy} with the rate of another period.`, `Use the rate that belongs to years ${yy}.`],
          ['divs-after-rate', `NPV(${c},${rg})`, `You discounted the dividends of years ${yy} with the rate for after year 6.`, `Use the rate that belongs to years ${yy}.`],
          ['divs-lump', `(${sum})/(1+${r})^3`, 'You added the three dividends first and discounted the total 3 years. Each dividend must be discounted for its own number of years.', `Use NPV with the dividends of years ${yy}.`],
          ['divs-lump-one', `(${sum})/(1+${r})`, 'You added the three dividends first and discounted the total one year. Each dividend must be discounted for its own number of years.', `Use NPV with the dividends of years ${yy}.`],
        ], p + '-')),
        ...[['G2', 'D8', b, 'year 6', 'year 3', a, 'y3'], ['G4', 'D9', a, 'year 3', 'today', b, 'y0']].flatMap(([s, P, r, from, to, ro, p]) => at(s, [
          ['price-raw', P, `You did not discount the price at ${from}. It must be moved back to ${to}, which is 3 years.`, 'Divide the price by (1 + rate)^3.'],
          ['price-1', `${P}/(1+${r})`, `You discounted the price at ${from} for one year only. Back to ${to} is 3 years.`, 'Divide the price by (1 + rate)^3.'],
          ['price-2', `${P}/(1+${r})^2`, `You discounted the price at ${from} for 2 years. Back to ${to} is 3 years.`, 'Divide the price by (1 + rate)^3.'],
          ['price-4', `${P}/(1+${r})^4`, `You discounted the price at ${from} for 4 years. Back to ${to} is 3 years.`, 'Divide the price by (1 + rate)^3.'],
          ['price-6', `${P}/(1+${r})^6`, `You discounted the price at ${from} for 6 years. Back to ${to} is 3 years.`, 'Divide the price by (1 + rate)^3.'],
          ['price-simple', `${P}/(1+${r}*3)`, 'You discounted with simple interest (rate times 3). The years must be a power: (1 + rate)^3.', 'Divide the price by (1 + rate)^3.'],
          ['price-other-rate', `${P}/(1+${ro})^3`, `You discounted the price at ${from} with the rate of another period.`, `Use the rate that holds between ${to} and ${from}.`],
          ['price-after-rate', `${P}/(1+${c})^3`, `You discounted the price at ${from} with the rate for after year 6.`, `Use the rate that holds between ${to} and ${from}.`],
          ['price-forward', `${P}*(1+${r})^3`, `You multiplied by (1 + rate)^3, which moves money forward. To go back from ${from} to ${to} you must divide.`, 'Divide the price by (1 + rate)^3.'],
          ['price-brackets', `${P}/1+${r}^3`, 'The brackets around (1 + rate) are missing, so nothing is discounted.', 'Divide the price by (1 + rate)^3, with the brackets.'],
        ], p + '-')),
      ], [['D9', ['G1', 'G2']], ['D10', ['G3', 'G4']]]));
    return out;
  },
  'fisher': (ex, d, ref, base) => {
    const F = d.at(/Target/), n = d.at(/^Years$/), r = d.at(/Return on investments/), i = d.at(/Inflation/);
    const fix1 = 'Use (1 + return) / (1 + inflation) minus 1.', fix2 = 'Use PMT(real rate, years, 0, -target).';
    const L = [
      ...at('D1', [
        ['real-all-years', `((1+${r})/(1+${i}))^${n}-1`, 'You worked out the real growth over ALL the years together. The question asks for the real rate of ONE year, and the saving formula needs the yearly rate too.', 'Leave out the power with the years: (1 + return) / (1 + inflation) minus 1.'],
        ['real-divided', `${r}/${i}`, 'You divided the return by the inflation. You must divide the growth factors, each with 1 in front.', fix1],
        ['real-missing-top-one', `${r}/(1+${i})`, 'You divided only the return by (1 + inflation). The top must be (1 + return), and at the end you take 1 away.', fix1],
        ['real-gap-over-return', `(${r}-${i})/(1+${r})`, 'You divided the gap between return and inflation by (1 + return). To take out inflation you divide by (1 + INFLATION).', fix1],
        ['real-reversed-gap', `${i}-${r}`, 'You took inflation minus return. The real rate is what is left of the return after inflation, and it is found by dividing the growth factors.', fix1],
        ['real-one-plus-gap', `1+${r}-${i}`, 'You gave 1 plus the gap between return and inflation. A rate has no 1 in it, and the exact way is to divide the growth factors.', fix1],
        ['real-average', `(${r}+${i})/2`, 'You took the average of the return and the inflation. The real rate is the return with the inflation taken out.', fix1],
        ['real-times', `${r}*(1-${i})`, 'You took the inflation off as a percent of the return. The whole growth factor (1 + return) must be divided by (1 + inflation).', fix1],
        ['real-no-brackets', `(1+${r})/1+${i}-1`, 'Your number is the return PLUS the inflation. Inflation makes money worth less, so it must come out of the return: divide by the whole (1 + inflation), with brackets.', fix1],
        ['real-is-inflation', `${i}`, 'You gave the inflation itself. The real rate is what the investment earns on top of inflation.', fix1],
      ]),
      ...at('D2', [
        ['save-lump-spread', `${F}/(1+D1)^${n}/${n}`, 'You discounted the target to today and divided it by the years. The savings are paid year by year and each one earns interest for a different time, so the annuity formula is needed.', fix2],
        ['save-lump', `${F}/(1+D1)^${n}`, 'You worked out one single amount to put away today. The question asks for the same amount every year.', fix2],
        ['save-one-more', `PMT(D1,${n}+1,0,-${F})`, 'You counted one year too many. You save once at the end of each year until you retire.', fix2],
        ['save-monthly', `PMT(D1/12,${n}*12,0,-${F})`, 'You worked out a saving per month. The question asks for the saving per year.', fix2],
        ['save-month-part', `PMT(D1,${n},0,-${F})/12`, 'You divided the yearly saving by 12. The question asks for the saving per year.', fix2],
        ['save-discounted-target', `PMT(D1,${n},0,-${F}/(1+D1)^${n})`, 'You discounted the target to today and still used it as the amount at the end. The fourth part of PMT is the amount you want at the END.', fix2],
        ['save-forever', `${F}*D1/(1+D1)^${n}`, 'You forgot the minus 1 in the savings formula: the bottom must be (1 + rate)^years minus 1.', fix2],
        ['save-no-rate', `${F}/((1+D1)^${n}-1)`, 'You forgot to multiply by the rate. The saving is target times rate, divided by ((1 + rate)^years minus 1).', fix2],
        ['save-simple', `${F}/(${n}*(1+D1))`, 'You divided the target by the years and took off one year of interest. Each saving earns interest for a different number of years.', fix2],
        ['save-factor-rate', `PMT(1+D1,${n},0,-${F})`, 'You put the growth factor (with the 1) into PMT as the rate. PMT needs only the rate itself.', fix2],
        ['save-whole-number', `PMT(D1*100,${n},0,-${F})`, 'You used the real rate as a whole number and not as a percent.', fix2],
        ['save-extra-deflate', `PMT(D1,${n},0,-${F})/(1+${i})`, 'You divided the saving by (1 + inflation) at the end. The real rate already takes care of inflation.', fix2],
        ['save-extra-deflate-all', `PMT(D1,${n},0,-${F})/(1+${i})^${n}`, 'You took inflation out of the saving again. The real rate already takes care of inflation.', fix2],
        ['save-inflated-end', `PMT(D1,${n},0,-${F})*(1+${i})^${n}`, 'You added inflation to the saving at the end. The question asks for the saving in real terms, in the money of today.', fix2],
        ['save-real-gap', `PMT(${r}-${i},${n},0,-${F})`, 'As the rate for the saving you used return minus inflation as the rate. That is only a rough real rate; use the exact one from the first question.', fix2],
        ['save-pv-both', `PMT(D1,${n},${F})`, 'You gave the target as an amount you have TODAY, so PMT works out a loan payment. The target is the amount at the end.', 'Put 0 in the third place of PMT and the target in the fourth.'],
        ['save-pv-both-minus', `PMT(D1,${n},-${F},-${F})`, 'You gave the target twice in PMT, as the amount today and as the amount at the end. You start with nothing.', 'Put 0 in the third place of PMT and the target in the fourth.'],
      ]),
    ];
    const all = [...base, ...L], out = [...L];
    out.push(layout(ref, all, { G1: `=1+${r}`, G2: `=1+${i}`, G3: '=G1/G2', D1: '=G3-1', G4: `=(1+D1)^${n}`, G5: '=(G4-1)/D1', D2: `=${F}/G5` },
      { G1: 'Growth factor of the investment: 1 plus the return', G2: 'Growth factor of prices: 1 plus inflation', G3: 'Real growth factor of one year: growth of the investment divided by growth of prices', G4: 'Real growth factor over all the years: (1 + real rate) to the power of the years', G5: 'Savings factor: what saving 1 at the end of every year grows to' }, [
        ...at('G3', [
          ['fac-power', `(G1/G2)^${n}`, 'You raised the real growth factor to the power of the years. The real rate asked for is the rate of ONE year, so no power is needed here.', 'Use the growth factor of one year.'],
          ['fac-times', 'G1*G2', 'You multiplied the two growth factors. That adds inflation on top; to take it out you must divide.', 'Divide (1 + return) by (1 + inflation).'],
          ['fac-upside', 'G2/G1', 'You divided the wrong way round. The growth of the investment goes on top and the growth of prices below.', 'Divide (1 + return) by (1 + inflation).'],
          ['fac-minus', 'G1-G2+1', 'You subtracted the growth factors. That is only a rough way; the exact real rate comes from dividing them.', 'Divide (1 + return) by (1 + inflation).'],
        ]),
        ...at('G4', [
          ['pow-short', `(1+D1)^(${n}-1)`, 'You used one year too few as the power.', 'Use the full number of years.'],
          ['pow-long', `(1+D1)^(${n}+1)`, 'You used one year too many as the power.', 'Use the number of years as it is.'],
          ['pow-simple', `1+D1*${n}`, 'You used simple interest (rate times years). The savings earn interest on interest, so the years must be a power.', 'Use (1 + real rate) to the power of the years.'],
          ['pow-nominal', `(1+${r})^${n}`, 'You used the nominal return. The target is in the money of today, so the real rate is needed.', 'Use (1 + real rate) to the power of the years.'],
        ]),
        ...at('G5', [
          ['ann-present', '(1-1/G4)/D1', 'You used the factor for the value TODAY of yearly payments. The savings must grow to the target at the END, so use the future value factor.', 'Use ((1 + real rate)^years minus 1) / real rate.'],
          ['ann-start', '(G4-1)/D1*(1+D1)', 'You counted the savings as paid at the start of each year. The question says at the end of each year.', 'Leave out the extra factor (1 + rate).'],
          ['ann-no-minus', 'G4/D1', 'You forgot the minus 1 in the savings factor.', 'Use ((1 + real rate)^years minus 1) / real rate.'],
          ['ann-no-div', 'G4-1', 'You forgot to divide by the real rate in the savings factor.', 'Use ((1 + real rate)^years minus 1) / real rate.'],
          ['ann-years', `${n}`, 'You only counted the years and left out the interest that the savings earn.', 'Use ((1 + real rate)^years minus 1) / real rate.'],
          ['ann-lump', `G4*${n}`, 'You let every yearly saving earn interest for all the years. Only the first saving earns that long; the later ones earn less.', 'Use ((1 + real rate)^years minus 1) / real rate.'],
          ['ann-lump-only', 'G4', 'You treated the saving as one single amount paid today. It is paid every year.', 'Use ((1 + real rate)^years minus 1) / real rate.'],
        ]),
      ], [['D1', ['G3'], false], ['G5', ['G4']], ['D2', ['G4', 'G5'], false]]));
    return out;
  },
  'gordon-solve': (ex, d, ref, base) => {
    const P = d.at(/Share price/);
    if (!d.has(/Dividend just paid/)) { // find D0
      const R = d.at(/Required return/), g = d.at(/growth/), fx = "Multiply the price by (required return minus growth) and divide that by (1 + growth).", back = "Divide next year's dividend by (1 + growth).";
      const L = [
        ...at('D1', [
          ['spread-doubled', `${P}*(${R}-${g})*(1+${g})`, "You let the dividend grow one more year. Price times (required return minus growth) already is next year's dividend.", 'Multiply the price by (required return minus growth), nothing more.'],
          ['price-grown', `${P}*(1+${g})*(${R}-${g})/(1+${R})`, 'You moved the price in time before you used it. The formula works with the price of today.', 'Multiply the price of today by (required return minus growth).'],
          ['spread-whole-number', `${P}*(${R}-${g})*100`, 'You used the rates as whole numbers and not as percents, so the dividend is a hundred times too big.', 'Use the rate cells as they are.'],
          ['spread-no-brackets', `${P}*${R}-${g}*1`, 'The brackets around (required return minus growth) are missing.', 'Multiply the price by (required return minus growth), with the brackets.'],
          ['gain-only', `${P}*${g}`, 'You used the rise in the price (price times growth) as the dividend. The dividend is the other part of the return: price times (required return minus growth).', 'Multiply the price by (required return minus growth).'],
        ]),
        ...at('D2', [
          ['minus-growth-number', `D1-${g}`, "You subtracted the growth rate from the dividend as if it was money. Going back one year means dividing by (1 + growth).", back],
          ['less-percent', `D1*(1-${g})`, "You took the growth percent off next year's dividend. The growth is a percent of the OLD dividend, so you must divide by (1 + growth).", back],
          ['one-minus-growth', `D1/(1-${g})`, "You divided by (1 minus growth). Next year's dividend is the old one times (1 PLUS growth), so divide by that.", back],
          ['divided-by-growth', `D1/${g}`, 'You divided by the growth rate alone. The 1 is missing: the dividend grows by the factor (1 + growth).', back],
          ['minus-growth-of-price', `D1-${P}*${g}`, "You took price times growth off once more. The growth was already taken off in (required return minus growth).", back],
          ['cum-dividend', `${P}*(${R}-${g})/(1+${R})`, 'Your number is price times (required return minus growth), divided by (1 + REQUIRED RETURN). That comes out when you go back one year with the required return, and also when you count the dividend just paid as a part of the price. The price is without that dividend, and dividends change by the growth rate.', fx],
          ['back-both', `D1/(1+${g})/(1+${R})`, 'You also divided by (1 + required return). Only the growth lies between the dividend just paid and the next one.', back],
        ]),
      ];
      const b2 = base.map((e) => (e.id === 'back-with-r' ? null : e)).filter(Boolean), all = [...L, ...b2], out = [...L, ...grow(ref.cells, L, 'D2', ['D1'], false), ...grow(ref.cells, at('D1', [
        ['x-no-growth', `${P}*${R}`, 'You left the growth out of the first step: it must be price times (required return minus growth).', 'Multiply the price by (required return minus growth).'],
        ['x-plus-growth', `${P}*(${R}+${g})`, 'You added the growth in the first step: it must be price times (required return MINUS growth).', 'Multiply the price by (required return minus growth).'],
        ['x-divided', `${P}/(${R}-${g})`, 'You divided the price by (required return minus growth) in the first step. To get the dividend you must multiply.', 'Multiply the price by (required return minus growth).'],
      ]).concat(L.filter((e) => e.step === 'D2')), 'D2', ['D1'])];
      out.push(layout(ref, all, { G1: `=${R}-${g}`, G2: `=(1+${g})/G1`, G3: '=G2*1', D2: `=${P}/G3` },
        { G1: 'Required return minus growth', G2: 'Price as a multiple of the dividend just paid: (1 + growth) divided by (required return minus growth)', G3: 'The multiple by which the price is divided' }, [
          ...at('G1', [
            ['spr-plus', `${R}+${g}`, 'You added the growth to the required return. The formula needs required return MINUS growth.', 'Subtract the growth from the required return.'],
            ['spr-reversed', `${g}-${R}`, 'You subtracted the wrong way round. It must be required return minus growth.', 'Subtract the growth from the required return.'],
            ['spr-ratio', `(1+${R})/(1+${g})-1`, 'You used (1 + required return) / (1 + growth) minus 1 in place of the simple difference. That number already holds a division by (1 + growth).', 'Use required return minus growth, and divide by (1 + growth) at the end.'],
            ['spr-none', `${R}*1`, 'You used the required return without taking the growth off.', 'Subtract the growth from the required return.'],
          ]),
          ...at('G2', [
            ['mult-next', '1/G1', "You left out (1 + growth) in the multiple. Without it the price is compared with NEXT year's dividend, and you want the dividend just paid.", 'Use (1 + growth) / (required return minus growth).'],
          ]),
          ...at('G3', [
            ['plus-one-dividend', '1+G2', 'You added 1 to the multiple, as if the price still held the dividend that was just paid. The buyer of the share does not get that dividend any more, so the price holds only the future ones.', 'Do not add 1: divide the price by (1 + growth) / (required return minus growth).'],
          ]),
        ], [['G2', ['G1'], false], ['D2', ['G1', 'G2'], false]]));
      out.push(layout(ref, all, { H1: `=${P}*${R}`, H2: `=${P}*${g}`, D1: '=H1-H2' },
        { H1: 'Yearly return in money: price times required return', H2: 'Yearly rise in the price in money: price times growth' }, [
          ...at('H1', [['money-return-spread', `${P}*(${R}-${g})`, 'You took the growth off already in this step, so it is taken off twice later.', 'Use price times required return here.']]),
          ...at('H2', [['money-gain-of-return', `H1*${g}`, 'You took the growth of the return in money. The price itself grows, so the rise is price times growth.', 'Use price times growth.']]),
          ...at('D1', [['money-added', 'H1+H2', 'You added the rise in the price to the return. The return in money is dividend plus rise, so the dividend is the return MINUS the rise.', 'Subtract the rise in the price from the return.']]),
        ], [['D1', ['H1', 'H2'], false]]));
      // the combined text replaces the old entry with the same number
      base.splice(0, base.length, ...b2);
      return out;
    }
    const D0 = d.at(/Dividend just paid/);
    if (d.has(/Dividend growth/)) { // find R
      const g = d.at(/Dividend growth/), fx = "Use next year's dividend divided by the price, plus the growth.", f1 = "Next year's dividend is the dividend just paid times (1 + growth).";
      const L = [
        ...at('D1', [
          ['d1-minus', `${D0}*(1-${g})`, 'You made the dividend smaller. It grows, so multiply by (1 + growth).', f1],
          ['d1-over', `${D0}/${g}`, 'You divided the dividend by the growth rate. It grows by a percent, so multiply by (1 + growth).', f1],
          ['d1-percent-money', `${D0}*(1+${g}/100)`, 'You divided the growth percent by 100 once more. The cell with the % sign already is a percent.', f1],
        ]),
        ...at('D2', [
          ['grown-yield', `D1/${P}*(1+${g})`, 'You multiplied the dividend yield by (1 + growth). The growth must be ADDED: the return is dividend yield plus growth.', fx],
          ['yield-times-growth', `D1/${P}*${g}`, 'You multiplied the dividend yield by the growth. The two parts of the return must be added.', fx],
          ['compound-parts', `(1+D1/${P})*(1+${g})-1`, 'You multiplied the dividend yield and the growth as growth factors. In this model the two parts are simply added.', fx],
          ['price-less-dividend', `D1/(${P}-${D0})+${g}`, 'You took the dividend just paid off the price. The price given is already without that dividend.', fx],
          ['price-plus-dividend', `D1/(${P}+${D0})+${g}`, 'You added the dividend to the price below the line. The dividend yield is measured against the price alone.', fx],
          ['price-grown', `D1/(${P}*(1+${g}))+${g}`, "You divided by next year's price. The buyer pays the price of today.", fx],
          ['growth-twice', `D1/${P}+2*${g}`, 'You added the growth twice. The return is dividend yield plus growth, once.', fx],
          ['growth-first-bracket', `D1/${P}+(1+${g})`, 'You added (1 + growth). Only the growth rate itself is a part of the return.', fx],
          ['yield-hundred', `D1/${P}*100+${g}`, 'You multiplied the dividend yield by 100 and then added a percent. Both parts must be written in the same way.', fx],
          ['r-is-growth', `${g}*1`, 'You gave only the growth. The owner also gets the dividend, so the dividend yield must be added.', fx],
          ['diff-price', `(${P}*(1+${g})-${P})/${P}`, 'You gave only the rise in the price. The owner also gets the dividend.', fx],
        ]),
      ];
      const all = [...base, ...L], out = [...L, ...grow(ref.cells, all, 'D2', ['D1'])];
      out.push(layout(ref, all, { G1: `=D1/${P}`, D2: `=G1+${g}` }, { G1: "Dividend yield: next year's dividend divided by the price" }, [
        ...at('G1', [
          ['yld-d0', `${D0}/${P}`, "You used the dividend just paid for the dividend yield. The buyer gets NEXT year's dividend, which is one year of growth bigger.", f1],
          ['yld-upside', `${P}/D1`, 'You divided the price by the dividend. The dividend yield is the dividend divided by the price.', "Divide next year's dividend by the price."],
          ['yld-upside-d0', `${P}/${D0}`, 'You divided the price by the dividend just paid. The dividend yield is the NEXT dividend divided by the price.', "Divide next year's dividend by the price."],
          ['yld-as-percent', `${D0}/100`, 'You read the dividend in money as a percent. The dividend is an amount per share, so it must be compared with the price.', "Divide next year's dividend by the price."],
          ['yld-twice-grown', `D1*(1+${g})/${P}`, 'You let the dividend grow two years. The dividend yield uses the next dividend, one year ahead.', f1],
        ]),
        ...at('D2', [
          ['sum-minus', `G1-${g}`, 'You subtracted the growth. The return is what the owner gets from the dividend PLUS the rise in the price.', fx],
          ['sum-none', 'G1', 'You stopped at the dividend yield. The price grows too, so the growth must be added.', fx],
          ['sum-reversed', `${g}-G1`, 'You subtracted the dividend yield from the growth. The two parts must be added.', fx],
          ['sum-times', `G1*(1+${g})`, 'You multiplied by (1 + growth). The growth must be added to the dividend yield.', fx],
          ['sum-average', `(G1+${g})/2`, 'You took the average of the dividend yield and the growth. The owner gets both, so add them.', fx],
        ]),
      ], [['D2', ['D1', 'G1']]]));
      return out;
    }
    const R = d.at(/Required return/), y = `${D0}/${P}`, fx = 'Use (price times required return minus dividend just paid) / (price plus dividend just paid).'; // find g
    const L = [
      ...at('D1', [
        ['g-over-one-plus-r', `(${R}-${y})/(1+${R})`, 'You divided by (1 + required return). The dividend grows with g, so the bottom must be 1 plus dividend / price.', fx],
        ['g-over-one-minus-y', `(${R}-${y})/(1-${y})`, 'You divided by (1 minus dividend / price). When you solve the formula for g the bottom is 1 PLUS dividend / price.', fx],
        ['g-discounted-dividend', `${R}-${y}/(1+${R})`, 'You discounted the dividend just paid. The formula needs the next dividend, which is the one just paid times (1 + g).', fx],
        ['g-ratio', `(1+${R})/(1+${y})`, 'You forgot to subtract 1 at the end: this is the growth factor, not the growth rate.', fx],
        ['g-is-r', `${R}*1`, 'You gave the required return as the growth. A part of the return comes from the dividend, so the growth is smaller.', fx],
        ['g-price-over-dividend', `${R}-${P}/${D0}`, 'You divided the price by the dividend. The dividend yield is the dividend divided by the price.', fx],
        ['g-return-money', `${P}*${R}/(${P}+${D0})`, 'You left out "minus dividend just paid" on top. The top is the return in money minus the dividend.', fx],
        ['g-top-only', `${P}*${R}-${D0}`, 'You stopped at the top part, which is an amount of money. It must still be divided by price plus dividend.', fx],
        ['g-over-dividend', `(${P}*${R}-${D0})/${D0}`, 'You divided by the dividend. The bottom must be price plus dividend.', fx],
        ['g-dividend-percent', `${R}-${D0}/100`, 'You read the dividend in money as a percent. It must be compared with the price.', fx],
        ['g-half', `(${R}-${y})/2`, 'You divided the gap between return and dividend yield by 2. There is no such step in the formula.', fx],
      ]),
    ];
    const all = [...base, ...L], out = [...L];
    out.push(layout(ref, all, { G1: `=${P}*${R}`, G2: `=G1-${D0}`, G3: `=${P}+${D0}`, D1: '=G2/G3' },
      { G1: 'Yearly return in money: price times required return', G2: 'Top part: the return in money minus the dividend just paid', G3: 'Bottom part: price plus dividend just paid' }, [
        ...at('G2', [
          ['top-plus', `G1+${D0}`, 'You added the dividend on top. When you solve for g it must be subtracted.', fx],
          ['top-reversed', `${D0}-G1`, 'You subtracted the wrong way round on top. It must be the return in money minus the dividend.', fx],
          ['top-grown', `G1-${D0}*(1+${R})`, 'You let the dividend grow with the required return. Solve the formula with the dividend just paid as it is.', fx],
        ]),
        ...at('G3', [
          ['bottom-price', `${P}*1`, 'You divided by the price alone. The next dividend also grows with g, and that adds the dividend just paid to the bottom.', fx],
          ['bottom-minus', `${P}-${D0}`, 'You subtracted the dividend from the price in the bottom part. It must be added.', fx],
          ['bottom-r', `${P}*(1+${R})`, 'You used the price times (1 + required return) in the bottom part. It must be price plus dividend just paid.', fx],
        ]),
      ], [['D1', ['G2', 'G3'], false]]));
    out.push(layout(ref, all, { H1: `=${y}`, H2: `=${R}-H1`, H3: '=1+H1', D1: '=H2/H3' },
      { H1: 'Dividend just paid divided by the price', H2: 'Required return minus that dividend yield', H3: '1 plus that dividend yield: needed because the next dividend has grown by g already' }, [
        ...at('H1', [
          ['h-upside', `${P}/${D0}`, 'You divided the price by the dividend. The dividend yield is the dividend divided by the price.', 'Divide the dividend by the price.'],
          ['h-percent', `${D0}/100`, 'You read the dividend in money as a percent. It must be compared with the price.', 'Divide the dividend by the price.'],
          ['h-grown-r', `${D0}*(1+${R})/${P}`, 'You let the dividend grow with the required return. It grows with g, the number you are looking for.', fx],
        ]),
        ...at('H2', [
          ['h-plus', `${R}+H1`, 'You added the dividend yield to the required return. The growth is what is left of the return after the dividend, so subtract.', fx],
          ['h-reversed', `H1-${R}`, 'You subtracted the wrong way round. It must be required return minus dividend yield.', fx],
        ]),
      ], [['D1', ['H1', 'H2'], false]]));
    return out;
  },
  'gordon': (ex, d, ref, base) => {
    const g = d.at(/Dividend growth/), R = d.at(/Required return/), D0 = d.at(/just paid/), k = d.at(/Years ahead/);
    const f1 = "Next year's dividend is the dividend just paid times (1 + growth).", f2 = "Use next year's dividend divided by (required return minus growth).", f3 = "Divide next year's dividend by the price today.", f4 = 'The price rises at the same rate as the dividend: use the growth rate, which is also required return minus dividend yield.', f5 = 'Use price today times (1 + growth) to the power of the years.';
    const L = [
      ...at('D1', [
        ['d1-shrunk', `${D0}*(1-${g})`, 'You wrote (1 minus growth). The next dividend is the old one times (1 PLUS growth).', f1],
        ['d1-k-years', `${D0}*(1+${g})^${k}`, 'You let the dividend grow over all the years ahead. The price today needs the dividend of NEXT year, one year of growth.', f1],
        ['d1-growth-only', `${D0}*${g}`, 'You worked out only the rise in the dividend. The next dividend is the old one plus the rise.', f1],
        ['d1-divided', `${D0}/(1+${g})`, 'You divided by (1 + growth), which goes back one year. The next dividend is one year forward, so multiply.', f1],
        ['d1-whole-number', `${D0}*(1+${g}*100)`, 'You used the growth as a whole number and not as a percent.', f1],
      ]),
      ...at('D2', [
        ['p0-reversed', `D1/(${g}-${R})`, 'You subtracted the wrong way round: growth minus return. It must be required return minus growth.', f2],
        ['p0-times', `D1*(${R}-${g})`, 'You multiplied by (required return minus growth). A price comes from dividing the dividend by it.', f2],
        ['p0-one-year', `D1/(1+${R})`, 'You only discounted the next dividend one year. The price is the value of all the later dividends too.', f2],
        ['p0-over-growth', `D1/${g}`, 'You divided by the growth. The bottom must be required return minus growth.', f2],
        ['p0-ratio', `D1/((1+${R})/(1+${g})-1)`, 'You divided by (1 + return)/(1 + growth) minus 1. The formula needs the simple difference: required return minus growth.', f2],
        ['p0-plus-d0', `${D0}+D1/(${R}-${g})`, 'You added the dividend that was just paid. A buyer today does not get it any more.', f2],
        ['p0-one-line', `${D0}*1+${g}/(${R}-${g})`, 'Your one long formula misses the brackets around (1 + growth), so the sheet divides only the growth.', "Work out next year's dividend in its own cell first and then divide it by (required return minus growth)."],
      ]),
      ...at('D3', [
        ['dy-upside', 'D2/D1', 'You divided the price by the dividend. The dividend yield is the dividend divided by the price.', f3],
        ['dy-read-percent', `${D0}/100`, 'You read the dividend in money as a percent. The dividend is an amount per share, so it must be divided by the price.', f3],
        ['dy-read-percent-d1', 'D1/100', "You divided next year's dividend by 100. The dividend yield compares the dividend with the price.", f3],
        ['dy-plus-g', `D1/D2+${g}`, 'You added the growth. That is the whole return; the dividend yield is only the dividend part.', f3],
        ['dy-minus-g', `D1/D2-${g}`, 'You took the growth off the dividend yield. The dividend yield is only dividend divided by price.', f3],
        ['dy-growth', `${g}*1`, 'You gave the growth rate. That is the other part of the return, from the rise in the price.', f3],
        ['dy-dividend', 'D1*1', 'You gave the dividend in money. A yield is a percent, so divide it by the price.', f3],
        ['dy-grown-again', `D1*(1+${g})/D2`, 'You let the dividend grow two years. The dividend yield uses the next dividend.', f3],
        ['dy-next-price', `D1/(D2*(1+${g}))`, 'You divided by the price of next year. The yield compares with the price a buyer pays today.', f3],
        ['dy-spread-g', `${R}+${g}`, 'You added the growth to the required return. The dividend yield is the required return MINUS the growth.', f3],
        ['dy-half', `${R}/2`, 'You split the required return in two equal parts. The dividend part must be worked out from the dividend and the price.', f3],
      ]),
      ...at('D4', [
        ['cg-total-years', `(1+${g})^${k}-1`, 'You gave the rise in the price over ALL the years together. The capital-gains yield is the rise in ONE year.', f4],
        ['cg-total-years-r', `(1+${R})^${k}-1`, 'You gave the rise over ALL the years together, and with the required return as growth. The capital-gains yield is the rise in ONE year, and the price grows with the dividend growth.', f4],
        ['cg-total-divided', `((1+${g})^${k}-1)/${k}`, 'You divided the total rise by the years. The rise builds on itself, so the yearly rate is the growth rate itself.', f4],
        ['cg-plus', `${R}+${g}`, 'You added the growth to the required return. The capital-gains yield is the return MINUS the dividend yield.', f4],
        ['cg-r-plus-dy', `${R}+D3`, 'You added the dividend yield to the required return. The return is made of both parts, so the capital-gains yield is return MINUS dividend yield.', f4],
        ['cg-factor', `1+${g}`, 'You gave the growth factor with the 1 in it. The yield is only the growth rate.', f4],
        ['cg-money', `D2*${g}`, 'You gave the rise in money. The capital-gains yield is a percent.', f4],
        ['cg-dy', 'D3*1', 'You gave the dividend yield again. The capital-gains yield is the other part of the return.', f4],
        ['cg-dividend-over-price', `${D0}*${g}/D2`, 'You compared the rise in the DIVIDEND with the price. The capital-gains yield is the rise in the PRICE compared with the price.', f4],
        ['cg-with-d0', `${R}-${D0}/D2`, 'You took off a dividend yield made with the dividend just paid. It must be the next dividend divided by the price.', f4],
        ['cg-half', `${g}/2`, 'You halved the growth rate. The price rises by the full growth rate every year.', f4],
        ['cg-zero', `${g}*0`, 'You gave 0. The price does rise: it follows the dividend.', f4],
        ['cg-simple-total', `${g}*${k}`, 'You multiplied the growth by the years. The capital-gains yield is the rise in ONE year.', f4],
      ]),
      ...at('D5', [
        ['pk-times-years', `D2*(1+${g})*${k}`, 'You multiplied by the number of years. The growth builds on itself, so the years must be a power.', f5],
        ['pk-cg-dy', `D2*(1+D3)^${k}`, 'You let the price grow with the dividend yield. The price grows with the dividend growth.', f5],
        ['pk-one-year', `D2*(1+${g})`, 'You let the price grow for one year only.', f5],
        ['pk-discount-r', `D2/(1+${R})^${k}`, 'You discounted the price. The question asks for a later price, so the price must grow.', f5],
        ['pk-dividend', `${D0}*(1+${g})^${k}`, 'You worked out the dividend of the later year. The question asks for the price.', f5],
        ['pk-uses-dk', `${D0}*(1+${g})^${k}/(${R}-${g})`, 'You used the dividend of that same year. A price comes from the NEXT dividend, one year later.', f5],
        ['pk-growth-whole', `D2*(1+${g}*100)^${k}`, 'You used the growth as a whole number and not as a percent.', f5],
        ['pk-brackets', `D2*1+${g}^${k}`, 'Your price is still about the price of today: it did not grow. The whole (1 + growth) belongs in brackets and must be repeated for every year.', f5],
        ['pk-plus-dividends', `D2*(1+${g})^${k}+D1*${k}`, 'You added the dividends of the years between. The price of the share does not hold dividends that are already paid.', f5],
        ['pk-minus-dividends', `D2-D1*${k}`, 'You took the dividends off the price. The price grows with the dividend growth every year.', f5],
        ['pk-net', `D2*(1+${R}-${g})^${k}`, 'You let the price grow with required return minus growth. That is the dividend yield; the price grows with the dividend growth.', f5],
      ]),
    ];
    const all = [...base, ...L], out = [...L, ...grow(ref.cells, all, 'D2', ['D1'])];
    out.push(layout(ref, all, { G1: `=${R}-${g}`, D2: '=D1/G1', D4: `=${R}-D3`, G2: `=(1+${g})^${k}`, D5: '=D2*G2' },
      { G1: 'Required return minus dividend growth', G2: 'Growth factor over the years ahead: (1 + growth) to the power of the years' }, [
        ...at('G1', [
          ['sp-plus', `${R}+${g}`, 'You added the growth to the required return. The formula needs required return MINUS growth.', 'Subtract the growth from the required return.'],
          ['sp-reversed', `${g}-${R}`, 'You subtracted the wrong way round. It must be required return minus growth.', 'Subtract the growth from the required return.'],
          ['sp-ratio', `(1+${R})/(1+${g})-1`, 'Your number is too small: it is the difference between the required return and the growth, but divided once more by (1 + growth). It fits the dividend just paid. The next dividend already has one more year of growth.', 'Subtract the growth from the required return.'],
          ['sp-twice', `${R}-2*${g}`, 'You took the growth off twice.', 'Subtract the growth from the required return once.'],
        ]),
        ...at('G2', [
          ['gf-simple', `1+${g}*${k}`, 'You used simple growth (rate times years). The growth builds on itself, so the years must be a power.', f5],
          ['gf-short', `(1+${g})^(${k}-1)`, 'You used one year of growth too few.', f5],
          ['gf-long', `(1+${g})^(${k}+1)`, "You used one year of growth too many. The price today already holds next year's dividend.", f5],
          ['gf-r', `(1+${R})^${k}`, 'You let the price grow with the required return. A part of that return is paid out as dividend, so the price grows only with the dividend growth.', f5],
          ['gf-times', `(1+${g})*${k}`, 'You multiplied by the years. They must be a power.', f5],
        ]),
      ], [['D2', ['D1', 'G1'], false], ['D5', ['G2'], false]]));
    return out;
  },
  'pull-to-par': (ex, d, ref, base) => {
    const F = d.at(/Face value/), c = d.at(/Coupon rate/), y = d.at(/YTM/), n = d.at(/Years to maturity/), t = d.at(/Years from now/);
    const fT = 'Discount every coupon and the face value with the yield, over all the years to maturity.', fL = 'Discount the coupons still to come and the face value with the yield, over the years left. The years left are years to maturity minus years from now.', f5 = 'Add the last coupon and the face value and divide the total by (1 + yield).', f1 = 'Use coupon rate times face value.';
    const line = 'You let the price move to the face value in a straight line, by the same amount every year. A bond price does not move like that: it is the value of the payments that are still to come, discounted at the yield.';
    const L = [
      ...at('D1', [
        ['cpn-yield', `${F}*${y}`, 'You used the yield to find the coupon. The coupon is fixed by the coupon rate.', f1],
        ['cpn-half', `${F}*${c}/2`, 'You halved the coupon. This bond pays once a year.', f1],
        ['cpn-gap', `${F}*(${y}-${c})`, 'You used the gap between yield and coupon rate as the payment. The bond pays its full coupon.', f1],
        ['cpn-hundred', `${c}*100`, 'You turned the coupon rate into a number by times 100. The coupon in money is coupon rate times face value.', f1],
      ]),
      ...at('D2', [
        ['now-start', `-PV(${y},${n},D1,${F},1)`, 'You valued the coupons as if they came at the START of each year. A bond pays at the end of the year.', 'Count every coupon at the end of its period, so the first one is one period away.'],
        ['now-short', `-PV(${y},${n}-1,D1,${F})`, 'You used one year too few. For the price today all the years to maturity count.', fT],
        ['now-from-now', `-PV(${y},${t},D1,${F})`, 'You used the "years from now" as the periods. For the price today the bond still has all its years to maturity.', fT],
        ['now-semi', `-PV(${y}/2,${n}*2,D1/2,${F})`, 'You priced the bond as if it paid twice a year. It pays once a year.', fT],
        ['now-face', `${F}*1`, 'You gave the face value as the price. That is only right when the coupon rate equals the yield.', fT],
        ['now-undiscounted', `D1*${n}+${F}`, 'You added up all the payments without discounting. Money that comes later is worth less today.', fT],
        ['now-future', `FV(${y},${n},-D1,-${F})`, 'You moved the money forward in time. A price today needs every payment brought back to today.', fT],
        ['now-face-only', `${F}/(1+${y})^${n}`, 'You valued only the face value and left out the coupons.', fT],
      ]),
      ...at('D3', [
        ['left-plus-one', `${n}-${t}+1`, 'You counted one year too many. The coupon of the year you have reached is already paid, so only the years after it count.', 'Use years to maturity minus years from now.'],
        ['left-minus-one', `${n}-${t}-1`, 'You counted one year too few.', 'Use years to maturity minus years from now.'],
        ['left-added', `${n}+${t}`, 'You added the years. Time passes, so the bond has FEWER years left.', 'Use years to maturity minus years from now.'],
        ['left-all', `${n}*1`, 'You still used all the years to maturity. By then a part of them has passed.', 'Use years to maturity minus years from now.'],
      ]),
      ...at('D4', [
        ['later-line', `D2+${t}*(${F}-D2)/${n}`, line, fL],
        ['later-line-one-less', `D2+${t}*(${F}-D2)/(${n}-1)`, line, fL],
        ['later-start', `-PV(${y},D3,D1,${F},1)`, 'You valued the coupons as if they came at the START of each year. A bond pays at the end of the year.', 'Count every coupon at the end of its period, so the first one is one period away.'],
        ['later-back-again', `-PV(${y},D3,D1,${F})/(1+${y})^${t}`, 'You discounted the later price back to today. The question asks for the price AT that later date.', fL],
        ['later-discount-today', `D2/(1+${y})^${t}`, 'You discounted the price of today. The later price comes from the payments that are left then.', fL],
        ['later-face-plus', `-PV(${y},D3,D1)+${F}`, 'You counted the face value at its full amount. It is paid back only at maturity, so it must be discounted too.', fL],
        ['later-face-only', `${F}/(1+${y})^D3`, 'You valued only the face value and left out the coupons that are still to come.', fL],
        ['later-one-coupon', `D2*(1+${y})-D1`, 'You moved the price only ONE year forward (plus the yield, minus the coupon). You need to do this for every year that passes.', fL],
        ['later-grow-minus-coupons', `D2*(1+${y})^${t}-D1*${t}`, 'You let the price grow and took off the coupons without their interest. The coupons that are paid out early also stop growing earlier.', fL],
        ['later-by-coupon-rate', `D2*(1+${c})^${t}`, 'You let the price grow with the coupon rate. A later price comes from the payments that are still to come.', fL],
        ['later-gap', `D2*(1+${y}-${c})^${t}`, 'You let the price grow by yield minus coupon rate every year. That is only a rough rule; the price must be worked out from the payments that are left.', fL],
        ['later-face', `${F}*1`, 'You gave the face value. The price only reaches the face value at maturity.', fL],
        ['later-average', `(D2+${F})/2`, 'You took the average of the price today and the face value. The price must be worked out from the payments that are left.', fL],
        ['later-undiscounted', `D1*D3+${F}`, 'You added the payments that are left without discounting them.', fL],
      ]),
      ...at('D5', [
        ['last-line', `D2+(${n}-1)*(${F}-D2)/${n}`, line, f5],
        ['last-line-step', `${F}-(${F}-D2)/${n}`, line, f5],
        ['last-two-years', `-PV(${y},2,D1,${F})`, 'You counted two years until maturity. One year before maturity only one payment date is left.', f5],
        ['last-face', `${F}*1`, 'You gave the face value. One year before maturity the bond still pays one coupon, and both payments lie one year ahead.', f5],
        ['last-minus-coupon', `(${F}-D1)/(1+${y})`, 'You took the last coupon off. The owner gets the coupon AND the face value.', f5],
        ['last-two-coupons', `(2*D1+${F})/(1+${y})`, 'You counted two coupons. One year before maturity only the last coupon is left.', f5],
        ['last-forward', `(D1+${F})*(1+${y})`, 'You multiplied by (1 + yield), which moves money forward. The price one year earlier needs a division.', f5],
        ['last-start', `D1+${F}/(1+${y})`, 'You did not discount the last coupon. It comes together with the face value, one year ahead.', f5],
        ['last-future', `FV(${y},1,-D1,-${F})`, 'You moved the money forward in time. The price needs every payment brought back to that date.', f5],
        ['last-simple', `(D1+${F})*(1-${y})`, 'You took the yield off as a percent. Discounting means dividing by (1 + yield).', f5],
        ['last-now-short', `-PV(${y},${n}-1,D1,${F})`, 'You read "one year before maturity" as one year from now. One year before maturity only ONE year is left.', f5],
        ['last-all-discount', `(D1+${F})/(1+${y})^(${n}-1)`, 'You discounted the last payments all the way back to today. The question asks for the price one year before maturity, so discount only one year.', f5],
        ['last-all-discount-n', `(D1+${F})/(1+${y})^${n}`, 'You discounted the last payments all the way back to today. The question asks for the price one year before maturity, so discount only one year.', f5],
        ['last-from-later', `D4*(1+${y})-D1`, 'You moved the later price only one year forward. One year before maturity lies at the end of the bond, not one year after that date.', f5],
      ]),
    ];
    const all = [...base, ...L], out = [...L, ...grow(ref.cells, all, 'D2', ['D1']), ...grow(ref.cells, all, 'D4', ['D3'])];
    const b = merge(bondParts({ k: 1, P: 'D2', C: 'D1', F, r: y, n, w: 'year', cr: c }), bondParts({ k: 2, P: 'D4', C: 'D1', F, r: y, n: 'D3', w: 'year', cr: c }));
    b.lib.forEach((e) => { if (/2$/.test(e.step)) e.id += '-later'; });
    out.push(layout(ref, all, { ...b.cells, G5: `=D1+${F}`, D5: `=G5/(1+${y})` }, { ...b.names, G5: 'Last payment: the last coupon plus the face value' }, [...b.lib,
      ...at('G5', [
        ['lastpay-face', `${F}*1`, 'You left out the last coupon. At maturity the bond pays the face value and one more coupon.', 'Add the coupon to the face value.'],
        ['lastpay-minus', `${F}-D1`, 'You subtracted the coupon. The owner gets the face value AND the coupon.', 'Add the coupon to the face value.'],
        ['lastpay-price', 'D2+D1', 'You used the price of today. At maturity the bond pays back the face value.', 'Add the coupon to the face value.'],
        ['lastpay-rate', `${F}+${c}`, 'You added the coupon RATE to the face value. Add the coupon in money.', 'Add coupon rate times face value to the face value.'],
      ])], [...b.plan, ['D2', ['D1', 'J1', 'K1'], false], ['D4', ['D3', 'J2', 'K2'], false], ['D5', ['G5'], false]]));
    out.push(layout(ref, all, { H1: `=${n}*1`, D2: `=-PV(${y},H1,D1,${F})`, H2: '=1*1', D5: `=-PV(${y},H2,D1,${F})` },
      { H1: 'Years left today: all the years to maturity', H2: 'Years left one year before maturity: 1' }, [
        ...at('H1', [['yrs-today-left', `${n}-${t}`, 'You took the years from now off already for the price today. Today the bond still has all its years to maturity.', 'Use all the years to maturity.'], ['yrs-today-plus', `${n}+1`, 'You counted one year too many.', 'Use the years to maturity.'], ['yrs-today-minus', `${n}-1`, 'You counted one year too few.', 'Use the years to maturity.']]),
        ...at('H2', [['yrs-last-all', `${n}-1`, 'You read "one year before maturity" as one year from now. One year before maturity only ONE year is left.', 'Use 1 as the number of years.'], ['yrs-last-two', '2', 'You counted two years. One year before maturity only one year is left.', 'Use 1 as the number of years.'], ['yrs-last-later', 'D3-1', 'You took one year off the years left at the later date. One year before maturity only ONE year is left.', 'Use 1 as the number of years.'], ['yrs-last-zero', '0', 'You used 0 years. One year before maturity one year is still left.', 'Use 1 as the number of years.']]),
      ], [['D2', ['H1'], false], ['D5', ['H2'], false]]));
    return out;
  },
  'rate-risk': (ex, d, ref, base) => {
    const c = d.at(/Coupon/), y = d.at(/New yield/), y0 = d.at(/Old yield/), F = d.at(/Face value/), nS = d.at(/bond S/), nL = d.at(/bond L/);
    const f1 = 'Divide the new yearly yield by 2.', f2 = 'Use coupon rate times face value, divided by 2.';
    const L = [
      ...at('D1', [
        ['r-gap', `(${y}-${y0})/2`, 'You discounted with the CHANGE of the yield. The price needs the whole new yield.', f1],
        ['r-gap-year', `${y}-${y0}`, 'You discounted with the CHANGE of the yield. The price needs the whole new yield, per half-year.', f1],
        ['r-root', `(1+${y})^(1/2)-1`, 'You took a root to get the half-year yield. A bond yield is quoted with half-year compounding, so it is simply divided by 2.', f1],
        ['r-average', `(${y}+${y0})/4`, 'You used the average of the old and the new yield. After the change investors want the new yield for all periods.', f1],
        ['r-monthly', `${y}/12`, 'You divided the yield by 12. The periods are half-years, not months.', f1],
        ['r-doubled', `${y}*2`, 'You multiplied the yield by 2. A half-year is shorter than a year, so its rate is smaller: divide by 2.', f1],
      ]),
      ...at('D2', [
        ['cp-quarter', `${c}*${F}/4`, 'You divided the yearly coupon by 4. It is paid twice a year, so divide by 2.', f2],
        ['cp-monthly', `${c}*${F}/12`, 'You divided the yearly coupon by 12. It is paid twice a year, so divide by 2.', f2],
        ['cp-double', `${c}*${F}*2`, 'You multiplied the yearly coupon by 2. It is split in two half-year payments, so divide by 2.', f2],
        ['cp-rate-only', `${c}/2`, 'You used the coupon rate itself. The coupon is money: the rate times the face value.', f2],
      ]),
    ];
    for (const [N, P, A, n, s, o] of [['D3', 'D5', 'D6', nS, 'S', nL], ['D4', 'D7', 'D8', nL, 'L', nS]]) {
      const fN = `Multiply the years of bond ${s} by 2.`, fP = 'Discount every half-year coupon and the face value with the half-year yield, over the number of half-years.', fA = 'Use new price / face value minus 1.', q = s.toLowerCase();
      L.push(...at(N, [
        ['n-one-more-' + q, `${n}*2+1`, 'You counted one half-year too many. The number of coupons is years times 2.', fN],
        ['n-one-less-' + q, `${n}*2-1`, 'You counted one half-year too few. The last coupon at maturity counts too.', fN],
        ['n-months-' + q, `${n}*12`, 'You counted months. The coupons come every half-year.', fN],
        ['n-halved-' + q, `${n}/2`, 'You divided the years by 2. A year has two half-years, so there are MORE periods: multiply.', fN],
        ['n-other-' + q, `${o}*2`, `You used the years of the other bond for bond ${s}.`, fN],
      ]), ...at(P, [
        ['p-yearly-' + q, `-PV(${y},${n},${c}*${F},${F})`, `You priced bond ${s} as if it paid once a year. It pays every half-year, so the coupon, the yield and the periods must all be in half-years.`, fP],
        ['p-start-' + q, `-PV(D1,${N},D2,${F},1)`, `You valued the coupons of bond ${s} as if they came at the START of each half-year. They come at the end.`, 'Count every coupon at the end of its period, so the first one is one period away.'],
        ['p-forever-' + q, 'D2/D1', `You priced bond ${s} as if it paid coupons forever. It ends and pays back the face value.`, fP],
        ['p-minus-face-' + q, `-PV(D1,${N},D2,-${F})`, 'You gave the face value a minus sign inside PV, so it was taken away and not added.', 'Give the coupon and the face value the same sign.'],
        ['p-again-' + q, `-PV(D1,${N},D2,${F})/(1+D1)`, 'You discounted one more half-year after PV. The value of the payments is already in money of today.', 'The value today of the coupons and the face value is already the price. Add nothing more.'],
        ['p-undiscounted-' + q, `D2*${N}+${F}`, 'You added all the payments without discounting them.', fP],
        ['p-future-' + q, `FV(D1,${N},-D2,-${F})`, 'You used FV, which moves money forward to maturity. A price today needs PV.', fP],
      ]), ...at(A, [
        ['chg-gap-' + q, `${y}-${y0}`, 'You gave the change in the YIELD. The question asks how much the price of the bond changes.', `Price bond ${s} at the new yield and compare it with the face value.`],
        ['chg-thumb-plus-' + q, `(${y}-${y0})*${n}`, `You multiplied the change in the yield by the years of bond ${s}. That is a rough rule that ignores coupons and discounting, and the sign is wrong too: prices fall when yields rise.`, `Price bond ${s} at the new yield and compare it with the face value.`],
        ['chg-hundred-' + q, `(${P}-${F})/100`, 'You divided the change in money by 100. The change must be compared with the old price, the face value.', fA],
        ['chg-times-hundred-' + q, `(${P}/${F}-1)*100`, 'You multiplied by 100. The sheet reads 1 as 100%, so the answer is now a hundred times too big.', 'Leave out the times 100 and show the cell as a percent.'],
        ['chg-over-new-' + q, `(${P}-${F})/${P}`, 'You divided the change by the new price. A change is measured against the old price, the face value.', fA],
        ['chg-per-year-' + q, `(${P}/${F}-1)/${n}`, 'You divided the change by the years. The price changes at once, so nothing is spread over the years.', fA],
        ['chg-doubled-' + q, `(${P}/${F}-1)*2`, 'You doubled the change, as if it was a change per half-year. The price changes once, at the moment the yield moves.', fA],
        ['chg-zero-' + q, `${F}*0`, 'You said that the price does not change. The coupon is fixed, so when the yield moves the price must move too.', `Price bond ${s} at the new yield and compare it with the face value.`],
        ['chg-extra-yield-' + q, `${P}/${F}-1-${y}`, 'You also took the yield off. The price change is only new price / old price minus 1.', fA],
        ['chg-yield-ratio-' + q, `${y0}/${y}-1`, 'You divided the old yield by the new yield. That gives the price change of a bond that pays forever; this bond ends and pays back the face value.', `Price bond ${s} at the new yield and compare it with the face value.`],
      ]));
    }
    L.push(...at('D8', [
      ['l-scaled-from-s', `D6*${nL}/${nS}`, 'You scaled the change of bond S up by the years. The price change does not grow in step with the years, because later payments are discounted more.', 'Price bond L itself with its own number of half-years, then compare with the face value.'],
      ['l-same-as-s', 'D6*1', 'Bond L shows exactly the same change as bond S, so bond L was not priced with its OWN time to maturity. Bond L has more half-years left, so its price reacts more strongly.', 'In the PV of bond L use the number of half-years of bond L (its years times 2). Then compare that price with the face value.'],
      ['l-doubled-s', 'D6*2', 'You doubled the change of bond S. Bond L must be priced itself.', 'Price bond L itself with its own number of half-years, then compare with the face value.'],
      ['l-vs-s-price', 'D7/D5-1', 'You compared the price of bond L with the price of bond S. The change of bond L is measured from its own old price, the face value.', 'Use new price of bond L / face value minus 1.'],
      ['l-minus-s', `D7/${F}-1-D6`, 'You took the change of bond S off. The question asks for the change of each bond on its own.', 'Use new price of bond L / face value minus 1.'],
      ['l-power-of-s', `(1+D6)^(${nL}/${nS})-1`, 'You let the change of bond S repeat itself over the longer time. Bond L must be priced itself.', 'Price bond L itself with its own number of half-years, then compare with the face value.'],
      ['l-year-gap', `-PV(D1,D4-D3,D2,${F})/${F}-1`, 'You used only the years that bond L runs longer than bond S. Bond L has all its own years until maturity.', 'Use the number of half-years of bond L.'],
    ]));
    const all = [...base, ...L], out = [...L, ...grow(ref.cells, all, 'D5', ['D1', 'D2', 'D3'], false), ...grow(ref.cells, all, 'D6', ['D5', 'D1', 'D2', 'D3']), ...grow(ref.cells, all, 'D7', ['D4'], true), ...grow(ref.cells, all, 'D8', ['D4', 'D7'])];
    const b = merge(bondParts({ k: 1, P: 'D5', C: 'D2', F, r: 'D1', n: 'D3', w: 'half-year', cr: `(${c}/2)` }), bondParts({ k: 2, P: 'D7', C: 'D2', F, r: 'D1', n: 'D4', w: 'half-year', cr: `(${c}/2)` }));
    b.lib.push(...at('K1', [['face-years', `1/(1+D1)^${nS}`, 'You discounted the face value of bond S only over the number of YEARS. With a half-year yield you must count half-years.', 'Use years times 2 as the power.']]), ...at('K2', [['face-years', `1/(1+D1)^${nL}`, 'You discounted the face value of bond L only over the number of YEARS. With a half-year yield you must count half-years.', 'Use years times 2 as the power.']]));
    b.lib.forEach((e) => { if (/2$/.test(e.step)) e.id += '-l'; });
    const c2 = inOrder({ ...ref.cells, ...b.cells });
    out.push(layout(ref, all, b.cells, b.names, b.lib, [...b.plan, ['D5', ['J1', 'K1'], false], ['D7', ['J2', 'K2'], false], ['D6', ['J1', 'K1'], false], ['D8', ['J2', 'K2'], false]]));
    out.push(layout(ref, all, { G1: `=D5-${F}`, D6: `=G1/${F}`, G2: `=D7-${F}`, D8: `=G2/${F}` }, { G1: 'Change in money of bond S: new price minus old price', G2: 'Change in money of bond L: new price minus old price' },
      [['G1', 'D5', 'D6', 'S'], ['G2', 'D7', 'D8', 'L']].flatMap(([g, P, A, s]) => [...at(g, [
        ['diff-reversed-' + s, `${F}-${P}`, 'You took old price minus new price, so the sign is the wrong way round.', 'Use new price minus old price.'],
      ]), ...at(A, [
        ['div-new-' + s, `${g}/${P}`, 'You divided the change by the new price. A change is measured against the old price, the face value.', 'Divide by the face value.'],
        ['div-coupon-' + s, `${g}/(${c}*${F})`, 'You divided the change by the yearly coupon. It must be compared with the old price, the face value.', 'Divide by the face value.'],
      ])]), [['D6', ['G1']], ['D8', ['G2']]]));
    return out;
  },
  'two-stage': (ex, d, ref, base) => {
    const D0 = d.at(/Dividend just paid/), g1 = d.at(/Growth years/), T = d.at(/Years of fast/), g2 = d.at(/Growth after/), R = d.at(/Required return/), N = +d.raw[T], last = 'D' + N;
    const ks = Array.from({ length: N }, (_, i) => i + 1), rg = `D1:D${N}`;
    const fD = 'Every fast year: the dividend of the year before times (1 + fast growth).', f1 = 'Use the last fast-growth dividend times (1 + slow growth), once.', f2 = 'Use the first dividend after the fast years divided by (required return minus slow growth).', f3 = 'Use NPV(required return, all the fast-growth dividends).', f4 = 'Add the discounted dividends of the fast years and the later price divided by (1 + required return)^(years of fast growth).';
    const all1 = (f) => Object.fromEntries(ks.map((k) => ['D' + k, '=' + f(k)]));
    const V = (id, o, step, why, fix) => (ref.cells[step] === undefined ? [] : [{ id, step, wrong: o[step], over: o, why, fix }]);
    const L = [
      ...V('div-no-first-growth', { D1: `=${D0}` }, 'D1', 'One year of growth is missing: one of your dividends is the same as the one before it. The dividend just paid grows once until year 1, and then once more in every fast year.', fD),
      ...V('div-at-r', { D1: `=${D0}*(1+${R})` }, 'D1', 'You let the first dividend grow with the required return. Dividends grow with the growth rate; the required return is only for discounting.', fD),
      ...V('div-slow-first', { D1: `=${D0}*(1+${g2})` }, 'D1', 'You let the first dividend grow with the slow rate. In the first years the fast rate holds.', fD),
      ...V('div-all-slow', all1((k) => `${D0}*(1+${g2})^${k}`), last, 'You let the dividends of the first years grow with the slow rate. In these years the fast rate holds.', fD),
      ...V('div-simple', all1((k) => `${D0}*(1+${g1}*${k})`), last, 'You let the dividends grow by the same amount every year. Growth of a percent per year builds on the dividend of the year before.', fD),
      ...V('div-year-early', all1((k) => `${D0}*(1+${g1})^${k - 1}`), last, 'Your dividends are one year behind: the dividend just paid stands in year 1. By year 1 it has grown once.', fD),
      ...V('div-year-late', all1((k) => `${D0}*(1+${g1})^${k + 1}`), last, 'Your dividends have grown one year too much. The dividend of year 1 is the one just paid with ONE year of growth.', fD),
      ...V('div-average-growth', all1((k) => `${D0}*(1+(${g1}+${g2})/2)^${k}`), last, 'You used the average of the two growth rates. The first years use the fast rate and the years after use the slow rate.', fD),
      ...V('div-both-growth', all1((k) => `${D0}*(1+${g1}+${g2})^${k}`), last, 'You added the two growth rates. The first years use only the fast rate.', fD),
      ...at('E1', [
        ['next-r', `${last}*(1+${R})`, 'You let the dividend grow with the required return. After the fast years it grows with the slow growth rate.', f1],
        ['next-from-d0', `${D0}*(1+${g2})`, 'You let the dividend JUST PAID grow. The first dividend after the fast years follows the LAST fast-growth dividend.', f1],
        ['next-both', `${last}*(1+${g1}+${g2})`, 'You added the two growth rates. After the fast years only the slow rate holds.', f1],
        ['next-average', `${last}*(1+(${g1}+${g2})/2)`, 'You used the average of the two growth rates. After the fast years only the slow rate holds.', f1],
        ['next-minus', `${last}*(1-${g2})`, 'You made the dividend smaller. It still grows, only more slowly, so multiply by (1 + slow growth).', f1],
        ['next-fast-too', `${last}*(1+${g1})*(1+${g2})`, 'You let the dividend grow fast for one year more and then slowly as well. The fast growth has ended; only the slow growth comes next.', f1],
      ]),
      ...at('E2', [
        ['pt-reversed', `E1/(${g2}-${R})`, 'You subtracted the wrong way round: growth minus return. It must be required return minus growth.', f2],
        ['pt-times', `E1*(${R}-${g2})`, 'You multiplied by (required return minus growth). A price comes from dividing the dividend by it.', f2],
        ['pt-dividend', 'E1*1', 'You stopped at the next dividend. The price is the value of ALL the later dividends, so divide by (required return minus slow growth).', f2],
        ['pt-discounted', `E1/(${R}-${g2})/(1+${R})^${T}`, 'You already discounted the price back to today. This question asks for the price at the END of the fast years, so do not discount here.', f2],
        ['pt-one-discount', `E1/(${R}-${g2})/(1+${R})`, 'You discounted the price one more year. The formula with the next dividend already gives the value one year before that dividend.', f2],
        ['pt-one-year', `E1/(1+${R})`, 'You only discounted the next dividend one year. The price is the value of all the later dividends.', f2],
        ['pt-over-growth', `E1/${g2}`, 'You divided by the growth. The bottom must be required return minus slow growth.', f2],
        ['pt-forward', `E1/(${R}-${g2})*(1+${g2})`, 'You let the price grow one more year. That gives the price one year later.', f2],
        ['pt-d1', `D1/(${R}-${g2})`, 'You used the dividend of year 1. The price at the end of the fast years comes from the dividend that follows them.', f2],
        ['pt-d1-grown', `D1/(${R}-${g2})*(1+${g2})^${T}`, 'You worked out a price with the dividend of year 1 and let it grow slowly. The dividends grow fast in the first years, so the price must come from the dividend after them.', f2],
      ]),
      ...at('E3', [
        ['pv-window-up', `NPV(${R},${D0}${N > 1 ? `,D1:D${N - 1}` : ''})`, 'Your NPV range is one row too high. It starts with the dividend that was JUST PAID and leaves out the last fast year, so every dividend stands one year too late.', 'Let the NPV range start at the dividend of year 1 and end at the last fast year.'],
        ['pv-first-missing', N > 1 ? `NPV(${R},D2:${last})` : '0', 'You left out the dividend of year 1.', f3],
        ['pv-lump', `SUM(${rg})/(1+${R})^${T}`, 'You added all the dividends first and discounted the total as if everything came in the last fast year. Each dividend must be discounted for its own number of years.', f3],
        ['pv-lump-one', `SUM(${rg})/(1+${R})`, 'You added all the dividends first and discounted the total for one year. Each dividend must be discounted for its own number of years.', f3],
        ['pv-extra', `NPV(${R},${rg})/(1+${R})`, 'You discounted the dividends one more year after NPV. NPV already gives the value today.', f3],
        ['pv-plus', `NPV(${R},${rg})*(1+${R})`, 'You multiplied NPV by (1 + required return), so every dividend is discounted one year too little.', f3],
        ['pv-net-rate', `NPV(${R}-${g1},${rg})`, 'You used required return minus growth as the rate. The dividends have the growth in them already, so discount with the required return alone.', f3],
        ['pv-slow-rate', `NPV(${g2},${rg})`, 'You discounted with the slow growth rate. Discounting uses the required return.', f3],
        ['pv-only-last', `${last}/(1+${R})^${T}`, 'You only counted the dividend of the last fast year. The owner gets a dividend in every year.', f3],
        ['pv-whole', `NPV(${R}*100,${rg})`, 'You used the required return as a whole number and not as a percent.', f3],
        ['pv-future', `NPV(${R},${rg})*(1+${R})^${T}`, 'You moved the dividends forward to the last fast year. The price today needs their value today.', f3],
      ]),
      ...at('E4', [
        ['now-price-plus-raw', `SUM(${rg})+E2`, 'You added the dividends and the later price without discounting. Money that comes later is worth less today.', f4],
        ['now-is-later', 'E2*1', 'You gave the later price as the price today. It lies some years ahead, so it must be discounted, and the dividends of the fast years come on top.', f4],
        ['now-by-g1', `E2/(1+${g1})^${T}`, 'You went back to today with the fast growth rate. Money moves back in time with the required return, and the dividends of the fast years come on top.', f4],
        ['now-only-dividends', 'E3*1', 'You only counted the dividends of the fast years. The share also has a value after them: the later price, discounted to today.', f4],
        ['now-gordon-d1', `D1/(${R}-${g2})`, 'You used the growing-dividend formula from today with the slow growth. That leaves out the fast growth of the years after year 1.', f4],
        ['now-gordon-d1-slow', `${D0}*(1+${g2})/(${R}-${g2})`, 'You used the growing-dividend formula from today as if the dividend grew slowly from the start. The fast growth of the first years is left out.', f4],
        ['now-gordon-fast', `D1/(${R}-${g1})`, 'You used the growing-dividend formula with the fast growth. That formula needs one growth rate that holds forever and is lower than the required return.', f4],
        ['now-with-d0', `${D0}+E3+E2/(1+${R})^${T}`, 'You added the dividend that was just paid. A buyer today does not get it any more.', f4],
        ['now-price-separate', `NPV(${R},${rg},E2)`, 'You moved the later price back one year too many. It belongs to the same date as the last fast-growth dividend. In a row of cash flows it must stand together with that dividend, not one year after it.', 'Discount the later price over the fast years only. Inside NPV: add it to the last fast-growth dividend.'],
        ['now-price-next', `NPV(${R},${rg},E1)`, 'You put the dividend after the fast years into NPV and stopped there. All the dividends after it are missing; they are in the later price.', f4],
        ['now-window-up', `NPV(${R},${D0}${N > 1 ? `,D1:D${N - 1}` : ''})+E2/(1+${R})^${T}`, 'Your NPV range is one row too high. It starts with the dividend that was JUST PAID and leaves out the last fast year.', 'Let the NPV range start at the dividend of year 1 and end at the last fast year.'],
        ['now-all-one-year-late', `NPV(${R},${D0}${N > 1 ? `,D1:D${N - 1}` : ''},${last}+E2)`, 'You put the dividend that was just paid into NPV as the first cash flow. It is already paid, and it pushes all the others one year too far.', 'Let NPV start with the dividend of year 1.'],
        ['now-last-year-dividend', `NPV(${R}${N > 1 ? `,D1:D${N - 1}` : ''},E2)`, 'You left out the dividend of the last fast year: you put only the later price in that year. The owner gets both.', 'Add the later price to the last fast-growth dividend inside NPV.'],
        ['now-annuity', `PV(${R},${T},-D1)+E2/(1+${R})^${T}`, 'You treated the dividends of the fast years as equal amounts. They grow every year, so each one must be discounted by itself.', f4],
        ['now-annuity-raw', `PV(${R},${T},-D1)+E2`, 'Two things are wrong: you treated the growing dividends as equal amounts, and you did not discount the later price.', f4],
        ['now-lump', `(SUM(${rg})+E2)/(1+${R})`, 'You added everything and discounted it for one year only. Each amount must be discounted for its own number of years.', f4],
        ['now-price-half', `E3+E2/(1+${R})^${T}/(1+${R})^${T}`, 'You discounted the later price twice.', f4],
      ]),
    ];
    const all = [...base, ...L], out = [...L, ...grow(ref.cells, all, 'E1', ['D1', last], false), ...grow(ref.cells, all, 'E2', ['D1', last, 'E1']), ...grow(ref.cells, all, 'E4', ['E3'], true)];
    // a table with a discount factor and a present value for every year, and the price on its own line
    const alt = {}, names = {}; ks.forEach((k) => { alt['G' + k] = `=1/(1+${R})^${k}`; names['G' + k] = `Discount factor of year ${k}: 1 divided by (1 + required return) to the power of ${k}`; alt['H' + k] = `=D${k}*G${k}`; names['H' + k] = `Value today of the dividend of year ${k}: the dividend times its discount factor`; });
    Object.assign(alt, { E3: `=SUM(H1:H${N})`, I1: `=E2/(1+${R})^${T}`, E4: '=E3+I1' }); names.I1 = 'Value today of the later price: the price divided by (1 + required return) to the power of the fast years';
    const gA = (f) => Object.fromEntries(ks.map((k) => ['G' + k, '=' + f(k)])), lG = 'G' + N, fG = 'In every year divide by (1 + required return) to the power of that year.', fI = 'Divide the later price by (1 + required return) to the power of the number of fast years.';
    out.push(layout(ref, all, alt, names, [
      ...V('disc-simple', gA((k) => `1/(1+${R}*${k})`), lG, 'You discounted with simple interest (required return times the year). The year must be a power: (1 + required return)^year.', fG),
      ...V('disc-no-power', gA(() => `1/(1+${R})`), lG, 'You divided every dividend by (1 + required return) only once. A later dividend must be discounted once for every year.', fG),
      ...V('disc-late', gA((k) => `1/(1+${R})^${k + 1}`), lG, 'You discounted every dividend one year too much.', fG),
      ...V('disc-early', gA((k) => `1/(1+${R})^${k - 1}`), lG, 'You discounted every dividend one year too little: your years start at 0. The first dividend comes after one year.', fG),
      ...V('disc-forward', gA((k) => `(1+${R})^${k}`), lG, 'You multiplied by (1 + required return)^year. That moves money forward in time; to find the value today you must divide.', fG),
      ...V('disc-same-power', gA(() => `1/(1+${R})^${T}`), lG, 'You discounted every dividend over all the fast years. Each dividend has its own year.', fG),
      ...at('I1', [
        ['tp-raw', 'E2', 'You did not discount the later price. It lies some years ahead, so it is worth less today.', fI],
        ['tp-simple', `E2/(1+${R}*${T})`, 'You discounted the later price with simple interest. The years must be a power.', fI],
        ['tp-short', `E2/(1+${R})^(${T}-1)`, 'You discounted the later price one year too little.', fI],
        ['tp-long', `E2/(1+${R})^(${T}+1)`, 'You discounted the later price one year too much. The formula with the next dividend gives the price at the END of the fast years, one year before that dividend.', fI],
        ['tp-one', `E2/(1+${R})`, 'You discounted the later price for one year only.', fI],
        ['tp-g1', `E2/(1+${g1})^${T}`, 'You discounted the later price with the fast growth rate. Discounting uses the required return.', fI],
        ['tp-g2', `E2/(1+${g2})^${T}`, 'You discounted the later price with the slow growth rate. Discounting uses the required return.', fI],
        ['tp-net', `E2/(1+${R}-${g2})^${T}`, 'You discounted the later price with required return minus growth. Discounting uses the whole required return.', fI],
        ['tp-forward', `E2*(1+${R})^${T}`, 'You multiplied by (1 + required return). That moves money forward; to come back to today you must divide.', fI],
        ['tp-dividend', `E1/(1+${R})^${T}`, 'You discounted the next dividend and not the price. The price holds all the later dividends.', fI],
        ['tp-with-dividend', `(E2+${last})/(1+${R})^${T}`, 'You added the last fast-growth dividend to the price, but it is already in the discounted dividends. It is counted twice.', fI],
        ['tp-dividend-long', `E1/(1+${R})^(${T}+1)`, 'You discounted only the next dividend. All the dividends after it are missing; they are in the later price.', fI],
      ]),
    ], [['E3', [lG]], ['E4', ['E3', 'I1', lG], false]]));
    // one row of total cash flows: the later price together with the last fast-growth dividend
    const cf = {}, cn = {}; ks.forEach((k) => { cf['J' + k] = k === N ? `=D${k}+E2` : `=D${k}`; cn['J' + k] = k === N ? 'Cash flow of the last fast year: its dividend plus the later price' : `Cash flow of year ${k}: the dividend`; }); cf.E4 = `=NPV(${R},J1:J${N})`;
    out.push(layout(ref, all, cf, cn, [
      ...at('J' + N, [
        ['tot-price-only', 'E2', 'You put only the later price in the last fast year. The owner also gets the dividend of that year.', 'Add the dividend of that year and the later price.'],
        ['tot-next', `${last}+E1`, 'You added the next dividend and not the later price. The price holds all the later dividends.', 'Add the dividend of that year and the later price.'],
        ['tot-next-price', 'E1+E2', 'You added the dividend of the year AFTER the fast years. That one is already in the later price; the dividend of the last fast year belongs here.', 'Add the dividend of the last fast year and the later price.'],
        ['tot-minus', `E2-${last}`, 'You subtracted the dividend from the price. The owner gets both, so add them.', 'Add the dividend of that year and the later price.'],
      ]),
      ...at('E4', [
        ['tot-raw', `SUM(J1:J${N})`, 'You added the cash flows without discounting.', 'Use NPV with the required return.'],
        ['tot-extra', `NPV(${R},J1:J${N})/(1+${R})`, 'You discounted once more after NPV. NPV already gives the value today.', 'Use the NPV result as it is.'],
        ['tot-g', `NPV(${g2},J1:J${N})`, 'You discounted with the growth rate. Discounting uses the required return.', 'Use the required return in NPV.'],
      ]),
    ], [['E4', ['J' + N]]]));
    return out;
  },
  'ytm': (ex, d, ref, base) => {
    const P = d.at(/Price/), F = d.at(/Face value/), c = d.at(/Coupon rate/), T = d.at(/Years/), m = d.at(/Coupons per year/), k = +d.raw[m];
    const f1 = 'Multiply the years by the coupons per year.', f2 = 'Use coupon rate times face value, divided by the coupons per year.', f3 = 'Use RATE(periods, coupon per period, -price, face value).', f4 = 'Use the RATE result times the coupons per year.', f6 = 'Divide the yearly coupon by the price.', f5 = 'Use coupon rate times face value.';
    const L = [
      ...at('D1', [
        ['n-plus', `${T}*${m}+1`, 'You counted one period too many. The number of coupons is years times coupons per year.', f1],
        ['n-minus', `${T}*${m}-1`, 'You counted one period too few. The last coupon at maturity counts too.', f1],
        ['n-months', `${T}*12`, 'You counted months. The periods are the coupon periods.', f1],
        ...(k === 1 ? [['n-doubled', `${T}*2`, 'You counted two coupon periods per year. This bond pays its coupon once a year, so there are as many periods as years.', 'Use the years as they are.']] : [['n-divided', `${T}/${m}`, 'You divided the years by the coupons per year. Several coupons a year make MORE periods, so multiply.', f1], ['n-twice', `${T}*${m}*${m}`, 'You multiplied by the coupons per year twice.', f1]]),
      ]),
      ...at('D2', [
        ['c-all-years', `${c}*${F}*${T}/${m}`, 'You multiplied the coupon by the years. RATE needs the payment of ONE period and counts the periods itself.', f2],
        ['c-monthly', `${c}*${F}/12`, 'You divided the yearly coupon by 12. The coupon is not paid monthly.', f2],
        ['c-plus-gain', `${c}*${F}/${m}+(${F}-${P})/(${T}*${m})`, 'You added a share of the price difference to the coupon. RATE takes care of the price difference itself.', f2],
        ['c-is-rate', `${c}/${m}`, 'You used the coupon RATE as the payment. The payment is money: coupon rate times face value.', f2],
        ...(k === 1 ? [['c-halved', `${c}*${F}/2`, 'You halved the coupon, as if the bond paid twice a year. This bond pays once a year, so one payment is the whole yearly coupon.', f5]] : [['c-doubled', `${c}*${F}*${m}`, 'You multiplied the yearly coupon by the coupons per year. It is split over the payments, so divide.', f2]]),
      ]),
      ...at('D3', [
        ['rate-start', `RATE(D1,D2,-${P},${F},1)`, 'You counted the coupons as paid at the START of each period. A bond pays at the end.', 'Leave the last part (type) of RATE empty.'],
        ['rate-swapped-money', `RATE(D1,D2,${F},-${P})`, 'You swapped the price and the face value in RATE. The price is what you pay today (negative), the face value is what you get at the end (positive).', f3],
        ['rate-swapped-both', `RATE(D1,D2,-${F},${P})`, 'You swapped the price and the face value in RATE. The price is what you pay today, the face value is what you get at the end.', f3],
        ['rate-pay-face', `RATE(D1,D2,-${F},${F})`, 'You used the face value as the price you pay. You pay the market price today and get the face value back at the end.', f3],
        ['rate-get-price', `RATE(D1,D2,-${P},${P})`, 'You used the price as the amount you get at the end. At maturity the bond pays back the face value.', f3],
        ...(k > 1 ? [['rate-yearly-numbers', `RATE(${T},${c}*${F},-${P},${F})`, 'You used the years and the yearly coupon in RATE, so the result is a rate per YEAR. This step needs the rate per coupon period.', f3]] : []),
        ['rate-no-coupon', `RATE(D1,0,-${P},${F})`, 'You left the coupons out: you only looked at the growth from the price to the face value, as if the bond paid no coupons. They are a part of what the bond pays.', f3],
        ['rate-face-with-coupon', `RATE(D1,D2,-${P},${F}+D2)`, 'You added the last coupon to the face value. RATE already counts a coupon in every period, so this one is counted twice.', f3],
        ['rate-short', `RATE(D1-1,D2,-${P},${F})`, 'You counted one period too few.', f3],
        ['rate-long', `RATE(D1+1,D2,-${P},${F})`, 'You counted one period too many.', f3],
      ]),
      ...at('D4', [
        ['y-coupon-plus-growth', `${c}+(${F}/${P})^(1/${T})-1`, 'You added the coupon rate and the yearly growth from the price to the face value. The two parts cannot be added like that: the coupon must be compared with the price, and all payments must be discounted together.', f3],
        ['y-current-plus-growth', `D5/${P}+(${F}/${P})^(1/${T})-1`, 'You added the current yield and the yearly growth from the price to the face value. That is only a rough way; the exact yield discounts all payments together.', f3],
        ['y-coupon-plus-gain', `${c}+(${F}-${P})/${P}/${T}`, 'You added the coupon rate and the yearly price gain in percent. That ignores the discounting.', f3],
        ['y-coupon-plus-gain-face', `${c}+(${F}-${P})/${F}/${T}`, 'You added the coupon rate and the yearly price gain in percent. That ignores the discounting.', f3],
        ['y-approx-price', `(D5+(${F}-${P})/${T})/${P}`, 'You used a rule of thumb: coupon plus yearly price gain, divided by the price. It only comes close; the exact yield discounts every payment.', f3],
        ['y-approx-face', `(D5+(${F}-${P})/${T})/${F}`, 'You used a rule of thumb: coupon plus yearly price gain, divided by the face value. It only comes close; the exact yield discounts every payment.', f3],
        ['y-approx-sign', `(D5-(${F}-${P})/${T})/((${F}+${P})/2)`, 'You used a rule of thumb, and you took the price gain off where it must be added. The exact yield comes from discounting every payment.', f3],
        ['y-approx-avg', `D5/((${F}+${P})/2)`, 'You divided the coupon by the average of the price and the face value. That leaves out the gain up to maturity and the discounting.', f3],
        ['y-total-return', `(D5*${T}+${F}-${P})/${P}/${T}`, 'You added all the money the bond pays and spread the profit evenly over the years. That ignores when the money comes.', f3],
        ['y-total-root', `((D5*${T}+${F})/${P})^(1/${T})-1`, 'You took the yearly growth from the price to the SUM of all payments. That treats the coupons as if they came at maturity; they come earlier.', f3],
        ['y-average', `(${c}+D5/${P})/2`, 'You took the average of the coupon rate and the current yield. The yield to maturity must be found from all the payments and their dates.', f3],
        ['y-face-over-price', `${F}/${P}-1`, 'You compared only the face value with the price. The coupons and the number of years are missing.', f3],
        ['y-minus-coupon', `D3*${m}-${c}`, 'You took the coupon rate off the RATE result. RATE already gives the whole yield.', f4],
        ['y-hundred', `D3*${m}*100`, 'You multiplied by 100. The sheet reads 1 as 100%, so the answer is a hundred times too big.', 'Leave out the times 100 and show the cell as a percent.'],
        ...(k === 1 ? [['y-doubled', 'D3*2', 'You doubled the RATE result, as if the periods were half-years. The coupons come once a year, so RATE already gives the yearly yield.', 'Use the RATE result as it is.'], ['y-halved', 'D3/2', 'You halved the RATE result. The coupons come once a year, so RATE already gives the yearly yield.', 'Use the RATE result as it is.']] : [['y-monthly', 'D3*12', 'You multiplied by 12. The periods are coupon periods, not months.', f4], ['y-squared', `D3*${m}*${m}`, 'You multiplied by the coupons per year twice.', f4]]),
      ]),
      ...at('D5', [
        ['c5-half', `${c}*${F}/2`, 'You used only half of the yearly coupon. The current yield uses the coupons of a WHOLE year.', f5],
        ['c5-all', `${c}*${F}*${T}`, 'You used the coupons of all the years. The current yield uses the coupons of ONE year.', f5],
        ['c5-years', `${c}*${T}*1`, 'You multiplied the coupon rate by the years. The yearly coupon is coupon rate times FACE VALUE.', f5],
        ['c5-plus-gain', `${c}*${F}+(${F}-${P})/${T}`, 'You added a share of the price difference to the coupon. The current yield uses only the coupon.', f5],
      ]),
      ...at('D6', [
        ['cy-average-price', `D5/((${P}+${F})/2)`, 'You divided by the average of the price and the face value. The current yield compares the coupon with the price alone.', f6],
        ['cy-upside', `${P}/D5`, 'You divided the price by the coupon. The current yield is the coupon divided by the price.', f6],
        ['cy-coupon-rate', `${c}*1`, 'You gave the coupon rate. That compares the coupon with the face value; the current yield compares it with the price.', f6],
        ['cy-coupon-money', 'D5*1', 'You gave the coupon in money. A yield is a percent, so divide it by the price.', f6],
        ['cy-rate-over-price', `${c}/${P}`, 'You divided the coupon RATE by the price. The top must be the coupon in money.', f6],
        ['cy-times-m', `D5*${m}/${P}`, 'You multiplied the yearly coupon by the coupons per year. Coupon rate times face value already is the coupon of the whole year.', f6],
        ['cy-hundred', `D5/${P}*100`, 'You multiplied by 100. The sheet reads 1 as 100%, so the answer is a hundred times too big.', 'Leave out the times 100 and show the cell as a percent.'],
        ['cy-with-gain', `(D5+${F}-${P})/${P}`, 'You added the whole price difference to the coupon. The current yield uses only the coupon.', f6],
        ['cy-is-ytm', 'D4*1', 'You gave the yield to maturity again. The current yield is only the yearly coupon compared with the price.', f6],
      ].filter(([id]) => k > 1 || id !== 'cy-times-m')),
    ];
    const all = [...base, ...L], out = [...L, ...grow(ref.cells, all, 'D3', ['D1', 'D2']), ...grow(ref.cells, all, 'D4', ['D1', 'D2', 'D3']), ...grow(ref.cells, all, 'D6', ['D5'])];
    // helper cells of the rule of thumb: found as steps of their own, so the text can name the shortcut
    out.push(layout(ref, all, { G1: `=${P}*1`, D3: `=RATE(D1,D2,-G1,${F})`, G2: `=${P}*1`, D6: '=D5/G2' }, { G1: 'Price paid for the bond, used in RATE', G2: 'Price paid for the bond, used in the current yield' }, [
      ...at('G1', [['paid-average', `(${P}+${F})/2`, 'You used the average of the price and the face value as the price. You pay the market price today.', 'Use the price of the bond.'], ['paid-percent', `${P}/${F}`, 'You divided the price by the face value first, so RATE sees a price of about 1. Price, coupon and face value must all be in money.', 'Use the price in money.'], ['paid-face', `${F}*1`, 'You used the face value as the price. You pay the market price today.', 'Use the price of the bond.']]),
      ...at('G2', [['cy-paid-average', `(${P}+${F})/2`, 'You divided by the average of the price and the face value. The current yield compares the coupon with the price you pay.', 'Use the price of the bond.'], ['cy-paid-gap', `${F}-${P}`, 'You divided by the price difference. The current yield compares the coupon with the price you pay.', 'Use the price of the bond.']]),
    ], [['D4', ['G1'], false], ['D6', ['G2'], false]]));
    return out;
  },
  'zeros': (ex, d, ref, base) => {
    const X = d.at(/Amount to raise/), T = d.at(/Years/), y = d.at(/Required return/), t = d.at(/Tax rate/), F = d.at(/Face value/);
    const f1 = 'Use 2 times the years.', f2 = 'Divide the required return by 2.', f3 = 'Use face value / (1 + half-year rate)^(number of half-years).', f4 = 'Divide the amount to raise by the price of one zero.', f5 = 'Multiply the number of zeros by the face value.', f6 = 'Discount the face value over two half-years fewer than today.', f7 = 'Use price after one year minus price today.', f8 = 'Use number of zeros times the interest per zero times the tax rate.';
    const L = [
      ...at('D1', [
        ['n-plus', `2*${T}+1`, 'You counted one half-year too many.', f1], ['n-minus', `2*${T}-1`, 'You counted one half-year too few.', f1],
        ['n-months', `12*${T}`, 'You counted months. The course compounds zeros twice a year, so the periods are half-years.', f1],
        ['n-halved', `${T}/2`, 'You divided the years by 2. A year has two half-years, so there are MORE periods: multiply.', f1],
        ['n-four', `4*${T}`, 'You doubled the periods twice. A year has two half-years.', f1],
      ]),
      ...at('D2', [
        ['r-year', `${y}*1`, 'You used the yearly rate for every half-year. When the periods are half-years the rate must be halved.', f2],
        ['r-after-tax', `${y}*(1-${t})/2`, 'You took the tax off the required return. The return that investors want is not reduced by the tax of the company; the tax only comes in at the last question.', 'Use the required return as it is, divided by 2.'],
        ['r-root', `(1+${y})^(1/2)-1`, 'Your numbers come out as if the return was added only once a YEAR. The required return is quoted with half-year compounding, so each half-year gets half of it, without a root.', f2],
        ['r-effective', `(1+${y}/2)^2-1`, 'You turned the required return into an effective yearly rate. The periods are half-years, so you need the rate of one half-year.', f2],
        ['r-effective-halved', `((1+${y}/2)^2-1)/2`, 'You turned the required return into an effective yearly rate first and halved that. The quoted rate itself must be halved.', f2],
        ['r-monthly', `${y}/12`, 'You divided the rate by 12. The periods are half-years, not months.', f2],
        ['r-doubled', `${y}*2`, 'You multiplied the rate by 2. A half-year is shorter than a year, so its rate is smaller.', f2],
        ['r-quarter', `${y}/4`, 'You halved the rate twice.', f2],
        ['r-tax', `${t}/2`, 'You used the tax rate. Discounting uses the required return.', f2],
      ]),
      ...at('D3', [
        ['p-forward', `${F}*(1+D2)^D1`, 'You multiplied by (1 + rate). That moves money forward; the price today needs a division.', f3],
        ['p-one', `${F}/(1+D2)`, 'You discounted for one half-year only.', f3],
        ['p-simple-half', `${F}/(1+D2*D1)`, 'You used simple interest (rate times periods). Interest is earned on interest, so the periods must be a power.', f3],
        ['p-year-half-n', `${F}/(1+${y})^D1`, 'You used the yearly rate with the number of half-years. Rate and periods must match, so halve the rate.', f3],
        ['p-with-amount', `${X}/(1+D2)^D1`, 'You discounted the amount to raise. The price of ONE zero comes from its face value.', f3],
        ['p-power-on-rate', `${F}/(1+D2^D1)`, 'Your number is about the face value itself, so it is hardly discounted. The whole (1 + rate) must be repeated for every period, not only the rate.', f3],
        ['p-taxed', `${F}*(1-${t})/(1+D2)^D1`, 'You took the tax off the value of the zero. The company pays no tax on money it borrows: the buyer pays the full price today and gets the full face value back. Tax only matters for the interest, in the last question.', f3],
        ['p-discount-off', `${F}-${F}*D2*D1`, 'You took simple interest off the face value. The price is found by dividing by (1 + rate)^periods.', f3],
        ['p-rounded', `ROUND(${F}/(1+D2)^D1,0)`, 'You rounded the price of one zero to a whole number. The question asks for all the decimals.', 'Do not round the price.'],
        ['p-rounded2', `ROUND(${F}/(1+D2)^D1,2)`, 'You rounded the price of one zero before you used it. The question asks for all the decimals.', 'Do not round the price.'],
      ]),
      ...at('D4', [
        ['q-upside', `D3/${X}`, 'You divided the price by the amount. The number of zeros is the amount divided by the price of one.', f4],
        ['q-times', `${X}*D3`, 'You multiplied the amount by the price. The number of zeros is the amount divided by the price of one.', f4],
        ['q-by-discount', `${X}/(${F}-D3)`, 'You divided by the interest part (face value minus price). Each zero brings in its PRICE today.', f4],
        ['q-amount', `${X}*1`, 'You gave the amount to raise. The question asks how many zeros are needed, so divide by the price of one.', f4],
        ['q-taxed', `${X}/(D3*(1-${t}))`, 'You took tax off the price. Selling the zeros brings in the whole price; tax only matters for the interest.', f4],
        ['q-plus-tax', `${X}*(1+${t})/D3`, 'You added tax to the amount. Raising money by selling bonds is not taxed.', f4],
        ['q-half', `${X}/D3/2`, 'You halved the number of zeros. The half-years are already in the price.', f4],
        ['q-rounded', `ROUND(${X}/D3,-3)`, 'You rounded the number of zeros to thousands.', f4],
      ]),
      ...at('D5', [
        ['rp-price', 'D4*D3', 'Your repayment is just the amount raised today (number of zeros times the PRICE of one). At maturity every zero pays back its FACE value, and that is much more.', f5],
        ['rp-plus', `${X}+D4*${F}`, 'You added the amount raised. At maturity the company pays the face value of every zero, nothing more.', f5],
        ['rp-minus', `D4*${F}-${X}`, 'You took the amount raised off. That gives the interest; the question asks for the TOTAL repayment.', f5],
        ['rp-year-comp', `${X}*(1+${y})^${T}`, 'You let the amount grow with yearly compounding. The course compounds zeros twice a year.', f5],
        ['rp-simple', `${X}*(1+${y}*${T})`, 'You let the amount grow with simple interest. Interest is earned on interest.', f5],
        ['rp-taxed', `D4*${F}*(1-${t})`, 'You took tax off the repayment. The company must pay back the full face value.', f5],
        ['rp-double', `D4*${F}*2`, 'You doubled the repayment. The face value is paid back once.', f5],
        ['rp-discounted', `D4*${F}/(1+D2)^D1`, 'You discounted the repayment to today. The question asks for the amount paid AT maturity.', f5],
        ['rp-one-zero', `${F}*1`, 'You gave the repayment of ONE zero. The company issues many of them.', f5],
      ]),
      ...at('D6', [
        ['p1-forward', `D3*(1+D2)`, 'You moved the price only one half-year forward. One year is two half-years.', 'Use price today times (1 + half-year rate)^2.'],
        ['p1-year', `D3*(1+${y})`, 'You let the price grow with the yearly rate once. The zero compounds twice a year, so it grows by the half-year rate two times.', 'Use price today times (1 + half-year rate)^2.'],
        ['p1-simple', `D3+(${F}-D3)/${T}`, 'You let the price rise to the face value in a straight line. The interest of a zero grows every year, because it is earned on interest.', f6],
        ['p1-longer', `${F}/(1+D2)^(D1+2)`, 'You discounted over MORE periods. After one year there are two half-years fewer left.', f6],
        ['p1-face', `${F}*1`, 'You used the face value as the price after one year. The zero is only worth its face value at maturity.', f6],
        ['p1-three', `${F}/(1+D2)^(D1-3)`, 'You took off three half-years. One year is two half-years.', f6],
      ]),
      ...at('D7', [
        ['i-total', `${F}-D3`, 'You used the whole interest until maturity (face value minus price). The question asks for the interest of the FIRST year.', f7],
        ['i-line', `(${F}-D3)/${T}`, 'You spread the interest evenly over the years. For tax the interest of a zero is the rise in its price in that year, which is small at first and grows every year.', f7],
        ['i-line-half', `(${F}-D3)/D1`, 'You spread the interest evenly over the half-years. For tax the interest of a zero is the rise in its price in the first year.', f7],
        ['i-simple', `D3*${y}`, 'You took the yearly rate of the price. The zero compounds twice a year, so the second half-year also earns interest on the first.', 'Use price today times ((1 + half-year rate)^2 minus 1).'],
        ['i-half', 'D3*D2', 'You took the interest of only one half-year. The first year has two half-years.', f7],
        ['i-on-face', `${F}*${y}`, 'You took the rate of the face value. The interest is earned on the price, because that is the money that was lent.', f7],
        ['i-reversed', 'D3-D6', 'You subtracted the wrong way round, so the interest is negative.', f7],
        ['i-price-after', 'D6*1', 'You used the whole price after one year. The interest is only the RISE in the price.', f7],
        ['i-price', 'D3*1', 'You used the price itself. The interest is the RISE of the price in the first year.', f7],
        ['i-last-year', `${F}-${F}/(1+D2)^2`, 'You worked out the interest of the LAST year. The question asks for the first year.', f7],
      ]),
      ...at('D8', [
        ['s-divided', `D4*D7/${t}`, 'You divided by the tax rate. The tax saving is a part of the interest, so multiply.', f8],
        ['s-whole', `D4*D7*${t}*100`, 'You used the tax rate as a whole number and not as a percent.', f8],
        ['s-years', `D4*D7*${t}*${T}`, 'You multiplied by the years. The question asks only for the first year.', f8],
        ['s-half', `D4*D7*${t}/2`, 'You halved the saving. The interest is already that of the whole first year.', f8],
        ['s-total-interest', `(D5-${X})*${t}`, 'You used the interest of ALL the years together. The question asks for the first year.', f8],
        ['s-repay', `D5*${t}`, 'You took the tax rate of the whole repayment. Only interest lowers the tax.', f8],
        ['s-amount', `${X}*${t}`, 'You took the tax rate of the amount raised. Only interest lowers the tax.', f8],
        ['s-repay-year', `D5*${y}*${t}`, 'You took interest on the repayment. The interest is earned on the amount raised, not on the face value.', f8],
        ['s-discounted', `D4*D7*${t}/(1+${y})`, 'You discounted the saving. The question asks for the saving of the first year as it is.', f8],
      ]),
    ];
    const all = [...base, ...L], out = [...L, ...grow(ref.cells, all, 'D3', ['D1', 'D2']), ...grow(ref.cells, all, 'D7', ['D6']), ...grow(ref.cells, all, 'D8', ['D6', 'D7'])];
    out.push(layout(ref, all, { G1: `=${y}*1`, D2: '=G1/2', G2: '=(1+D2)^D1', D3: `=${F}/G2`, G3: '=(1+D2)^2-1', G4: `=${X}*G3`, D8: `=G4*${t}` },
      { G1: 'Yearly rate that is split into half-years: the required return', G2: 'Growth factor until maturity: (1 + half-year rate) to the power of the half-years', G3: 'Growth over the first year: two half-years with interest on interest', G4: 'Interest of the first year for all zeros together: amount raised times the growth over the first year' }, [
        ...at('G1', [
          ['yr-after-tax', `${y}*(1-${t})`, 'You took the tax off the required return. The buyers of the zeros want the full required return; the tax of the company only matters for the last question.', 'Use the required return as it is.'],
          ['yr-effective', `(1+${y}/2)^2-1`, 'You turned the required return into an effective yearly rate. The 8% kind of rate in the question is quoted, so it is simply split into two half-year rates.'.replace('The 8% kind of rate in the question is', 'The rate in the question is'), 'Use the required return as it is and divide it by 2.'],
          ['yr-effective12', `(1+${y}/12)^12-1`, 'You turned the required return into an effective rate with monthly compounding. The rate in the question is quoted with half-year compounding, so it is simply split into two half-year rates.', 'Use the required return as it is and divide it by 2.'],
          ['yr-nominal', `2*((1+${y})^(1/2)-1)`, 'You turned the required return into a quoted rate. It already is a quoted rate with half-year compounding.', 'Use the required return as it is and divide it by 2.'],
          ['yr-plus-tax', `${y}*(1+${t})`, 'You added tax to the required return. Tax plays no role in the price.', 'Use the required return as it is.'],
          ['yr-over-tax', `${y}/(1-${t})`, 'You divided the required return by (1 minus tax). Tax plays no role in the price.', 'Use the required return as it is.'],
          ['yr-minus-tax', `${y}-${t}`, 'You took the tax rate off the required return. Tax plays no role in the price.', 'Use the required return as it is.'],
        ]),
        ...at('G2', [
          ['gf-years', `(1+D2)^${T}`, 'You used the number of years with a half-year rate. There are twice as many half-years.', 'Use the number of half-years as the power.'],
          ['gf-yearly', `(1+G1)^${T}`, 'You used yearly compounding. The course compounds zeros twice a year.', 'Use half the rate and twice the periods.'],
          ['gf-simple', '1+D2*D1', 'You used simple interest. The periods must be a power.', 'Use (1 + half-year rate) to the power of the half-years.'],
        ]),
        ...at('G3', [
          ['fy-simple', 'G1', 'You used the yearly rate as the growth of the first year. The zero compounds twice a year, so the second half-year also earns interest on the first.', 'Use (1 + half-year rate)^2 minus 1.'],
          ['fy-half', 'D2', 'You used the interest of only one half-year.', 'Use (1 + half-year rate)^2 minus 1.'],
          ['fy-factor', '(1+D2)^2', 'You forgot to subtract 1, so you used the whole value after one year and not only the interest.', 'Use (1 + half-year rate)^2 minus 1.'],
        ]),
        ...at('G4', [
          ['tot-on-repay', 'D5*G3', 'You took the interest on the repayment at maturity. The interest of the first year is earned on the amount raised.', 'Use the amount raised times the growth of the first year.'],
          ['tot-all-years', `D5-${X}`, 'You used the interest of ALL the years together. The question asks for the first year.', 'Use the amount raised times the growth of the first year.'],
          ['tot-line', `(D5-${X})/${T}`, 'You spread the whole interest evenly over the years. The interest of a zero is small at first and grows every year.', 'Use the amount raised times the growth of the first year.'],
        ]),
      ], [['D2', ['G1'], false], ['D3', ['G1', 'G2', 'D1']], ['D8', ['G3', 'G4'], false]]));
    return out;
  },
};
const place = {
  'bond-price': { drop: 'coupon-is-face coupon-all-years', main: 'coupons-only' },
  'bond-semi': { drop: 'cpn-all-years', plain: 1, main: 'no-face' },
  'changing-r': { drop: 'gordon-y3-x', alt: 'no-first-growth p3-all-dividends p6-d1 p3-all-dividends-three' },
  fisher: { alt: 'real-no-minus1', drop: 'pmt-rate-times-inflation pv-not-pmt' },
  gordon: { alt: 'd1-not-grown d1-k-years d1-grown-twice p0-grown-twice p0-ratio p0-plus-d0' },
  'rate-risk': { drop: 'r-gap-year' },
  'two-stage': { alt: 'div-no-first-growth no-dividends div-year-early next-from-d0 div-year-late pt-discounted pt-one-discount gordon-from-d0 pt-d1 cum-dividend pt-forward', drop: 'now-by-g1 now-gordon-d1-slow now-annuity now-annuity-raw' },
  ytm: { alt: 'c-is-rate', drop: 'paid-average c-plus-gain rate-pay-face rate-get-price paid-face zero-coupon-ytm' },
  zeros: { top: 's-one-half', alt: 'q-amount face-as-price r-year', drop: 'n-minus n-plus p1-forward-x repay-is-amount no-tax' },
};

// ==== round 2: more mistakes and layouts: (ex, d, ref, all the lists above, the "more" list) => list
// too many pairs make the search slow: then only pairs with at least one of the most typical mistakes stay
const trim = (list, L, max = 1300) => {
  const ids = new Set(L.map((e) => e.id)), size = (l) => l.length + l.reduce((s, e) => s + (e.alt ? e.lib.length : 0), 0), cut = (l, k) => l.map((e) => (e.alt ? { ...e, lib: cut(e.lib, k) } : e)).filter((e) => e.alt || e.keep || !e.id.includes('+') || e.id.replace(/~.*$/, '').split('+').filter((p) => ids.has(p)).length >= k);
  let out = list; for (const k of [1, 2, 3]) if (size(out) > max) out = cut(out, k); return out;
};
// a bond priced in a wrong way. r, n, C, F: formulas for the rate and number of periods, coupon per period, face value; c = coupon rate per period
const bondMore = (step, s, pre = '') => { const { r, n, C, F, c, w = 'year' } = s, P = `-PV(${r},${n},${C},${F})`, f = `Discount every coupon and the face value to today with the yield per ${w}, over all the ${w}s, and add them up.`; return at(step, [
  ['cont', `-PV(EXP(${r})-1,${n},${C},${F})`, `You discounted with EXP, so with interest that is added at every moment. The yield of this bond is a rate per ${w}, so you divide by (1 + yield) once for every ${w}.`, f],
  ['gap-total', `${F}-(${r}-${c})*${F}*${n}`, `You took the coupon that is missing compared with the yield, added it up over all the ${w}s and took it off the face value. Those amounts lie in the future, so each one must be discounted. Without that the price moves too far from the face value.`, f],
  ['rate-coupon-average', `-PV((${r}+${c})/2,${n},${C},${F})`, 'You discounted with the average of the coupon rate and the yield. The coupon rate only sets the size of the coupons. The rate that investors want is the yield alone.', f],
  ['rate-gap-only', `-PV(${r}-${c},${n},0,${F})`, 'You discounted the face value with yield minus coupon rate, as if the coupons could be paid by lowering the rate. The coupons are cash flows of their own.', f],
  ['rate-with-coupon', `-PV(${r}+${c},${n},${C},${F})`, 'You added the coupon rate to the yield before discounting. The coupon rate only sets the size of the coupons. The rate for discounting is the yield alone.', f],
  ['less-coupon', `${P}-${C}`, 'You worked out the value of the payments and then took one coupon off. All the coupons in this value are still to come, so the buyer pays for all of them.', 'The value today of the coupons and the face value is already the price. Add nothing more.'],
  ['plus-coupon', `${P}+${C}`, 'You worked out the value of the payments and then added one more coupon. Today no coupon is paid, and all the later ones are already counted.', 'The value today of the coupons and the face value is already the price. Add nothing more.'],
  ['simple-total', `(${F}+${C}*${n})/(1+${r}*${n})`, 'You added all the payments and divided once by 1 plus rate times time. That is simple interest, and it treats all the money as if it came at the end.', f],
  ['minus-percent', `(${F}+${C}*${n})*(1-${r})^${n}`, 'You took the yield off the total as a percent for every period. Discounting means dividing by (1 + yield), and each payment has its own number of periods.', f],
  ['short-all', `-PV(${r},${n}-1,${C},${F})`, `You used one ${w} too few. Today nothing of the bond has been paid yet, so all its ${w}s count.`, f],
  ['price-of-hundred', `${P}/${F}*100`, 'You gave the price for a face value of 100. The question gives its own face value and wants the price in money.', 'Do not divide by the face value and multiply by 100.'],
], pre); };
const more2 = {
  'bond-price': (ex, d) => {
    const F = d.at(/Face value/), c = d.at(/Coupon rate/), n = d.at(/Years to maturity/), y = d.at(/^Required yield/), y2 = d.at(/^New yield/), f3 = 'Discount every coupon and the face value to today with the new yield, and add them up.', f4 = 'Use new price / old price minus 1.';
    const no = /(gap-total|less-coupon|short-all|b3-plus-coupon)$/; // these stand in the first list already
    return [...bondMore('D2', { r: y, n, C: 'D1', F, c }, 'b2-'), ...bondMore('D3', { r: y2, n, C: 'D1', F, c }, 'b3-')].filter((e) => !no.test(e.id)).concat([
      ...at('D3', [
        ['new-gap-pv', `D2-PV(${y2},${n},-(${y2}-${y})*${F})`, 'You took the value of the extra yearly return on the FACE value off the old price. That only works when the old price is the face value. Here it is not, so the bond must be priced again.', f3],
        ['new-gap-raw', `D2-(${y2}-${y})*${F}*${n}`, 'You added up the extra yearly return over all the years and took it off the old price. Those amounts lie in the future and must be discounted.', f3],
        ['new-percent-years', `D2*(1-(${y2}-${y}))^${n}`, 'You let the old price fall by the change in the yield once for every year. The price does not fall a bit each year: it changes once, to the value of all payments at the new yield.', f3],
        ['new-refactor', `D2*((1+${y})/(1+${y2}))^${n}`, 'You changed the discounting of the whole old price over all the years, as if everything were paid at maturity. The coupons come earlier, so they change less.', f3],
        ['new-up', `D2*(1+${y2}-${y})`, 'You raised the old price by the change in the yield. When the yield rises, the same payments are worth less, so the price moves the other way, and every payment must be discounted again.', f3],
        ['new-coupon-over-yields', `D2*${c}/${y2}`, 'You scaled the old price by coupon rate divided by new yield. That rule belongs to payments that never end. This bond ends and pays back its face value.', f3],
      ]),
      ...at('D4', [
        ['chg-log', 'LN(D3/D2)', 'You used the logarithm of the price ratio. That is another way to measure growth. A plain percentage change is new price divided by old price, minus 1.', f4],
        ['chg-first-vs-face', `D2/${F}-1`, 'You compared the first price with the face value. The question asks how much the price changed when the yield moved, so compare the new price with the first price.', f4],
        ['chg-rate-years', `-(${y2}-${y})*${n}`, 'You multiplied the change in the yield by the years. That is a rough rule. The true change comes from the two prices.', f4],
        ['chg-root', `(D3/D2)^(1/${n})-1`, 'You turned the change into a change per year with a root. The price changes at once, at the moment the yield moves.', f4],
        ['chg-new-share', 'D3/(D2+D3)', 'You divided the new price by both prices together. A change compares the new price with the old one.', f4],
      ])]);
  },
  'bond-semi': (ex, d) => {
    const F = d.at(/Face value/), c = d.at(/Coupon rate/), T = d.at(/^Years/), y = d.at(/YTM/), m = d.at(/Coupons per year/), f = 'Discount every half-year coupon and the face value with the half-year yield, over the number of half-years.';
    return [...bondMore('D4', { r: 'D2', n: 'D3', C: 'D1', F, c: `${c}/${m}`, w: 'half-year' }, 'b4-'), ...at('D4', [
      ['two-halves', `-PV(${y},${T},${c}*${F}/${m},${F})`, 'Only the coupon is per half-year in your formula. The yield and the number of periods are still per year. All three must use the same period.', f],
      ['face-twice', `-PV(D2,D3,D1,${F}*${m})`, 'You multiplied the face value by the coupons per year. The face value is paid back once, at maturity.', f],
      ['year-coupon-half-periods', `-PV(${y},${T},${c}*${F})+${F}/(1+D2)^D3`, 'You valued the coupons as yearly payments and only the face value in half-years. The coupons are also paid every half-year.', f],
      ['coupon-yield-growth', `${F}*((1+D1/${F})/(1+D2))^D3`, 'You let the face value grow with the coupon rate and discounted the result. The coupons are paid out and do not stay in the bond, so they earn nothing there.', f],
    ])];
  },
  'pull-to-par': (ex, d, ref, all) => {
    const F = d.at(/Face value/), c = d.at(/Coupon rate/), y = d.at(/YTM/), n = d.at(/Years to maturity/), t = d.at(/Years from now/), N = +d.raw[n];
    const sw = 'You swapped the coupon rate and the yield: the coupon comes from the yield and the discounting uses the coupon rate. The coupon rate says how much the bond pays. The yield is the return investors want, so it is the rate for discounting.', fs = 'Coupon = coupon rate times face value. The rate for discounting is the yield (YTM).';
    const fL = 'Discount the coupons still to come and the face value with the yield, over the years left. The years left are years to maturity minus years from now.', f5 = 'Add the last coupon and the face value and divide the total by (1 + yield).';
    const e = 'This is the price ONE YEAR EARLIER than the question asks: one year too many is still left. In a list of years, today is year 0 and not year 1. When you count the years, the coupon of the year you have reached is already paid.', l = 'This is the price ONE YEAR LATER than the question asks: one year too few is left. In a list of years, today is year 0.';
    const L = [
      ...at('D2', [['swapped', `-PV(${c},${n},${F}*${y},${F})`, sw, fs]]),
      ...at('D4', [['swapped-later', `-PV(${c},${n}-${t},${F}*${y},${F})`, sw, fs],
        ['later-share', `D2+(${F}-D2)*${t}/${n}/(1+${y})^(${n}-${t})`, 'You took a share of the way to the face value and discounted it. The later price is the value of the payments that are left, not a share of a distance.', fL],
        ['later-root', `D2*(${F}/D2)^(${t}/${n})`, 'You let the price grow to the face value by the same percent every year. The price rises slowly at first and faster near maturity, because it is the value of the payments that are left.', fL]]),
      ...at('D5', [['swapped-last', `(${F}*${y}+${F})/(1+${c})`, sw, fs],
        ['last-root', `D2*(${F}/D2)^((${n}-1)/${n})`, 'You let the price grow to the face value by the same percent every year. The price is the value of the payments that are left.', f5],
        ['last-coupon-late', `${F}/(1+${y})+D1/(1+${y})^2`, 'You discounted the last coupon two years. It is paid together with the face value, one year from that date.', f5]]),
    ];
    const cells = {}, names = {}; for (let j = 0; j <= N; j++) { const q = 'S' + (10 + j); cells[q] = `=-PV(${y},${n}-${j},D1,${F})`; names[q] = `Price in year ${j}: the payments that are still to come after year ${j}, discounted at the yield`; }
    const S = (j) => 'S' + (10 + j), P = (k) => `-PV(${y},${n}-${t}+${k},D1,${F})`;
    cells.D4 = `=-PV(${y},${n}-${t},D1,${F})`; cells.D5 = `=${S(N - 1)}`;
    const row = [...at('D4', [['row-early', P(1), e, fL], ['row-late', P(-1), l, fL]]), ...(N > 2 ? at('D5', [['row-early-last', S(N - 2), 'This is the price TWO years before maturity. In a list of years, today is year 0 and not year 1, so the year you want stands one row lower.', f5]]) : []), ...at('D5', [['row-maturity', `${F}*1`, 'This is the value at maturity itself. One year before maturity the buyer still has to wait one year for the last coupon and the face value.', f5]])];
    return [...L, layout(ref, [...all, ...L], cells, names, row)];
  },
  'rate-risk': (ex, d, ref, all) => {
    const c = d.at(/Coupon/), y = d.at(/New yield/), y0 = d.at(/Old yield/), F = d.at(/Face value/), nS = d.at(/bond S/), nL = d.at(/bond L/), fA = 'Use new price / old price minus 1. The old price is the face value.';
    const L = [...at('D1', [
      ['r-half-plus-point', `${y0}/2+(${y}-${y0})`, 'You halved the old yield and then added the WHOLE change. The change is also per year, so only half of it belongs to a half-year. It is simplest to halve the new yearly yield.', 'Divide the new yearly yield by 2.'],
      ['r-half-plus-typed', `${y0}/2+${+((parseFloat(d.raw[y]) - parseFloat(d.raw[y0])) / 100).toPrecision(8)}`, 'You halved the old yield and then added the WHOLE change. The change is also per year, so only half of it belongs to a half-year. It is simplest to halve the new yearly yield.', 'Divide the new yearly yield by 2.'],
      ['r-year-plus-half', `${y0}+(${y}-${y0})/2`, 'Your rate lies halfway between the old and the new yearly yield. It is still a rate per YEAR, and the old yield plays no role any more. A half-year needs half of the new yearly yield.', 'Divide the new yearly yield by 2.'],
    ])];
    const oc = {}, on = {}, ol = [];
    for (const [P, N, A, G, n, s] of [['D5', 'D3', 'D6', 'O5', nS, 'S'], ['D7', 'D4', 'D8', 'O7', nL, 'L']]) {
      const q = s.toLowerCase(); L.push(...bondMore(P, { r: 'D1', n: N, C: 'D2', F, c: `${c}/2`, w: 'half-year' }, `b-${q}-`), ...at(A, [
        ['chg-log-' + q, `LN(${P}/${F})`, 'You used the logarithm of the price ratio. A plain percentage change is new price divided by old price, minus 1.', fA],
        ['chg-modified-' + q, `-(${y}-${y0})*${n}/(1+${y})`, `You estimated the change of bond ${s} with a rule of thumb: change in the yield times years, divided by (1 + yield). It ignores the coupons.`, 'Price the bond at the new yield with PV, then compare the new price with the face value.'],
        ['chg-root-' + q, `(${P}/${F})^(1/${n})-1`, 'You turned the change into a change per year with a root. The price changes at once, at the moment the yield moves.', fA],
        ['chg-one-year-' + q, `(1+${y0})/(1+${y})-1`, 'You only changed the discounting of one year. The new yield counts for every half-year until maturity.', 'Price the bond at the new yield with PV, then compare the new price with the face value.'],
        ['chg-money-coupon-' + q, `(${P}+D2)/${F}-1`, 'You added a coupon to the new price. The question asks for the change in the PRICE only.', fA],
      ]));
      oc[G] = `=-PV(${y0}/2,${N},D2,${F})`; on[G] = `Old price of bond ${s}: the same payments at the old half-year yield (this gives the face value)`; oc[A] = `=${P}/${G}-1`;
      const fo = 'Use the old yield divided by 2 and the number of half-years. Or take the face value: the bond sells at par today.', fA2 = 'Divide the change by the OLD price.';
      ol.push(...at(G, [
        ['old-yearly-' + q, `-PV(${y0},${n},D2,${F})`, `You priced bond ${s} at the old yield with the yearly rate and the years, but with the half-year coupon. The old price must come out at the face value, because the bond sells at par today.`, fo],
        ['old-rate-year-' + q, `-PV(${y0},${N},D2,${F})`, 'You used the yearly old yield with half-year periods. The old price must come out at the face value, because the bond sells at par today.', fo],
        ['old-years-' + q, `-PV(${y0}/2,${n},${c}*${F},${F})`, 'You halved the old yield but kept the yearly coupon and the years. The old price must come out at the face value, because the bond sells at par today.', fo],
        ['old-no-face-' + q, `-PV(${y0}/2,${N},D2)`, 'You left the face value out of the old price. The bond pays it back at maturity.', fo],
      ]), ...at(A, [
        ['over-new-' + q, `(${P}-${G})/${P}`, 'You divided the change by the new price. A percentage change is measured against the old price.', fA2],
        ['turned-' + q, `(${G}-${P})/${G}`, 'You took old price minus new price, so a fall shows as a rise.', 'Use new price minus old price, divided by the old price.'],
        ['upside-' + q, `${G}/${P}-1`, 'You divided the old price by the new price. The change compares the new price with the old one.', fA],
      ]));
    }
    return [...L, ...grow(ref.cells, L.filter((e) => e.step === 'D5'), 'D6', ['D5'], 0), ...grow(ref.cells, L.filter((e) => e.step === 'D7'), 'D8', ['D7'], 0), ...grow(ref.cells, L, 'D5', ['D1'], 0), ...grow(ref.cells, L, 'D7', ['D1'], 0), layout(ref, [], oc, on, ol)];
  },
  'ytm': (ex, d, ref, all) => {
    const P = d.at(/Price/), F = d.at(/Face value/), c = d.at(/Coupon rate/), T = d.at(/Years/), m = d.at(/Coupons per year/), n = +d.raw[T] * +d.raw[m], f4 = 'Use RATE(periods, coupon per period, -price, face value) and multiply by the coupons per year.', f6 = 'Divide the yearly coupon by the price.';
    const L = [...at('D4', [
      ['y-log', `LN(1+D3)*${m}`, 'You turned the yield into a rate with interest at every moment (LN). The yield to maturity is quoted as the plain rate per period times the periods per year.', 'Use the RATE result times the coupons per year.'],
      ['y-gain-total', `(${F}-${P})/${P}+${c}`, 'You added the whole gain up to the face value to the coupon rate of one year. The gain is spread over all the years, and the exact yield needs all payments discounted together.', f4],
      ['y-coupon-minus-gain', `${c}*${F}/${P}-(${F}-${P})/${T}/${P}`, 'You took the yearly price gain off the coupon part. A bond bought below its face value gains until maturity, and that gain adds to the return.', f4],
      ['y-irr-one-year', `(${c}*${F}+${F})/${P}-1`, 'You treated the bond as if it ended after one year: one coupon and the face value against the price. All the years until maturity count.', f4],
      ['y-price-over-face', `${P}/${F}`, 'You divided the price by the face value. That says how expensive the bond is, not what it earns per year.', f4],
    ]), ...at('D6', [
      ['cy-over-years', `${c}*${F}*${T}/${P}`, 'You took the coupons of all the years. The current yield is the coupon of ONE year divided by the price.', f6],
      ['cy-half-way', `(${c}+${c}*${F}/${P})/2`, 'You averaged the coupon rate and the coupon divided by the price. The current yield is only the second one.', f6],
      ['cy-net-price', `${c}*${F}/(${P}-${c}*${F})`, 'You took the coupon off the price first. The buyer pays the whole price today.', f6],
      ['cy-price-next', `${c}*${F}/${P}/(1+D4)`, 'You discounted the coupon one year. The current yield simply compares the yearly coupon with the price.', f6],
      ['cy-minus-ytm', `D4-${c}*${F}/${P}`, 'You gave the yield to maturity minus the current yield. The question asks for the current yield itself.', f6],
    ])];
    const out = [...L]; if (n > 60) return out;
    const J = (j) => 'S' + (10 + j), cells = { [J(0)]: `=-${P}` }, names = { [J(0)]: 'Cash flow of today: minus the price you pay' }, w = +d.raw[m] === 1 ? 'year' : 'period';
    for (let j = 1; j <= n; j++) { cells[J(j)] = j < n ? '=D2' : `=D2+${F}`; names[J(j)] = j < n ? `Cash flow of ${w} ${j}: the coupon` : `Cash flow of the last ${w}: the last coupon plus the face value`; }
    cells.D3 = `=IRR(${J(0)}:${J(n)})`; const fl = `In the last ${w} the bond pays the coupon AND the face value: add both.`;
    out.push(layout(ref, [], cells, names, [
      ...at(J(n), [
        ['flow-face-only', `${F}`, `In the last ${w} you wrote only the face value. The bond also pays its last coupon on that day.`, fl],
        ['flow-coupon-only', 'D2*1', `In the last ${w} you wrote only the coupon. At maturity the bond also pays back the face value.`, fl],
        ['flow-price-back', `D2+${P}`, `In the last ${w} you wrote the price you paid. The bond pays back its FACE VALUE, whatever you paid for it.`, fl],
        ['flow-face-minus', `${F}-D2`, 'You took the last coupon off the face value. The owner gets both.', fl],
        ['flow-two-coupons', `${F}+2*D2`, `You counted the last coupon twice. Each ${w} brings one coupon.`, fl],
      ]),
      { id: 'flow-face-later', step: 'D3', over: { D3: `=RATE(D1+1,D2,-${P},${F}-D2)` }, why: `You put the face value one ${w} after the last coupon. The bond pays both on the same day, at maturity.`, fix: fl },
      ...at(J(0), [['flow-face-today', `-${F}`, 'You wrote the face value as the amount you pay today. You pay the market price; the face value comes back at maturity.', 'Start with minus the price.']]),
    ], [['D3', [J(n), J(0)], 0], ['D4', [J(n), J(0), 'D3'], 0]]));
    return out;
  },
  'gordon-solve': (ex, d) => {
    const P = d.at(/Share price/);
    if (!d.has(/Dividend just paid/)) {
      const R = d.at(/Required return/), g = d.at(/growth/), f = 'First take the growth off the required return, then multiply by the price and divide by (1 + growth).';
      return at('D2', [
        ['growth-after-divide', `${P}*(${R}/(1+${g})-${g})`, 'You divided only the required return by (1 + growth) and took the growth off afterwards. The growth belongs to the return, so it must be taken off FIRST. Then the whole difference is divided by (1 + growth).', f],
        ['growth-divided-only', `${P}*(${R}-${g}/(1+${g}))`, 'You divided only the growth by (1 + growth). The whole difference (required return minus growth) must be divided, because the whole dividend goes back one year.', f],
        ['growth-off-both', `${P}*(${R}-${g})/(1+${g})-${P}*${g}`, 'You took the rise in the price off once more at the end. It is already out when you use required return minus growth.', f],
        ['price-back', `${P}/(1+${g})*${R}-${g}`, 'You took the growth rate off an amount of money. A rate can only be taken off another rate.', f],
        ['percent-of-dividend', `${P}*(${R}-${g})*(1-${R})`, 'You took the required return off the dividend as a percent. Going back one year means dividing by (1 + growth), because the dividend has grown by the growth rate.', f],
        ['real-return', `${P}*((1+${R})/(1+${g})-1)*(1+${g})/(1+${R})`, 'You mixed two methods: a ratio of growth factors and the simple difference. Use the simple difference between required return and growth.', f],
        ['average-rates', `${P}*(${R}+${g})/2`, 'You used the average of the two rates. The dividend part of the return is the required return MINUS the growth.', f],
        ['growth-share', `${P}*${R}*(1-${g})/(1+${g})`, 'You took the growth off the money return as a percent of it. The growth is a part of the return itself: use required return minus growth.', f],
      ]);
    }
    if (d.has(/Dividend growth/)) {
      const D0 = d.at(/Dividend just paid/), g = d.at(/Dividend growth/), f = "Use next year's dividend divided by the price, plus the growth.";
      return at('D2', [
        ['growth-discounted', `(D1/${P}+${g})/(1+${g})`, 'You divided the return by (1 + growth). The dividend yield and the growth are simply added, nothing more.', f],
        ['log-return', `LN(1+D1/${P}+${g})`, 'You used the logarithm. The required return is the plain yearly rate: dividend yield plus growth.', f],
        ['money-growth', `(D1+${g})/${P}`, 'You added the growth rate to the dividend in money. The growth is a percent, so it is added after dividing by the price.', f],
        ['growth-of-yield', `${g}/(D1/${P})`, 'You divided the growth by the dividend yield. The owner gets both parts, so they are added.', f],
      ]);
    }
    const D0 = d.at(/Dividend just paid/), R = d.at(/Required return/), y = `${D0}/${P}`, f = 'Use (price times required return minus dividend just paid) / (price plus dividend just paid).';
    return at('D1', [
      ['g-times', `${R}*(1-${y})`, 'You took the dividend yield off as a percent of the return. The two are parts of the same sum, so subtract, and remember that the next dividend has grown.', f],
      ['g-back-r', `${R}-${y}*(1+${R})`, 'You let the dividend grow with the required return. It grows with the growth rate that you are looking for.', f],
    ]);
  },
  'gordon': (ex, d, ref, all, M) => {
    const g = d.at(/Dividend growth/), R = d.at(/Required return/), D0 = d.at(/just paid/), k = d.at(/Years ahead/), f2 = "Use next year's dividend divided by (required return minus growth).", f5 = 'Use price today times (1 + growth) to the power of the years.', f3 = "Divide next year's dividend by the price today.", f4 = 'Use the growth rate: the price rises at the same rate as the dividend.';
    // the dividend of today is a right step of its own in a list of dividends, so there "= dividend just paid" is no mistake
    const A = M.find((e) => e.alt); if (A) { A.alt = { ...A.alt, G9: `=${D0}` }; A.names = { ...A.names, G9: 'Dividend of year 0: the one just paid' }; }
    const stop = 'You only valued the dividends of the years ahead. The question gives those years for the LATER price. A share pays dividends without an end, so for the price today all of them count.';
    return [...at('D2', [
      ['p0-annuity-net', `D1*(1-1/(1+${R}-${g})^${k})/(${R}-${g})`, stop, f2],
      ['p0-annuity', `PV(${R},${k},-D1)`, stop, f2],
      ['p0-annuity-growing', `D1*(1-((1+${g})/(1+${R}))^${k})/(${R}-${g})`, stop, f2],
      ['p0-with-spread-factor', `D1/(1+${R}-${g})`, 'You divided by 1 plus the difference. That values one single dividend. For dividends without an end you divide by the difference itself.', f2],
      ['p0-average-rate', `D1/((${R}+${g})/2)`, 'You divided by the average of the two rates. The formula needs required return MINUS growth.', f2],
      ['p0-percent-spread', `D1/(${R}*(1-${g}))`, 'You took the growth off as a percent of the required return. The two rates are simply subtracted.', f2],
    ]), ...at('D3', [
      ['dy-all-years', `D1*${k}/D2`, 'You counted the dividends of all the years ahead. The dividend yield is the dividend of ONE year divided by the price.', f3],
      ['dy-log', `D1/(D1+D2)`, 'You divided the dividend by price plus dividend. The yield compares the dividend with the price alone.', f3],
    ]), ...at('D4', [
      ['cg-over-new', `${g}/(1+${g})`, 'You divided the rise in the price by the NEW price. A rise is measured against the price at the start.', f4],
      ['cg-ratio', `(1+${R})/(1+D3)-1`, 'You divided the growth factors. The return is simply the sum of the two yields, so subtract.', f4],
      ['cg-share', `${g}/${R}`, 'You divided the growth by the required return. That is the share of the return that comes from growth. The yield itself is the growth rate.', f4],
    ]), ...at('D5', [
      ['pk-minus-dividends-grown', `D2*(1+${g})^${k}-D1*((1+${g})^${k}-1)/${g}`, 'You took the dividends paid until then off the later price. A price that grows with the dividend growth is already the price WITHOUT the dividends that were paid out.', f5],
      ['pk-r-minus-raw', `D2*(1+${R})^${k}-D1*${k}`, 'You let the price grow with the required return and took off the dividends as equal amounts. The dividends grow, and they stop earning after they are paid. It is simpler: the price grows with the dividend growth.', f5],
      ['pk-dy-off', `D2*(1-D3)^${k}`, 'You took the dividend yield off every year. The price falls by the dividend on the day it is paid, but over the year it has earned the whole required return. So it grows with the dividend growth.', f5],
      ['pk-ratio', `D2*((1+${R})/(1+${g}))^${k}`, 'You let the price grow with return factor divided by growth factor. The price grows with the dividend growth.', f5],
      ['pk-from-d0', `D2*(1+${g})^${k}+${D0}`, 'You added the dividend just paid. It is gone, and the later price does not hold it.', f5],
      ['pk-years-price', `D2*(1+${g}/${k})^${k}`, 'You divided the growth by the number of years. The growth rate is already per year.', f5],
    ])];
  },
  'two-stage': (ex, d, ref, all) => {
    const D0 = d.at(/Dividend just paid/), g1 = d.at(/Growth years/), T = d.at(/Years of fast/), g2 = d.at(/Growth after/), R = d.at(/Required return/), N = +d.raw[T], rg = `D1:D${N}`, tp = `E2/(1+${R})^${T}`;
    const f3 = 'Use NPV(required return, all the fast-growth dividends).', f4 = 'Add the discounted dividends of the fast years and the later price divided by (1 + required return)^(years of fast growth).', f2 = 'Use the first dividend after the fast years divided by (required return minus slow growth).';
    const eq = 'You valued the dividends of the fast years as EQUAL amounts with the annuity formula. They grow every year, so each dividend must be discounted by itself.';
    const L = [...at('E1', [['h9-next-is-last', `D${N}`, 'You used the last dividend of the fast years again. The price after the fast years is worked out from the dividend that comes AFTER them, one year of slow growth later.', 'Grow the last fast dividend once with the slow growth rate.'], ['h9-next-fast', `D${N}*(1+${g1})`, 'You let the dividend grow once more with the FAST rate. The fast years are over, so from here on the slow growth rate counts.', 'Grow the last fast dividend once with the slow growth rate.']]),
      ...at('E3', [
      ['pv-annuity-d0', `PV(${R},${T},-${D0})`, eq, f3], ['pv-annuity-last', `PV(${R},${T},-D${N})`, eq, f3],
      ['pv-annuity-average', `PV(${R},${T},-AVERAGE(${rg}))`, 'You used the AVERAGE dividend for every fast year. The dividends are not equal: the small ones come first and the big ones last, and late money is worth less. So the average gives too much.', f3],
      ['pv-average-time', `SUM(${rg})/(1+${R})^((1+${T})/2)`, 'You added the dividends and discounted the total for the average number of years. That is only close. Each dividend has its own year.', f3],
      ['pv-cont', `NPV(EXP(${R})-1,${rg})`, 'You discounted with EXP. The required return is a rate per year, so divide by (1 + required return) for every year.', f3],
    ]), ...at('E2', [
      ['pt-average', `E1/(${R}-(${g1}+${g2})/2)`, 'You used the average of the two growth rates in the price formula. After the fast years only the slow growth is left.', f2],
      ['pt-factor', `E1/(1+${R}-${g2})`, 'You divided by 1 plus the difference. That values one single dividend. For dividends without an end you divide by the difference itself.', f2],
    ]), ...at('E4', [
      ['now-average-growth', `${D0}*(1+(${g1}+${g2})/2)/(${R}-(${g1}+${g2})/2)`, 'You used one average growth rate for all time. The fast growth lasts only a few years and the slow growth lasts forever, so the two parts must be valued one by one.', f4],
      ['now-average-two', `(E3+E2)/2`, 'You averaged the dividends part and the later price. The owner gets both, so add them, after discounting the price.', f4],
      ['now-price-minus', `E2-E3`, 'You subtracted the dividends from the later price. The owner gets both, so add them, after discounting the price.', f4],
    ])];
    const all2 = [...all, ...L], X = { X1: `=${T}*1`, [`D${N}`]: `=${D0}*(1+${g1})^X1`, X2: `=(1+${g1})/(1+${R})`, E3: `=D1*(1-X2^${T})/(${R}-${g1})` };
    const fx = 'Use the number of fast years as the power.';
    return [...L, ...grow(ref.cells, L, 'E4', ['E3', 'E2'], 0), layout(ref, all2, X, { X1: 'Years of fast growth until the last fast-growth dividend: all the fast years', X2: 'Factor of one year: (1 + fast growth) divided by (1 + required return)' }, [
      ...at('X1', [['x-short', `${T}-1`, 'You used one year of fast growth too few. The dividend just paid is year 0, so by the last fast year it has grown once for EVERY fast year.', fx], ['x-long', `${T}+1`, 'You used one year of fast growth too many. After the last fast year the dividend grows with the slow rate.', fx]]),
      ...at('E3', [['ga-minus', `D1*(1-X2^${T})/(${R}+${g1})`, 'You added the growth in the formula for growing payments. The bottom part is required return MINUS growth.', f3], ['ga-turned', `D1*(1-(1/X2)^${T})/(${R}-${g1})`, 'You turned the factor upside down. It is (1 + growth) divided by (1 + required return).', f3], ['ga-d0', `${D0}*(1-X2^${T})/(${R}-${g1})`, "You started with the dividend just paid. The formula for growing payments starts with NEXT year's dividend.", f3]]),
    ], [])];
  },
  'changing-r': (ex, d) => {
    const g = d.at(/growth/), D0 = d.at(/just paid/), R1 = d.at(/years 1/), R2 = d.at(/years 4/), R3 = d.at(/after year/i);
    const f8 = 'Use the year 7 dividend divided by (rate after year 6 minus growth).', f9 = 'Discount the dividends of years 4 to 6 and the year 6 price back to year 3 with the rate for years 4 to 6.', f10 = 'Discount the dividends of years 1 to 3 and the year 3 price back to today with the rate for years 1 to 3.', eq = 'You valued the three dividends as equal amounts with the annuity formula. They grow every year, so each one must be discounted by itself.';
    return [...at('D8', [
      ['p6-factor', `D7/(1+${R3}-${g})`, 'You divided by 1 plus the difference. That values one single dividend. For dividends without an end you divide by the difference itself.', f8],
    ]), ...at('D9', [
      ['p3-annuity', `PV(${R2},3,-D4)+D8/(1+${R2})^3`, eq, f9], ['p3-annuity-average', `PV(${R2},3,-AVERAGE(D4:D6))+D8/(1+${R2})^3`, eq, f9],
      ['p3-net-rate', `NPV(${R2}-${g},D4,D5,D6+D8)`, 'You discounted with required return minus growth. The growth is already in the dividends, so discount with the whole required return.', f9],
      ['p3-average-rate', `NPV((${R2}+${R3})/2,D4,D5,D6+D8)`, 'You discounted with the average of two required returns. Between year 3 and year 6 only the rate for years 4 to 6 holds.', f9],
      ['p3-raw-dividends', `SUM(D4:D6)+D8/(1+${R2})^3`, 'You discounted the price but not the dividends of years 4 to 6. They also lie after year 3.', f9],
    ]), ...at('D10', [
      ['p0-annuity', `PV(${R1},3,-D1)+D9/(1+${R1})^3`, eq, f10], ['p0-annuity-average', `PV(${R1},3,-AVERAGE(D1:D3))+D9/(1+${R1})^3`, eq, f10],
      ['p0-gordon-average', `D1/((${R1}+${R2}+${R3})/3-${g})`, 'You used the price formula with the average of the three required returns. That formula needs one rate that never changes. Here each period has its own rate.', f10],
      ['p0-mean-prices', '(D8+D9)/2', 'You averaged the two later prices. The price today is the value today of the dividends and the later price.', f10],
      ['p0-price6-back', `D8/(1+${R2})^3/(1+${R1})^3`, 'You brought only the price at year 6 back to today. The owner also gets the dividends of years 1 to 6.', f10],
      ['p0-net-rate', `NPV(${R1}-${g},D1,D2,D3+D9)`, 'You discounted with required return minus growth. The growth is already in the dividends, so discount with the whole required return.', f10],
      ['p0-raw-dividends', `SUM(D1:D3)+D9/(1+${R1})^3`, 'You discounted the price but not the dividends of years 1 to 3. They also lie in the future.', f10],
    ])];
  },
  'fisher': (ex, d) => {
    const T = d.at(/Target/), N = d.at(/^Years/), n = d.at(/Return/), i = d.at(/Inflation/i), f1 = 'Use (1 + return) / (1 + inflation) minus 1.', f2 = 'Use PMT(real rate, years, 0, -target).';
    return [...at('D1', [
      ['real-log', `LN((1+${n})/(1+${i}))`, 'You used the logarithm of the ratio. That gives a rate with growth at every moment. The question works with yearly rates.', f1],
      ['real-log-gap', `EXP(${n}-${i})-1`, 'You used EXP on the difference. That is for growth at every moment. With yearly rates you divide the two growth factors.', f1],
      ['real-gap-less-product', `${n}-${i}-${n}*${i}`, 'You took the product of the two rates off as well. To remove inflation exactly you divide the growth factors.', f1],
      ['real-geometric', `SQRT((1+${n})*(1+${i}))-1`, 'You took the average growth of the two rates. The real rate is what is left of the return after prices have risen, so divide by (1 + inflation).', f1],
      ['real-ratio', `${i}/${n}`, 'You divided inflation by the return. That says which part of the return is lost, not what is left as a rate.', f1],
      ['real-half', `${n}-${i}/2`, 'You took off only half of the inflation. The whole price rise of the year counts.', f1],
    ]), ...at('D2', [
      ['save-monthly-rate', `PMT(D1/12,${N}*12,0,-${T})*12`, 'You saved every month. The question asks for one payment at the end of each year.', f2],
      ['save-average-rate', `PMT((${n}+${i})/2,${N},0,-${T})`, 'You used the average of return and inflation as the rate. In the money of today your savings only grow with the real rate.', f2],
      ['save-real-times-return', `PMT(D1,${N},0,-${T})*(1+${n})`, 'You multiplied the saving by (1 + return). The PMT result is already the payment at the end of each year.', f2],
      ['save-sum-rates', `PMT(${n}+${i},${N},0,-${T})`, 'You added inflation to the return. Inflation makes savings grow slower in real terms, not faster.', f2],
    ])];
  },
  'zeros': (ex, d) => {
    const A = d.at(/Amount/), T = d.at(/^Years/), R = d.at(/Required return/), t = d.at(/Tax/), F = d.at(/Face value/);
    const f3 = 'Use face value / (1 + half-year rate)^(number of half-years).', f4 = 'Divide the amount to raise by the price of one zero.', f5 = 'Use number of zeros times face value.', f8 = 'Use number of zeros times the interest of the first year (price after one year minus price today) times the tax rate.';
    return [...at('D3', [
      ['p-cont', `${F}*EXP(-${R}*${T})`, 'You discounted with EXP, so with interest at every moment. The question says that interest is added every half-year.', f3],
      ['p-half-power-year', `${F}/(1+${R}/2)^${T}/(1+${R}/2)`, 'You discounted for the years plus one half-year. There are two half-years in EVERY year.', f3],
      ['p-as-loan', `${F}-${F}*${R}*${T}/2`, 'You took simple interest off the face value. Interest is earned on interest, so divide by (1 + half-year rate) for every half-year.', f3],
      ['p-percent-off', `${F}*(1-D2)^D1`, 'You took the half-year rate off as a percent every time. Discounting means dividing by (1 + rate).', f3],
      ['p-per-year', `${F}/(1+D2)^D1/${T}`, 'You also divided by the years. The price of a zero is one amount, paid today.', f3],
    ]), ...at('D4', [
      ['q-with-interest', `${A}*(1+${R})/D3`, 'You added a year of interest to the amount first. The company needs the amount today, and the price is the price of today.', f4],
      ['q-average-price', `${A}/((D3+${F})/2)`, 'You divided by the average of price and face value. Today each zero brings in only its price.', f4],
      ['q-face-discount-half', `${A}/(${F}/(1+D2)^${T})`, 'You divided by a price that is discounted for too few periods. Use the price from question (a).', f4],
    ]), ...at('D5', [
      ['rp-after-saving', `D4*${F}-D4*(${F}-D3)*${t}`, 'You took the tax saving off the repayment. The holders of the zeros get the full face value. The tax saving is a matter between the company and the tax office.', f5],
      ['rp-price-back', `D4*D6`, 'You used the price after one year. The company pays back at maturity, and then each zero pays its face value.', f5],
    ]), ...at('D8', [
      ['s-second-year', `D4*(${F}/(1+D2)^(D1-4)-D6)*${t}`, 'You used the interest of the SECOND year. The question asks for the first year: from today to one year from now.', f8],
      ['s-on-repay-average', `D4*(D6+D3)/2*${t}`, 'You took the tax rate times the average price. Tax is saved on the INTEREST of the year, which is the rise in the price.', f8],
      ['s-price-after', `D4*D6*${t}`, 'You took the tax rate times the whole price after one year. Tax is saved only on the interest of the year, which is the rise in the price.', f8],
      ['s-divided-rate', `D4*D7*${t}/(1-${t})`, 'You also divided by (1 minus tax rate). The saving is simply the interest times the tax rate.', f8],
    ])];
  },
};
// ==== a slip in a helper cell of the student: named in that cell, not in the later cell that uses it
const helper = {
  'bond-semi': (d) => [
    ['D1', d.at(/^Face value/), 'You used the face value as the coupon. The face value is paid back once, at the end. The coupon is a small part of it that is paid every half-year.', 'Coupon = coupon rate times face value, divided by the coupons per year.'],
  ],
};
Object.entries(helper).forEach(([id, h]) => { const f = more2[id]; more2[id] = (ex, d, ref, ...x) => [...(f ? f(ex, d, ref, ...x) : []), ...h(d, ref, ex).filter((e) => ref.cells[e[0]] !== undefined).map(([step, w, why, fix], i) => ({ id: `h9-${step}-${i}`, step, wrong: `=${w}`, why, fix, solo: true, nopair: true }))]; });

// ==== round 3: more mistakes of beginners, above all in helper cells
const three = {
  'bond-semi': (ex, d) => {
    const F = d.at(/^Face value/), cr = d.at(/Coupon rate/), T = d.at(/Years/), y = d.at(/YTM|[Yy]ield/), m = d.at(/Coupons per year/);
    const f1 = 'Coupon = coupon rate × face value / coupons per year.', f2 = 'Half-year yield = yearly yield / coupons per year.', f3 = 'Number of half-years = years × coupons per year.';
    return [...at('D1', [
      ['c-with-face', `${cr}*${F}/${m}+${F}`, 'You added the face value to the coupon. The face value comes only once, at the end. The coupon is the small payment of every half-year.', f1],
      ['c-times-years', `${cr}*${F}*${T}`, 'You added up the coupons of all the years. This step needs the coupon of ONE half-year.', f1],
      ['c-month', `${cr}*${F}/12`, 'You divided the yearly coupon by 12. The bond does not pay every month: it pays twice a year.', f1],
      ['c-yield-full', `${y}*${F}`, 'You used the yield for the coupon, and for a whole year. The coupon comes from the coupon rate of the bond, and one payment is only the part of a half-year.', f1],
    ]), ...at('D2', [
      ['y-month', `${y}/12`, 'You divided the yield by 12. The coupons come twice a year, so the periods are half-years, not months.', f2],
      ['y-times', `${y}*${m}`, 'You multiplied the yield. A half-year is shorter than a year, so its yield is smaller: divide.', f2],
      ['y-coupon-full', `${cr}`, 'You used the coupon rate, and for a whole year. The payments are discounted with the YIELD, and one period is a half-year.', f2],
      ['y-gap', `(${y}-${cr})/${m}`, 'You took the coupon rate off the yield. Every payment is discounted with the full yield of a half-year.', f2],
      ['y-by-years', `${y}/${T}`, 'You divided the yield by the years of the bond. The yield is per year, so divide it only by the coupons per year.', f2],
    ]), ...at('D3', [
      ['n-quarter', `${T}*4`, 'You counted four periods a year. The coupon is paid twice a year.', f3],
      ['n-month', `${T}*12`, 'You counted months. The coupon is paid twice a year, so the periods are half-years.', f3],
      ['n-over', `${T}/${m}`, 'You divided the years. A year has two half-years, so there are MORE periods than years: multiply.', f3],
      ['n-plus-two', `${T}+${m}`, 'You added the coupons per year to the years. Every year has that many periods, so multiply.', f3],
      ['n-less', `${T}*${m}-1`, 'You counted one half-year too few. The last coupon comes together with the face value and counts too.', f3],
    ])];
  },
  'zeros': (ex, d) => {
    const A = d.at(/Amount/), R = d.at(/Required return/), t = d.at(/Tax/), F = d.at(/Face value/), T = d.at(/^Years/);
    const f8 = 'Tax saving = amount raised × ((1 + half-year rate)^2 − 1) × tax rate.', f4 = 'Divide the amount to raise by the price of one zero.';
    return [...at('D8', [
      ['s-one-half', `${A}*${R}/2*${t}`, 'You counted the interest of only ONE half-year. The first year has two half-years, and in the second one interest is also earned on the interest of the first.', f8],
      ['s-year-plain', `${A}*${R}*${t}`, 'You used the yearly rate as it is. Interest is added every half-year, so in the second half-year interest is also earned on the interest of the first.', f8],
      ['s-both-no-tax-one-half', `${A}*${R}/2`, 'There are two slips. You counted the interest of only one half-year, and you did not multiply by the tax rate.', f8],
      ['s-one-half-kept', `${A}*${R}/2*(1-${t})`, 'There are two slips. You counted the interest of only one half-year, and you multiplied by 1 minus the tax rate. The saving is the interest times the tax rate.', f8],
      ['s-face-interest', `D4*${F}*${R}*${t}`, 'You worked out the interest on the face value. In the first year interest is earned only on the money that was raised.', f8],
      ['s-face-interest-half', `D4*${F}*${R}/2*${t}`, 'You worked out the interest on the face value, and only for a half-year. In the first year interest is earned on the money that was raised, over two half-years.', f8],
    ]), ...at('D4', [
      ['q-times-price', `${A}*D3`, 'You multiplied by the price. To find how many zeros must be sold you divide the amount by what each one brings in.', f4],
      ['q-turned', `D3/${A}`, 'You divided the wrong way round. The amount to raise goes on top.', f4],
      ['q-years', `${A}/${F}/${T}`, 'You divided by the face value and by the years. Every zero brings in its price today, and all of them are sold today.', f4],
    ])];
  },
  'bond-price': (ex, d) => {
    const F = d.at(/^Face value/), cr = d.at(/Coupon rate/), T = d.at(/Years|years/), f = 'Coupon = coupon rate × face value.';
    return at('D1', [
      ['c-halved', `${cr}*${F}/2`, 'You halved the coupon. This bond pays once a year, so the whole yearly coupon comes at once.', f],
      ['c-month', `${cr}*${F}/12`, 'You divided the coupon by 12. This bond pays once a year.', f],
      ['c-with-face', `${cr}*${F}+${F}`, 'You added the face value to the coupon. The face value comes only once, at the end.', f],
      ['c-over', `${F}/${T}`, 'You spread the face value over the years. The face value is paid back in one amount at the end. The coupon comes from the coupon rate.', f],
      ['c-one-plus', `${F}*(1+${cr})`, 'You used 1 plus the coupon rate, so the face value is in the coupon. The face value comes only once, at the end.', f],
      ['c-hundred', `${cr}*${F}*100`, 'You multiplied by 100. The coupon rate is a percent already, so the coupon is only a small part of the face value.', f],
    ]);
  },
  'fisher': (ex, d) => {
    const n = d.at(/[Rr]eturn|[Nn]ominal/), i = d.at(/[Ii]nflation/), f1 = 'Real rate = (1 + return) / (1 + inflation) − 1.';
    return at('D1', [
      ['r3-turned', `(1+${i})/(1+${n})-1`, 'You turned the fraction upside down. Your money grows with the return, so that goes on top. Prices grow with inflation, so that goes below.', f1],
      ['r3-product', `(1+${n})*(1+${i})-1`, 'You multiplied by (1 + inflation). Inflation makes your money worth LESS, so you must divide by it.', f1],
      ['r3-no-minus', `(1+${n})/(1+${i})`, 'You did not subtract 1 at the end. This is how many times more you can buy after a year. The rate is only the part above 1.', f1],
      ['r3-reversed', `${i}-${n}`, 'You subtracted the wrong way round: inflation minus return. And a simple difference is only a rough guess.', f1],
    ]);
  },
};
Object.entries(three).forEach(([id, f]) => { const g = more2[id]; more2[id] = (ex, d, ref, ...x) => [...(g ? g(ex, d, ref, ...x) : []), ...f(ex, d, ref).filter((e) => ref.cells[e.step] !== undefined)]; });
// ---- end of round 3 ----

// the same mistakes in a sheet with typed numbers: 1.06 instead of 1 + the rate cell, 600000 instead of minus the cost cell
const typed = (list, d, ref, L) => {
  const raw = d.raw, cells = Object.keys(raw), rate = {}, minus = {}, out = [], ids = new Set(L.map((e) => e.id));
  cells.forEach((c) => { const r = String(raw[c]).trim(), v = parseFloat(r); if (/^-?[\d.]+\s*%$/.test(r)) rate[c] = +(1 + v / 100).toPrecision(12); else if (/^-[\d.]+$/.test(r) && !Object.keys(minus).length) minus[c] = -v; });
  const flat = (over, t) => { const all = { ...ref.cells, ...over }; let bad = false;
    const go = (f, k) => { if (k > 10 || f.length > 1200) bad = true; return bad ? '0' : f.replace(/[A-Z]\d+:[A-Z]\d+|[A-Z]\d+/g, (r) => { if (r.includes(':')) { if (r.split(':').some((q) => all[q] !== undefined)) bad = true; return r; } return all[r] === undefined ? r : `(${go(String(all[r]).slice(1), k + 1)})`; }); };
    const f = go(String(all[t]).slice(1), 0); return bad ? null : f; };
  const answers = Object.values(ref.answers || {});
  for (const e of list) {
    if (e.alt || e.nopair || !(e.typed || ids.has(e.id)) || /[+~]/.test(e.id) || !answers.includes(e.step)) continue;
    const f = flat(e.over || { [e.step]: e.wrong }, e.step); if (!f) continue;
    const g = Object.keys(rate).reduce((x, c) => x.replace(new RegExp(`\\(1\\+${c}\\)`, 'g'), rate[c]).replace(new RegExp(`(NPV|PV|RATE|FV)\\(${c},`, 'g'), `$1(${rate[c]}-1,`), f);
    const h = (x) => Object.keys(minus).reduce((y, c) => y.replace(new RegExp(`(^|[^A-Z:\\d.])${c}(?![\\d:])`, 'g'), `$1(-${minus[c]})`), x);
    [...new Set([g, h(f), h(g)])].forEach((x, i) => { if (x !== f) out.push({ ...e, id: `${e.id}-typed${i + 1}`, wrong: '=' + x, over: { [e.step]: '=' + x } }); });
  }
  return out;
};
// ==== round 6: helper cells with one number in them, numbers typed by hand, two slips in one formula. They come before the other entries.
const six = {
  'bond-semi': (ex, d) => {
    const F = d.at(/^Face value/), cr = d.at(/Coupon rate/), T = d.at(/Years/), y = d.at(/YTM|[Yy]ield/), m = d.at(/Coupons per year/), fp = 'Use -PV(half-year yield, number of half-years, coupon, face value).', f3 = 'Number of half-years = years × coupons per year.';
    const plain = 'You added the face value as it is. It is paid back only at the END, many years from now, so it must be moved back to today as well. That is why your price is far too high.', yrs = `You used the number of YEARS as the number of payments. The coupon is paid ${String(d.raw[m]).trim()} times a year, so there are more payments than years.`;
    return at('D4', [
      ['face-plain-six', `-PV(D2,D3,D1)+${F}`, plain, fp],
      ['face-plain-years', `-PV(D2,${T},D1)+${F}`, `There are two slips. ${yrs} And you added the face value as it is. It is paid back only at the END, so it must be moved back to today as well.`, `${f3} ${fp}`],
      ['face-plain-year-rate', `-PV(${y},D3,D1)+${F}`, 'There are two slips. You used the yield of a whole year for half-year payments. And you added the face value as it is, but it is paid back only at the end, so it must be moved back to today as well.', fp],
      ['face-plain-all-years', `-PV(${y},${T},${cr}*${F})+${F}`, 'There are two slips. You worked in whole years, but the coupon is paid every half-year. And you added the face value as it is, but it is paid back only at the end, so it must be moved back to today as well.', fp],
      ['face-one-period', `-PV(D2,D3,D1)+${F}/(1+D2)`, 'You moved the face value back only one half-year. It is paid together with the LAST coupon, so it must be moved back over all the half-years.', fp],
      ['face-over-years', `-PV(D2,D3,D1)+${F}/(1+D2)^${T}`, 'You moved the face value back with the number of years, but the rate is for a half-year. Rate and count must belong together: use the number of half-years.', fp],
      ['face-year-rate', `-PV(D2,D3,D1)+${F}/(1+D2*D3)`, 'You moved the face value back with simple interest: rate × periods. Interest is also earned on earlier interest, so the periods must be a power.', fp],
    ]);
  },
  'rate-risk': (ex, d, ref) => {
    const F = (/\/([A-Z]\d+)-1/.exec(ref.cells.D6) || [])[1], y = (/=([A-Z]\d+)\/2/.exec(ref.cells.D1) || [])[1], ys = [d.at(/[Yy]ield (today|now|before)|[Oo]ld yield|[Yy]ield.*now|YTM/)]; const y0 = ys[0] && ys[0] !== y ? ys[0] : Object.keys(d.raw).find((c) => c[0] === 'B' && +c.slice(1) === +y.slice(1) - 1); if (!F || !y || !y0) return [];
    const why = 'You worked out by how many percent the YIELD changes. The question asks for the change in the PRICE. The two are not the same: when the yield falls, the price goes up, and a bond with more years left moves more. So the price must be worked out first.';
    return [['s', 'S', 'D6', 'D5'], ['l', 'L', 'D8', 'D7']].flatMap(([s, S, A, P]) => { const f = `First find the new price of bond ${S} with PV and the new yield. Then: price change = new price / face value − 1.`; return at(A, [
      [`yield-percent-${s}`, `${y}/${y0}-1`, why, f],
      [`yield-percent-turned-${s}`, `1-${y}/${y0}`, why, f],
      [`yield-ratio-${s}`, `${y}/${y0}`, 'You divided the new yield by the old one. That says something about the yield, but the question asks for the change in the PRICE. The price must be worked out first.', f],
      [`price-over-hundred-${s}`, `${P}/100-1`, 'You divided the new price by 100. The bond cost its face value before the change, so divide by the face value.', f],
    ]); });
  },
  'gordon-solve': (ex, d, ref) => {
    const P = (/D1\/([A-Z]\d+)/.exec(ref.cells.D2) || [])[1], [, D0, g] = /=([A-Z]\d+)\*\(1\+([A-Z]\d+)\)/.exec(ref.cells.D1 || '') || [], f = 'Required return = dividend just paid × (1 + growth) / share price + growth.'; if (!P || !D0) return [];
    const below = 'The growth stands on the wrong side of the fraction. The DIVIDEND must grow by one year, so (1 + growth) belongs on top. In your formula it makes the bottom bigger, and the dividend yield gets too small.';
    return [...at('D2', [
      ['growth-below', `${D0}/(${P}*(1+${g}))+${g}`, below, f],
      ['growth-below-alone', `${D0}/(${P}*(1+${g}))`, `There are two slips. ${below} And you did not add the growth at the end.`, f],
      ['both-grown', `${D0}/${P}*(1+${g})/(1+${g})+${g}`, 'In your formula the dividend is not grown. The return comes from the dividend of NEXT year, and that one is one growth step bigger than the dividend just paid.', f],
    ]), { alt: { E30: `=${P}`, D2: `=D1/E30+${g}` }, names: { E30: 'Share price today' }, lib: at('E30', [
      ['own-price-grown', `${P}*(1+${g})`, 'You let the share price grow by one year. You buy the share TODAY, so use the price of today. Only the dividend grows.', 'Use the share price as it is.'],
      ['own-price-back', `${P}/(1+${g})`, 'You made the share price smaller. You buy the share at the price of today, so use it as it is.', 'Use the share price as it is.'],
      ['own-price-less-dividend', `${P}-${D0}`, 'You took the dividend off the price. The dividend just paid is already gone, and the price of today does not hold it any more.', 'Use the share price as it is.'],
    ]) }];
  },
  'gordon': (ex, d, ref) => {
    const [, g, n] = /\(1\+([A-Z]\d+)\)\^([A-Z]\d+)/.exec(ref.cells.D5 || '') || [], f = 'Price in later years = price today × (1 + growth)^years.'; if (!g) return [];
    return [{ alt: { E30: `=1+${g}`, D5: `=D2*E30^${n}` }, names: { E30: 'Growth of one year: 1 plus the dividend growth' }, lib: [...at('E30', [
      ['own-growth-minus', `1-${g}`, 'You used 1 minus the growth, so the price gets smaller. It grows every year.', 'Use 1 + dividend growth.'],
      ['own-growth-alone', `${g}`, 'You used the growth without the 1. Then only the extra part is left and the price itself is lost.', 'Use 1 + dividend growth.'],
    ]), ...at('D5', [
      ['own-growth-times', `D2*E30*${n}`, 'You multiplied by the years. The price grows on top of the growth of earlier years, so the years must be a power.', f],
      ['own-growth-short', `D2*E30^(${n}-1)`, 'You let the price grow one year too few. The price of today grows once in every year.', f],
      ['own-growth-extra', `D2*E30^(${n}+1)`, 'You let the price grow one year too many. From today there are exactly the years given.', f],
      ['own-growth-divided', `D2/E30^${n}`, 'You divided. That goes back in time. You want the price in LATER years, so multiply.', f],
    ])] }];
  },
  'zeros': (ex, d) => {
    const A = d.at(/Amount/), R = d.at(/Required return/), t = d.at(/Tax/), F = d.at(/Face value/), fi = 'Interest of year 1 = amount raised × ((1 + half-year rate)^2 − 1).';
    return [{ alt: { E31: `=${A}*((1+${R}/2)^2-1)`, D8: `=E31*${t}` }, names: { E31: 'Interest of year 1 on the whole amount: amount raised times ((1 + half-year rate)^2 minus 1)', D8: 'Tax saving in year 1: the interest of year 1 times the tax rate' }, lib: [...at('E31', [
      ['one-year-plain', `${A}*${R}`, 'You took the yearly rate once for the interest of year 1. But interest is added every half-year. In the second half-year interest is also earned on the interest of the first half-year, and that part is missing.', fi],
      ['one-half-only', `${A}*${R}/2`, 'You counted the interest of only ONE half-year. The first year has two of them.', fi],
      ['one-year-on-face', `D4*${F}*${R}`, 'You worked out the interest on the face value. In the first year interest is earned only on the money that was raised.', fi],
      ['one-year-grown', `${A}*(1+${R}/2)^2`, 'You forgot to subtract 1. This is the whole debt after one year, not only the interest.', fi],
      ['one-year-average', `D4*(${F}-D3)/${d.at(/^Years/)}`, 'You split all the interest evenly over the years. The debt is smallest in the first year, so its interest is smaller than the average.', fi],
    ]), ...at('D8', [
      ['one-tax-kept', `E31*(1-${t})`, 'You multiplied by 1 minus the tax rate. The saving is the tax that is NOT paid because of the interest: interest times the tax rate.', 'Tax saving = interest of year 1 × tax rate.'],
      ['one-tax-left-out', 'E31', 'This is the interest itself. The firm saves only the tax on it, so multiply by the tax rate.', 'Tax saving = interest of year 1 × tax rate.'],
    ])] }];
  },
  'fisher': (ex, d, ref) => {
    const m = /PMT\(D1,([A-Z]\d+),0,-([A-Z]\d+)\)/.exec(ref.cells.D2), i = d.at(/[Ii]nflation/); if (!m) return []; const [, n, T] = m, f = 'Use the number of years as it is: one deposit for each year.', f2 = 'Use PMT(real rate, years, 0, −target) and change nothing after it.';
    const infl = 'You multiplied the saving by (1 + inflation). That gives the kroner you pay in NEXT year. The question asks for the saving in the money of TODAY, and the real rate already takes care of inflation.';
    return [{ alt: { E32: `=${n}`, D2: `=PMT(D1,E32,0,-${T})` }, names: { E32: 'Number of deposits: one for each year' }, lib: [...at('E32', [
      ['deposits-short', `${n}-1`, 'You counted one deposit too few. There is a deposit at the end of every year, also of the last one.', f],
      ['deposits-extra', `${n}+1`, 'You counted one deposit too many. There is one deposit for each year.', f],
      ['deposits-months', `${n}*12`, 'You counted months. The saving is done once a year.', f],
    ]), ...at('D2', [
      ['deposits-inflated', `PMT(D1,E32,0,-${T})*(1+${i})`, infl, f2],
      ['deposits-deflated', `PMT(D1,E32,0,-${T})/(1+${i})`, 'You divided the saving by (1 + inflation). The real rate already takes care of inflation, so now it is counted twice.', f2],
      ['deposits-inflated-end', `PMT(D1,E32,0,-${T})*(1+${i})^E32`, 'You let the saving grow with inflation over all the years. That gives the kroner of the last deposit. The question asks for the saving in the money of today.', f2],
      ['deposits-start', `PMT(D1,E32,0,-${T},1)`, 'You used a 1 in the last place of PMT. That is for deposits at the START of each year. Here they come at the end.', f2],
    ])] }];
  },
  'changing-r': (ex, d) => {
    const D0 = (/=([A-Z]\d+)\*/.exec(`=${d.at(/[Dd]ividend/)}*`) || [])[1], g = d.at(/[Gg]rowth/), v = parseFloat(String(d.raw[D0]).replace(/,/g, '')), f = 'Next dividend = dividend of the year before × (1 + growth rate), starting with year 1.'; if (!(v > 0)) return [];
    const every = 'Year 1 = dividend just paid × (1 + growth). Year 2 = dividend of year 1 × (1 + growth), and so on. Do this growth step in EVERY cell of the row, up to year 7.';
    const why = 'Your dividends stay the same in every year. The dividend that was just paid is only the starting point. It grows every year, also in the first one, and these bigger dividends are what the buyer of the share gets.', cp = (x) => Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((k) => [`D${k}`, x(k)]));
    return [
      { id: 'dividends-flat-typed', step: 'D2', over: cp((k) => (k === 1 ? `=${v}` : `=D${k - 1}`)), why, fix: every },
      { id: 'dividends-flat', step: 'D1', over: cp((k) => (k === 1 ? `=${D0}` : `=D${k - 1}`)), why, fix: every },
      { id: 'dividends-from-just-paid', step: 'D7', over: cp((k) => (k === 1 ? `=${D0}` : `=D${k - 1}*(1+${g})`)), why: 'You used the dividend that was just paid as the dividend of year 1. It is already gone. The next one is one growth step bigger, so all your dividends stand one year too early.', fix: f },
    ];
  },
};
// ---- end of round 6 ----
// ==== round 7: whole ideas that no entry had yet, and texts for cells that students make themselves. They come before all other entries.
// lits: the same entry with typed numbers in the place of cells. sets: [{ cell: number }, ...]
const lits = (rows, sets) => [...rows, ...rows.flatMap((e) => sets.flatMap((m, i) => { const put = (x) => x.replace(/[A-Z]\d+/g, (c) => (m[c] === undefined ? c : `(${m[c]})`)), w = put(e.wrong); return w === e.wrong ? [] : [{ ...e, id: `${e.id}-lit${i}`, wrong: w }]; }))];
const numOf = (d, c) => { const r = String(d.raw[c]).replace(/[,\s]/g, ''), v = parseFloat(r); return /%$/.test(r) ? +(v / 100).toPrecision(12) : v; };
const seven = {
  'bond-price': (ex, d, ref) => {
    const F = d.at(/^Face value/), cr = d.at(/Coupon rate/), [, y1, T] = /PV\(([A-Z]\d+),([A-Z]\d+)/.exec(ref.cells.D2) || [], [, y2] = /PV\(([A-Z]\d+),/.exec(ref.cells.D3) || []; if (!T || !y2) return [];
    const plain = 'You added the face value at its full amount. It is paid back only at maturity, many years from now, so today it is worth less. It must be discounted, just like the coupons.', fp = 'Put the face value inside PV as the last amount: -PV(yield, years, coupon, face value).';
    const guess = 'You guessed the new price from the change in the yield: one percent more yield, one percent less price. A price does not move like that. Every payment is discounted over its own years, so a bond with many years left moves much more.', fg = 'Work out the price again: -PV(new yield, years, coupon, face value).';
    const N = (c) => numOf(d, c), c$ = +(N(cr) * N(F)).toPrecision(10), g$ = +(N(y2) - N(y1)).toPrecision(8), S = [{ D1: c$ }, { D1: c$, [F]: N(F) }, { D1: c$, [y1]: N(y1), [y2]: N(y2), [T]: N(T) }, { D1: c$, [y1]: N(y1), [y2]: N(y2), [T]: N(T), [F]: N(F) }];
    return [...lits(at('D2', [['face-plain-d2', `-PV(${y1},${T},D1)+${F}`, plain, fp]]), S), ...lits(at('D3', [['face-plain-d3', `-PV(${y2},${T},D1)+${F}`, plain, fp]]), S), ...at('D3', [
      ['new-by-typed-change', `D2*(1-(${g$}))`, guess, fg], ['new-plus-typed-change', `D2*(1+(${g$}))`, 'You let the price move in the SAME direction as the yield, by the same percent. It is the other way round: when investors want a higher yield, they pay less for the same coupons. And the size must be worked out with PV.', fg],
      ['new-by-yield-change', `D2*(1-(${y2}-${y1}))`, guess, fg], ['new-by-yield-share', `D2*${y1}/${y2}`, 'You changed the price in the same proportion as the yield. A price does not move like that. Every payment is discounted over its own years, so the price must be worked out again.', fg],
      ['new-plus-yield-change', `D2*(1+(${y2}-${y1}))`, 'You let the price move in the SAME direction as the yield, by the same percent. It is the other way round: when investors want a higher yield, they pay less for the same coupons. And the size must be worked out with PV.', fg],
    ])];
  },
  'bond-semi': (ex, d) => {
    const F = d.at(/^Face value/), cr = d.at(/Coupon rate/), T = d.at(/Years/), y = d.at(/YTM|[Yy]ield/), m = d.at(/Coupons per year/), fc = 'Value of the coupons = PV(half-year yield, number of half-years, −half-year coupon).', ff = 'Value of the face value = face value / (1 + half-year yield)^(number of half-years).';
    const N = (c) => numOf(d, c), n1 = +(N(cr) * N(F) / N(m)).toPrecision(10), n2 = +(N(y) / N(m)).toPrecision(10), n3 = N(T) * N(m), sets = [{ D3: n3 }, { D1: n1 }, { D1: n1, D3: n3, [T]: N(T) }, { D2: n2, D3: n3, [T]: N(T) }, { D1: n1, D2: n2, D3: n3, [T]: N(T), [y]: N(y) }, { D1: n1, D2: n2, D3: n3, [T]: N(T), [y]: N(y), [F]: N(F) }];
    const swap = 'You swapped the coupon rate and the yield. The coupon rate says how much the bond PAYS. The yield is what investors want to earn, so it belongs in the discounting.', half = 'You cut the face value in half. Only the yearly coupon is split into two payments. The face value is paid back once, in full, at the end.';
    return [...at('D4', [
      ['rates-swapped', `-PV(${cr}/${m},D3,${y}*${F}/${m},${F})`, swap, 'Use PV(half-year yield, half-years, half-year coupon, face value) with a minus in front.'],
      ['face-halved', `-PV(D2,D3,D1,${F}/${m})`, half, 'Use the whole face value as the last amount in PV.'],
    ]), { alt: { L5: '=PV(D2,D3,-D1)', M5: `=${F}/(1+D2)^D3`, D4: '=L5+M5' }, names: { L5: 'Value today of all the coupons', M5: 'Value today of the face value' }, lib: lits([...at('L5', [
      ['own-cpn-years', `PV(D2,${T},-D1)`, 'You counted the coupons with the number of YEARS. A coupon comes every half-year, so there are twice as many coupons as years.', fc],
      ['own-cpn-year-rate', `PV(${y},D3,-D1)`, 'You discounted the coupons with the yield of a whole YEAR, but one period is only a half-year. So every coupon got far too small.', fc],
      ['own-cpn-year-both', `PV(${y},${T},-D1)`, 'You valued one half-year coupon in every YEAR, with the yearly yield. The bond pays this coupon twice a year, so half of the coupons are missing.', fc],
      ['own-cpn-full', `PV(D2,D3,-D1*${m})`, 'You used the whole yearly coupon for every half-year. Then the bond pays twice as much as it really does.', fc],
      ['own-cpn-year-all', `PV(${y},${T},-D1*${m})`, 'You valued the coupons as if they came once a year. They come every half-year, so the periods, the yield and the coupon must all be for a half-year.', fc],
      ['own-cpn-sum', 'D1*D3', 'You added up the coupons without discounting. A coupon that comes later is worth less today.', fc],
    ]), ...at('M5', [
      ['own-face-year-rate', `${F}/(1+${y})^D3`, 'You discounted the face value with the yield of a whole YEAR, but you count half-years. So the face value got far too small. Rate and count must belong to the same period.', ff],
      ['own-face-years', `${F}/(1+D2)^${T}`, 'You discounted the face value with the half-year yield, but only over the number of YEARS. There are twice as many half-years.', ff],
      ['own-face-year-both', `${F}/(1+${y})^${T}`, 'You discounted the face value once a year with the yearly yield. The yield of this bond is counted per half-year, so use the half-year yield and the number of half-years, just like for the coupons.', ff],
      ['own-face-full', `${F}`, 'You counted the face value at its full amount. It is paid back only at maturity, so today it is worth less.', ff],
      ['own-face-one', `${F}/(1+D2)`, 'You moved the face value back only one half-year. It is paid together with the LAST coupon.', ff],
    ])], sets) }];
  },
  'rate-risk': (ex, d, ref) => {
    const cr = d.at(/Coupon rate/), F = d.at(/Face value/), y = (/=([A-Z]\d+)\/2/.exec(ref.cells.D1) || [])[1], n = { D6: (/=([A-Z]\d+)\*2/.exec(ref.cells.D3) || [])[1], D8: (/=([A-Z]\d+)\*2/.exec(ref.cells.D4) || [])[1] }; if (!cr || !F || !y || !n.D6 || !n.D8) return []; const y0 = d.at(/[Oo]ld yield|[Yy]ield (today|now)/);
    return [['s', 'S', 'D6', 'D3'], ['l', 'L', 'D8', 'D4']].flatMap(([k, S, A, N]) => at(A, [
      [`whole-years-${k}`, `-PV(${y},${n[A]},${cr}*${F},${F})/${F}-1`, `You priced bond ${S} as if it paid one coupon a year. It pays every half-year. Then the yield, the number of periods and the coupon must all be for a half-year.`, 'New price = -PV(new yield / 2, years × 2, yearly coupon / 2, face value). Then divide by the face value and subtract 1.'],
      ...(y0 ? [[`whole-years-both-${k}`, `-PV(${y},${n[A]},${cr}*${F},${F})/-PV(${y0},${n[A]},${cr}*${F},${F})-1`, `You priced bond ${S} as if it paid one coupon a year. It pays every half-year. Then the yield, the number of periods and the coupon must all be for a half-year.`, 'New price = -PV(new yield / 2, years × 2, yearly coupon / 2, face value). Then divide by the face value and subtract 1.']] : []),
      [`rates-swapped-${k}`, `-PV(${cr}/2,${N},${y}*${F}/2,${F})/${F}-1`, 'You swapped the coupon rate and the new yield. The coupon is fixed: it comes from the coupon rate, also after the yield has changed. The NEW yield belongs in the discounting.', 'New price = -PV(new yield / 2, half-years, coupon rate × face value / 2, face value). Then divide by the face value and subtract 1.'],
    ]));
  },
  'pull-to-par': (ex, d, ref) => {
    const F = d.at(/Face value/), y = d.at(/YTM|[Yy]ield/), n = d.at(/from now/), fl = 'Price one year before maturity = (coupon + face value) / (1 + yield).', L = [
      ['last-as-later', 'D4', 'This is the price at the other later date. One year before maturity only ONE year is left, so only the last coupon and the face value are still to come.'],
      ['last-is-face', `${F}`, 'You gave the face value. The bond is worth exactly that at the end, after the last coupon is paid. One year before, the last coupon is still to come, and both amounts must be discounted for one year.'],
      ['last-not-discounted', `D1+${F}`, 'You added the last coupon and the face value, but they are paid only after one more year. So they must be discounted for one year.'],
      ['last-no-coupon', `${F}/(1+${y})`, 'You forgot the last coupon. It is paid at maturity, together with the face value.'],
      ['last-from-today', `D2/(1+${y})`, 'You divided the price of today. The price of today holds all the coupons, and most of them are already paid one year before maturity.'],
    ];
    return ref.cells.D5 && /\(D1\+/.test(ref.cells.D5) && n ? at('D5', L.map(([id, w, why]) => [id, w, why, fl])) : [];
  },
  'gordon-solve': (ex, d, ref) => {
    const P = (/D1\/([A-Z]\d+)/.exec(ref.cells.D2) || [])[1], [, D0, g] = /=([A-Z]\d+)\*\(1\+([A-Z]\d+)\)/.exec(ref.cells.D1 || '') || []; if (!P || !D0) return [];
    const f = 'Required return = dividend just paid × (1 + growth) / share price + growth.', grew = 'You let the share PRICE grow by one year. You buy the share today, so the price stays as it is. The DIVIDEND must grow, because the first dividend that you get comes in one year.', gv = parseFloat(String(d.raw[g])) / 100, y = 'Dividend yield = next dividend / share price of today.';
    const ten = 'You typed the growth ten times too big. A percent has two decimals: 4% is 0.04, not 0.4. Click the cell with the growth instead of typing it.';
    return [...(gv > 0 ? at('D2', [['growth-typed-ten', `D1/${P}+${+(gv * 10).toPrecision(8)}`, ten, 'Required return = dividend yield + dividend growth.']]) : []),
      { alt: { E31: `=${P}`, E32: `=${D0}*(1+${g})/E31`, D2: `=E32+${g}` }, names: { E31: 'Share price today', E32: 'Dividend yield: the next dividend divided by the share price' }, lib: [
        { id: 'grew-price-turned', step: 'E32', over: { E31: `=${P}*(1+${g})`, E32: `=E31/${D0}` }, why: `There are two mistakes. ${grew} And you divided the price by the dividend. The dividend yield is the dividend divided by the price.`, fix: y },
        { id: 'grew-price-back', step: 'E32', over: { E31: `=${P}/(1+${g})`, E32: `=${D0}/E31*(1+${g})` }, why: 'You made the price smaller. You buy the share at the price of today, so use it as it is.', fix: y },
        ...at('E31', [['less-next-dividend', `${P}-${D0}*(1+${g})`, 'You took the dividend off the price. The buyer pays the whole price today and gets the dividend later. So the dividend is compared with the whole price.', 'Use the share price as it is.']]),
      ] }];
  },
  'gordon': (ex, d, ref) => {
    const n = (/\^([A-Z]\d+)/.exec(ref.cells.D5 || '') || [])[1]; if (!n) return [];
    return at('D5', [['price-plus-dividends', `D2+D1*${n}`, 'You added dividends to the price of today. Dividends are paid out to the owner, so they do not make the share price bigger. The price itself grows, at the same rate as the dividend.', 'Price in later years = price today × (1 + growth)^years.']]);
  },
  'zeros': (ex, d) => {
    const A = d.at(/Amount/), T = d.at(/^Years/), R = d.at(/Required return/), t = d.at(/Tax/), F = d.at(/Face value/);
    return [{ alt: { E31: `=${A}*((1+${R}/2)^2-1)`, D8: `=E31*${t}` }, names: { E31: 'Interest of year 1 on the whole amount' }, lib: at('D8', [0, 1, 2].map((k) => [`even-interest-round-${k}`, `(${A}/${+(numOf(d, F) / (1 + numOf(d, R) / 2) ** (2 * numOf(d, T))).toFixed(k)}*${F}-${A})/${T}*${t}`, 'You spread all the interest evenly over the years. But the interest of a zero grows: it is earned on the debt, and the debt is smallest in the first year. So the interest of year 1 is smaller than the average. Your price of one zero is also typed as a rounded number.', 'Interest of year 1 = amount raised × ((1 + half-year rate)^2 − 1). Multiply it by the tax rate. Use the price of one zero with all its decimals.'])) }];
  },
  'changing-r': (ex, d) => {
    const g = d.at(/[Gg]rowth/), D0 = d.at(/[Dd]ividend just/), R1 = d.at(/R years 1/), R2 = d.at(/R years 4/), R3 = d.at(/R after/), v = D0 && numOf(d, D0), two = (r, x) => ({ ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((k) => [`D${k}`, k === 1 ? `=${x}` : `=D${k - 1}`])), D8: `=D7/(${r}-${g})` });
    const both = [[R2, 'years 4 to 6'], [R1, 'years 1 to 3']].filter(([r]) => r && v > 0).flatMap(([r, t]) => [v, D0].map((x, i) => ({ id: `flat-and-rate-${r}-${i}`, step: 'D8', over: two(r, x), why: `Your dividends stay the same in every year, but they grow each year, also in the first one. On top of that, you used the rate for ${t}. The price at year 6 is the value of the dividends AFTER year 6, so it needs the rate after year 6.`, fix: 'Let the dividend grow in EVERY cell of your row: the dividend of the year before × (1 + growth). Then price at year 6 = dividend of year 7 / (rate after year 6 − growth).' })));
    return [...at('D10', [['later-price-forgotten', 'NPV(' + d.at(/R years 1/) + ',D1,D2,D3)', 'You counted only the dividends of the first three years. The owner still has the share after year 3, and it is worth the price at year 3. That amount must also be moved back to today.', 'Put the price at year 3 together with the dividend of year 3 inside NPV.']])];
  },
};
const drop7 = new Set(['price-inverted+discounted-d0-d1']), clean7 = (l) => l.filter((e) => !drop7.has(e.id)).map((e) => (e.alt ? { ...e, lib: clean7(e.lib) } : e));
// ---- end of round 7 ----
// ==== round 8: sheets with some numbers typed and some cells clicked, and two slips in one sheet
// Half-typed sheets: the model once more, with typed numbers in some steps only.
// o.sets: [{ step: true, or the list of cells typed there }]. o.vals: [[steps whose own result is typed]].
// o.few: without the first ones. o.full: [the cells that are typed everywhere, or 'pct' (all percents), or 'all']: then the mistakes of lib are kept with typed numbers too
const semi8 = (ref, d, o8 = {}, lib = []) => {
  const keys = Object.keys(ref.cells), isNo = (c) => /^\s*-?[\d.]+\s*%?\s*$/.test(String(d.raw[c] ?? '')), M = new SheetModel({ ...d.raw, ...ref.cells }), val = (c) => { try { return M.value(c); } catch (_) { return NaN; } };
  const put = (f, on) => String(f).replace(/([A-Z]\d+)(:[A-Z]\d+)?(?![\d(])/g, (x, a, b) => (b || ref.cells[a] !== undefined || !isNo(a) || (on !== true && !on.includes(a)) ? x : `(${String(d.raw[a]).trim()})`)), help = keys.filter((c) => !ref.answers.includes(c)), end = keys.indexOf(ref.answers[0]);
  const made = [...(o8.few ? [] : [
    Object.fromEntries(help.map((c) => { const v = val(c); return typeof v === 'number' && isFinite(v) && +v.toPrecision(4) === v ? [c, `=(${+v.toPrecision(4)})`] : [c, ref.cells[c]]; })), // helper numbers worked out in the head (55 for the coupon)
    Object.fromEntries(help.map((c) => [c, put(ref.cells[c], true)])), // helper steps typed, the answers with cells
    ...(ref.answers.length > 1 ? [Object.fromEntries(keys.slice(0, end + 1).map((c) => [c, put(ref.cells[c], true)]))] : []), // typed up to the first answer
    ]),
    ...(o8.sets || []).map((s) => Object.fromEntries(Object.entries(s).map(([c, on]) => [c, put(ref.cells[c], on)]))),
    ...(o8.vals || []).map((l) => Object.fromEntries(l.map((c) => [c, `=(${+val(c).toPrecision(12)})`]))),
  ], seen = new Set([JSON.stringify(ref.cells)]), of = (o, on) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, put(f, on)])), own = ref.cells;
  const full = (o8.full || []).map((f) => { const on = f === 'all' ? true : f === 'pct' ? Object.keys(d.raw).filter((c) => isNo(c) && /%/.test(d.raw[c])) : f; return { alt: of(own, on), names: {}, lib: lib.filter((e) => e && !e.alt && !e.two && !e.up && own[e.step] !== undefined && !/[+~]/.test(String(e.id))).map((e) => { const a = e.over || { [e.step]: e.wrong }, b = of(a, on); return JSON.stringify(a) === JSON.stringify(b) ? null : { id: `${e.id}-half`, step: e.step, ...(e.over ? { over: b } : { wrong: b[e.step] }), why: e.why, fix: e.fix, own: 1 }; }).filter(Boolean) }; });
  return [...full, ...made.map((o) => ({ alt: { ...ref.cells, ...o }, names: {}, lib: [] })).filter((a) => keys.some((c) => a.alt[c] !== own[c] && (String(own[c]).match(/[A-Z]\d+/g) || []).some((x) => { const v = isNo(x) ? parseFloat(d.raw[x]) : NaN; return !isNo(x) || /%/.test(d.raw[x]) || !Number.isInteger(v) || Math.abs(v) >= 100; })))].filter((a) => { const k = JSON.stringify(a.alt); if (seen.has(k)) return false; seen.add(k); return true; });
};
const eight = {
  'bond-semi': (ex, d, ref) => {
    const F = d.at(/Face value/), c = d.at(/Coupon rate/), n = d.at(/^Years/), y = d.at(/YTM/), m = d.at(/Coupons per year/), M = numOf(d, m), P = numOf(d, y) * 100 / M, C = +(numOf(d, c) * numOf(d, F) / M).toPrecision(12), N = numOf(d, n) * M, FV = numOf(d, F);
    const f = 'Price = −PV(yearly yield / 2, years × 2, coupon per half-year, face value). Click the cells instead of typing rounded numbers.', rnd = (x) => `Your yield per half-year is a rounded number (${x}%). Half of the yearly yield has more decimals, and over many half-years a small change moves the price a lot.`, face = 'the face value is missing in PV. The bond pays the face value back at the end, and that is the biggest payment of all.';
    const rates = [...new Set([Math.floor(P), Math.ceil(P)])].filter((x) => x > 0 && Math.abs(x - P) > 1e-9), modes = [['D3', 'D1', F], [N, C, FV], ['D3', C, FV], ['D3', C, F], [N, 'D1', F]];
    const typed = [['=B', '=B'], [`=(${C})`, null]].map(([c1, n1], i) => ({ D1: i ? c1 : ref.cells.D1, D3: i === 2 ? n1 : ref.cells.D3, n: i === 2 ? `${numOf(d, n)}` : n }));
    return [...rates.flatMap((x) => modes.flatMap(([nn, cc, ff], i) => at('D4', [[`round-no-face-${x}-${i}`, `-PV(${x}%,${nn},${cc})`, `There are two mistakes. ${rnd(x)} And ${face}`, f], [`round-typed-${x}-${i}`, `-PV(${x}%,${nn},${cc},${ff})`, rnd(x), f]]))),
      ...typed.map((t) => ({ alt: { D1: t.D1, D2: ref.cells.D2, D3: t.D3, E41: '=-PV(D2,D3,D1)', E42: `=${F}/(1+D2)^D3`, D4: '=E41+E42' }, names: { E41: 'Value today of all the coupons', E42: 'Value today of the face value: the face value divided by (1 + half-year yield) to the power of the number of half-years' }, lib: at('E42', [
        ['own-face-year-rate', `${F}/(1+${y})^D3`, 'You discounted the face value with the yield of a whole YEAR, but you count in half-years. The rate and the number of periods must belong together.', 'Use the yield per half-year: yearly yield / 2.'],
        ['own-face-years', `${F}/(1+D2)^${t.n}`, 'You discounted the face value with the half-year yield, but only as many times as there are YEARS. The face value comes after all the half-years.', 'Use the number of half-years in the power: years × 2.'],
        ['own-face-yearly', `${F}/(1+${y})^${t.n}`, 'You discounted the face value in whole years. The yield is quoted with half-year steps, so the face value must be discounted per half-year, like the coupons.', 'Use half of the yearly yield and twice the years.'],
        ['own-face-one', `${F}/(1+D2)`, 'You moved the face value back for one half-year only. It is paid at the very end, so it must be moved back over all the half-years.', 'Put the number of half-years in the power.'],
        ['own-face-simple', `${F}/(1+D2*D3)`, 'You used simple interest (rate × periods) for the face value. Interest also earns interest, so the number of half-years must be a power.', 'Face value / (1 + half-year yield)^(number of half-years).'],
        ['own-face-plain', `${F}`, 'You added the face value as it is. It is paid only at the end, so it is worth less today.', 'Divide the face value by (1 + half-year yield)^(number of half-years).'],
      ]) }))];
  },
  'rate-risk': (ex, d, ref) => {
    const F = d.at(/Face value/), yS = d.at(/bond S/), fx = 'Use the number of half-years of bond L: its own years × 2.';
    return [ref.cells.D2, `=(${+(numOf(d, d.at(/Coupon rate/)) * numOf(d, F) / 2).toPrecision(12)})`].map((c2) => ({ alt: { D1: ref.cells.D1, D2: c2, D3: ref.cells.D3, D4: ref.cells.D4, D5: '=1.7390851332', D6: `=-PV(D1,D3,D2,${F})/${F}-1` }, names: {}, lib: at('D7', [
      ['price-l-years-s', `-PV(D1,D3,D2,${F})`, 'This is the price of bond S again: the years of bond S are used for bond L too. Bond L has many more payments left, so its price moves much more. This often happens when a formula is copied and the cell of the years is not changed.', fx],
      ['price-l-years-s-plain', `-PV(D1,${yS},D2,${F})`, 'There are two mistakes. You used the years of bond S for bond L. And you did not turn the years into half-years, while the yield and the coupon are per half-year.', fx],
    ]) }));
  },
  'ytm': (ex, d) => {
    const P = d.at(/^Price/), F = d.at(/Face value/), T = d.at(/^Years/), f = 'RATE(number of payments, coupon, −price, face value) gives the exact yield. For the short cut: coupon + (face value − price) / years.';
    const why = 'There are two mistakes. You used a short cut: the coupon plus the yearly change of the price. But you took price − face value, and that is the wrong way round. At the end you GET the face value for the price that you paid. So a bond that costs more than its face value loses a little every year, and that must be taken OFF the coupon. And the short cut only comes close. RATE finds the exact yield.';
    return at('D4', [['short-cut-sign-price', `(D5+(${P}-${F})/${T})/${P}`, why, f], ['short-cut-sign-face', `(D5+(${P}-${F})/${T})/${F}`, why, f]]);
  },
  'changing-r': (ex, d, ref) => {
    const g = d.at(/[Gg]rowth/), D0 = d.at(/[Dd]ividend just/), R1 = d.at(/R years 1/), R2 = d.at(/R years 4/), R3 = d.at(/R after/), v = numOf(d, D0);
    const alt = {}; Object.keys(ref.cells).forEach((c) => { alt[c] = ref.cells[c]; }); alt.D8 = `=${D0}*(1+${g})^7/(${R3}-${g})`;
    const flat = 'Your dividends stay the same in every year, but they grow each year, also in the first one. So the dividend of year 7 has grown 7 times.', f = 'Price at year 6 = dividend just paid × (1 + growth)^7 / (rate after year 6 − growth). In your row of dividends every cell must be the dividend of the year before × (1 + growth).';
    const rates = [[R2, 'the rate for years 4 to 6'], [R1, 'the rate for years 1 to 3']].map(([r, t]) => [r, `${flat} On top of that, you used ${t}. The price at year 6 is the value of the dividends AFTER year 6, so it needs the rate after year 6.`]);
    return [{ alt, names: { D8: 'Price at year 6: the dividend of year 7 divided by (rate after year 6 minus growth)' }, lib: at('D8', [v, D0].flatMap((x, i) => [
      ...rates.map(([r, why]) => [`flat-late-rate-${r}-${i}`, `${x}/(${r}-${g})`, why, f]),
      [`flat-late-no-g-${i}`, `${x}/${R3}`, `${flat} On top of that, you did not take the growth off the rate. With growing dividends the price is dividend / (rate − growth).`, f],
    ])) }];
  },
  'fisher': (ex, d) => {
    const T = d.at(/Target/), N = d.at(/^Years$/), R = d.at(/Return on investments/), i = d.at(/Inflation/), f = 'Yearly saving = PMT(real rate, years, 0, −target), with the target as it is given.';
    const inf = 'You let the target grow with inflation. The target is already in the money of today, and the real rate already takes care of inflation.', loan = 'you put the target in the third place of PMT. That is the place for money you have TODAY, like a loan. The target is money you want at the END, so it belongs in the fourth place, after a 0.';
    return at('D2', [
      ['inflated-as-loan', `PMT(D1,${N},-${T}*(1+${i})^${N})`, `There are two mistakes. ${inf} And ${loan}`, f],
      ['deflated-as-loan', `PMT(D1,${N},-${T}/(1+${i})^${N})`, `There are two mistakes. You took inflation out of the target. The target is already in the money of today, so it stays as it is. And ${loan}`, f],
      ['inflated-as-loan-nominal', `PMT(${R},${N},-${T}*(1+${i})^${N})`, `There are three mistakes. ${inf} You used the return with inflation still in it, not the real rate. And ${loan}`, f],
    ]);
  },
  'gordon': (ex, d) => {
    const g = d.at(/Dividend growth/), k = d.at(/Years ahead/);
    return at('D4', [['cg-simple-total', `${g}*${k}`, 'Your number is the growth added up over ALL the years (growth × years). The capital-gains yield is the rise of the price in ONE year. And over more years the price does not rise in a straight line: it grows on top of the earlier growth, so a later price is price today × (1 + growth)^years.', 'The price rises at the same rate as the dividend. So the capital-gains yield is the growth rate, and that is also required return − dividend yield.']]);
  },
  'gordon-solve': (ex, d, ref) => {
    const P = (/D1\/([A-Z]\d+)/.exec(ref.cells.D2) || [])[1], [, D0, g] = /=([A-Z]\d+)\*\(1\+([A-Z]\d+)\)/.exec(ref.cells.D1 || '') || []; if (!P || !D0) return [];
    const G = numOf(d, g), G10 = +(G * 10).toPrecision(8), f = 'Required return = dividend just paid × (1 + growth) / share price + growth.', up = 'You divided the price by the dividend. That says how many years of dividend the share costs. The dividend yield is the other way round: dividend / share price.', hun = 'Dividing by 100 does not turn it into a percent yield.', ten = `The growth is typed ten times too big: ${+(G * 100).toPrecision(8)}% is ${G}, not ${G10}.`, sum = 'you added the dividend to the price below the line. The dividend yield is measured against the share price alone.', old = 'You also used the dividend just paid. The buyer gets the NEXT dividend, and that one has grown by one year.';
    return at('D2', [
      ['turned-hundred', `${P}/D1/100+${g}`, `${up} ${hun}`, f], ['turned-hundred-paid', `${P}/${D0}/100+${g}`, `There are two mistakes. ${up} ${hun} ${old}`, f], ['turned-hundred-alone', `${P}/D1/100`, `There are two mistakes. ${up} ${hun} And the growth is missing: the owner gets the dividend yield PLUS the growth.`, f],
      ['paid-over-sum', `${D0}/(${P}+${D0})+${g}`, `There are two mistakes. One: ${sum} Two: ${old[0].toLowerCase()}${old.slice(1)}`, f], ['next-over-sum', `D1/(${P}+D1)+${g}`, sum[0].toUpperCase() + sum.slice(1), f],
      ...(G > 0 ? [['paid-over-sum-ten', `${D0}/(${P}+${D0})+${G10}`, `There are three mistakes. ${ten} Then ${sum} ${old}`, f], ['next-over-sum-ten', `D1/(${P}+D1)+${G10}`, `There are two mistakes. ${ten} And ${sum}`, f], ['paid-ten', `${D0}/${P}+${G10}`, `There are two mistakes. ${ten} ${old}`, f], ['minus-ten', `D1/${P}-${G10}`, `There are two mistakes. ${ten} And the growth must be added, not taken off.`, f]] : []),
    ]);
  },
};
// the new text of an entry, also for its copies in other layouts, in later cells and with typed numbers
const text8 = (N8, l) => { const T = new Map(N8.filter((e) => !e.alt).map((e) => [e.id, e])); return l.map((e) => { if (e.alt) return N8.includes(e) ? e : { ...e, lib: text8(N8, e.lib || []) }; const t = T.get(String(e.id).replace(/(?:-typed\d+|-half|~[A-Z]+\d+)+$/, '')); return t && t !== e ? { ...e, why: t.why, fix: t.fix } : e; }); };
const half8 = {
  'pull-to-par': (d) => ({ sets: [{ D1: true, D2: [d.at(/Face value/)] }, { D1: true, D2: [d.at(/Face value/)], D4: [d.at(/Face value/)] }], vals: [['D1'], ['D1', 'D3']], full: ['all'] }),
  'bond-semi': () => ({ vals: [['D1']], full: ['all'] }),
  'bond-price': () => ({ vals: [['D1']] }),
  'rate-risk': (d) => ({ vals: [['D2'], ['D2', 'D3', 'D4']], full: [[d.at(/Coupon rate/), d.at(/bond S/), d.at(/bond L/), d.at(/Face value/)]] }),
  'ytm': () => ({ vals: [['D2', 'D5'], ['D1', 'D2', 'D5']] }),
  'fisher': () => ({ full: ['pct'] }),
  'gordon': () => ({ full: ['pct', 'all'] }),
  'gordon-solve': () => ({ full: ['pct'] }),
  'two-stage': () => ({ few: true }),
  'changing-r': (d) => ({ few: true, full: [[d.at(/[Gg]rowth/)], [d.at(/[Gg]rowth/), d.at(/R after/)], 'pct'] }),
};
// ---- end of round 8 ----
// ==== round 10: two percents of the question are the same number (coupon 3.5% and new yield 3.5%). A typed 3.5% then belongs to no
// certain cell, so the app leaves the whole formula as typed. The model once more, with exactly these formulas typed.
const twin10 = (ref, d, list) => {
  const nos = Object.keys(d.raw).filter((c) => /^\s*-?[\d.]+\s*%?\s*$/.test(String(d.raw[c]))), v = (c) => String(d.raw[c]).replace(/\s/g, ''), tw = nos.filter((c) => /%$/.test(v(c)) && nos.some((x) => x !== c && v(x) === v(c))); if (!tw.length) return [];
  const has = (f) => (String(f).match(/[A-Z]\d+/g) || []).some((x) => tw.includes(x)), put = (f, on) => String(f).replace(/([A-Z]\d+)(:[A-Z]\d+)?(?![\d(])/g, (x, a, b) => (b || ref.cells[a] !== undefined || !on.includes(a) ? x : `(${v(a)})`));
  const main = list.filter((e) => e && !e.alt && !e.two && !e.typo && !e.up && ref.cells[e.step] !== undefined && !/[+~]|-typed|-half$/.test(String(e.id))).slice(0, 260);
  const val = (o, c) => { try { return new SheetModel({ ...d.raw, ...ref.cells, ...o }).value(c); } catch (_) { return NaN; } };
  // with two equal numbers some mistakes change nothing (the coupon from the new yield, when both are the same)
  const live = (e) => { const w = val(e.over || { [e.step]: e.wrong }, e.step), v = val({}, e.step); return typeof w !== 'number' || !isFinite(w) || Math.abs(w - v) > 1e-7 * Math.max(1e-6, Math.abs(v)); };
  return [nos, tw].map((on) => { const one = (o) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, has(f) ? put(f, on) : f])); return { alt: one(ref.cells), names: {}, lib: main.filter(live).map((e) => { const o = one(e.over || { [e.step]: e.wrong }); return { ...e, own: 1, ...(e.over ? { over: o } : { wrong: o[e.step] }) }; }) }; }).filter((a, i, l) => !i || JSON.stringify(a.alt) !== JSON.stringify(l[0].alt));
};
// two equal numbers in the question: an entry that then gives the right number is no mistake in this version
const twinLive = (ref, d, list) => {
  const v = Object.values(d.raw).map((x) => String(x).replace(/\s/g, '')).filter((x) => /^-?[\d.]+%$/.test(x)); if (new Set(v).size === v.length) return list;
  const val = (o, c) => { try { return new SheetModel({ ...d.raw, ...ref.cells, ...o }).value(c); } catch (_) { return NaN; } };
  return list.filter((e) => { if (!e || e.alt || !(e.wrong || e.over)) return true; const w = val(e.over || { [e.step]: e.wrong }, e.step), u = val({}, e.step); return typeof w !== 'number' || !isFinite(w) || Math.abs(w - u) > 1e-7 * Math.max(1e-6, Math.abs(u)); });
};
// A mistake in a late step, written with the earlier steps (D1) where it holds one of them word for word. The number is the
// same, and now it is also found on top of another mistake in that earlier step.
const stack10 = (ref, d, list) => {
  const C = ref.cells, w2 = Object.fromEntries(Object.entries(d.raw).map(([c, t], i) => { const m = /^\s*(-?[\d.]+)\s*(%?)\s*$/.exec(t); return [c, m ? `${+(m[1] * (1 + 0.0137 * (i + 1))).toPrecision(12)}${m[2]}` : t]; })), at = (raw, f, c) => { try { return new SheetModel({ ...raw, ...C, [c]: f }).value(c); } catch (_) { return NaN; } };
  const body = Object.fromEntries(Object.keys(C).map((c) => [c, String(C[c]).slice(1)]).filter(([, b]) => /[-+*/^(]/.test(b) && b.length > 4)), below = (c, x, k = 0) => k < 9 && (String(C[c]).match(/[A-Z]\d+/g) || []).some((y) => y === x || (C[y] !== undefined && y !== c && below(y, x, k + 1)));
  return list.map((e) => {
    if (!e || e.alt || typeof e.wrong !== 'string' || C[e.step] === undefined) return e; let f = e.wrong;
    for (const s of Object.keys(body)) { if (s === e.step || !f.includes(body[s]) || !below(e.step, s)) continue; const g = f.split(`(${body[s]})`).join(s).split(body[s]).join(s); if (g !== f && [d.raw, w2].every((r) => { const u = at(r, f, e.step), v = at(r, g, e.step); return typeof u === 'number' && Math.abs(u - v) <= 1e-9 * Math.max(1e-9, Math.abs(u)); })) f = g; }
    return f === e.wrong ? e : { ...e, wrong: f };
  });
};
// ==== round 9: a percent typed wrong by hand (rounded, without the % sign, the decimal point in another place), alone and
// together with one of the known mistakes. The list stands in a copy of the model of its own.
const slip9 = (ref, d, list, max = 350) => {
  const pct = Object.keys(d.raw).filter((c) => /^\s*-?\d+(\.\d+)?\s*%\s*$/.test(String(d.raw[c])) && parseFloat(d.raw[c]) > 0), cells = ref.cells, out = [], pairs = []; if (!pct.length) return [];
  const rx = (c) => new RegExp(`(^|[^A-Z$\\d])${c}(?![\\d(])`, 'g'), has = (f, c) => rx(c).test(f), low = (t) => (/^(You|The|This|There|In|It|A|An|Your|With|Without|After|That|Only) /.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
  const flat = (o, c, k = 0) => (k > 6 ? '' : String(o[c]).slice(1).replace(/[A-Z]+\d+/g, (x) => (o[x] !== undefined && x !== c ? `(${flat(o, x, k + 1)})` : x)));
  // every step written out: the same wrong percent then stands everywhere
  const deep = (f, k = 0) => (k > 8 || f.length > 400 ? '' : f.replace(/[A-Z]+\d+/g, (x) => (cells[x] !== undefined ? `(${deep(String(cells[x]).slice(1), k + 1)})` : x)));
  const all = list.filter((e) => e && !e.alt && !e.two && !e.typo && cells[e.step] !== undefined && (e.wrong || e.over) && !/^swapped-amounts$|^negative-sign$|[+]|100|hundred|whole-n|percent|thousand/.test(String(e.id)) && !/two mistakes|two things|three mistakes|two slips|by hand|percent sign/i.test(String(e.why))).map((e) => [e, flat(e.over || { [e.step]: e.wrong }, e.step)]);
  pct.forEach((c) => {
    const v = parseFloat(d.raw[c]), no = (x) => +x.toPrecision(10), says = `The question says ${v}%.`, fix = 'Click the cell with the percent instead of typing it.';
    const lits = [[`(${v})`, `Without the percent sign, Excel reads ${v} as ${no(v * 100)}%. ${says}`], [`(${no(v / 10)})`, `Excel reads the number ${no(v / 10)} as ${no(v * 10)}%. ${says}`], [`(${no(v / 10)}%)`, `Your percent is ten times too small: ${no(v / 10)}%. The decimal point is in the wrong place. ${says}`],
      ...[...new Set([Math.floor(v), Math.ceil(v)])].filter((x) => x > 0 && x !== v).map((x) => [`(${x}%)`, `You typed the rounded number ${x}% by hand. ${says} A small difference in a percent moves the result a lot.`])];
    // the words must fit what stands in the cell: 1.45 for 1.045, or a rate per month typed by hand
    const rates = [v * 100, v * 10, v / 10, ...lits.slice(3).map(([t]) => parseFloat(t.slice(1)))].map(no), per = new RegExp(`^=${c}/([A-Z]\\d+|\\d+)$`), one = new RegExp(`(^|[^\\d.])1\\+${c}(?![\\d/*])`);
    const word = (f, i, say) => {
      const x = rates[i], m = per.exec(f), far = i > 2 ? 'A small difference in a percent moves the result a lot.' : 'The decimal point is in the wrong place.';
      if (m) { const k = /^\d/.test(m[1]) ? +m[1] : parseFloat(d.raw[m[1]]); if (!(k > 1)) return say; const r4 = (y) => +(y / k).toPrecision(4); return `You typed the rate of one period by hand. Your ${r4(x)}% per period belongs to ${x}% per year. The question says ${v}% per year, and that is ${r4(v)}% per period. ${far}`; }
      if (one.test(f) && i !== 0) return `1 plus ${v}% is ${no(1 + v / 100)}. Your number ${no(1 + x / 100)} stands for 1 plus ${x}%, and that is another rate. ${far}`;
      return say;
    };
    lits.forEach(([t, say0], i) => {
      const put = (f) => f.replace(rx(c), (m, a) => a + t);
      Object.keys(cells).forEach((s) => { if (has(String(cells[s]), c)) out.push({ id: `slip-${c}-${i}`, step: s, wrong: put(String(cells[s])), own: 1, why: word(String(cells[s]), i, say0), fix }); });
      all.forEach(([e, f]) => { const say = word(String(cells[e.step]), i, say0); const g = /[A-Z]\d+:/.test(f) ? f : deep(f); [f, ...(g !== f && g.length < 300 && !g.includes('()') && has(g, c) ? [g] : [])].forEach((h, j) => { if (has(h, c)) pairs.push({ id: `${e.id}+slip-${c}-${i}${j ? 'a' : ''}`, step: e.step, wrong: '=' + put(h), own: 1, two: true, why: `There are two mistakes. One: ${low(e.why)} Two: ${low(say)}`, fix: `${e.fix || ''} ${fix}`.trim() }); }); });
    });
  });
  const M = new SheetModel({ ...d.raw, ...cells }), at = (m, c) => { try { return m.value(c); } catch (_) { return NaN; } }, live = (e) => { const w = at(new SheetModel({ ...d.raw, ...cells, [e.step]: e.wrong }), e.step), v = at(M, e.step); return typeof w === 'number' && isFinite(w) && Math.abs(w - v) > 1e-7 * Math.max(1e-6, Math.abs(v)); };
  // the same number twice: only the first text stays (the order of the list decides, as for a single mistake)
  const seen = new Set(all.map(([e, x]) => `${e.step}|${(+at(new SheetModel({ ...d.raw, ...cells, [e.step]: '=' + x }), e.step)).toPrecision(9)}`)), only = pairs.filter((e) => { const k = e.step + '|' + (+at(new SheetModel({ ...d.raw, ...cells, [e.step]: e.wrong }), e.step)).toPrecision(9); return seen.has(k) ? false : seen.add(k); });
  const thin = only.length <= max ? only : only.filter((_, i) => Math.floor((i * max) / only.length) !== Math.floor(((i - 1) * max) / only.length));
  return [{ alt: { ...cells }, names: {}, lib: [...out, ...thin].filter(live) }];
};
const nine = {
  'rate-risk': (ex, d, ref) => {
    const c = d.at(/Coupon rate/), y0 = d.at(/Old yield/), y = d.at(/New yield/), F = d.at(/Face value/), f = 'Per half-year: new yield / 2, years × 2 and half of the yearly coupon.';
    const why = 'You priced the bond as if it paid one coupon a year: the whole yearly yield, the number of years and the whole yearly coupon. But the coupon is paid every half-year, so all three must be per half-year.';
    return [
      ...at('D1', [['r-gap', `(${y}-${y0})/2`, 'You discounted with the CHANGE of the yield. The price needs the whole new yield.', 'Start from the whole new yield, not from its change.'], ['r-half-plus-point', `${y0}/2+(${y}-${y0})`, 'In your half-year rate the change of the yield counts double. The new yield has the change in it already, and it is a rate per year. So for a half-year only half of the change counts.', 'Take the new yearly yield as it is given and divide it by 2.']]),
      ...[['s', 'D5', 'D6', d.at(/bond S/)], ['l', 'D7', 'D8', d.at(/bond L/)]].flatMap(([k, p, a, T]) => [...[`${c}*${F}`, `(${+(numOf(d, c) * numOf(d, F)).toPrecision(12)})`].flatMap((q, i) => [...at(p, [[`yearly-all-${k}-${i}`, `-PV(${y},${T},${q},${F})`, why, f]]), ...at(a, [[`yearly-all-${k}-${i}-pct`, `-PV(${y},${T},${q},${F})/${F}-1`, why, f]])])]),
    ];
  },
  'zeros': (ex, d, ref) => {
    const F = d.at(/Face value/), t = d.at(/Tax rate/), why = 'You compared the price today with a price over two half-years MORE. After one year the bond has two half-years LESS to go, so its price is higher than today. The interest of year 1 is this rise.', f = 'Price after one year = face value / (1 + half-year rate)^(half-years − 2). Interest = this price − price today.';
    return [...at('D8', [['year-back', `D4*(D3-${F}/(1+D2)^(D1+2))*${t}`, why, f], ['year-back-neg', `D4*(${F}/(1+D2)^(D1+2)-D3)*${t}`, why, f]]), ...at('D7', [['year-back-one', `D3-${F}/(1+D2)^(D1+2)`, why, f]])];
  },
  'ytm': (ex, d, ref) => {
    if (numOf(d, d.at(/Coupons per year/)) !== 1) return [];
    const P = d.at(/^Price/), F = d.at(/Face value/), c = d.at(/Coupon rate/), T = d.at(/^Years/), why = 'You cut the coupon in two and counted half-years. This bond pays its coupon once a year, so RATE needs the number of years and the whole yearly coupon.', f = 'RATE(years, yearly coupon, −price, face value).';
    return [...at('D3', [['half-years-all', `RATE(${T}*2,${c}*${F}/2,-${P},${F})`, why, f]]), ...at('D4', [['half-years-all-twice', `RATE(${T}*2,${c}*${F}/2,-${P},${F})*2`, why, f]])];
  },
  'bond-semi': (ex, d, ref) => {
    const F = d.at(/Face value/), c = d.at(/Coupon rate/), n = d.at(/^Years/), y = d.at(/YTM/), m = d.at(/Coupons per year/), P = numOf(d, y) * 100 / numOf(d, m), C = +(numOf(d, c) * numOf(d, F) / numOf(d, m)).toPrecision(12), f = 'Price = −PV(yearly yield / 2, years × 2, coupon per half-year, face value).';
    const yrs = 'you used the number of YEARS in PV. The coupon and the yield are per half-year, so count half-years: years × 2.', plain = 'you added the face value as it is. It is paid only at the end, so it must be discounted too.';
    return at('D4', [
      ...[...new Set([Math.floor(P), Math.ceil(P)])].filter((x) => x > 0 && Math.abs(x - P) > 1e-9).flatMap((x) => [['D1', F], [C, F], [C, numOf(d, F)], [`${c}*${F}/2`, F]].map(([cc, ff], i) => [`round-years-${x}-${i}`, `-PV(${x}%,${n},${cc},${ff})`, `There are two mistakes. Your yield per half-year is a rounded number (${x}%). Half of the yearly yield is ${+P.toPrecision(8)}%. And ${yrs}`, f])),
      ['coupons-minus-face-plain', `PV(D2,D3,D1)+${F}`, `There are two mistakes. PV shows a minus, because the coupon stands in it as a plus, so your coupons are taken OFF. And ${plain}`, f],
      ['coupons-face-plain', `-PV(D2,D3,D1)+${F}`, plain[0].toUpperCase() + plain.slice(1), f],
    ]);
  },
  'pull-to-par': (ex, d, ref) => {
    const F = d.at(/Face value/), y = d.at(/YTM/), T = d.at(/Years to maturity/), k = d.at(/Years from now/), f = 'Years left = years to maturity − years from now.', end = 'One year before maturity only the last payment is left: (coupon + face value) / (1 + yield).';
    return [...at('D4', [['later-one-less', `-PV(${y},${T}-${k}-1,D1,${F})`, 'You counted one year too few. The bond still pays in every year after the date of the question, also in its last year.', f], ['later-one-more', `-PV(${y},${T}-${k}+1,D1,${F})`, 'You counted one year too many. The coupon of the date itself has just been paid.', f]]),
    ];
  },
  'fisher': (ex, d) => {
    const T = d.at(/Target/), N = d.at(/^Years$/), R = d.at(/Return on investments/), i = d.at(/Inflation/), f = 'Real rate = (1 + return) / (1 + inflation) − 1.', g = 'Yearly saving = PMT(real rate, years, 0, −target).', short = 'you counted one year too few. You save at the end of every year, also in the last one.', nom = 'You used the return with inflation still in it. The target is in the money of today, so PMT needs the real rate.';
    return [
      ...at('D1', [['gap-over-return', `(${R}-${i})/${R}`, 'You divided the difference of the two rates by the return. That shows which part of the return is left after inflation. It is not a rate for a year.', f], ['gap-over-inflation', `(${R}-${i})/${i}`, 'You worked with the two percents themselves. That shows how many times bigger the return is than inflation. The formula needs the growth of one year on both sides: 1 + return and 1 + inflation.', f]]),
      ...at('D2', [['nominal-one-less', `PMT(${R},${N}-1,0,-${T})`, `There are two mistakes. ${nom} And ${short}`, g], ['real-one-less', `PMT(D1,${N}-1,0,-${T})`, short[0].toUpperCase() + short.slice(1), g]]),
    ];
  },
  'gordon': (ex, d) => {
    const g = d.at(/Dividend growth/), D0 = d.at(/ividend just/), r = d.at(/Required return/), v = numOf(d, g); if (!(v < 0)) return [];
    const p = +(-v * 100).toPrecision(10), k = d.at(/Years ahead/), lost = `The minus sign is lost. The dividend FALLS by ${p}% a year, so the growth is −${p}%.`, end = (x) => `${lost} ${x}`, f1 = "Next year's dividend = dividend just paid × (1 + growth), with the growth as a minus number. The dividend gets smaller.", f2 = 'Required return − growth, with the growth as a minus number. Minus a minus is a plus, so the bottom gets bigger.';
    return [...at('D1', [['fall-as-rise', `${D0}*(1+(${p}%))`, end('Your dividend rises instead.'), f1]]),
      ...at('D2', [['fall-as-rise-gap', `D1/(${r}-(${p}%))`, end('In the bottom you took this percent off the return, as if the dividend was rising. Then the price gets too high.'), f2], ['fall-as-rise-both', `${D0}*(1+(${p}%))/(${r}-(${p}%))`, end('You used a rise in both places: the dividend gets bigger, and the bottom gets smaller. So the price is far too high.'), "Price = next year's dividend / (required return − growth), with the growth as a minus number."]]),
      ...at('D4', [['fall-as-rise-gain', `(${p}%)`, end('A share price that falls with the dividend gives a loss, so this yield is negative.'), 'The capital-gains yield is the growth of the dividend, with its minus sign.']]),
      ...at('D5', [['fall-as-rise-later', `D2*(1+(${p}%))^${k}`, end('Your price rises instead of falling.'), 'Later price = price today × (1 + growth)^years, with the growth as a minus number.']])];
  },
  'gordon-solve': (ex, d, ref) => (/^=[A-Z]\d+\*\(/.test(ref.cells.D1 || '') && /^=D1\/\(1\+/.test(ref.cells.D2 || '') ? at('D2', [
  ]) : []),
};
// a mistake seen in a later cell stands in that one cell: no other cell of the student has to change
const solo9 = (e) => (e.alt ? { ...e, lib: (e.lib || []).map(solo9) } : /~/.test(String(e.id)) && !/[+]/.test(String(e.id)) && e.over && typeof e.over[e.step] === 'string' && !/[A-Z]\d+:/.test(e.over[e.step]) && !Object.keys(e.over).some((c) => c !== e.step && new RegExp(`(^|[^A-Z])${c}(?!\\d)`).test(e.over[e.step])) ? { ...e, wrong: e.over[e.step], over: undefined } : e);
Object.entries(nine).forEach(([id, f]) => { const g = eight[id]; eight[id] = (ex, d, ref) => { const n = f(ex, d, ref), ids = new Set(n.filter((e) => !e.alt).map((e) => e.id)); return [...n, ...(g ? g(ex, d, ref) : []).filter((e) => !ids.has(e.id))]; }; });
// ---- end of round 9 ----
const ten = {
  'two-stage': (ex, d, ref) => {
    const n = parseFloat(d.raw[d.at(/Years of fast/)]), g = d.at(/Growth after/), r = d.at(/[Rr]equired return/), out = [];
    for (let k = 2; k <= n - 2; k++) out.push({ id: `table-stops-price-${k}`, step: 'E1', wrong: `=D${k}*(1+${g})`, why: 'Your table has too few fast years, so the slow growth starts too soon.', fix: 'Make one row for every fast year. Then let the dividend of the LAST fast year grow once with the slow rate.' },
      { id: `table-stops-sum-${k}`, step: 'E3', wrong: `=NPV(${r},D1:D${k})`, why: 'This sum has too few fast years, so some dividends are missing.', fix: 'Put the dividends of all the fast years inside NPV.' });
    return out;
  },
  // the growth in a cell of its own
  'gordon': (ex, d, ref) => {
    const g = d.at(/[Gg]rowth/), neg = /^\s*-/.test(String(d.raw[g])), sw = (f) => String(f).replace(new RegExp(`(^|[^A-Z])${g}(?!\\d)`, 'g'), '$1E9'), cells = Object.fromEntries(Object.entries(ref.cells).map(([c, f]) => [c, sw(f)]));
    const e = (id, wrong, why, fix) => ({ id, step: 'E9', wrong, why, fix });
    return [{ alt: { ...ref.cells, D4: `=${d.at(/[Rr]equired return/)}-D3` }, names: {}, lib: [{ id: 'yield-from-paid', step: 'D3', wrong: `=${d.at(/just paid/)}/D2`, why: 'You used the dividend just paid. The dividend yield is the NEXT dividend the buyer will receive, divided by the price today.', fix: "Dividend yield = next year's dividend / price today." }] }, { id: 'cg-from-paid', step: 'D4', wrong: `=${d.at(/[Rr]equired return/)}-${d.at(/just paid/)}/D2`, why: 'The dividend yield that you took off is too small: it uses the dividend just paid. The buyer gets the NEXT dividend, and that one has grown by one year.', fix: 'Capital-gains yield = required return − next dividend / price today.' }, { id: 'd1-only-copied', step: 'D1', wrong: `=${d.at(/just paid/)}`, own: 1, why: `This is the dividend that was just paid. That money is already gone. The next dividend comes in one year, and it is ${neg ? 'lower' : 'higher'} by the yearly ${neg ? 'fall' : 'growth'}.`, fix: "Next year's dividend = dividend just paid × (1 + yearly growth)." }, { alt: { E9: `=${g}`, ...cells }, names: { E9: 'Yearly growth of the dividend' }, lib: [
      neg ? e('own-g-abs', `=-${g}`, 'The minus sign is lost in this cell. The dividend FALLS every year, so the growth is a number below zero. With a growth above zero your dividend rises, and the price is far too high.', 'Keep the growth as a minus number. Do not use ABS or an extra minus.')
        : e('own-g-minus', `=-${g}`, 'You put a minus in front of the growth. The dividend rises every year, so the growth is a number above zero.', 'Use the growth as it is given.'),
      e('own-g-hundred', `=${g}/100`, 'You divided the growth by 100. The cell already holds a percent, so your growth is 100 times too small.', 'Use the growth cell as it is.'),
      e('own-g-month', `=${g}/12`, 'You divided the yearly growth by 12. The dividend is paid once a year, so it changes by the whole yearly growth.', 'Use the yearly growth as it is.'),
      e('own-g-return', `=${d.at(/[Rr]equired return/)}`, 'You took the required return here. That is what investors ask for. This cell needs the growth of the dividend.', 'Use the growth of the dividend.'),
    ] }];
  },
};
Object.entries(ten).forEach(([id, f]) => { const g = eight[id]; eight[id] = (ex, d, ref) => [...f(ex, d, ref), ...(g ? g(ex, d, ref) : [])]; });
// ---- end of round 10 ----
// both lists together
// ==== round 11 (see last.js) ====
const ELEVEN = {
  'rate-risk': (ex, d) => {
    const f = d.at(/^Face value/), S = d.at(/^Years, bond S/), L = d.at(/^Years, bond L/), y = 'You used the number of years. The bond pays every half-year, so there are two payments in each year.', c = 'You used the coupon of a whole year. Each half-year pays only half of it.', F = 'Use the half-year rate, years × 2 and half of the yearly coupon.';
    return [['D5', S], ['D7', L]].flatMap(([k, n]) => [e11(`${k}-years-coupon`, k, `=-PV(D1,${n},D2*2,${f})`, two(y, c), F), e11(`${k}-years`, k, `=-PV(D1,${n},D2,${f})`, y, F), e11(`${k}-coupon`, k, `=-PV(D1,${n}*2,D2*2,${f})`, c, F)]);
  },
  'zeros': (ex, d) => [e11('z-years', 'D1', `=${d.at(/^Years/)}`, 'You used the number of years. The rate here is for a half-year, so you must count half-years: two for each year.', 'Number of half-years = 2 × years.')],
  'gordon': (ex, d, ref) => {
    const D = d.at(/just paid/), g = d.at(/growth/), r = d.at(/[Rr]equired return/), k = d.at(/[Yy]ears ahead/), neg = String(d.raw[g]).trim()[0] === '-', fall = neg ? ' Here the dividend falls, so the growth is a number below zero. Keep its minus sign.' : '';
    const F5 = 'Later price = price today × (1 + growth)^years.';
    return [
      { ...e11('own-g-abs', 'E9', `=-${g}`, neg ? 'The minus sign is lost in this cell. The dividend FALLS every year, so the growth is a number below zero. With a growth above zero your dividend rises, and the price is far too high.' : 'You put a minus in front of the growth. The dividend rises every year, so the growth is a number above zero.', neg ? 'Use the growth exactly as the question gives it, with its minus sign.' : 'Use the growth as it is given.'), raw: `=${g}`, on: /^=[A-Z]\d+$/ },
      e11('later-price-r-less', 'D5', `=D2*(1+${r})^(${k}-1)`, two('You let the price grow with the required return. The price grows with the growth of the dividend.', 'You counted one year too few.'), F5), e11('later-price-r-more', 'D5', `=D2*(1+${r})^(${k}+1)`, two('You let the price grow with the required return. The price grows with the growth of the dividend.', 'You counted one year too many.'), F5),
      e11('later-price-div-only', 'D5', `=${D}*(1+${g})^${k}`, 'This is the DIVIDEND of that year, not the price of the share. The price is what all later dividends together are worth.', F5),
      e11('later-price-times-years', 'D5', `=D2*(1+${g})*${k}`, 'You multiplied by the number of years. The price grows again every year, on top of the earlier growth, so the years belong in a power.', F5),
      e11('later-price-yield', 'D5', `=D2*(1+D3)^${k}`, 'You let the price grow with the dividend yield. That part of the return is paid out in cash. The price itself grows with the growth of the dividend.', F5),
      e11('later-price-back', 'D5', `=D2/(1+${r})^${k}`, 'You discounted the price of today. The question asks what the price WILL be, so go forward in time, with the growth of the dividend.', F5),
      e11('later-price-same', 'D5', '=D2', `You gave the price of today again. The price changes every year at the same rate as the dividend.${fall}`, F5),
    ];
  },
  'gordon-solve': (ex, d, ref) => {
    const P = d.at(/Share price/); if (d.has(/Dividend just paid/) && d.has(/[Rr]equired return/)) {
      const D = d.at(/Dividend just paid/), r = d.at(/[Rr]equired return/), F = 'From price = dividend × (1 + g) / (R − g) follows: g = (price × R − dividend) / (price + dividend).';
      const paid = 'You used the dividend that was just paid as the dividend of next year. But next year\'s dividend has the growth in it already: dividend × (1 + g). That is why g stands in the formula twice.';
      return [e11('g-r-minus-yield', 'D1', `=${r}-${D}/${P}`, paid, F), e11('g-yield-only', 'D1', `=${D}/${P}`, 'This is only the dividend yield: the dividend as a part of the price. The growth is the OTHER part of the return.', F), e11('g-yield-minus-r', 'D1', `=${D}/${P}-${r}`, two('You subtracted the wrong way round. The growth is the return minus the dividend yield.', paid), F), e11('g-sum', 'D1', `=${r}+${D}/${P}`, two('You added the dividend yield. The required return is dividend yield plus growth, so the yield must be taken OFF.', paid), F), e11('g-no-plus', 'D1', `=(${P}*${r}-${D})/${P}`, paid, F), e11('g-price-r', 'D1', `=${P}*${r}/(${P}+${D})`, 'You left out the dividend on top. The part of the return that is paid out as a dividend must be taken off first.', F), e11('g-minus-below', 'D1', `=(${P}*${r}-${D})/(${P}-${D})`, 'The sign below the line is wrong. When you bring both g together, price and dividend are ADDED.', F), e11('g-plus-top', 'D1', `=(${P}*${r}+${D})/(${P}+${D})`, 'The sign above the line is wrong. The dividend is taken off price × return.', F)];
    }
    if (d.has(/Dividend just paid/)) {
      const D = d.at(/Dividend just paid/), g = d.at(/growth/), F = 'Required return = next year\'s dividend / price + growth.', old = 'You used the dividend just paid. The buyer gets NEXT year\'s dividend, which is one year of growth bigger.';
      return [e11('r-price-minus-div', 'D2', `=D1/(${P}-D1)+${g}`, 'You took the dividend off the price. The buyer pays the whole price today, so divide the dividend by the whole price.', F), e11('r-price-plus-div', 'D2', `=D1/(${P}+D1)+${g}`, 'You added the dividend to the price. The buyer pays only the price today, so divide the dividend by the price.', F), e11('r-old-no-g', 'D2', `=${D}/${P}`, two(old, 'You left out the growth. The price rises too, and that is the other part of the return.'), F), e11('r-turned-g', 'D2', `=${P}/D1+${g}`, 'The fraction is upside down. The dividend yield is the dividend divided by the price.', F), e11('r-g-times', 'D2', `=D1/${P}*${g}`, 'You multiplied by the growth. The dividend yield and the growth are the two parts of the return, so they are added.', F), e11('r-bracket', 'D2', `=D1/(${P}+${g})`, 'The growth stands in the brackets with the price. A percent cannot be added to a price. Divide the dividend by the price first, then add the growth.', F)];
    }
    const r = d.at(/[Rr]equired return/), g = d.at(/growth/), F = 'Dividend just paid = price × (required return − growth) / (1 + growth).', F1 = 'Next year\'s dividend = price × (required return − growth).';
    return [e11('d0-no-g', 'D1', `=${P}*${r}`, 'You took the whole required return. A part of it comes from the growth of the price. Only the rest is paid as a dividend, so take the growth off first.', F1), e11('d0-only-g', 'D1', `=${P}*${g}`, 'You took the growth. That is how much the price rises. The dividend is the OTHER part of the return: required return − growth.', F1), e11('d0-plus', 'D1', `=${P}*(${r}+${g})`, 'You added the growth. The required return already has the growth in it, so it must be taken off to find the dividend.', F1), e11('d0-divided', 'D1', `=${P}/(${r}-${g})`, 'You divided by (return − growth). That is how you go from the dividend to the price. Now you go the other way, so multiply.', F1), e11('d0-forward', 'D2', `=D1*(1+${g})`, 'You multiplied by (1 + growth), so you went one more year forward. The dividend just paid is one year EARLIER, so divide.', F), e11('d0-minus-g', 'D2', `=D1*(1-${g})`, 'You took the growth off as a percent of the bigger dividend. To go back one year you must divide by (1 + growth).', F), e11('d0-back-r', 'D2', `=D1/(1+${r})`, 'You went back one year with the required return. The dividend grows with the GROWTH, so divide by (1 + growth).', F), e11('d0-back-two', 'D2', `=D1/(1+${g})^2`, 'You went back two years. The dividend just paid is only one year before next year\'s dividend.', F)];
  },
};
// ---- round 11, second part: mistakes in helper cells ----
const TWELVE = {
  // <12>
  'rate-risk': (ex, d) => {
    const y0 = d.at(/^Old yield/), y = d.at(/^New yield/), f = d.at(/^Face value/), num = (c) => parseFloat(d.raw[c]), gap = +Math.abs(num(y0) - num(y)).toPrecision(6), up = num(y) > num(y0), F = 'New yield per half-year = new yearly yield / 2.', w = `You used only the CHANGE of the yield. That is how far the yield ${up ? 'went up' : 'went down'}. The bond must be priced with the whole NEW yield, half of it for each half-year.`, w2 = 'You used only the CHANGE of the yield, and you did not divide by 2. The bond must be priced with the whole NEW yield, half of it for each half-year.';
    const newP = 'You divided the change by the NEW price. A change is always measured against the price at the start. Both bonds started at the face value.', FC = 'Price change = new price / face value − 1.', gaps = [`(${y0}-${y})`, `(${y}-${y0})`, `(${gap}%)`];
    return [...gaps.flatMap((g, i) => [e11(`half-gap-${i}`, 'D1', `=${g}/2`, w, F), e11(`full-gap-${i}`, 'D1', `=${g}`, w2, F)]),
      ...[['D6', 'D5'], ['D8', 'D7']].flatMap(([k, p]) => [e11(`${k}-over-new`, k, `=(${p}-${f})/${p}`, newP, FC), e11(`${k}-turned`, k, `=${f}/${p}-1`, 'The fraction is upside down. The new price goes on top, and the price at the start (the face value) below.', FC), e11(`${k}-start-minus-new`, k, `=(${f}-${p})/${f}`, 'You subtracted the wrong way round, so the sign is wrong. A change is always new minus old.', FC), e11(`${k}-in-kroner`, k, `=${p}-${f}`, 'This is the change in money. The question asks for percent, so divide by the price at the start.', FC)])];
  },
  'zeros': (ex, d, ref) => (/^=D4\*D7\*/.test(String(ref.cells.D8)) ? [{ alt: { D1: ref.cells.D1, D2: ref.cells.D2, D3: ref.cells.D3, D4: ref.cells.D4, D5: ref.cells.D5, D6: ref.cells.D6, D7: ref.cells.D7, E51: '=D4*D7', D8: `=E51*${d.at(/Tax rate/)}` }, names: { E51: 'Interest of year 1 on all zeros together' }, lib: [e11('no-tax', 'D8', '=E51', 'This is the full interest. The firm only saves the TAX on that interest, so multiply by the tax rate.', 'Tax saving = interest of year 1 × tax rate.')] }] : []),
  'fisher': (ex, d) => {
    const R = d.at(/Return on investments/), i = d.at(/Inflation/), F = 'Real rate = (1 + return) / (1 + inflation) − 1.', FI = 'Growth of prices = 1 + inflation.', FR = 'Growth of the investment = 1 + return.';
    return [{ alt: { E51: `=1+${R}`, E52: `=1+${i}`, D1: '=E51/E52-1' }, names: { E51: 'Growth factor of the investment: 1 plus the return', E52: 'Growth factor of prices: 1 plus the inflation' }, lib: [
      e11('prices-minus', 'E52', `=1-${i}`, 'You subtracted the inflation from 1. Inflation means that prices RISE. After one year they are 1 PLUS the inflation times as high.', FI), e11('prices-no-one', 'E52', `=${i}`, 'You used the inflation without the 1. The division needs how many times as high the prices are after one year: 1 + inflation.', FI), e11('prices-return', 'E52', `=1+${R}`, 'You used the return on the investment. This cell is about the prices, so it needs the inflation.', FI),
      e11('growth-minus', 'E51', `=1-${R}`, 'You subtracted the return from 1. The investment GROWS: after one year you have 1 PLUS the return.', FR), e11('growth-no-one', 'E51', `=${R}`, 'You used the return without the 1. The division needs how many times bigger the money is after one year: 1 + return.', FR),
      e11('real-turned', 'D1', '=E52/E51-1', 'The fraction is upside down. The growth of the investment goes on top and the growth of prices below.', F), e11('real-times', 'D1', '=E51*E52-1', 'You multiplied by the growth of prices. Inflation eats up a part of your return, so divide.', F),
      e11('real-minus', 'D1', '=E51-E52', 'You subtracted the inflation from the return. That is only close to the real rate. The exact way is to DIVIDE the two growth factors and take 1 off.', F), e11('real-no-minus', 'D1', '=E51/E52', 'You did not take off the 1. The number still has the money itself in it, not only the return.', F),
    ] }];
  },
  'gordon': (ex, d, ref) => {
    const D = d.at(/just paid/), g = d.at(/growth/), r = d.at(/[Rr]equired return/), k = d.at(/[Yy]ears ahead/), F = 'Dividend of the year after = dividend just paid × (1 + growth)^(years + 1).';
    return [{ alt: { E51: `=${D}*(1+${g})^(${k}+1)`, ...ref.cells, D5: `=E51/(${r}-${g})` }, names: { E51: 'The first dividend AFTER the later date: the dividend just paid, grown one year longer than the years ahead' }, lib: [
      e11('later-div-same-year', 'E51', `=${D}*(1+${g})^${k}`, 'This is the dividend of that same year. A price is always worked out from the NEXT dividend, one year later. So the dividend must grow one year more.', F),
      e11('later-div-two', 'E51', `=${D}*(1+${g})^(${k}+2)`, 'You let the dividend grow one year too long. The price needs the first dividend AFTER that date, so only one year more than the years ahead.', F),
      e11('later-div-simple', 'E51', `=${D}*(1+${g}*(${k}+1))`, 'You used rate × years. The dividend grows on top of the earlier growth, so the years belong in a power.', F),
      e11('later-div-first', 'E51', `=${D}*(1+${g})`, 'This is the dividend of NEXT year. It gives the price of today. For the later price you need a later dividend.', F),
    ] }];
  },
  'changing-r': (ex, d, ref) => {
    const D0 = d.at(/just paid/), g = d.at(/[Gg]rowth/);
    return [2, 3, 4, 5, 6, 7].filter((k) => new RegExp(`^=D${k - 1}\\*\\(1\\+`).test(String(ref.cells[`D${k}`]))).flatMap((k) => { const F = `Dividend in year ${k} = dividend in year ${k - 1} × (1 + growth).`; return [e11(`copy-year-${k}`, `D${k}`, `=D${k - 1}`, `This is the dividend of year ${k - 1} again. The dividend grows every year, so year ${k} is one step of growth bigger.`, F), e11(`plain-growth-${k}`, `D${k}`, `=D${k - 1}+${g}`, 'You added the percent as if it were money. The growth is a part of the dividend, so multiply by (1 + growth).', F), e11(`shrink-${k}`, `D${k}`, `=D${k - 1}/(1+${g})`, 'You divided by (1 + growth), so the dividend gets smaller. It grows every year, so multiply.', F)]; }).concat([e11('year-1-shrink', 'D1', `=${D0}/(1+${g})`, 'You divided by (1 + growth), so the dividend gets smaller. It grows every year, so multiply.', 'Dividend in year 1 = dividend just paid × (1 + growth).')]);
  },
  // </12>
};
Object.entries(TWELVE).forEach(([id, f]) => { const g = ELEVEN[id]; ELEVEN[id] = (ex, d, ref) => [...f(ex, d, ref), ...(g ? g(ex, d, ref) : [])].filter(Boolean); });
// ---- round 12 ----
const plain12 = (d, c) => parseFloat(d.raw[c]);
before(ELEVEN, {
  // the coupon divided by the face value: that is the coupon rate again (sometimes also the rounded current yield)
  'ytm': (ex, d) => {
    if (!d.has(/^Price/) || !d.has(/^Face value/) || !d.has(/^Coupon rate/)) return [];
    const c = d.at(/^Coupon rate/), f = d.at(/^Face value/), p = d.at(/^Price/); if (plain12(d, p) === plain12(d, f)) return [{ drop: /^cy-rounded\+coupon-on-price/ }];
    const cr = plain12(d, c) / 100, FC = 'Current yield = yearly coupon / price, with all its decimals.', same = Math.abs(Math.round((cr * plain12(d, f) / plain12(d, p)) * 100) / 100 - cr) < 1e-9; // the rounded current yield is the same number as the coupon rate
    return [{ drop: same ? /^cy-rounded(?:\+coupon-on-price.*)?$/ : /^cy-rounded\+coupon-on-price/ }, same && e11('cy-round-or-face', 'D6', `=ROUND(D5/${p},2)`, 'Your number is the same as the coupon rate. That is what you get when you divide the coupon by the FACE VALUE. The current yield compares the coupon with the money you PAY for the bond, the price. If you did divide by the price, then you rounded the result too much.', FC), e11('cy-face-first', 'D6', `=D5/${f}`, 'You divided the coupon by the face value. That only gives the coupon rate again. The current yield compares the yearly coupon with the money you PAY for the bond, and that is the price.', 'Current yield = yearly coupon / price.'), e11('cy-face-first-typed', 'D6', lit(d, `=${c}*${f}/${f}`), 'Your number is the coupon rate again. That is what you get when you divide the coupon by the FACE VALUE. The current yield compares the yearly coupon with the money you PAY for the bond, and that is the price.', 'Current yield = yearly coupon / price.')];
  },
  // the price of one zero with every number typed by hand
  'zeros': (ex, d) => {
    const r = d.at(/^Required return/), n = d.at(/^Years/), f = d.at(/^Face value/), F = 'Price = face value / (1 + yearly return / 2)^(2 × years).';
    return [
      ['year', `=${f}/(1+${r})^${n}`, 'You used the yearly return and the number of years. But this return is added every HALF-YEAR. So each half-year gets half of the return, and there are two half-years in every year.'],
      ['year-rate', `=${f}/(1+${r})^(2*${n})`, 'You counted the half-years, but you used the return of a whole YEAR for each of them. Half a year brings only half of it, so divide the return by 2.'],
      ['year-n', `=${f}/(1+${r}/2)^${n}`, 'You used half of the yearly return, but you counted only the years. There are two half-years in every year, so multiply the years by 2.'],
      ['month', `=${f}/(1+${r}/12)^(12*${n})`, 'You worked with months. The return here is added every HALF-YEAR, so divide it by 2 and count two periods for each year.'],
      ['simple', `=${f}/(1+${r}*${n})`, 'You used simple interest: return × years. A zero earns interest on interest every half-year, so the number of half-years belongs in a power.'],
    ].map(([k, w, why]) => e11(`z-price-${k}-typed`, 'D3', lit(d, w), why, F));
  },
});
// A text about two mistakes in one cell is only right when the student did both in one cell. The same holds for a mistake of an
// earlier step that is looked for in a later cell (up: 1). So these texts stand in ONE layout, the one with the most helper steps
// (fine: 1), next to the texts for each single mistake. Then two mistakes in two cells are named in their own cells.
// (libcheck.js reads an id with a + as such a text)
const apart = (lib) => Object.fromEntries(Object.entries(lib).map(([id, f]) => [id, id === 'ytm' ? f : (ex, d, ref) => {
  const up = (e) => ((e.up || /two slips/i.test(String(e.why))) && !/\+/.test(String(e.id)) ? { ...e, id: `${e.id}+` } : e), L = f(ex, d, ref).map((e) => (e.alt ? { ...e, lib: (e.lib || []).map(up) } : up(e))), isPair = (e) => !e.alt && (/\+/.test(String(e.id)) || /two mistakes|two things|an earlier step/i.test(String(e.why))), p = L.filter(isPair); if (!p.length) return L;
  const key = (e) => JSON.stringify([e.step, e.wrong, e.over]), had = new Set(p.map(key)), rest = L.filter((e) => !isPair(e)).map((e) => (e.alt ? { ...e, lib: e.lib.filter((x) => !isPair(x) || !had.has(key(x))) } : e));
  const i = rest.findIndex((e) => e.alt && e.fine), at = rest.findIndex((e) => e.alt);
  if (i >= 0) return rest.map((e, j) => (j === i ? { ...e, lib: [...e.lib, ...p] } : e));
  const fine = { alt: { ...ref.cells }, names: {}, lib: p }; return at < 0 ? [...rest, fine] : [...rest.slice(0, at), fine, ...rest.slice(at)];
}]));
export default apart(last(Object.fromEntries(Object.keys(base).map((id) => [id, (ex, d, ref) => { const N8 = eight[id] ? eight[id](ex, d, ref) : [], new8 = new Set(N8.filter((e) => !e.alt).map((e) => e.id)), N6 = [...N8, ...(seven[id] ? seven[id](ex, d, ref) : []), ...(six[id] ? six[id](ex, d, ref) : [])], L = base[id](ex, d, ref), M = more[id] ? more[id](ex, d, ref, L) : [], X = more2[id] ? more2[id](ex, d, ref, [...L, ...M.filter((e) => !e.alt)], M) : []; const all = stack10(ref, d, trim(join(L, [...M, ...X], place[id] && { ...place[id], cells: ref.cells }), L)); const list8 = [...N6.filter((e) => !e.alt), ...all, ...typed(all, d, ref, L), ...N6.filter((e) => e.alt), ...semi8(ref, d, half8[id] ? half8[id](d) : {}, [...N6, ...all])].filter((e) => e.alt || N8.includes(e) || !new8.has(e.id)); const list9 = text8(N8, list8).flatMap((e) => clean7([e])).map((e) => (id === 'rate-risk' ? solo9(e) : e)); return [...twinLive(ref, d, list9), ...twin10(ref, d, list9), ...slip9(ref, d, list9)]; }])), ELEVEN));
