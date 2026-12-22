// Typical mistakes for lecture 9 (see js/libcheck.js). Each exercise id maps to (ex, d, ref) => [{ id, step, wrong, why, fix }].
// step = a cell of the model solution in js/refs/l9.js; wrong = the formula a student typically uses there instead,
// written with the model's own cells; why / fix = the explanation, in plain words for a beginner.
import { last, e11, two, typedToo, before } from './last.js';
import { SheetModel } from '../sheet.js';
import { slots, extend, typos } from './slots.js';
import { findAfter, swapAfter } from '../rx.js';

const lib = {
  'intrinsic': function lib(ex, d, ref) {
    const S = d.at(/Share price/), Ec = d.at(/Call exercise/), C = d.at(/Call price/), Ep = d.at(/Put exercise/), P = d.at(/Put price/);
    const num = (re) => parseFloat(String((ex.data.find((r) => re.test(String(r[0]))) || [])[1]));
    // in the money or not decides which wrong formulas give a different (and not doubled-up) number
    const callIn = num(/Share price/) > num(/Call exercise/), putIn = num(/Put exercise/) > num(/Share price/);
    return [
      { id: 'call-put-rule', step: 'D1', wrong: `=MAX(${Ec}-${S},0)`,
        why: callIn
          ? 'Your call has no intrinsic value (0), but the share price is above the exercise price of the call. So the call is worth something now: you could buy the share at the lower exercise price. The formula must start from the share price and take off the exercise price that belongs to the CALL.'
          : 'Your call intrinsic value is above zero, but the share price is below the exercise price, so using the call now would mean paying more than the share is worth. You probably used the put rule (exercise price minus share price) or the size of the gap without its direction.',
        fix: 'Call intrinsic value = MAX(share price − exercise price, 0).' },
      !callIn && { id: 'call-no-max', step: 'D1', wrong: `=${S}-${Ec}`,
        why: 'You forgot the floor at zero. Nobody has to use an option, so its intrinsic value can never be negative.',
        fix: 'Wrap it in MAX(…, 0).' },
      { id: 'call-price-as-intrinsic', step: 'D1', wrong: `=${C}`,
        why: 'The option price is not the intrinsic value. The intrinsic value is what you would get by using the option right now; the price also contains time value.',
        fix: 'Call intrinsic value = MAX(share price − exercise price, 0).' },
      callIn && { id: 'call-share-as-intrinsic', step: 'D1', wrong: `=${S}`,
        why: 'The share price alone is not the intrinsic value. Using the call means paying the exercise price, so that has to be subtracted.',
        fix: 'Call intrinsic value = MAX(share price − exercise price, 0).' },
      { id: 'call-ratio', step: 'D1', wrong: `=MAX(${Ec}/${S},0)`,
        why: 'You divided the two prices. Intrinsic value is an amount of money: the difference between the share price and the exercise price, not their ratio.',
        fix: 'Call intrinsic value = MAX(share price − exercise price, 0).' },
      callIn && { id: 'call-tv-plus', step: 'D2', wrong: `=${C}+D1`,
        why: 'You added the intrinsic value. The option price is made of intrinsic value plus time value, so time value is the price MINUS the intrinsic value.',
        fix: 'Time value = call price − intrinsic value.' },
      { id: 'call-tv-reversed', step: 'D2', wrong: `=D1-${C}`,
        why: 'You subtracted in the wrong order. Time value is the part of the price that is above the intrinsic value, so start from the price.',
        fix: 'Time value = call price − intrinsic value.' },
      { id: 'call-tv-put-price', step: 'D2', wrong: `=${P}-D1`,
        why: 'You used the put price for the call. Each option\'s time value comes from its own price.',
        fix: 'Time value of the call = call price − call intrinsic value.' },
      { id: 'call-tv-share-price', step: 'D2', wrong: `=${S}-D1`,
        why: 'You started from the share price. Time value is part of the option\'s price, so start from the call price.',
        fix: 'Time value = call price − intrinsic value.' },
      { id: 'call-tv-half', step: 'D2', wrong: `=${C}/2`,
        why: 'Time value is not a fixed share of the price. It is whatever is left of the price after the intrinsic value.',
        fix: 'Time value = call price − intrinsic value.' },
      { id: 'call-tv-doubled', step: 'D2', wrong: `=(${C}-D1)*2`,
        why: 'You turned the time value into a yearly number. Time value is an amount of money in the price today and is not scaled by time.',
        fix: 'Time value = call price − intrinsic value, with nothing multiplied.' },
      !callIn && { id: 'call-tv-no-floor', step: 'D2', wrong: `=${C}-(${Ec}-${S})`,
        why: 'You subtracted exercise price minus share price without the MAX. That is the wrong direction for a call and has no floor at zero.',
        fix: 'Subtract the call intrinsic value MAX(share price − exercise price, 0).' },
      { id: 'put-call-rule', step: 'D3', wrong: `=MAX(${S}-${Ep},0)`,
        why: putIn
          ? 'Your put intrinsic value is zero, but the share price is below the put\'s exercise price, so the put is worth using now. You probably used the call rule (share price minus exercise price) or a wrong cell in the formula. A put is the right to SELL at the exercise price.'
          : 'You used the call rule (share price minus exercise price) for the put. A put is the right to SELL at the exercise price, so it is worth something now only when the share price is below the exercise price, which it is not here.',
        fix: 'Put intrinsic value = MAX(exercise price − share price, 0).' },
      putIn && { id: 'put-wrong-order', step: 'D3', wrong: `=${S}-${Ep}`,
        why: 'Your put intrinsic value came out negative: you subtracted the wrong way round (share price minus exercise price) or put a minus sign in front. For a put it is exercise price minus share price, and it can never be below zero.',
        fix: 'Put intrinsic value = MAX(exercise price − share price, 0).' },
      !putIn && { id: 'put-no-max', step: 'D3', wrong: `=${Ep}-${S}`,
        why: 'You forgot the floor at zero. Nobody has to use an option, so its intrinsic value can never be negative.',
        fix: 'Wrap it in MAX(…, 0).' },
      { id: 'put-ratio', step: 'D3', wrong: `=MAX(${Ep}/${S},0)`,
        why: 'You divided the two prices. Intrinsic value is an amount of money: the difference between the exercise price and the share price.',
        fix: 'Put intrinsic value = MAX(exercise price − share price, 0).' },
      Math.max(num(/Call exercise/) - num(/Share price/), 0) !== Math.max(num(/Put exercise/) - num(/Share price/), 0) && { id: 'put-call-strike', step: 'D3', wrong: `=MAX(${Ec}-${S},0)`,
        why: 'You used the call\'s exercise price for the put. The two options have different exercise prices; use the put\'s own.',
        fix: 'Put intrinsic value = MAX(put exercise price − share price, 0).' },
      { id: 'put-from-premium', step: 'D3', wrong: `=MAX(${Ep}-${P},0)`,
        why: 'You subtracted the put price instead of the share price. Intrinsic value compares the exercise price with the share price; the option price is not part of it.',
        fix: 'Put intrinsic value = MAX(exercise price − share price, 0).' },
      { id: 'put-max-of-prices', step: 'D3', wrong: `=MAX(${Ep},${S})`,
        why: 'You took the larger of the two prices. The intrinsic value is the DIFFERENCE between them, and zero if the difference is negative.',
        fix: 'Put intrinsic value = MAX(exercise price − share price, 0).' },
      putIn && { id: 'put-tv-no-intrinsic', step: 'D4', wrong: `=${P}`,
        why: 'You did not take the intrinsic value off. The put price is intrinsic value plus time value, so time value is the price minus the intrinsic value.',
        fix: 'Time value = put price − put intrinsic value.' },
      { id: 'put-tv-reversed', step: 'D4', wrong: `=D3-${P}`,
        why: 'You subtracted in the wrong order. Time value is the part of the price above the intrinsic value, so start from the price.',
        fix: 'Time value = put price − intrinsic value.' },
      putIn && { id: 'put-tv-plus', step: 'D4', wrong: `=${P}+D3`,
        why: 'You added the intrinsic value. The price is intrinsic value plus time value, so time value is the price minus the intrinsic value.',
        fix: 'Time value = put price − intrinsic value.' },
      { id: 'put-tv-call-price', step: 'D4', wrong: `=${C}-D3`,
        why: 'You used the call price for the put. Each option\'s time value comes from its own price.',
        fix: 'Time value of the put = put price − put intrinsic value.' },
      { id: 'put-tv-share-price', step: 'D4', wrong: `=${P}-${S}`,
        why: 'You subtracted the share price instead of the intrinsic value. Time value is the option price minus the option\'s intrinsic value.',
        fix: 'Time value = put price − put intrinsic value.' },
      putIn && { id: 'put-tv-divided', step: 'D4', wrong: `=${P}/D3`,
        why: 'You divided the price by the intrinsic value. Time value is an amount of money: the price minus the intrinsic value.',
        fix: 'Time value = put price − intrinsic value.' },
      { id: 'put-tv-minus-call', step: 'D4', wrong: `=${P}-D3-${C}`,
        why: 'You also took off the call price. The put\'s time value only uses the put\'s own price and intrinsic value.',
        fix: 'Time value = put price − put intrinsic value.' },
    ].filter(Boolean);
  },
  'parity-put': function lib(ex, d, ref) {
    const S = d.at(/^Share price/), E = d.at(/^Exercise price/), C = d.at(/^Call price/), r = d.at(/^Risk-free rate/), m = d.at(/^Months to expiry/);
    const lib = [
      // D2: present value of the exercise price (the time step D1 is usually written inside it)
      { id: 'compounded-forward', step: 'D2', wrong: `=${E}*EXP(${r}*D1)`,
        why: 'The sign in the exponent is wrong: EXP(+rate × time) moves the exercise price forward in time (makes it bigger). You need its value today, so the exponent must be negative.',
        fix: 'Use exercise price × EXP(−rate × time in years).' },
      { id: 'months-as-years', step: 'D2', wrong: `=${E}*EXP(-${r}*${m})`,
        why: 'You used the number of months as if it were years. The rate is per year, so the time must be in years too: months divided by 12.',
        fix: 'Use months / 12 as the time in the exponent.' },
      { id: 'simple-months-as-years', step: 'D2', wrong: `=${E}/(1+${r}*${m})`,
        why: 'Two slips: you discounted with simple interest instead of the continuous factor EXP(−rate × time), and you used the months as years.',
        fix: 'Use exercise price × EXP(−rate × months/12).' },
      { id: 'simple-discount', step: 'D2', wrong: `=${E}/(1+${r}*D1)`,
        why: 'You discounted with simple interest. The rate is continuously compounded, so the discount factor is EXP(−rate × time).',
        fix: 'Use exercise price × EXP(−rate × time in years).' },
      { id: 'annual-compounding', step: 'D2', wrong: `=${E}/(1+${r})^D1`,
        why: 'You discounted with yearly compounding. The rate given is continuously compounded, so you must use EXP(−rate × time) instead of dividing by (1 + rate)^time.',
        fix: 'Use exercise price × EXP(−rate × time in years).' },
      { id: 'annual-months-as-years', step: 'D2', wrong: `=${E}/(1+${r})^${m}`,
        why: 'Two slips: you used yearly compounding although the rate is continuous, and you used the months as if they were years.',
        fix: 'Use exercise price × EXP(−rate × months/12).' },
      { id: 'excel-pv-sign', step: 'D2', wrong: `=-${E}/(1+${r})^D1`,
        why: 'The Excel PV function gives a negative number when the amount is entered as positive, and it uses yearly compounding, not continuous. The present value of the exercise price must be positive and use EXP.',
        fix: 'Write exercise price × EXP(−rate × time in years) directly.' },
      { id: 'negative-pv', step: 'D2', wrong: `=-${E}*EXP(-${r}*D1)`,
        why: 'You put a minus sign in front of the present value. It is the value today of an amount, so it must be positive; the signs are handled in the parity formula.',
        fix: 'Remove the minus sign in front of the exercise price.' },
      { id: 'discounted-twice', step: 'D2', wrong: `=${E}*EXP(-2*${r}*D1)`,
        why: 'You applied the discount factor twice. The exercise price is paid once, at expiry, so it is discounted only once over the time to expiry.',
        fix: 'Multiply the exercise price by EXP(−rate × time) only once.' },
      { id: 'pv-perpetuity', step: 'D2', wrong: `=${E}/${r}`,
        why: 'Amount / rate is the value of a payment that comes every year for ever. The exercise price is paid only once, at expiry.',
        fix: 'Use exercise price × EXP(−rate × time in years).' },
      { id: 'straight-line-months', step: 'D2', wrong: `=${E}*(1-${r}*${m})`,
        why: 'Two slips: you took the rate off in a straight line instead of using the continuous factor EXP(−rate × time), and you used the months as years.',
        fix: 'Use exercise price × EXP(−rate × months/12).' },
      // D3: the parity formula P = C + PV(E) − S
      { id: 'exercise-not-discounted', step: 'D3', wrong: `=${C}+${E}-${S}`,
        why: 'You used the exercise price itself, not its present value. It is paid only at expiry, so in put-call parity it must be discounted to today.',
        fix: 'Use call price + exercise price × EXP(−rate × time) − share price.' },
      { id: 'call-left-out', step: 'D3', wrong: `=D2-${S}`,
        why: 'You left out the call price. Put-call parity says put = call + present value of the exercise price − share price.',
        fix: 'Add the call price.' },
      { id: 'share-not-subtracted', step: 'D3', wrong: `=${C}+D2`,
        why: 'You did not subtract the share price. Put-call parity says put = call + present value of the exercise price − share price.',
        fix: 'Subtract the share price.' },
      { id: 'pv-sign-swapped', step: 'D3', wrong: `=${C}-D2+${S}`,
        why: 'The signs are the wrong way round: you subtracted the present value of the exercise price and added the share price. A put gains when the share is cheap, so the share price is subtracted.',
        fix: 'Use call + present value of the exercise price − share price.' },
      { id: 'call-share-swapped', step: 'D3', wrong: `=${S}+D2-${C}`,
        why: 'You swapped the call price and the share price. In put = call + PV(exercise price) − share price, the call is added and the share price is subtracted.',
        fix: 'Use call + present value of the exercise price − share price.' },
      { id: 'share-minus-pv', step: 'D3', wrong: `=${C}+${S}-D2`,
        why: 'You added the share price and subtracted the present value of the exercise price. It is the other way round: put = call + PV(exercise price) − share price.',
        fix: 'Use call + present value of the exercise price − share price.' },
      { id: 'exercise-for-share', step: 'D3', wrong: `=${C}+D2-${E}`,
        why: 'You subtracted the exercise price where the share price belongs. Put-call parity subtracts today\'s share price.',
        fix: 'Use call + present value of the exercise price − share price.' },
      { id: 'discounted-whole', step: 'D3', wrong: `=(${C}+${E}-${S})*EXP(-${r}*D1)`,
        why: 'You discounted the whole sum. Only the exercise price is paid in the future; the call and share prices are already today\'s prices and must not be discounted.',
        fix: 'Discount only the exercise price: call + exercise price × EXP(−rate × time) − share price.' },
      { id: 'put-discounted-again', step: 'D3', wrong: `=(${C}+D2-${S})*EXP(-${r}*D1)`,
        why: 'You discounted the put once more. The put price from the parity formula is already today\'s price.',
        fix: 'Leave out the extra EXP factor.' },
      { id: 'call-plus-pv-discounted', step: 'D3', wrong: `=(${C}+D2)*EXP(-${r}*D1)-${S}`,
        why: 'You discounted the call price together with the present value of the exercise price, so the exercise price is discounted twice. Only the exercise price is discounted, once.',
        fix: 'Use call + exercise price × EXP(−rate × time) − share price.' },
      { id: 'share-discounted', step: 'D3', wrong: `=${C}+D2-${S}*EXP(-${r}*D1)`,
        why: 'Your share price is discounted too. But the share price already is the price of today. Only the exercise price is paid later, so only that is discounted.',
        fix: 'Discount the exercise price alone, then add the call price and subtract the share price as it is.' },
      { id: 'call-twice', step: 'D3', wrong: `=2*${C}+D2-${S}`,
        why: 'You added the call price twice. It appears once in put-call parity.',
        fix: 'Use call + present value of the exercise price − share price.' },
      { id: 'share-twice', step: 'D3', wrong: `=${C}+D2-2*${S}`,
        why: 'You subtracted the share price twice. It appears once in put-call parity.',
        fix: 'Use call + present value of the exercise price − share price.' },
      { id: 'put-equals-call', step: 'D3', wrong: `=${C}`,
        why: 'You gave the call price as the put price. A put and a call are different options; their prices are linked through put-call parity, not equal.',
        fix: 'Use call + present value of the exercise price − share price.' },
    ];
    // when the share price equals the exercise price, swapping them changes nothing
    return lib.filter((e) => e.id !== 'exercise-for-share' || String(d.raw[S]) !== String(d.raw[E]));
  },
  'binomial': function lib(ex, d, ref) {
    const S = d.at(/^Share price today$/), Su = d.at(/^High price$/), Sd = d.at(/^Low price$/), p = d.at(/^Probability of high price$/);
    const rf = d.at(/^Risk-free rate$/), E = d.at(/^Exercise price$/);
    const num = (re) => parseFloat(String((ex.data.find((r) => re.test(String(r[0]))) || [])[1]));
    const lowIn = num(/^Low price$/) > num(/^Exercise price$/);
    const rWhole = num(/^Risk-free rate$/); // the rate as a student types it without the % sign (4 for 4%)
    const nSu = num(/^High price$/), nSd = num(/^Low price$/), nE = num(/^Exercise price$/);
    const delta2 = Math.round(((Math.max(nSu - nE, 0) - Math.max(nSd - nE, 0)) / (nSu - nSd)) * 100) / 100; // delta typed with 2 decimals
    // today's price equal to the exercise price makes some wrong formulas give the right (or a lucky) number
    const sameSE = num(/^Share price today$/) === num(/^Exercise price$/), todayIn = num(/^Share price today$/) > num(/^Exercise price$/);
    return [
      // payoffs
      !sameSE && { id: 'payoff-share-gain', step: 'D1', wrong: `=${Su}-${S}`,
        why: 'You took the gain on the share (high price minus today\'s price) as the call payoff. The call pays the high price minus the EXERCISE price, because that is what you pay when you use the call.',
        fix: 'High payoff = MAX(high price − exercise price, 0).' },
      { id: 'payoff-share-price-high', step: 'D1', wrong: `=${Su}`,
        why: 'You used the high share price itself as the call payoff. The call holder still has to pay the exercise price to get the share, so it must be subtracted.',
        fix: 'High payoff = MAX(high price − exercise price, 0).' },
      { id: 'payoff-share-price-low', step: 'D2', wrong: `=${Sd}`,
        why: 'You used the low share price itself as the call payoff. The call holder still has to pay the exercise price, so subtract it, and the payoff can never be below 0.',
        fix: 'Low payoff = MAX(low price − exercise price, 0).' },
      !lowIn && { id: 'payoff-no-floor', step: 'D2', wrong: `=${Sd}-${E}`,
        why: 'Your low payoff is negative: you forgot the floor at zero. If the share ends below the exercise price, nobody uses the call, so it pays 0, never a minus amount.',
        fix: 'Low payoff = MAX(low price − exercise price, 0).' },
      // the put payoff in the high case is 0; when the low call payoff is 0 too, a 0 cannot tell the cells apart, so the
      // "both payoffs as a put" mistake is recognised at delta instead (delta comes out negative; D2 is found by payoff-put-low)
      lowIn && { id: 'payoff-put-high', step: 'D1', wrong: `=MAX(${E}-${Su},0)`,
        why: 'In the high case you used the put payoff (exercise price minus share price). This is a call, the right to BUY, so its payoff is share price minus exercise price.',
        fix: 'High payoff = MAX(high price − exercise price, 0).' },
      !lowIn && { id: 'payoff-put-both', step: 'D3', wrong: `=(MAX(${E}-${Su},0)-MAX(${E}-${Sd},0))/(${Su}-${Sd})`,
        why: 'Your delta is negative because the high payoff is built with the put rule too (exercise price minus share price). For a call, the right to BUY, the high payoff is the high price minus the exercise price, so delta is positive.',
        fix: 'Payoffs = MAX(high price − exercise price, 0) and MAX(low price − exercise price, 0); then delta = payoff gap / price gap.' },
      { id: 'payoff-put-low', step: 'D2', wrong: `=MAX(${E}-${Sd},0)`,
        why: 'In the low case you used the put payoff (exercise price minus share price). This is a call, the right to BUY, so its payoff is share price minus exercise price, and 0 when that is negative.',
        fix: 'Low payoff = MAX(low price − exercise price, 0).' },
      { id: 'payoff-disc-exercise-high', step: 'D1', wrong: `=MAX(${Su}-${E}/(1+${rf}),0)`,
        why: 'You discounted the exercise price inside the payoff. The payoff happens in one year, when the exercise price is paid in full, so no discounting belongs here. Discounting comes later, in the loan.',
        fix: 'High payoff = MAX(high price − exercise price, 0), with the exercise price as it is.' },
      lowIn && { id: 'payoff-disc-exercise-low', step: 'D2', wrong: `=MAX(${Sd}-${E}/(1+${rf}),0)`,
        why: 'You discounted the exercise price inside the payoff. The payoff happens in one year, when the exercise price is paid in full, so no discounting belongs here.',
        fix: 'Low payoff = MAX(low price − exercise price, 0), with the exercise price as it is.' },
      // delta
      { id: 'delta-over-today', step: 'D3', wrong: `=D1/${S}`,
        why: 'You divided the call payoff by today\'s share price. Delta is how much the call payoff changes when the share moves from the low to the high price: the payoff gap divided by the price gap.',
        fix: 'Delta = (high payoff − low payoff) / (high price − low price).' },
      { id: 'delta-over-high', step: 'D3', wrong: `=(D1-D2)/${Su}`,
        why: 'You divided by the high price alone. Delta compares two gaps: how far the call payoff moves and how far the share price moves, so divide by the high price MINUS the low price.',
        fix: 'Delta = (high payoff − low payoff) / (high price − low price).' },
      { id: 'delta-today-low', step: 'D3', wrong: `=(D1-D2)/(${S}-${Sd})`,
        why: 'You used today\'s price minus the low price as the price gap. Delta must use the same two outcomes as the payoff gap: the high price minus the low price in one year.',
        fix: 'Delta = (high payoff − low payoff) / (high price − low price).' },
      !sameSE && { id: 'delta-high-today', step: 'D3', wrong: `=(D1-D2)/(${Su}-${S})`,
        why: 'You used the high price minus today\'s price as the price gap. Delta must use the same two outcomes as the payoff gap: the high price minus the low price in one year.',
        fix: 'Delta = (high payoff − low payoff) / (high price − low price).' },
      { id: 'delta-brackets', step: 'D3', wrong: `=(D1-D2)/${Su}-${Sd}`,
        why: 'Brackets are missing around the price gap, so the spreadsheet divided by the high price only and then subtracted the low price. That is why delta came out as a large negative number.',
        fix: 'Write the bottom part in brackets: (high payoff − low payoff) / (high price − low price).' },
      { id: 'delta-sign', step: 'D3', wrong: `=(D2-D1)/(${Su}-${Sd})`,
        why: 'You subtracted the payoffs the wrong way round (low minus high) while the prices go high minus low. A call gains when the share rises, so delta must be positive.',
        fix: 'Use the same order on top and bottom: (high payoff − low payoff) / (high price − low price).' },
      { id: 'delta-disc-gap', step: 'D3', wrong: `=(D1-D2)/((${Su}-${Sd})/(1+${rf}))`,
        why: 'You discounted the price gap. Delta compares two amounts that both happen in one year, so there is no interest in it at all.',
        fix: 'Delta = (high payoff − low payoff) / (high price − low price), without the risk-free rate.' },
      { id: 'delta-disc-payoffs', step: 'D3', wrong: `=((D1-D2)/(1+${rf}))/(${Su}-${Sd})`,
        why: 'You discounted the payoff gap. Delta compares two amounts that both happen in one year, so there is no interest in it at all.',
        fix: 'Delta = (high payoff − low payoff) / (high price − low price), without the risk-free rate.' },
      { id: 'delta-times-prob', step: 'D3', wrong: `=(D1-D2)/(${Su}-${Sd})*${p}`,
        why: 'You multiplied delta by the probability of the high price. The copying portfolio must match the call in BOTH outcomes, whichever happens, so the probability is not used at all.',
        fix: 'Delta = (high payoff − low payoff) / (high price − low price).' },
      { id: 'delta-rounded', step: 'D3', wrong: `=ROUND((D1-D2)/(${Su}-${Sd}),1)`,
        why: 'You rounded delta to one decimal. The loan and the call value are built on delta, so the rounding error grows in every later step.',
        fix: 'Keep delta unrounded and let the later cells point to it; only round what you show.' },
      // loan
      { id: 'loan-no-disc', step: 'D4', wrong: `=D3*${Sd}-D2`,
        why: 'You did not discount the loan. The loan is paid back in one year with the shares\' low value, so what you borrow today is that amount divided by (1 + risk-free rate).',
        fix: 'Loan = (delta × low price − low payoff) / (1 + risk-free rate).' },
      { id: 'loan-times-rate', step: 'D4', wrong: `=(D3*${Sd}-D2)*(1+${rf})`,
        why: 'You multiplied by (1 + risk-free rate) instead of dividing. The repayment is in one year; the loan you take today is smaller, so you must bring it back by dividing.',
        fix: 'Loan = (delta × low price − low payoff) / (1 + risk-free rate).' },
      { id: 'loan-exp', step: 'D4', wrong: `=(D3*${Sd}-D2)*EXP(-${rf})`,
        why: 'You discounted with continuous compounding (EXP). The risk-free rate here is an ordinary yearly rate, so one year back is a division by (1 + rate).',
        fix: 'Loan = (delta × low price − low payoff) / (1 + risk-free rate).' },
      { id: 'loan-no-delta', step: 'D4', wrong: `=(${Sd}-D2)/(1+${rf})`,
        why: 'You used a whole share at the low price. The portfolio holds only delta shares, so the low value of the shares is delta times the low price.',
        fix: 'Loan = (delta × low price − low payoff) / (1 + risk-free rate).' },
      { id: 'loan-high-price', step: 'D4', wrong: `=(D3*${Su}-D2)/(1+${rf})`,
        why: 'You mixed the two outcomes: the high share price with the low call payoff. The loan is found from ONE outcome; with the low payoff you must use the low price.',
        fix: 'Loan = (delta × low price − low payoff) / (1 + risk-free rate).' },
      { id: 'loan-today-price', step: 'D4', wrong: `=(D3*${S}-D2)/(1+${rf})`,
        why: 'You used today\'s share price. The loan is repaid in one year, so it must match the value of the shares in the low outcome then: delta times the low price.',
        fix: 'Loan = (delta × low price − low payoff) / (1 + risk-free rate).' },
      { id: 'loan-pv-exercise', step: 'D4', wrong: `=${E}/(1+${rf})`,
        why: 'You took the loan as the exercise price brought back to today. The loan is what makes the copy pay the same as the call in the low outcome: the shares\' low value minus the low call payoff, discounted.',
        fix: 'Loan = (delta × low price − low payoff) / (1 + risk-free rate).' },
      { id: 'loan-delta-pv-exercise', step: 'D4', wrong: `=D3*${E}/(1+${rf})`,
        why: 'You took the loan as delta times the discounted exercise price. The loan must make the copy pay the same as the call in the low outcome: delta times the LOW price minus the low payoff, discounted.',
        fix: 'Loan = (delta × low price − low payoff) / (1 + risk-free rate).' },
      { id: 'loan-prob-rate', step: 'D4', wrong: `=(D3*${Sd}-D2)/(1+${p})`,
        why: 'You discounted with the probability of the high price instead of the risk-free rate. A loan grows at the risk-free rate, so that is the rate to divide by.',
        fix: 'Loan = (delta × low price − low payoff) / (1 + risk-free rate).' },
      { id: 'loan-brackets', step: 'D4', wrong: `=(D3*${Sd}-D2)/1+${rf}`,
        why: 'Brackets are missing around (1 + risk-free rate), so the spreadsheet divided by 1 and then added the rate to the result.',
        fix: 'Put brackets around the bottom part: /(1 + risk-free rate).' },
      { id: 'loan-rate-whole', step: 'D4', wrong: `=(D3*${Sd}-D2)/(1+${rWhole})`,
        why: 'You typed the risk-free rate as a whole number (for example 4 instead of 4%). The rate must be a percent, so 1 + rate is just a little above 1.',
        fix: 'Point to the rate cell (or type it with %) inside /(1 + rate).' },
      { id: 'loan-backed-out', step: 'D4', wrong: `=D3*${S}-(${p}*D1+(1-${p})*D2)/(1+${rf})`,
        why: 'You backed the loan out of a call value found with the real probability. The copying portfolio does not use probabilities: the loan comes from the low outcome alone.',
        fix: 'Loan = (delta × low price − low payoff) / (1 + risk-free rate).' },
      // call value
      { id: 'call-real-prob', step: 'D5', wrong: `=(${p}*D1+(1-${p})*D2)/(1+${rf})`,
        why: 'You worked with the probability of the high price and then discounted with the risk-free rate. But the result is not certain, so the risk-free rate is too low for it. Use the copy instead: delta shares and a loan bring the same money as the call. So the call is worth what the copy costs today. You do not need the probability.',
        fix: 'Call value = delta × share price today − loan.' },
      { id: 'call-real-prob-nodisc', step: 'D5', wrong: `=${p}*D1+(1-${p})*D2`,
        why: 'You took the expected payoff in one year with the real probability, not discounted. The call is worth what its copy costs today: delta shares at today\'s price minus the loan.',
        fix: 'Call value = delta × share price today − loan.' },
      todayIn && { id: 'call-intrinsic', step: 'D5', wrong: `=MAX(${S}-${E},0)`,
        why: 'You gave the value of using the call right now (intrinsic value). The call runs for a year and the share can still rise, so its value comes from the copying portfolio.',
        fix: 'Call value = delta × share price today − loan.' },
      { id: 'call-no-loan', step: 'D5', wrong: `=D3*${S}`,
        why: 'You forgot to subtract the loan. Part of the shares is paid with borrowed money, so the call is worth only the share cost you pay yourself.',
        fix: 'Call value = delta × share price today − loan.' },
      { id: 'call-plus-loan', step: 'D5', wrong: `=D3*${S}+D4`,
        why: 'You added the loan. The borrowed money pays for part of the shares, so it lowers what you pay yourself: subtract it.',
        fix: 'Call value = delta × share price today − loan.' },
      { id: 'call-reversed', step: 'D5', wrong: `=D4-D3*${S}`,
        why: 'You subtracted the wrong way round, so the call came out negative. Start from the cost of the shares and take the loan off.',
        fix: 'Call value = delta × share price today − loan.' },
      { id: 'call-loan-twice', step: 'D5', wrong: `=D3*${S}-D4/(1+${rf})`,
        why: 'You discounted the loan a second time. The amount borrowed is already in today\'s money.',
        fix: 'Call value = delta × share price today − loan, with the loan as it is.' },
      { id: 'call-discounted', step: 'D5', wrong: `=(D3*${S}-D4)/(1+${rf})`,
        why: 'You discounted the call value. Today\'s share price and the loan are both amounts of today, so their difference is already today\'s value.',
        fix: 'Call value = delta × share price today − loan, with no extra discount.' },
      { id: 'call-grown', step: 'D5', wrong: `=(D3*${S}-D4)*(1+${rf})`,
        why: 'You grew the call value by one year of interest. The question asks for the value today, and the share price and the loan are already today\'s amounts.',
        fix: 'Call value = delta × share price today − loan, with no interest added.' },
      { id: 'call-delta-bracket', step: 'D5', wrong: `=D3*(${S}-D4)`,
        why: 'Your brackets multiply the loan by delta too. Delta is the number of shares; the loan is already a money amount and is subtracted as it is.',
        fix: 'Call value = delta × share price today − loan, with no brackets.' },
      { id: 'call-typed-delta', step: 'D5', wrong: `=${delta2}*${S}-D4`,
        why: 'You typed a rounded delta into the call formula instead of pointing to the delta cell, so the call value is a little off.',
        fix: 'Point to the delta cell: = delta cell × share price today − loan.' },
    ].filter(Boolean);
  },
  'real-option': function lib(ex, d, ref) {
    const S = d.at(/Value today/), E = d.at(/Purchase price/), T = d.at(/^Years$/), g = d.at(/Average yearly growth/);
    const sig = d.at(/Standard deviation/), r = d.at(/Risk-free rate/), ST = d.at(/expiry/);
    const num = (re) => parseFloat(String((ex.data.find((x) => re.test(String(x[0]))) || [])[1]));
    const nS = num(/Value today/), nE = num(/Purchase price/), nT = num(/^Years$/), nST = num(/expiry/), ng = num(/Average yearly growth/) / 100;
    const rWhole = num(/Risk-free rate/); // the rate as a student types it without the % sign (2.5 for 2.5%)
    const tNot1 = nT !== 1, inAtEnd = nST > nE;
    const BS = 'value today × N(d1) − purchase price × e^(−rate × years) × N(d2)';
    // mistakes in the discount factor, N(d1) or N(d2) are written into the option value (D6): many students put the
    // discount factor inside the price formula, and a wrong N cell often shows a number that another right cell shows too
    const val = (n1, n2, disc) => `=${S}*${n1}-${E}*${disc}*${n2}`;
    return [
      // d1
      { id: 'd1-ln-flipped', step: 'D1', wrong: `=(LN(${E}/${S})+(${r}+${sig}^2/2)*${T})/(${sig}*SQRT(${T}))`,
        why: 'You turned the ratio inside the log upside down. d1 starts with the log of the value today divided by the purchase price, so a property worth more than the price gives a positive start.',
        fix: 'd1 = (LN(value today / purchase price) + (rate + σ²/2) × years) / (σ × √years).' },
      { id: 'd1-minus', step: 'D1', wrong: `=(LN(${S}/${E})-(${r}+${sig}^2/2)*${T})/(${sig}*SQRT(${T}))`,
        why: 'You subtracted the (rate + half the variance) × years part. In d1 it is ADDED to the log of value over price.',
        fix: 'd1 = (LN(value today / purchase price) + (rate + σ²/2) × years) / (σ × √years).' },
      { id: 'd1-rate-whole', step: 'D1', wrong: `=(LN(${S}/${E})+(${rWhole}+${sig}^2/2)*${T})/(${sig}*SQRT(${T}))`,
        why: 'You typed the risk-free rate as a whole number (without the % sign). That makes d1 huge, so N(d1) and N(d2) become 1 and the option value is just value minus discounted price.',
        fix: 'Point to the rate cell, or type the rate with a % sign.' },
      { id: 'd1-growth', step: 'D1', wrong: `=(LN(${S}/${E})+(${g}+${sig}^2/2)*${T})/(${sig}*SQRT(${T}))`,
        why: 'You used the average growth of property values instead of the risk-free rate. Black-Scholes values the option by copying it with the property and a risk-free loan, so only the risk-free rate goes in; the expected growth does not.',
        fix: 'Put the risk-free rate in d1: (rate + σ²/2) × years.' },
      { id: 'd1-sigma-not-squared', step: 'D1', wrong: `=(LN(${S}/${E})+(${r}+${sig})*${T})/(${sig}*SQRT(${T}))`,
        why: 'You added the standard deviation itself. d1 needs HALF the variance: the standard deviation squared, divided by 2.',
        fix: 'Use (rate + σ^2/2) × years in d1.' },
      { id: 'd1-sigma-half', step: 'D1', wrong: `=(LN(${S}/${E})+(${r}+${sig}/2)*${T})/(${sig}*SQRT(${T}))`,
        why: 'You halved the standard deviation but did not square it. d1 needs half the VARIANCE, which is the standard deviation squared, divided by 2.',
        fix: 'Use (rate + σ^2/2) × years in d1.' },
      { id: 'd1-no-divide', step: 'D1', wrong: `=LN(${S}/${E})+(${r}+${sig}^2/2)*${T}`,
        why: 'You forgot to divide by the standard deviation times the square root of the years. Without it d1 is not measured in standard deviations, so N(d1) is wrong.',
        fix: 'd1 = (LN(value / price) + (rate + σ²/2) × years) / (σ × √years), with brackets around top and bottom.' },
      tNot1 && { id: 'd1-no-sqrt', step: 'D1', wrong: `=(LN(${S}/${E})+(${r}+${sig}^2/2)*${T})/(${sig}*${T})`,
        why: 'You divided by the standard deviation times the years. Uncertainty grows with the SQUARE ROOT of time, so the bottom part is σ × √years.',
        fix: 'Divide by σ × SQRT(years).' },
      { id: 'd1-expiry-value', step: 'D1', wrong: `=(LN(${ST}/${E})+(${r}+${sig}^2/2)*${T})/(${sig}*SQRT(${T}))`,
        why: 'You used the value at expiry in d1. That value is only known later (it is for part b); the option is priced today with the value today.',
        fix: 'Use the value today in LN(value today / purchase price).' },
      // d2
      { id: 'd2-plus', step: 'D2', wrong: `=D1+${sig}*SQRT(${T})`,
        why: 'You added σ × √years to d1. d2 is d1 MINUS σ × √years, so d2 is always smaller than d1.',
        fix: 'd2 = d1 − σ × √years.' },
      tNot1 && { id: 'd2-no-sqrt', step: 'D2', wrong: `=D1-${sig}*${T}`,
        why: 'You took off σ × years. It must be σ × the SQUARE ROOT of the years, because uncertainty grows with the square root of time.',
        fix: 'd2 = d1 − σ × SQRT(years).' },
      // N(d1), N(d2): written into the option value
      { id: 'n-d1-twice', step: 'D6', wrong: val('D3', 'D3', 'D5'),
        why: 'Your option value uses N(d1) in both terms. Either d2 was never worked out (d2 = d1), or N(d2) was taken from d1. d2 is d1 minus σ × √years, and the purchase price goes with N(d2).',
        fix: `d2 = d1 − σ × √years, N(d2) = NORMSDIST(d2); option value = ${BS}.` },
      { id: 'n-skipped', step: 'D6', wrong: val('D1', 'D2', 'D5'),
        why: 'You used d1 and d2 themselves in the price formula. They first have to be turned into probabilities with NORMSDIST; only those values (between 0 and 1) go into the formula.',
        fix: 'N(d1) = NORMSDIST(d1) and N(d2) = NORMSDIST(d2), and use those in the option value.' },
      { id: 'n-negative', step: 'D6', wrong: val('NORMSDIST(-D1)', 'NORMSDIST(-D2)', 'D5'),
        why: 'You used N(−d1) and N(−d2). Those belong to the put formula; the option to buy is a call, which uses N(d1) and N(d2).',
        fix: 'N(d1) = NORMSDIST(d1) and N(d2) = NORMSDIST(d2).' },
      { id: 'n-swapped', step: 'D6', wrong: val('D4', 'D3', 'D5'),
        why: 'You swapped N(d1) and N(d2). The value today goes with N(d1), and the discounted purchase price goes with N(d2).',
        fix: `Option value = ${BS}.` },
      // discount factor: written into the option value
      { id: 'disc-plus', step: 'D6', wrong: val('D3', 'D4', `EXP(${r}*${T})`),
        why: 'You wrote e^(+rate × years). That grows the purchase price into the future; to bring it back to today the power must be negative.',
        fix: 'Discount factor = EXP(−rate × years).' },
      { id: 'disc-growth', step: 'D6', wrong: val('D3', 'D4', `EXP(-${g}*${T})`),
        why: 'You discounted the purchase price with the average growth of property values. In Black-Scholes it is discounted at the risk-free rate.',
        fix: 'Discount factor = EXP(−risk-free rate × years).' },
      { id: 'disc-months', step: 'D6', wrong: val('D3', 'D4', `EXP(-${r}*${T}*12)`),
        why: 'You counted the time in months when discounting. The rate is per year, so the time must be in years.',
        fix: 'Discount factor = EXP(−rate × years).' },
      { id: 'disc-rate-whole', step: 'D6', wrong: val('D3', 'D4', `EXP(-${rWhole}*${T})`),
        why: 'You typed the risk-free rate as a whole number (without the % sign) in the discount factor, so it is almost 0 and the purchase price nearly disappears from the formula.',
        fix: 'Point to the rate cell, or type the rate with a % sign.' },
      { id: 'disc-yearly', step: 'D6', wrong: val('D3', 'D4', `1/(1+${r})^${T}`),
        why: 'You discounted with yearly compounding. The question says the rate is continuously compounded, so the discount factor is e to the power of minus rate times years.',
        fix: 'Discount factor = EXP(−rate × years).' },
      // option value
      { id: 'val-plus', step: 'D6', wrong: `=${S}*D3+${E}*D5*D4`,
        why: 'You added the two terms. The purchase price is money the buyer pays, so its part is SUBTRACTED.',
        fix: `Option value = ${BS}.` },
      { id: 'val-no-nd2', step: 'D6', wrong: `=${S}*D3-${E}*D5`,
        why: 'You left out N(d2). The price is paid only when the option is used, so the discounted price must be multiplied by N(d2).',
        fix: `Option value = ${BS}.` },
      { id: 'val-no-disc', step: 'D6', wrong: `=${S}*D3-${E}*D4`,
        why: 'You did not discount the purchase price. It is paid at expiry, so it must be brought back to today with e^(−rate × years).',
        fix: `Option value = ${BS}.` },
      { id: 'val-disc-wrong-term', step: 'D6', wrong: `=${S}*D5*D3-${E}*D4`,
        why: 'You discounted the value today instead of the purchase price. The value today is already in today\'s money; it is the price, paid later, that must be discounted.',
        fix: `Option value = ${BS}.` },
      { id: 'val-disc-twice', step: 'D6', wrong: `=(${S}*D3-${E}*D5*D4)*D5`,
        why: 'You discounted the whole option value again. Black-Scholes already gives a value for today; only the purchase price is discounted, once.',
        fix: `Option value = ${BS}, with nothing more.` },
      { id: 'val-nd1-twice', step: 'D6', wrong: `=${S}*D3*D3-${E}*D5*D4`,
        why: 'You multiplied the value today by N(d1) twice. It is multiplied by N(d1) only once.',
        fix: `Option value = ${BS}.` },
      { id: 'val-expiry-value', step: 'D6', wrong: `=${ST}*D3-${E}*D5*D4`,
        why: 'You used the value at expiry in the price formula. That value is only for part b; the option is priced today with the value today.',
        fix: `Option value = ${BS}.` },
      { id: 'val-put', step: 'D6', wrong: `=${E}*D5*NORMSDIST(-D2)-${S}*NORMSDIST(-D1)`,
        why: 'You used the put formula. A put is the right to SELL; this option is the right to BUY the property, which is a call.',
        fix: `Option value = ${BS}.` },
      { id: 'val-npv', step: 'D6', wrong: `=${S}-${E}*D5`,
        why: 'Your option value is the value today minus the discounted price, as if the property must be bought for sure. An option does not have to be used, so the formula needs N(d1) and N(d2). (The same number comes out when d1 is huge, for example when the rate is typed without the % sign, because then N(d1) and N(d2) are 1.)',
        fix: `Option value = ${BS}, with the rate typed as a percent.` },
      { id: 'val-intrinsic', step: 'D6', wrong: `=MAX(${S}-${E},0)`,
        why: nS > nE
          ? 'You gave the value of using the option right now (value today minus price). The option still has time to run and property values move, so it is worth more than that; Black-Scholes measures this.'
          : 'Your option value is 0. You looked at one price of the property only, and with that price the option brings nothing. But the value of the property can still rise above the purchase price before the option ends. This chance is worth money, so the option is worth more than 0. How much depends on the standard deviation: the bigger the ups and downs, the bigger the chance. That is why you need d1 and d2. (A 0 also comes out when the formula points to empty cells for N(d1) and N(d2).)',
        fix: `Option value = ${BS}.` },
      nS * (1 + ng) ** nT > nE && { id: 'val-grow-nodisc', step: 'D6', wrong: `=MAX(${S}*(1+${g})^${T}-${E},0)`,
        why: 'You grew the value at the average growth rate and took the payoff, without discounting it. Black-Scholes does not use the expected growth, and the result must be in today\'s money.',
        fix: `Option value = ${BS}.` },
      nS * (1 + ng) ** nT > nE && { id: 'val-grow-disc', step: 'D6', wrong: `=D5*MAX(${S}*(1+${g})^${T}-${E},0)`,
        why: 'You grew the value at the average growth rate and discounted that one payoff. This ignores the spread of possible values (the standard deviation), which is what gives an option its value; Black-Scholes is needed.',
        fix: `Option value = ${BS}.` },
      // payoff and profit (many students write the payoff inside the profit cell, so these are checked at the profit)
      inAtEnd && nST > nS && { id: 'pay-value-today', step: 'D8', wrong: `=MAX(${ST}-${S},0)-D6`,
        why: 'For the payoff you subtracted the value today. At expiry the buyer pays the purchase price written in the option, so the payoff is the value at expiry minus that price.',
        fix: 'Profit = MAX(value at expiry − purchase price, 0) − option value from part (a).' },
      inAtEnd && { id: 'pay-grown', step: 'D8', wrong: `=MAX(${ST}*(1+${g})-${E},0)-D6`,
        why: 'You grew the value at expiry once more. It is already the value on the day the option is used.',
        fix: 'Profit = MAX(value at expiry − purchase price, 0) − option value from part (a).' },
      !inAtEnd && { id: 'pay-no-floor', step: 'D8', wrong: `=${ST}-${E}-D6`,
        why: 'Your payoff is negative: you forgot the floor at zero. When the property is worth less than the purchase price, nobody uses the option, so the payoff is 0 and the loss is only the option price.',
        fix: 'Profit = MAX(value at expiry − purchase price, 0) − option value from part (a).' },
      { id: 'profit-no-price', step: 'D8', wrong: '=D7',
        why: 'You forgot the price paid for the option. Profit is what the option pays at expiry minus what it cost today.',
        fix: 'Profit = payoff at expiry − option value from part (a).' },
      inAtEnd && { id: 'profit-disc-payoff', step: 'D8', wrong: '=D7*D5-D6',
        why: 'You discounted the payoff. The question asks for the profit at expiry, as the simple difference between the payoff and the price paid.',
        fix: 'Profit = payoff at expiry − option value from part (a).' },
      { id: 'profit-grow-price', step: 'D8', wrong: `=D7-D6*EXP(${r}*${T})`,
        why: 'You grew the option price with interest. The question asks only for payoff minus the price paid, without interest.',
        fix: 'Profit = payoff at expiry − option value from part (a).' },
      { id: 'profit-price-twice', step: 'D8', wrong: '=D7-2*D6',
        why: 'You subtracted the option price twice. It was paid once.',
        fix: 'Profit = payoff at expiry − option value from part (a).' },
      { id: 'profit-reversed', step: 'D8', wrong: '=D6-D7',
        why: 'You subtracted the wrong way round. Profit is what you get (the payoff) minus what you paid (the option price).',
        fix: 'Profit = payoff at expiry − option value from part (a).' },
    ].filter(Boolean);
  },

  'black-scholes': function lib(ex, d, ref) {
    const S = d.at(/Share price/), E = d.at(/Exercise price/), rf = d.at(/Risk-free rate/), sig = d.at(/Standard deviation/);
    const days = d.has(/Days to expiry/), N = days ? d.at(/Days to expiry/) : d.at(/Months to expiry/);
    const num = (re) => parseFloat(String((ex.data.find((x) => re.test(String(x[0]))) || [])[1]));
    const nS = num(/Share price/), nE = num(/Exercise price/), rWhole = num(/Risk-free rate/); // rate as typed without %
    const per = days ? 365 : 12, unit = days ? 'days' : 'months';
    const d1 = (T, sq = `SQRT(${T})`) => `(LN(${S}/${E})+(${rf}+${sig}^2/2)*${T})/(${sig}*${sq})`;
    // a wrong time to expiry: the student may have a time cell or may write the time into d1, so the mistake is
    // checked at d1 (the time cell D1 is changed with it)
    const time = (id, T, why, fix) => ({ id, step: 'D2', wrong: `=${d1(T)}`, over: { D1: `=${T}`, D2: ref.cells.D2 }, why, fix });
    const call = (n1, n2, disc) => `=${S}*${n1}-${E}*${disc}*${n2}`;
    const BS = 'share price × N(d1) − exercise price × e^(−rT) × N(d2)';
    const D1F = 'd1 = (LN(S/E) + (r + σ²/2) × T) / (σ × √T)';
    const PAR = 'Put = call + exercise price × e^(−rT) − share price.';
    const callIn = nS > nE;
    const tY = num(/Days to expiry|Months to expiry/) / per; // time in years
    const tNot1 = Math.abs(tY - 1) > 1e-9;
    // with 3 months (T = 0.25) taking σ × √T off twice is the same number as taking off σ alone
    const twiceIsSigma = Math.abs(2 * Math.sqrt(tY) - 1) < 1e-9;
    return [
      // time to expiry
      time('t-not-years', N,
        `You used the ${unit} as if they were years. The rate and the standard deviation are per year, so the time must be in years too.`,
        `T = ${unit} / ${per}, and use that T in d1, d2 and the discount factor.`),
      days && time('t-days-12', `${N}/12`,
        'You divided the days by 12, as if they were months. Days are turned into years by dividing by 365.',
        'T = days / 365.'),
      days && time('t-days-360', `${N}/360`,
        'You divided the days by 360. In this course a year has 365 days, so T = days / 365.',
        'T = days / 365.'),
      // d1
      { id: 'd1-ln-flipped', step: 'D2', wrong: `=(LN(${E}/${S})+(${rf}+${sig}^2/2)*D1)/(${sig}*SQRT(D1))`,
        why: 'You turned the ratio inside the log upside down. d1 starts with the log of the share price divided by the exercise price.',
        fix: D1F + '.' },
      { id: 'd1-log10', step: 'D2', wrong: `=(LOG(${S}/${E})+(${rf}+${sig}^2/2)*D1)/(${sig}*SQRT(D1))`,
        why: 'You used LOG, which is the base-10 logarithm. Black-Scholes needs the natural logarithm, LN.',
        fix: 'Use LN(share price / exercise price) in d1.' },
      { id: 'd1-difference', step: 'D2', wrong: `=(${S}-${E})/(${sig}*SQRT(D1))`,
        why: 'You used the difference share price minus exercise price. d1 needs the natural log of their RATIO, and the (r + σ²/2) × T part too.',
        fix: D1F + '.' },
      { id: 'd1-minus', step: 'D2', wrong: `=(LN(${S}/${E})-(${rf}+${sig}^2/2)*D1)/(${sig}*SQRT(D1))`,
        why: 'You subtracted the (r + σ²/2) × T part. In d1 it is ADDED to the log of share price over exercise price.',
        fix: D1F + '.' },
      { id: 'd1-no-half', step: 'D2', wrong: `=(LN(${S}/${E})+(${rf}+${sig}^2)*D1)/(${sig}*SQRT(D1))`,
        why: 'You forgot to halve the variance. d1 adds the rate plus HALF the variance: σ² / 2.',
        fix: 'Use (r + σ^2/2) × T in d1.' },
      { id: 'd1-no-variance', step: 'D2', wrong: `=(LN(${S}/${E})+${rf}*D1)/(${sig}*SQRT(D1))`,
        why: 'You left out the half-variance part. d1 adds (r + σ²/2) × T, not only r × T.',
        fix: 'Use (r + σ^2/2) × T in d1.' },
      { id: 'd1-no-rate', step: 'D2', wrong: `=(LN(${S}/${E})+${sig}^2/2*D1)/(${sig}*SQRT(D1))`,
        why: 'You left the risk-free rate out of d1. The part added to the log is (r + σ²/2) × T.',
        fix: 'Use (r + σ^2/2) × T in d1.' },
      { id: 'd1-sigma-half', step: 'D2', wrong: `=(LN(${S}/${E})+(${rf}+${sig}/2)*D1)/(${sig}*SQRT(D1))`,
        why: 'You halved the standard deviation but did not square it. d1 needs half the VARIANCE, which is the standard deviation squared, divided by 2.',
        fix: 'Use (r + σ^2/2) × T in d1.' },
      { id: 'd1-drift-no-t', step: 'D2', wrong: `=(LN(${S}/${E})+${rf}+${sig}^2/2)/(${sig}*SQRT(D1))`,
        why: 'You did not multiply (r + σ²/2) by the time. Those are yearly numbers, so they must be multiplied by T in years; without brackets and × T the whole year is added.',
        fix: 'Write (r + σ^2/2) × T, with brackets around r + σ^2/2.' },
      { id: 'd1-brackets', step: 'D2', wrong: `=LN(${S}/${E})+(${rf}+${sig}^2/2)*D1/(${sig}*SQRT(D1))`,
        why: 'Brackets are missing around the top part, so only the (r + σ²/2) × T part is divided by σ × √T. The log must be divided too.',
        fix: 'Put brackets around the whole top: (LN(S/E) + (r + σ²/2) × T) / (σ × √T).' },
      { id: 'd1-sigma-squared-below', step: 'D2', wrong: `=(LN(${S}/${E})+(${rf}+${sig}^2/2)*D1)/(${sig}^2*SQRT(D1))`,
        why: 'You divided by the variance (σ squared) times √T. The bottom of d1 is the standard deviation itself times √T.',
        fix: 'Divide by σ × SQRT(T).' },
      tNot1 && { id: 'd1-no-sqrt', step: 'D2', wrong: `=(LN(${S}/${E})+(${rf}+${sig}^2/2)*D1)/(${sig}*D1)`,
        why: 'You divided by σ × T. Uncertainty grows with the SQUARE ROOT of time, so the bottom of d1 is σ × √T.',
        fix: 'Divide by σ × SQRT(T).' },
      { id: 'd1-sqrt-raw', step: 'D2', wrong: `=(LN(${S}/${E})+(${rf}+${sig}^2/2)*D1)/(${sig}*SQRT(${N}))`,
        why: `Under the square root you used the ${unit}, not the time in years. Every T in d1 must be the same time in years.`,
        fix: 'Divide by σ × SQRT(T), with T in years.' },
      { id: 'd1-sqrt-first', step: 'D2', wrong: `=(LN(${S}/${E})+(${rf}+${sig}^2/2)*D1)/(${sig}*SQRT(${N})/${per})`,
        why: `You took the square root of the ${unit} and then divided by ${per}. First turn the time into years, then take the square root: √(${unit} / ${per}).`,
        fix: `√T = SQRT(${unit} / ${per}).` },
      { id: 'd1-rate-whole', step: 'D2', wrong: `=(LN(${S}/${E})+(${rWhole}+${sig}^2/2)*D1)/(${sig}*SQRT(D1))`,
        why: 'You typed the risk-free rate as a whole number (without the % sign), so d1 is far too big.',
        fix: 'Point to the rate cell, or type the rate with a % sign.' },
      { id: 'd1-rate-below', step: 'D2', wrong: `=(LN(${S}/${E})+(${rf}+${sig}^2/2)*D1)/(${rf}*SQRT(D1))`,
        why: 'You divided by the risk-free rate times √T. The bottom of d1 is the STANDARD DEVIATION times √T.',
        fix: 'Divide by σ × SQRT(T).' },
      { id: 'd1-rounded', step: 'D2', wrong: `=ROUND(${d1('D1')},1)`,
        why: 'You rounded d1 to one decimal. d2, N(d1) and the call are built on d1, so the rounding error goes into every later answer.',
        fix: 'Keep d1 unrounded; only round what you show.' },
      // d2
      { id: 'd2-plus', step: 'D3', wrong: `=D2+${sig}*SQRT(D1)`,
        why: 'You added σ × √T to d1. d2 is d1 MINUS σ × √T, so d2 is always smaller than d1.',
        fix: 'd2 = d1 − σ × √T.' },
      { id: 'd2-sigma-only', step: 'D3', wrong: `=D2-${sig}`,
        why: twiceIsSigma
          ? 'You took off too much from d1: either σ alone (without the square root of the time) or σ × √T twice; here both give the same number. d2 is d1 minus σ × √T, once.'
          : 'You took off σ alone. d2 is d1 minus σ times the square root of the time in years.',
        fix: 'd2 = d1 − σ × √T.' },
      tNot1 && { id: 'd2-no-sqrt', step: 'D3', wrong: `=D2-${sig}*D1`,
        why: 'You took off σ × T. It must be σ × the SQUARE ROOT of T, because uncertainty grows with the square root of time.',
        fix: 'd2 = d1 − σ × SQRT(T).' },
      { id: 'd2-sqrt-raw', step: 'D3', wrong: `=D2-${sig}*SQRT(${N})`,
        why: `Under the square root you used the ${unit}, not the time in years.`,
        fix: 'd2 = d1 − σ × SQRT(T), with T in years.' },
      !twiceIsSigma && { id: 'd2-twice', step: 'D3', wrong: `=D2-2*${sig}*SQRT(D1)`,
        why: 'You took σ × √T off d1 twice. It is taken off once.',
        fix: 'd2 = d1 − σ × √T.' },
      { id: 'd2-from-n', step: 'D3', wrong: `=NORMSDIST(D2)-${sig}*SQRT(D1)`,
        why: 'You started d2 from N(d1) instead of from d1. d2 is worked out from d1 itself; NORMSDIST comes afterwards.',
        fix: 'd2 = d1 − σ × √T.' },
      // N(d1), N(d2): checked in the call, because a wrong N cell often shows a number that another right cell shows too
      { id: 'n-d1-twice', step: 'D7', wrong: call('D4', 'D4', 'D6'),
        why: 'Your call uses N(d1) in both terms. Either d2 was never worked out (d2 = d1) or N(d2) was taken from d1. d2 is d1 minus σ × √T, and the exercise price goes with N(d2).',
        fix: `d2 = d1 − σ × √T, N(d2) = NORMSDIST(d2); call = ${BS}.` },
      { id: 'n-d2-twice', step: 'D7', wrong: call('D5', 'D5', 'D6'),
        why: 'You used N(d2) in the first term too. The share price goes with N(d1), and the exercise price with N(d2).',
        fix: `Call = ${BS}.` },
      { id: 'n-swapped', step: 'D7', wrong: call('D5', 'D4', 'D6'),
        why: 'You swapped N(d1) and N(d2). The share price goes with N(d1), and the discounted exercise price with N(d2).',
        fix: `Call = ${BS}.` },
      { id: 'n-skipped', step: 'D7', wrong: call('D2', 'D3', 'D6'),
        why: 'You used d1 and d2 themselves in the call. They first have to be turned into probabilities with NORMSDIST; only those values (between 0 and 1) go into the formula.',
        fix: 'Use NORMSDIST(d1) and NORMSDIST(d2) in the call.' },
      // N(−d1) and N(−d2) in the call give exactly minus the put, the same number as a put rearranged the wrong way round,
      // so that mistake is left to put-reversed
      { id: 'n-neg-d1', step: 'D7', wrong: call('NORMSDIST(-D2)', 'D5', 'D6'),
        why: 'You put a minus sign in front of d1 in the first term. The call uses N(d1), not N(−d1).',
        fix: `Call = ${BS}.` },
      // discount factor and the call
      { id: 'call-no-disc', step: 'D7', wrong: call('D4', 'D5', '1'),
        why: 'You did not discount the exercise price. It is paid at expiry, so it must be brought back to today with e^(−rT).',
        fix: `Call = ${BS}.` },
      { id: 'disc-yearly', step: 'D7', wrong: call('D4', 'D5', `1/(1+${rf})`),
        why: 'You discounted the exercise price for one whole year with 1 + r. The option runs for T years only, and the rate is continuously compounded, so the factor is e^(−r × T).',
        fix: 'Discount factor = EXP(−r × T).' },
      { id: 'disc-plus', step: 'D7', wrong: call('D4', 'D5', `EXP(${rf}*D1)`),
        why: 'You wrote e^(+r × T). That grows the exercise price into the future; to bring it back to today the power must be negative.',
        fix: 'Discount factor = EXP(−r × T).' },
      { id: 'disc-raw-time', step: 'D7', wrong: call('D4', 'D5', `EXP(-${rf}*${N})`),
        why: `In the discount factor you used the ${unit} as years. The rate is per year, so use T in years.`,
        fix: 'Discount factor = EXP(−r × T), with T in years.' },
      { id: 'disc-sigma', step: 'D7', wrong: call('D4', 'D5', `EXP(-${sig}*D1)`),
        why: 'You discounted with the standard deviation. The exercise price is discounted with the risk-free rate.',
        fix: 'Discount factor = EXP(−r × T).' },
      { id: 'disc-rate-whole', step: 'D7', wrong: call('D4', 'D5', `EXP(-${rWhole}*D1)`),
        why: 'You typed the risk-free rate as a whole number (without the % sign) in the discount factor, so the exercise price is discounted far too much.',
        fix: 'Point to the rate cell, or type the rate with a % sign.' },
      { id: 'call-plus', step: 'D7', wrong: `=${S}*D4+${E}*D6*D5`,
        why: 'You added the two terms. The exercise price is money the holder pays, so its part is SUBTRACTED.',
        fix: `Call = ${BS}.` },
      { id: 'call-no-nd2', step: 'D7', wrong: `=${S}*D4-${E}*D6`,
        why: 'You left out N(d2). The exercise price is paid only if the call is used, so the discounted price must be multiplied by N(d2).',
        fix: `Call = ${BS}.` },
      { id: 'call-nd1-twice', step: 'D7', wrong: `=${S}*D4*D4-${E}*D6*D5`,
        why: 'You multiplied the share price by N(d1) twice. It is multiplied by N(d1) once.',
        fix: `Call = ${BS}.` },
      { id: 'call-share-in-second', step: 'D7', wrong: `=${S}*D4-${S}*D6*D5`,
        why: 'In the second term you used the share price. That term is the discounted EXERCISE price times N(d2).',
        fix: `Call = ${BS}.` },
      { id: 'call-exercise-in-first', step: 'D7', wrong: `=${E}*D4-${E}*D6*D5`,
        why: 'In the first term you used the exercise price. That term is the SHARE price times N(d1).',
        fix: `Call = ${BS}.` },
      { id: 'call-disc-share-too', step: 'D7', wrong: `=${S}*D6*D4-${E}*D6*D5`,
        why: 'You discounted the share price as well. The share price is already today\'s value; only the exercise price, paid later, is discounted.',
        fix: `Call = ${BS}.` },
      { id: 'call-disc-share-instead', step: 'D7', wrong: `=${S}*D6*D4-${E}*D5`,
        why: 'You discounted the share price instead of the exercise price. The share price is already today\'s value; it is the exercise price, paid later, that must be discounted.',
        fix: `Call = ${BS}.` },
      { id: 'call-disc-twice', step: 'D7', wrong: `=(${S}*D4-${E}*D6*D5)*D6`,
        why: 'You discounted the whole call again. Black-Scholes already gives today\'s value; only the exercise price is discounted, once.',
        fix: `Call = ${BS}, with nothing more.` },
      { id: 'call-put-formula', step: 'D7', wrong: `=${E}*D6*NORMSDIST(-D3)-${S}*NORMSDIST(-D2)`,
        why: 'You used the put formula for the call. A put is the right to SELL; the call is the right to BUY and has its own formula.',
        fix: `Call = ${BS}.` },
      { id: 'call-rule-of-thumb', step: 'D7', wrong: `=0.4*${sig}*${S}*SQRT(D1)`,
        why: 'You used the rough rule 0.4 × σ × S × √T. That is only a quick guess for an at-the-money option; the question asks for the Black-Scholes value.',
        fix: `Call = ${BS}.` },
      callIn && { id: 'call-intrinsic', step: 'D7', wrong: `=MAX(${S}-${E},0)`,
        why: 'You gave the value of using the call right now (share price minus exercise price). The call still has time to run and the share can rise further, so it is worth more; Black-Scholes measures this.',
        fix: `Call = ${BS}.` },
      { id: 'call-intrinsic-disc', step: 'D7', wrong: `=MAX(${S}-${E}*D6,0)`,
        why: callIn
          ? 'You took the share price minus the discounted exercise price as the call value. That ignores that the share can also fall below the exercise price, which the call protects against; Black-Scholes measures this with N(d1) and N(d2).'
          : 'Your call value is 0: the share price minus the (discounted) exercise price, with a floor at 0. But the call still has time to run and the share can rise above the exercise price, so it is worth more than 0.',
        fix: `Call = ${BS}.` },
      // put from put-call parity
      { id: 'put-no-share', step: 'D8', wrong: `=D7+${E}*D6`,
        why: 'You forgot to subtract the share price. Put-call parity: put = call + discounted exercise price − share price.',
        fix: PAR },
      { id: 'put-no-call', step: 'D8', wrong: `=${E}*D6-${S}`,
        why: 'You forgot to add the call. Put-call parity: put = call + discounted exercise price − share price.',
        fix: PAR },
      { id: 'put-no-disc', step: 'D8', wrong: `=D7+${E}-${S}`,
        why: 'You did not discount the exercise price. It is paid at expiry, so in today\'s parity it appears as exercise price × e^(−rT).',
        fix: PAR },
      { id: 'put-yearly', step: 'D8', wrong: `=D7+${E}/(1+${rf})-${S}`,
        why: 'You discounted the exercise price for one whole year with 1 + r. The option runs for T years only, and the rate is continuously compounded, so use e^(−r × T).',
        fix: PAR },
      { id: 'put-disc-twice', step: 'D8', wrong: `=D7+${E}*D6*D6-${S}`,
        why: 'You discounted the exercise price twice. It is discounted once, with e^(−rT).',
        fix: PAR },
      { id: 'put-disc-share', step: 'D8', wrong: `=D7+${E}-${S}*D6`,
        why: 'You discounted the share price instead of the exercise price. The share price is already today\'s value; the exercise price is paid later.',
        fix: PAR },
      { id: 'put-swap', step: 'D8', wrong: `=D7+${S}*D6-${E}`,
        why: 'You swapped the share price and the exercise price. It is the EXERCISE price that is discounted and added, and the share price that is subtracted.',
        fix: PAR },
      { id: 'put-sign', step: 'D8', wrong: `=D7-${E}*D6+${S}`,
        why: 'You switched the signs: you subtracted the discounted exercise price and added the share price. It is the other way round.',
        fix: PAR },
      { id: 'put-reversed', step: 'D8', wrong: `=${S}-${E}*D6-D7`,
        why: 'You rearranged the parity the wrong way round, which gives minus the put. From call + discounted exercise price = put + share price, the put is call + discounted exercise price − share price.',
        fix: PAR },
      { id: 'put-raw-time', step: 'D8', wrong: `=D7+${E}*EXP(-${rf}*${N})-${S}`,
        why: `In the discount factor you used the ${unit} as years. The rate is per year, so use T in years.`,
        fix: PAR },
      { id: 'put-n-no-minus', step: 'D8', wrong: `=${E}*D6*D5-${S}*D4`,
        why: 'You wrote the put formula without the minus signs inside N, which gives minus the call. The put formula uses N(−d2) and N(−d1).',
        fix: 'Put = exercise price × e^(−rT) × N(−d2) − share price × N(−d1), or use put-call parity.' },
      { id: 'put-n-d2-both', step: 'D8', wrong: `=${E}*D6*(1-D5)-${S}*(1-D5)`,
        why: 'Your put formula uses N(−d2) in both terms. The share price goes with N(−d1) = 1 − N(d1).',
        fix: 'Put = exercise price × e^(−rT) × (1 − N(d2)) − share price × (1 − N(d1)).' },
      !callIn && { id: 'put-intrinsic', step: 'D8', wrong: `=MAX(${E}-${S},0)`,
        why: 'You gave the value of using the put right now (exercise price minus share price). The put still has time to run, so its value comes from the Black-Scholes call and put-call parity.',
        fix: PAR },
    ].filter(Boolean);
  },
  // BEGIN executive-options
  'executive-options': function lib(ex, d, ref) {
    const S = d.at(/Share price/), E = d.at(/Exercise price/), T = d.at(/Years/), r = d.at(/Risk-free/), v = d.at(/Variance/), N = d.at(/Number of options/);
    const d1 = (sd, drift, den) => `=(LN(${S}/${E})+${drift})/(${den || `${sd}*SQRT(${T})`})`;
    const value = `=${S}*D4-${E}*D6*D5`;
    const vd1 = `((LN(${S}/${E})+(${r}+${v}^2/2)*${T})/(${v}*SQRT(${T})))`; // d1 with the variance used as sigma
    const L = [
      // D1: standard deviation
      { id: 'variance-as-sd', step: 'D1', wrong: `=${v}`,
        why: 'You used the variance as if it were the standard deviation. The formula needs the standard deviation (sigma), and the variance is sigma squared, so you must take its square root first.',
        fix: 'Standard deviation = SQRT(variance).' },
      { id: 'variance-div100', step: 'D1', wrong: `=SQRT(${v}/100)`,
        why: 'You divided the variance by 100, as if it were a percentage. The variance is already given as a decimal number, so use it as it is.',
        fix: 'Standard deviation = SQRT(variance), without dividing.' },
      { id: 'variance-squared', step: 'D1', wrong: `=${v}^2`,
        why: 'You squared the variance. The variance is already the standard deviation squared, so to get the standard deviation you take the square root, not the square.',
        fix: 'Standard deviation = SQRT(variance).' },
      // D2: d1
      { id: 'd1-bracket-denominator', step: 'D2', wrong: `=(LN(${S}/${E})+(${r}+D1^2/2)*${T})/D1*SQRT(${T})`,
        why: 'A bracket is missing around the bottom of the fraction. Without it, the spreadsheet divides by the standard deviation and then MULTIPLIES by the square root of the years.',
        fix: 'Put the whole bottom in a bracket: /(standard deviation*SQRT(years)).' },
      { id: 'd1-sigma-not-squared', step: 'D2', wrong: d1('D1', `(${r}+D1/2)*${T}`),
        why: 'In the top of d1 you used half the standard deviation. The formula uses half the VARIANCE, which is the standard deviation squared.',
        fix: 'Use (risk-free rate + standard deviation^2/2) × years in the top.' },
      { id: 'd1-no-half', step: 'D2', wrong: d1('D1', `(${r}+D1^2)*${T}`),
        why: 'You forgot to halve the variance in the top of d1. The formula adds HALF the variance to the risk-free rate.',
        fix: 'Use (risk-free rate + standard deviation^2/2) × years in the top.' },
      { id: 'd1-drift-no-years', step: 'D2', wrong: d1('D1', `(${r}+D1^2/2)`),
        why: 'You did not multiply (risk-free rate + half the variance) by the years. The rate and the variance are per year, and the option runs for several years.',
        fix: 'Multiply (risk-free rate + standard deviation^2/2) by the years.' },
      { id: 'd1-years-not-sqrt', step: 'D2', wrong: d1('D1', `(${r}+D1^2/2)*${T}`, `D1*${T}`),
        why: 'In the bottom of d1 you used the years themselves. Uncertainty grows with the SQUARE ROOT of time, so the bottom is the standard deviation times the square root of the years.',
        fix: 'Bottom of d1: standard deviation × SQRT(years).' },
      { id: 'd1-months', step: 'D2', wrong: d1('D1', `(${r}+D1^2/2)*${T}*12`),
        why: 'You turned the years into months in the top of d1. The rate and the variance are per year, so the time must be in years everywhere.',
        fix: 'Use the number of years as it is.' },
      { id: 'd1-rate-whole', step: 'D2', wrong: d1('D1', `(${r}*100+D1^2/2)*${T}`),
        why: 'You typed the risk-free rate as a whole number (for example 4.5 instead of 4.5%). In the formula the rate must be a decimal (0.045), or a cell formatted as a percentage.',
        fix: 'Point to the rate cell, or type it with a % sign.' },
      { id: 'd1-no-ln', step: 'D2', wrong: `=(${S}/${E}+(${r}+D1^2/2)*${T})/(D1*SQRT(${T}))`,
        why: 'You left out the natural log (LN) of share price over exercise price. The formula needs LN of the ratio, not the ratio itself.',
        fix: 'Start the top with LN(share price/exercise price).' },
      // D3: d2
      { id: 'd2-equals-d1', step: 'D3', wrong: '=D2',
        why: 'You set d2 equal to d1. d2 is smaller: it is d1 minus the standard deviation times the square root of the years.',
        fix: 'd2 = d1 − standard deviation × SQRT(years).' },
      { id: 'd2-no-sqrt', step: 'D3', wrong: '=D2-D1',
        why: 'You subtracted only the standard deviation. You must subtract the standard deviation times the square root of the years, the same as the bottom of d1.',
        fix: 'd2 = d1 − standard deviation × SQRT(years).' },
      { id: 'd2-years-not-sqrt', step: 'D3', wrong: `=D2-D1*${T}`,
        why: 'You multiplied the standard deviation by the years. It must be multiplied by the square root of the years.',
        fix: 'd2 = d1 − standard deviation × SQRT(years).' },
      { id: 'd2-plus', step: 'D3', wrong: `=D2+D1*SQRT(${T})`,
        why: 'You added instead of subtracting. d2 is d1 MINUS the standard deviation times the square root of the years.',
        fix: 'd2 = d1 − standard deviation × SQRT(years).' },
      // D4 / D5: normal probabilities
      { id: 'nd1-minus', step: 'D4', wrong: '=NORMSDIST(-D2)',
        why: 'You put a minus in front of d1. For a call option you need N(d1), the normal distribution of d1 itself; N(−d1) is used for a put.',
        fix: 'N(d1) = NORMSDIST(d1).' },
      { id: 'nd2-minus', step: 'D5', wrong: '=NORMSDIST(-D3)',
        why: 'You put a minus in front of d2. For a call option you need N(d2), the normal distribution of d2 itself; N(−d2) is used for a put.',
        fix: 'N(d2) = NORMSDIST(d2).' },
      { id: 'nd2-of-sigma', step: 'D5', wrong: '=NORMSDIST(D1)',
        why: 'You used the standard deviation inside NORMSDIST instead of d2.',
        fix: 'N(d2) = NORMSDIST(d2).' },
      { id: 'nd-swapped', step: 'D7', over: { D4: '=NORMSDIST(D3)', D5: '=NORMSDIST(D2)', D7: value }, wrong: `=${S}*NORMSDIST(D3)-${E}*D6*NORMSDIST(D2)`,
        why: 'You swapped N(d1) and N(d2). The share price is multiplied by N(d1), and the discounted exercise price by N(d2).',
        fix: 'N(d1) = NORMSDIST(d1) goes with the share price; N(d2) = NORMSDIST(d2) goes with the exercise price.' },
      // D7: value of one option
      { id: 'no-discount', step: 'D7', wrong: `=${S}*D4-${E}*D5`,
        why: 'You did not discount the exercise price. It is paid only when the option is used, years from now, so it must be moved back to today with e^(−rate × years).',
        fix: 'Multiply the exercise price by EXP(−rate × years).' },
      { id: 'simple-discount', step: 'D7', wrong: `=${S}*D4-${E}/(1+${r}*${T})*D5`,
        why: 'You discounted with simple interest, dividing by (1 + rate × years). The rate is continuously compounded, so the discount factor is e^(−rate × years).',
        fix: 'Multiply the exercise price by EXP(−rate × years).' },
      { id: 'discount-plus', step: 'D7', wrong: `=${S}*D4-${E}*EXP(${r}*${T})*D5`,
        why: 'The minus sign in the exponent is missing, so the exercise price was moved forward in time instead of back to today. To find today\'s value it must be discounted: e^(−rate × years).',
        fix: 'Use EXP(−rate × years), with the minus.' },
      { id: 'discount-twice', step: 'D7', wrong: `=${S}*D4-${E}*D6^2*D5`,
        why: 'You discounted the exercise price twice. One factor e^(−rate × years) is enough to bring it back to today.',
        fix: 'Multiply by EXP(−rate × years) once.' },
      { id: 'discount-all', step: 'D7', wrong: `=(${S}*D4-${E}*D5)*D6`,
        why: 'You discounted the whole difference, so the share price was discounted too. The share price is already today\'s price; only the exercise price, paid later, is discounted.',
        fix: 'Discount only the exercise price: share price × N(d1) − exercise price × EXP(−rate × years) × N(d2).' },
      { id: 'bracket-exp', step: 'D7', wrong: `=${S}*D4-${E}*EXP(-${r}*${T}*D5)`,
        why: 'A bracket is in the wrong place: N(d2) went inside EXP. The discount factor is e^(−rate × years) on its own, and N(d2) is multiplied after it.',
        fix: 'Close the EXP bracket after the years: exercise price × EXP(−rate × years) × N(d2).' },
      { id: 'put-value', step: 'D7', wrong: `=${E}*D6*(1-D5)-${S}*(1-D4)`,
        why: 'You used the formula for a put. Executive share options are the right to BUY shares at the exercise price, so they are call options.',
        fix: 'Use the call formula: share price × N(d1) − discounted exercise price × N(d2).' },
      { id: 'no-probabilities', step: 'D7', wrong: `=${S}-${E}*D6`,
        why: 'Your value is just the share price minus the discounted exercise price, as if both probabilities N(d1) and N(d2) were 1. That treats it as certain that the option will be used, so the ups and downs of the share (its volatility) do not count at all. The Black-Scholes formula multiplies each of the two parts by its own probability.',
        fix: 'Work it out in small cells. σ = SQRT(variance). d1 = (LN(share price / exercise price) + (rate + σ^2/2) × years) / (σ × SQRT(years)). d2 = d1 − σ × SQRT(years). Then value = share price × NORMSDIST(d1) − discounted exercise price × NORMSDIST(d2).' },
      { id: 'd2-not-normal', step: 'D7', wrong: `=${S}*D4-${E}*D6*D3`,
        why: 'You used d2 itself instead of N(d2). d2 must first go through the normal distribution (NORMSDIST) to become a probability between 0 and 1.',
        fix: 'Use N(d2) = NORMSDIST(d2) in the formula.' },
      { id: 'd-not-normal', step: 'D7', wrong: `=${S}*D2-${E}*D6*D3`,
        why: 'You used d1 and d2 themselves instead of N(d1) and N(d2). Both must first go through the normal distribution (NORMSDIST).',
        fix: 'Use NORMSDIST(d1) and NORMSDIST(d2) in the formula.' },
      // D8: total value of the grant
      { id: 'total-not-times', step: 'D8', wrong: '=D7',
        why: 'You gave the value of one option. The CEO receives many options, so multiply by the number of options.',
        fix: 'Total = value of one option × number of options.' },
      { id: 'total-share-price', step: 'D8', wrong: `=${S}*${N}`,
        why: 'You multiplied the share price by the number of options. The CEO gets options, not shares; each option is worth the option value, which is much less than a share.',
        fix: 'Total = value of one option × number of options.' },
      { id: 'total-minus-exercise', step: 'D8', wrong: `=(D7-${E})*${N}`,
        why: 'You took the exercise price off the option value. The option value from the formula already allows for paying the exercise price later.',
        fix: 'Total = value of one option × number of options.' },
      { id: 'total-twice', step: 'D8', wrong: `=D7*${N}*${N}`,
        why: 'You multiplied by the number of options twice.',
        fix: 'Multiply by the number of options once.' },
    ];
    return L.filter((e) => e && ref.cells[e.step] !== undefined);
  },
  // END executive-options
  // BEGIN arbitrage
  'arbitrage': function lib(ex, d, ref) {
    const S = d.at(/Share price/), C = d.at(/Call price/), Pm = d.at(/Put price in the market/);
    const E = d.at(/Exercise price/), rf = d.at(/Risk-free rate/), mo = d.at(/Months to expiry/);
    const num = (re) => parseFloat(String((ex.data.find((r) => re.test(String(r[0]))) || [])[1]));
    const itm = num(/Exercise price/) > num(/Share price/);
    const pv = `${E}*EXP(-${rf}*D1)`;
    const parityFix = 'Put = call price + exercise price × EXP(−rate × years) − share price, with the years = months / 12.';
    const L = [
      // D2 / D3: value today of the exercise price and the parity put
      { id: 'no-discount', step: 'D3', wrong: `=${C}+${E}-${S}`,
        why: 'You did not discount the exercise price. It is paid at expiry, not today, so in put–call parity it counts with its value today: exercise price × e^(−rate × years).',
        fix: parityFix },
      { id: 'grow-not-discount', step: 'D3', wrong: `=${C}+${E}*EXP(${rf}*D1)-${S}`,
        why: 'The minus sign in the exponent is missing, so the exercise price was moved forward in time instead of back to today. Its value today is exercise price × e^(−rate × years).',
        fix: parityFix },
      { id: 'months-as-years', step: 'D3', wrong: `=${C}+${E}*EXP(-${rf}*${mo})-${S}`,
        why: 'You used the number of months as if it were years. The rate is per year, so the time must be in years: months / 12.',
        fix: parityFix },
      { id: 'annual-months-as-years', step: 'D3', wrong: `=${C}+${E}/(1+${rf})^${mo}-${S}`,
        why: 'Two slips: you discounted with yearly compounding, but the rate is continuously compounded (use e^(−rate × years)), and you used the months as if they were years (divide by 12).',
        fix: parityFix },
      { id: 'simple-discount', step: 'D3', wrong: `=${C}+${E}/(1+${rf}*D1)-${S}`,
        why: 'You discounted with simple interest, dividing by (1 + rate × years). The rate is continuously compounded, so the discount factor is e^(−rate × years).',
        fix: parityFix },
      { id: 'time-outside-exp', step: 'D3', wrong: `=${C}+${E}*EXP(-${rf})*D1-${S}`,
        why: 'The time is outside the EXP bracket, so you multiplied by the years instead of putting them in the exponent. The discount factor is e^(−rate × years), with the years inside.',
        fix: 'Write EXP(−rate*months/12), with the time inside the bracket.' },
      { id: 'discount-twice', step: 'D3', wrong: `=${C}+${E}*EXP(-2*${rf}*D1)-${S}`,
        why: 'You discounted the exercise price twice (two times the rate in the exponent). One factor e^(−rate × years) is enough.',
        fix: parityFix },
      { id: 'no-share', step: 'D3', wrong: `=${C}+D2`,
        why: 'You forgot to subtract the share price. Put–call parity says call + value today of the exercise price = put + share, so the put is call + value today of the exercise price − share price.',
        fix: parityFix },
      { id: 'share-discounted-instead', step: 'D3', wrong: `=${C}+${S}*EXP(-${rf}*D1)-${S}`,
        why: 'You discounted the share price instead of the exercise price. The share price is already today\'s price; it is the exercise price, paid later, that must be discounted.',
        fix: parityFix },
      { id: 'share-discounted-too', step: 'D3', wrong: `=${C}+D2-${S}*EXP(-${rf}*D1)`,
        why: 'You discounted the share price too. The share price is today\'s price already; only the exercise price, paid at expiry, is discounted.',
        fix: parityFix },
      { id: 'forward-share', step: 'D3', wrong: `=${C}+${S}*EXP(${rf}*D1)-${S}`,
        why: 'You used the share price grown at the risk-free rate where the exercise price belongs. Parity uses the exercise price of the options, discounted to today.',
        fix: parityFix },
      { id: 'call-discounted-too', step: 'D3', wrong: `=(${C}+${E})*EXP(-${rf}*D1)-${S}`,
        why: 'A bracket is in the wrong place: the call price was discounted together with the exercise price. The call price is today\'s price; only the exercise price is discounted.',
        fix: 'Discount only the exercise price: call + exercise price × EXP(−rate × years) − share price.' },
      { id: 'call-minus', step: 'D3', wrong: `=-${C}+D2-${S}`,
        why: 'You subtracted the call price. In put–call parity the call is on the same side as the value today of the exercise price, so the put = call + value today of the exercise price − share price.',
        fix: parityFix },
      { id: 'call-minus-no-discount', step: 'D3', wrong: `=-${C}+${E}-${S}`,
        why: 'Two slips: the call price must be added, not subtracted, and the exercise price must be discounted to today with e^(−rate × years).',
        fix: parityFix },
      { id: 'pv-minus', step: 'D3', wrong: `=${C}-D2-${S}`,
        why: 'You subtracted the value today of the exercise price. In put–call parity it is added: put = call + value today of the exercise price − share price.',
        fix: parityFix },
      { id: 'signs-reversed', step: 'D3', wrong: `=${C}-D2+${S}`,
        why: 'The signs of the exercise price and the share price are the wrong way round. Put = call + value today of the exercise price − share price.',
        fix: parityFix },
      itm && { id: 'intrinsic', step: 'D3', wrong: `=MAX(${E}-${S},0)`,
        why: 'You gave only the intrinsic value of the put (what it would pay if used today). The question asks for the price that put–call parity gives, which uses the call price, the share price and the exercise price discounted to today.',
        fix: parityFix },
      { id: 'put-equals-call', step: 'D3', wrong: `=${C}`,
        why: 'A put and a call with the same exercise price do not cost the same. Put–call parity links them: put = call + value today of the exercise price − share price.',
        fix: parityFix },
      // D4: arbitrage profit
      { id: 'profit-negative', step: 'D4', wrong: `=-ABS(${Pm}-D3)`,
        why: 'Your profit is negative. In an arbitrage you buy the cheap side and sell the expensive side, so the profit you lock in is always positive: the size of the gap between the market put and the parity put.',
        fix: 'Profit = ABS(market put − parity put).' },
      { id: 'profit-vs-call', step: 'D4', wrong: `=ABS(D3-${C})`,
        why: 'You compared the parity put with the call price. The arbitrage comes from the gap between the parity put and the put price in the market.',
        fix: 'Profit = ABS(market put − parity put).' },
      { id: 'profit-vs-share', step: 'D4', wrong: `=D3-${S}`,
        why: 'You subtracted the share price. The arbitrage profit is the gap between the parity put and the put price in the market.',
        fix: 'Profit = ABS(market put − parity put).' },
      { id: 'profit-minus-call', step: 'D4', wrong: `=ABS(${Pm}-D3)-${C}`,
        why: 'You took the call price off the profit. The call price is already inside the parity put, so subtracting it again counts it twice.',
        fix: 'Profit = ABS(market put − parity put), nothing more.' },
      { id: 'profit-grown', step: 'D4', wrong: `=ABS(${Pm}-D3)*EXP(${rf}*D1)`,
        why: 'You moved the profit forward to expiry. The question asks for the profit you lock in TODAY: you buy and sell now, so the gap between the two put prices is already today\'s money.',
        fix: 'Profit = ABS(market put − parity put), without any interest.' },
      { id: 'parity-put-grown', step: 'D4', wrong: `=ABS(D3*EXP(${rf}*D1)-${Pm})`,
        why: 'You grew the parity put forward in time before comparing it with the market put. Both prices are today\'s prices, so compare them as they are.',
        fix: 'Profit = ABS(market put − parity put).' },
      { id: 'market-put-discounted', step: 'D4', wrong: `=ABS(D3-${Pm}*EXP(-${rf}*D1))`,
        why: 'You discounted the market put price. It is a price of today, so it needs no discounting.',
        fix: 'Profit = ABS(market put − parity put).' },
      { id: 'profit-twice', step: 'D4', wrong: `=2*ABS(${Pm}-D3)`,
        why: 'You counted the profit twice. Buying the cheap side and selling the expensive side together give the gap between the two put prices once.',
        fix: 'Profit = ABS(market put − parity put).' },
      { id: 'profit-percent', step: 'D4', wrong: `=ABS(${Pm}-D3)/${Pm}`,
        why: 'You gave the profit as a percentage of the market put. The question asks for the profit per share in money.',
        fix: 'Profit = ABS(market put − parity put), without dividing.' },
      num(/Months to expiry/) !== 1 && { id: 'profit-times-months', step: 'D4', wrong: `=ABS(${Pm}-D3)*${mo}`,
        why: 'You multiplied the profit by the months. The profit is locked in once, today; it does not grow with the time to expiry.',
        fix: 'Profit = ABS(market put − parity put).' },
    ];
    return L.filter((e) => e && ref.cells[e.step] !== undefined);
  },
  // END arbitrage
  // BEGIN parity-solve
  'parity-solve': function lib(ex, d, ref) {
    const r = d.at(/Risk-free/), mo = d.at(/Months to expiry/);
    const num = (re) => parseFloat(String((ex.data.find((x) => re.test(String(x[0]))) || [])[1]));
    const months = num(/Months to expiry/);
    const parity = 'Put–call parity: call + exercise price × e^(−rate × years) = put + share price.';
    let L;
    if (!d.has(/Exercise price/)) {
      // the exercise price is asked: PV(E) = S + P - C, then E = PV(E) x e^(rT)
      const S = d.at(/Share price/), C = d.at(/Call price/), P = d.at(/Put price/);
      const fixE = 'Exercise price = (share price + put price − call price) × EXP(rate × months/12).';
      L = [
        // D2: value today of the exercise price
        { id: 'put-minus', step: 'D2', wrong: `=${S}-${P}-${C}`,
          why: `You subtracted the put price. ${parity} So the value today of the exercise price is share price + put price − call price: the put is added.`,
          fix: fixE },
        { id: 'call-put-swapped', step: 'D2', wrong: `=${S}+${C}-${P}`,
          why: `You swapped the call and the put. ${parity} So the value today of the exercise price is share price + PUT price − CALL price.`,
          fix: fixE },
        { id: 'call-plus', step: 'D2', wrong: `=${S}+${P}+${C}`,
          why: `You added the call price. ${parity} The call is on the same side as the exercise price, so it must be subtracted: share price + put price − call price.`,
          fix: fixE },
        { id: 'call-twice', step: 'D2', wrong: `=${S}+${P}-2*${C}`,
          why: 'You subtracted the call price twice. In share price + put price − call price each price is used once.',
          fix: fixE },
        { id: 'put-twice', step: 'D2', wrong: `=${S}+2*${P}-${C}`,
          why: 'You added the put price twice. In share price + put price − call price each price is used once.',
          fix: fixE },
        // D3: the exercise price
        { id: 'stopped-at-pv', step: 'D3', wrong: '=D2',
          why: 'You stopped at share price + put price − call price. That is the value TODAY of the exercise price; the exercise price itself is paid at expiry, so it is larger: move it forward with e^(rate × years).',
          fix: fixE },
        { id: 'discounted-not-grown', step: 'D3', wrong: `=D2*EXP(-${r}*D1)`,
          why: 'You moved the value back in time (dividing by e^(rate × years), or a minus in the exponent). Share price + put price − call price is already today\'s value of the exercise price; the exercise price is paid at expiry, so you must move it FORWARD: multiply by e^(rate × years).',
          fix: fixE },
        { id: 'simple-discount', step: 'D3', wrong: `=D2/(1+${r}*D1)`,
          why: 'You divided by (1 + rate × years): that is simple interest, and it moves the value back in time. The rate is continuously compounded, and the value today must be moved forward to expiry: multiply by e^(rate × years).',
          fix: fixE },
        { id: 'simple-growth', step: 'D3', wrong: `=D2*(1+${r}*D1)`,
          why: 'You grew the value with simple interest, (1 + rate × years). The rate is continuously compounded, so the growth factor is e^(rate × years).',
          fix: fixE },
        months !== 1 && { id: 'simple-months-as-years', step: 'D3', wrong: `=D2*(1+${r}*${mo})`,
          why: 'Two slips: you used simple interest (1 + rate × time) instead of e^(rate × years) for a continuously compounded rate, and you used the months as if they were years (divide by 12).',
          fix: fixE },
        months !== 1 && { id: 'months-as-years', step: 'D3', wrong: `=D2*EXP(${r}*${mo})`,
          why: 'You used the number of months as if it were years. The rate is per year, so the time must be in years: months / 12.',
          fix: fixE },
        months !== 12 && { id: 'one-year', step: 'D3', wrong: `=D2*EXP(${r})`,
          why: 'You grew the value for one whole year. The options expire after the given number of months, so the time is months / 12 years.',
          fix: fixE },
        { id: 'times-fraction', step: 'D3', wrong: `=D2*D1`,
          why: 'You multiplied by the fraction of the year. Moving a value forward in time means multiplying by the growth factor e^(rate × years), which uses the interest rate.',
          fix: fixE },
        { id: 'grown-twice', step: 'D3', wrong: `=D2*EXP(2*${r}*D1)`,
          why: 'You grew the value twice. One factor e^(rate × years) is enough to move today\'s value to the expiry date.',
          fix: fixE },
        { id: 'added-factor', step: 'D3', wrong: `=D2+EXP(${r}*D1)`,
          why: 'You added the growth factor. e^(rate × years) is a factor to MULTIPLY by, not an amount to add.',
          fix: fixE },
        { id: 'time-outside-exp', step: 'D3', wrong: `=D2*EXP(${r})*D1`,
          why: 'The time is outside the EXP bracket, so you multiplied by the years instead of putting them in the exponent. The growth factor is e^(rate × years), with the years inside.',
          fix: 'Write EXP(rate*months/12), with the time inside the bracket.' },
        { id: 'share-grown', step: 'D3', wrong: `=${S}*EXP(${r}*D1)`,
          why: 'You took the share price grown at the risk-free rate as the exercise price, and did not use the option prices at all. The exercise price comes from put–call parity: share price + put price − call price is its value today.',
          fix: fixE },
        { id: 'share-as-answer', step: 'D3', wrong: `=${S}`,
          why: 'You gave the share price as the exercise price. The exercise price is not given; it follows from put–call parity with the share, call and put prices.',
          fix: fixE },
        { id: 'put-grown', step: 'D3', wrong: `=${P}*EXP(${r}*D1)`,
          why: 'You took the put price as if it were the exercise price. The put price is what the option costs; the exercise price comes from put–call parity.',
          fix: fixE },
        { id: 'call-grown', step: 'D3', wrong: `=${C}*EXP(${r}*D1)`,
          why: 'You took the call price as if it were the exercise price. The call price is what the option costs; the exercise price comes from put–call parity.',
          fix: fixE },
        { id: 'only-put-grown', step: 'D3', wrong: `=${S}+${P}*EXP(${r}*D1)-${C}`,
          why: 'You moved only the put price forward in time. The share, call and put prices are all today\'s prices; first combine them (share + put − call) to get today\'s value of the exercise price, then move that whole amount forward.',
          fix: fixE },
        { id: 'options-grown', step: 'D3', wrong: `=${S}-${C}*EXP(${r}*D1)+${P}*EXP(${r}*D1)`,
          why: 'You grew the call and the put but not the share price. All three are today\'s prices; combine them first (share + put − call) and then move the whole amount forward.',
          fix: fixE },
        { id: 'share-discounted', step: 'D3', wrong: `=${S}*EXP(-${r}*D1)+${P}-${C}`,
          why: 'You discounted the share price and gave that as the answer. The share price is already today\'s price; share + put − call is the value today of the exercise price, and this must be moved FORWARD to expiry with e^(rate × years).',
          fix: fixE },
        { id: 'share-grown-swapped', step: 'D3', wrong: `=${S}*EXP(${r}*D1)+${C}-${P}`,
          why: 'Two slips: you grew only the share price (combine share + put − call first, then grow the total), and you swapped the call and the put (the put is added, the call subtracted).',
          fix: fixE },
        { id: 'put-minus-divided', step: 'D3', over: { D2: `=${S}-${P}-${C}`, D3: '=D2/EXP(' + r + '*D1)' }, wrong: `=(${S}-${P}-${C})/EXP(${r}*D1)`,
          why: 'Two slips: the put price must be ADDED (share + put − call), and the result is today\'s value of the exercise price, so it must be multiplied by e^(rate × years), not divided.',
          fix: fixE },
      ];
    } else {
      // the call (or the share price) is asked: PV(E) = E x e^(-rT), then parity
      const callAsked = !d.has(/Call price/);
      const S = d.has(/Share price/) ? d.at(/Share price/) : null, C = d.has(/Call price/) ? d.at(/Call price/) : null;
      const E = d.at(/Exercise price/), P = d.at(/Put price/);
      const res = callAsked
        ? (pv) => `=${S}+${P}-${pv}`
        : (pv) => `=${C}+${pv}-${P}`;
      const fixX = callAsked
        ? 'Call = share price + put price − exercise price × EXP(−rate × months/12).'
        : 'Share price = call price + exercise price × EXP(−rate × months/12) − put price.';
      L = [
        { id: 'no-discount', step: 'D3', wrong: res(E),
          why: callAsked ? 'Your call price counts the full exercise price. It is paid at expiry, not today, so only its value today counts: exercise price × e^(−rate × years). Giving the call the same time value as the put leads to the same wrong number.' : `You did not discount the exercise price. It is paid at expiry, not today, so in put–call parity it counts with its value today: exercise price × e^(−rate × years).`,
          fix: fixX },
        { id: 'grow-not-discount', step: 'D3', wrong: res(`${E}*EXP(${r}*D1)`),
          why: 'The minus sign in the exponent is missing, so the exercise price was moved forward in time instead of back to today. Its value today is exercise price × e^(−rate × years).',
          fix: fixX },
        months !== 1 && { id: 'months-as-years', step: 'D3', wrong: res(`${E}*EXP(-${r}*${mo})`),
          why: 'You used the number of months as if it were years. The rate is per year, so the time must be in years: months / 12.',
          fix: fixX },
        { id: 'simple-discount', step: 'D3', wrong: res(`${E}/(1+${r}*D1)`),
          why: 'You discounted with simple interest, dividing by (1 + rate × years). The rate is continuously compounded, so the discount factor is e^(−rate × years).',
          fix: fixX },
        { id: 'time-outside-exp', step: 'D3', wrong: res(`${E}*EXP(-${r})*D1`),
          why: 'The time is outside the EXP bracket, so you multiplied by the years instead of putting them in the exponent. The discount factor is e^(−rate × years), with the years inside.',
          fix: 'Write EXP(−rate*months/12), with the time inside the bracket.' },
        callAsked && { id: 'put-minus', step: 'D3', wrong: `=${S}-${P}-D2`,
          why: `You subtracted the put price. ${parity} So the call = share price + put price − value today of the exercise price.`,
          fix: fixX },
        callAsked && { id: 'put-formula-used', step: 'D3', wrong: `=${P}+D2-${S}`,
          why: `You used the formula for the put price with the put in place of the call. ${parity} Solving for the call gives share price + put price − value today of the exercise price.`,
          fix: fixX },
        callAsked && { id: 'pv-added', step: 'D3', wrong: `=${S}+${P}+D2`,
          why: `You added the value today of the exercise price. ${parity} The exercise price is on the same side as the call, so it is subtracted: call = share + put − value today of the exercise price.`,
          fix: fixX },
        callAsked && { id: 'share-discounted', step: 'D3', wrong: `=${S}*EXP(-${r}*D1)+${P}-D2`,
          why: 'You discounted the share price too. The share price is today\'s price already; only the exercise price, paid at expiry, is discounted.',
          fix: fixX },
        callAsked && { id: 'call-equals-put', step: 'D3', wrong: `=${P}`,
          why: 'A call and a put with the same exercise price do not cost the same. Put–call parity links them: call = share price + put price − value today of the exercise price.',
          fix: fixX },
        !callAsked && { id: 'put-plus', step: 'D3', wrong: `=${C}+D2+${P}`,
          why: `You added the put price. ${parity} The put is on the same side as the share, so the share price = call + value today of the exercise price − put price.`,
          fix: fixX },
        !callAsked && { id: 'call-put-swapped', step: 'D3', wrong: `=${P}+D2-${C}`,
          why: `You swapped the call and the put. ${parity} So the share price = CALL + value today of the exercise price − PUT.`,
          fix: fixX },
        !callAsked && { id: 'pv-minus', step: 'D3', wrong: `=${C}-D2-${P}`,
          why: `You subtracted the value today of the exercise price. ${parity} So the share price = call + value today of the exercise price − put.`,
          fix: fixX },
      ];
    }
    return L.filter((e) => e && ref.cells[e.step] !== undefined);
  },
  // END parity-solve
  // BEGIN parity-monthly
  'parity-monthly': function lib(ex, d, ref) {
    const S = d.at(/^Share price/), E = d.at(/Exercise price/), C = d.at(/Call price/), r = d.at(/per month/), m = d.at(/^Months/);
    return [
      // D1: PV of the exercise price
      { id: 'compound-forward', step: 'D1', wrong: `=${E}*(1+${r})^${m}`,
        why: 'You multiplied the exercise price by (1 + rate)^months, which moves it forward in time. The exercise price is paid at expiry, so it must be brought back to today.',
        fix: 'Divide the exercise price by (1 + monthly rate)^months.' },
      { id: 'pv-sign', step: 'D1', wrong: `=PV(${r},${m},0,${E})`,
        why: 'Excel\'s PV gives a negative number when the future value is positive (it treats it as money paid). The present value of the exercise price must be positive.',
        fix: 'Put a minus in front of the exercise price inside PV, or use exercise price / (1 + rate)^months.' },
      { id: 'pv-annuity', step: 'D1', wrong: `=PV(${r},${m},-${E}/${m})`,
        why: 'You split the exercise price into equal monthly payments. It is ONE payment at expiry, so you discount it once over all the months.',
        fix: 'Use exercise price / (1 + monthly rate)^months.' },
      { id: 'perpetuity', step: 'D1', wrong: `=${E}/${r}`,
        why: 'You divided the exercise price by the rate, which is the formula for a payment for ever. The exercise price is a single payment at expiry.',
        fix: 'Use exercise price / (1 + monthly rate)^months.' },
      { id: 'discount-share', step: 'D1', wrong: `=${S}/(1+${r})^${m}`,
        why: 'You discounted the share price. In put-call parity it is the exercise price that is paid later and must be discounted; the share price is already today\'s price.',
        fix: 'Discount the exercise price, not the share price.' },
      { id: 'twelve-periods', step: 'D1', wrong: `=${E}/(1+${r})^12`,
        why: 'You discounted for 12 months, as if the option ran for a year. Use the option\'s own number of months.',
        fix: 'Use the months cell as the power.' },
      { id: 'no-discount', step: 'D1', wrong: '=' + E,
        why: 'You did not discount the exercise price. It is paid only at expiry, so today it is worth less.',
        fix: 'Divide the exercise price by (1 + monthly rate)^months.' },
      { id: 'one-month', step: 'D1', wrong: `=${E}/(1+${r})`,
        why: 'You discounted for one month only. The exercise price is paid at expiry, after all the months.',
        fix: 'Raise (1 + monthly rate) to the number of months.' },
      { id: 'discount-twice', step: 'D1', wrong: `=${E}/(1+${r})^${m}/(1+${r})^${m}`,
        why: 'You discounted the exercise price twice. Once over the option\'s months is enough.',
        fix: 'Divide by (1 + monthly rate)^months only once.' },
      { id: 'no-brackets', step: 'D1', wrong: `=${E}/1+${r}^${m}`,
        why: 'Your number is still the exercise price itself: it is not discounted. It is paid later, so divide it by the whole (1 + rate), with brackets, once for every month.',
        fix: 'Write exercise price / (1 + rate)^months, with the bracket around 1 + rate.' },
      { id: 'rate-whole-number', step: 'D1', wrong: `=${E}/(1+${r}*100)^${m}`,
        why: 'You typed the monthly rate as a whole number instead of a percentage, so the discount is far too big.',
        fix: 'Point to the rate cell (or type it with a % sign).' },
      { id: 'rate-ten-times', step: 'D1', wrong: `=${E}/(1+${r}*10)^${m}`,
        why: 'You typed the monthly rate ten times too big (a misplaced decimal), so the present value is too low.',
        fix: 'Point to the rate cell instead of typing the rate.' },
      { id: 'months-as-years', step: 'D1', wrong: `=${E}/(1+${r})^(${m}/12)`,
        why: 'You turned the months into years, but the rate is already per month. With a monthly rate the power is the number of months.',
        fix: 'Use the number of months as the power, without dividing by 12.' },
      { id: 'yearly-rate-monthly-periods', step: 'D1', wrong: `=${E}/(1+${r}*12)^${m}`,
        why: 'You made the rate yearly (times 12) but still discounted over the number of months. Rate and periods must match: the rate is already per month.',
        fix: 'Use the monthly rate with the number of months.' },
      { id: 'simple-interest', step: 'D1', wrong: `=${E}/(1+${r}*${m})`,
        why: 'You used simple interest (rate × months). Interest compounds each month, so the discount factor is (1 + rate)^months.',
        fix: 'Use exercise price / (1 + monthly rate)^months.' },
      { id: 'e-minus-s-first', step: 'D1', wrong: `=(${E}-${S})/(1+${r})^${m}`,
        why: 'You took the share price off the exercise price before discounting, so the share price got discounted too. Only the exercise price is paid later; the share price is already today\'s price.',
        fix: 'In this cell discount only the exercise price: exercise price / (1 + monthly rate)^months.' },
      { id: 'pv-of-gap', step: 'D2', wrong: `=${C}+(${E}-${S})/(1+${r})^${m}`,
        why: 'You discounted (exercise price − share price) together. The share price is today\'s price and must be subtracted as it is; only the exercise price is discounted.',
        fix: 'Use call + exercise price / (1 + rate)^months − share price.' },
      // D2: put price
      { id: 'minus-e', step: 'D2', wrong: `=${C}+D1-${E}`,
        why: 'You subtracted the exercise price. Put-call parity subtracts the share price: put = call + PV(exercise price) − share price.',
        fix: 'Subtract the share price, not the exercise price.' },
      { id: 'put-is-call', step: 'D2', wrong: '=' + C,
        why: 'You gave the call price as the put price. A put and a call are different options; put-call parity links them.',
        fix: 'Use put = call + PV(exercise price) − share price.' },
      { id: 'no-call', step: 'D2', wrong: '=D1-' + S,
        why: 'You left out the call price. Put-call parity says put = call + PV(exercise price) − share price.',
        fix: 'Add the call price.' },
      { id: 'no-share', step: 'D2', wrong: `=${C}+D1`,
        why: 'You did not subtract the share price. Put-call parity says put = call + PV(exercise price) − share price.',
        fix: 'Subtract the share price.' },
      { id: 'discount-sum', step: 'D2', wrong: `=(${C}-${S}+${E})/(1+${r})^${m}`,
        why: 'You discounted the whole sum. Only the exercise price is paid later; the call and share prices are today\'s prices and must not be discounted.',
        fix: 'Discount only the exercise price, then add the call and subtract the share price.' },
      { id: 'discount-put', step: 'D2', wrong: `=(${C}+D1-${S})/(1+${r})^${m}`,
        why: 'You discounted the put again. Parity already gives today\'s put price, because the exercise price was discounted in the first step.',
        fix: 'Leave out the extra division by (1 + rate)^months.' },
      { id: 'discount-before-s', step: 'D2', wrong: `=(${C}+D1)/(1+${r})^${m}-${S}`,
        why: 'You discounted the call and the present value again. They are already today\'s values; only the exercise price is discounted, once.',
        fix: 'Use call + PV(exercise price) − share price with no extra discounting.' },
      { id: 'call-twice', step: 'D2', wrong: `=${C}+${C}+D1-${S}`,
        why: 'You added the call price twice. It appears once in put-call parity.',
        fix: 'Use call + PV(exercise price) − share price.' },
      { id: 'share-twice', step: 'D2', wrong: `=${C}+D1-${S}-${S}`,
        why: 'You subtracted the share price twice. It appears once in put-call parity.',
        fix: 'Use call + PV(exercise price) − share price.' },
      { id: 'undiscounted-e', step: 'D2', wrong: `=${C}+${E}-${S}`,
        why: 'You used the exercise price itself instead of its present value. It is paid only at expiry, so the parity uses its value today.',
        fix: 'Use the present value of the exercise price from the first step.' },
      { id: 'call-share-swapped', step: 'D2', wrong: `=${S}+D1-${C}`,
        why: 'You swapped the call and the share price. Parity is put = call + PV(exercise price) − share price.',
        fix: 'Add the call price and subtract the share price.' },
      { id: 'pv-sign-wrong', step: 'D2', wrong: `=${C}-D1+${S}`,
        why: 'You subtracted the present value and added the share price. A put gains when the exercise price is high, so the PV is added and the share price subtracted.',
        fix: 'Use call + PV(exercise price) − share price.' },
      { id: 'rounded-pv', step: 'D2', wrong: `=${C}+ROUND(D1,0)-${S}`,
        why: 'You typed a rounded present value instead of pointing to the cell, so the put is a bit off.',
        fix: 'Point to the present value cell.' },
    ];
  },
  // END parity-monthly
};

// ---- more mistakes and other layouts (see slots.js) ----
const e1 = (id, step, wrong, why, fix) => ({ id, step, wrong, why, fix });
const numOf = (ex, re) => parseFloat(String((ex.data.find((r) => re.test(String(r[0]))) || [])[1]));
// wrong ways to bring the exercise price back to today; r = cell with the yearly rate, T = years, m = cell with the months
const DF = 'Multiply the exercise price by EXP(minus rate times years).';
const discs = (r, T, m, per = 12) => [
  ['no-disc', '1', 'You did not discount the exercise price. It is paid at expiry, and money paid later is worth less today.', DF],
  ['grown', `EXP(${r}*${T})`, 'You left out the minus sign in EXP, so the exercise price grows. To bring money back to today it must become smaller.', DF],
  m && ['raw-time', `EXP(-${r}*${m})`, `You used the number of ${per === 12 ? 'months' : 'days'} as if it was years. The rate is per year, so the time must be in years.`, `Divide the ${per === 12 ? 'months by 12' : 'days by 365'} first.`],
  ['yearly', `1/(1+${r})^${T}`, 'You discounted with 1 plus the rate. The rate is continuously compounded, so the factor is e to the power of minus rate times years.', DF],
  ['simple', `1/(1+${r}*${T})`, 'You used simple interest. The rate is continuously compounded, so the factor is e to the power of minus rate times years.', DF],
  m && per === 12 && ['monthly', `1/(1+${r}/12)^${m}`, 'You divided the rate by 12 and compounded every month. The rate is continuously compounded.', DF],
  m && ['yearly-raw', `1/(1+${r})^${m}`, `You discounted with 1 plus the rate and used the number of ${per === 12 ? 'months' : 'days'} as if it was years.`, DF],
  ['full-year', `EXP(-${r})`, 'You left the time out, so the exercise price is discounted for one whole year.', DF],
  ['one-year', `1/(1+${r})`, 'You discounted for one whole year with 1 plus the rate. The time is not one year, and the rate is continuously compounded.', DF],
  m && per === 12 && ['one-month', `EXP(-${r}/12)`, 'You discounted for one month only.', DF],
  ['time-turned', `EXP(-${r}/${T})`, 'You turned the time upside down. The rate must be multiplied by the years, and the years are months divided by 12.', DF],
  m && per === 12 && ['dec-time', `EXP(-${r}*${m}/10)`, 'You wrote the months behind a decimal point, as if a year had 10 months. A year has 12 months.', 'Divide the months by 12.'],
  m && per === 12 && ['month-years', `1/(1+${r}/12)^${T}`, 'You used a rate per month together with a time in years. Rate and time must use the same unit.', DF],
  m && ['time-twice', `EXP(-${r}*${T}*${T})`, 'The part of the year counts twice in your formula: once in the rate and once in the time. The rate in the question is for a whole year.', DF],
  ['ten', `10^(-${r}*${T})`, 'You used 10 to the power instead of e to the power. Continuous compounding uses the number e, which is EXP in the sheet.', DF],
  ['twice', `EXP(-2*${r}*${T})`, 'You discounted two times.', 'Discount the exercise price only once.'],
  ['straight', `(1-${r}*${T})`, 'You took the interest off in a straight line. The rate is continuously compounded, so the factor is e to the power of minus rate times years.', DF],
  ['outside', `EXP(-${r})*${T}`, 'You put the time outside EXP. It belongs inside, next to the rate.', DF],
  ['rate-whole', `EXP(-100*${r}*${T})`, 'You used the rate as a whole number instead of a percentage.', 'Click the cell with the rate, or type it with a % sign.'],
].filter(Boolean);
const wrongTimes = (T, m, per) => [
  ['raw', m, `You used the ${per === 12 ? 'months' : 'days'} as if they were years. The rate is per year, so the time must be in years.`, `Divide by ${per}.`],
  ['turned', `${per}/${m}`, 'You divided the wrong way round.', `Divide the ${per === 12 ? 'months by 12' : 'days by 365'}.`],
  ['by-other', `${m}/${per === 12 ? 365 : 12}`, per === 12 ? 'You divided the months by 365, as if they were days.' : 'You divided the days by 12, as if they were months.', `Divide by ${per}.`],
  per === 365 && ['by-360', `${m}/360`, 'You used a year of 360 days. The solution uses 365 days.', 'Divide the days by 365.'],
  per === 365 && ['by-252', `${m}/252`, 'You used 252 trading days in a year. The days here are normal calendar days.', 'Divide the days by 365.'],
  per === 12 && ['by-10', `${m}/10`, 'You divided the months by 10. A year has 12 months.', 'Divide by 12.'],
  ['one', '1', 'You used one whole year. The option does not run for one year.', `Divide the ${per === 12 ? 'months by 12' : 'days by 365'}.`],
].filter(Boolean);
const sameGap = (ex) => Math.abs(numOf(ex, /Share price/) - numOf(ex, /Exercise price/)) === numOf(ex, /^Months to expiry/);
// (gap = share price against exercise price: when it is the same number as the months, a cell with the gap would look like the months)
const names3 = (T, m, gap) => wrongTimes(T, m, 12).filter((w) => !(gap && w[0] === 'raw')).map(([n, v, why, fix]) => e1('time-' + n, 'D1', `=${v}`, why, fix));
// a price in a parity formula, plus or minus
const priceAlts = (id, c, sign, what, F) => [`${sign}${c}`,
  [id + '-out', '', `You left the ${what} out of put-call parity.`, F], [id + '-turned', `${sign === '+' ? '-' : '+'}${c}`, sign === '+' ? `You subtracted the ${what}. Here it must be added.` : `You added the ${what}. Here it must be subtracted.`, F], [id + '-twice', `${sign}2*${c}`, `You counted the ${what} twice.`, F]];
// N(d1), N(d2) and the discount factor in the value of a call
const callSlots = (id, step, S, E, n1, n2, d1, d2, df, r, T, m, per, extra = {}) => {
  const F = 'Share price times N(d1), minus the discounted exercise price times N(d2).';
  return slots(id, step, (v) => `=${v.s}*${v.a}${v.op}${v.e}*${v.f}*${v.b}`, {
    s: [S, ['s-disc', `${S}*${df}`, 'You discounted the share price too. It already is a price of today.', F], ['s-is-e', E, 'You used the exercise price in the first part.', F], ...(extra.s || [])],
    a: [n1, ['a-d1', d1, 'You used d1 itself. The formula needs the normal probability of d1.', 'Use NORMSDIST(d1).'], ['a-none', '1', 'You left N(d1) out of the first part.', F], ['a-n2', n2, 'You used N(d2) in the first part.', F], ['a-neg', `NORMSDIST(-${d1})`, 'You used N of minus d1, which belongs to a put.', 'Use NORMSDIST(d1).']],
    op: ['-', ['plus', '+', 'You added the two parts. The exercise price must be paid, so its part is subtracted.', F]],
    e: [E, ['e-is-s', S, 'You used the share price in the second part.', F]],
    f: [df, ...discs(r, T, m, per)],
    b: [n2, ['b-d2', d2, 'You used d2 itself. The formula needs the normal probability of d2.', 'Use NORMSDIST(d2).'], ['b-none', '1', 'You left N(d2) out of the second part.', F], ['b-n1', n1, 'You used N(d1) in the second part.', F], ['b-neg', `NORMSDIST(-${d2})`, 'You used N of minus d2, which belongs to a put.', 'Use NORMSDIST(d2).']] });
};
// d1 with wrong parts; g = the wrong growth cell if there is one
const d1Slots = (id, step, S, E, r, sg, T, extra = {}) => {
  const F = 'd1 = (LN(share price / exercise price) + (rate + sigma^2 / 2) times years) / (sigma times SQRT(years)).';
  return slots(id, step, (v) => `=(${v.l}+${v.d})/(${v.s}*${v.q})`, {
    l: [`LN(${S}/${E})`, ['ln-out', '0', 'You left out LN(share price / exercise price).', F], ['ln-turned', `LN(${E}/${S})`, 'You divided the exercise price by the share price in LN. It must be the share price divided by the exercise price.', F], ['ln-no-log', `${S}/${E}`, 'You left out LN. The formula needs the natural logarithm of share price / exercise price.', F], ['ln-log10', `LOG10(${S}/${E})`, 'You used LOG with base 10. The formula needs the natural logarithm, LN.', 'Use LN instead of LOG.'], ['ln-gap', `(${S}/${E}-1)`, 'You used the difference in percent. The formula needs the natural logarithm of share price / exercise price.', F]],
    d: [`(${r}+${sg}^2/2)*${T}`, ['no-t', `(${r}+${sg}^2/2)`, 'You forgot to multiply the rate part by the years.', F], ['no-half', `(${r}+${sg}^2)*${T}`, 'You did not divide the variance by 2.', F], ['no-square', `(${r}+${sg}/2)*${T}`, 'You did not square the standard deviation.', F], ['no-square-half', `(${r}+${sg})*${T}`, 'You used the standard deviation itself, not half of its square.', F],
      ['minus-half', `(${r}-${sg}^2/2)*${T}`, 'You subtracted half the variance. That is the formula for d2. In d1 it is added.', F], ['half-all', `(${r}+${sg}^2)/2*${T}`, 'You divided the rate by 2 as well. Only the variance is halved.', F], ['no-var', `${r}*${T}`, 'You left out half of the variance.', F], ['no-rate', `${sg}^2/2*${T}`, 'You left out the risk-free rate.', F], ['t-first', `(${r}+${sg}^2/2*${T})`, 'You multiplied only the variance part by the years. The bracket is missing.', F], ['t-rate', `(${r}*${T}+${sg}^2/2)`, 'You multiplied only the rate by the years. The variance part needs the years too.', F], ...(extra.d || [])],
    s: [sg, ['below-var', `${sg}^2`, 'You used the variance below the line. It must be the standard deviation.', F], ['below-out', '1', 'You left the standard deviation out below the line.', F]],
    q: [`SQRT(${T})`, ['q-t', T, 'You multiplied by the years below the line. It must be the square root of the years.', F], ['q-out', '1', 'You left out the square root of the years below the line.', F], ...(extra.q || [])] });
};
const d2Alts = (id, step, d1, sg, T, r) => { const F = 'd2 = d1 minus sigma times SQRT(years).'; return [
  e1(id + '-var', step, `=${d1}-${sg}^2*SQRT(${T})`, 'You used the variance. It must be the standard deviation.', F), e1(id + '-var-t', step, `=${d1}-${sg}^2*${T}`, 'You used the variance times the years. It must be the standard deviation times the square root of the years.', F),
  e1(id + '-no-sig', step, `=${d1}-SQRT(${T})`, 'You left the standard deviation out.', F), e1(id + '-times', step, `=${d1}*${sg}*SQRT(${T})`, 'You multiplied. This part must be subtracted from d1.', F), e1(id + '-turned', step, `=${sg}*SQRT(${T})-${d1}`, 'You turned the subtraction round.', F),
  e1(id + '-half', step, `=${d1}-${sg}/2*SQRT(${T})`, 'You took off only half of the standard deviation part.', F), e1(id + '-inside', step, `=${d1}-SQRT(${sg}*${T})`, 'You put the standard deviation inside the square root. Only the years belong in it.', F), e1(id + '-rate', step, `=${d1}-${r}*SQRT(${T})`, 'You used the risk-free rate where the standard deviation belongs.', F)]; };
const more = {
  'arbitrage': (ex, d) => {
    const S = d.at(/Share price/), C = d.at(/Call price/), Pm = d.at(/Put price in the market/), E = d.at(/Exercise price/), r = d.at(/Risk-free rate/), m = d.at(/Months to expiry/);
    const F = 'Put = call price + exercise price times EXP(minus rate times years) minus share price.', FA = 'Take the difference between the put price in the market and the put price from parity.';
    const D = discs(r, 'D1', m);
    return [
      ...slots('px', 'D3', (v) => `=${E}*${v.d}${v.c}${v.s}`, { d: ['EXP(-' + r + '*D1)', ...D], c: priceAlts('call', C, '+', 'call price', F).concat([['call-disc', `+${C}*EXP(-${r}*D1)`, 'You discounted the call price. It already is a price of today.', F], ['call-is-put', `+${Pm}`, 'You used the market price of the put where the call price belongs.', F]]), s: priceAlts('share', S, '-', 'share price', F).concat([['share-disc', `-${S}*EXP(-${r}*D1)`, 'You discounted the share price. It already is a price of today.', F]]) }),
      e1('scaled-call', 'D3', `=${C}*${E}/${S}`, 'You scaled the call price by exercise price divided by share price. There is no such rule. The fair put comes from put-call parity, which ties together the call, the put, the share and the exercise price.', F),
      e1('scaled-call-turned', 'D3', `=${C}*${S}/${E}`, 'You scaled the call price by share price divided by exercise price. There is no such rule. The fair put comes from put-call parity.', F),
      e1('whole-disc', 'D3', `=(${C}+${E}-${S})*EXP(-${r}*D1)`, 'You discounted the whole sum. Only the exercise price is paid later. The call and the share price already are prices of today.', 'Discount only the exercise price.'),
      e1('gap-disc', 'D3', `=(${E}-${S})*EXP(-${r}*D1)`, 'You only took the discounted gap between exercise price and share price. The call price is missing, and the share price is not discounted.', F),
      e1('gap-disc-call', 'D3', `=${C}+(${E}-${S})*EXP(-${r}*D1)`, 'You discounted the gap between exercise price and share price. The share price already is a price of today.', 'Discount only the exercise price.'),
      e1('is-market', 'D3', `=${Pm}`, 'You gave the market price of the put. The question asks what it should cost by put-call parity.', F),
      e1('gap-only', 'D3', `=${E}-${S}`, 'You only took the gap between exercise price and share price.', F),
      ...names3('D1', m, sameGap(ex)),
      ...D.map(([n, v, why]) => ({ id: 'profit-' + n, step: 'D4', over: { D3: `=${C}+${E}*${v}-${S}`, D4: `=ABS(${Pm}-D3)` }, why: `In the profit you did not use the right value today of the exercise price. ${why}`, fix: FA })),
      e1('profit-sum', 'D4', `=${Pm}+D3`, 'You added the two put prices. The profit is the gap between them.', FA),
      e1('profit-pct-fair', 'D4', `=ABS(${Pm}-D3)/D3`, 'You gave the profit in percent. The question asks for an amount of money per share.', FA),
      e1('profit-half', 'D4', `=ABS(${Pm}-D3)/2`, 'You divided the gap by 2. The whole gap is profit.', FA),
      e1('profit-disc', 'D4', `=ABS(${Pm}-D3)*EXP(-${r}*D1)`, 'You discounted the profit. It is earned today, so nothing is discounted.', FA),
      e1('profit-year', 'D4', `=ABS(${Pm}-D3)*D1`, 'You multiplied the profit by the part of the year. It is earned today, at once.', FA),
      e1('profit-hundred', 'D4', `=ABS(${Pm}-D3)*100`, 'You multiplied by 100 shares. The question asks for the profit per share.', FA),
      e1('profit-is-fair', 'D4', '=D3', 'You gave the fair put price again. The profit is the gap to the market price.', FA),
      e1('profit-call-gap', 'D4', `=ABS(${Pm}-${C})`, 'You took the gap between the put and the call price. The profit is the gap between the market price of the put and its fair price.', FA),
      { alt: { E1: `=${C}+D2`, E2: `=${Pm}+${S}`, D3: `=E1-${S}`, D4: '=ABS(E1-E2)' }, names: { E1: 'Side 1 of put-call parity: call price plus value today of the exercise price', E2: 'Side 2 of put-call parity: market price of the put plus share price' },
        lib: [e1('side-no-disc', 'E1', `=${C}+${E}`, 'You did not discount the exercise price. It is paid at expiry, so it is worth less today.', DF), e1('side-minus', 'E2', `=${S}-${Pm}`, 'You subtracted the put price. On this side the put and the share are added.', 'Put price plus share price.')] },
      { alt: { E1: `=EXP(-${r}*D1)`, D2: `=${E}*E1`, E2: `=D2-${S}`, D3: `=${C}+E2` }, names: { E1: 'Discount factor: e to the power of minus rate times years', E2: 'Value today of the exercise price minus the share price' }, lib: D.map(([n, v, why, fix]) => e1('f-' + n, 'E1', `=${v}`, why, fix)) },
    ];
  },
  'binomial': (ex, d) => {
    const S = d.at(/^Share price today$/), U = d.at(/^High price$/), L = d.at(/^Low price$/), p = d.at(/^Probability of high price$/), r = d.at(/^Risk-free rate$/), E = d.at(/^Exercise price$/);
    const FD = '(High payoff minus low payoff) / (high price minus low price).', FL = '(Delta times low price minus low payoff) / (1 + rate).', FC = 'Delta times share price today minus the loan.';
    const disc = [`/(1+${r})`, ['no-disc', '', 'You did not discount. The loan is paid back in one year, so today it is worth less.', FL], ['times', `*(1+${r})`, 'You multiplied by 1 plus the rate. To go back to today you divide.', FL], ['exp', `*EXP(-${r})`, 'You discounted with e to the power. The rate here is a normal yearly rate.', FL], ['half', `/(1+${r}/2)`, 'You used only half of the yearly rate. The option runs for one year.', FL], ['minus', `*(1-${r})`, 'You multiplied by 1 minus the rate. To go back one year you divide by 1 plus the rate.', FL], ['by-p', `/(1+${p})`, 'You used the probability where the risk-free rate belongs.', FL]];
    return [
      e1('hi-turned', 'D1', `=MAX(${E}-${U},0)`, 'You took the high price off the exercise price. That is the rule for a put.', 'High price minus exercise price, never below 0.'),
      e1('hi-from-low', 'D1', `=${U}-${L}`, 'You took the gap between the two share prices. The payoff is the high price minus the exercise price.', 'High price minus exercise price, never below 0.'),
      e1('lo-from-today', 'D2', `=${S}-${L}`, 'You took the gap between the share price today and the low price. The payoff compares the low price with the exercise price.', 'Low price minus exercise price, never below 0.'),
      e1('lo-loss', 'D2', `=${L}-${E}`, 'You let the payoff go below zero. A call is a right, so it is not used when the share price is below the exercise price.', 'Use MAX(low price minus exercise price, 0).'),
      ...slots('dx', 'D3', (v) => `=${v.t}/${v.b}`, { t: ['(D1-D2)', ['t-sum', '(D1+D2)', 'You added the two payoffs. Delta uses the gap between them.', FD], ['t-price', U, 'You used the high share price on top. It must be the gap between the payoffs.', FD], ['t-e', `(${S}-${E})`, 'You used the share price today minus the exercise price on top. It must be the gap between the payoffs in one year.', FD], ['t-gain', `(${U}-${S})`, 'You used the rise of the share price on top. It must be the gap between the payoffs.', FD], ['t-loss', `((${U}-${E})-(${L}-${E}))`, 'You let the low payoff go below zero. A call is a right, so its payoff is never below zero.', FD]],
        b: [`(${U}-${L})`, ['b-s', S, 'You divided by the share price today. Delta uses the gap between the high and the low price.', FD], ['b-us', `(${U}-${S})`, 'You divided by the high price minus the share price today. Delta uses the gap between the high and the low price.', FD], ['b-sl', `(${S}-${L})`, 'You divided by the share price today minus the low price. Delta uses the gap between the high and the low price.', FD], ['b-turned', `(${L}-${U})`, 'You turned the prices below the line round, so delta is negative.', FD], ['b-l', L, 'You divided by the low price. Delta uses the gap between the high and the low price.', FD], ['b-e', E, 'You divided by the exercise price. Delta uses the gap between the high and the low price.', FD], ['b-sum', `(${U}+${L})`, 'You added the two prices. Delta uses the gap between them.', FD], ['b-ue', `(${U}-${E})`, 'You divided by the high price minus the exercise price. Delta uses the gap between the high and the low price.', FD]] }),
      e1('delta-turned', 'D3', `=(${U}-${L})/(D1-D2)`, 'You divided the wrong way round. Delta is the payoff gap divided by the price gap.', FD),
      e1('delta-prob', 'D3', `=${p}`, 'You used the probability as delta. The number of shares does not depend on the probability.', FD),
      e1('delta-prob-pay', 'D3', `=(${p}*D1-(1-${p})*D2)/(${U}-${L})`, 'You multiplied the payoffs by the probabilities. Delta does not use the probabilities.', FD),
      ...slots('lx', 'D4', (v) => `=(${v.n}*${v.p}${v.o})${v.f}`, { n: ['D3', ['one-share', '1', 'You used one whole share. The copy only holds delta shares.', FL]], p: [L, ['p-high', U, 'You used the high price. The loan is worked out in the low case: delta times the low price, minus the low payoff.', FL], ['p-today', S, 'You used the share price today. The loan is paid back in one year, from the shares in the low case.', FL], ['p-exercise', E, 'You used the exercise price. The loan is worked out with the low price.', FL], ['p-gap', `(${U}-${L})`, 'You used the gap between the two prices. The loan is worked out with the low price.', FL], ['p-exp', `(${p}*${U}+(1-${p})*${L})`, 'You used the expected share price. The loan does not depend on the probabilities.', FL]],
        o: ['-D2', ['o-high', '-D1', 'You subtracted the high payoff. It must be the payoff that belongs to the low price.', FL], ['o-plus', '+D2', 'You added the low payoff. It must be subtracted.', FL], ['o-out', '', 'You did not subtract the payoff of the call.', FL]], f: disc }),
      e1('loan-high-right', 'D4', `=D3*${U}-D1`, 'You did not discount. The loan is paid back in one year, so today it is worth less.', FL),
      e1('loan-shares-today', 'D4', `=D3*${S}`, 'You gave the cost of the shares today. Only a part of it is borrowed.', FL),
      e1('loan-minus-pay', 'D4', `=(D2-D3*${L})/(1+${r})`, 'You turned the subtraction round, so the loan is negative.', FL),
      e1('loan-from-s-pay', 'D4', `=D3*${S}-D1`, 'You took the high payoff off the cost of the shares today. These two belong to different times.', FL),
      ...slots('cx', 'D5', (v) => `=${v.n}*${v.s}${v.l}`, { n: ['D3', ['one-share', '1', 'You used one whole share. The copy only holds delta shares.', FC]], s: [S, ['s-high', U, 'You used the high price. The copy is bought today, at the share price of today.', FC], ['s-low', L, 'You used the low price. The copy is bought today, at the share price of today.', FC], ['s-e', E, 'You used the exercise price. The copy is bought at the share price of today.', FC], ['s-exp', `(${p}*${U}+(1-${p})*${L})`, 'You used the expected share price. The copy is bought at the share price of today.', FC]],
        l: ['-D4', ['l-undisc', `-D4*(1+${r})`, 'You subtracted what the loan costs in one year. Today only the borrowed amount counts.', FC], ['l-out', '', 'You did not subtract the loan. A part of the shares is paid with borrowed money.', FC], ['l-plus', '+D4', 'You added the loan. The borrowed money pays for a part of the shares, so it is subtracted.', FC], ['l-disc', `-D4/(1+${r})`, 'You discounted the loan once more. The amount borrowed already is an amount of today.', FC]] }),
      e1('call-average', 'D5', `=(D1+D2)/2/(1+${r})`, 'You gave both prices the same chance. The value of the call comes from the copy with shares and a loan, not from a guess of the chances.', FC),
      e1('call-average-nodisc', 'D5', '=(D1+D2)/2', 'You took the average of the two payoffs. The value of the call comes from the copy with shares and a loan.', FC),
      e1('call-high-disc', 'D5', `=D1/(1+${r})`, 'You discounted the high payoff, as if the high price was certain.', FC),
      e1('call-prob-share', 'D5', `=MAX(${p}*${U}+(1-${p})*${L}-${E},0)/(1+${r})`, 'You used the expected share price. The call is not worth its discounted expected payoff, because it is risky.', FC),
      e1('call-prob-high', 'D5', `=${p}*D1`, 'You multiplied the high payoff by its probability. The value of the call comes from the copy, not from the probabilities.', FC),
      e1('call-floor', 'D5', `=MAX(D3*${S}-D3*${U}/(1+${r}),0)`, 'You used a loan that is too big (with the high price), so the value fell below zero and MAX turned it into 0.', FC),
      e1('call-gap', 'D5', `=${S}-D4`, 'You used one whole share. The copy only holds delta shares.', FC),
      { alt: { E1: `=${S}*(1+${r})`, E2: `=(E1-${L})/(${U}-${L})`, E3: '=E2*D1+(1-E2)*D2', D5: `=E3/(1+${r})` }, names: { E1: 'Share price grown for one year at the risk-free rate', E2: 'Risk-neutral probability of the high price: (grown share price minus low price) divided by (high price minus low price)', E3: 'Expected payoff with the risk-neutral probability' },
        lib: [e1('q-real', 'E2', `=${p}`, 'You used the probability of the analysts. This method needs the risk-neutral probability, which makes the share earn just the risk-free rate.', '(Share price times (1 + rate) minus low price) / (high price minus low price).'), e1('q-no-grow', 'E2', `=(${S}-${L})/(${U}-${L})`, 'You did not let the share price grow with the risk-free rate first.', 'Multiply the share price by (1 + rate).'), e1('q-turned', 'E2', `=(${U}-E1)/(${U}-${L})`, 'You worked out the probability of the low price.', 'Use grown share price minus low price on top.'),
          e1('q-swap', 'E3', '=(1-E2)*D1+E2*D2', 'You gave the probabilities to the wrong payoffs.', 'The risk-neutral probability belongs to the high payoff.'), e1('q-no-disc', 'D5', '=E3', 'You did not discount the expected payoff back to today.', 'Divide by (1 + rate).'), e1('q-exp', 'D5', `=E3*EXP(-${r})`, 'You discounted with e to the power. The rate here is a normal yearly rate.', 'Divide by (1 + rate).')] },
      { alt: { E1: '=D1-D2', E2: `=${U}-${L}`, D3: '=E1/E2', E3: `=D3*${L}`, E4: '=E3-D2', D4: `=E4/(1+${r})`, E5: `=D3*${S}`, D5: '=E5-D4' }, names: { E1: 'Gap between the two payoffs', E2: 'Gap between the high and the low share price', E3: 'Value of the shares in the low case: delta times low price', E4: 'What the loan costs in one year: shares in the low case minus the low payoff', E5: 'Cost of the shares today: delta times share price' },
        lib: [e1('g-today', 'E2', `=${U}-${S}`, 'You used the share price today. Delta uses the gap between the high and the low price.', 'High price minus low price.'), e1('g-today-low', 'E2', `=${S}-${L}`, 'You used the share price today. Delta uses the gap between the high and the low price.', 'High price minus low price.'), e1('sh-high', 'E3', `=D3*${U}`, 'You used the high price together with the low payoff.', 'Delta times the low price.'), e1('sh-today', 'E3', `=D3*${S}`, 'You used the share price today. The loan is worked out in the low case in one year.', 'Delta times the low price.')] },
      { alt: { E1: `=D3*${U}`, E2: '=E1-D1', D4: `=E2/(1+${r})` }, names: { E1: 'Value of the shares in the high case: delta times high price', E2: 'What the loan costs in one year: shares in the high case minus the high payoff' }, lib: [e1('hi-no-pay', 'E2', '=E1', 'You used the high case but did not subtract the payoff of the call. The loan is what is left of the shares after the call payoff.', 'Subtract the high payoff.'), e1('hi-low-pay', 'E2', '=E1-D2', 'You mixed the high price with the low payoff. Both must belong to the same case.', 'Subtract the high payoff.')] },
    ];
  },
  'black-scholes': (ex, d) => {
    const S = d.at(/Share price/), E = d.at(/Exercise price/), r = d.at(/Risk-free rate/), sg = d.at(/Standard deviation/), days = d.has(/Days to expiry/), m = days ? d.at(/Days to expiry/) : d.at(/Months to expiry/), per = days ? 365 : 12;
    const FP = 'Put = call + exercise price times EXP(minus rate times years) minus share price.';
    const D = discs(r, 'D1', m, per);
    const sigs = [['root', `SQRT(${sg})`, 'You took the square root of the standard deviation, as if it was a variance. The question already gives the standard deviation.', 'Use the standard deviation as it is given.'], ['square', `${sg}^2`, 'You squared the standard deviation, so you used the variance. The formula squares it itself where that is needed.', 'Use the standard deviation as it is given.'], ['half', `${sg}/2`, 'You used half of the standard deviation.', 'Use the standard deviation as it is given.'], ['hundred', `${sg}/100`, 'You divided the standard deviation by 100, although it already is a percentage.', 'Use the standard deviation as it is given.'], ['whole', `${sg}*100`, 'You used the standard deviation as a whole number, not as a percentage.', 'Use the standard deviation as it is given.'], ['time', `${sg}*SQRT(D1)`, 'You already multiplied the standard deviation by the square root of the time. The formula does this itself, so the time counts twice.', 'Use the yearly standard deviation as it is given.'], ['rate', r, 'You used the risk-free rate as the standard deviation.', 'Use the standard deviation.']];
    return [
      ...d1Slots('dx', 'D2', S, E, r, sg, 'D1', { d: [['sig-rate', `(${sg}+${sg}^2/2)*D1`, 'You used the standard deviation where the risk-free rate belongs.', 'Use the risk-free rate.']], q: [['q-raw', `SQRT(${m})`, `You used the ${days ? 'days' : 'months'} under the square root. The standard deviation is per year, so the time must be in years.`, 'Use SQRT(years).']] }),
      ...sigs.map(([n, v, why, fix]) => ({ id: 'sig-' + n, step: 'D2', wrong: `=(LN(${S}/${E})+(${r}+(${v})^2/2)*D1)/((${v})*SQRT(D1))`, why, fix })),
      ...wrongTimes('D1', m, per).map(([n, v, why, fix]) => ({ id: 'time-' + n, step: 'D1', wrong: `=${v}`, why, fix })),
      ...wrongTimes('D1', m, per).map(([n, v, why, fix]) => ({ id: 'd1time-' + n, step: 'D2', over: { D1: `=${v}`, D2: `=(LN(${S}/${E})+(${r}+${sg}^2/2)*D1)/(${sg}*SQRT(D1))` }, why, fix })),
      ...d2Alts('ex', 'D3', 'D2', sg, 'D1', r),
      e1('n1-round', 'D4', '=NORMSDIST(ROUND(D2,1))', 'You rounded d1 to one decimal first. A small rounding in the middle moves the final answer.', 'Use d1 with all its decimals.'), e1('n1-round2', 'D4', '=NORMSDIST(ROUND(D2,2))', 'You rounded d1 to two decimals first. A small rounding in the middle moves the final answer.', 'Use d1 with all its decimals.'),
      e1('n2-round', 'D5', '=NORMSDIST(ROUND(D3,1))', 'You rounded d2 to one decimal first. A small rounding in the middle moves the final answer.', 'Use d2 with all its decimals.'), e1('n2-round2', 'D5', '=NORMSDIST(ROUND(D3,2))', 'You rounded d2 to two decimals first. A small rounding in the middle moves the final answer.', 'Use d2 with all its decimals.'),
      e1('n1-density', 'D4', '=NORMDIST(D2,0,1,FALSE)', 'You used the height of the normal curve. The formula needs the area to the left of d1.', 'Use NORMSDIST(d1).'), e1('n2-density', 'D5', '=NORMDIST(D3,0,1,FALSE)', 'You used the height of the normal curve. The formula needs the area to the left of d2.', 'Use NORMSDIST(d2).'),
      e1('n1-neg', 'D4', '=NORMSDIST(-D2)', 'You used N of minus d1, which belongs to a put.', 'Use NORMSDIST(d1).'), e1('n2-neg', 'D5', '=NORMSDIST(-D3)', 'You used N of minus d2, which belongs to a put.', 'Use NORMSDIST(d2).'), e1('n2-is-d1', 'D5', '=NORMSDIST(D2)', 'You used d1 again. The second part needs d2.', 'Use NORMSDIST(d2).'),
      ...D.map(([n, v, why, fix]) => e1('fac-' + n, 'D6', `=${v}`, why, fix)),
      ...callSlots('cx', 'D7', S, E, 'D4', 'D5', 'D2', 'D3', 'D6', r, 'D1', m, per),
      e1('call-simple', 'D7', `=(${S}-${E})*D4`, 'You multiplied the gap between the share price and the exercise price by N(d1). Each price has its own probability, and the exercise price is discounted.', 'Share price times N(d1), minus the discounted exercise price times N(d2).'),
      ...slots('px', 'D8', (v) => `=${E}*${v.d}${v.c}${v.s}`, { d: ['D6', ...D], c: priceAlts('call', 'D7', '+', 'call value', FP), s: priceAlts('share', S, '-', 'share price', FP).concat([['share-disc', `-${S}*D6`, 'You discounted the share price. It already is a price of today.', FP]]) }),
      e1('put-whole-disc', 'D8', `=(D7+${E}-${S})*D6`, 'You discounted the whole sum. Only the exercise price is paid later.', 'Discount only the exercise price.'),
      e1('put-neg', 'D8', '=-D7', 'You only turned the sign of the call. A put is another option with its own value.', FP), e1('put-same', 'D8', '=D7', 'You gave the call value again. A put with the same terms has another value.', FP),
      e1('put-gap-disc', 'D8', `=D7+(${E}-${S})*D6`, 'You discounted the gap between exercise price and share price. The share price already is a price of today.', 'Discount only the exercise price.'),
      e1('put-one-minus-call', 'D8', '=1-D7', 'You took the call off 1. That works for probabilities, not for option values.', FP),
      { alt: { E1: `=${sg}*1`, E2: `=LN(${S}/${E})`, E3: `=(${r}+E1^2/2)*D1`, E4: '=E1*SQRT(D1)', D2: '=(E2+E3)/E4', D3: '=D2-E4', E5: `=${E}*D6`, E6: `=${S}*D4`, E7: '=E5*D5', D7: '=E6-E7', D8: `=D7+E5-${S}` },
        names: { E1: 'Standard deviation: the number given in the question', E2: 'Natural log of share price divided by exercise price', E3: 'Rate part of d1: (rate plus half the variance) times years', E4: 'Standard deviation for the whole time: standard deviation times the square root of the years', E5: 'Value today of the exercise price', E6: 'First part of the call: share price times N(d1)', E7: 'Second part of the call: value today of the exercise price times N(d2)' },
        lib: [...sigs.map(([n, v, why, fix]) => e1('s-' + n, 'E1', `=${v}`, why, fix)), e1('ln-turned', 'E2', `=LN(${E}/${S})`, 'You divided the exercise price by the share price. It must be the other way round.', 'LN(share price / exercise price).'), e1('ln-10', 'E2', `=LOG10(${S}/${E})`, 'You used LOG with base 10. The formula needs the natural logarithm.', 'Use LN.'),
          e1('dr-no-half', 'E3', `=(${r}+E1^2)*D1`, 'You did not divide the variance by 2.', 'Rate + sigma^2 / 2.'), e1('dr-no-sq', 'E3', `=(${r}+E1/2)*D1`, 'You did not square the standard deviation.', 'Rate + sigma^2 / 2.'), e1('dr-minus', 'E3', `=(${r}-E1^2/2)*D1`, 'You subtracted half the variance. In d1 it is added.', 'Rate + sigma^2 / 2.'), e1('dr-no-t', 'E3', `=${r}+E1^2/2`, 'You forgot to multiply by the years.', 'Multiply the bracket by the years.'),
          { ...e1('st-no-root-all', 'E4', '=E1*D1', 'You multiplied the standard deviation by the years. It must be the square root of the years, because risk grows more slowly than time.', 'Sigma times SQRT(years).'), over: { E4: '=E1*D1', D2: `=(E2+${r}*D1+E4^2/2)/E4`, D3: '=D2-E4' } }, e1('st-no-root', 'E4', '=E1*D1', 'You multiplied by the years. It must be the square root of the years.', 'Sigma times SQRT(years).'), e1('st-raw', 'E4', `=E1*SQRT(${m})`, `You used the ${days ? 'days' : 'months'} under the square root. The time must be in years.`, 'Sigma times SQRT(years).'), e1('st-out', 'E4', '=E1', 'You left out the square root of the years.', 'Sigma times SQRT(years).'), e1('st-in', 'E4', '=SQRT(E1*D1)', 'You put the standard deviation inside the square root.', 'Sigma times SQRT(years).'),
          e1('part-e', 'E7', `=${E}*D5`, 'You did not discount the exercise price.', 'Use the value today of the exercise price.')] },
      { alt: { E1: '=1-D4', E2: '=1-D5', D8: `=${E}*D6*E2-${S}*E1` }, names: { E1: 'N(-d1): 1 minus N(d1)', E2: 'N(-d2): 1 minus N(d2)' },
        lib: [e1('pt-turned', 'D8', `=${S}*E1-${E}*D6*E2`, 'You turned the two parts round. In a put the exercise price is received and the share is given away.', 'Discounted exercise price times N(-d2), minus share price times N(-d1).'), e1('pt-nodisc', 'D8', `=${E}*E2-${S}*E1`, 'You did not discount the exercise price.', DF), e1('pt-swap', 'D8', `=${E}*D6*E1-${S}*E2`, 'You swapped N(-d1) and N(-d2).', 'N(-d2) goes with the exercise price, N(-d1) with the share price.')] },
    ];
  },
  'executive-options': (ex, d) => {
    const S = d.at(/Share price/), E = d.at(/Exercise price/), T = d.at(/Years/), r = d.at(/Risk-free/), v = d.at(/Variance/), N = d.at(/Number of options/);
    const FT = 'Value of one option times the number of options.', F = 'Share price times N(d1), minus the discounted exercise price times N(d2).';
    const D = discs(r, T, null);
    const over = (id, sd, why, fix) => ({ id, step: 'D1', wrong: `=${sd}`, why, fix });
    return [
      over('sd-half', `${v}/2`, 'You divided the variance by 2. The standard deviation is the square root of the variance.', 'Use SQRT(variance).'), over('sd-years', `SQRT(${v}*${T})`, 'You already multiplied the variance by the years. The d1 formula does this itself, so the years count twice.', 'Use SQRT(variance) only.'), over('sd-over-years', `SQRT(${v}/${T})`, 'You divided the variance by the years. It already is the variance of one year.', 'Use SQRT(variance) only.'), over('sd-root-twice', `SQRT(SQRT(${v}))`, 'You took the square root twice.', 'Use SQRT(variance), once.'), over('sd-over-root', `${v}/SQRT(${T})`, 'You did not take the square root of the variance.', 'Use SQRT(variance).'),
      ...d1Slots('dx', 'D2', S, E, r, 'D1', T, { d: [['var-squared', `(${r}+${v}^2/2)*${T}`, 'You squared the variance. The variance already is the standard deviation squared.', 'Use the variance divided by 2, or the standard deviation squared divided by 2.'], ['var-root', `(${r}+SQRT(${v})/2)*${T}`, 'You used half of the standard deviation. It must be half of the variance.', 'Use the variance divided by 2.']] }),
      e1('d1-var-below', 'D2', `=(LN(${S}/${E})+(${r}+${v}/2)*${T})/(${v}*SQRT(${T}))`, 'You used the variance below the line. It must be the standard deviation.', 'Use SQRT(variance) below the line.'),
      e1('d1-zero', 'D2', '=0', 'You set d1 to zero because the share price equals the exercise price. Only the LN part is zero then. The part with the rate and the variance stays.', 'd1 = (rate + variance / 2) times years, divided by (sigma times SQRT(years)).'),
      ...d2Alts('ex', 'D3', 'D2', 'D1', T, r), e1('d2-var-used', 'D3', `=D2-${v}*SQRT(${T})`, 'You used the variance. It must be the standard deviation.', 'd2 = d1 minus sigma times SQRT(years).'),
      e1('n1-round', 'D4', '=NORMSDIST(ROUND(D2,1))', 'You rounded d1 to one decimal first. A small rounding in the middle moves the final answer.', 'Use d1 with all its decimals.'), e1('n2-round', 'D5', '=NORMSDIST(ROUND(D3,1))', 'You rounded d2 to one decimal first. A small rounding in the middle moves the final answer.', 'Use d2 with all its decimals.'),
      e1('n1-density', 'D4', '=NORMDIST(D2,0,1,FALSE)', 'You used the height of the normal curve. The formula needs the area to the left of d1.', 'Use NORMSDIST(d1).'), e1('n2-density', 'D5', '=NORMDIST(D3,0,1,FALSE)', 'You used the height of the normal curve. The formula needs the area to the left of d2.', 'Use NORMSDIST(d2).'), e1('n2-is-d1', 'D5', '=NORMSDIST(D2)', 'You used d1 again. The second part needs d2.', 'Use NORMSDIST(d2).'),
      ...D.map(([n, w, why, fix]) => e1('fac-' + n, 'D6', `=${w}`, why, fix)),
      ...callSlots('cx', 'D7', S, E, 'D4', 'D5', 'D2', 'D3', 'D6', r, T, null, 12).filter((e) => !/s-is-e|e-is-s/.test(e.id)),
      e1('rule-of-thumb', 'D7', `=0.4*${S}*D1*SQRT(${T})`, 'You used a rule of thumb: 0.4 times share price times standard deviation times the square root of the years. It leaves out the interest rate, and over many years that matters a lot.', 'Use the full Black-Scholes formula: share price times N(d1), minus the discounted exercise price times N(d2).'),
      e1('rule-of-thumb-var', 'D7', `=0.4*${S}*${v}*SQRT(${T})`, 'You used a rule of thumb, and with the variance in it. The rule leaves out the interest rate.', 'Use the full Black-Scholes formula.'),
      e1('intrinsic', 'D7', `=MAX(${S}-${E},0)`, 'You compared only the share price and the exercise price of today. The option can become valuable later, so it is worth more than zero now.', F),
      e1('grown-gap', 'D7', `=${S}*EXP(${r}*${T})-${E}`, 'You let the share price grow with the risk-free rate and subtracted the exercise price. The value of an option also depends on the risk of the share.', F),
      e1('value-grown', 'D7', `=(${S}*D4-${E}*D6*D5)*EXP(${r}*${T})`, 'You moved the option value to the end of the years. The question asks what the option is worth today.', F),
      ...slots('tx', 'D8', (x) => `=D7*${x.n}${x.t}`, { n: [N, ['n-years', `${N}*${T}`, 'You multiplied by the years too. The options are given only once.', FT], ['n-per-year', `${N}/${T}`, 'You divided by the years. The question asks for the whole grant.', FT], ['n-tenth', `${N}/10`, 'You used ten times too few options.', 'Click the cell with the number of options instead of typing it.'], ['n-ten', `${N}*10`, 'You used ten times too many options.', 'Click the cell with the number of options instead of typing it.'], ['n-million', `${N}/1000000`, 'You used the number of options in millions. The total must be the full amount.', 'Use the full number of options.'], ['n-thousand', `${N}/1000`, 'You used the number of options in thousands. The total must be the full amount.', 'Use the full number of options.']],
        t: ['', ['disc', '*D6', 'You discounted the total over the years. The option value already is a value of today.', FT], ['grown', `*EXP(${r}*${T})`, 'You let the total grow over the years. The question asks for the value today.', FT], ['disc-yearly', `/(1+${r})^${T}`, 'You discounted the total over the years. The option value already is a value of today.', FT], ['tax', '*0.75', 'You took tax off. The question says nothing about tax.', FT]] }),
      e1('total-exercise', 'D8', `=${E}*${N}`, 'You multiplied the number of options by the exercise price. That is what the CEO would pay, not what the options are worth.', FT),
      e1('total-minus-cost', 'D8', `=D7*${N}-${E}*${N}`, 'You subtracted the exercise price. It is already in the option value.', FT),
      e1('total-share', 'D8', `=(D7+${S})*${N}`, 'You added the share price to the option value.', FT),
      { alt: { E1: `=(${r}+D1^2/2)*${T}`, E2: `=D1*SQRT(${T})`, D2: `=(LN(${S}/${E})+E1)/E2`, D3: '=D2-E2', E3: `=${E}*D6`, E4: `=${S}*D4`, E5: '=E3*D5', D7: '=E4-E5' }, names: { E1: 'Rate part of d1: (rate plus half the variance) times years', E2: 'Standard deviation for all the years: standard deviation times the square root of the years', E3: 'Value today of the exercise price', E4: 'First part: share price times N(d1)', E5: 'Second part: value today of the exercise price times N(d2)' },
        lib: [e1('dr-no-half', 'E1', `=(${r}+D1^2)*${T}`, 'You did not divide the variance by 2.', 'Rate + variance / 2.'), e1('dr-sq', 'E1', `=(${r}+${v}^2/2)*${T}`, 'You squared the variance. It already is the standard deviation squared.', 'Rate + variance / 2.'), e1('dr-sd', 'E1', `=(${r}+D1/2)*${T}`, 'You used half of the standard deviation. It must be half of the variance.', 'Rate + variance / 2.'), e1('dr-minus', 'E1', `=(${r}-D1^2/2)*${T}`, 'You subtracted half the variance. In d1 it is added.', 'Rate + variance / 2.'), e1('dr-no-t', 'E1', `=${r}+D1^2/2`, 'You forgot to multiply by the years.', 'Multiply the bracket by the years.'),
          { ...e1('st-no-root-all', 'E2', `=D1*${T}`, 'You multiplied the standard deviation by the years. It must be the square root of the years, because risk grows more slowly than time.', 'Sigma times SQRT(years).'), over: { E2: `=D1*${T}`, D2: `=(LN(${S}/${E})+${r}*${T}+E2^2/2)/E2`, D3: '=D2-E2' } }, e1('st-no-root', 'E2', `=D1*${T}`, 'You multiplied by the years. It must be the square root of the years.', 'Sigma times SQRT(years).'), e1('st-var', 'E2', `=${v}*SQRT(${T})`, 'You used the variance. It must be the standard deviation.', 'Sigma times SQRT(years).'), e1('st-out', 'E2', '=D1', 'You left out the square root of the years.', 'Sigma times SQRT(years).')] },
    ];
  },
  'intrinsic': (ex, d) => {
    const S = d.at(/Share price/), Ec = d.at(/Call exercise/), C = d.at(/Call price/), Ep = d.at(/Put exercise/), P = d.at(/Put price/);
    const F1 = 'MAX(share price minus call exercise price, 0).', F2 = 'Call price minus the intrinsic value of the call.', F3 = 'MAX(put exercise price minus share price, 0).', F4 = 'Put price minus the intrinsic value of the put.';
    const inn = numOf(ex, /Share price/), ci = inn > numOf(ex, /Call exercise/), pi = numOf(ex, /Put exercise/) > inn;
    const ot = (id, step, base, F) => [e1(id + '-half-year', step, `=${base}*6/12`, 'You multiplied by 6/12 because the options run for six months. The option price already is for the whole time, so nothing is multiplied.', F), e1(id + '-six', step, `=${base}/6`, 'You divided by the six months. The question asks for the whole value.', F), e1(id + '-pct', step, `=${base}/${S}`, 'You divided by the share price. The question asks for an amount of money.', F), e1(id + '-floor', step, `=${base}*100`, 'You multiplied by 100 shares. The values are for one share.', F)];
    return [
      e1('c-put-strike', 'D1', `=MAX(${S}-${Ep},0)`, 'You used the exercise price of the put for the call. The two options have different exercise prices.', F1),
      e1('c-both', 'D1', `=MAX(${Ec}-${S},${S}-${Ec})`, 'You took the size of the gap without looking at its direction. A call is only worth using when the share price is above the exercise price.', F1),
      e1('c-minus-price', 'D1', `=MAX(${S}-${Ec}-${C},0)`, 'You took the option price off too. The intrinsic value only compares the share price with the exercise price.', F1),
      e1('c-minus-price-nf', 'D1', `=${S}-${Ec}-${C}`, 'You took the option price off too. The intrinsic value only compares the share price with the exercise price, and it is never below zero.', F1),
      e1('c-plus-price', 'D1', `=MAX(${S}-${Ec},0)+${C}`, 'You added the option price. The intrinsic value only compares the share price with the exercise price.', F1),
      e1('c-exercise', 'D1', `=${Ec}`, 'You gave the exercise price itself.', F1), e1('c-is-tv', 'D1', `=${C}-MAX(${S}-${Ec},0)`, 'You gave the time value. The intrinsic value is what the option is worth if it is used now.', F1),
      ci && e1('c-min', 'D1', `=MIN(${S}-${Ec},0)`, 'You used MIN. The intrinsic value is the gap when it is positive, and zero otherwise, so it needs MAX.', F1),
      e1('c-disc', 'D1', `=MAX(${S}-${Ec},0)/1.05`, 'You discounted the gap. The intrinsic value is what the option is worth if it is used now.', F1),
      ...slots('ctv', 'D2', (v) => `=${v.p}-${v.i}`, { p: [C, ['put-price', P, 'You used the price of the put.', F2], ['share', S, 'You used the share price. The time value is a part of the option price.', F2], ['strike', Ec, 'You used the exercise price. The time value is a part of the option price.', F2]], i: ['D1', ['abs', `ABS(${S}-${Ec})`, 'You took off the size of the gap, although this option is not worth using now. Then its intrinsic value is zero.', F2], ['put-int', 'D3', 'You took off the intrinsic value of the put.', F2], ci && ['none', '0', 'You did not take the intrinsic value off.', F2], ['twice', '2*D1', 'You took the intrinsic value off twice.', F2]] }),
      e1('ctv-neg-gap', 'D2', `=${C}-(${S}-${Ec})`, 'You took off a negative gap, so the time value became too big. The intrinsic value is never below zero.', F2),
      e1('ctv-is-int', 'D2', '=D1', 'You gave the intrinsic value again. The time value is what is left of the option price.', F2), e1('ctv-zero', 'D2', `=MAX(${C}-ABS(${S}-${Ec}),0)`, 'You took off the size of the gap, although this option is not worth using now. Then its intrinsic value is zero.', F2),
      ...ot('ct', 'D2', `(${C}-D1)`, F2),
      e1('p-both', 'D3', `=MAX(${Ep}-${S},${S}-${Ep})`, 'You took the size of the gap without looking at its direction. A put is only worth using when the exercise price is above the share price.', F3),
      e1('p-minus-price', 'D3', `=MAX(${Ep}-${S}-${P},0)`, 'You took the option price off too. The intrinsic value only compares the exercise price with the share price.', F3),
      e1('p-minus-price-nf', 'D3', `=${Ep}-${S}-${P}`, 'You took the option price off too. The intrinsic value only compares the exercise price with the share price.', F3),
      e1('p-is-price', 'D3', `=${P}`, 'You gave the price of the put. The intrinsic value is only the part you would get by using the put now.', F3), e1('p-exercise', 'D3', `=${Ep}`, 'You gave the exercise price itself.', F3),
      e1('p-is-tv', 'D3', `=${P}-MAX(${Ep}-${S},0)`, 'You gave the time value. The intrinsic value is what the option is worth if it is used now.', F3),
      e1('p-from-call', 'D3', `=MAX(${Ep}-${Ec},0)`, 'You compared the two exercise prices. The intrinsic value compares the exercise price with the share price.', F3), pi && e1('p-zero', 'D3', '=0', 'Your put has no intrinsic value, but the exercise price is above the share price. So the put is worth using now.', F3), e1('p-call-price', 'D3', `=MAX(${Ep}-${S},0)-${C}`, 'You took the call price off. The intrinsic value only compares the exercise price with the share price.', F3),
      ...slots('ptv', 'D4', (v) => `=${v.p}-${v.i}`, { p: [P, ['call-price', C, 'You used the price of the call.', F4], ['share', S, 'You used the share price. The time value is a part of the option price.', F4], ['strike', Ep, 'You used the exercise price. The time value is a part of the option price.', F4]], i: ['D3', ['abs', `ABS(${Ep}-${S})`, 'You took off the size of the gap, although this option is not worth using now. Then its intrinsic value is zero.', F4], ['call-int', 'D1', 'You took off the intrinsic value of the call.', F4], ['call-gap', `MAX(${Ec}-${S},0)`, 'You used the exercise price of the call in the intrinsic value of the put.', F4], pi && ['none', '0', 'You did not take the intrinsic value off.', F4], ['twice', '2*D3', 'You took the intrinsic value off twice.', F4]] }),
      e1('ptv-neg-gap', 'D4', `=${P}-(${S}-${Ep})`, 'You turned the gap round. The intrinsic value of a put is the exercise price minus the share price.', F4), e1('ptv-is-int', 'D4', '=D3', 'You gave the intrinsic value again. The time value is what is left of the option price.', F4), e1('ptv-is-call', 'D4', '=D2', 'You used the time value of the call. The put has its own.', F4),
      ...ot('pt', 'D4', `(${P}-D3)`, F4),
      { alt: { E1: `=${S}-${Ec}`, D1: '=MAX(E1,0)', E2: `=${Ep}-${S}`, D3: '=MAX(E2,0)' }, names: { E1: 'Gap for the call: share price minus exercise price', E2: 'Gap for the put: exercise price minus share price' }, lib: [e1('gap-c', 'E1', `=${Ec}-${S}`, 'You turned the gap round. A call gives the right to buy, so it is worth using when the share price is above the exercise price.', 'Share price minus exercise price.'), e1('gap-p', 'E2', `=${S}-${Ep}`, 'You turned the gap round. A put gives the right to sell, so it is worth using when the exercise price is above the share price.', 'Exercise price minus share price.')] },
    ];
  },
  'parity-monthly': (ex, d) => {
    const S = d.at(/^Share price/), E = d.at(/Exercise price/), C = d.at(/Call price/), r = d.at(/per month/), m = d.at(/^Months/), n = numOf(ex, /^Months/);
    const F1 = 'Exercise price divided by (1 + monthly rate) to the power of the number of months.', F2 = 'Call price plus present value of the exercise price minus share price.';
    const D = [
      ['none', '1', 'You did not discount the exercise price. It is paid later, so it is worth less today.', F1], ['one-more', `1/(1+${r})^(${m}+1)`, 'You discounted for one month too many.', 'Discount exactly as many times as there are months.'], ['one-less', `1/(1+${r})^(${m}-1)`, 'You discounted for one month too few.', 'Discount exactly as many times as there are months.'],
      ['simple', `1/(1+${r}*${m})`, 'You used simple interest: the monthly rate times the months. Interest is also earned on earlier interest, so use a power.', F1], ['exp', `EXP(-${r}*${m})`, 'You used e to the power, which is for a continuously compounded rate. This rate is per month.', F1], ['year-back', `1/(1+${r}*12)^(${m}/12)`, 'You multiplied the monthly rate by 12 to get a yearly rate and then discounted for a part of the year. That leaves out the interest on interest. The rate per month fits the months directly.', F1],
      ['twelfth', `1/(1+${r}/12)^${m}`, 'You divided the rate by 12. It already is a rate per month.', F1], ['year-rate', `1/(1+${r}*12)^${m}`, 'You used a yearly rate for every month.', F1], ['years-power', `1/(1+${r})^(${m}/12)`, 'You turned the months into years, but the rate is per month. Then the power must be the number of months.', F1], ['exp-years', `EXP(-${r}*${m}/12)`, 'You divided the months by 12, but the rate in the question is already a rate per MONTH, so the time must be counted in months. And e to the power belongs to a continuously compounded rate. This rate is added once a month.', F1], ['one', `1/(1+${r})`, 'You discounted for one month only.', F1], ['twelve', `1/(1+${r})^12`, 'You discounted for 12 months. The option runs for a shorter time.', F1], ['times-n', `1/((1+${r})*${m})`, 'You multiplied by the number of months instead of using it as a power.', F1], ['straight', `(1-${r}*${m})`, 'You took the interest off in a straight line.', F1], ['minus-power', `(1-${r})^${m}`, 'You used 1 minus the rate. To bring money back to today you divide by 1 plus the rate.', F1], ['whole', `1/(1+${r}*100)^${m}`, 'You used the rate as a whole number instead of a percentage.', 'Click the cell with the rate, or type it with a % sign.'], ['ten', `1/(1+${r}*10)^${m}`, 'You used a rate that is ten times too big.', 'Click the cell with the rate instead of typing it.'], ['twice', `1/(1+${r})^(2*${m})`, 'You discounted two times.', 'Discount once.'], ['half', `1/(1+${r}/2)^${m}`, 'You used half of the monthly rate.', F1]];
    const tab = {}, nm = {}, tl = []; for (let i = 2; i <= Math.min(n, 12); i++) { tab['E' + i] = i === 2 ? `=${E}/(1+${r})/(1+${r})` : `=E${i - 1}/(1+${r})`; nm['E' + i] = `Exercise price brought back ${i} month${i > 1 ? 's' : ''}`; }
    return [
      ...D.map(([k, v, why, fix]) => e1('pv-' + k, 'D1', `=${E}*${v}`, why, fix)),
      e1('sum-first', 'D1', `=(${E}+${C})/(1+${r})^${m}`, 'You added the call price to the exercise price before you discounted. The call price already is a price of today, so only the exercise price is discounted.', 'Discount the exercise price alone. Add the call price after that.'),
      e1('pv-gap-first', 'D1', `=(${E}-${S})/(1+${r})^${m}`, 'You took the share price off before you discounted. The share price already is a price of today.', 'Discount the exercise price alone.'),
      e1('pv-all-first', 'D1', `=(${E}+${C}-${S})/(1+${r})^${m}`, 'You discounted the whole sum. Only the exercise price is paid later.', 'Discount the exercise price alone.'),
      e1('pv-interest', 'D1', `=${E}-${E}/(1+${r})^${m}`, 'You gave the interest part. The question asks for the value today itself.', F1),
      ...slots('px', 'D2', (v) => `=${E}*${v.d}${v.c}${v.s}`, { d: [`1/(1+${r})^${m}`, ...D], c: priceAlts('call', C, '+', 'call price', F2).concat([['call-disc', `+${C}/(1+${r})^${m}`, 'You discounted the call price. It already is a price of today.', F2]]), s: priceAlts('share', S, '-', 'share price', F2).concat([['share-disc', `-${S}/(1+${r})^${m}`, 'You discounted the share price. It already is a price of today.', F2]]) }),
      e1('put-factor', 'D2', `=${C}+D1/(1+${r})^${m}-${S}`, 'You discounted the exercise price two times.', 'Use the present value of the exercise price as it is.'),
      { alt: { E1: `=(1+${r})^${m}`, D1: `=${E}/E1`, E2: `=D1-${S}`, D2: `=${C}+E2` }, names: { E1: 'Growth factor: (1 + monthly rate) to the power of the number of months', E2: 'Present value of the exercise price minus the share price' }, lib: [e1('g-simple', 'E1', `=1+${r}*${m}`, 'You used simple interest. Interest is also earned on earlier interest, so use a power.', '(1 + monthly rate) to the power of the months.'), e1('g-years', 'E1', `=(1+${r})^(${m}/12)`, 'You turned the months into years, but the rate is per month.', 'Use the number of months as the power.'), e1('g-exp', 'E1', `=EXP(${r}*${m})`, 'You used e to the power. This rate is per month, not continuously compounded.', '(1 + monthly rate) to the power of the months.'), e1('g-times', 'D1', `=${E}*E1`, 'You multiplied by the growth factor. To bring money back to today you divide.', 'Divide by the factor.')] },
      n >= 3 && n <= 12 && { alt: { ...tab, D1: '=E' + n }, names: nm, lib: tl },
      { alt: { E1: `=1/(1+${r})^${m}`, D1: `=${E}*E1` }, names: { E1: 'Discount factor: 1 divided by (1 + monthly rate) to the power of the months' }, lib: D.map(([k, v, why, fix]) => e1('f-' + k, 'E1', `=${v}`, why, fix)) },
    ];
  },
  'parity-put': (ex, d) => {
    const S = d.at(/^Share price/), E = d.at(/^Exercise price/), C = d.at(/^Call price/), r = d.at(/^Risk-free rate/), m = d.at(/^Months to expiry/);
    const F = 'Put = call price + exercise price times EXP(minus rate times years) minus share price.', D = discs(r, 'D1', m);
    return [
      ...names3('D1', m, sameGap(ex)), ...D.map(([n, v, why, fix]) => e1('pv-' + n, 'D2', `=${E}*${v}`, why, fix)),
      ...slots('px', 'D3', (v) => `=${E}*${v.d}${v.c}${v.s}`, { d: [`EXP(-${r}*D1)`, ...D], c: priceAlts('call', C, '+', 'call price', F).concat([['call-disc', `+${C}*EXP(-${r}*D1)`, 'You discounted the call price. It already is a price of today.', F]]), s: priceAlts('share', S, '-', 'share price', F).concat([['share-disc', `-${S}*EXP(-${r}*D1)`, 'You discounted the share price. It already is a price of today.', F], ['share-grown', `-${S}*EXP(${r}*D1)`, 'You let the share price grow. It already is a price of today.', F]]) }),
      e1('gap-disc-call', 'D3', `=${C}+(${E}-${S})*EXP(-${r}*D1)`, 'You discounted the gap between exercise price and share price. The share price already is a price of today.', 'Discount only the exercise price.'),
      e1('gap-only', 'D3', `=${E}-${S}`, 'You only took the gap between exercise price and share price.', F), e1('gap-floor', 'D3', `=MAX(${E}-${S},0)`, 'You only looked at what the put is worth if it is used now. It is worth more, because the price can still move.', F),
      e1('pv-gap-floor', 'D3', `=MAX(D2-${S},0)`, 'You left the call price out of put-call parity.', F), e1('scaled', 'D3', `=${C}*${E}/${S}`, 'You scaled the call price by exercise price divided by share price. There is no such rule. The fair put comes from put-call parity.', F),
      e1('gap-minus-call', 'D3', `=${E}-${S}-${C}`, 'You subtracted the call price and did not discount the exercise price.', F),
      e1('same-time-value', 'D3', `=${E}-${S}+${C}-MAX(${S}-${E},0)`, 'You gave the put the same time value as the call. That leaves out the interest on the exercise price.', F),
      ...['call-plus-e', 'e-plus'].map((id, i) => e1(id, i ? 'D3' : 'D2', i ? `=(${C}+${E})*EXP(-${r}*D1)-${S}` : `=(${E}+${C})*EXP(-${r}*D1)`, 'You added the call price to the exercise price before you discounted. The call price already is a price of today.', 'Discount only the exercise price.')),
      { alt: { E1: `=EXP(-${r}*D1)`, D2: `=${E}*E1`, E2: `=${C}+D2`, D3: `=E2-${S}` }, names: { E1: 'Discount factor: e to the power of minus rate times years', E2: 'Call price plus present value of the exercise price' }, lib: [...D.map(([n, v, why, fix]) => e1('f-' + n, 'E1', `=${v}`, why, fix)), e1('side-minus', 'E2', `=D2-${C}`, 'You subtracted the call price. In put-call parity the call and the exercise price stand on the same side.', 'Call price plus present value of the exercise price.')] },
      { alt: { E1: `=${r}*D1`, D2: `=${E}*EXP(-E1)`, E2: `=D2-${S}`, D3: `=${C}+E2` }, names: { E1: 'Interest rate for the whole time: rate times years', E2: 'Present value of the exercise price minus the share price' }, lib: [e1('rt-raw', 'E1', `=${r}*${m}`, 'You multiplied the yearly rate by the months. The time must be in years.', 'Divide the months by 12 first.'), e1('rt-month', 'E1', `=${r}/12`, 'You used the rate of one month only.', 'Rate times months divided by 12.'), e1('rt-plus', 'D2', `=${E}*EXP(E1)`, 'You left out the minus sign in EXP, so the exercise price grows.', DF)] },
    ];
  },
  'parity-solve': (ex, d) => {
    const r = d.at(/Risk-free/), m = d.at(/Months to expiry/), D = discs(r, 'D1', m), out = [...names3('D1', m, sameGap(ex))];
    const S = d.has(/Share price/) && d.at(/Share price/), C = d.has(/Call price/) && d.at(/Call price/), P = d.has(/Put price/) && d.at(/Put price/), E = d.has(/Exercise price/) && d.at(/Exercise price/);
    const disc = `EXP(-${r}*D1)`, dA = (id, c, sg, what) => [id + '-disc', `${sg}${c}*${disc}`, `You discounted the ${what}. It already is a price of today.`, 'Discount only the exercise price.'];
    const DN = D.map(([n, v, why, fix]) => [n, v, why, fix]);
    if (!E) {
      const F = 'Exercise price = (share price + put price minus call price) times EXP(rate times years).';
      const G = [['none', '1', 'You did not move the amount forward to expiry. The exercise price is paid later, so interest is added.', F], ['disc', disc, 'You discounted. Here you go from today to expiry, so the amount must grow.', F], ['yearly', `(1+${r})^D1`, 'You let the amount grow with 1 plus the rate. The rate is continuously compounded, so use EXP.', F], ['simple', `(1+${r}*D1)`, 'You used simple interest. The rate is continuously compounded, so use EXP.', F], ['raw', `EXP(${r}*${m})`, 'You used the months as if they were years.', 'Divide the months by 12 first.'], ['yearly-raw', `(1+${r})^${m}`, 'You used 1 plus the rate and the months as if they were years.', F], ['full-year', `EXP(${r})`, 'You let the amount grow for one whole year.', F], ['monthly', `(1+${r}/12)^${m}`, 'You compounded every month. The rate is continuously compounded, so use EXP.', F], ['ten', `10^(${r}*D1)`, 'You used 10 to the power instead of e to the power.', 'Use EXP(rate times years).'], ['turned', `EXP(${r}/D1)`, 'You turned the time upside down.', 'Multiply the rate by months divided by 12.'], ['one-month', `EXP(${r}/12)`, 'You let the amount grow for one month only.', F], ['whole', `EXP(100*${r}*D1)`, 'You used the rate as a whole number instead of a percentage.', 'Click the cell with the rate.']];
      return [...out, e1('pv-no-put', 'D2', `=${S}-${C}`, 'You left out the put price.', F), e1('pv-no-call', 'D2', `=${S}+${P}`, 'You left out the call price.', F), e1('pv-no-share', 'D2', `=${P}-${C}`, 'You left out the share price.', F), e1('pv-turned', 'D2', `=${C}-${P}-${S}`, 'You turned all the signs round.', F),
        ...slots('sx', 'D3', (v) => `=(${v.s}${v.p}${v.c})*${v.g}`, { s: [S, ['share-out', '0', 'You left out the share price.', F]], p: priceAlts('put', P, '+', 'put price', F), c: priceAlts('call', C, '-', 'call price', F), g: [`EXP(${r}*D1)`, ...G] }),
        e1('grow-share-only', 'D3', `=${S}*EXP(${r}*D1)+${P}-${C}`, 'You let only the share price grow. The whole amount of today must be moved forward.', F), e1('grow-options-only', 'D3', `=${S}+(${P}-${C})*EXP(${r}*D1)`, 'You let only the option prices grow. The whole amount of today must be moved forward.', F), e1('swapped-grow', 'D3', `=(${S}+${C}-${P})*EXP(${r}*D1)`, 'You swapped the call and the put. The put price is added and the call price is subtracted.', F),
        { alt: { E1: `=EXP(${r}*D1)`, D3: '=D2*E1' }, names: { E1: 'Growth factor: e to the power of rate times years' }, lib: G.map(([n, v, why, fix]) => e1('g-' + n, 'E1', `=${v}`, why, fix)) },
        { alt: { E1: `=${disc}`, D3: '=D2/E1' }, names: { E1: 'Discount factor: e to the power of minus rate times years' }, lib: [e1('times-factor', 'D3', '=D2*E1', 'You multiplied by the discount factor. Here you go from today to expiry, so you divide by it.', F)] }];
    }
    const call = !C, F = call ? 'Call = share price + put price minus exercise price times EXP(minus rate times years).' : 'Share price = call price + exercise price times EXP(minus rate times years) minus put price.';
    const sg = call ? '-' : '+', a = call ? S : C, an = call ? 'share price' : 'call price', bs = call ? '+' : '-';
    const pv = D.map(([n, v, why, fix]) => e1('pv-' + n, 'D2', `=${E}*${v}`, why, fix));
    out.push(...pv,
      ...slots('sx', 'D3', (v) => `=0${v.a}${v.p}${v.e}*${v.d}`, { a: priceAlts('first', a, '+', an, F).concat([dA('first', a, '+', an)]), p: priceAlts('put', P, bs, 'put price', F).concat([dA('put', P, bs, 'put price')]), e: [`${sg}${E}`, ['e-turned', `${bs}${E}`, call ? 'You added the exercise price. Here it must be subtracted.' : 'You subtracted the exercise price. Here it must be added.', F]], d: [disc, ...DN] }),
      e1('whole-disc', 'D3', call ? `=(${S}+${P}-${E})*${disc}` : `=(${C}+${E}-${P})*${disc}`, 'You first put the three prices together and then discounted the whole result. Only the exercise price is paid later. The other prices already are prices of today.', 'Discount only the exercise price, before you put it together with the others.'),
      e1('whole-disc-again', 'D3', call ? `=(${S}+${P}-D2)*${disc}` : `=(${C}+D2-${P})*${disc}`, 'You discounted the result once more at the end. After the exercise price is discounted, all prices are prices of today.', 'Leave out the last discounting.'));
    if (call) out.push(
      e1('share-is-e', 'D3', `=${E}+${P}-${S}`, 'You turned the share price and the exercise price round, and did not discount.', F), e1('call-intrinsic', 'D3', `=MAX(${S}-${E},0)`, 'You only looked at what the call is worth if it is used now.', F), e1('call-scaled', 'D3', `=${P}*${S}/${E}`, 'You scaled the put price by share price divided by exercise price. There is no such rule.', F), e1('call-scaled-2', 'D3', `=${P}*${E}/${S}`, 'You scaled the put price by exercise price divided by share price. There is no such rule.', F),
      e1('disc-gap', 'D3', `=(${S}-${E})*${disc}+${P}`, 'You discounted the gap between share price and exercise price. The share price already is a price of today.', 'Discount only the exercise price.'));
    else out.push(
      e1('share-e-only', 'D3', '=D2', 'You gave only the value today of the exercise price.', F), e1('disc-opts', 'D3', `=${E}+(${C}-${P})*${disc}`, 'You discounted the option prices. They already are prices of today. It is the exercise price that must be discounted.', F), e1('swap-opts', 'D3', `=${P}+D2-${C}`, 'You swapped the call and the put. The call price is added and the put price is subtracted.', F), e1('call-e-disc', 'D3', `=(${C}+${E})*${disc}-${P}`, 'You discounted the call price too. It already is a price of today.', 'Discount only the exercise price.'));
    // the call as intrinsic value + the time value of the put
    if (call && numOf(ex, /Exercise price/) > numOf(ex, /Share price/)) out.push({ alt: { E1: `=${E}-${S}`, E2: `=${P}-E1`, E3: `=${E}-D2`, D3: '=E2+E3' }, names: { E1: 'Intrinsic value of the put: exercise price minus share price', E2: 'Time value of the put: put price minus its intrinsic value', E3: 'Interest on the exercise price: exercise price minus its value today' }, lib: [e1('same-time-value', 'D3', '=E2', 'You gave the call the same time value as the put. That is not right, because the call buyer pays the exercise price later and saves the interest on it.', 'Use put-call parity: share price + put price minus the value today of the exercise price.')] });
    out.push({ alt: { E1: `=${disc}`, D2: `=${E}*E1`, E2: call ? `=${S}+${P}` : `=${C}+D2`, D3: call ? '=E2-D2' : `=E2-${P}` }, names: { E1: 'Discount factor: e to the power of minus rate times years', E2: call ? 'Share price plus put price' : 'Call price plus value today of the exercise price' }, lib: [...D.map(([n, v, why, fix]) => e1('f-' + n, 'E1', `=${v}`, why, fix)), e1('side-minus', 'E2', call ? `=${S}-${P}` : `=D2-${C}`, call ? 'You subtracted the put price. The share and the put stand on the same side of put-call parity, so they are added.' : 'You subtracted the call price. The call and the exercise price stand on the same side of put-call parity, so they are added.', F), call && e1('no-disc-end', 'D3', `=E2-${E}`, 'You did not discount the exercise price. It is paid at expiry, and money paid later is worth less today.', DF)].filter(Boolean) });
    return out;
  },
  'real-option': (ex, d) => {
    const S = d.at(/Value today/), E = d.at(/Purchase price/), T = d.at(/^Years$/), g = d.at(/Average yearly growth/), sg = d.at(/Standard deviation/), r = d.at(/Risk-free rate/), ST = d.at(/expiry/);
    const F = 'Value today times N(d1), minus the discounted purchase price times N(d2).', FP = 'MAX(value at expiry minus purchase price, 0), minus the option price.', D = discs(r, T, null);
    const grow = 'You used the average yearly growth. The option formula does not need it: the value of today already counts what people expect.';
    const V = (id, f, why) => e1(id, 'D6', f, why, F);
    const d1v = (s) => `(LN(${S}/${E})+(${r}+(${s})^2/2)*${T})/((${s})*SQRT(${T}))`;
    const inn = numOf(ex, /expiry/) > numOf(ex, /Purchase price/);
    return [
      ...d1Slots('dx', 'D1', S, E, r, sg, T, { d: [['growth', `(${g}+${sg}^2/2)*${T}`, 'You used the average yearly growth in d1. The formula needs the risk-free rate.', 'Use the risk-free rate.'], ['growth-minus', `(${g}-${r}+${sg}^2/2)*${T}`, 'You used the growth minus the risk-free rate. The formula needs only the risk-free rate.', 'Use the risk-free rate.']] }),
      ...[['root', `SQRT(${sg})`, 'You took the square root of the standard deviation, as if it was a variance.'], ['square', `${sg}^2`, 'You used the square of the standard deviation (the variance) in its place.'], ['growth', g, 'You used the average yearly growth as the standard deviation.'], ['half', `${sg}/2`, 'You used half of the standard deviation.']].flatMap(([n, v, why]) => [e1('sig-' + n, 'D1', `=${d1v(v)}`, why, 'Use the standard deviation as it is given.'), { id: 'sigall-' + n, step: 'D6', over: { D1: `=${d1v(v)}`, D2: `=D1-(${v})*SQRT(${T})`, D6: `=${S}*D3-${E}*D5*D4` }, why, fix: 'Use the standard deviation as it is given, in d1 and in d2.' }]),
      ...d2Alts('ex', 'D2', 'D1', sg, T, r), e1('d2-same', 'D2', '=D1', 'You used d1 again as d2.', 'd2 = d1 minus standard deviation times SQRT(years).'),
      e1('n1-round', 'D3', '=NORMSDIST(ROUND(D1,1))', 'You rounded d1 to one decimal first. A small rounding in the middle moves the final answer.', 'Use d1 with all its decimals.'), e1('n2-round', 'D4', '=NORMSDIST(ROUND(D2,1))', 'You rounded d2 to one decimal first. A small rounding in the middle moves the final answer.', 'Use d2 with all its decimals.'), e1('n1-density', 'D3', '=NORMDIST(D1,0,1,FALSE)', 'You used the height of the normal curve. The formula needs the area to the left of d1.', 'Use NORMSDIST(d1).'), e1('n2-density', 'D4', '=NORMDIST(D2,0,1,FALSE)', 'You used the height of the normal curve. The formula needs the area to the left of d2.', 'Use NORMSDIST(d2).'),
      e1('n1-neg', 'D3', '=NORMSDIST(-D1)', 'You used N of minus d1, which belongs to a put.', 'Use NORMSDIST(d1).'), e1('n2-neg', 'D4', '=NORMSDIST(-D2)', 'You used N of minus d2, which belongs to a put.', 'Use NORMSDIST(d2).'), e1('n2-is-d1', 'D4', '=NORMSDIST(D1)', 'You used d1 again. The second part needs d2.', 'Use NORMSDIST(d2).'),
      ...D.map(([n, v, why, fix]) => e1('fac-' + n, 'D5', `=${v}`, why.replace(/exercise price/g, 'purchase price'), fix.replace(/exercise price/g, 'purchase price'))), e1('fac-growth', 'D5', `=EXP(-${g}*${T})`, 'You discounted with the average yearly growth. Use the risk-free rate.', 'EXP(minus risk-free rate times years).'),
      ...callSlots('cx', 'D6', S, E, 'D3', 'D4', 'D1', 'D2', 'D5', r, T, null, 12, { s: [['s-grown', `${S}*(1+${g})^${T}`, grow, F], ['s-expiry', ST, 'You used the value at expiry. The option is valued today, with the value of today.', F]] }).map((e) => ({ ...e, why: e.why.replace(/exercise price/g, 'purchase price').replace(/share price/g, 'value today').replace(/It already is a price of today/, 'It already is a value of today'), fix: e.fix.replace(/exercise price/gi, 'purchase price').replace(/^Share price/, 'Value today') })),
      ...[['', `${S}*(1+${g})^${T}`], ['-cont', `${S}*EXP(${g}*${T})`], ['-simple', `${S}*(1+${g}*${T})`], ['-one', `${S}*(1+${g})`]].flatMap(([n, v]) => [['', ''], ['-disc', `*EXP(-${r}*${T})`], ['-discy', `/(1+${r})^${T}`], ['-discg', `/(1+${g})^${T}`]].flatMap(([k, f]) => [V('grow' + n + k + '-max', `=MAX(${v}-${E},0)${f}`, 'You let the value grow with the average yearly growth and took the purchase price off. That treats the growth as certain. An option is valued with its risk: the standard deviation and the risk-free rate.'), V('grow' + n + k, `=(${v}-${E})${f}`, 'You let the value grow with the average yearly growth and took the purchase price off. That treats the growth as certain. An option is valued with its risk: the standard deviation and the risk-free rate.')])),
      V('npv-max', `=MAX(${S}-${E}*D5,0)`, 'You only compared the value today with the discounted purchase price. The option is worth more, because Black-Scholes also counts how much the value can move.'), V('gap', `=${S}-${E}`, 'You only took the gap between the value today and the purchase price. The option is valued with its risk.'), numOf(ex, /expiry/) > numOf(ex, /Purchase price/) && V('from-expiry', `=MAX(${ST}-${E},0)*D5`, 'You used the value at expiry from part (b). Today nobody knows it.'), V('rule', `=0.4*${S}*${sg}*SQRT(${T})`, 'You used a rule of thumb. It is only for options where price and value are the same today, and it leaves out the interest rate.'),
      ...slots('px', 'D8', (v) => `=${v.a}-${v.b}`, { a: ['D7', ['today', `(${ST}-${S})`, 'You compared the value at expiry with the value today, as if the property had been bought today. The option only gives the right to pay the purchase price.', FP], ['no-floor', `(${ST}-${E})`, 'You let the payoff go below zero. The option is a right, so nobody buys when the value is below the purchase price.', FP], ['turned', `MAX(${E}-${ST},0)`, 'You turned the payoff round. That is the rule for a put.', FP], ['value', ST, 'You counted the whole value of the property as a gain. The purchase price must be paid for it.', FP], ['gap-today', `MAX(${S}-${E},0)`, 'You used the value today instead of the value at expiry.', FP], ['disc', 'D7*D5', 'You discounted the payoff. The question asks for the simple difference between payoff and price paid.', FP], ['loss-e', `(0-${E})`, 'You counted the purchase price as a loss. When the option is not used, only the option price is lost.', FP]],
        b: ['D6', ['p-out', '0', 'You did not take off what was paid for the option.', FP], ['p-added', '(-D6)', 'You added the option price. It was paid, so it is a cost.', FP], ['p-disc', `D6*D5`, 'You discounted the option price. It was paid today, in full.', FP], ['p-grown', `D6*EXP(${r}*${T})`, 'You let the option price grow with interest. The question asks for the simple difference between payoff and price paid.', FP], ['p-grown-y', `D6*(1+${r})^${T}`, 'You let the option price grow with interest. The question asks for the simple difference between payoff and price paid.', FP], ['p-twice', '2*D6', 'You took the option price off twice.', FP]] }),
      !inn && e1('loss-positive', 'D8', '=D6', 'You gave the loss as a positive number. The option is not used, so the price paid is lost.', 'Type the loss as a negative number.'),
      e1('profit-zero', 'D8', '=0', 'You gave no loss. When the option is not used, the price paid for it is still lost.', FP), e1('profit-floor', 'D8', '=MAX(D7-D6,0)', 'You did not let the result go below zero. The option price was paid in every case, so it can be lost.', FP), e1('profit-percent', 'D8', '=(D7-D6)/D6', 'You gave the result in percent of the option price. The question asks for an amount of money.', FP),
      { alt: { E1: `=${sg}*SQRT(${T})`, E2: `=LN(${S}/${E})`, E3: `=(${r}+${sg}^2/2)*${T}`, D1: '=(E2+E3)/E1', D2: '=D1-E1', E4: `=${E}*D5`, E5: `=${S}*D3`, E6: '=E4*D4', D6: '=E5-E6' }, names: { E1: 'Standard deviation for the whole time: standard deviation times the square root of the years', E2: 'Natural log of value today divided by purchase price', E3: 'Rate part of d1: (risk-free rate plus half the variance) times years', E4: 'Value today of the purchase price', E5: 'First part: value today times N(d1)', E6: 'Second part: value today of the purchase price times N(d2)' },
        lib: [e1('st-no-root', 'E1', `=${sg}*${T}`, 'You multiplied the standard deviation by the years. It must be the square root of the years, because risk grows more slowly than time.', 'Standard deviation times SQRT(years).'), e1('st-out', 'E1', `=${sg}`, 'You left out the square root of the years.', 'Standard deviation times SQRT(years).'), e1('st-in', 'E1', `=SQRT(${sg}*${T})`, 'You put the standard deviation inside the square root.', 'Standard deviation times SQRT(years).'), e1('st-var', 'E1', `=${sg}^2*SQRT(${T})`, 'You used the variance. It must be the standard deviation.', 'Standard deviation times SQRT(years).'), e1('st-var-t', 'E1', `=${sg}^2*${T}`, 'You used the variance times the years.', 'Standard deviation times SQRT(years).'),
          e1('ln-turned', 'E2', `=LN(${E}/${S})`, 'You divided the purchase price by the value. It must be the other way round.', 'LN(value today / purchase price).'), e1('dr-growth', 'E3', `=(${g}+${sg}^2/2)*${T}`, 'You used the average yearly growth. The formula needs the risk-free rate.', 'Use the risk-free rate.'), e1('dr-no-half', 'E3', `=(${r}+${sg}^2)*${T}`, 'You did not divide the variance by 2.', 'Rate + sigma^2 / 2.'), e1('dr-minus', 'E3', `=(${r}-${sg}^2/2)*${T}`, 'You subtracted half the variance. In d1 it is added.', 'Rate + sigma^2 / 2.'), e1('dr-no-t', 'E3', `=${r}+${sg}^2/2`, 'You forgot to multiply by the years.', 'Multiply the bracket by the years.')] },
      { alt: { E1: `=${sg}*SQRT(${T})`, E7: '=E1^2/2', D1: `=(LN(${S}/${E})+${r}*${T}+E7)/E1`, D2: '=D1-E1' }, names: { E1: 'Standard deviation for the whole time: standard deviation times the square root of the years', E7: 'Half of the variance for the whole time' },
        lib: [e1('st2-no-root', 'E1', `=${sg}*${T}`, 'You multiplied the standard deviation by the years. It must be the square root of the years, because risk grows more slowly than time.', 'Standard deviation times SQRT(years).'), e1('st2-out', 'E1', `=${sg}`, 'You left out the square root of the years.', 'Standard deviation times SQRT(years).')] },
    ];
  },
};
// ---- round 2: words read wrongly, home-made shortcuts, digits swapped (these come before the ones above) ----
const f1 = (...a) => ({ ...e1(...a), first: true, solo: true });
// one cell of the question replaced by something else in every step that uses it; the first step is the one that is shown
const swapAll = (ref, c, id, w, why, fix) => {
  const at = ['A-Z$\\d', `${c}(?!\\d)`], st = Object.keys(ref.cells).filter((k) => findAfter(ref.cells[k], ...at).length);
  return st.length ? [{ id, step: st[0], solo: true, first: true, over: Object.fromEntries(st.map((k) => [k, swapAfter(ref.cells[k], ...at, `(${w})`)])), why, fix }] : [];
};
const RATE = 'Use the yearly rate as it is given, together with the time in years.';
const badRates = (ref, r, T) => [
  ...swapAll(ref, r, 'rate-month', `${r}/12`, 'You divided the yearly rate by 12 to get a rate per month, but the time in your formula is in years. Rate and time must use the same unit.', RATE),
  // (in put-call parity this is the same number as dividing by (1 + rate)^years, so the text holds for both)
  ...swapAll(ref, r, 'rate-ln', `LN(1+${r})`, 'You changed the rate with LN first. That is only needed for a normal yearly rate. The rate in the question already is continuously compounded.', RATE)
    .map((e) => (Object.keys(e.over).length > 1 ? e : { ...e, why: 'Your discount treats the rate as a normal yearly rate, with interest added once a year: that is the same as dividing by (1 + rate) to the power of the years. The rate in the question is continuously compounded, which means that interest is added all the time. Then the discount factor is e to the power of minus rate times years.', fix: 'Multiply the exercise price by EXP(minus rate times years).' })),
  ...swapAll(ref, r, 'rate-exp', `EXP(${r})-1`, 'You changed the rate into a normal yearly rate first. The formula needs the continuously compounded rate, and that is what the question gives.', RATE),
  ...swapAll(ref, r, 'rate-tenth', `${r}/10`, 'Your rate is ten times too small. The decimal point is in the wrong place.', 'Click the cell with the rate instead of typing it.'),
];
// one step that has the whole present value inside
const badTimes = (step, f) => [
  e1(`${step}-m-less`, step, f('-1'), 'You counted one month too few. The time runs from today to the end of the option.', 'Use all the months of the question, divided by 12.'),
  e1(`${step}-m-more`, step, f('+1'), 'You counted one month too many. The time runs from today to the end of the option.', 'Use all the months of the question, divided by 12.'),
];
const more2 = {
  'arbitrage': (ex, d, ref) => {
    const S = d.at(/Share price/), C = d.at(/Call price/), Pm = d.at(/Put price in the market/), E = d.at(/Exercise price/), r = d.at(/Risk-free rate/), m = d.at(/Months to expiry/);
    const F = 'Put = call price + exercise price times EXP(minus rate times years) minus share price.', FA = 'Take the difference between the put price in the market and the put price from parity.';
    return [
      ...typos(d, ref, [[S, 'the share price'], [C, 'the call price'], [Pm, 'the market price of the put'], [E, 'the exercise price']]), ...badRates(ref, r, 'D1'),
      ...badTimes('D2', (k) => `=${E}*EXP(-${r}*(${m}${k})/12)`),
      f1('solved-for-call', 'D3', `=${S}+${Pm}-D2`, 'You worked out the fair price of the call, with the market price of the put in it. The question asks for the fair price of the PUT, so the call price goes in and the put comes out.', F),
      f1('solved-for-call-raw', 'D3', `=${S}+${Pm}-${E}`, 'You worked out the price of the call, not of the put, and did not discount the exercise price. The question asks for the fair price of the PUT.', F),
      e1('market-average', 'D3', `=(${C}+${Pm})/2`, 'You took the average of the call and the put price. The fair put comes from put-call parity, not from an average.', F),
      e1('fair-intrinsic', 'D3', `=MAX(${E}-${S},0)`, 'You only looked at what the put is worth if it is used now. The fair price also contains time value.', F),
      e1('fair-pv-intrinsic', 'D3', `=MAX(D2-${S},0)`, 'You left the call price out. The fair put price comes from all parts of put-call parity.', F),
      e1('fair-grown', 'D3', `=(${C}+D2-${S})*EXP(${r}*D1)`, 'You moved the put price to the end of the option. All prices here are prices of today.', F),
      e1('fair-minus-strike-gap', 'D3', `=${C}-(${S}-${E})`, 'You left out the interest. The exercise price is paid later, so its value today is smaller.', F),
      e1('profit-intrinsic', 'D4', `=ABS(${Pm}-MAX(${E}-${S},0))`, 'You compared the market price with what the put is worth if it is used now. Compare it with the fair price from put-call parity.', FA),
      e1('profit-ratio', 'D4', `=${Pm}/D3`, 'You divided the two put prices. The profit is an amount of money, so it is the gap between them.', FA),
      e1('profit-pct-market', 'D4', `=ABS(${Pm}-D3)/${Pm}`, 'You gave the profit in percent. The question asks for an amount of money per share.', FA),
      e1('profit-plus-call', 'D4', `=ABS(${Pm}-D3)+${C}`, 'You added the call price to the gap. The call is already inside the fair put price.', FA),
      e1('profit-market', 'D4', `=${Pm}`, 'You gave the whole market price of the put. The other part of the trade costs money too, so only the gap to the fair price is profit.', FA),
      e1('profit-strike', 'D4', `=${E}-${S}`, 'You gave the gap between exercise price and share price. The profit is the gap between the market price of the put and its fair price.', FA),
      e1('profit-grown', 'D4', `=ABS(${Pm}-D3)*EXP(${r}*D1)`, 'You let the profit grow until the end of the option. It is earned today, at once.', FA),
      e1('profit-twice', 'D4', `=2*ABS(${Pm}-D3)`, 'You counted the gap twice, once for buying and once for selling. The two sides together earn the gap one time.', FA),
    ];
  },
  'binomial': (ex, d, ref) => {
    const S = d.at(/^Share price today$/), U = d.at(/^High price$/), L = d.at(/^Low price$/), p = d.at(/^Probability of high price$/), r = d.at(/^Risk-free rate$/), E = d.at(/^Exercise price$/);
    const FD = '(High payoff minus low payoff) / (high price minus low price).', FL = '(Delta times low price minus low payoff) / (1 + rate).', FC = 'Delta times share price today minus the loan.', FH = 'High price minus exercise price, never below 0.', FW = 'Low price minus exercise price, never below 0.';
    const n = (re) => numOf(ex, re), lowZero = n(/^Low price$/) <= n(/^Exercise price$/), out = n(/^Share price today$/) <= n(/^Exercise price$/);
    return [
      ...typos(d, ref, [[S, 'the share price today'], [U, 'the high price'], [L, 'the low price'], [E, 'the exercise price']]),
      lowZero && { patch: 'loan-high-price', why: 'You used the high share price, but not the payoff that belongs to it. In the high case the call must be paid out first, and only what is left can pay back the loan. Price and payoff must come from the same case.', fix: FL },
      out && { patch: 'call-floor', why: 'Your call is worth nothing. But in the high case it pays money, so it must be worth something today. A MAX around the formula can also hide a negative number that comes from an earlier mistake.', fix: FC },
      out && f1('call-nothing', 'D5', '=0', 'Your call is worth nothing. But in the high case it pays money, so it must be worth something today. A MAX around the formula can also hide a negative number that comes from an earlier mistake.', FC),
      !out && f1('call-now', 'D5', `=${S}-${E}`, 'You only looked at what the call is worth if it is used now. The share price can still change, so the call is worth something else.', FC),
      { alt: { E1: `=${U}`, D1: `=MAX(E1-${E},0)` }, names: { E1: 'Share price in the high case' }, lib: [e1('hi-average-first', 'E1', `=${p}*${U}+(1-${p})*${L}`, 'You first worked out the expected share price and then one payoff from it. The call has two payoffs, one for the high price and one for the low price. Each is worked out on its own, without the probability.', 'Use the high price here, and work out the payoff at the low price in its own step.')] },
      f1('hi-simple-average', 'D1', `=MAX((${U}+${L})/2-${E},0)`, 'You first took the average of the two share prices and then one payoff from it. The call has two payoffs, one for each price.', FH),
      { id: 'payoff-is-price', step: 'D1', first: true, solo: true, over: { D1: `=${U}`, D2: `=${L}` }, why: 'You used the share prices themselves as payoffs. Using the call means paying the exercise price, so it must be subtracted, and the payoff is never below 0.', fix: FH },
      e1('hi-share-price', 'D1', `=${U}`, 'You used the high share price itself as the payoff. Using the call means paying the exercise price.', FH),
      e1('hi-prob', 'D1', `=${p}*(${U}-${E})`, 'You multiplied the payoff by its probability. The payoff in the high case is the full gap, whatever the chance.', FH),
      e1('hi-disc', 'D1', `=(${U}-${E})/(1+${r})`, 'You discounted the payoff. Delta uses the payoffs of next year as they are. Only the loan is brought back to today.', FH),
      e1('hi-gain-today', 'D1', `=${U}-${S}`, 'You compared the high price with the share price today. The payoff compares it with the exercise price.', FH),
      e1('lo-share-price', 'D2', `=${L}`, 'You used the low share price itself as the payoff. Using the call means paying the exercise price.', FW),
      lowZero && e1('lo-abs', 'D2', `=${E}-${L}`, 'You gave the low case the size of the gap. That is the payoff of a put. A call is not used when the share price is below the exercise price.', FW),
      e1('delta-over-strike', 'D3', `=(D1-D2)/${E}`, 'You divided by the exercise price. Delta uses the gap between the high and the low share price.', FD),
      e1('delta-over-high', 'D3', `=(D1-D2)/${U}`, 'You divided by the high price alone. Delta uses the gap between the high and the low share price.', FD),
      e1('delta-half', 'D3', `=(D1-D2)/2/(${U}-${L})`, 'You also divided by 2, as for an average. Delta is one gap divided by the other.', FD),
      e1('delta-one-year', 'D3', `=(D1-D2)/(${U}-${L})/(1+${r})`, 'You discounted delta. It is a number of shares, not an amount of money.', FD),
      e1('delta-prob-times', 'D3', `=${p}*(D1-D2)/(${U}-${L})`, 'You multiplied delta by the probability. The number of shares does not depend on the chances.', FD),
      e1('loan-strike', 'D4', `=${E}/(1+${r})`, 'You used the whole exercise price as the loan. The loan is what the shares can pay back in the low case.', FL),
      e1('loan-delta-strike', 'D4', `=D3*${E}/(1+${r})`, 'You used the exercise price for the loan. The loan is what the shares can pay back in the low case, so the low price is used.', FL),
      e1('loan-interest', 'D4', `=D3*${L}*${r}`, 'You gave the interest on the amount. The loan is the amount itself, brought back to today.', FL),
      e1('call-one-minus', 'D5', `=D3*(${S}-D4)`, 'You multiplied the loan by delta too. Delta is the number of shares, and the loan already belongs to that number.', FC),
      e1('call-exp-minus-strike', 'D5', `=${p}*${U}+(1-${p})*${L}-${E}`, 'You used the expected share price minus the exercise price. The value of the call comes from the copy with shares and a loan.', FC),
      e1('call-over', 'D5', `=(D3*${S}-D4)/(1+${r})`, 'You discounted the result once more. The shares and the loan already are amounts of today.', FC),
      e1('call-strike-loan', 'D5', `=D3*${S}-${E}/(1+${r})`, 'You subtracted the whole exercise price instead of the loan. The copy is delta shares minus the loan.', FC),
    ].filter(Boolean);
  },
  'black-scholes': (ex, d, ref) => {
    const S = d.at(/Share price/), E = d.at(/Exercise price/), r = d.at(/Risk-free rate/), sg = d.at(/Standard deviation/);
    const FT = 'Sigma times SQRT(years).', FP = 'Put = call + exercise price times EXP(minus rate times years) minus share price.', FC = 'Share price times N(d1), minus the discounted exercise price times N(d2).';
    return [
      ...typos(d, ref, [[S, 'the share price'], [E, 'the exercise price'], [sg, 'the standard deviation']]), ...badRates(ref, r, 'D1'),
      { id: 'all-no-root', step: 'D2', first: true, solo: true, over: { D2: `=(LN(${S}/${E})+${r}*D1+(${sg}*D1)^2/2)/(${sg}*D1)`, D3: `=D2-${sg}*D1` }, why: 'You multiplied the standard deviation by the years, and used that in all parts of d1 and d2. Risk grows more slowly than time, so the standard deviation goes with the square root of the years.', fix: `${FT} Use it in d1 and in d2.` },
      ...swapAll(ref, sg, 'sig-is-rate', r, 'You used the risk-free rate as the standard deviation. The standard deviation says how much the share price moves.', 'Use the standard deviation of the question.'),
      ...swapAll(ref, sg, 'sig-month', `${sg}/12`, 'You divided the standard deviation by 12. It belongs to one year, and the time in years is already in the formula.', 'Use the yearly standard deviation as it is given.'),
      ...swapAll(ref, sg, 'sig-month-root', `${sg}/SQRT(12)`, 'You changed the standard deviation to one month, but the time in the formula is in years. The two must use the same unit.', 'Use the yearly standard deviation as it is given.'),
      e1('n1-one-minus', 'D4', '=1-NORMSDIST(D2)', 'You took N(d1) off 1. That gives the area to the right, which belongs to a put.', 'Use NORMSDIST(d1).'),
      e1('n2-one-minus', 'D5', '=1-NORMSDIST(D3)', 'You took N(d2) off 1. That gives the area to the right, which belongs to a put.', 'Use NORMSDIST(d2).'),
      e1('n2-from-n1', 'D5', `=D4-${sg}*SQRT(D1)`, 'You subtracted the standard deviation part from N(d1). It must be subtracted from d1, and only then you take N of the result.', 'First d2 = d1 minus sigma times SQRT(years), then NORMSDIST(d2).'),
      e1('call-disc-all', 'D7', `=(${S}*D4-${E}*D5)*D6`, 'You discounted both parts. The share price already is a price of today. Only the exercise price is paid later.', FC),
      e1('call-now', 'D7', `=MAX(${S}-${E},0)`, 'You only looked at what the call is worth if it is used now. The price can still move, so the call is worth more.', FC),
      e1('put-minus-call', 'D8', `=${E}*D6-${S}-D7`, 'You subtracted the call. In put-call parity the call value is added.', FP),
      e1('put-strike-gap', 'D8', `=D7+${E}-${S}`, 'You did not discount the exercise price in put-call parity. It is paid at the end, so it is worth less today.', FP),
      e1('put-now', 'D8', `=MAX(${E}-${S},0)`, 'You only looked at what the put is worth if it is used now. The price can still move, so the put is worth something else.', FP),
    ];
  },
  'executive-options': (ex, d, ref) => {
    const S = d.at(/Share price/), E = d.at(/Exercise price/), T = d.at(/Years/), r = d.at(/Risk-free/), v = d.at(/Variance/), N = d.at(/Number of options/);
    const FT = 'Value of one option times the number of options.', F = 'Share price times N(d1), minus the discounted exercise price times N(d2).';
    return [
      ...typos(d, ref, [[S, 'the share price'], [E, 'the exercise price']]), ...badRates(ref, r, T).filter((e) => e.id !== 'rate-month'),
      ...swapAll(ref, r, 'rate-over-years', `${r}/${T}`, 'You divided the rate by the number of years, as if it was for all the years together. The rate is for ONE year.', 'Use the yearly rate as it is given. The formula multiplies it by the years.'),
      ...swapAll(ref, r, 'rate-times-years', `${r}*${T}`, 'You multiplied the rate by the years first, and the formula does it again. So the time counts twice.', 'Use the yearly rate as it is given. The formula multiplies it by the years.'),
      ...swapAll(ref, r, 'rate-is-var', v, 'You used the variance as the interest rate. The variance says how much the share price moves.', 'Use the risk-free rate of the question.'),
      { id: 'all-no-root', step: 'D2', first: true, solo: true, over: { D2: `=(LN(${S}/${E})+${r}*${T}+(D1*${T})^2/2)/(D1*${T})`, D3: `=D2-D1*${T}` }, why: 'You multiplied the standard deviation by the years, and used that in all parts of d1 and d2. Risk grows more slowly than time, so the standard deviation goes with the square root of the years.', fix: 'Sigma times SQRT(years). Use it in d1 and in d2.' },
      e1('n1-one-minus', 'D4', '=1-NORMSDIST(D2)', 'You took N(d1) off 1. That gives the area to the right, which belongs to a put.', 'Use NORMSDIST(d1).'),
      e1('n2-one-minus', 'D5', '=1-NORMSDIST(D3)', 'You took N(d2) off 1. That gives the area to the right, which belongs to a put.', 'Use NORMSDIST(d2).'),
      e1('one-put', 'D7', `=${E}*D6*(1-D5)-${S}*(1-D4)`, 'You used the formula for a put. The CEO gets the right to BUY shares, so each option is a call.', F),
      e1('one-disc-all', 'D7', `=(${S}*D4-${E}*D5)*D6`, 'You discounted both parts. The share price already is a price of today. Only the exercise price is paid later.', F),
      e1('one-pv-gap', 'D7', `=${S}-${E}*D6`, 'You left out N(d1) and N(d2). It is not sure that the options will be used, so both parts need their probability.', F),
      e1('total-shares', 'D8', `=${S}*${N}`, 'You gave the value of the shares themselves. The CEO gets the right to buy them, which is worth less than the shares.', FT),
      e1('total-prob', 'D8', `=D7*${N}*D5`, 'You multiplied by the chance that the options are used. That chance is already inside the option value.', FT),
      e1('total-year', 'D8', `=D7*${N}*D1`, 'You multiplied the total by the standard deviation. The risk is already inside the option value.', FT),
    ];
  },
  'intrinsic': (ex, d, ref) => {
    const S = d.at(/Share price/), Ec = d.at(/Call exercise/), C = d.at(/Call price/), Ep = d.at(/Put exercise/), P = d.at(/Put price/);
    const F1 = 'MAX(share price minus call exercise price, 0).', F2 = 'Call price minus the intrinsic value of the call.', F3 = 'MAX(put exercise price minus share price, 0).', F4 = 'Put price minus the intrinsic value of the put.';
    const pi = numOf(ex, /Put exercise/) > numOf(ex, /Share price/), dist = 'You measured the distance between the share price and the break-even price. The option price does not belong in the intrinsic value. It only compares the share price with the exercise price, and it is never below zero.';
    return [
      ...typos(d, ref, [[S, 'the share price'], [Ec, 'the call exercise price'], [C, 'the call price'], [Ep, 'the put exercise price'], [P, 'the put price']]),
      pi && { patch: 'put-call-rule', why: 'Your put is worth zero here, but it should not be. A put is the right to SELL at the put exercise price. That price is above the share price, so selling now brings money. Your formula does not take the put exercise price first and the share price off it.', fix: F3 },
      pi && { patch: 'p-zero', why: 'Your put is worth zero here, but it should not be. A put is the right to SELL at the put exercise price. That price is above the share price, so selling now brings money. Your formula does not take the put exercise price first and the share price off it.', fix: F3 },
      f1('c-to-break-even', 'D1', `=${Ec}+${C}-${S}`, dist, F1), f1('p-to-break-even', 'D3', `=${S}-(${Ep}-${P})`, dist, F3),
      e1('c-break-even', 'D1', `=${Ec}+${C}`, 'You gave the break-even price of the call. The intrinsic value is what the option is worth if it is used now.', F1),
      e1('p-break-even', 'D3', `=${Ep}-${P}`, 'You gave the break-even price of the put. The intrinsic value is what the option is worth if it is used now.', F3),
      e1('c-pct', 'D1', `=(${S}-${Ec})/${Ec}`, 'You gave the gap in percent of the exercise price. The intrinsic value is an amount of money.', F1),
      e1('p-pct', 'D3', `=(${Ep}-${S})/${Ep}`, 'You gave the gap in percent of the exercise price. The intrinsic value is an amount of money.', F3),
      e1('c-strikes', 'D1', `=ABS(${Ec}-${Ep})`, 'You compared the two exercise prices with each other. Each one is compared with the share price.', F1),
      e1('p-share', 'D3', `=${S}`, 'You gave the share price itself. The intrinsic value of a put is what you gain by selling at the exercise price instead.', F3),
      e1('p-year', 'D3', `=MAX(${Ep}-${S},0)*6/12`, 'You multiplied by the part of the year. The intrinsic value is what the option is worth if it is used now, so time plays no role.', F3),
      e1('ctv-is-price', 'D2', `=${C}`, 'You gave the whole call price as time value. That is only right when the call is not worth using now. Here a part of the price is intrinsic value.', F2),
      e1('ctv-price-gap', 'D2', `=${C}-${P}`, 'You compared the call price with the put price. The time value of the call only needs the call price and its own intrinsic value.', F2),
      e1('ctv-put-int', 'D2', `=${C}-D3`, 'You took off the intrinsic value of the put. The call has its own intrinsic value.', F2),
      e1('ctv-div', 'D2', `=D1/${C}`, 'You divided. The time value is an amount: what is left of the price after the intrinsic value.', F2),
      e1('ptv-is-price', 'D4', `=${P}`, 'You gave the whole put price as time value. A part of the price is intrinsic value, because the put is worth using now.', F4),
      e1('ptv-call-int', 'D4', `=${P}-D1`, 'You took off the intrinsic value of the call. The put has its own intrinsic value.', F4),
      e1('ptv-sum', 'D4', `=${P}+D3`, 'You added the intrinsic value. The price already contains it, so it must be taken off.', F4),
      e1('ptv-div', 'D4', `=D3/${P}`, 'You divided. The time value is an amount: what is left of the price after the intrinsic value.', F4),
    ].filter(Boolean);
  },
  'parity-monthly': (ex, d, ref) => {
    const S = d.at(/^Share price/), E = d.at(/Exercise price/), C = d.at(/Call price/), r = d.at(/per month/), m = d.at(/^Months/);
    const F1 = 'Exercise price divided by (1 + monthly rate) to the power of the number of months.', F2 = 'Call price plus present value of the exercise price minus share price.';
    return [
      ...typos(d, ref, [[S, 'the share price'], [E, 'the exercise price'], [C, 'the call price']]),
      e1('pv-share', 'D1', `=${S}/(1+${r})^${m}`, 'You discounted the share price. The share price already is a price of today. The exercise price is the one that is paid later.', F1),
      e1('pv-share-grown', 'D1', `=${S}*(1+${r})^${m}`, 'You let the share price grow. The question asks for the value today of the exercise price.', F1),
      e1('pv-rate-off', 'D1', `=${E}*(1-${r})^${m}`, 'You took the rate off every month. Going back in time means dividing by (1 + rate), which is not the same.', F1),
      e1('pv-line', 'D1', `=${E}*(1-${r}*${m})`, 'You took the interest off in a straight line. Going back in time means dividing by (1 + rate) once for every month.', F1),
      e1('pv-annuity', 'D1', `=PV(${r},${m},-${E})`, 'You used the exercise price as a payment every month. It is paid only once, at the end.', 'In PV the exercise price is the final amount: PV(rate, months, 0, minus exercise price).'),
      e1('pv-per-month', 'D1', `=${E}/(1+${r})/${m}`, 'You divided by the number of months. The number of months is the power, not something to divide by.', F1),
      e1('pv-times-months', 'D1', `=${E}/((1+${r})*${m})`, 'You multiplied by the number of months. It must be the power: the exercise price is brought back month by month.', F1),
      e1('put-solved-call', 'D2', `=${C}+${S}-D1`, 'You solved put-call parity for the call, with the call price in the place of the put. Here the call is known and the put is wanted, so the exercise price is added and the share price is subtracted.', F2),
      e1('put-now', 'D2', `=MAX(${E}-${S},0)`, 'You only looked at what the put is worth if it is used now. The price can still move, so the put is worth something else.', F2),
      e1('put-pv-now', 'D2', `=MAX(D1-${S},0)`, 'You left the call price out of put-call parity.', F2),
      e1('put-half-gap', 'D2', `=(${C}+D1-${S})/(1+${r})^${m}`, 'You discounted the result once more. After the exercise price is discounted, all prices are prices of today.', F2),
      e1('put-grown', 'D2', `=(${C}+D1-${S})*(1+${r})^${m}`, 'You moved the put price to the end of the option. The question asks for the price today.', F2),
      e1('put-share-less', 'D2', `=${S}-${C}`, 'You took the call price off the share price. The exercise price is missing. A put is the right to SELL at the exercise price, so its value depends on that price.', F2),
      e1('put-ratio', 'D2', `=${C}*D1/${S}`, 'You scaled the call price. There is no such rule. Put-call parity adds and subtracts the prices.', F2),
    ];
  },
  'parity-put': (ex, d, ref) => {
    const S = d.at(/^Share price/), E = d.at(/^Exercise price/), C = d.at(/^Call price/), r = d.at(/^Risk-free rate/), m = d.at(/^Months to expiry/);
    const F = 'Put = call price + exercise price times EXP(minus rate times years) minus share price.', solved = 'You solved put-call parity for the call, with the call price in the place of the put. Here the call is known and the put is wanted. ABS only hides a minus sign, it does not repair the formula.';
    const rt2 = 'The part of the year counts twice in your formula: once in the rate and once in the time. The rate in the question is for a whole year.', noC = 'The call price is missing in your put price. An earlier step, the value today of the exercise price, goes wrong too:';
    return [
      ...typos(d, ref, [[S, 'the share price'], [E, 'the exercise price'], [C, 'the call price']]), ...badRates(ref, r, 'D1'),
      ...badTimes('D2', (k) => `=${E}*EXP(-${r}*(${m}${k})/12)`),
      f1('pv-time-twice', 'D2', `=${E}*EXP(-${r}*D1*D1)`, rt2, RATE),
      { id: 'pv-time-twice-no-call', step: 'D2', first: true, solo: true, over: { D2: `=${E}*EXP(-${r}*D1*D1)`, D3: `=D2-${S}` }, why: `There are two mistakes here. One: ${rt2[0].toLowerCase()}${rt2.slice(1)} Two: the call price is missing in your put price.`, fix: `${RATE} ${F}` },
      f1('solved-call', 'D3', `=${S}+${C}-D2`, 'You solved put-call parity for the call, with the call price in the place of the put. Here the call is known and the put is wanted, so the exercise price is added and the share price is subtracted.', F),
      f1('solved-call-abs', 'D3', `=ABS(D2-${S}-${C})`, solved, F),
      e1('pv-share', 'D2', `=${S}*EXP(-${r}*D1)`, 'You discounted the share price. It already is a price of today. The exercise price is the one that is paid later.', 'Discount the exercise price.'),
      e1('pv-interest', 'D2', `=${E}-${E}*EXP(-${r}*D1)`, 'You gave the interest part. The step needs the value today itself.', 'Exercise price times EXP(minus rate times years).'),
      e1('pv-annuity', 'D2', `=PV(${r}/12,${m},-${E})`, 'You used the exercise price as a payment every month. It is paid only once, at the end.', 'Exercise price times EXP(minus rate times years).'),
      e1('put-again-disc', 'D3', `=(${C}+D2-${S})*EXP(-${r}*D1)`, 'You discounted the result once more. After the exercise price is discounted, all prices are prices of today.', F),
      e1('put-grown', 'D3', `=(${C}+D2-${S})*EXP(${r}*D1)`, 'You moved the put price to the end of the option. The question asks for the price today.', F),
      e1('put-half', 'D3', `=(${C}+D2-${S})/2`, 'You divided the result by 2. Put-call parity gives the full price of the put.', F),
      e1('put-ratio', 'D3', `=${C}*D2/${S}`, 'You scaled the call price. There is no such rule. Put-call parity adds and subtracts the prices.', F),
      e1('put-share-call', 'D3', `=${S}-${C}`, 'You took the call price off the share price. The exercise price is missing. A put is the right to SELL at the exercise price, so its value depends on that price.', F),
      e1('put-is-call', 'D3', `=${C}`, 'You gave the put the same price as the call. They only have the same price when the share price equals the value today of the exercise price.', F),
    ];
  },
  'parity-solve': (ex, d, ref) => {
    const r = d.at(/Risk-free/), m = d.at(/Months to expiry/), g = (re) => d.has(re) && d.at(re), S = g(/Share price/), C = g(/Call price/), P = g(/Put price/), E = g(/Exercise price/);
    const T = [[S, 'the share price'], [E, 'the exercise price'], [C, 'the call price'], [P, 'the put price']].filter((x) => x[0]);
    const base = [...typos(d, ref, T), ...badRates(ref, r, 'D1')];
    const known = 'The three known prices are put together with the wrong signs.';
    if (!E) {
      const F = 'Exercise price = (share price + put price minus call price) times EXP(rate times years).';
      return [...base, ...badTimes('D3', (k) => `=D2*EXP(${r}*(${m}${k})/12)`),
        e1('g-dec-time', 'D3', `=D2*EXP(${r}*${m}/10)`, 'You wrote the months behind a decimal point, as if a year had 10 months. A year has 12 months.', 'Divide the months by 12.'),
        e1('g-month-rate', 'D3', `=D2*(1+${r}/12)^D1`, 'You used a rate per month together with a time in years. Rate and time must use the same unit.', F),
        e1('g-time-twice', 'D3', `=D2*EXP(${r}*D1*D1)`, 'The part of the year counts twice in your formula: once in the rate and once in the time.', RATE),
        e1('all-sum', 'D2', `=${S}+${P}+${C}`, 'You added all three prices. The call price must be subtracted.', F),
        e1('e-gap', 'D3', `=${S}-(${P}-${C})*EXP(${r}*D1)`, 'You turned the options round and let only them grow. The share price plus the put price minus the call price is moved forward as one amount.', F),
        e1('e-is-share', 'D3', `=${S}`, 'You gave the share price as the exercise price. That is a guess. The prices of the call and the put tell the real exercise price.', F),
        e1('e-is-grown-share', 'D3', `=${S}*EXP(${r}*D1)`, 'You only let the share price grow. The call and the put price are missing.', F),
        e1('e-average', 'D2', `=${S}+(${P}-${C})/2`, 'You took only half of the gap between the option prices. The whole gap belongs in put-call parity.', F)];
    }
    const call = !C, F = call ? 'Call = share price + put price minus exercise price times EXP(minus rate times years).' : 'Share price = call price + exercise price times EXP(minus rate times years) minus put price.';
    return [...base, ...badTimes('D2', (k) => `=${E}*EXP(-${r}*(${m}${k})/12)`),
      e1('pv-interest', 'D2', `=${E}-${E}*EXP(-${r}*D1)`, 'You gave the interest part. The step needs the value today itself.', 'Exercise price times EXP(minus rate times years).'),
      e1('pv-annuity', 'D2', `=PV(${r}/12,${m},-${E})`, 'You used the exercise price as a payment every month. It is paid only once, at the end.', 'Exercise price times EXP(minus rate times years).'),
      ...(call ? [
        f1('solved-put', 'D3', `=${P}+D2-${S}`, 'You solved put-call parity for the put, with the put price in the place of the call. Here the put is known and the call is wanted, so the share price is added and the exercise price is subtracted.', F),
        e1('call-is-put', 'D3', `=${P}`, 'You gave the call the same price as the put. They only have the same price when the share price equals the value today of the exercise price.', F),
        ...(numOf(ex, /Share price/) <= numOf(ex, /Exercise price/) ? [f1('call-intr-0', 'D3', `=MAX(${S}-${E},0)`, 'Your call price is 0. That is what the call brings when it is used today: the share costs less than the exercise price. But the call still has time to run, and the share price can rise in that time, so it is worth more than 0. The price of the put tells how much: put-call parity uses it, and in your formula it is missing.', F)]
          : [f1('call-intr', 'D3', `=MAX(${S}-${E},0)`, 'You gave what the call brings when it is used today: share price minus exercise price. But the call still has time to run, so it is worth more than that. The price of the put tells how much: put-call parity uses it, and in your formula it is missing. The exercise price is also paid later, so it must be discounted.', F)]),
        e1('call-gap-pv', 'D3', `=MAX(${S}-D2,0)`, 'You left out the put price. Put-call parity says: call + value today of the exercise price = put + share. So the put price must be added.', F),
        e1('call-half', 'D3', `=(${S}+${P}-D2)/2`, 'You divided the result by 2. Put-call parity gives the full price of the call.', F),
        e1('call-grown', 'D3', `=(${S}+${P}-D2)*EXP(${r}*D1)`, 'You moved the call price to the end of the option. The question asks for the price today.', F),
        e1('call-share-put', 'D3', `=${S}-${P}`, 'You took the put price off the share price. The exercise price is missing.', F),
      ] : [
        e1('share-is-strike', 'D3', `=${E}`, 'You gave the exercise price as the share price. The prices of the call and the put tell the real share price.', F),
        e1('share-sum', 'D3', `=${C}+D2+${P}`, `${known} The put price must be subtracted.`, F),
        e1('share-minus-all', 'D3', `=D2-${C}-${P}`, `${known} The call price must be added.`, F),
        e1('share-grown', 'D3', `=(${C}+D2-${P})*EXP(${r}*D1)`, 'You moved the share price to the end of the option. The question asks for the price today.', F),
        e1('share-call-only', 'D3', `=${C}+D2`, 'You left out the put price.', F),
        e1('share-half', 'D3', `=D2+(${C}-${P})/2`, 'You took only half of the gap between the option prices. The whole gap belongs in put-call parity.', F),
      ])];
  },
  'real-option': (ex, d, ref) => {
    const S = d.at(/Value today/), E = d.at(/Purchase price/), T = d.at(/^Years$/), g = d.at(/Average yearly growth/), sg = d.at(/Standard deviation/), r = d.at(/Risk-free rate/), ST = d.at(/expiry/);
    const F = 'Value today times N(d1), minus the discounted purchase price times N(d2).', FP = 'MAX(value at expiry minus purchase price, 0), minus the option price.', FM = 'MAX(value at expiry minus purchase price, 0).';
    const inn = numOf(ex, /expiry/) > numOf(ex, /Purchase price/), zero = 'Your result is zero, so the price paid for the option is not counted. The option is not used here, but the money paid for it is lost. Only the payoff stops at zero. The result itself can be negative.', zeroFix = 'Take the option price off after the MAX: MAX(value at expiry minus purchase price, 0) minus option price.';
    return [
      e1('h9-nd1-not-looked-up', 'D3', `=D1`, 'You used d1 itself. The formula needs the normal probability that belongs to d1.', 'Use NORMSDIST(d1).'),
      e1('h9-nd2-not-looked-up', 'D4', `=D2`, 'You used d2 itself. The formula needs the normal probability that belongs to d2.', 'Use NORMSDIST(d2).'),
      e1('h9-payoff-whole-value', 'D7', `=${ST}`, 'You counted the whole value of the property as the gain. To get the property, the firm must still pay the purchase price.', 'MAX(value at expiry minus purchase price, 0).'),
      ...(inn ? [] : ['profit-no-price', 'profit-zero', 'profit-floor', 'pay-all-floor'].map((id) => ({ patch: id, why: zero, fix: zeroFix }))),
      ...typos(d, ref, [[S, 'the value today'], [E, 'the purchase price'], [ST, 'the value at expiry']]), ...badRates(ref, r, T).filter((e) => e.id !== 'rate-month'),
      ...swapAll(ref, r, 'rate-over-years', `${r}/${T}`, 'You divided the rate by the number of years, as if it was for all the years together. The rate is for ONE year.', 'Use the yearly rate as it is given. The formula multiplies it by the years.'),
      ...swapAll(ref, r, 'rate-times-years', `${r}*${T}`, 'You multiplied the rate by the years first, and the formula does it again. So the time counts twice.', 'Use the yearly rate as it is given. The formula multiplies it by the years.'),
      ...swapAll(ref, r, 'rate-minus-growth', `${g}-${r}`, 'You used the gap between the growth and the risk-free rate. The option formula only needs the risk-free rate.', 'Use the risk-free rate of the question.'),
      ...swapAll(ref, sg, 'sig-is-rate', r, 'You used the risk-free rate as the standard deviation. The standard deviation says how much the value moves.', 'Use the standard deviation of the question.'),
      ...swapAll(ref, sg, 'sig-over-years', `${sg}/${T}`, 'You divided the standard deviation by the years. It already belongs to one year.', 'Use the standard deviation as it is given.'),
      e1('n1-one-minus', 'D3', '=1-NORMSDIST(D1)', 'You took N(d1) off 1. That gives the area to the right, which belongs to a put.', 'Use NORMSDIST(d1).'),
      e1('n2-one-minus', 'D4', '=1-NORMSDIST(D2)', 'You took N(d2) off 1. That gives the area to the right, which belongs to a put.', 'Use NORMSDIST(d2).'),
      e1('val-put', 'D6', `=${E}*D5*(1-D4)-${S}*(1-D3)`, 'You used the formula for the right to SELL. Here the firm gets the right to BUY, which is a call.', F),
      e1('val-disc-all', 'D6', `=(${S}*D3-${E}*D4)*D5`, 'You discounted both parts. The value today already is an amount of today. Only the purchase price is paid later.', F),
      e1('val-is-share', 'D6', `=${S}*D3`, 'You gave only the first part of the formula. The purchase price must be paid too, so its part is subtracted.', F),
      e1('val-times-d2', 'D6', `=(${S}-${E}*D5)*D4`, 'You multiplied the whole gap by N(d2). Each part has its own probability: N(d1) for the value today and N(d2) for the purchase price.', F),
      e1('pay-forecast', 'D7', `=MAX(${S}*(1+${g})^${T}-${E},0)`, 'You worked out the value at expiry from the average growth. The question gives the real value at expiry.', FM),
      e1('pay-disc', 'D7', `=MAX(${ST}-${E},0)*D5`, 'You discounted the payoff. The question asks for the simple difference, without interest.', FM),
      e1('pay-disc-strike', 'D7', `=MAX(${ST}-${E}*D5,0)`, 'You discounted the purchase price. At expiry it is paid at once, in full.', FM),
      e1('pay-ratio', 'D8', `=D7/D6`, 'You divided the payoff by the option price. The question asks for an amount: payoff minus the price paid.', FP),
      e1('pay-npv', 'D8', `=${ST}-${E}-${S}`, 'You subtracted the value today. The firm never paid that amount. It paid the option price, and later the purchase price if it buys.', FP),
      e1('pay-sum', 'D8', `=D7+D6`, 'You added the option price. The firm paid it, so it makes the result smaller.', FP),
      e1('pay-all-floor', 'D8', `=MAX(${ST}-${E}-D6,0)`, 'You put the option price inside the MAX, so a loss can never show. The option price was paid in every case.', FP),
    ];
  },
};
// ==== a slip in a helper cell of the student: named in that cell, not in the later cell that uses it
const helper = {
  'arbitrage': (d) => [
    ['D2', d.at(/Exercise price/), 'You did not discount the exercise price. It is paid at expiry, and money that is paid later is worth less today.', 'Exercise price times EXP(minus rate times years).'],
  ],
  'executive-options': () => [
    ['D4', 'D2', 'You used d1 itself. The formula needs the normal probability that belongs to d1.', 'Use NORMSDIST(d1).'],
    ['D5', 'D3', 'You used d2 itself. The formula needs the normal probability that belongs to d2.', 'Use NORMSDIST(d2).'],
  ],
  'black-scholes': () => [
    ['D4', 'D2', 'You used d1 itself. The formula needs the normal probability that belongs to d1.', 'Use NORMSDIST(d1).'],
    ['D5', 'D3', 'You used d2 itself. The formula needs the normal probability that belongs to d2.', 'Use NORMSDIST(d2).'],
  ],
};
Object.entries(helper).forEach(([id, h]) => { const f = more2[id]; more2[id] = (ex, d, ref, ...x) => [...(f ? f(ex, d, ref, ...x) : []), ...h(d, ref, ex).filter((e) => ref.cells[e[0]] !== undefined).map(([step, w, why, fix], i) => ({ id: `h9-${step}-${i}`, step, wrong: `=${w}`, why, fix, solo: true, nopair: true }))]; });
// ---- layouts for students who give a middle step its own cell, so that the mistake is shown in that cell ----
const more3 = {
  'intrinsic': (ex, d) => {
    const S = d.at(/Share price/), Ec = d.at(/Call exercise/), C = d.at(/Call price/), Ep = d.at(/Put exercise/), P = d.at(/Put price/);
    const F1 = 'Compare the share price with the exercise price of the call, as it is given.', F3 = 'Compare the share price with the exercise price of the put, as it is given.';
    return [{ alt: { K1: `=${Ec}`, D1: `=MAX(${S}-K1,0)`, K2: `=${Ep}`, D3: `=MAX(K2-${S},0)` }, names: { K1: 'Exercise price of the call, as given', K2: 'Exercise price of the put, as given' }, lib: [
      f1('k-break-even', 'K1', `=${Ec}+${C}`, 'You added the call price to the exercise price. That gives the break-even price, where a buyer earns the price of the option back. The intrinsic value does not look at what the option cost, only at what using it brings now.', F1),
      f1('k-minus-price', 'K1', `=${Ec}-${C}`, 'You took the call price off the exercise price. The intrinsic value does not look at what the option cost, only at what using it brings now.', F1),
      f1('k-plus-put', 'K1', `=${Ec}+${P}`, 'You added the price of the put to the exercise price of the call. The intrinsic value only compares the share price with the exercise price.', F1),
      f1('k-average', 'K1', `=(${Ec}+${Ep})/2`, 'You took the average of the two exercise prices. Each option has its own exercise price.', F1),
      f1('k-put-break-even', 'K2', `=${Ep}-${P}`, 'You took the put price off the exercise price. That gives the break-even price, where a buyer earns the price of the option back. The intrinsic value does not look at what the option cost, only at what using it brings now.', F3),
      f1('k-put-plus', 'K2', `=${Ep}+${P}`, 'You added the put price to the exercise price. The intrinsic value does not look at what the option cost, only at what using it brings now.', F3),
      f1('k-put-average', 'K2', `=(${Ec}+${Ep})/2`, 'You took the average of the two exercise prices. Each option has its own exercise price.', F3),
    ] }];
  },
  'parity-put': (ex, d) => {
    const S = d.at(/^Share price/), C = d.at(/^Call price/), r = d.at(/^Risk-free rate/), W = 'Only the exercise price is paid later, so only that is discounted.', F = 'Use the share price as it is given.', G = 'Use the call price as it is given.';
    return [{ alt: { K1: `=${S}`, K2: `=${C}`, D3: '=K2+D2-K1' }, names: { K1: 'Share price of today, as given', K2: 'Call price of today, as given', D3: 'Put price: call price plus present value of the exercise price, minus the share price' }, lib: [
      ...todays('ks', 'K1', S, r, 'D1', 'share price', W, F), ...todays('kc', 'K2', C, r, 'D1', 'call price', W, G),
    ] }];
  },
  'parity-solve': (ex, d) => {
    const g = (re) => d.has(re) && d.at(re), r = d.at(/Risk-free/), C = g(/Call price/), P = g(/Put price/), E = g(/Exercise price/); if (!E || !C || !P) return [];
    const W = 'Only the exercise price is paid later, so only that is discounted.', F = 'Share price = call price + exercise price times EXP(minus rate times years) minus put price.';
    return [e1('put-plus', 'D3', `=${C}+D2+${P}`, 'You added the put price. Put-call parity says: call price + discounted exercise price = put price + share price. So the put price goes to the other side with a minus.', F),
      { alt: { K1: `=${P}`, K2: `=${C}`, D3: '=K2+D2-K1' }, names: { K1: 'Put price of today, as given', K2: 'Call price of today, as given' }, lib: [
        ...todays('kp', 'K1', P, r, 'D1', 'put price', W, 'Use the put price as it is given.'), ...todays('kc', 'K2', C, r, 'D1', 'call price', W, 'Use the call price as it is given.')] }];
  },
  'parity-monthly': (ex, d) => {
    const S = d.at(/^Share price/), C = d.at(/Call price/), r = d.at(/per month/), m = d.at(/^Months/), W = 'Only the exercise price is paid later, so only that is discounted.';
    const L = (id, c, x, what) => [f1(id + '-disc', c, `=${x}/(1+${r})^${m}`, `You discounted the ${what}. It already is a price of today. ${W}`, `Use the ${what} as it is given.`), f1(id + '-one', c, `=${x}/(1+${r})`, `You discounted the ${what} for one month. It already is a price of today. ${W}`, `Use the ${what} as it is given.`), f1(id + '-grown', c, `=${x}*(1+${r})^${m}`, `You let the ${what} grow until expiry. All prices are put together as amounts of today.`, `Use the ${what} as it is given.`)];
    return [{ alt: { K1: `=${S}`, K2: `=${C}`, D2: '=K2+D1-K1' }, names: { K1: 'Share price of today, as given', K2: 'Call price of today, as given' }, lib: [...L('ks', 'K1', S, 'share price'), ...L('kc', 'K2', C, 'call price')] }];
  },
};
// a price of today that the student moved in time
function todays(id, step, x, r, T, what, W, F) {
  const w = `You discounted the ${what}.`, y = `It already is a price of today. ${W}`;
  return [f1(id + '-disc', step, `=${x}*EXP(-${r}*${T})`, `${w} ${y}`, F), f1(id + '-disc-year', step, `=${x}*EXP(-${r})`, `${w} ${y}`, F), f1(id + '-disc-1r', step, `=${x}/(1+${r})`, `${w} ${y}`, F), f1(id + '-disc-1rt', step, `=${x}/(1+${r})^${T}`, `${w} ${y}`, F),
    f1(id + '-grown', step, `=${x}*EXP(${r}*${T})`, `You let the ${what} grow until expiry. All prices are put together as amounts of today.`, F), f1(id + '-grown-year', step, `=${x}*EXP(${r})`, `You let the ${what} grow for one whole year. All prices are put together as amounts of today.`, F)];
}
Object.entries(more3).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...(f ? f(ex, d, ref) : []), ...g(ex, d, ref).filter(Boolean)]; });
// (the two Black-Scholes models have very long lists: fewer of the made ones with two mistakes)
const tight = { pairs: 90, chain: 50, mixed: 30, layChain: 12, typedPairs: 30, typedLay: 0 };
// put-call parity: the discounted exercise price mostly has its own cell. So a wrong discount and a wrong sign are shown as two
// mistakes in two cells, not as one text for the last cell
const TIMEY = /^(sx|px)-.*-(full-year|one-year|one-month)$/;
{ const f = more['parity-solve']; more['parity-solve'] = (...x) => f(...x).filter((e) => !(e && e.two && TIMEY.test(e.id))); }
// ---- numbers that fit two mistakes by chance (a year count of 2, equal prices): the text must hold for both ----
const patchAll = (ids, why, fix) => ids.map((id) => ({ patch: id, why, fix }));
const more4 = {
  'real-option': (ex) => {
    const T = numOf(ex, /^Years$/), F = 'Use the yearly standard deviation as the question gives it. SQRT(years) brings in the time.', o = [];
    if (T === 2) o.push(...patchAll(['sig-over-years', 'sig-half', 'sigall-half'], 'Your standard deviation is only half of the one in the question. The standard deviation there is already for ONE year, so nothing has to be divided. The formula itself brings in the years.', F),
      ...patchAll(['rate-over-years', 'dx-half-all', 'dx-t-first'], 'The risk-free rate counts only half in your d1. In the bracket only the variance is divided by 2. The rate counts in full, and then the whole bracket is multiplied by the years.', 'd1 needs (rate + variance / 2) times the years.'));
    return o;
  },
  'intrinsic': (ex) => {
    const S = numOf(ex, /Share price/), Ec = numOf(ex, /Call exercise/), Ep = numOf(ex, /Put exercise/), o = [];
    if (S <= Ec) o.push(...patchAll(['call-put-rule'], 'Your call has a value above zero here. But the share price is not above the exercise price of the call, so using the call now would bring nothing: you can buy the share just as cheaply in the market. Then the intrinsic value is zero.', 'Call intrinsic value = MAX(share price − exercise price of the call, 0).'));
    else o.push(...patchAll(['call-put-rule'], 'Your call has no intrinsic value (0), but the share price is above the exercise price of the call. So the call is worth something now: you could buy the share at the lower exercise price. The intrinsic value is the whole gap: the share price minus the exercise price that belongs to the CALL. No other number comes in.', 'Call intrinsic value = MAX(share price − exercise price of the call, 0).'));
    if (Ep <= S) o.push(...patchAll(['put-call-rule'], 'Your put has a value above zero here. But a put is the right to SELL at its exercise price, and the share price is not below that price. Selling in the market brings as much, so using the put now would bring nothing. Then the intrinsic value is zero.', 'Put intrinsic value = MAX(exercise price of the put − share price, 0).'));
    return o;
  },
  'parity-put': (ex) => (numOf(ex, /^Share price/) === numOf(ex, /^Exercise price/) ? patchAll(['exercise-not-discounted', 'share-discounted', 'put-equals-call', 'scaled', 'put-is-call', 'put-ratio'], 'Your put costs exactly as much as the call. The share price and the exercise price are equal here, but the exercise price is only paid at expiry. So its value today is a little lower than the share price, and that makes the put cheaper than the call.', 'Put = call price + exercise price times EXP(minus rate times years) minus share price.') : []),
};
Object.entries(more4).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...(f ? f(ex, d, ref) : []), ...g(ex, d, ref)]; });
// ---- round 5: mistakes in the helper cells, and ideas that had no name yet ----
// the exercise price of today in a cell of its own (step), worked out in a wrong way. what = its name in the question
const pvCell = (step, E, r, T, m, what, g) => {
  const F = `${what[0].toUpperCase()}${what.slice(1)} times EXP(minus risk-free rate times years).`, later = `The ${what} is only paid at the end, and money paid later is worth less today.`, cont = 'The rate is continuously compounded: interest is added all the time. Then the factor is EXP(minus rate times years).';
  return [['copy', E, `You did not discount the ${what}: it stands here in full. ${later}`], ['grown', `${E}*EXP(${r}*${T})`, `Your ${what} gets bigger, but it must become smaller. ${later} So MULTIPLY it by EXP, with a MINUS in front of the rate.`],
    m && ['months', `${E}*EXP(-${r}*${m})`, 'You used the number of months as if it was years. The rate is for one year, so the time must be in years too: months divided by 12.'], ['no-time', `${E}*EXP(-${r})`, `You left out the time, so the ${what} is discounted for exactly one year. The rate must be multiplied by the years until it is paid.`],
    ['yearly', `${E}/(1+${r})^${T}`, `You divided by (1 + rate) to the power of the years. That is right for a rate with interest once a year. ${cont}`], ['one-year', `${E}/(1+${r})`, `You divided by (1 + rate) only once, so you discounted one year with the method for yearly interest. ${cont}`],
    ['simple', `${E}/(1+${r}*${T})`, `You used simple interest: rate times years, without interest on interest. ${cont}`], ['line', `${E}*(1-${r}*${T})`, `You took rate times years off in one step. ${cont}`], ['twice', `${E}*EXP(-2*${r}*${T})`, `You discounted the ${what} two times. Once is enough to bring it back to today.`],
    ['outside', `${E}*EXP(-${r})*${T}`, 'The time stands outside EXP. It belongs inside the brackets, next to the rate.'], ['factor', `EXP(-${r}*${T})`, `This is only the discount factor. It must still be multiplied by the ${what}.`],
    g && ['growth', `${E}*EXP(-${g}*${T})`, 'You discounted with the average yearly growth. That growth is only a guess about the future. The option formula uses the risk-free rate, and nothing else, for the discounting.'], g && ['growth-y', `${E}/(1+${g})^${T}`, 'You discounted with the average yearly growth. That growth is only a guess about the future. The option formula uses the risk-free rate for the discounting.'],
  ].filter(Boolean).map(([id, w, why]) => f1(`pvx-${id}`, step, `=${w}`, why, F));
};
// N(d1) and N(d2) in cells of their own
const probs = (n1, n2, d1, d2) => [[n1, d1, d2, 'd1', 'd2'], [n2, d2, d1, 'd2', 'd1']].flatMap(([c, a, b, x, y]) => [
  f1(`prob-${x}-other`, c, `=NORMSDIST(${b})`, `You looked up N(${y}) where N(${x}) belongs.`, `Use NORMSDIST(${x}).`), f1(`prob-${x}-minus`, c, `=1-NORMSDIST(${a})`, `This is the probability on the other side, N(−${x}). It belongs to a put. The call needs N(${x}) itself.`, `Use NORMSDIST(${x}), without a minus and without "1 −".`),
  f1(`prob-${x}-height`, c, `=NORMDIST(${a},0,1,FALSE)`, `You took the height of the bell curve at ${x} (FALSE). The formula needs the area to the left of ${x}, which is the probability.`, `Use NORMSDIST(${x}).`), f1(`prob-${x}-inverse`, c, `=NORMSINV(ABS(${a})/10)`, 'You used NORMSINV. That goes the other way: from a probability back to a number.', `Use NORMSDIST(${x}).`)]);
const more5 = {
  'intrinsic': (ex, d) => {
    const S = d.at(/Share price/), Ec = d.at(/Call exercise/), C = d.at(/Call price/), Ep = d.at(/Put exercise/), P = d.at(/Put price/), gc = numOf(ex, /Share price/) - numOf(ex, /Call exercise/), gp = numOf(ex, /Put exercise/) - numOf(ex, /Share price/);
    const FC = 'Call intrinsic value = MAX(share price − exercise price of the call, 0).', FP = 'Put intrinsic value = MAX(exercise price of the put − share price, 0).', paid = 'What the option COST does not count here. Intrinsic value only asks: how much money does it bring if I use it right now?';
    const now = 'Intrinsic value means: what does the option bring if it is used NOW, today? Nothing is paid later, so nothing is discounted. (The question does not even give an interest rate.)', out = [];
    if (gc > 0) out.push({ patch: 'call-put-rule', why: `Your call has no intrinsic value (0), but the share price is above the exercise price of the call. So the call brings money if it is used now: you buy at the lower exercise price. Only two numbers count: the share price minus the exercise price of the CALL. The exercise price of the PUT does not belong here. The price paid for the option does not belong here either. Intrinsic value only asks: how much money does the option bring if it is used right now?`, fix: FC });
    if (gp > 0) out.push({ patch: 'put-call-rule', why: `Your put has no intrinsic value (0), but the exercise price of the put is above the share price. A put is the right to SELL at its exercise price, so using it now brings money. Only two numbers count, in this order: the exercise price of the PUT minus the share price. The price paid for the option does not belong here. Intrinsic value only asks: how much money does the option bring if it is used right now?`, fix: FP });
    out.push(f1('c-net', 'D1', `=${S}-${Ec}-${C}`, `You also took off the price of the call. That gives the profit of the buyer, not the intrinsic value. ${paid}`, FC), f1('p-net', 'D3', `=${Ep}-${S}-${P}`, `You also took off the price of the put. That gives the profit of the buyer, not the intrinsic value. ${paid}`, FP));
    // (the question gives no rate: these are the rates that students make up)
    ['1%', '2%', '3%', '4%', '5%', '6%', '8%', '10%'].forEach((r) => [['h', `/(1+${r})^0.5`], ['y', `/(1+${r})`], ['e', `*EXP(-${r}*0.5)`], ['s', `/(1+${r}*0.5)`]].forEach(([k, f]) => {
      out.push(f1(`c-made-${r}-${k}`, 'D1', `=MAX(${S}-${Ec}${f},0)`, `You discounted the exercise price first. ${now}`, FC), f1(`p-made-${r}-${k}`, 'D3', `=MAX(${Ep}${f}-${S},0)`, `You discounted the exercise price first. ${now}`, FP)); }));
    out.push({ alt: { K1: `=${Ec}`, D1: `=MAX(${S}-K1,0)`, K2: `=${Ep}`, D3: `=MAX(K2-${S},0)` }, names: { K1: 'Exercise price of the call, as given', K2: 'Exercise price of the put, as given' }, lib: ['1%', '2%', '3%', '4%', '5%', '6%', '8%', '10%'].flatMap((r) => [['h', `/(1+${r})^0.5`], ['y', `/(1+${r})`], ['e', `*EXP(-${r}*0.5)`], ['s', `/(1+${r}*0.5)`]].flatMap(([k, f]) => [f1(`k-made-${r}-${k}`, 'K1', `=${Ec}${f}`, `You discounted the exercise price. ${now}`, 'Use the exercise price as it is given.'), f1(`k2-made-${r}-${k}`, 'K2', `=${Ep}${f}`, `You discounted the exercise price. ${now}`, 'Use the exercise price as it is given.')])) });
    return out;
  },
  'arbitrage': (ex, d) => {
    const S = d.at(/Share price/), C = d.at(/Call price/), Pm = d.at(/Put price in the market/), E = d.at(/Exercise price/), r = d.at(/Risk-free rate/), mo = d.at(/Months to expiry/), F = 'Take the gap between the put price in the market and the put price from parity.';
    const W = '"Risk-free profit" does not mean interest at the risk-free rate. It means the money you keep for sure when you buy the cheap one and sell the dear one: the gap between the two put prices.';
    return [...pvCell('D2', E, r, 'D1', mo, 'exercise price'),
      f1('rf-of-fair', 'D4', `=D3*${r}`, `You worked out interest on the put price. ${W}`, F), f1('rf-of-market', 'D4', `=${Pm}*${r}`, `You worked out interest on the market price of the put. ${W}`, F), f1('rf-of-share', 'D4', `=${S}*${r}`, `You worked out interest on the share price. ${W}`, F), f1('rf-of-gap', 'D4', `=ABS(${Pm}-D3)*${r}`, `You multiplied the gap by the risk-free rate. ${W}`, F),
      f1('rf-time', 'D4', `=D3*${r}*D1`, `You worked out interest on the put price. ${W}`, F), f1('gap-is-parity-side', 'D4', `=ABS(${C}-${Pm})`, 'You compared the call price with the put price in the market. A call and a put do not have to cost the same. The profit comes from ONE thing with two prices: the put in the market and the same put built with parity.', F),
      f1('gap-pct', 'D4', `=ABS(${Pm}-D3)/${Pm}`, 'You turned the profit into a percentage of the market price. The question asks for an amount of money per share.', F), f1('gap-pct-fair', 'D4', `=ABS(${Pm}-D3)/D3`, 'You turned the profit into a percentage of the parity price. The question asks for an amount of money per share.', F)];
  },
  'binomial': (ex, d) => {
    const S = d.at(/^Share price today$/), U = d.at(/^High price$/), L = d.at(/^Low price$/), E = d.at(/^Exercise price$/), F = 'Low payoff = MAX(low price − exercise price, 0).', FH = 'High payoff = MAX(high price − exercise price, 0).';
    return [f1('lo-turned', 'D2', `=${E}-${L}`, 'You turned the two prices round: exercise price minus low price. That is what a put pays. This is a call, the right to BUY at the exercise price. At the low price nobody uses it.', F), f1('lo-whole', 'D2', `=${L}`, 'You used the whole low share price as the payoff. A call only pays what the share price is ABOVE the exercise price.', F), f1('lo-same', 'D2', '=D1', 'You used the payoff of the high case again. Each case has its own share price.', F), f1('lo-today', 'D2', `=${S}-${E}`, 'You used the share price of today. This step looks at the low price at the end.', F), f1('lo-gap', 'D2', `=${S}-${L}`, 'You took the fall of the share price from today. The payoff of the call compares the price at the end with the exercise price.', F), f1('lo-strike', 'D2', `=${E}`, 'You used the exercise price as the payoff. The payoff is what the share price is above it, and never below 0.', F), f1('lo-spread', 'D2', `=${U}-${L}`, 'You took the gap between the two share prices. The payoff of the call compares ONE price at the end with the exercise price.', F),
      f1('hi-today', 'D1', `=${U}-${S}`, 'You took the rise of the share price from today. The payoff of the call compares the price at the end with the exercise price, not with the price of today.', FH), f1('hi-whole', 'D1', `=${U}`, 'You used the whole high share price as the payoff. To get the share, the owner of the call must still pay the exercise price.', FH), f1('hi-turned', 'D1', `=${E}-${U}`, 'You turned the two prices round. A call pays the share price minus the exercise price.', FH), f1('hi-strike', 'D1', `=${E}`, 'You used the exercise price as the payoff. The payoff is what the share price is above it.', FH)];
  },
  'black-scholes': (ex, d, ref) => {
    const S = d.at(/Share price/), E = d.at(/Exercise price/), r = d.at(/Risk-free rate/), mo = d.has(/Months to expiry/) && d.at(/Months to expiry/), df = `EXP(-${r}*D1)`;
    return [...probs('D4', 'D5', 'D2', 'D3'), { patch: 'put-n-no-minus', why: 'Your put is exactly the call with a minus sign. But a put is not the opposite of a call. It is another right: the right to SELL. Whoever buys a put also pays for it, so its value is never below zero. The call and the put are linked by put-call parity.', fix: 'Put = call price + exercise price × e^(−rate × years) − share price.' },
      { alt: { K1: `=${E}*${df}`, D7: `=${S}*D4-K1*D5`, D8: `=D7+K1-${S}` }, names: { K1: 'Value today of the exercise price: exercise price times e to the power of minus rate times years' }, lib: pvCell('K1', E, r, 'D1', mo, 'exercise price') }];
  },
  'executive-options': (ex, d, ref) => {
    const S = d.at(/Share price/), E = d.at(/Exercise price/), T = d.at(/Years/), r = d.at(/Risk-free/), v = d.at(/Variance/), F = 'Standard deviation = SQRT(variance).';
    return [...probs('D4', 'D5', 'D2', 'D3'), f1('sd-half', 'D1', `=${v}/2`, 'You divided the variance by 2. The way back from the variance to the standard deviation is the square root.', F), f1('sd-square', 'D1', `=${v}^2`, 'You squared the variance. It already is a square. The way back to the standard deviation is the square root.', F), f1('sd-time', 'D1', `=SQRT(${v}*${T})`, 'You already multiplied by the years. This step needs the standard deviation of ONE year. The formula brings in the years later.', F), f1('sd-over', 'D1', `=SQRT(${v}/${T})`, 'You divided the variance by the years. It already belongs to one year.', F), f1('sd-years', 'D1', `=${v}*SQRT(${T})`, 'You took the square root of the years, but not of the variance.', F),
      { alt: { K1: `=${E}*EXP(-${r}*${T})`, D7: `=${S}*D4-K1*D5` }, names: { K1: 'Value today of the exercise price: exercise price times e to the power of minus rate times years' }, lib: pvCell('K1', E, r, T, null, 'exercise price') }];
  },
  'real-option': (ex, d, ref) => {
    const S = d.at(/Value today/), E = d.at(/Purchase price/), T = d.at(/^Years$/), g = d.at(/Average yearly growth/), r = d.at(/Risk-free rate/), ST = d.at(/expiry/), FM = 'MAX(value at expiry minus purchase price, 0).';
    return [...probs('D3', 'D4', 'D1', 'D2'),
      f1('pay-turned', 'D7', `=${E}-${ST}`, 'You turned the two numbers round. The firm has the right to BUY: it gets the value at expiry and pays the purchase price.', FM), String(d.raw[S]) !== String(d.raw[E]) && f1('pay-since-today', 'D7', `=${ST}-${S}`, 'You took the change in value since today. The firm did not buy the property today. At expiry it gets the value and pays the purchase price.', FM), f1('pay-today', 'D7', `=MAX(${S}-${E},0)`, 'You used the value of today. At expiry the value at expiry counts.', FM), f1('pay-price', 'D7', `=${E}`, 'You used the purchase price as the payoff. The payoff is what the value is above it.', FM),
      { alt: { K1: `=${E}*EXP(-${r}*${T})`, D6: `=${S}*D3-K1*D4` }, names: { K1: 'Value today of the purchase price: purchase price times e to the power of minus risk-free rate times years' }, lib: pvCell('K1', E, r, T, null, 'purchase price', g) }];
  },
  'parity-put': (ex, d) => {
    const S = d.at(/^Share price/), C = d.at(/^Call price/), E = d.at(/^Exercise price/), r = d.at(/^Risk-free rate/), m = d.at(/^Months to expiry/), F = 'Put = call price + exercise price × EXP(−rate × years) − share price.';
    return [...pvCell('D2', E, r, 'D1', m, 'exercise price'), f1('only-factor', 'D3', `=${C}+EXP(-${r}*D1)-${S}`, 'You used the discount factor alone, without the exercise price. The factor only says what 1 krone paid later is worth today. It must be multiplied by the exercise price.', F),
      f1('factor-no-share', 'D3', `=${C}+EXP(-${r}*D1)`, 'Two things are missing. The discount factor stands alone, but it must be multiplied by the exercise price. And the share price is not taken off.', F), f1('no-share-pv', 'D3', `=${C}+D2`, 'You left out the share price. Put-call parity says: call + value today of the exercise price = put + share. So the share price goes to the other side with a minus.', F)];
  },
  'parity-solve': (ex, d) => {
    const r = d.at(/Risk-free/), m = d.at(/Months to expiry/), g = (re) => d.has(re) && d.at(re), S = g(/Share price/), C = g(/Call price/), P = g(/Put price/), E = g(/Exercise price/);
    if (E) return [...pvCell('D2', E, r, 'D1', m, 'exercise price')];
    const F = 'Exercise price = (share price + put price − call price) × EXP(rate × months/12).', FD = 'Share price + put price − call price.', br = 'The brackets are missing. Excel multiplies before it adds, so only the last price is moved forward to expiry. The whole amount (share price + put price − call price) must be moved forward.', two = 'The months are also used as if they were years. The rate is for one year, so divide the months by 12.', cont = 'The rate is continuously compounded, so the growth factor is EXP(rate times years).';
    return [
      f1('br-call', 'D3', `=${S}+${P}-${C}*EXP(${r}*D1)`, br, F), f1('br-call-months', 'D3', `=${S}+${P}-${C}*EXP(${r}*${m})`, `There are two mistakes here. One: ${br[0].toLowerCase()}${br.slice(1)} Two: ${two[0].toLowerCase()}${two.slice(1)}`, F),
      f1('br-put', 'D3', `=${S}-${C}+${P}*EXP(${r}*D1)`, br, F), f1('br-put-months', 'D3', `=${S}-${C}+${P}*EXP(${r}*${m})`, `There are two mistakes here. One: ${br[0].toLowerCase()}${br.slice(1)} Two: ${two[0].toLowerCase()}${two.slice(1)}`, F),
      f1('br-call-disc', 'D3', `=${S}+${P}-${C}*EXP(-${r}*D1)`, `There are two mistakes here. One: ${br[0].toLowerCase()}${br.slice(1)} Two: you have a minus in EXP. Going forward to expiry makes the amount bigger, so there is no minus.`, F),
      f1('gr-year', 'D3', `=D2*(1+${r})`, `You added the interest of one whole year. The time until expiry is the months divided by 12, and that is not one year here. Also, ${cont[0].toLowerCase()}${cont.slice(1)}`, F),
      f1('gr-year-back', 'D3', `=D2/(1+${r})`, 'You divided by (1 + rate), which goes BACK in time. The amount is already a value of today. The exercise price is paid later, so the amount must grow with interest until then.', F),
      f1('gr-back-months', 'D3', `=D2*EXP(-${r}*${m})`, 'There are two mistakes here. One: the minus in EXP goes BACK in time. The amount is already a value of today and must grow until expiry. Two: the months are used as if they were years. The rate is for one year, so divide the months by 12.', F),
      f1('gr-simple-cut', 'D3', `=D2*(1+${r}/12)`, `You added the interest of one month only. ${cont}`, F), f1('gr-only-interest', 'D3', `=D2*(EXP(${r}*D1)-1)`, 'This is only the interest. The exercise price is the amount of today PLUS its interest.', F), f1('gr-factor', 'D3', `=EXP(${r}*D1)`, 'This is only the growth factor. It must be multiplied by share price + put price − call price.', F),
      f1('gr-no-put-call', 'D2', `=${S}-${C}-${P}`, 'You took off both option prices. Put-call parity says: call price + value today of the exercise price = put price + share price. So the put price is ADDED to the share price, and only the call price is taken off.', FD),
      { patch: 'discounted-not-grown', why: 'You went BACK in time, so your amount got smaller. But share price + put price − call price already is the value of TODAY. The exercise price is paid later, at expiry, so the amount must grow with interest until then: go FORWARD in time.', fix: 'Multiply by EXP(rate × months/12), without a minus.' },
      { patch: 'g-dec-time', why: 'The time in your formula is the number of months written behind a decimal point (9 months as 0.9 years). That would be right if a year had 10 months. A year has 12 months.', fix: 'Work out the time as months divided by 12.' },
    ];
  },
};
// (the new entries come first, but their patches last, so that these texts are the ones that count)
Object.entries(more5).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => { const L = g(ex, d, ref).filter(Boolean); return [...L.filter((e) => !e.patch), ...(f ? f(ex, d, ref) : []), ...L.filter((e) => e.patch)]; }; });
// ---- round 6: the exponent, the discount factor and the monthly rate in a cell of their own ----
const expo = (step, E, r, m, mn) => {
  const FX = 'Exponent = yearly rate × months ÷ 12.', FF = 'Discount factor = EXP(−rate × months ÷ 12).', yr = 'The rate is for one year, so it needs the time in years: months divided by 12.', norate = 'The interest rate is missing. The time alone says nothing about how much money grows. The power of e is minus rate × years.', q = +(mn / 12).toFixed(1), q2 = +(mn / 12).toFixed(2), full = (x) => Math.abs(x - mn / 12) < 1e-9;
  const nl = [['over-m', `${r}/${m}`, `You divided the yearly rate by the number of months. That is the wrong way round: more months must give MORE interest. ${yr}`], ['months', `${r}*${m}`, `You multiplied the yearly rate by the months. ${yr}`], ['one', `${r}/12`, 'This is the interest rate of ONE month. The option runs for more months, so multiply by the number of months too.'], ['year', r, `This is the interest of a whole year. ${yr}`], ['time', 'D1', norate], ['raw', m, `This is only the number of months. The rate is missing, and the time must be in years.`], ['turned', `${r}*12/${m}`, `You divided 12 by the months. The time in years is the other way round: months divided by 12.`]].map(([i, w, y]) => f1('n6-' + i, 'N1', `=${w}`, y, FX));
  const cont = 'The rate is continuously compounded: interest is added all the time. Then the factor is EXP(−rate × years).';
  const fl = [['time', 'EXP(-D1)', norate], ['year', `EXP(-${r})`, `You left out the time. ${yr}`], ['months', `EXP(-${r}*${m})`, `You used the number of months as if it was years. ${yr}`], ['over-m', `EXP(-${r}/${m})`, `You divided the yearly rate by the number of months. That is the wrong way round: more months must give MORE interest. ${yr}`], ['plus', `EXP(${r}*D1)`, 'The minus in EXP is missing. The exercise price is paid later, so its value today must be SMALLER.'], ['line', `1-${r}*D1`, `You took rate × years off in one step. ${cont}`], ['yearly', `1/(1+${r})^D1`, `You used the formula for interest once a year. ${cont}`]].map(([i, w, y]) => f1('k6-' + i, 'N2', `=${w}`, y, FF));
  [q, q2].forEach((x, i) => { if (!full(x) && x > 0) { fl.push({ ...f1(`k6-time-round-${i}`, 'N2', null, `${norate} Your time is also a rounded number. Work it out as months ÷ 12.`, FF), wrong: undefined, over: { D1: `=${x}`, N2: '=EXP(-D1)' } }); nl.push({ ...f1(`n6-time-round-${i}`, 'N1', `=${x}`, `${norate} Your time is also a rounded number. Work it out as months ÷ 12.`, FX) }); } });
  return [f1('e6-time', step, `=${E}*EXP(-D1)`, norate, FF), { alt: { D1: `=${m}/12`, N1: `=${r}*D1`, [step]: `=${E}*EXP(-N1)` }, names: { N1: 'Rate times years: the yearly rate multiplied by the months divided by 12' }, lib: nl }, { alt: { D1: `=${m}/12`, N2: `=EXP(-${r}*D1)`, [step]: `=${E}*N2` }, names: { N2: 'Discount factor: e to the power of minus rate times years' }, lib: fl }];
};
const quarter = (mn, ids) => (mn === 4 ? patchAll(ids, 'Your number has the interest of three months only: a yearly rate divided by 4 is the interest of a quarter of a year. But the option runs for four months. Four months are 4 ÷ 12 of a year.', 'Use rate × months ÷ 12.') : []);
const more6 = {
  'parity-put': (ex, d) => { const mn = numOf(ex, /^Months to expiry/); return [...expo('D2', d.at(/^Exercise price/), d.at(/^Risk-free rate/), d.at(/^Months to expiry/), mn), ...quarter(mn, ['D2-m-less', 'm-less'])]; },
  'parity-solve': (ex, d) => { const mn = numOf(ex, /^Months to expiry/); return d.has(/Exercise price/) ? [...expo('D2', d.at(/Exercise price/), d.at(/Risk-free/), d.at(/Months to expiry/), mn), ...quarter(mn, ['D2-m-less', 'm-less'])] : []; },
  'arbitrage': (ex, d) => { const mn = numOf(ex, /^Months to expiry/); return [...expo('D2', d.at(/Exercise price/), d.at(/Risk-free rate/), d.at(/Months to expiry/), mn), ...quarter(mn, ['D2-m-less', 'm-less'])]; },
  'parity-monthly': (ex, d) => {
    const E = d.at(/Exercise price/), r = d.at(/per month/), m = d.at(/^Months/), Fr = 'Use the monthly rate exactly as the question gives it.', FG = 'Growth factor = (1 + monthly rate)^months.', FD = 'Exercise price ÷ (1 + monthly rate)^months.';
    return [{ alt: { N1: `=${r}`, D1: `=${E}/(1+N1)^${m}` }, names: { N1: 'Interest rate per month, as the question gives it' }, lib: [['ten', `10*${r}`, 'This monthly rate is ten times too big. The decimal point is in the wrong place. For example 0.5% is 0.005 and not 0.05.'], ['hundred', `100*${r}`, 'This monthly rate is a hundred times too big. A percentage must be divided by 100: 0.5% is 0.005.'], ['small', `${r}/10`, 'This monthly rate is ten times too small. The decimal point is in the wrong place.'], ['twelve', `${r}/12`, 'You divided the rate by 12. But it already is a rate per month.'], ['year', `${r}*12`, 'You turned the rate into a yearly rate. But the time is counted in months, so keep the rate per month.'], ['all', `${r}*${m}`, 'You multiplied the rate by the months. The power already counts the months.']].map(([i, w, y]) => f1('mr6-' + i, 'N1', `=${w}`, y, Fr)) },
      { alt: { N2: `=(1+${r})^${m}`, D1: `=${E}/N2` }, names: { N2: 'Growth factor: 1 plus the monthly rate, to the power of the months' }, lib: [f1('mg6-simple', 'N2', `=1+${r}*${m}`, 'You used simple interest: rate × months. Each month also earns interest on the interest of before, so the months must be a power.', FG), f1('mg6-once', 'N2', `=1+${r}`, 'You counted one month only. The exercise price is paid after all the months.', FG), f1('mg6-ten', 'N2', `=(1+10*${r})^${m}`, 'The monthly rate is ten times too big. The decimal point is in the wrong place. For example 0.5% is 0.005 and not 0.05.', FG), f1('mg6-times', 'D1', `=${E}*N2`, 'You multiplied by the growth factor. That moves money forward in time. To bring money back to today you divide.', FD)] }];
  },
  'binomial': (ex, d) => { const H = d.at(/High price/), L = d.at(/Low price/); return [f1('de6-inverse', 'D3', `=(${H}-${L})/(D1-D2)`, 'You divided the wrong way round. Delta says how much the CALL changes when the share price changes by 1. So the difference between the two payoffs stands on top.', 'Delta = (high payoff − low payoff) ÷ (high price − low price).')]; },
  'real-option': (ex, d) => { const X = d.at(/Purchase price/), V = d.at(/expiry/), F = 'Profit = MAX(value at expiry − purchase price, 0) − option value from (a).', S = numOf(ex, /expiry/) < numOf(ex, /Purchase price/); return [f1('pr6-gap', 'D8', `=${V}-${X}`, S ? 'You counted as if Alma had to buy. But it is an option: a right and not a duty. The property is worth less than the purchase price, so nobody uses the option. What is lost is only the price paid for the option.'.replace('Alma', 'the owner of the option') : 'You forgot the price paid for the option. It must be taken off the payoff.', F), f1('pr6-gap-turned', 'D8', `=${X}-${V}`, 'You used the gap between the two prices. The result at expiry is the payoff of the option (never below zero) minus the price paid for the option.', F)]; },
  'executive-options': (ex, d) => {
    const S = d.at(/Share price/), E = d.at(/Exercise price/), T = d.at(/Years/), r = d.at(/Risk-free/), N = d.at(/Number of options/), F2 = 'd1 = (rate + variance ÷ 2) × years ÷ (standard deviation × SQRT(years)). The LN part is 0 here, because both prices are the same.', F3 = 'd2 = d1 − standard deviation × SQRT(years).', sq = 'Uncertainty grows with the SQUARE ROOT of time.', FT = 'Total value = value of one option × number of options.';
    const D3 = '=D2-D1*SQRT(' + T + ')', lib = [f1('z6-d2-plus', 'D3', `=D2+D1*SQRT(${T})`, 'You added. d2 is d1 MINUS standard deviation × square root of the years, so d2 is always smaller than d1.', F3), f1('z6-d2-years', 'D3', `=D2-D1*${T}`, `You took off standard deviation × years. ${sq} So use SQRT(years).`, F3), f1('z6-d2-one', 'D3', '=D2-D1', 'You took off only the standard deviation. It must first be multiplied by the square root of the years.', F3), f1('z6-d1-years', 'D2', `=(${r}+D1^2/2)*${T}/(D1*${T})`, `You divided by standard deviation × years. ${sq} So the bottom part needs SQRT(years).`, F2), { ...f1('z6-both-years', 'D2', null, `You used the years themselves in d1 and in d2. ${sq} So both need standard deviation × SQRT(years).`, F2), wrong: undefined, over: { D2: `=(${r}+D1^2/2)*${T}/(D1*${T})`, D3: `=D2-D1*${T}` } }, f1('z6-no-half', 'D2', `=(${r}+D1^2)*${T}/(D1*SQRT(${T}))`, 'You did not divide the variance by 2.', F2), f1('z6-minus', 'D2', `=(${r}-D1^2/2)*${T}/(D1*SQRT(${T}))`, 'You subtracted half the variance. That belongs to d2. In d1 it is added.', F2), f1('z6-sd-half', 'D2', `=(${r}+D1/2)*${T}/(D1*SQRT(${T}))`, 'You used the standard deviation where the variance belongs. In d1 the standard deviation must be squared and then divided by 2.', F2), f1('z6-no-rate', 'D2', `=(D1^2/2)*${T}/(D1*SQRT(${T}))`, 'The risk-free rate is missing in d1.', F2)];
    return [f1('to6-years', 'D8', `=D7*${N}/${T}`, 'You divided by the years. The value of the option already looks at all the years. The question asks for the value of the whole grant.', FT), f1('to6-times-years', 'D8', `=D7*${N}*${T}`, 'You multiplied by the years. The options are given once, and the value already looks at all the years.', FT), f1('to6-price', 'D8', `=${S}*${N}`, 'You multiplied the SHARE price by the number of options. An option is not a whole share: the holder must still pay the exercise price. Use the value of one option.', FT),
      { alt: { D2: `=(${r}+D1^2/2)*${T}/(D1*SQRT(${T}))`, D3 }, names: {}, lib }];
  },
};
Object.entries(more6).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => { const L = g(ex, d, ref).filter(Boolean); return [...L.filter((e) => !e.patch), ...(f ? f(ex, d, ref) : []), ...L.filter((e) => e.patch)]; }; });
// ---- round 7 ----
Object.entries({
  // an option without intrinsic value: a time value of 0 can come from many wrong ideas, so the text only says what is true for all of them
  'intrinsic': (ex, d) => {
    const S = numOf(ex, /Share price/), Ec = numOf(ex, /Call exercise/), Ep = numOf(ex, /Put exercise/), t = (o) => [`Your time value is 0. But an option can have a time value although its intrinsic value is 0. Using it today brings nothing, but the share price can still move until it expires. Buyers pay for that chance. So here the whole price of the ${o} is time value.`, `Time value = price of the ${o} − intrinsic value of the ${o}, also when the intrinsic value is 0.`];
    const z = (id, step, p, o) => ({ ...f1(id, step, `=0*${p}`, `Your time value is 0. But the option has not expired yet, so the share price can still move, and buyers pay for that chance. The time value is the part of the price that is left after the intrinsic value.`, `Time value = price of the ${o} − intrinsic value of the ${o}.`), first: true });
    return [...(S > Ec ? [z('z7-call', 'D2', d.at(/Call price/), 'call')] : []), ...(Ep > S ? [z('z7-put', 'D4', d.at(/Put price/), 'put')] : []), ...(S <= Ec ? patchAll(['ctv-div'], ...t('call')) : []), ...(Ep <= S ? patchAll(['ptv-div'], ...t('put')) : [])];
  },
  // the time typed or worked out wrong, and the share price discounted with it
  'parity-put': (ex, d) => {
    const m = numOf(ex, /^Months to expiry/), S = d.at(/^Share price/), C = d.at(/^Call price/), r = d.at(/^Risk-free rate/), t = m / 12, out = []; if (!(m > 0)) return out;
    [...new Set([m / 10, +t.toFixed(1), +t.toFixed(2)])].filter((x) => x > 0 && Math.abs(x - t) > 1e-9).forEach((x, i) => {
      const T = `The time is wrong. Your sheet works with ${x} years. But ${m} months are ${m} ÷ 12 years, and that is ${+t.toFixed(4)}. Let the sheet divide the months by 12, and do not type a rounded number.`;
      out.push({ ...f1(`t7-share-${i}`, 'D3', '', `There are two mistakes here. One: you discounted the share price too. The share price is already the price of today. Only the exercise price is paid later, so only that is discounted. Two: ${T[0].toLowerCase()}${T.slice(1)}`, 'Put price = call price + exercise price × EXP(−rate × years) − share price, with years = months ÷ 12.'), wrong: undefined, over: { D1: `=${x}`, D3: `=${C}+D2-${S}*EXP(-${r}*D1)` }, first: true });
    });
    return out;
  },
}).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...(f ? f(ex, d, ref) : []), ...g(ex, d, ref)]; });
// ---- round 8 ----
Object.entries({
  'parity-monthly': (ex, d) => { const C = d.at(/^Call price/), S = d.at(/^Share price/), F = 'Put price = call price + value today of the exercise price − share price.'; return [f1('n8-call-turned', 'D2', `=D1-${C}-${S}`, 'You subtracted the call price. Here it must be added.', F)]; },
  'real-option': (ex, d) => [f1('n8-pay-turned', 'D8', `=${d.at(/^Purchase price/)}-${d.at(/^Value at expiry/)}-D6`, 'You turned the two numbers round. The firm has the right to BUY: it gets the value at expiry and pays the purchase price for it.', 'Profit = MAX(value at expiry − purchase price, 0) − option value from (a).')],
  'executive-options': (ex, d) => { const r = d.at(/^Risk-free/), T = d.at(/^Years/); return [f1('n8-no-var', 'D2', `=${r}*${T}/(D1*SQRT(${T}))`, 'You left the variance out of the top part. The formula adds HALF the variance to the risk-free rate, and then multiplies by the years.', 'd1 = (rate + variance ÷ 2) × years ÷ (standard deviation × SQRT(years)). The LN part is 0 here, because both prices are the same.')]; },
}).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...g(ex, d, ref), ...(f ? f(ex, d, ref) : [])]; });
const all = extend(lib, more, more2, { 'parity-solve': { chain: 0 }, 'black-scholes': tight, 'real-option': tight, 'executive-options': { ...tight, pairs: 130, chain: 90 } });

// ---- round 8: the discount factor in a cell of its own, with the mistakes that stand in it. The long list of two mistakes in one
// formula gets this cell too: then the app can name both cells when the student has them
[['parity-put', /^Exercise price/, /^Risk-free rate/], ['parity-solve', /Exercise price/, /Risk-free/], ['arbitrage', /Exercise price/, /Risk-free rate/]].forEach(([id, re, rr]) => {
  const f = all[id];
  all[id] = (ex, d, ref) => {
    const L = f(ex, d, ref); if (!d.has(re) || !/EXP\(/.test(String(ref.cells.D2))) return L;
    const F = 'Discount factor = EXP(−rate × months ÷ 12).', mm = d.at(/Months to expiry/), last = String(ref.answers[0]);
    const main = L.findIndex((e) => e.alt && JSON.stringify(e.alt) === JSON.stringify(ref.cells)), plain0 = L.filter((e) => e.wrong && e.step === last && last !== 'D2' && !/\+/.test(e.id) && !/two mistakes/i.test(e.why));
    // the same for the layout with typed numbers
    return L.map((e, i) => {
      const p = e.alt && String(e.alt.D2).match(/^=([\w.]+)\*EXP\(-([\w.%]+)\*D1\)$/); if (!p || (i !== main && !(e.lib || []).some((q) => /^px-/.test(q.id)))) return e;
      const [, E, r] = p, m = i === main ? mm : String(d.raw[mm]), cells = {}; Object.keys(e.alt).forEach((c) => { if (c === 'D2') cells.N2 = `=EXP(-${r}*D1)`; cells[c] = c === 'D2' ? `=${E}*N2` : e.alt[c]; });
      const lib = discs(r, 'D1', m).filter((x) => x && !['no-disc', 'rate-whole'].includes(x[0])).map(([k, v, why]) => f1('n8-' + k, 'N2', `=${v}`, why.replace('so the exercise price is discounted for one whole year', 'so this is the factor for one whole year. The option runs for months ÷ 12 years'), F));
      const val = (o, c) => { try { return new SheetModel({ ...d.raw, ...cells, ...o }).value(c); } catch (_) { return NaN; } }, v0 = val({}, 'N2'), plain = i === main ? [...plain0] : [], q3 = String(e.alt.D3).match(/^=([\w.]+)\+D2-([\w.]+)$/);
      if (id === 'parity-put' && q3) plain.push(f1('n8-call-turned', 'D3', `=D2-${q3[1]}-${q3[2]}`, 'You subtracted the call price. Here it must be added.', 'Put price = call price + value today of the exercise price − share price.'), f1('n8-call-out', 'D3', `=D2-${q3[2]}`, 'You left the call price out of put-call parity.', 'Put price = call price + value today of the exercise price − share price.'));
      return { ...e, alt: cells, names: { ...e.names, N2: 'Discount factor: e to the power of minus rate times years' }, lib: [...lib.filter((q) => { const v = val({ N2: q.wrong }, 'N2'); return Number.isFinite(v) && Math.abs(v - v0) > 1e-9; }), ...e.lib, ...plain.filter((q) => !e.lib.some((x) => x.id === q.id))] };
    });
  };
});
// ---- round 9: these come first ----
const NINE_IN = (nine, all) => Object.fromEntries(Object.entries(all).map(([id, f]) => [id, !nine[id] ? f : (ex, d, ref) => { const L = f(ex, d, ref); let N = []; try { N = nine[id](ex, d, ref, L).filter(Boolean); } catch (x) { if (globalThis.__XP_STRICT) throw x; N = []; } return id === 'intrinsic' ? [...L, ...N] : [...N, ...L]; }]));
// the last step of parity, written with the cell of the value today: then a wrong value today and a wrong last step are found together
const PAR = 'Put-call parity says: call price + value today of the exercise price = put price + share price.';
const lastStep = (st, F, want, plusN, minusN) => (ex, d, ref) => { const m = String(ref.cells[st]).match(/^=([A-Z]\d+)\+(D\d+)-([A-Z]\d+)$/); if (!m) return []; const [, p, v, n] = m, o = (i, f, why) => f1('n9-' + i, st, '=' + f, why, F);
  return [o('p-turned', `${v}-${p}-${n}`, `You subtracted the ${plusN}. Here it must be added. ${PAR}`), o('p-out', `${v}-${n}`, `The ${plusN} is missing. It must be added. ${PAR}`), o('n-out', `${p}+${v}`, `The ${minusN} is missing. It must be taken off. ${PAR}`), o('n-plus', `${p}+${v}+${n}`, `You added the ${minusN}. Here it must be subtracted. ${PAR}`), o('only-v', v, `This is only the value today of the exercise price. The ${plusN} must still be added, and the ${minusN} taken off.`)]; };
const putF = 'Put price = call price + value today of the exercise price − share price.';
// the share price of today in a cell of its own, or discounted there by mistake
const ownShare = (st, F) => (ex, d, ref) => { const m = String(ref.cells[st]).match(/^=([A-Z]\d+)\+(D\d+)-([A-Z]\d+)$/); if (!m) return []; const [, p, v, S] = m, r = d.at(/^Risk-free rate/), mm = d.at(/^Months to expiry/), o = (i, f, why) => f1('n9-own-' + i, 'K9', '=' + f, why, 'Use the share price as it is given.'), w = 'You discounted the share price. But it already is a price of today. Only the exercise price is paid later, so only that is discounted.';
  return [{ alt: { K9: `=${S}`, [st]: `=${p}+${v}-K9` }, names: { K9: 'Share price of today, as given' }, lib: [d.raw[mm] !== '12' && ref.cells.D2 && { ...o('both', '', `Two things are wrong here. You discounted the share price, but it already is a price of today: leave it as it is. And you discounted the exercise price for one whole year, but it is paid after ${d.raw[mm]} month${d.raw[mm] === '1' ? '' : 's'}: the time is ${d.raw[mm]} ÷ 12 years.`), wrong: undefined, fix: 'Discount only the exercise price, with the rate times months ÷ 12.', over: { D2: String(ref.cells.D2).replace(/\*D1\)/, ')'), K9: `=${S}*EXP(-${r})` } }, o('year', `${S}*EXP(-${r})`, w), o('time', `${S}*EXP(-${r}*D1)`, w), o('raw', `${S}*EXP(-${r}*${mm})`, w), o('yearly', `${S}/(1+${r})`, w), o('yearly-t', `${S}/(1+${r})^D1`, w), o('grown', `${S}*EXP(${r}*D1)`, 'You let the share price grow. But the formula works with prices of today, and the share price already is one.')].filter(Boolean) }]; };
const NINE = {
  'parity-put': (ex, d, ref, L) => { L.forEach((e) => [e, ...(e.lib || [])].forEach((x) => { if (x.id === 'time-turned' && numOf(ex, /^Months to expiry/) === 1) x.why = 'Your time is 12 years. But the option runs for one month, and that is one twelfth of a year.'; })); return [...ownShare('D3', putF)(ex, d, ref), ...lastStep('D3', putF, 'put', 'call price', 'share price')(ex, d, ref)]; },
  'parity-monthly': lastStep('D2', putF, 'put', 'call price', 'share price'),
  'arbitrage': (ex, d, ref) => { const m = d.at(/^Put price in the market/); return [...ownShare('D3', putF)(ex, d, ref), ...lastStep('D3', putF, 'put', 'call price', 'share price')(ex, d, ref), f1('n9-negative', 'D4', `=-ABS(${m}-D3)`, 'Your profit has a minus sign, because you subtracted the higher price from the lower one. You buy where it is cheap and sell where it is dear. So the profit is the higher price minus the lower price.', 'Profit = the size of the gap between the two put prices. ABS takes the minus sign away.')]; },
  'parity-solve': (ex, d, ref) => (d.has(/^Share price/) ? [] : lastStep('D3', 'Share price = call price + value today of the exercise price − put price.', 'share', 'call price', 'put price')(ex, d, ref)),
  'intrinsic': (ex, d, ref, L) => [[d.at(/^Call price/), 'D1', 'D2', 'call'], [d.at(/^Put price/), 'D3', 'D4', 'put']].map(([p, i, s, n]) => { const zero = n === 'call' ? numOf(ex, /^Share price/) <= numOf(ex, /^Call exercise/) : numOf(ex, /^Share price/) >= numOf(ex, /^Put exercise/), q = zero && L.find((e) => e.id === (n === 'call' ? 'ctv-div' : 'ptv-div')); return f1('n9-times-' + n, s, `=${p}*${i}`, q ? q.why : `Your time value is not the part of the price that is left. The ${n} price is made of two parts: intrinsic value + time value. So take the intrinsic value OFF the price. When the intrinsic value is 0, the whole price is time value.`, q ? q.fix : `Time value = ${n} price − intrinsic value.`); }),
  // the variance written where the standard deviation belongs, in d1 and in d2
  'executive-options': (ex, d) => { const S = d.at(/^Share price/), E = d.at(/^Exercise price/), T = d.at(/^Years/), r = d.at(/^Risk-free/), v = d.at(/^Variance/), W = 'You used the variance as if it were the standard deviation. The question gives the VARIANCE. The standard deviation is its square root, and d1 and d2 need the standard deviation.', F = 'Take the square root first: standard deviation = SQRT(variance).';
    return [...[['a', `${v}^2`], ['b', v]].map(([i, q]) => f1('n9-var-' + i, 'D2', `=(LN(${S}/${E})+(${r}+${q}/2)*${T})/(${v}*SQRT(${T}))`, W, F)), f1('n9-var-d2', 'D3', `=D2-${v}*SQRT(${T})`, 'Here too you used the variance where the standard deviation belongs.', F)]; },
};
// ==== round 11 (see last.js) ====
const wholeYear = 'You used the rate of a whole YEAR. But the option runs only for the months of the question, so the rate must be multiplied by months / 12.';
// the call price minus the share price in a cell of its own
const gapLay = (st, v, C, S, F) => ({ alt: { E33: `=${C}-${S}`, [st]: `=E33+${v}` }, names: { E33: 'Call price minus share price' }, lib: [e11('own-gap-turned', 'E33', `=${S}-${C}`, 'You subtracted the wrong way round. In put-call parity the CALL price is added and the SHARE price is taken off. So start with the call price.', F)] });
// share price and exercise price changed places
const places = (sv, f, st, w, F1, F) => [e11('share-is-moved', sv, f, 'You moved the SHARE price back to today. But it already is a price of today. The exercise price is the one that is paid later, so that one is moved back.', F1), e11('strike-off', st, w, 'You took the EXERCISE price off. In put-call parity the value today of the exercise price is added, and the SHARE price is taken off.', F)];
const ELEVEN = {
  'intrinsic': (ex, d) => {
    const S = d.at(/^Share price/), Kc = d.at(/^Call exercise/), C = d.at(/^Call price/), Kp = d.at(/^Put exercise/), P = d.at(/^Put price/), w = (n) => `You mixed the price of the ${n} into the share price. Intrinsic value only asks: how much money does the option bring if it is used right now? What you paid for the option does not count there.`, F = 'Use the share price as it is.';
    return [{ alt: { E8: `=${S}`, D1: `=MAX(E8-${Kc},0)`, E9: `=${S}`, D3: `=MAX(${Kp}-E9,0)` }, names: { E8: 'Share price of today', E9: 'Share price of today' }, lib: [e11('own-share-less-call', 'E8', `=${S}-${C}`, w('call'), F), e11('own-share-plus-call', 'E8', `=${S}+${C}`, w('call'), F), e11('own-share-plus-put', 'E9', `=${S}+${P}`, w('put'), F), e11('own-share-less-put', 'E9', `=${S}-${P}`, w('put'), F)] }];
  },
  'black-scholes': (ex, d) => {
    if (!d.has(/^Days to expiry/)) return []; const m = d.at(/^Days to expiry/), n = numOf(ex, /^Days to expiry/);
    return [e11('days-over-30', 'D1', `=${m}/30`, n === 30 ? 'Your time is 1, so the option would run for one whole year. But 30 days are only a small part of a year. The rate and the standard deviation are per YEAR, so the time must be in years.' : 'You divided the days by 30. That gives MONTHS. The rate and the standard deviation are per YEAR, so the time must be in years.', 'Time in years = days / 365.')];
  },
  'arbitrage': (ex, d) => {
    const s0 = d.at(/^Share price/), e0 = d.at(/^Exercise price/), r0 = d.at(/^Risk-free rate/), c0 = d.at(/^Call price/), p0 = d.at(/^Put price in the market/), F0 = 'Put price = call price + value today of the exercise price − share price.', early = [
      gapLay('D3', 'D2', c0, s0, F0), ...places('D2', `=${s0}*EXP(-${r0}*D1)`, 'D3', `=${c0}+D2-${e0}`, 'Value today of the exercise price = exercise price × EXP(−rate × months / 12).', F0),
      { alt: { E34: `=${c0}+D2`, E35: `=${p0}+${s0}`, D4: '=ABS(E34-E35)' }, names: { E34: 'One side of put-call parity: call price plus the value today of the exercise price', E35: 'Other side of put-call parity: put price in the market plus share price' }, lib: [
        e11('own-side-minus', 'E35', `=${p0}-${s0}`, 'You subtracted the share price. In put-call parity the put and the share stand together on one side, so their prices are ADDED. Then you compare the two sides.', 'This side = put price + share price.'),
        e11('own-side-minus-pv', 'E34', `=${c0}-D2`, 'You subtracted the value today of the exercise price. In put-call parity it stands together with the call on one side, so the two are ADDED.', 'This side = call price + value today of the exercise price.')] }];
    const c = d.at(/^Call price/), p = d.at(/^Put price in the market/), F = 'Profit = difference between the put price in the market and the put price according to parity.';
    return [...early, e11('arb-put-call-plain', 'D4', `=${p}-${c}`, 'You compared the put with the CALL. The profit comes from a put with the wrong price: compare its market price with the price that parity gives.', F), e11('arb-put-call', 'D4', `=ABS(${p}-${c})`, 'You compared the put with the CALL. The profit comes from a put with the wrong price: compare its market price with the price that parity gives.', F), e11('arb-put-call-sign', 'D4', `=${c}-${p}`, 'You compared the put with the CALL. The profit comes from a put with the wrong price: compare its market price with the price that parity gives.', F), e11('arb-call-parity', 'D4', `=ABS(${c}-D3)`, 'You compared the call price with the parity price of the PUT. Compare the two prices of the put.', F)];
  },
  'parity-put': (ex, d, ref) => {
    const S = d.at(/^Share price/), E = d.at(/^Exercise price/), C = d.at(/^Call price/), r = d.at(/^Risk-free rate/), m = d.at(/^Months to expiry/), F = 'Put price = call price + value today of the exercise price − share price.', F2 = 'Value today of the exercise price = exercise price × EXP(−rate × months / 12).', n = numOf(ex, /^Months to expiry/) !== 12;
    const sh = 'You discounted the SHARE price and left the exercise price as it is. It must be the other way round. The share price already is a price of today. The exercise price is only paid at the end, so that one is moved back to today.', h = 'You multiplied by 100. The question asks for the price of ONE option on one share, and all the prices are given for one share.';
    const G = '=1.7390851332', yr = (f) => n && f;
    return [
      gapLay('D3', 'D2', C, S, F), ...places('D2', `=${S}*EXP(-${r}*D1)`, 'D3', `=${C}+D2-${E}`, F2, F),
      { alt: { D1: G, D2: G, E1: `=${S}`, D3: `=${C}+${E}*EXP(-${r}*(${m}/12))-E1` }, names: { E1: 'Share price of today, as given' }, lib: [
        e11('strike-as-is', 'D3', `=${C}+${E}-E1`, 'You used the exercise price as it is. It is only paid at the end, so its value today is lower: multiply it by EXP(−rate × months / 12).', F),
        e11('strike-as-is-100', 'D3', `=(${C}+${E}-E1)*100`, two('You used the exercise price as it is. It is only paid at the end, so its value today is lower: multiply it by EXP(−rate × months / 12).', h), F),
        e11('hundred-1', 'D3', `=(${C}+${E}*EXP(-${r}*(${m}/12))-E1)*100`, h, F),
      ] },
      e11('hundred', 'D3', `=(${C}+D2-${S})*100`, h, F),
      e11('share-back-only+', 'D3', `=${C}+${E}-${S}*EXP(-${r}*D1)`, sh, F),
      e11('share-back-100', 'D3', `=(${C}+${E}-${S}*EXP(-${r}*D1))*100`, two(sh, h), F),
      yr(e11('year-linear', 'D2', `=${E}*(1-${r})`, two(wholeYear, 'You took the rate off as a simple percent. With continuous interest you multiply by EXP(−rate × time).'), F2)), yr(e11('year-disc', 'D2', `=${E}/(1+${r})`, two(wholeYear, 'You used (1 + rate). The rate is continuous, so you multiply by EXP(−rate × time).'), F2)), yr(e11('year-exp', 'D2', `=${E}*EXP(-${r})`, wholeYear, F2)),
    ];
  },
  'parity-solve': (ex, d, ref) => {
    const r = d.at(/^Risk-free rate/), n = numOf(ex, /^Months to expiry/) !== 12, c2 = String(ref.cells.D2), yr = (f) => n && f, m1 = c2.match(/^=([A-Z]\d+)\*EXP/);
    if (m1) {
      const E = m1[1], F2 = 'Value today of the exercise price = exercise price × EXP(−rate × months / 12).';
      const S = d.has(/^Share price/) && d.at(/^Share price/), P = d.has(/^Put price/) && d.at(/^Put price/), Fc = 'Call price = share price + put price − value today of the exercise price.';
      const c1 = !S && String(ref.cells.D3).match(/^=([A-Z]\d+)\+D2-([A-Z]\d+)$/), Fs = 'Share price = call price + value today of the exercise price − put price.', on = 'Put-call parity says: call price + value today of the exercise price = put price + share price.';
      return [c1 && { alt: { E33: `=${c1[1]}-${c1[2]}`, D3: '=E33+D2' }, names: { E33: 'Call price minus put price' }, lib: [e11('own-gap-turned', 'E33', `=${c1[2]}-${c1[1]}`, 'You subtracted the wrong way round. For the share price the CALL price is added and the PUT price is taken off. So start with the call price.', Fs)] },
        S && P && e11('c11-put-out', 'D3', `=${S}-D2`, `The put price is missing. It must be added. ${on}`, Fc), S && P && e11('c11-put-minus', 'D3', `=${S}-${P}-D2`, `You subtracted the put price. Here it must be added. ${on}`, Fc), S && P && e11('c11-share-out', 'D3', `=${P}-D2`, `The share price is missing. It must be added. ${on}`, Fc), S && P && e11('c11-pv-plus', 'D3', `=${S}+${P}+D2`, `You added the value today of the exercise price. Here it must be taken off. ${on}`, Fc), S && P && e11('c11-pv-out', 'D3', `=${S}+${P}`, `The value today of the exercise price is missing. It must be taken off. ${on}`, Fc),
        S && P && e11('call-turned', 'D3', `=D2-${S}-${P}`, 'All signs are turned round. The share price and the put price are added, and the value today of the exercise price is taken off.', Fc), S && P && e11('call-share-back', 'D3', `=${S}*EXP(-${r}*D1)+${P}-${E}`, 'You discounted the SHARE price and left the exercise price as it is. It must be the other way round. The share price already is a price of today. The exercise price is only paid at the end.', Fc),
        yr(e11('year-linear', 'D2', `=${E}*(1-${r})`, two(wholeYear, 'You took the rate off as a simple percent. With continuous interest you multiply by EXP(−rate × time).'), F2)), yr(e11('year-disc', 'D2', `=${E}/(1+${r})`, two(wholeYear, 'You used (1 + rate). The rate is continuous, so you multiply by EXP(−rate × time).'), F2)), yr(e11('year-exp', 'D2', `=${E}*EXP(-${r})`, wholeYear, F2)),
        e11('only-interest', 'D2', `=${E}*${r}*D1`, 'This is only the interest on the exercise price for this time, not its value today. The value today is the exercise price itself, made smaller by the interest.', F2), e11('forward', 'D2', `=${E}*EXP(${r}*D1)`, 'Your number is bigger than the exercise price. But the exercise price is paid later, so its value today is SMALLER. That is why you multiply it by EXP with a MINUS in front of the rate.', F2), e11('as-is', 'D2', `=${E}`, 'You used the exercise price as it is. It is only paid at the end, so its value today is lower.', F2)];
    }
    const F = 'Exercise price = its value today × EXP(rate × months / 12).';
    return [yr(e11('year-up', 'D3', `=D2*(1+${r})`, two(wholeYear, 'You used (1 + rate). The rate is continuous, so you multiply by EXP(rate × time).'), F)), yr(e11('year-up-exp', 'D3', `=D2*EXP(${r})`, wholeYear, F)), e11('up-simple', 'D3', `=D2*(1+${r}*D1)`, 'You used simple interest. The rate is continuous, so you multiply by EXP(rate × time).', F), e11('up-back', 'D3', `=D2*EXP(-${r}*D1)`, 'You moved the number back in time once more. It already is a value of today. The exercise price is paid at the end, so you must go FORWARD: no minus in EXP.', F), e11('up-stop', 'D3', '=D2', 'You stopped too early. This is what the exercise price is worth TODAY. It is paid at the end, so let it grow until then.', F)];
  },
  'parity-monthly': (ex, d, ref) => {
    const S = d.at(/^Share price/), E = d.at(/^Exercise price/), C = d.at(/^Call price/), r = d.at(/^Risk-free rate per month/), n = d.at(/^Months/), F = 'Present value of the exercise price = exercise price / (1 + monthly rate)^months.', i = 'This is only the INTEREST on the exercise price for this time. The question asks for the present value: what the exercise price itself is worth today. That is a bit less than the exercise price.';
    return [gapLay('D2', 'D1', C, S, 'Put price = call price + value today of the exercise price − share price.'), ...places('D1', `=${S}/(1+${r})^${n}`, 'D2', `=${C}+D1-${E}`, F, 'Put price = call price + value today of the exercise price − share price.'), e11('pv-only-interest', 'D1', `=${E}*${r}*${n}`, i, F), e11('pv-only-interest-c', 'D1', `=${E}*((1+${r})^${n}-1)`, i, F), e11('pv-interest-one', 'D1', `=${E}*${r}`, 'This is only the interest of ONE month on the exercise price. The question asks for the present value: what the exercise price itself is worth today.', F), e11('pv-discount-only', 'D1', `=${E}-${E}/(1+${r})^${n}`, 'This is only the part that the exercise price LOSES when it is moved back to today. The present value is what is left of it.', F), e11('pv-factor', 'D1', `=1/(1+${r})^${n}`, 'This is only the discount factor: what 1 krone is worth today. Multiply it by the exercise price.', F),
      e11('put-turned', 'D2', `=${C}+${S}-D1`, 'Two signs are swapped. The share price must be taken off and the value today of the exercise price must be added.', 'Put price = call price + value today of the exercise price − share price.')];
  },
  'executive-options': (ex, d, ref) => {
    const T = d.at(/^Years/), F = 'Bottom of d1 = standard deviation × SQRT(years).', w = 'You multiplied the standard deviation by the years. Uncertainty grows with the SQUARE ROOT of time, so multiply by SQRT(years). This number is used in d1 and in d2.';
    const S = d.at(/^Share price/), E = d.at(/^Exercise price/), r = d.at(/^Risk-free rate/), F7 = 'Value of one option = share price × N(d1) − exercise price × EXP(−rate × years) × N(d2).';
    return [
      e11('only-use-now', 'D7', `=${S}-${E}`, 'You worked out what the option brings if it is used today. But it can be used for years, and the share can still rise a lot. That chance is worth money, so you need Black-Scholes.', F7), e11('use-now-disc', 'D7', `=${S}-${E}*EXP(-${r}*${T})`, 'You left out N(d1) and N(d2). It is not certain that the option will be used, so both prices are multiplied by these numbers.', F7),
      e11('bottom-years', 'E2', `=D1*${T}`, w, F, { on: /^=D1\*SQRT\([A-Z]\d+\)$/ }), e11('bottom-no-time', 'E2', '=D1', 'You left out the time. The standard deviation is for one year. For all the years, multiply it by SQRT(years).', F, { on: /^=D1\*SQRT\([A-Z]\d+\)$/ }), e11('bottom-over', 'E2', `=D1/SQRT(${T})`, 'You divided by the square root of the years. More time means more uncertainty, so multiply.', F, { on: /^=D1\*SQRT\([A-Z]\d+\)$/ }),
    ];
  },
};
// ---- round 12 ----
before(ELEVEN, {
  'arbitrage': (ex, d) => {
    const S = d.at(/^Share price/), E = d.at(/^Exercise price/), P = d.at(/^Put price in the market/), F = 'Profit = ABS(put price in the market − put price according to parity).', w = 'You worked out what you get when you buy the put and use it right away: exercise price − share price − put price. That is not the arbitrage. The profit here comes from a put with the WRONG price: compare its market price with the price that parity gives.';
    return typedToo(d, [e11('use-now', 'D4', `=MAX(${E}-${S},0)-${P}`, w, F), e11('use-now-plain', 'D4', `=${E}-${S}-${P}`, w, F), e11('use-now-abs', 'D4', `=ABS(${E}-${S}-${P})`, w, F), e11('use-now-turned', 'D4', `=${P}-(${E}-${S})`, 'You took the exercise price minus the share price off the put price. That compares the put with using it right away. Compare its market price with the price that parity gives.', F)]);
  },
  // the share price discounted in the cell that should hold the value today of the exercise price
  'parity-put': (ex, d) => {
    const C = d.at(/^Call price/), E = d.at(/^Exercise price/), F = 'Put price = call price + value today of the exercise price − share price.';
    return [e11('moved-off', 'D3', `=${C}+${E}-D2`, 'You added the exercise price as it is and took the discounted number off. It must be the other way round: ADD the value today of the exercise price, and take off the share price as it is.', F)];
  },
  // the put price moved in time in a cell of its own
  'parity-solve': (ex, d, ref) => {
    if (!d.has(/^Put price/) || !d.has(/^Share price/)) return []; const P = d.at(/^Put price/), S = d.at(/^Share price/), r = d.at(/^Risk-free rate/); if (String(ref.cells.D3) !== `=${S}+${P}-D2`) return []; const F = 'Use the put price as it is in the question.', s = 'It already is a price of today: this is what the put costs now. Only the exercise price is paid later, so only the exercise price is discounted.';
    return [{ take: /^sx-.*put-disc.*@D3$/, alt: { ...ref.cells, E61: `=${P}`, D3: `=${S}+E61-D2` }, names: { E61: 'Put price of today, as given' }, lib: [e11('own-put-back', 'E61', `=${P}*EXP(-${r}*D1)`, `You discounted the put price. ${s}`, F), e11('own-put-forward', 'E61', `=${P}*EXP(${r}*D1)`, `You let the put price grow with interest. ${s}`, F)] }];
  },
  // the value of today, grown, in a cell of its own
  'real-option': (ex, d, ref) => {
    const V = d.at(/^Value today/), n = d.at(/^Years/), g = d.at(/^Average yearly growth/), rf = d.at(/^Risk-free rate/), F = 'Use the value of today as it is in the question.';
    const w = 'You let the value of today grow. But the option formula (Black-Scholes) needs the value of TODAY, as it is. That price already counts what people expect for the future. The growth rate is not used in the formula at all.', w2 = 'You let the value of today grow with the risk-free rate. The option formula (Black-Scholes) needs the value of TODAY, as it is. The formula uses the risk-free rate by itself in d1 and in the discount factor.';
    const use = (f) => String(f).replace(new RegExp(`${V}(?!\\d)`, 'g'), 'E61');
    return [{ alt: { ...ref.cells, E61: `=${V}`, D1: use(ref.cells.D1), D6: use(ref.cells.D6) }, names: { E61: 'Value of the property today, as given' }, lib: [
      e11('own-grown', 'E61', `=${V}*(1+${g})^${n}`, w, F), e11('own-grown-exp', 'E61', `=${V}*EXP(${g}*${n})`, w, F), e11('own-grown-simple', 'E61', `=${V}*(1+${g}*${n})`, w, F), e11('own-grown-one', 'E61', `=${V}*(1+${g})`, w, F), e11('own-grown-rf', 'E61', `=${V}*(1+${rf})^${n}`, w2, F), e11('own-grown-rf-exp', 'E61', `=${V}*EXP(${rf}*${n})`, w2, F),
      e11('own-back-rf', 'E61', `=${V}*EXP(-${rf}*${n})`, 'You discounted the value of today. It already is a value of today. Only the purchase price is paid later, so only that one is discounted.', F)] }];
  },
});
// a profit of 0 in the last cell must not be read as an option value of 0: that idea is looked at only when no other known mistake fits
{ const f = all['real-option']; all['real-option'] = (ex, d, ref) => { const l = f(ex, d, ref), out = l.filter((e) => !e.alt && e.id === 'val-intrinsic'); return out.length ? [...l.filter((e) => !out.includes(e)), { alt: { ...ref.cells }, names: {}, lib: out }] : l; }; }
export default last(NINE_IN(NINE, all), ELEVEN);
