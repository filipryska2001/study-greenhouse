// Typical mistakes for lecture 8 (see js/libcheck.js). Each exercise id maps to (ex, d, ref) => [{ id, step, wrong, why, fix }].
// step = a cell of the model solution in js/refs/l8.js; wrong = the formula a student typically uses there instead,
// written with the model's own cells; why / fix = the explanation, in plain words for a beginner.
import { slots, extend, typos } from './slots.js';
import { last, e11, before } from './last.js';

const lib = {
  'option-profit': function lib(ex, d, ref) {
    const call = /call option/i.test(ex.text);
    const c = d.at(/^Contracts$/), sh = d.at(/Shares per contract/), K = d.at(/Strike/), prem = d.at(/Premium/), S = d.at(/Share price at expiry/);
    const own = call ? 'call' : 'put', other = call ? 'put' : 'call';
    const num = (re) => parseFloat(String((ex.data.find((r) => re.test(String(r[0]))) || [])[1]));
    const pay = call ? Math.max(num(/Share price at expiry/) - num(/Strike/), 0) : Math.max(num(/Strike/) - num(/Share price at expiry/), 0);
    const itm = pay > 0; // when the option ends worthless, "payoff × shares" is zero and cannot be told apart from the payoff cell itself
    const be = call ? num(/Strike/) + num(/Premium/) : num(/Strike/) - num(/Premium/);
    const pm = call ? '+' : '-', mp = call ? '-' : '+';
    const payRule = call ? 'share price at the end minus the strike price' : 'strike price minus the share price at the end';
    return [
      { id: 'other-type-payoff', step: 'D1', wrong: call ? `=MAX(${K}-${S},0)` : `=MAX(${S}-${K},0)`,
        why: `You used the payoff rule of a ${other} option. This is a ${own} option, so the payoff for one share is the ${payRule}.`,
        fix: `Use MAX(${payRule}, 0) for a ${own} option.` },
      !itm && { id: 'payoff-no-floor', step: 'D1', wrong: call ? `=${S}-${K}` : `=${K}-${S}`,
        why: 'The payoff became negative. The buyer does not have to use the option, so when using it would lose money they let it expire and the payoff is zero, never below.',
        fix: `Put a floor at zero: MAX(${payRule}, 0).` },
      { id: 'share-price-as-payoff', step: 'D2', wrong: `=(${S}-${prem})*${sh}*${c}`,
        why: 'You used the share price itself as what the buyer gains. The buyer only gains the payoff of the option (the difference to the strike price, or zero), not the whole share price.',
        fix: 'Start from the payoff for one share, subtract the premium, then multiply by shares per contract and contracts.' },
      { id: 'return-not-money', step: 'D2', wrong: `=(D1-${prem})/${prem}`,
        why: 'You worked out the profit as a percentage of the premium (a return). The question asks for the total result in money.',
        fix: 'Multiply (payoff − premium) by the shares per contract and by the number of contracts.' },
      { id: 'premium-added', step: 'D2', wrong: `=(D1+${prem})*${sh}*${c}`,
        why: 'You added the premium. The premium is what the buyer pays for the option, so it is a cost and must be subtracted from the payoff.',
        fix: 'Use (payoff − premium) per share.' },
      itm && { id: 'premium-left-out', step: 'D2', wrong: `=D1*${sh}*${c}`,
        why: 'You left out the premium. The buyer paid the premium at the start, so the profit is the payoff minus what the option cost.',
        fix: 'Subtract the premium per share from the payoff before multiplying.' },
      !itm && { id: 'no-floor-no-premium', step: 'D2', wrong: call ? `=(${S}-${K})*${sh}*${c}` : `=(${K}-${S})*${sh}*${c}`,
        why: 'Two slips in one formula: you used the plain difference between share price and strike price, which can be negative, and you left out the premium. The buyer lets a losing option expire (payoff zero), and the premium paid is the loss.',
        fix: `Use (MAX(${payRule}, 0) − premium) × shares per contract × contracts.` },
      { id: 'no-shares-per-contract', step: 'D2', wrong: `=(D1-${prem})*${c}`,
        why: 'You multiplied only by the number of contracts. The payoff and the premium are per share, and each contract is for many shares.',
        fix: 'Multiply by the shares per contract as well as by the number of contracts.' },
      { id: 'no-contracts', step: 'D2', wrong: `=(D1-${prem})*${sh}`,
        why: 'This is the profit for one contract only. The buyer has several contracts.',
        fix: 'Multiply by the number of contracts as well.' },
      { id: 'premium-twice', step: 'D2', wrong: `=(D1-${prem})*${sh}*${c}-${prem}*${sh}*${c}`,
        why: 'You took the premium off twice. It is already subtracted inside the bracket, so subtracting the total premium again counts the cost two times.',
        fix: 'Subtract the premium only once: (payoff − premium) × shares × contracts.' },
      { id: 'shares-twice', step: 'D2', wrong: `=(D1-${prem})*${sh}*${c}*${sh}`,
        why: 'You multiplied by the shares per contract two times. Each share should be counted once.',
        fix: 'Multiply once by the shares per contract and once by the number of contracts.' },
      { id: 'premium-not-scaled', step: 'D2', wrong: `=D1*${sh}*${c}-${prem}`,
        why: 'You multiplied the payoff by all the shares but took off the premium for only one share. The premium is paid for every share, just like the payoff is received for every share.',
        fix: 'Put the subtraction inside a bracket: (payoff − premium) × shares × contracts.' },
      itm && { id: 'writer-premium-dropped', step: 'D3', wrong: `=-D1*${sh}*${c}`,
        why: 'The writer\'s profit has no premium in it. Either you left out the premium the writer receives, or you took it off once more after taking minus the buyer\'s profit, so it cancelled out. The writer receives the premium once and pays out the payoff.',
        fix: 'The writer\'s profit is just minus the buyer\'s total profit: (premium − payoff) × shares × contracts.' },
      { id: 'writer-times-contracts', step: 'D3', wrong: '=-D2*' + c,
        why: 'You multiplied by the number of contracts again. The buyer\'s total profit already includes all contracts.',
        fix: 'Take minus the buyer\'s total profit, without multiplying again.' },
      { id: 'writer-premium-only', step: 'D3', wrong: `=${prem}`,
        why: 'You gave only the premium for one share. The writer also pays out the payoff, and both are for all shares in all contracts.',
        fix: 'Take minus the buyer\'s total profit.' },
      itm && { id: 'writer-premium-not-scaled', step: 'D3', wrong: `=-D1*${sh}*${c}+${prem}`,
        why: 'You added the premium for one share only. The writer receives the premium for every share in every contract.',
        fix: 'Use (premium − payoff) × shares × contracts.' },
      { id: 'writer-same-sign', step: 'D3', wrong: '=D2',
        why: 'The writer is on the other side of the deal: what the buyer wins the writer loses, and the other way round. So the writer\'s profit has the opposite sign.',
        fix: 'Take minus the buyer\'s total profit.' },
      { id: 'be-wrong-sign', step: 'D4', wrong: `=${K}${mp}${prem}`,
        why: call
          ? 'For a call the share must rise above the strike by enough to pay back the premium, so the break-even is above the strike, not below.'
          : 'For a put the share must fall below the strike by enough to pay back the premium, so the break-even is below the strike, not above.',
        fix: `Break-even = strike price ${pm} premium per share.` },
      { id: 'be-share-price', step: 'D4', wrong: `=${S}`,
        why: 'The share price at the end is just what happened this time. The break-even is the share price where the payoff exactly pays back the premium.',
        fix: `Use strike price ${pm} premium per share.` },
      { id: 'be-from-share-price', step: 'D4', wrong: `=${S}${pm}${prem}`,
        why: 'You started from the share price at the end instead of the strike price. The break-even starts from the strike, because the payoff is measured from the strike.',
        fix: `Use strike price ${pm} premium per share.` },
      { id: 'be-total-premium', step: 'D4', wrong: `=${K}${pm}${prem}*${sh}*${c}`,
        why: 'You used the premium for all shares in all contracts. The break-even is a price for one share, so use the premium for one share.',
        fix: `Use strike price ${pm} premium per share.` },
      { id: 'be-premium-x-shares', step: 'D4', wrong: `=${K}${pm}${prem}*${sh}`,
        why: 'You used the premium for a whole contract. The break-even is a price for one share, so use the premium for one share.',
        fix: `Use strike price ${pm} premium per share.` },
      { id: 'be-premium-div-shares', step: 'D4', wrong: `=${K}${pm}${prem}/${sh}`,
        why: 'You divided the premium by the shares per contract. The premium is already given per share, so it needs no dividing.',
        fix: `Use strike price ${pm} premium per share.` },
      { id: 'be-strike-only', step: 'D4', wrong: `=${K}`,
        why: 'At the strike price the payoff is zero, so the buyer has still lost the premium. The share must move further, by the premium, to break even.',
        fix: `Use strike price ${pm} premium per share.` },
      { id: 'be-premium-twice', step: 'D4', wrong: `=${K}${pm}2*${prem}`,
        why: 'You counted the premium twice. The buyer paid it once, so the payoff only has to cover it once.',
        fix: `Use strike price ${pm} premium per share.` },
      Math.abs(be - Math.round(be)) > 1e-9 && { id: 'be-rounded', step: 'D4', wrong: `=ROUND(${K}${pm}${prem},0)`,
        why: 'You rounded the break-even to a whole number. Prices are given in decimals, so the rounded number is not exactly the break-even.',
        fix: 'Do not round; keep the decimals.' },
    ].filter(Boolean);
  },
  'swap': function lib(ex, d, ref) {
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const names = ex.data.slice(1).map((r) => String(r[0])).filter((l) => l !== 'Bank fee');
    const fa = names[0], fb = names[1];
    const fixA = d.at(new RegExp('^' + esc(fa) + '$'), 'B'), flA = d.at(new RegExp('^' + esc(fa) + '$'), 'C');
    const fixB = d.at(new RegExp('^' + esc(fb) + '$'), 'B'), flB = d.at(new RegExp('^' + esc(fb) + '$'), 'C');
    const fee = d.at(/Bank fee/);
    const pc = (x) => parseFloat(String(x).replace('%', ''));
    const rowOf = (n) => ex.data.find((r) => String(r[0]) === n) || [];
    const g1 = pc(rowOf(fb)[1]) - pc(rowOf(fa)[1]), g2 = pc(rowOf(fb)[2]) - pc(rowOf(fa)[2]);
    const near = (a, b) => Math.abs(a - b) < 1e-9;
    return [
      { id: 'gaps-reversed', step: 'D3', wrong: '=D2-D1',
        why: 'You took the gaps the wrong way round, so the gain came out negative. The gain is how much bigger the gap in fixed rates is than the gap in floating margins.',
        fix: 'Total gain = gap in fixed rates − gap in floating margins (both gaps measured as the weaker firm minus the stronger firm).' },
      !near(g2, 0) && { id: 'gaps-added', step: 'D3', wrong: '=D1+D2',
        why: 'You added the two gaps. The swap gain comes from the DIFFERENCE between the gaps: one firm is relatively better in the fixed market, so you subtract the floating gap from the fixed gap.',
        fix: 'Total gain = gap in fixed rates − gap in floating margins.' },
      !near(g1, 3 * g2) && { id: 'gaps-averaged', step: 'D3', wrong: '=(D1+D2)/2',
        why: 'You took the average of the two gaps. The gain is not an average; it is how much the fixed gap is bigger than the floating gap.',
        fix: 'Total gain = gap in fixed rates − gap in floating margins.' },
      !near(g2, 0) && { id: 'no-bracket', step: 'D3', wrong: `=D1-${flB}-${flA}`,
        why: 'You forgot the bracket around the floating gap. Without it the second floating margin is subtracted instead of added back, so the gain is wrong.',
        fix: 'Put the floating gap in a bracket: (fixed gap) − (floating gap).' },
      { id: 'gain-minus-fee', step: 'D3', wrong: '=D1-D2-' + fee,
        why: 'You took the bank fee off the total gain. The question asks for the total gain of the swap before the bank takes its part; the fee comes off in the next step.',
        fix: 'Total gain = gap in fixed rates − gap in floating margins, without the fee.' },
      { id: 'split-no-fee', step: 'D4', wrong: '=D3/2',
        why: 'You split the whole gain and forgot the bank. The bank takes its fee first; only what is left is shared by the two firms.',
        fix: 'Saving for each firm = (total gain − bank fee) / 2.' },
      { id: 'split-no-halve', step: 'D4', wrong: '=D3-' + fee,
        why: 'You gave the whole rest to each firm. The two firms share the rest equally, so each gets half.',
        fix: 'Divide (total gain − bank fee) by 2.' },
      { id: 'split-then-fee', step: 'D4', wrong: '=D3/2-' + fee,
        why: 'You halved the gain first and then took the full bank fee from each half. That makes the bank get its fee twice (once from each firm).',
        fix: 'Take the fee off the total gain first, then divide by 2.' },
      { id: 'fixed-plus-saving', step: 'D5', wrong: `=${fixB}+D4`,
        why: 'You added the saving. A saving means the firm pays LESS than it would on its own, so it must be subtracted from its own fixed rate.',
        fix: 'Final fixed rate = own fixed rate − saving.' },
      { id: 'fixed-plus-fee', step: 'D5', wrong: `=${fixB}-D4+${fee}`,
        why: 'You added the bank fee on top. The fee is already taken off before the gain is split, so the saving already accounts for it.',
        fix: 'Final fixed rate = own fixed rate − saving.' },
      { id: 'fixed-no-saving', step: 'D5', wrong: `=${fixB}`,
        why: 'This is what the firm would pay without the swap. With the swap it pays its own fixed rate minus its saving.',
        fix: 'Subtract the saving from the firm\'s own fixed rate.' },
      { id: 'fixed-fee-again', step: 'D5', wrong: `=${fixB}-D4-${fee}`,
        why: 'You took the bank fee off again. The fee was already removed before the split; it is a cost, so it can never make the firm\'s rate lower.',
        fix: 'Final fixed rate = own fixed rate − saving.' },
      { id: 'fixed-saving-twice', step: 'D5', wrong: `=${fixB}-2*D4`,
        why: 'You subtracted the saving two times. Each firm gets only its own half of the rest.',
        fix: 'Subtract the saving once.' },
      { id: 'fixed-minus-total-gain', step: 'D5', wrong: `=${fixB}-D3`,
        why: 'You took off the whole gain. The firm only gets its own share of the gain after the bank fee, not all of it.',
        fix: 'Subtract the saving for each firm, not the total gain.' },
      { id: 'fixed-minus-half-gain', step: 'D5', wrong: `=${fixB}-D3/2`,
        why: 'You took off half of the total gain but forgot the bank fee. The firm\'s saving is half of what is left AFTER the bank takes its fee.',
        fix: 'Subtract the saving for each firm: (total gain − bank fee) / 2.' },
      { id: 'fixed-from-floating', step: 'D5', wrong: `=${flB}-D4`,
        why: 'You started from the firm\'s floating margin. This firm ends up with a fixed rate, so start from its own fixed rate.',
        fix: 'Final fixed rate = own fixed rate − saving.' },
      !near(g1, 0) && { id: 'fixed-other-firm', step: 'D5', wrong: `=${fixA}-D4`,
        why: 'You started from the other firm\'s fixed rate. Each firm\'s final rate is its own rate minus its own saving.',
        fix: 'Start from the fixed rate of the firm that wants a fixed loan.' },
      { id: 'margin-no-saving', step: 'D6', wrong: `=${flA}`,
        why: 'This is the margin the firm would pay without the swap. With the swap it pays its own floating margin minus its saving.',
        fix: 'Subtract the saving from the firm\'s own floating margin.' },
      { id: 'margin-plus-saving', step: 'D6', wrong: `=${flA}+D4`,
        why: 'You added the saving. A saving means the firm pays less, so it must be subtracted from its floating margin.',
        fix: 'Final margin = own floating margin − saving.' },
      { id: 'margin-fee-again', step: 'D6', wrong: `=${flA}-D4-${fee}`,
        why: 'You took the bank fee off again. The fee was already removed before the split, and a cost cannot lower the firm\'s rate.',
        fix: 'Final margin = own floating margin − saving.' },
      { id: 'margin-from-fixed', step: 'D6', wrong: `=${fixA}-D4`,
        why: 'You started from the firm\'s fixed rate. This firm ends up with a floating loan, so its answer is a margin over EURIBOR, starting from its own floating margin.',
        fix: 'Final margin = own floating margin − saving.' },
      !near(g2, 0) && { id: 'margin-other-firm', step: 'D6', wrong: `=${flB}-D4`,
        why: 'You started from the other firm\'s floating margin. Each firm\'s final rate is its own rate minus its own saving.',
        fix: 'Start from the floating margin of the firm that wants a floating loan.' },
      { id: 'margin-minus-total-gain', step: 'D6', wrong: `=${flA}-D3`,
        why: 'You took off the whole gain. The firm only gets its own share of the gain after the bank fee.',
        fix: 'Subtract the saving for each firm, not the total gain.' },
      { id: 'margin-minus-half-gain', step: 'D6', wrong: `=${flA}-D3/2`,
        why: 'You took off half of the total gain but forgot the bank fee. The firm\'s saving is half of what is left AFTER the bank takes its fee.',
        fix: 'Subtract the saving for each firm: (total gain − bank fee) / 2.' },
    ].filter(Boolean);
  },
  // BEGIN synthetic-forward
  'synthetic-forward': function lib(ex, d, ref) {
    const q = d.at(/Quantity/), K = d.at(/Strike price/), lo = d.at(/Low price/), hi = d.at(/High price/);
    const num = (re) => parseFloat(String((ex.data.find((r) => re.test(String(r[0]))) || [])[1]));
    const nK = num(/Strike price/), nLo = num(/Low price/), nHi = num(/High price/);
    const ok = nLo < nK && nK < nHi; // the usual case: the low price is below the strike, the high price above it
    const legs = 'The firm BUYS the call (it gains the price minus the strike price when the price ends above the strike) and SELLS the put (it loses the strike price minus the price when the price ends below the strike).';
    const low = [
      { id: 'sign-flipped', ok, put: `MAX(${K}-${lo},0)`, call: `-MAX(${lo}-${K},0)`,
        why: `At the low price your options show a gain, but they should show a loss. ${legs} So a low price is bad for the firm on the options: that is the price it pays for locking in the strike price.`,
        fix: 'Write the call with a plus, MAX(low price − strike price, 0), and the sold put with a minus, −MAX(strike price − low price, 0).' },
      { id: 'put-missing', ok, put: '0',
        why: 'At the low price your options pay nothing, so the put you sold is missing (or it was worked out with the wrong price). Below the strike price the buyer of the put uses it, so the firm loses the strike price minus the low price on every tonne.',
        fix: 'Add the sold put to the call: MAX(low price − strike price, 0) − MAX(strike price − low price, 0), using the low price in both parts.' },
      { id: 'put-other-price', cost: true, put: `-MAX(${K}-${hi},0)`,
        why: 'In the put part of the low case you used the high price instead of the low price, so the put you sold seems to pay nothing. Each case must use its own end price in both option parts.',
        fix: 'Use MAX(low price − strike price, 0) − MAX(strike price − low price, 0), with the low price in both parts.' },
      { id: 'put-twice', ok, put: `-2*MAX(${K}-${lo},0)`,
        why: 'Your loss at the low price is twice as big as it should be: the put you sold was counted two times (for example by multiplying the payoff or the put part by 2). Each tonne has one call and one put, so each payoff is counted once.',
        fix: 'Use (MAX(low price − strike price, 0) − MAX(strike price − low price, 0)) × quantity, with no extra factor.' },
      { id: 'strike-subtracted', put: `D2-${K}`,
        why: 'You took the strike price off once more inside the option payoff. The MAX parts already compare the price with the strike price; the strike price itself is not a payment of the options.',
        fix: 'The payoff per tonne is only MAX(low price − strike price, 0) − MAX(strike price − low price, 0). Do not subtract the strike price again.' },
      { id: 'used-high-price', call: `MAX(${hi}-${K},0)`, put: `-MAX(${K}-${hi},0)`,
        why: 'For the payoff at the low price you used the high price. Each case must use its own end price.',
        fix: 'In the low case put the low price into both MAX parts.' },
      { id: 'percent-change', cost: true, call: `(${lo}/${K}-1)`, put: '0',
        why: 'You used the percentage change of the price compared with the strike price. An option pays a difference in money per tonne (price minus strike price), not a percentage.',
        fix: 'Use MAX(price − strike price, 0) − MAX(strike price − price, 0) per tonne, then multiply by the quantity.' },
    ];
    const high = [
      { id: 'sign-flipped', ok, call: `-MAX(${hi}-${K},0)`, put: `MAX(${K}-${hi},0)`,
        why: `At the high price your options show a loss, but they should show a gain. ${legs} So when the price rises above the strike, the call pays the firm the difference.`,
        fix: 'Write the call with a plus, MAX(high price − strike price, 0), and the sold put with a minus, −MAX(strike price − high price, 0).' },
      { id: 'call-missing', ok, call: '0',
        why: 'At the high price your options pay nothing, so the call is missing (or the call part was copied into the put part and they cancel out). Above the strike price the firm uses its call and gains the high price minus the strike price on every tonne.',
        fix: 'Use MAX(high price − strike price, 0) − MAX(strike price − high price, 0): the call with a plus, the sold put with a minus.' },
      { id: 'call-as-put', ok, put: `-MAX(${hi}-${K},0)`,
        why: 'The put part is a copy of the call part (price minus strike price), so the two parts cancel out and the total is zero. The put you sold has its own rule: it pays the strike price minus the price, and only when that is positive.',
        fix: 'Write the sold put as −MAX(strike price − high price, 0), next to the call MAX(high price − strike price, 0).' },
      { id: 'put-no-max', ok, put: `-(${K}-${hi})`,
        why: 'You wrote the put part without MAX, so it turned into a gain when the price is above the strike price. The buyer of the put will not use it then, so the put pays zero, never a negative amount.',
        fix: 'Write the sold put as −MAX(strike price − high price, 0).' },
      { id: 'used-low-price', call: `MAX(${lo}-${K},0)`, put: `-MAX(${K}-${lo},0)`,
        why: 'For the payoff at the high price you used the low price. Each case must use its own end price.',
        fix: 'In the high case put the high price into both MAX parts.' },
      { id: 'percent-change', call: `(${hi}/${K}-1)`, put: '0',
        why: 'You used the percentage change of the price compared with the strike price. An option pays a difference in money per tonne (price minus strike price), not a percentage.',
        fix: 'Use MAX(price − strike price, 0) − MAX(strike price − price, 0) per tonne, then multiply by the quantity.' },
    ];
    return [
      // ---- low price: total payoff (D3). Students rarely have the per-tonne cells, so each slip is written into the total
      // (and, for the slips that also change the cost, once more into the cost per tonne D7, below)
      ...low.map((m) => m.ok !== false && { id: 'low-' + m.id, step: 'D3', wrong: `=(${m.call || 'D1'}+${m.put})*${q}`, why: m.why, fix: m.fix }),
      { id: 'low-per-tonne', step: 'D3', wrong: '=D1+D2',
        why: 'This is the payoff for one tonne only. The firm has options on the whole quantity, so the total payoff is the payoff per tonne times the number of tonnes.',
        fix: 'Multiply the payoff per tonne by the quantity.' },
      { id: 'low-in-thousands', step: 'D3', wrong: `=(D1+D2)*${q}/1000`,
        why: 'You divided the total by 1000 (as if writing it in thousands). The question asks for the total payoff in money, so show the full amount.',
        fix: 'Use (payoff per tonne) × quantity without dividing by 1000.' },
      // ---- high price: total payoff (D6)
      { id: 'high-per-tonne', step: 'D6', wrong: '=D4+D5',
        why: 'Your number is the payoff for one tonne only. The firm has options on the whole quantity, so the whole payoff of one tonne must be multiplied by the number of tonnes.',
        fix: 'Put a bracket around both option parts and multiply it by the quantity: (call part + put part) × quantity.' },
      { id: 'high-bracket-missing', step: 'D6', wrong: `=D4+D5*${q}`,
        why: 'The bracket around the two option parts is missing, so only the put part is multiplied by the quantity and the call part stays per tonne.',
        fix: 'Put a bracket around both option parts and multiply it by the quantity: (call part + put part) × quantity.' },
      (nHi - nK !== nK - nLo) && { id: 'high-minus-low', step: 'D6', wrong: '=-D3',
        why: 'You assumed the total at the high price is just the low total with the opposite sign. The two prices are not the same distance from the strike price, so the high case must be worked out with its own price.',
        fix: 'Work out (MAX(high price − strike price, 0) − MAX(strike price − high price, 0)) × quantity.' },
      ...high.map((m) => m.ok !== false && { id: 'high-' + m.id, step: 'D6', wrong: `=(${m.call || 'D4'}+${m.put || 'D5'})*${q}`, why: m.why, fix: m.fix }),
      // ---- the low-price slips carried into the cost per tonne
      ...low.filter((m) => m.cost).map((m) => m.ok !== false && { id: 'cost-' + m.id, step: 'D7', wrong: `=${lo}-(${m.call || 'D1'}+${m.put})`,
        why: m.why + ' Your cost per tonne is worked out from this payoff, so it is wrong too.', fix: m.fix + ' Then take the low price minus this payoff per tonne.' }),
      // ---- effective cost per tonne (D7)
      { id: 'cost-plus-payoff', step: 'D7', wrong: `=${lo}+(D1+D2)`,
        why: 'The option payoff went into your cost with the wrong sign: either you added the payoff to the price, or the payoff itself has the wrong sign (the sold put counted as a gain). At the low price the options make a loss, and a loss makes the wheat dearer, so the cost goes UP to the strike price.',
        fix: 'Use the low price minus the option payoff per tonne, with the payoff as call minus put: MAX(low price − strike price, 0) − MAX(strike price − low price, 0).' },
      ok && { id: 'cost-no-options', step: 'D7', wrong: `=${lo}`,
        why: 'Your cost per tonne equals the low market price, as if the options paid nothing (for example the payoff was left out, or the sold put was taken off the strike price). At the low price the firm pays the market price AND loses on the put it sold, which together make the strike price.',
        fix: 'Take the low price minus the option payoff per tonne (the payoff is negative here, so the cost goes up).' },
      { id: 'cost-high-price', step: 'D7', wrong: `=${hi}`,
        why: 'You gave the high market price as the cost, without the options. The firm pays the market price but also gets the option payoff, and together these give the cost per tonne.',
        fix: 'Take the price minus the option payoff per tonne for that same price.' },
      { id: 'cost-total-not-per-tonne', step: 'D7', wrong: `=${lo}-D3`,
        why: 'You took the TOTAL option payoff off a price PER TONNE. Both must be per tonne before you combine them.',
        fix: 'Divide the total payoff by the quantity first (or use the payoff per tonne): low price − total payoff / quantity.' },
      { id: 'cost-divided-all', step: 'D7', wrong: `=(${lo}-D3)/${q}`,
        why: 'Because of the bracket, the low price was divided by the quantity too. Only the total payoff has to be divided by the quantity; the price is already per tonne.',
        fix: 'Use low price − total payoff / quantity, without a bracket around both.' },
      { id: 'cost-high-price-low-payoff', step: 'D7', wrong: `=${hi}-(D1+D2)`,
        why: 'You mixed the two cases: the high price with the option payoff of the low price. Price and payoff must belong to the same case.',
        fix: 'Use the low price minus the payoff per tonne at the low price (or the high price minus the payoff at the high price).' },
      { id: 'cost-low-price-high-payoff', step: 'D7', wrong: `=${lo}-(D4+D5)`,
        why: 'You mixed the two cases: the low price with the option payoff of the high price. Price and payoff must belong to the same case.',
        fix: 'Use the low price minus the payoff per tonne at the low price.' },
      { id: 'cost-from-strike', step: 'D7', wrong: `=${K}-(D1+D2)`,
        why: 'Your cost per tonne is too high by one more loss on the put. Either you started the cost from the strike price instead of the market price, or the loss on the put you sold was counted twice. The firm buys the wheat at the market price, and the option payoff (counted once) is then taken off.',
        fix: 'Start from the market price: low price − option payoff per tonne.' },
      { id: 'cost-strike-minus-high-call', step: 'D7', wrong: `=${K}-D4`,
        why: 'You took the high-price call payoff off the strike price. The cost starts from the market price the firm pays, and the payoff is then subtracted from that same price.',
        fix: 'Use the high price minus the call payoff at the high price (or the low price minus the payoff at the low price).' },
      { id: 'cost-strike-added', step: 'D7', wrong: `=${lo}-(D1+D2)+${K}`,
        why: 'The strike price was added on top of the cost (for example by subtracting the strike price once more inside the option payoff). The market price minus the option payoff is already the full cost per tonne.',
        fix: 'Use only the low price minus the option payoff per tonne.' },
    ].filter(Boolean);
  },
  // END synthetic-forward
  // BEGIN forward-hedge
  'forward-hedge': function lib(ex, d, ref) {
    const X = d.at(/^Amount in/), F = d.at(/^Forward rate/), S = d.at(/^Exchange rate in 3 months/);
    const num = (re) => parseFloat(String((ex.data.find((r) => re.test(String(r[0]))) || [])[1]));
    const loss = num(/^Exchange rate in 3 months/) < num(/^Forward rate/); // the market rate ended below the forward rate
    return [
      // D1: cost with the forward
      { id: 'hedged-divided', step: 'D1', wrong: `=${X}/${F}`,
        why: 'You divided the foreign amount by the forward rate. The rate tells how many DKK one unit of the foreign currency costs, so to get DKK you multiply the amount by the rate.',
        fix: 'Multiply the foreign amount by the forward rate.' },
      { id: 'hedged-market-rate', step: 'D1', wrong: `=${X}*${S}`,
        why: 'You used the market rate in three months for the cost WITH the forward. The forward fixes the rate today, so the firm pays the agreed forward rate whatever the market rate turns out to be.',
        fix: 'Multiply the amount by the forward rate.' },
      { id: 'hedged-average-rate', step: 'D1', wrong: `=${X}*(${F}+${S})/2`,
        why: 'You used the average of the forward rate and the market rate. With the forward the firm pays exactly the agreed forward rate, not a mix of the two rates.',
        fix: 'Multiply the amount by the forward rate only.' },
      { id: 'hedged-not-converted', step: 'D1', wrong: `=${X}`,
        why: 'You left the amount in the foreign currency. The question asks for the cost in DKK, so the amount must be changed into DKK with the rate.',
        fix: 'Multiply the amount by the forward rate.' },
      // D2: cost without a hedge
      { id: 'unhedged-forward-rate', step: 'D2', wrong: `=${X}*${F}`,
        why: 'Without the forward the firm has no fixed rate: it buys the currency in three months at the market rate of that day. With the forward rate here, both costs become the same.',
        fix: 'Multiply the amount by the exchange rate in three months.' },
      { id: 'unhedged-divided', step: 'D2', wrong: `=${X}/${S}`,
        why: 'You divided the foreign amount by the exchange rate. The rate tells how many DKK one unit of the foreign currency costs, so to get DKK you multiply.',
        fix: 'Multiply the foreign amount by the exchange rate in three months.' },
      { id: 'unhedged-not-converted', step: 'D2', wrong: `=${X}`,
        why: 'You left the amount in the foreign currency. The question asks for the cost in DKK, so the amount must be changed into DKK with the rate.',
        fix: 'Multiply the amount by the exchange rate in three months.' },
      { id: 'unhedged-plus-forward', step: 'D2', wrong: `=${X}*${S}+(${S}-${F})*${X}`,
        why: 'You added the result of the forward to the cost without the forward. Without a hedge the firm has no forward at all, so its cost is simply the amount at the market rate.',
        fix: 'Multiply the amount by the exchange rate in three months, nothing more.' },
      // D3: gain or loss on the forward
      { id: 'gain-sign-reversed', step: 'D3', wrong: `=(${F}-${S})*${X}`,
        why: 'The sign of the gain is the wrong way round. The firm BUYS the currency at the forward rate: if the market rate ends higher, the forward saves money (a gain); if it ends lower, the firm pays more than it had to (a loss). So it is the market rate minus the forward rate, which is the same as the cost without the forward minus the cost with it.',
        fix: 'Use (market rate − forward rate) × amount, or the cost without the forward minus the cost with it.' },
      { id: 'gain-per-unit', step: 'D3', wrong: `=${S}-${F}`,
        why: 'This is the result for one unit of the foreign currency only. The forward covers the whole amount.',
        fix: 'Multiply the rate difference by the amount: (market rate − forward rate) × amount.' },
      { id: 'gain-percent-of-forward', step: 'D3', wrong: `=(${S}-${F})/${F}`,
        why: 'You divided the gain, so your answer is a percentage (the gain compared with the cost of the forward). The question asks for the result of the forward in DKK, which is a money amount.',
        fix: 'Multiply the rate difference by the amount: (market rate − forward rate) × amount.' },
      { id: 'gain-ratio-of-costs', step: 'D3', wrong: '=D1/D2-1',
        why: 'You divided the two costs, which gives a percentage. The result in DKK is the DIFFERENCE between the two costs, not their ratio.',
        fix: 'Take the cost without the forward minus the cost with the forward.' },
      { id: 'gain-ratio-of-costs-2', step: 'D3', wrong: '=D2/D1-1',
        why: 'You divided the two costs, which gives a percentage. The result in DKK is the DIFFERENCE between the two costs, not their ratio.',
        fix: 'Take the cost without the forward minus the cost with the forward.' },
      loss && { id: 'gain-like-option', step: 'D3', wrong: '=0',
        why: 'You gave no loss on the forward (zero), as if the firm could walk away from it like from an option. A forward MUST be used, so when the market rate ends below the forward rate the firm pays more than the market price and makes a loss.',
        fix: 'Use (market rate − forward rate) × amount; here it comes out negative, a loss.' },
      !loss && { id: 'gain-zero', step: 'D3', wrong: '=0',
        why: 'You gave a result of zero for the forward. The forward fixes the rate, so whenever the market rate ends up different from the forward rate the contract has a result: here the market rate is higher, so the firm saves money.',
        fix: 'Use (market rate − forward rate) × amount.' },
      { id: 'gain-times-forward-rate', step: 'D3', wrong: `=(${S}-${F})*${F}`,
        why: 'You multiplied the rate difference by the forward rate. The rate difference is in DKK per unit of the foreign currency, so it must be multiplied by the number of units, the amount.',
        fix: 'Multiply the rate difference by the amount.' },
      { id: 'gain-times-hedged-cost', step: 'D3', wrong: `=(${S}-${F})*D1`,
        why: 'You multiplied the rate difference by the cost in DKK. The rate difference is per unit of the foreign currency, so it must be multiplied by the amount in that currency, not by an amount that is already in DKK.',
        fix: 'Multiply the rate difference by the amount in the foreign currency.' },
      { id: 'gain-divided-by-forward', step: 'D3', wrong: `=(${S}-${F})*${X}/${F}`,
        why: 'You divided the gain by the forward rate, which turns DKK back into the foreign currency. The question asks for the result of the forward in DKK.',
        fix: 'Stop at (market rate − forward rate) × amount; that is already in DKK.' },
      { id: 'gain-divided-by-market', step: 'D3', wrong: `=(${S}-${F})*${X}/${S}`,
        why: 'You divided the gain by the exchange rate, which turns DKK back into the foreign currency. The question asks for the result of the forward in DKK.',
        fix: 'Stop at (market rate − forward rate) × amount; that is already in DKK.' },
      { id: 'gain-brackets-rate', step: 'D3', wrong: `=${S}-${F}*${X}`,
        why: 'The bracket is missing: only the forward rate is multiplied by the amount, and that big number is then taken off the plain market rate. Both rates must be subtracted first, and the difference then multiplied.',
        fix: 'Put a bracket around the difference: (market rate − forward rate) × amount.' },
      { id: 'gain-brackets-amount', step: 'D3', wrong: `=${S}*${X}-${F}`,
        why: 'The bracket is missing: the market rate is multiplied by the amount, but then only the forward rate itself (not times the amount) is taken off.',
        fix: 'Put a bracket around the difference: (market rate − forward rate) × amount.' },
      { id: 'gain-from-wrong-hedged-cost', step: 'D3', over: { D1: `=${X}/${F}`, D3: `=${X}*${S}-D1` }, wrong: `=${X}*${S}-${X}/${F}`,
        why: 'The gain is the cost without the forward minus the cost with it, which is the right idea, but the cost with the forward is wrong: you divided the amount by the forward rate instead of multiplying.',
        fix: 'First fix the cost with the forward (amount × forward rate); then the difference of the two costs gives the gain.' },
    ].filter(Boolean);
  },
  // END forward-hedge
  // BEGIN hedge-with-options
  'hedge-with-options': function lib(ex, d, ref) {
    const q = d.at(/Quantity/), k = d.at(/Strike price/), prem = d.at(/Premium per unit/);
    const lo = d.at(/Low price/), hi = d.at(/High price/);
    const put = /put options/.test(ex.text);
    // first answer case (a) and second case (b): a put protects against a low price, a call against a high price
    const a = put ? lo : hi, b = put ? hi : lo;
    const sg = put ? '-' : '+', anti = put ? '+' : '-';
    const opt = put ? 'put' : 'call';
    const get = put ? 'gets' : 'pays';
    const caseA = put ? 'low-price case' : 'high-price case', caseB = put ? 'high-price case' : 'low-price case';
    const pick = put ? 'the larger of the strike price and the market price' : 'the smaller of the strike price and the market price';
    const payA = put ? `MAX(${k}-${a},0)` : `MAX(${a}-${k},0)`, payB = put ? `MAX(${k}-${b},0)` : `MAX(${b}-${k},0)`;
    const netRule = put ? 'price used minus the cost of one option' : 'price used plus the cost of one option';
    const L = [
      // D2: net price in the first case
      { id: 'option-not-used', step: 'D2', wrong: `=${a}${sg}${prem}`,
        why: put
          ? 'Your price in the low-price case is just the market price, so the put was not used (this also happens with MIN instead of MAX, or when the market price is compared with a number that is not the strike price). The market price is below the strike, so the firm uses the put and sells at the strike price.'
          : 'Your price in the high-price case is just the market price, so the call was not used (this also happens with MAX instead of MIN, or when the market price is compared with a number that is not the strike price). The market price is above the strike, so the firm uses the call and buys at the strike price.',
        fix: `Take ${pick} (an IF or ${put ? 'MAX' : 'MIN'} of the strike price and the market price), then ${put ? 'subtract' : 'add'} the premium.` },
      { id: 'option-not-used-premium-added', step: 'D2', wrong: `=${a}${anti}${prem}`,
        why: put
          ? 'Two slips: the put was not used (you took the market price, but it is below the strike, so the firm sells at the strike price), and the premium was added although it is a cost the firm pays.'
          : 'Two slips: the call was not used (you took the market price, but it is above the strike, so the firm buys at the strike price), and the premium was subtracted although it is a cost the firm pays.',
        fix: `Take ${pick}, then ${put ? 'subtract' : 'add'} the premium.` },
      { id: 'premium-added-a', step: 'D2', wrong: `=D1${anti}${prem}`,
        why: put
          ? 'You added the premium, as if the option paid the firm money. The premium is what the firm pays to buy the put, so it lowers what the firm gets for each unit.'
          : 'You subtracted the premium, as if the option paid the firm money. The premium is what the firm pays to buy the call, so it raises what each unit costs the firm.',
        fix: `Net price = ${netRule}.` },
      { id: 'premium-left-out-a', step: 'D2', wrong: '=D1',
        why: `You did not take the cost of the option into account. The firm paid the premium for every unit when it bought the ${opt}s, so the net price must include it.`,
        fix: `Net price = ${netRule}.` },
      { id: 'premium-percent-a', step: 'D2', wrong: `=D1*(1${sg}${prem}/100)`,
        why: 'You treated the premium as a percentage of the price. The premium is given as an amount of money per unit, so it is used as it is.',
        fix: `Use the premium per unit as an amount: ${netRule}.` },
      { id: 'premium-typed-percent-a', step: 'D2', wrong: `=D1${sg}${prem}/100`,
        why: 'You divided the premium by 100, as if it were a percentage. The premium is already an amount of money per unit, so use it as it is.',
        fix: `Use the premium per unit without dividing: ${netRule}.` },
      { id: 'premium-pct-of-strike-a', step: 'D2', wrong: `=D1${sg}${k}*${prem}/100`,
        why: 'You read the premium as a percentage of the strike price. The premium is given as money per unit, not as a percentage.',
        fix: `Use the premium per unit as an amount: ${netRule}.` },
      { id: 'premium-half-a', step: 'D2', wrong: `=D1${sg}${prem}/2`,
        why: 'You used only half the premium, maybe because the period is half a year. The premium is the price of the option for the whole period; it is paid once, in full.',
        fix: 'Use the whole premium per unit, not part of it.' },
      { id: 'premium-twice-a', step: 'D2', wrong: `=D1${sg}2*${prem}`,
        why: 'You counted the premium twice. The firm pays the premium once for each unit.',
        fix: `Use the premium once: ${netRule}.` },
      { id: 'premium-times-qty-a', step: 'D2', wrong: `=D1${sg}${prem}*${q}`,
        why: 'You used the premium for the whole amount inside a price per unit. The premium is given per unit, and this answer is a price per unit, so use the premium for one unit only.',
        fix: `Use the premium per unit here; multiply by the quantity only in the total.` },
      { id: 'premium-div-qty-a', step: 'D2', wrong: `=D1${sg}${prem}/${q}`,
        why: 'You divided the premium by the quantity, as if it were the cost of all the options together. The premium is already given per unit, so it needs no dividing.',
        fix: `Use the premium per unit as it is: ${netRule}.` },
      { id: 'option-payoff-not-price-a', step: 'D2', wrong: `=${payA}-${prem}`,
        why: `You worked out the profit on the ${opt} option itself (its payoff minus the premium). The question asks for the price the firm ${get} per unit in the end, which includes the trade on the market too.`,
        fix: `Take ${pick}, then ${put ? 'subtract' : 'add'} the premium.` },
      { id: 'other-case-in-a', step: 'D2', wrong: `=D3${sg}${prem}`,
        why: `You used the market price of the other case. In the ${caseA} you must use the market price of that case.`,
        fix: `Compare the strike price with the ${put ? 'low' : 'high'} market price.` },
      put && { id: 'revenue-compared-a', step: 'D2', wrong: put ? `=IF(${a}*${q}<${k},${k},${a}*${q})-${prem}` : `=IF(${a}*${q}<${k},${a}*${q},${k})+${prem}`,
        why: 'You compared the strike price with the market price times the quantity. The strike price is per unit, so it must be compared with the market price per unit.',
        fix: `Compare the strike price with the market price for one unit, then ${put ? 'subtract' : 'add'} the premium.` },
      put && { id: 'strike-plus-payoff', step: 'D2', wrong: `=${k}+${payA}-${prem}`,
        why: 'You counted the put twice: you sold at the strike price AND added the put payoff. Selling at the strike already includes the gain from the put. Either sell at the market price and add the payoff, or sell at the strike price, not both.',
        fix: 'Net price = market price + put payoff − premium, which is the same as the strike price − premium here.' },
      put && { id: 'payoff-subtracted', step: 'D2', wrong: `=${a}-${payA}-${prem}`,
        why: 'You subtracted the put payoff, as if the put lost money when the price falls. The put is the firm\'s protection: when the price falls below the strike, the put PAYS the firm the difference.',
        fix: 'Add the payoff: market price + (strike − market price) − premium, which is the strike price minus the premium.' },
      put && { id: 'payoff-all-units-in-price', step: 'D2', wrong: `=${a}+(${k}-${a})*${q}-${prem}`,
        why: 'You mixed a total with a price per unit: the put payoff is multiplied by the whole quantity but added to the price of one unit.',
        fix: 'Keep everything per unit here: market price + (strike − market price) − premium.' },
      // D4: net price in the second case
      { id: 'strike-in-b', step: 'D4', wrong: `=${k}${sg}${prem}`,
        why: put
          ? 'You used the strike price in the high-price case. A put is only a right to sell at the strike: when the market price is above it, the firm lets the put expire and sells at the higher market price (unlike a forward, nothing is given back).'
          : 'You used the strike price in the low-price case. A call is only a right to buy at the strike: when the market price is below it, the firm lets the call expire and buys at the lower market price (unlike a forward, nothing is given back).',
        fix: `Compare the market price with the strike price and take ${pick}, then ${put ? 'subtract' : 'add'} the premium.` },
      { id: 'premium-added-b', step: 'D4', wrong: `=D3${anti}${prem}`,
        why: put
          ? 'You added the premium, as if the option paid the firm money. The firm paid the premium when it bought the put, also in the case where it does not use it, so it lowers what the firm gets.'
          : 'You subtracted the premium, as if the option paid the firm money. The firm paid the premium when it bought the call, also in the case where it does not use it, so it raises the cost.',
        fix: `Net price = ${netRule}.` },
      { id: 'premium-left-out-b', step: 'D4', wrong: '=D3',
        why: `You left out the cost of the option in the ${caseB}. The premium was paid at the start, so it counts even when the ${opt} is not used.`,
        fix: `Net price = ${netRule}.` },
      { id: 'premium-percent-b', step: 'D4', wrong: `=D3*(1${sg}${prem}/100)`,
        why: 'You treated the premium as a percentage of the price. The premium is given as an amount of money per unit, so it is used as it is.',
        fix: `Use the premium per unit as an amount: ${netRule}.` },
      { id: 'premium-typed-percent-b', step: 'D4', wrong: `=D3${sg}${prem}/100`,
        why: 'You divided the premium by 100, as if it were a percentage. The premium is already an amount of money per unit, so use it as it is.',
        fix: `Use the premium per unit without dividing: ${netRule}.` },
      { id: 'premium-half-b', step: 'D4', wrong: `=D3${sg}${prem}/2`,
        why: 'You used only half the premium, maybe because the period is half a year. The premium is the price of the option for the whole period; it is paid once, in full.',
        fix: 'Use the whole premium per unit, not part of it.' },
      { id: 'premium-twice-b', step: 'D4', wrong: `=D3${sg}2*${prem}`,
        why: 'You counted the premium twice. The firm pays the premium once for each unit.',
        fix: `Use the premium once: ${netRule}.` },
      { id: 'premium-times-qty-b', step: 'D4', wrong: `=D3${sg}${prem}*${q}`,
        why: 'You used the premium for the whole amount inside a price per unit. The premium is given per unit, and this answer is a price per unit, so use the premium for one unit only.',
        fix: 'Use the premium per unit here; multiply by the quantity only in the total.' },
      { id: 'premium-div-qty-b', step: 'D4', wrong: `=D3${sg}${prem}/${q}`,
        why: 'You divided the premium by the quantity, as if it were the cost of all the options together. The premium is already given per unit, so it needs no dividing.',
        fix: `Use the premium per unit as it is: ${netRule}.` },
      { id: 'option-payoff-not-price-b', step: 'D4', wrong: `=${payB}-${prem}`,
        why: `You worked out the profit on the ${opt} option itself (its payoff minus the premium). The question asks for the price the firm ${get} per unit in the end, which includes the trade on the market too.`,
        fix: `Take ${pick}, then ${put ? 'subtract' : 'add'} the premium.` },
      put && { id: 'revenue-compared-b', step: 'D4', wrong: put ? `=IF(${b}*${q}<${k},${k},${b}*${q})-${prem}` : `=IF(${b}*${q}<${k},${b}*${q},${k})+${prem}`,
        why: 'You compared the strike price with the market price times the quantity. The strike price is per unit, so it must be compared with the market price per unit.',
        fix: `Compare the strike price with the market price for one unit, then ${put ? 'subtract' : 'add'} the premium.` },
      { id: 'other-case-in-b', step: 'D4', wrong: `=D1${sg}${prem}`,
        why: `You used the market price of the other case. In the ${caseB} you must compare the strike price with the market price of that case.`,
        fix: `Compare the strike price with the ${put ? 'high' : 'low'} market price.` },
      // D5: total in the first case
      { id: 'total-not-times-qty', step: 'D5', wrong: '=D2',
        why: 'You gave the net price for one unit. The question asks for the total, so multiply by the quantity.',
        fix: 'Multiply the net price per unit by the quantity.' },
      { id: 'total-no-premium', step: 'D5', wrong: `=D1*${q}`,
        why: 'Your total has no option cost in it. The firm paid the premium for every unit, so the total is the net price per unit (after the premium) times the quantity.',
        fix: 'Multiply the net price per unit (after the premium) by the quantity.' },
      { id: 'total-premium-twice', step: 'D5', wrong: `=D2*${q}${sg}${prem}*${q}`,
        why: 'You took the cost of the options off twice. The net price per unit already includes the premium, so multiplying it by the quantity is enough.',
        fix: 'Multiply the net price per unit by the quantity, nothing more.' },
      { id: 'total-premium-once', step: 'D5', wrong: `=D1*${q}${sg}${prem}`,
        why: 'You took off the premium for one unit only. The firm bought an option for every unit, so the cost of the options is the premium times the quantity.',
        fix: 'Multiply the net price per unit (after the premium) by the quantity.' },
      { id: 'total-average', step: 'D5', wrong: `=(D2+D4)/2*${q}`,
        why: `You averaged the two cases. The total asked for is for the ${caseA} only.`,
        fix: `Multiply the net price of the ${caseA} by the quantity.` },
      { id: 'total-other-case', step: 'D5', wrong: `=D4*${q}`,
        why: `You used the net price of the other case. The total asked for is for the ${caseA}.`,
        fix: `Multiply the net price of the ${caseA} by the quantity.` },
      { id: 'total-no-option', step: 'D5', wrong: `=(${a}${sg}${prem})*${q}`,
        why: `In the total you used the market price and left out the ${opt}. In the ${caseA} the firm uses the option, so it trades at the strike price.`,
        fix: `Multiply the net price of the ${caseA} (with the option used) by the quantity.` },
      { id: 'total-thousands', step: 'D5', wrong: `=D2*${q}/1000`,
        why: 'You divided the total by 1,000. The question asks for the total in money, not in thousands.',
        fix: 'Multiply the net price per unit by the quantity, without dividing.' },
      { id: 'total-times-strike', step: 'D5', wrong: `=D2*${k}`,
        why: 'You multiplied by the strike price instead of the quantity. The total is the price per unit times the number of units.',
        fix: 'Multiply the net price per unit by the quantity.' },
      put && { id: 'total-option-cash-only', step: 'D5', wrong: `=(${payA}-${prem})*${q}`,
        why: 'You counted only the money from the puts (payoff minus premium) and left out the sale itself. The firm still sells everything, at the market price, and the put adds its payoff on top.',
        fix: 'Total = (market price + put payoff − premium) × quantity, which is the net price per unit times the quantity.' },
      put && { id: 'total-payoff-again', step: 'D5', wrong: `=D2*${q}+${payA}*${q}`,
        why: 'You added the put payoff on top of the strike price. Selling at the strike price already includes the gain from the put, so it is counted twice.',
        fix: 'Multiply the net price per unit by the quantity, nothing more.' },
      put && { id: 'total-payoff-not-scaled', step: 'D5', wrong: `=${a}*${q}+${payA}-${prem}*${q}`,
        why: 'You built the total from the sale plus the put payoff, which is right, but the payoff was added for one unit only. The firm has a put on every unit, so the payoff must be multiplied by the quantity too.',
        fix: 'Total = (market price + put payoff − premium) × quantity.' },
    ];
    return L.filter((e) => e && ref.cells[e.step] !== undefined);
  },
  // END hedge-with-options
  // BEGIN futures
  'futures': function lib(ex, d, ref) {
    const n = d.at(/^Contracts$/), size = d.at(/Contract size/), start = d.at(/Price at start/);
    const p1 = d.at(/^Day 1$/), p2 = d.at(/^Day 2$/), p3 = d.at(/^Day 3$/);
    const num = (re) => parseFloat(String((ex.data.find((r) => re.test(String(r[0]))) || [])[1]));
    const v1 = num(/^Day 1$/), v2 = num(/^Day 2$/), v3 = num(/^Day 3$/);
    const short = /sells/.test(ex.text);
    // the change from an earlier price x to a later price y, with the sign for this side
    const dir = (x, y) => (short ? `(${x}-${y})` : `(${y}-${x})`);
    const rev = (x, y) => (short ? `(${y}-${x})` : `(${x}-${y})`);
    const side = short
      ? 'The seller of a futures contract gains when the price FALLS (she has agreed to sell at the old, higher price), so the money is the earlier price minus the later price.'
      : 'The buyer of a futures contract gains when the price RISES (he has agreed to buy at the old, lower price), so the money is the later price minus the earlier price.';
    const scale = `${size}*${n}`;
    const day2 = `${dir(p1, p2)}*${scale}`, total = `${dir(start, p3)}*${scale}`;
    const notInt = (x) => Math.abs(x - Math.round(x)) > 1e-9;
    const L = [
      // D1: cash flow on day 2
      { id: 'day2-sign', step: 'D1', wrong: `=${rev(p1, p2)}*${scale}`,
        why: `The sign is the wrong way round. ${side}`,
        fix: short ? 'Use (day-1 price − day-2 price) × contract size × contracts.' : 'Use (day-2 price − day-1 price) × contract size × contracts.' },
      { id: 'day2-from-start', step: 'D1', wrong: `=${dir(start, p2)}*${scale}`,
        why: 'You measured the change from the starting price. The account is settled every day, so the money on day 2 is only the change from the day-1 price to the day-2 price; the change up to day 1 was already paid on day 1.',
        fix: 'Use the change from the day-1 price to the day-2 price.' },
      { id: 'day2-is-day1', step: 'D1', wrong: `=${dir(start, p1)}*${scale}`,
        why: 'This is the money of day 1 (the change from the starting price to the day-1 price). The question asks about day 2: the change from the day-1 price to the day-2 price.',
        fix: 'Use the change from the day-1 price to the day-2 price.' },
      { id: 'day2-used-day3', step: 'D1', wrong: `=${dir(p1, p3)}*${scale}`,
        why: 'You used the day-3 price. The money on day 2 comes from the change between the day-1 and the day-2 price.',
        fix: 'Use the day-2 price, not the day-3 price.' },
      { id: 'day2-no-size', step: 'D1', wrong: `=${dir(p1, p2)}*${n}`,
        why: 'You left out the contract size. The price is for one unit, and each contract is for many units, so the price change must be multiplied by the units per contract as well as by the number of contracts.',
        fix: 'Multiply the price change by the contract size and by the number of contracts.' },
      { id: 'day2-sign-no-size', step: 'D1', wrong: `=${rev(p1, p2)}*${n}`,
        why: `Two slips: the contract size is missing (each contract is for many units), and the sign is the wrong way round. ${side}`,
        fix: short ? 'Use (day-1 price − day-2 price) × contract size × contracts.' : 'Use (day-2 price − day-1 price) × contract size × contracts.' },
      { id: 'day2-no-contracts', step: 'D1', wrong: `=${dir(p1, p2)}*${size}`,
        why: 'This is the money for one contract only. There are several contracts, so multiply by the number of contracts too.',
        fix: 'Multiply the price change by the contract size and by the number of contracts.' },
      { id: 'day2-plus-contracts', step: 'D1', wrong: `=${dir(p1, p2)}*${size}+${n}`,
        why: 'You ADDED the number of contracts. Each contract gives the same money, so the money for one contract must be MULTIPLIED by the number of contracts.',
        fix: 'Multiply: price change × contract size × contracts.' },
      { id: 'day2-size-twice', step: 'D1', wrong: `=${day2}*${size}`,
        why: 'You multiplied by the contract size twice. Each unit should be counted once.',
        fix: 'Multiply once by the contract size and once by the number of contracts.' },
      { id: 'day2-percent', step: 'D1', wrong: `=${dir(p1, p2)}/${p1}*${scale}`,
        why: 'You divided the price change by the price, which gives a percentage return. In a futures account the money is the price change itself times the number of units; nothing is divided.',
        fix: 'Use price change × contract size × contracts, without dividing by a price.' },
      { id: 'day2-div-start', step: 'D1', wrong: `=${dir(p1, p2)}/${start}*${scale}`,
        why: 'You divided the price change by the starting price, which gives a percentage. The money on the account is the price change itself times the number of units.',
        fix: 'Use price change × contract size × contracts, without dividing by a price.' },
      (notInt(v1) || notInt(v2)) && { id: 'day2-rounded', step: 'D1', wrong: `=${dir(`ROUND(${p1},0)`, `ROUND(${p2},0)`)}*${scale}`,
        why: 'You rounded the prices to whole numbers before taking the difference. The change is small and is multiplied by many units, so the rounding makes the money clearly wrong.',
        fix: 'Use the settlement prices exactly as given, without rounding.' },
      (notInt(v1 * 10) || notInt(v2 * 10)) && { id: 'day2-rounded-1', step: 'D1', wrong: `=${dir(`ROUND(${p1},1)`, `ROUND(${p2},1)`)}*${scale}`,
        why: 'You rounded the prices before taking the difference. The change is small and is multiplied by many units, so even a little rounding makes the money wrong.',
        fix: 'Use the settlement prices exactly as given, without rounding.' },
      // D2: total gain or loss after day 3
      { id: 'total-sign', step: 'D2', wrong: `=${rev(start, p3)}*${scale}`,
        why: `The sign is the wrong way round. ${side}`,
        fix: short ? 'Use (starting price − day-3 price) × contract size × contracts.' : 'Use (day-3 price − starting price) × contract size × contracts.' },
      { id: 'total-is-day2', step: 'D2', wrong: '=D1',
        why: 'You gave only the money of day 2. The total after day 3 adds up the money of all three days, which is the same as the change from the starting price to the day-3 price.',
        fix: 'Use the change from the starting price to the day-3 price, times contract size and contracts.' },
      { id: 'total-missing-day1', step: 'D2', wrong: `=D1+${dir(p2, p3)}*${scale}`,
        why: 'You added the money of day 2 and day 3 but left out day 1. The total covers all three days, from the starting price on.',
        fix: 'Use the change from the starting price to the day-3 price (that adds up all three days).' },
      { id: 'total-to-day2', step: 'D2', wrong: `=${dir(start, p2)}*${scale}`,
        why: `You used the day-2 price${v2 === Math.min(v1, v2, v3) ? ' (here also the lowest price)' : v2 === Math.max(v1, v2, v3) ? ' (here also the highest price)' : ''}. The total after day 3 runs from the starting price to the price at the end of day 3, whatever happened on the days before.`,
        fix: 'Use the day-3 price in the total.' },
      { id: 'total-to-day2-no-size', step: 'D2', wrong: `=${dir(start, p2)}*${n}`,
        why: 'Two slips: you stopped at the day-2 price (the total after day 3 runs from the starting price to the day-3 price), and the contract size is missing (each contract is for many units).',
        fix: 'Use the change from the starting price to the day-3 price, times contract size and contracts.' },
      { id: 'total-day3-only', step: 'D2', wrong: `=${dir(p2, p3)}*${scale}`,
        why: 'This is only the money of day 3. The total runs from the starting price to the day-3 price, so it also includes day 1 and day 2.',
        fix: 'Use the change from the starting price to the day-3 price.' },
      { id: 'total-day2-twice', step: 'D2', wrong: `=D1+${total}`,
        why: 'You added the day-2 money on top of the total. The change from the starting price to the day-3 price already contains day 2, so it is counted twice.',
        fix: 'Use only the change from the starting price to the day-3 price.' },
      { id: 'total-day1-twice', step: 'D2', wrong: `=${total}+${dir(start, p1)}*${scale}`,
        why: 'You added the day-1 money on top of the total. The change from the starting price to the day-3 price already contains day 1, so it is counted twice.',
        fix: 'Use only the change from the starting price to the day-3 price.' },
      { id: 'total-minus-day2', step: 'D2', wrong: `=${total}-D1`,
        why: 'You subtracted the day-2 money from the total. The day-2 money is part of the total, so nothing must be taken off.',
        fix: 'Use only the change from the starting price to the day-3 price.' },
      { id: 'total-contract-value', step: 'D2', wrong: `=${total}-${start}*${scale}`,
        why: 'You took off the whole value of the contracts at the start, as if they were paid for. Nobody pays the price of a futures contract when it is made; only the daily price changes go in and out of the account.',
        fix: 'The total gain or loss is just the price change from the start to day 3 times contract size and contracts.' },
      { id: 'total-no-size', step: 'D2', wrong: `=${dir(start, p3)}*${n}`,
        why: 'You left out the contract size. The price is for one unit, and each contract is for many units.',
        fix: 'Multiply the price change by the contract size and by the number of contracts.' },
      { id: 'total-no-contracts', step: 'D2', wrong: `=${dir(start, p3)}*${size}`,
        why: 'This is the total for one contract only. There are several contracts, so multiply by the number of contracts too.',
        fix: 'Multiply the price change by the contract size and by the number of contracts.' },
      { id: 'total-div-size', step: 'D2', wrong: `=${dir(start, p3)}/${size}*${n}`,
        why: 'You divided by the contract size. Each contract is for many units, so the price change must be multiplied by the contract size, not divided.',
        fix: 'Multiply the price change by the contract size and by the number of contracts.' },
      { id: 'total-div100', step: 'D2', wrong: `=${total}/100`,
        why: 'You divided by 100. The result is already an amount of money, not a percentage, so nothing must be divided.',
        fix: 'Use price change × contract size × contracts, without dividing.' },
      { id: 'total-percent', step: 'D2', wrong: `=${dir(start, p3)}/${start}*${scale}`,
        why: 'You divided the price change by the starting price, which gives a percentage return. The result of the futures is the price change itself times the number of units.',
        fix: 'Use price change × contract size × contracts, without dividing by a price.' },
      { id: 'total-average-price', step: 'D2', wrong: `=${dir(start, `AVERAGE(${p1}:${p3})`)}*${scale}`,
        why: 'You used the average of the three settlement prices. The total result after day 3 depends only on the price at the end of day 3, compared with the starting price.',
        fix: 'Use the day-3 price, not an average.' },
      v3 !== Math.min(v1, v2, v3) && v2 !== Math.min(v1, v2, v3) && { id: 'total-lowest-price', step: 'D2', wrong: `=${dir(start, `MIN(${p1}:${p3})`)}*${scale}`,
        why: 'You used the lowest of the settlement prices. The total after day 3 depends on the price at the end of day 3, whatever happened before.',
        fix: 'Use the day-3 price.' },
      v3 !== Math.max(v1, v2, v3) && v2 !== Math.max(v1, v2, v3) && { id: 'total-highest-price', step: 'D2', wrong: `=${dir(start, `MAX(${p1}:${p3})`)}*${scale}`,
        why: 'You used the highest of the settlement prices. The total after day 3 depends on the price at the end of day 3, whatever happened before.',
        fix: 'Use the day-3 price.' },
    ];
    return L.filter((e) => e && ref.cells[e.step] !== undefined);
  },
  // END futures
};

// ---- more mistakes and other layouts (see slots.js) ----
const e1 = (id, step, wrong, why, fix) => ({ id, step, wrong, why, fix });
const more = {
  'forward-hedge': (ex, d) => {
    const X = d.at(/^Amount in/), F = d.at(/^Forward rate/), S = d.at(/^Exchange rate in 3 months/);
    const F1 = 'Amount times the forward rate.', F2 = 'Amount times the market rate in three months.', F3 = '(Market rate minus forward rate) times the amount.';
    const time = (id, step, base, fix) => [
      e1(id + '-quarter', step, `=${base}*3/12`, 'You multiplied by 3/12 because the contract runs for three months. The rate is a price for the currency, not a yearly interest rate, so time does not come in.', fix),
      e1(id + '-year', step, `=${base}*12/3`, 'You turned the amount into a yearly amount. The rate is a price for the currency, not an interest rate, so time does not come in.', fix),
      e1(id + '-three', step, `=${base}*3`, 'You multiplied by the three months. The payment is made only once.', fix),
      e1(id + '-thousand', step, `=${base}/1000`, 'You divided by a thousand. The answer must be in whole kroner.', fix),
      e1(id + '-million', step, `=${base}/1000000`, 'You gave the answer in millions. It must be in whole kroner.', fix)];
    return [
      e1('hedged-difference', 'D1', `=${X}*(${S}-${F})`, 'You multiplied the amount by the gap between the two rates. That is the result of the contract, not the cost of the payment.', F1),
      e1('hedged-sum', 'D1', `=${X}*(${F}+${S})`, 'You added the two rates. With the forward the firm pays only the forward rate.', F1),
      e1('hedged-plus', 'D1', `=${X}+${F}`, 'You added the rate to the amount. The rate is the price of one unit, so you multiply.', F1),
      e1('hedged-minus-gain', 'D1', `=${X}*${F}-(${S}-${F})*${X}`, 'You took the gain on the contract off the forward cost. The forward rate already is the full price the firm pays.', F1),
      e1('hedged-both', 'D1', `=${X}*${F}*${S}`, 'You multiplied by both rates. Only one rate turns the foreign money into kroner.', F1),
      e1('unhedged-average', 'D2', `=${X}*(${F}+${S})/2`, 'You used the average of the forward rate and the market rate. Without the forward the firm pays the market rate alone.', F2),
      e1('unhedged-difference', 'D2', `=${X}*(${S}-${F})`, 'You multiplied the amount by the gap between the two rates. That is the result of the contract, not the cost of the payment.', F2),
      e1('unhedged-sum', 'D2', `=${X}*(${F}+${S})`, 'You added the two rates. Without the forward the firm pays only the market rate.', F2),
      e1('unhedged-rates-only', 'D2', `=${F}*${S}`, 'You multiplied the two rates with each other. The market rate must be multiplied by the amount of foreign money.', F2),
      e1('unhedged-from-hedged', 'D2', `=D1*${S}`, 'You multiplied the cost with the forward by the market rate. That cost is already in kroner.', F2),
      e1('unhedged-hedged-div', 'D2', `=D1/${S}`, 'You divided the cost with the forward by the market rate. The market rate must be multiplied by the amount of foreign money.', F2),
      e1('unhedged-minus-gain', 'D2', `=${X}*${S}-(${S}-${F})*${X}`, 'You took the gain on the contract off. Without the forward there is no contract, so there is no gain.', F2),
      e1('gain-sum-costs', 'D3', '=D1+D2', 'You added the two costs. The gain on the contract is the difference between them.', 'Cost without the forward minus cost with the forward.'),
      e1('gain-is-unhedged', 'D3', `=${X}*${S}`, 'You gave the cost without the forward. The gain is how much cheaper the payment is with the forward.', F3),
      e1('gain-is-hedged', 'D3', `=${X}*${F}`, 'You gave the cost with the forward. The gain is how much cheaper the payment is with the forward.', F3),
      e1('gain-average', 'D3', `=(${S}-${F})/2*${X}`, 'You took only half of the gap between the rates. The contract gives the full gap.', F3),
      e1('gain-twice', 'D3', `=2*(${S}-${F})*${X}`, 'You counted the gain twice.', F3),
      e1('gain-plus-rates', 'D3', `=(${S}+${F})*${X}`, 'You added the two rates. The gain comes from the difference between them.', F3),
      e1('gain-turned-foreign', 'D3', `=${X}/${F}-${X}/${S}`, 'You divided the amount by the rates. The rate is the price of one unit of foreign money, so the amount is multiplied by it.', F3),
      ...time('t1', 'D1', `${X}*${F}`, F1), ...time('t2', 'D2', `${X}*${S}`, F2), ...time('t3', 'D3', `(${S}-${F})*${X}`, F3),
      { alt: { E1: `=${S}-${F}`, D3: `=E1*${X}` }, names: { E1: 'Gain or loss for one unit of foreign money: market rate minus forward rate' },
        lib: [...[0, 1].map((k) => f1('gap-rounded-' + k, 'E1', `=ROUND(${S}-${F},${k})`, 'You rounded the difference between the two rates. It is multiplied by a very large amount, so even a small rounding changes the answer a lot.', 'Take market rate minus forward rate and keep all decimals.')),
          e1('gap-spot', 'E1', `=${S}`, 'You used the whole market rate. The firm only gains the difference between the market rate and the agreed rate.', 'Market rate minus forward rate.'),
          e1('gap-fwd', 'E1', `=${F}`, 'You used the whole forward rate. The gain comes only from the difference between the market rate and the agreed rate.', 'Market rate minus forward rate.'),
          e1('gap-ratio', 'E1', `=${S}/${F}`, 'You divided the two rates. The gain needs the difference in kroner for one unit.', 'Market rate minus forward rate.'),
          e1('gap-sum', 'E1', `=${S}+${F}`, 'You added the two rates. The gain is the difference between them.', 'Market rate minus forward rate.'),
          e1('gap-half', 'E1', `=(${S}-${F})/2`, 'You took half of the difference. The firm gains the whole difference for every unit.', 'Market rate minus forward rate.'),
          e1('gap-turned', 'E1', `=${F}-${S}`, 'You took the market rate off the forward rate. The firm buys at the forward rate, so it gains when the market rate is higher.', 'Market rate minus forward rate.'),
          e1('gap-percent', 'E1', `=(${S}-${F})/${F}`, 'You worked out the change in percent. The gain needs the difference in kroner for one unit.', 'Market rate minus forward rate, without dividing.'),
          e1('gap-percent-s', 'E1', `=(${S}-${F})/${S}`, 'You divided the difference by the market rate, which gives a percentage. The gain needs the difference in kroner for one unit.', 'Market rate minus forward rate, without dividing.')] },
      { alt: { D3: '=D2-D1' }, names: {}, lib: [] },
    ];
  },
  'futures': (ex, d) => {
    const n = d.at(/^Contracts$/), size = d.at(/Contract size/), P0 = d.at(/Price at start/), p1 = d.at(/^Day 1$/), p2 = d.at(/^Day 2$/), p3 = d.at(/^Day 3$/);
    const short = /sells/.test(ex.text), dir = (x, y) => (short ? `(${x}-${y})` : `(${y}-${x})`), sc = `${size}*${n}`;
    const side = short ? 'A seller gains when the price falls: earlier price minus later price.' : 'A buyer gains when the price rises: later price minus earlier price.';
    const Q2 = `${side} For day 2 use the prices of day 1 and day 2.`, Q3 = `${side} For the total use the start price and the price of day 3.`;
    const units = () => ({ n: [`*${n}`, ['no-n', '', 'You left out the number of contracts, so this is the money for one contract only.', 'Multiply by the number of contracts too.'], ['div-n', `/${n}`, 'You divided by the number of contracts. Every contract has the same result, so you multiply.', 'Multiply by the number of contracts.'], ['n-one', `*(${n}+1)`, 'You counted one contract too many.', 'Multiply by the number of contracts.']],
      s: [`*${size}`, ['no-size', '', 'You left out the contract size. The price is for one unit, and a contract is for many units.', 'Multiply by the contract size too.'], ['div-size', `/${size}`, 'You divided by the contract size. The price is for one unit, so you multiply by the units in a contract.', 'Multiply by the contract size.']] });
    const V = (p) => `${p}*${sc}`;
    return [
      ...slots('dx', 'D1', (v) => `=${v.c}${v.s}${v.n}`, { ...units(), c: [dir(p1, p2),
        ['turned', dir(p2, p1), short ? 'You counted a price rise as a gain. This person sold, so a price rise is a loss.' : 'You counted a price fall as a gain. This person bought, so a price fall is a loss.', side],
        ['from-start', dir(P0, p2), 'You measured the change from the starting price. The account is settled every day, so day 2 only counts the change since day 1.', Q2],
        ['day1', dir(P0, p1), 'You worked out the change of day 1. The question asks about day 2.', Q2],
        ['day3', dir(p2, p3), 'You worked out the change of day 3. The question asks about day 2.', Q2],
        ['to-day3', dir(p1, p3), 'You used the price of day 3 instead of day 2.', Q2],
        ['total', dir(P0, p3), 'You worked out the change over all three days. The question asks about day 2 only.', Q2],
        ['price', p2, 'You used the whole price of day 2. Only the change since the day before is paid.', Q2]] }),
      ...slots('tx', 'D2', (v) => `=${v.c}${v.s}${v.n}`, { ...units(), c: [dir(P0, p3),
        ['turned', dir(p3, P0), short ? 'You counted a price rise as a gain. This person sold, so a price rise is a loss.' : 'You counted a price fall as a gain. This person bought, so a price fall is a loss.', side],
        ['from-day1', dir(p1, p3), 'You left out the change of day 1. The total goes from the starting price to the price of day 3.', Q3],
        ['to-day2', dir(P0, p2), 'You stopped at day 2. The total goes to the price of day 3.', Q3],
        ['only-day1', dir(P0, p1), 'You counted only the change of day 1.', Q3],
        ['only-day3', dir(p2, p3), 'You counted only the change of day 3. The total goes from the starting price to the price of day 3.', Q3],
        ['cumulated', `(${dir(P0, p1)}+${dir(P0, p2)}+${dir(P0, p3)})`, 'You added three changes that are all measured from the starting price. So the early changes are counted again and again.', 'Take only the change from the starting price to day 3, or add the changes from day to day.'],
        ['price', p3, 'You used the whole price of day 3. Only the change since the start counts.', Q3]] }),
      e1('day2-third', 'D1', `=${dir(P0, p3)}*${sc}/3`, 'You divided the total of the three days by 3, as if every day gave the same. The account is settled with the real price change of each day.', Q2),
      e1('day2-half', 'D1', `=${dir(P0, p2)}*${sc}/2`, 'You shared the change of the first two days equally. The account is settled with the real price change of each day.', Q2),
      e1('day2-pct-start', 'D1', `=${dir(p1, p2)}/${p1}*${P0}*${sc}`, 'You turned the price change into a percentage and multiplied it by the value at the starting price. The account is settled in money: the price change itself times the units.', 'Use the price change in money, without dividing by a price.'),
      e1('day2-pct-only', 'D1', `=${dir(p1, p2)}/${p1}`, 'You worked out the price change in percent. The question asks for an amount of money.', 'Price change times contract size times number of contracts.'),
      e1('day2-units-first', 'D1', `=${dir(p1, p2)}*(${size}+${n})`, 'You added the contract size and the number of contracts. Every contract has that many units, so you multiply them.', 'Contract size times number of contracts.'),
      e1('total-units-first', 'D2', `=${dir(P0, p3)}*(${size}+${n})`, 'You added the contract size and the number of contracts. Every contract has that many units, so you multiply them.', 'Contract size times number of contracts.'),
      e1('total-pct-sum', 'D2', `=(${dir(P0, p1)}/${P0}+${dir(p1, p2)}/${p1}+${dir(p2, p3)}/${p2})*${P0}*${sc}`, 'You added daily changes in percent and multiplied by the value at the start. Each percentage belongs to another price, so they cannot be added like this.', 'Use the price changes in money.'),
      e1('total-average', 'D2', `=${dir(P0, p3)}*${sc}/3`, 'You divided the total by 3, which gives the average for one day. The question asks for the total.', 'Leave out the division by 3.'),
      e1('total-three-days', 'D2', `=${dir(P0, p3)}*${sc}*3`, 'You multiplied by the three days. The price change from the start to day 3 already covers all three days.', 'Leave out the 3.'),
      e1('total-three-day2', 'D2', '=D1*3', 'You multiplied the cash flow of day 2 by 3, as if every day gave the same.', Q3),
      e1('total-pct-only', 'D2', `=${dir(P0, p3)}/${P0}`, 'You worked out the price change in percent. The question asks for an amount of money.', 'Price change times contract size times number of contracts.'),
      { alt: { E1: `=${dir(P0, p1)}`, E2: `=${dir(p1, p2)}`, E3: `=${dir(p2, p3)}`, E4: `=${size}*${n}`, F1: '=E1*E4', F2: '=E2*E4', F3: '=E3*E4', D1: '=F2', D2: '=F1+F2+F3' },
        names: { E1: 'Gain per unit on day 1', E2: 'Gain per unit on day 2: the change from the day 1 price to the day 2 price', E3: 'Gain per unit on day 3: the change from the day 2 price to the day 3 price', E4: 'Units in all contracts: contract size times number of contracts', F1: 'Cash flow on day 1: gain per unit times all units', F2: 'Cash flow on day 2: gain per unit times all units', F3: 'Cash flow on day 3: gain per unit times all units' },
        lib: [e1('c2-start', 'E2', `=${dir(P0, p2)}`, 'You measured the change from the starting price. The account is settled every day, so each day only counts the change since the day before.', side + ' Use the price of the day before.'),
          e1('c3-start', 'E3', `=${dir(P0, p3)}`, 'You measured the change of day 3 from the starting price. When you add the days, the early changes are then counted again.', 'Use the price of day 2 as the earlier price.'),
          e1('c3-day1', 'E3', `=${dir(p1, p3)}`, 'You measured the change of day 3 from day 1. So the change of day 2 is counted twice.', 'Use the price of day 2 as the earlier price.'),
          { id: 'c-all-start', step: 'D2', over: { E2: `=${dir(P0, p2)}`, E3: `=${dir(P0, p3)}`, D2: '=F1+F2+F3' }, why: 'You added three changes that are all measured from the starting price. So the early changes are counted again and again.', fix: 'Measure each day from the day before.' },
          f1('u-size', 'E4', `=${size}`, 'You counted the units of ONE contract only. The number of contracts is missing, and each contract has the same result.', 'Contract size times number of contracts.'), f1('u-n', 'E4', `=${n}`, 'You counted only the contracts. The price is for one unit, and each contract is for many units.', 'Contract size times number of contracts.'),
          e1('u-sum', 'E4', `=${size}+${n}`, 'You added the contract size and the number of contracts. Every contract has that many units, so you multiply.', 'Contract size times number of contracts.'), e1('u-div', 'E4', `=${size}/${n}`, 'You divided the contract size by the number of contracts. Every contract has that many units, so you multiply.', 'Contract size times number of contracts.'),
          e1('s-no-1', 'D2', '=F2+F3', 'You left the cash flow of day 1 out of the total.', 'Add the cash flows of all three days.'), e1('s-no-3', 'D2', '=F1+F2', 'You left the cash flow of day 3 out of the total.', 'Add the cash flows of all three days.'), e1('s-no-2', 'D2', '=F1+F3', 'You left the cash flow of day 2 out of the total.', 'Add the cash flows of all three days.'), e1('s-avg', 'D2', '=(F1+F2+F3)/3', 'You took the average of the three days. The question asks for the total.', 'Add the cash flows.')] },
      ...(short ? [{ alt: { E1: `=${p1}-${P0}`, E2: `=${p2}-${p1}`, E3: `=${p3}-${p2}`, E4: `=${size}*${n}`, E5: '=E1+E2+E3', D1: '=-E2*E4', D2: '=-E5*E4' },
        names: { E1: 'Price change on day 1', E2: 'Price change on day 2: day 2 price minus day 1 price', E3: 'Price change on day 3: day 3 price minus day 2 price', E4: 'Units in all contracts: contract size times number of contracts', E5: 'Price change over the three days: the sum of the daily changes' },
        lib: [e1('ch2-start', 'E2', `=${p2}-${P0}`, 'You measured the change from the starting price. The account is settled every day, so day 2 only counts the change since day 1.', 'Day 2 price minus day 1 price.'),
          { id: 'ch-all-start', step: 'E5', over: { E2: `=${p2}-${P0}`, E3: `=${p3}-${P0}`, E5: '=E1+E2+E3' }, why: 'You added three changes that are all measured from the starting price. So the early changes are counted again and again.', fix: 'Measure each day from the day before.' },
          e1('no-minus-2', 'D1', '=E2*E4', 'You counted a price rise as a gain. This person sold, so a price rise is a loss.', 'Put a minus sign in front.'), e1('no-minus-t', 'D2', '=E5*E4', 'You counted a price rise as a gain. This person sold, so a price rise is a loss.', 'Put a minus sign in front.')] }] : []),
      { alt: { E1: `=${V(P0)}`, E2: `=${V(p1)}`, E3: `=${V(p2)}`, E4: `=${V(p3)}`, D1: `=${dir('E2', 'E3')}`, D2: `=${dir('E1', 'E4')}` }, names: { E1: 'Value of all contracts at the starting price', E2: 'Value of all contracts at the day 1 price', E3: 'Value of all contracts at the day 2 price', E4: 'Value of all contracts at the day 3 price' }, lib: [] },
    ];
  },
  'hedge-with-options': (ex, d) => {
    const q = d.at(/Quantity/), k = d.at(/Strike price/), pr = d.at(/Premium per unit/), lo = d.at(/Low price/), hi = d.at(/High price/), put = /put options/.test(ex.text);
    const a = put ? lo : hi, b = put ? hi : lo, sg = put ? '-' : '+', an = put ? '+' : '-', T = put ? 'gets' : 'pays', opt = put ? 'put' : 'call';
    const F = put ? 'The larger of strike price and market price, minus the premium.' : 'The smaller of strike price and market price, plus the premium.';
    const prem = () => [pr,
      ['prem-none', '0', 'You left out the premium. The firm paid it for the option, whatever the price does.', F],
      ['prem-turned', `(-${pr})`, put ? 'You added the premium. The firm paid it, so it lowers what the firm gets.' : 'You subtracted the premium. The firm paid it, so it makes each unit cost more.', F],
      ['prem-half', `${pr}*6/12`, 'You took only half of the premium because the option runs for half a year. The premium is not a yearly cost. It is paid once, in full.', F],
      ['prem-times6', `${pr}*6`, 'You multiplied the premium by the six months. The premium is paid only once.', F],
      ['prem-month', `${pr}/6`, 'You divided the premium by the six months. The premium is paid once, in full.', F],
      ['prem-year', `${pr}*12/6`, 'You turned the premium into a yearly amount. It is paid only once.', F],
      ['prem-per-all', `${pr}/${q}`, 'You divided the premium by the quantity. It is already the price for one unit.', F],
      ['prem-all', `${pr}*${q}`, 'You used the premium for the whole quantity, but the price is for one unit.', F]];
    const P = (o, m, on) => [m,
      ['strike-off', k, 'You used the strike price although the market price is better for the firm. An option is a right, so the firm does not use it when the market is better.', F],
      ['market', o, `You used the market price although the ${opt} option gives a better price. The firm uses the option then.`, F],
      ['worse', put ? `MIN(${k},${o})` : `MAX(${k},${o})`, 'You took the worse of the strike price and the market price. The option gives the firm the right to choose the better one.', F],
      ['average', `(${k}+${o})/2`, 'You took the average of the strike price and the market price. The firm trades at only one of them, the better one.', F],
      ['other', on, 'You used the market price of the other case.', F],
      ['payoff', put ? `MAX(${k}-${o},0)` : `MAX(${o}-${k},0)`, 'You used only the gain on the option. The market price itself counts too, because the firm trades the goods at that price.', F]];
    return [
      ...slots('ax', 'D2', (v) => `=${v.p}${sg}${v.c}`, { p: P(a, 'D1', 'D3'), c: prem() }),
      ...slots('bx', 'D4', (v) => `=${v.p}${sg}${v.c}`, { p: P(b, 'D3', 'D1'), c: prem() }),
      e1('b-strike-off-low', 'D4', `=D3${sg}${b === lo ? hi : lo}`, 'You copied the formula down without a $ sign, so a market price stands where the premium belongs.', 'Use the premium per unit.'),
      e1('b-drag-low', 'D4', `=D3${sg}${lo}`, 'You used the low price where the premium belongs.', 'Use the premium per unit.'),
      e1('a-prem-inside', 'D2', put ? `=MAX(${a}-${pr},${k})` : `=MIN(${a}+${pr},${k})`, 'You put the premium inside the choice between the two prices, next to the market price only. The premium is paid in every case.', F),
      e1('b-prem-inside', 'D4', put ? `=MAX(${b},${k}-${pr})` : `=MIN(${b},${k}+${pr})`, 'You put the premium inside the choice between the two prices, next to the strike price only. The premium is paid in every case, also when the option is not used.', F),
      e1('b-no-prem-unused', 'D4', `=${b}`, 'You left out the premium because the option is not used. The firm paid it at the start, so it counts in every case.', F),
      ...slots('tx', 'D5', (v) => `=(${v.p}${sg}${v.c})*${v.q}`, { p: ['D1', ['market', a, 'You used the market price, as if the firm had no option.', F], ['other', 'D3', 'You used the price of the other case.', F], ['both', '(D1+D3)', 'You added the prices of both cases. Only one of them happens.', F]],
        c: [pr, ['none', '0', 'You left out the premium. The firm paid it for every unit.', F], ['turned', `(-${pr})`, 'You used the premium with the wrong sign. It is a cost for the firm.', F], ['once', `${pr}/${q}`, 'You counted the premium for one unit only. It is paid for every unit.', 'Multiply the premium by the quantity too.']],
        q: [q, ['half', `${q}/2`, 'You used only half of the quantity.', 'Multiply by the whole quantity.'], ['months', `${q}*6`, 'You multiplied by the six months. The quantity is traded once.', 'Multiply by the quantity only.'], ['k', `${q}/1000`, 'You divided by a thousand. The answer must be the full amount.', 'Leave out the division by 1000.']] }),
      e1('total-both-cases', 'D5', `=(D2+D4)*${q}`, 'You added the net prices of both cases. Only one of the two prices can happen, and the question asks for one case.', 'Multiply only the net price of this case by the quantity.'),
      e1('total-strike', 'D5', `=${k}*${q}`, 'You multiplied the quantity by the strike price and left out the premium.', 'Multiply the net price by the quantity.'),
      e1('total-premium', 'D5', `=${pr}*${q}`, 'You gave only the cost of the options.', 'Multiply the net price by the quantity.'),
      { alt: { E1: put ? `=MAX(${k}-${a},0)` : `=MAX(${a}-${k},0)`, D2: `=${a}${an}E1${sg}${pr}`, E2: put ? `=MAX(${k}-${b},0)` : `=MAX(${b}-${k},0)`, D4: `=${b}${an}E2${sg}${pr}` },
        names: { E1: 'Gain on the option for one unit in the first case, never below zero', E2: 'Gain on the option for one unit in the second case, never below zero' },
        lib: [e1('g-sign', 'D2', `=${a}${sg}E1${sg}${pr}`, `You counted the gain on the option against the firm. The option pays the firm, so it makes the price better.`, F), e1('g-turned', 'E1', put ? `=MAX(${a}-${k},0)` : `=MAX(${k}-${a},0)`, `You used the rule of the other kind of option.`, put ? 'Put: strike price minus market price, never below zero.' : 'Call: market price minus strike price, never below zero.'),
          e1('g2-turned', 'E2', put ? `=${b}-${k}` : `=${k}-${b}`, 'You gave the option a value although the firm does not use it here.', 'The gain is zero when the market price is better.'), e1('g2-loss', 'E2', put ? `=${k}-${b}` : `=${b}-${k}`, 'You let the option make a loss. An option is a right, so the firm just does not use it and the gain is zero.', 'Put MAX(..., 0) around the difference.')] },
      { alt: { E3: `=D1*${q}`, E4: `=${pr}*${q}`, D5: `=E3${sg}E4` }, names: { E3: 'Money for the whole quantity at the price used, before the premium', E4: 'Premium for the whole quantity' },
        lib: [e1('m-market', 'E3', `=${a}*${q}`, 'You used the market price, as if the firm had no option.', 'Use the better of strike price and market price.'), e1('m-prem', 'E4', `=${pr}`, 'You counted the premium for one unit only.', 'Multiply it by the quantity.'), e1('m-half', 'E4', `=${pr}*${q}/2`, 'You took only half of the premium. It is paid once, in full.', 'Premium times quantity.')] },
    ];
  },
  'option-profit': (ex, d) => {
    const call = /call option/i.test(ex.text), c = d.at(/^Contracts$/), sh = d.at(/Shares per contract/), K = d.at(/Strike/), pr = d.at(/Premium/), S = d.at(/Share price at expiry/);
    const pay = call ? `${S}-${K}` : `${K}-${S}`, opp = call ? `${K}-${S}` : `${S}-${K}`, pm = call ? '+' : '-';
    const F = 'Buyer: (payoff for one share minus premium) times shares per contract times contracts.', FW = 'The writer gets exactly the opposite of the buyer.', FB = call ? 'Strike price plus premium.' : 'Strike price minus premium.';
    const rule = call ? 'MAX(share price minus strike price, 0)' : 'MAX(strike price minus share price, 0)';
    const nv = (re) => parseFloat(String((ex.data.find((r) => re.test(String(r[0]))) || [])[1])), worth = call ? nv(/Share price at expiry/) - nv(/Strike/) : nv(/Strike/) - nv(/Share price at expiry/), itm = worth > 0;
    const pays = ['D1', !itm && ['other', `MAX(${opp},0)`, 'You used the payoff rule of the other kind of option.', `Use ${rule}.`], ['no-floor', `(${pay})`, 'You let the payoff go below zero. An option is a right, so nobody uses it at a loss.', `Use ${rule}.`], ['turned', `(${opp})`, 'You turned the two prices round.', `Use ${rule}.`], ['strike', K, 'You used the strike price as if it was the payoff.', `Use ${rule}.`], ['share', S, 'You used the whole share price as if it was the payoff. The buyer must pay the strike price for it.', `Use ${rule}.`], ['none', '0', 'Your number has no payoff in it, although the option is worth using at the end.', `Use ${rule}.`]];
    const prem = [pr, itm && ['prem-none', '0', 'You left out the premium. The buyer paid it for the option.', F], ['prem-turned', `(-${pr})`, 'You used the premium with the wrong sign. The buyer pays it and the writer gets it.', F], ['prem-per-contract', `${pr}/${sh}`, 'You took the premium as the price for a whole contract. It is given for one share.', F]];
    const sc = [`${sh}*${c}`, ['one', '1', 'You gave the profit for one share only.', 'Multiply by the shares per contract and by the number of contracts.'], ['no-shares', c, 'You left out that one contract is for many shares.', 'Multiply by the shares per contract too.'], ['no-contracts', sh, 'You gave the profit for one contract only.', 'Multiply by the number of contracts too.'], ['sum', `(${sh}+${c})`, 'You added the shares per contract and the contracts. Every contract has that many shares, so you multiply.', 'Shares per contract times contracts.'], ['div', `${sh}/${c}`, 'You divided the shares per contract by the contracts. Every contract has that many shares, so you multiply.', 'Shares per contract times contracts.']];
    return [
      ...slots('bx', 'D2', (v) => `=(${v.p}-${v.r})*${v.n}`, { p: pays, r: prem, n: sc }),
      e1('floor-on-profit', 'D2', `=MAX(${pay}-${pr},0)*${sh}*${c}`, 'Your profit is zero, so the lost premium is not counted. Only the payoff stops at zero. The premium is paid in every case, so the buyer can lose it.', `Take ${rule} first, and subtract the premium after it, outside the MAX.`),
      e1('buyer-other-side', 'D2', `=-(D1-${pr})*${sh}*${c}`, 'The sign is turned round, so this is the result of the writer. The buyer gets the payoff and pays the premium.', F),
      ...slots('wx', 'D3', (v) => `=(${v.r}-${v.p})*${v.n}`, { p: ['D1', ...pays.slice(1).filter((x) => x && !['no-floor', 'turned', 'none'].includes(x[0]))], r: [pr, itm && ['prem-none', '0', 'You left out the premium. The writer keeps it.', FW], ['prem-turned', `(-${pr})`, 'You used the premium with the wrong sign. The writer gets it.', FW]], n: sc }),
      e1('writer-gains-gap', 'D3', `=(${pr}+${call ? `${K}-${S}` : `${S}-${K}`})*${sh}*${c}`, 'You gave the writer the premium plus the gap between the share price and the strike price. When the buyer does not use the option, the writer only keeps the premium.', FW),
      e1('writer-plus-payoff', 'D3', `=(${pr}+D1)*${sh}*${c}`, 'You added the payoff for the writer. The writer must pay it to the buyer.', FW),
      e1('writer-floor', 'D3', `=MAX(-D2,0)`, 'You did not let the writer lose money. The writer must pay the payoff, also when it is more than the premium.', FW),
      e1('writer-all-premium', 'D3', `=${pr}*${sh}*${c}`, 'You gave the writer the whole premium but forgot the payoff the writer must pay.', FW),
      worth < nv(/Premium/) && e1('writer-zero', 'D3', '=0', 'You gave the writer a result of zero. What one side loses, the other side wins.', FW),
      e1('be-times-all', 'D4', `=(${K}${pm}${pr})*${sh}*${c}`, 'You multiplied by all the shares. A break-even price is the price of one share.', FB),
      e1('be-prem-contracts', 'D4', `=${K}${pm}${pr}*${c}`, 'You multiplied the premium by the number of contracts. The break-even price is for one share, so the premium of one share counts.', FB),
      e1('be-prem-minus', 'D4', `=${pr}-${K}`, 'You took the strike price off the premium.', FB),
      e1('be-average', 'D4', `=(${K}+${S})/2`, 'You took the average of the strike price and the share price. Break even means that the payoff just pays for the premium.', FB),
      e1('be-share-minus', 'D4', `=${S}${call ? '-' : '+'}${pr}`, 'You started from the share price. The payoff is measured from the strike price.', FB),
      e1('be-premium', 'D4', `=${pr}`, 'You gave the premium itself. The share must also reach the strike price first.', FB),
      e1('be-gap', 'D4', '=D1+' + pr, 'You added the premium to the payoff. The break-even price is measured from the strike price.', FB),
      e1('be-with-loss', 'D4', `=${K}${pm}${pr}/${sh}*${c}`, 'You changed the premium with the number of shares and contracts. It is already the price for one share.', FB),
      // (a worthless option has payoff 0 for one share and for all shares, so the cell with the total is left out then)
      { alt: { E1: `=${sh}*${c}`, ...(parseFloat(d.raw[S]) !== parseFloat(d.raw[K]) && (parseFloat(d.raw[S]) > parseFloat(d.raw[K])) === /call option/i.test(ex.text) ? { E2: '=D1*E1', E3: `=${pr}*E1`, D2: '=E2-E3', D3: '=E3-E2' } : { E3: `=${pr}*E1`, D2: '=D1*E1-E3' }) }, names: { E1: 'Number of shares in all contracts: shares per contract times contracts', E2: 'Total payoff: payoff for one share times all shares', E3: 'Total premium: premium for one share times all shares' },
        lib: [f1('n-contracts', 'E1', `=${c}`, 'You counted only the contracts. Each contract is for many shares, and the payoff and the premium are for ONE share. So you need the number of all shares.', 'Shares per contract times contracts.'), f1('n-shares', 'E1', `=${sh}`, 'You counted the shares of one contract only. There are several contracts.', 'Shares per contract times contracts.'), f1('n-div', 'E1', `=${sh}/${c}`, 'You divided the shares per contract by the contracts. Every contract has that many shares, so you multiply.', 'Shares per contract times contracts.'), e1('n-sum', 'E1', `=${sh}+${c}`, 'You added the shares per contract and the contracts. Every contract has that many shares, so you multiply.', 'Shares per contract times contracts.'), e1('p-contracts', 'E3', `=${pr}*${c}`, 'You paid the premium once for each contract. It is given for one share, and a contract has many shares.', 'Premium times all shares.'), e1('p-shares', 'E3', `=${pr}*${sh}`, 'You counted the premium of one contract only.', 'Premium times all shares.'), e1('p-one', 'E3', `=${pr}`, 'You counted the premium for one share only.', 'Premium times all shares.'),
          e1('plus-prem', 'D2', '=E2+E3', 'You added the premium. The buyer pays it.', 'Total payoff minus total premium.'), e1('g-contracts', 'E2', `=D1*${c}`, 'You left out that a contract is for many shares.', 'Payoff times all shares.')] },
      { alt: { E1: `=D1-${pr}`, D2: `=E1*${sh}*${c}` }, names: { E1: 'Profit for one share: payoff minus premium' }, lib: [e1('one-floor', 'E1', `=MAX(${pay}-${pr},0)`, 'You put the premium inside the MAX, so the profit can never be negative. Only the payoff stops at zero. The premium is paid in every case, so the buyer can lose it.', 'Payoff minus premium, with the MAX only around the payoff.'), e1('one-plus', 'E1', `=D1+${pr}`, 'You added the premium. The buyer pays it.', 'Payoff minus premium.')] },
    ];
  },
  'swap': (ex, d) => {
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), nm = ex.data.slice(1).map((r) => String(r[0])).filter((l) => l !== 'Bank fee');
    const at = (n, c) => d.at(new RegExp('^' + esc(n) + '$'), c), xA = at(nm[0], 'B'), lA = at(nm[0], 'C'), xB = at(nm[1], 'B'), lB = at(nm[1], 'C'), fee = d.at(/Bank fee/);
    const FG = 'Gap between the fixed rates minus gap between the floating margins.', FS = '(Total gain minus bank fee) divided by 2.', F5 = 'Its own fixed rate minus its saving.', F6 = 'Its own margin over EURIBOR minus its saving.';
    return [
      e1('gain-fixed-only', 'D3', '=D1', 'You used only the gap between the fixed rates. The gain is what is left after the gap between the floating margins.', FG),
      e1('gain-floating-only', 'D3', '=D2', 'You used only the gap between the floating margins. The gain is the gap between the fixed rates minus this gap.', FG),
      e1('gain-half', 'D3', '=(D1-D2)/2', 'You already divided the gain by 2. The question asks for the total gain first.', FG),
      e1('gain-half-fee', 'D3', `=(D1-D2-${fee})/2`, 'You already worked out the saving of one firm. The question asks for the total gain first.', FG),
      e1('gain-plus-fee', 'D3', `=D1-D2+${fee}`, 'You added the bank fee. The total gain is worked out before the bank takes its part.', FG),
      e1('gain-divided', 'D3', '=D1/D2', 'You divided the two gaps. The gain is the difference between them.', FG),
      e1('gain-cross', 'D3', `=(${xB}-${lB})-(${lA}-${xA})`, 'You mixed the fixed rates and the margins of the two firms. Compare the two firms on the fixed rate, and then on the floating margin.', FG),
      e1('gain-one-firm-a', 'D3', `=${xA}-${lA}`, 'You compared the two rates of one firm. The gain comes from comparing the two firms.', FG),
      e1('gain-one-firm-b', 'D3', `=${xB}-${lB}`, 'You compared the two rates of one firm. The gain comes from comparing the two firms.', FG),
      ...slots('sx', 'D4', (v) => `=(${v.g}-${v.f})${v.d}`, { g: ['D3', ['g-fixed', 'D1', 'You shared the gap between the fixed rates. It is not yet the total gain.', FS], ['g-sum', '(D1+D2)', 'You added the two gaps. The total gain is the first gap minus the second.', FS]],
        f: [fee, ['fee-whole', `100*${fee}`, 'You typed the bank fee without the % sign, so it is a hundred times too big.', 'Click the cell with the bank fee, or type it with a % sign.'], ['fee-none', '0', 'You left out the bank fee. The bank takes its part first.', FS], ['fee-twice', `2*${fee}`, 'You took the bank fee off twice, once for each firm. The bank gets it only once, before the rest is shared.', FS], ['fee-added', `(-${fee})`, 'You added the bank fee. The bank takes it away from the gain.', FS], ['fee-half', `${fee}/2`, 'You took only half of the bank fee off the total gain. The whole fee comes off first, and then the rest is shared.', FS]],
        d: ['/2', ['d-none', '', 'You did not divide by 2. The two firms share what is left.', FS], ['d-three', '/3', 'You divided by 3, as if the bank got an equal share. The bank gets its fee, and only the two firms share the rest.', FS], ['d-times', '*2', 'You multiplied by 2. The two firms share what is left, so each gets half.', FS]] }),
      { ...e1('split-then-fee-first', 'D4', '=D3/2-' + fee, 'You first split the gain in two and then took the whole bank fee off each half. So the fee is paid twice. The bank gets it only once.', 'Take the fee off the total gain first, and then divide by 2.') },
      ...slots('fx', 'D5', (v) => `=${v.b}${v.s}`, { b: [xB, ['b-other', xA, 'You started from the fixed rate of the other firm.', F5], ['b-float', lB, 'You started from its floating margin. This firm wants a fixed rate.', F5], ['b-none', '0', 'You left out the fixed rate it would pay without the swap.', F5]],
        s: ['-D4', ['s-plus', '+D4', 'You added the saving. A saving makes the rate lower.', F5], ['s-fee', `-D4-${fee}`, 'You took the bank fee off once more. It is already in the saving.', F5], ['s-fee-plus', `-D4+${fee}`, 'You added the bank fee. It is already taken off in the saving.', F5], ['s-gain', '-D3', 'You took the whole gain off. This firm only gets its own part.', F5], ['s-half-gain', '-D3/2', 'You took half of the gain off, before the bank fee.', F5], ['s-gain-fee', `-(D3-${fee})`, 'You took the savings of both firms off. This firm only gets its own part.', F5], ['s-gapfix', '-D1', 'You took the gap between the fixed rates off.', F5]] }),
      ...slots('mx', 'D6', (v) => `=${v.b}${v.s}`, { b: [lA, ['b-other', lB, 'You started from the margin of the other firm.', F6], ['b-fixed', xA, 'You started from its fixed rate. This firm wants a floating rate.', F6], ['b-none', '0', 'You left out the margin it would pay without the swap.', F6], ['b-fee', fee, 'You used the bank fee where its own floating margin belongs.', F6]],
        s: ['-D4', ['s-plus', '+D4', 'You added the saving. A saving makes the rate lower.', F6], ['s-fee', `-D4-${fee}`, 'You took the bank fee off once more. It is already in the saving.', F6], ['s-fee-plus', `-D4+${fee}`, 'You added the bank fee. It is already taken off in the saving.', F6], ['s-gain', '-D3', 'You took the whole gain off. This firm only gets its own part.', F6], ['s-half-gain', '-D3/2', 'You took half of the gain off, before the bank fee.', F6], ['s-gain-fee', `-(D3-${fee})`, 'You took the savings of both firms off. This firm only gets its own part.', F6], ['s-d5', '-D5', 'You took the final fixed rate of the other firm off. Only the saving is taken off.', F6]] }),
      e1('m-drag', 'D6', `=${fee}-D5`, 'You copied the formula of the other firm one row down, so the cells moved. The bank fee stands where the floating margin of this firm belongs, and the final rate of the other firm stands where the saving belongs.', F6),
      e1('m-turned', 'D6', `=D4-${lA}`, 'You took the margin off the saving, so the sign is turned round.', F6),
      { alt: { E1: `=D3-${fee}`, D4: '=E1/2' }, names: { E1: 'Gain left for the two firms: total gain minus bank fee' }, lib: [e1('l-plus', 'E1', `=D3+${fee}`, 'You added the bank fee. The bank takes it away from the gain.', 'Total gain minus bank fee.'), e1('l-hundred', 'E1', `=D3-100*${fee}`, 'You typed the bank fee without the % sign, so it is a hundred times too big.', 'Click the cell with the bank fee.')] },
      { alt: { E1: '=D3/2', E2: `=${fee}/2`, D4: '=E1-E2' }, names: { E1: 'Half of the total gain', E2: 'Half of the bank fee' }, lib: [e1('h-fee', 'D4', `=E1-${fee}`, 'You split the gain in two and then took the whole bank fee off each half. So the fee is paid twice. The bank gets it only once.', 'Take only half of the fee off each half, or take the fee off before you divide by 2.')] },
      { alt: { E1: `=${xB}+${lA}`, E2: `=${xA}+${lB}`, D3: '=E1-E2' }, names: { E1: 'What the two firms pay together without the swap: each borrows the kind of loan it wants', E2: 'What the two firms pay together with the swap: each borrows where it is relatively cheap' }, lib: [e1('t-turned', 'D3', '=E2-E1', 'You turned the two totals round, so the gain is negative.', 'Total without the swap minus total with the swap.')] },
    ];
  },
  'synthetic-forward': (ex, d) => {
    const q = d.at(/Quantity/), K = d.at(/Strike price/), lo = d.at(/Low price/), hi = d.at(/High price/);
    const FP = '(Call payoff minus put payoff) times the quantity. Call: MAX(price minus strike, 0). Put: MAX(strike minus price, 0).', FC = 'Market price minus the option payoff for one unit.';
    const payo = (P, O, r) => [r,
      ['put-bought', `(MAX(${P}-${K},0)+MAX(${K}-${P},0))`, 'You counted the put payoff as money the firm gets. The firm SOLD the put, so it must pay when the price is below the strike.', FP],
      ['call-sold', `(-MAX(${P}-${K},0)-MAX(${K}-${P},0))`, 'You counted the call payoff as money the firm pays. The firm BOUGHT the call, so it gets this money.', FP],
      ['both-turned', `(MAX(${K}-${P},0)-MAX(${P}-${K},0))`, 'You turned both options round. The firm bought the call and sold the put, so it gains when the price is above the strike and pays when it is below.', FP],
      ['no-put', `MAX(${P}-${K},0)`, 'You counted only the call. The firm also sold the put, and pays when the price is below the strike.', FP],
      ['no-call', `(-MAX(${K}-${P},0))`, 'You counted only the put. The firm also bought the call.', FP],
      ['strike-other', `(MAX(${P}-${O},0)-MAX(${O}-${P},0))`, 'You compared the price with the other market price. The payoff of an option is measured from the strike price.', FP],
      ['price', P, 'You used the whole price. The payoff is only the gap between the price and the strike price.', FP],
      ['other-price', `(${O}-${K})`, 'You used the price of the other case.', FP]];
    const qty = () => [q, ['half', `${q}/2`, 'You used half of the quantity, as if each option covered one half. Both options are on the full quantity.', 'Multiply by the whole quantity.'], ['twice', `2*${q}`, 'You counted the quantity twice because there are two options. Each option has its own payoff for the same quantity.', 'Multiply by the quantity once.'],
      ['quarter', `${q}*3/12`, 'You multiplied by 3/12 because the options run for three months. A payoff is not a yearly amount, so time does not come in.', 'Leave out the 3/12.'], ['months', `${q}*3`, 'You multiplied by the three months. The payoff comes only once.', 'Leave out the 3.'], ['one', '1', 'You gave the payoff for one unit only.', 'Multiply by the quantity.'], ['thousand', `${q}/1000`, 'You divided by a thousand. The answer must be the full amount.', 'Leave out the division by 1000.']];
    const steps = [
      e1('put-plus-lo', 'D2', `=MAX(${K}-${lo},0)`, 'You counted the put payoff as money the firm gets. The firm SOLD the put, so it must pay when the price is below the strike.', 'Put a minus sign in front of the put payoff.'),
      e1('put-other-lo', 'D2', `=-MAX(${hi}-${lo},0)`, 'You measured the put payoff from the high price. It is measured from the strike price.', 'Strike price minus the low price, with a minus sign.'),
      e1('call-strike-hi', 'D4', `=MAX(${hi}-${lo},0)`, 'You compared the high price with the low price. The payoff of the call is measured from the strike price. This happens when a formula is copied down without $ signs.', 'High price minus strike price. Write the strike cell with $ signs before you copy.'),
      e1('call-minus-hi', 'D4', `=-MAX(${hi}-${K},0)`, 'You counted the call payoff as money the firm pays. The firm BOUGHT the call, so it gets this money.', 'Leave out the minus sign.'),
      e1('call-price-hi', 'D4', `=${hi}`, 'You used the whole price as the payoff. The firm must pay the strike price for it.', 'High price minus strike price.'),
      e1('no-floor-lo', 'D1', `=${lo}-${K}`, 'You let the call payoff go below zero. An option is a right, so the firm does not use the call when the price is below the strike.', 'Use MAX(price minus strike, 0).'),
      e1('no-floor-hi', 'D5', `=-(${K}-${hi})`, 'You let the put payoff go below zero. The buyer of the put does not use it when the price is above the strike.', 'Use MAX(strike minus price, 0).')];
    return [
      ...steps,
      ...slots('lx', 'D3', (v) => `=${v.p}*${v.q}`, { p: payo(lo, hi, '(D1+D2)'), q: qty() }),
      ...slots('hx', 'D6', (v) => `=${v.p}*${v.q}`, { p: payo(hi, lo, '(D4+D5)'), q: qty() }),
      ...slots('cx', 'D7', (v) => `=${v.b}${v.s}`, { b: [lo, ['hi', hi, 'You started from the high price. This is the case with the low price.', FC], ['none', '0', 'You left out the price the firm pays on the market.', FC], ['strike', K, 'You started from the strike price. The firm buys on the market at the market price, and the options change what it pays.', FC]],
        s: ['-(D1+D2)', ['plus', '+(D1+D2)', 'You added the option payoff. Money from the options makes the purchase cheaper, and money paid on them makes it dearer.', FC], ['only-call', '-D1', 'You left out the put. The firm must pay on it when the price is below the strike.', FC], ['twice', '-2*(D1+D2)', 'You counted the option payoff twice.', FC], ['put-turned', `-MAX(${K}-${lo},0)`, 'You counted the put payoff as money the firm gets. The firm sold the put, so it must pay it.', FC], ['half', '-(D1+D2)/2', 'You counted only half of the option payoff.', FC], ['quarter', '-(D1+D2)*3/12', 'You multiplied the payoff by 3/12. A payoff is not a yearly amount.', FC], ['other', '-(D4+D5)', 'You used the option payoff of the high price.', FC]] }),
      e1('cost-average', 'D7', `=(${lo}+${hi})/2`, 'You took the average of the two prices. The options fix the cost, so work it out for one case: market price minus the option payoff.', FC),
      e1('cost-hi-turned', 'D7', `=${hi}+(D4+D5)`, 'You added the option payoff. Money from the options makes the purchase cheaper.', FC),
      { alt: { E3: '=D1+D2', D3: `=E3*${q}`, E6: '=D4+D5', D6: `=E6*${q}`, D7: `=${lo}-E3` }, names: { E3: 'Payoff of both options for one unit at the low price', E6: 'Payoff of both options for one unit at the high price' },
        lib: [e1('net-turned', 'E3', '=-(D1+D2)', 'You turned the sign of the payoff. The firm sold the put, so it must pay when the price is below the strike.', 'Call payoff minus put payoff.'), e1('net-turned-hi', 'E6', '=-(D4+D5)', 'You turned the sign of the payoff. The firm bought the call, so it gets money when the price is above the strike.', 'Call payoff minus put payoff.')] },
      { alt: { E1: `=D1*${q}`, E2: `=D2*${q}`, D3: '=E1+E2', E4: `=D4*${q}`, E5: `=D5*${q}`, D6: '=E4+E5', E7: `=${lo}*${q}`, E8: '=E7-D3', D7: `=E8/${q}` }, names: { E1: 'Total call payoff at the low price', E2: 'Total put payoff at the low price, negative because the firm sold the put', E4: 'Total call payoff at the high price', E5: 'Total put payoff at the high price', E7: 'Cost on the market at the low price: price times quantity', E8: 'Cost with the options: market cost minus the total payoff' },
        lib: [e1('cost-plus', 'E8', '=E7+D3', 'You added the option payoff to the cost. Money from the options makes the purchase cheaper, and money paid on them makes it dearer.', 'Market cost minus the total payoff.')] },
    ];
  },
};
// ---- round 2: words read wrongly, home-made shortcuts, digits swapped (these come before the ones above) ----
const f1 = (...a) => ({ ...e1(...a), first: true, solo: true });
const more2 = {
  'forward-hedge': (ex, d, ref) => {
    const X = d.at(/^Amount in/), F = d.at(/^Forward rate/), S = d.at(/^Exchange rate in 3 months/);
    const F1 = 'Amount times the forward rate.', F2 = 'Amount times the market rate in three months.', F3 = '(Market rate minus forward rate) times the amount.';
    const rd = 'You rounded the exchange rate to one decimal. The amount is very big, so a small rounding changes the result by a lot of kroner.', keep = 'Use the rate with all its decimals.';
    return [
      ...typos(d, ref, [[F, 'the forward rate'], [S, 'the market rate']]),
      // the amount typed with zeros too few or too many: every step that uses it gets the wrong one
      ...[[0.001, 'three zeros are missing, so everything is 1,000 times too small. The amount is in millions, not in thousands'], [1e-6, 'all the zeros of the millions are missing, so everything is a million times too small'], [0.1, 'one zero is missing, so everything is 10 times too small'], [10, 'there is one zero too many, so everything is 10 times too big']].map(([k, t], i) => { const v = String(+(+String(d.raw[X]).replace(/,/g, '') * k).toPrecision(12)); return { id: `amount-zeros-${i}`, step: 'D1', solo: true, typo: true, first: true, over: { D1: `=${v}*${F}`, D2: `=${v}*${S}`, D3: `=(${S}-${F})*${v}` }, why: `You typed the amount of foreign money by hand, and ${t}. The firm must pay the whole amount of the question.`, fix: 'Click the cell with the amount instead of typing it.' }; }),
      f1('t1-round-gain', 'D1', `=${X}*ROUND(${F},1)-(ROUND(${S},1)-ROUND(${F},1))*${X}`, 'There are two mistakes here. One: you rounded the exchange rates to one decimal. The amount is very big, so a small rounding changes the result by a lot of kroner. Two: you took the gain on the contract off the cost. With the forward the firm simply pays the agreed rate, and nothing is taken off.', `${F1} ${keep}`),
      f1('t1-round', 'D1', `=${X}*ROUND(${F},1)`, rd, keep), f1('t1-round0', 'D1', `=${X}*ROUND(${F},0)`, 'You rounded the exchange rate to a whole number. The amount is very big, so this changes the result by a lot of kroner.', keep),
      f1('t2-round', 'D2', `=${X}*ROUND(${S},1)`, rd, keep), f1('t2-round0', 'D2', `=${X}*ROUND(${S},0)`, 'You rounded the exchange rate to a whole number. The amount is very big, so this changes the result by a lot of kroner.', keep),
      f1('t3-round', 'D3', `=(ROUND(${S},1)-ROUND(${F},1))*${X}`, rd, keep),
      e1('hedged-plus-gain', 'D1', `=${X}*${F}+(${S}-${F})*${X}`, 'You added the gain on the contract to the forward cost. That brings you back to the market rate. With the forward the firm pays the agreed rate, whatever the market does.', F1),
      e1('hedged-average', 'D1', `=${X}*(${F}+${S})/2`, 'You used the average of the two rates. A forward fixes one rate for the whole amount.', F1),
      e1('hedged-half', 'D1', `=${X}*${F}/2`, 'You used the forward for half of the amount. The contract covers the whole payment.', F1),
      e1('hedged-half-half', 'D1', `=${X}/2*${F}+${X}/2*${S}`, 'You bought one half at the forward rate and one half at the market rate. The contract covers the whole payment.', F1),
      e1('hedged-changed', 'D1', `=${X}*${F}/${S}`, 'You also divided by the market rate. The cost in kroner is just the amount times the agreed rate.', F1),
      e1('unhedged-half', 'D2', `=${X}*${S}/2`, 'You took only half of the amount. The firm must pay the whole amount.', F2),
      e1('unhedged-plus-gain', 'D2', `=${X}*${S}+(${S}-${F})*${X}`, 'You added the rise of the rate once more. The market rate already is the full price in three months.', F2),
      e1('gain-pct', 'D3', `=(${S}-${F})/${F}*${X}`, 'You worked out the change in percent and multiplied it by the foreign amount. That gives an amount in foreign money. The question asks for kroner.', F3),
      e1('gain-hedged-rate', 'D3', `=(${S}-${F})/${F}*D2`, 'You worked out the change in percent from the forward rate, but multiplied it by the cost at the market rate. The gain is simply the gap between the rates for each unit of foreign money.', F3),
      e1('gain-each', 'D3', `=${S}-${F}`, 'You gave the gain for one unit of foreign money. The contract is for the whole amount.', F3),
      e1('gain-ratio', 'D3', `=D2/D1`, 'You divided the two costs. The gain is how many kroner the firm saves, so the costs are subtracted.', 'Cost without the forward minus cost with the forward.'),
      e1('gain-product', 'D3', `=(${S}-${F})*D1`, 'You multiplied the gap between the rates by the cost in kroner. The rates are prices for one unit of foreign money, so the gap belongs to the foreign amount.', F3),
    ];
  },
  'futures': (ex, d, ref) => {
    const n = d.at(/^Contracts$/), size = d.at(/Contract size/), P0 = d.at(/Price at start/), p1 = d.at(/^Day 1$/), p2 = d.at(/^Day 2$/), p3 = d.at(/^Day 3$/), v = (c) => parseFloat(d.raw[c]);
    const short = /sells/.test(ex.text), dir = (x, y) => (short ? `(${x}-${y})` : `(${y}-${x})`), sc = `${size}*${n}`, same = v(P0) === v(p2);
    const side = short ? 'A seller gains when the price falls: earlier price minus later price.' : 'A buyer gains when the price rises: later price minus earlier price.';
    const F2 = `${side} For day 2 use the prices of day 1 and day 2, then multiply by contract size and number of contracts.`, FT = `${side} For the total use the start price and the price of day 3, then multiply by contract size and number of contracts.`;
    const zero = 'Your amount for day 2 is zero, but the price moved between day 1 and day 2, so money was paid in or out. Check two parts of your formula. The change must be counted from the day 1 price (the starting price happens to be the same as the day 2 price). And the number of units must come from a filled cell: a formula that is copied down without $ signs can point to an empty cell, which counts as 0.';
    const no2 = 'Your total does not have the cash flow of day 2 in it. The change from the starting price to the price of day 3 already covers all three days, so day 2 is neither left out nor taken off.';
    return [
      ...typos(d, ref, [[P0, 'the starting price'], [p1, 'the price of day 1'], [p2, 'the price of day 2'], [p3, 'the price of day 3']]),
      ...(same ? ['day2-from-start', 'c2-start'].map((k) => ({ patch: k, why: zero, fix: F2 })) : []),
      { patch: 's-no-2', why: no2, fix: 'Total = all price change from the start to day 3, times contract size and number of contracts.' },
      f1('total-minus-day2', 'D2', `=${dir(P0, p3)}*${sc}-D1`, no2, FT),
      f1('total-plus-day2', 'D2', `=${dir(P0, p3)}*${sc}+D1`, 'You counted day 2 twice. The change from the starting price to the price of day 3 already has the change of day 2 in it.', FT),
      e1('day2-average-change', 'D1', `=(${dir(P0, p1)}+${dir(p1, p2)})/2*${sc}`, 'You took the average of the changes on day 1 and day 2. The account is settled every day with the change of that day only.', F2),
      e1('day2-two-days', 'D1', `=${dir(p1, p2)}*2*${sc}`, 'You multiplied by 2 because it is day 2. The 2 is only the name of the day. The money of one day is one price change.', F2),
      e1('day2-from-average', 'D1', `=${dir(`(${P0}+${p1})/2`, p2)}*${sc}`, 'You compared the price of day 2 with the average of the earlier prices. The account is settled against the price of the day before.', F2),
      e1('day2-margin', 'D1', `=${dir(p1, p2)}*${sc}*0.1`, 'You took only a part of the amount, like a margin. The margin is a deposit. The result of each day is paid in full.', F2),
      e1('day2-value-gap', 'D1', `=${dir(P0, p1)}*${sc}+${dir(p1, p2)}*${sc}*2`, 'You counted the change of day 2 twice and added day 1. The question asks for the money of day 2 only.', F2),
      e1('day2-one-hundred', 'D1', `=${dir(p1, p2)}*100*${n}`, 'You used 100 units for a contract, as for share options. The question gives another contract size.', F2),
      e1('total-one-hundred', 'D2', `=${dir(P0, p3)}*100*${n}`, 'You used 100 units for a contract, as for share options. The question gives another contract size.', FT),
      e1('total-abs', 'D2', `=(ABS(${p1}-${P0})+ABS(${p2}-${p1})+ABS(${p3}-${p2}))*${sc}`, 'You added the sizes of the daily changes without looking at their direction. Gains and losses cancel each other, so the sign of every day must be kept.', FT),
      e1('total-gains-only', 'D2', `=(MAX(${dir(P0, p1)},0)+MAX(${dir(p1, p2)},0)+MAX(${dir(p2, p3)},0))*${sc}`, 'You counted only the days with a gain, as if this was an option. A futures contract is a duty: on bad days money is paid too.', FT),
      e1('total-floor', 'D2', `=MAX(${dir(P0, p3)},0)*${sc}`, 'You did not let the result go below zero, as for an option. A futures contract is a duty, so a loss must be paid too.', FT),
      e1('total-last-two', 'D2', `=${dir(p1, p3)}*${sc}+D1`, 'You added day 2 to a change that already has day 2 in it, and left day 1 out.', FT),
      e1('total-days-weight', 'D2', `=(${dir(P0, p1)}*1+${dir(p1, p2)}*2+${dir(p2, p3)}*3)*${sc}`, 'You multiplied each change by the number of its day. Every daily change is paid once.', FT),
    ];
  },
  'hedge-with-options': (ex, d, ref) => {
    const q = d.at(/Quantity/), k = d.at(/Strike price/), pr = d.at(/Premium per unit/), lo = d.at(/Low price/), hi = d.at(/High price/), put = /put options/.test(ex.text);
    const a = put ? lo : hi, b = put ? hi : lo, sg = put ? '-' : '+', an = put ? '+' : '-';
    const F = put ? 'The larger of strike price and market price, minus the premium.' : 'The smaller of strike price and market price, plus the premium.', FT = 'Net price of this case times the quantity.';
    const pick = (o) => (put ? `MAX(${k},${o})` : `MIN(${k},${o})`);
    const two = (id, w, why, fix) => [e1(`a-${id}`, 'D2', `=${w(a, 'D1')}`, why, fix), e1(`b-${id}`, 'D4', `=${w(b, 'D3')}`, why, fix)];
    return [
      ...typos(d, ref, [[pr, 'the option premium'], [k, 'the strike price'], [lo, 'the low price'], [hi, 'the high price']]),
      // one case typed with a wrong number, the other one right
      ...typos(d, { cells: { D2: `=D1${sg}${pr}` } }, [[pr, 'the option premium']]).map((e) => ({ ...e, id: `a-${e.id}`, first: true })), ...typos(d, { cells: { D4: `=D3${sg}${pr}` } }, [[pr, 'the option premium']]).map((e) => ({ ...e, id: `b-${e.id}`, first: true })),
      ...two('prem-pct', (o, p) => `${p}*(1${sg}${pr}/100)`, 'You read the premium as a percentage of the price. It is an amount of money for each unit.', F),
      ...two('prem-grown', (o, p) => `${p}${sg}${pr}*1.05`, 'You added interest to the premium. The question gives no interest rate, so the premium is taken as it is.', F),
      ...two('gain-minus-prem', (o, p) => `(${k}-${o})${sg}${pr}`, 'You took the gap between the strike price and the market price, and then the premium. That is the profit on the option alone. The firm also trades the goods at a price.', F),
      ...two('break-even', () => `${k}${sg}${pr}`, `You gave the strike price ${put ? 'minus' : 'plus'} the premium for every market price. That is only right when the option is used. When the market is better, the firm trades there.`, F),
      ...two('mid', (o) => `(${pick(o)}+${o})/2${sg}${pr}`, 'You took the middle of the market price and the price with the option. The firm trades the whole quantity at the better one.', F),
      ...two('market-gap', (o) => `${o}${an}ABS(${k}-${o})${sg}${pr}`, 'You counted the gap between strike price and market price as a gain, whatever its direction. The option only gives something when the strike price is the better price.', F),
      e1('low-average-case', 'D5', `=(D2+D4)/2*${q}`, 'You used the average of the two net prices. The question asks what happens in one case, not on average.', FT),
      e1('total-prem-inside', 'D5', `=D1*${q}${sg}${pr}`, 'You took the premium off only once, for one unit. The firm buys an option for every unit.', 'Multiply the net price, with the premium in it, by the quantity.'),
      e1('total-other-case', 'D5', `=D4*${q}`, 'You used the net price of the other case. Read again which market price the question asks for.', FT),
      e1('total-gain', 'D5', `=(D1-${a})*${q}`, 'You gave only the money the options bring in. The question asks for the whole amount from the trade.', FT),
      e1('total-gain-net', 'D5', `=(D1-${a}${sg}${pr})*${q}`, 'You gave the profit on the options. The question asks for the whole amount from the trade, with the market price in it.', FT),
      e1('total-twelve', 'D5', `=D2*${q}*6/12`, 'You took only half because the period is six months. The quantity is traded once, in full.', FT),
    ];
  },
  'option-profit': (ex, d, ref) => {
    const call = /call option/i.test(ex.text), c = d.at(/^Contracts$/), sh = d.at(/Shares per contract/), K = d.at(/Strike/), pr = d.at(/Premium/), S = d.at(/Share price at expiry/), v = (x) => parseFloat(d.raw[x]);
    const pay = call ? `${S}-${K}` : `${K}-${S}`, pm = call ? '+' : '-', itm = call ? v(S) > v(K) : v(K) > v(S), all = `${sh}*${c}`;
    const F = 'Buyer: (payoff for one share minus premium) times shares per contract times contracts.', FW = 'The writer gets exactly the opposite of the buyer.', FB = call ? 'Strike price plus premium.' : 'Strike price minus premium.';
    const round = 'Your break-even price is a round number close to the right one. A price that is rounded, or found by trying some prices, is not exact. It can be worked out directly: the payoff must just pay for the premium.';
    const rule = call ? 'MAX(share price minus strike price, 0)' : 'MAX(strike price minus share price, 0)';
    const inside = 'Your profit is zero, so the lost premium is not counted. Only the payoff stops at zero. The premium is paid in every case, so the buyer can lose it.', plus = 'You added the premium. The buyer pays it for the option, so it makes the profit smaller.';
    return [
      ...typos(d, ref, [[pr, 'the premium'], [K, 'the strike price'], [S, 'the share price']]),
      { patch: 'be-rounded', why: round, fix: `${FB} Keep all decimals.` },
      // when the option ends worthless, the payoff cell shows 0 for many reasons, so the whole formula is written out in the fix
      ...(!itm ? [{ patch: 'one-floor', why: inside, fix: `Take ${rule} first, and subtract the premium after it, outside the MAX.` }, { drop: 'floor-on-profit' }, { drop: 'plus-prem' }, { drop: 'bx-prem-turned' }, { alt: { D2: `=(MAX(${pay},0)-${pr})*${all}` }, names: {},
        lib: [e1('whole-floor', 'D2', `=MAX(${pay}-${pr},0)*${all}`, inside, `Take ${rule} first, and subtract the premium after it, outside the MAX.`), e1('whole-plus', 'D2', `=(MAX(${pay},0)+${pr})*${all}`, plus, F)] }] : []),
      e1('buyer-over-premium', 'D2', `=(D1-${pr})/${pr}`, 'You divided the profit by the premium, which gives a return in percent. The question asks for an amount of money.', F),
      e1('buyer-total-minus-share', 'D2', `=(D1-${S})*${all}`, 'You took the share price off the payoff. The buyer pays the premium for the option, not the share price.', F),
      e1('buyer-share-less-premium', 'D2', `=(${S}-${pr})*${all}`, 'You took the premium off the share price. The buyer does not own the share: the option only pays the gap to the strike price.', F),
      e1('buyer-prem-once', 'D2', `=D1*${all}-${pr}`, 'You took the premium off only once. It is paid for every share in every contract.', F),
      itm && e1('buyer-lost-premium', 'D2', `=-${pr}*${all}`, 'You gave the whole premium as a loss. Here the option is worth using at the end, so the payoff comes back to the buyer.', F),
      itm && e1('buyer-never-use', 'D2', `=MIN(D1-${pr},0)*${all}`, 'You did not let the buyer win. When the payoff is bigger than the premium, the buyer has a profit.', F),
      e1('writer-same-sign', 'D3', '=D2', 'You gave the writer the same result as the buyer. One side wins exactly what the other side loses.', FW),
      e1('writer-half', 'D3', '=-D2/2', 'You shared the result between the two sides. The writer gets the full opposite of the buyer.', FW),
      e1('writer-owns-share', 'D3', `=(${pr}+${S}-${K})*${all}`, 'You counted the writer as the owner of the share. The question only looks at the option: premium received minus payoff paid.', FW),
      e1('writer-strike', 'D3', `=(${K}+${pr})*${all}`, 'You counted the strike price as income of the writer. The question asks for the profit on the option alone.', FW),
      f1('be-rounded1', 'D4', `=ROUND(${K}${pm}${pr},1)`, round, `${FB} Keep all decimals.`),
      e1('be-prem-share', 'D4', `=${K}${pm}${pr}/${sh}`, 'You divided the premium by the shares in a contract. The premium already is the price for one share.', FB),
      e1('be-prem-contract', 'D4', `=${K}${pm}${pr}*${sh}`, 'You used the premium of a whole contract. The break-even is a price for one share.', FB),
      e1('be-two-prem', 'D4', `=${K}${pm}2*${pr}`, 'You counted the premium twice, once for the buyer and once for the writer. Both have the same break-even price.', FB),
      e1('be-pct', 'D4', `=${K}*(1${pm}${pr}/100)`, 'You read the premium as a percentage of the strike price. It is an amount of money for each share.', FB),
      e1('be-mid-gap', 'D4', `=${S}${pm}${pr}`, 'You started from the share price at the end. The payoff is measured from the strike price, so the break-even price does not depend on where the share ended.', FB),
    ].filter(Boolean);
  },
  'swap': (ex, d, ref) => {
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), nm = ex.data.slice(1).map((r) => String(r[0])).filter((l) => l !== 'Bank fee');
    const at = (n, c) => d.at(new RegExp('^' + esc(n) + '$'), c), xA = at(nm[0], 'B'), lA = at(nm[0], 'C'), xB = at(nm[1], 'B'), lB = at(nm[1], 'C'), fee = d.at(/Bank fee/);
    const FG = 'Gap between the fixed rates minus gap between the floating margins.', FS = '(Total gain minus bank fee) divided by 2.', F5 = 'Its own fixed rate minus its saving.', F6 = 'Its own margin over EURIBOR minus its saving.', G = 'The gain compares the two firms, so each kind of loan needs the difference between the two firms.';
    return [
      ...typos(d, ref, [[xA, 'a fixed rate'], [xB, 'a fixed rate']]),
      f1('fix-takes-over', 'D5', `=${xA}+${fee}`, 'You let the firm take over the fixed rate of the other firm and only add the bank fee. Then it would get the whole advantage of the swap. The gain is shared, so each firm ends up at its own rate minus its own saving.', F5),
      f1('fix-takes-over-half', 'D5', `=${xA}+${fee}/2`, 'You let the firm take over the fixed rate of the other firm and add its half of the fee. The gain is shared, so each firm ends up at its own rate minus its own saving.', F5),
      f1('fix-takes-over-plain', 'D5', `=${xA}`, 'You gave the fixed rate of the other firm. In the end this firm pays a bit less than its own fixed rate, not the rate of the other firm.', F5),
      f1('float-takes-over', 'D6', `=${lB}+${fee}`, 'You let the firm take over the floating margin of the other firm and add the bank fee. Each firm ends up at its own rate minus its own saving.', F6),
      f1('float-own-fee', 'D6', `=${lA}+${fee}`, 'You added the bank fee to the firm\'s own margin. The firm joins the swap because it pays less in the end, not more.', F6),
      f1('float-gain-share', 'D6', `=${lA}-D3/2`, 'You took off half of the total gain and forgot the bank fee. The bank gets its fee before the firms share the gain.', F6),
      f1('fix-gain-share', 'D5', `=${xB}-D3/2`, 'You took off half of the total gain and forgot the bank fee. The bank gets its fee before the firms share the gain.', F5),
      f1('float-gap-a', 'D2', `=${lA}`, `You used only the floating margin of the first firm, not the gap between the two margins. ${G}`, 'Floating margin of the second firm minus floating margin of the first firm.'),
      f1('float-gap-b', 'D2', `=${lB}`, `You used only the floating margin of the second firm, not the gap between the two margins. ${G}`, 'Floating margin of the second firm minus floating margin of the first firm.'),
      f1('fixed-gap-a', 'D1', `=${xA}`, `You used only the fixed rate of the first firm, not the gap between the two rates. ${G}`, 'Fixed rate of the second firm minus fixed rate of the first firm.'),
      f1('fixed-gap-b', 'D1', `=${xB}`, `You used only the fixed rate of the second firm, not the gap between the two rates. ${G}`, 'Fixed rate of the second firm minus fixed rate of the first firm.'),
      e1('gap-averages', 'D3', `=(${xA}+${xB})/2-(${lA}+${lB})/2`, 'You compared the average fixed rate with the average floating margin. The gain comes from the difference between the two firms, not from averages.', FG),
      e1('gain-sum-all', 'D3', `=${xA}+${xB}-${lA}-${lB}`, 'You added the rates of the two firms and took the margins off. Compare the two firms with each other instead.', FG),
      e1('gain-abs-cross', 'D3', `=(${xB}+${lA})-(${xA}-${lB})`, 'A sign is wrong inside your comparison. Without the swap the firms pay one fixed and one floating rate, with the swap the other two, and all four are added in pairs.', FG),
      e1('gain-minus-fee-twice', 'D3', `=D1-D2-2*${fee}`, 'You took a bank fee off for each firm. The first question asks for the total gain before any fee.', FG),
      e1('save-fee-after', 'D4', `=D3/2+${fee}/2`, 'You added half of the fee to the saving. The fee is a cost, so it makes the saving smaller.', FS),
      e1('save-by-size', 'D4', `=(D3-${fee})*D1/(D1+D2)`, 'You shared the gain by the size of the two gaps. The question says that the firms share it equally.', FS),
      e1('fix-both', 'D5', `=(${xA}+${xB})/2`, 'You took the average of the two fixed rates. The firm pays its own fixed rate minus its saving.', F5),
      e1('fix-minus-both', 'D5', `=${xB}-2*D4`, 'You gave this firm the saving of both firms. Each firm gets only its own part.', F5),
      e1('float-minus-both', 'D6', `=${lA}-2*D4`, 'You gave this firm the saving of both firms. Each firm gets only its own part.', F6),
      e1('float-average', 'D6', `=(${lA}+${lB})/2`, 'You took the average of the two margins. The firm pays its own margin minus its saving.', F6),
    ];
  },
  'synthetic-forward': (ex, d, ref) => {
    const q = d.at(/Quantity/), K = d.at(/Strike price/), lo = d.at(/Low price/), hi = d.at(/High price/);
    const FP = '(Call payoff minus put payoff) times the quantity. Call: MAX(price minus strike, 0). Put: MAX(strike minus price, 0).', FC = 'Market price minus the option payoff for one unit.';
    return [
      ...typos(d, ref, [[K, 'the strike price'], [lo, 'the low price'], [hi, 'the high price']]),
      { patch: 'cx-half', why: 'Only half of the option payoff is counted in your cost for one unit. The calls and the puts are both for the same quantity, so the quantity is not doubled: the total payoff is divided by the quantity the firm buys, once.', fix: 'Market price minus (total payoff divided by the quantity).' },
      f1('low-whole-strike', 'D3', `=-${K}*${q}`, 'You counted the whole price the firm pays as a loss. The firm must buy at the strike price, but it also gets goods that are worth the market price. Only the gap between the two is lost.', 'Take the market price off the strike price first: minus (strike price minus low price) times the quantity.'),
      f1('high-whole-price', 'D6', `=${hi}*${q}`, 'You counted the whole value of the goods as the payoff. The firm must pay the strike price for them, so only the gap is gained.', '(High price minus strike price) times the quantity.'),
      f1('high-whole-strike', 'D6', `=-${K}*${q}`, 'You counted the whole price the firm pays as a loss. The goods are worth the market price, which is higher here, so the call brings a gain.', '(High price minus strike price) times the quantity.'),
      f1('low-whole-price', 'D3', `=${lo}*${q}`, 'You gave the value of the goods on the market. The payoff of the options is only the gap between the market price and the strike price.', '(Low price minus strike price) times the quantity.'),
      f1('low-nothing', 'D3', `=D1*${q}`, 'You gave no payoff at the low price. The call is not used then, but the firm also SOLD a put. The buyer of the put uses it, and the firm must pay.', FP),
      e1('low-both-prices', 'D3', `=(${lo}-${hi})*${q}`, 'You compared the two market prices with each other. Only one of them happens, and it is compared with the strike price.', FP),
      e1('high-both-prices', 'D6', `=(${hi}-${lo})*${q}`, 'You compared the two market prices with each other. Only one of them happens, and it is compared with the strike price.', FP),
      e1('high-per-two', 'D6', `=(${hi}-${K})*${q}/2`, 'You took half of the payoff because there are two options. Each option covers the full quantity.', FP),
      e1('low-average', 'D3', `=(${lo}+${hi}-2*${K})/2*${q}`, 'You took the average of the two cases. The question asks for each price on its own.', FP),
      e1('low-ratio', 'D3', `=(${lo}/${K}-1)*${q}`, 'You worked out the change in percent. The payoff for one unit is an amount of money: price minus strike price.', FP),
      e1('high-ratio', 'D6', `=(${hi}/${K}-1)*${q}`, 'You worked out the change in percent. The payoff for one unit is an amount of money: price minus strike price.', FP),
      e1('cost-total-payoff', 'D7', `=${lo}-D3`, 'You took the payoff of the whole quantity off the price of one unit. Both must be for one unit.', 'Divide the total payoff by the quantity first.'),
      e1('cost-market', 'D7', `=${lo}`, 'You gave the market price. The firm also pays on the put it sold, so each unit costs more than that.', FC),
      e1('cost-payoff', 'D7', '=-(D1+D2)', 'You gave only what the firm loses on the options. The firm also pays the market price for the goods.', FC),
      e1('cost-strike-plus', 'D7', `=${K}-(D1+D2)`, 'You started from the strike price and added the loss again. The loss is counted from the market price, and together they give the strike price.', FC),
    ];
  },
};
// ==== a slip in a helper cell of the student: named in that cell, not in the later cell that uses it
const helper = {
  'option-profit': (d, ref, ex) => { const s = d.at(/[Ss]hare price/), k = d.at(/[Ss]trike|[Ee]xercise/); return [
    ['D1', s, 'You used the share price itself as the payoff. The payoff is only the gap between the share price and the strike price, and it is zero when the option is not used.', 'Compare the share price with the strike price, and never go below zero.'],
    ['D1', k, 'You used the strike price itself as the payoff. The payoff is only the gap between the share price and the strike price, and it is zero when the option is not used.', 'Compare the share price with the strike price, and never go below zero.'],
  ]; },
};
Object.entries(helper).forEach(([id, h]) => { const f = more2[id]; more2[id] = (ex, d, ref, ...x) => [...(f ? f(ex, d, ref, ...x) : []), ...h(d, ref, ex).filter((e) => ref.cells[e[0]] !== undefined).map(([step, w, why, fix], i) => ({ id: `h9-${step}-${i}`, step, wrong: `=${w}`, why, fix, solo: true, nopair: true }))]; });
// ---- layouts for students who give a middle step its own cell, so that the mistake is shown in that cell ----
// (the texts of this exercise are written with "tonne"; the question can also be about barrels or MWh)
{ const f = lib['synthetic-forward'], say = (t, u) => (typeof t === 'string' ? t.replace(/tonnes/g, u === 'MWh' ? 'MWh' : `${u}s`).replace(/tonne/g, u).replace(/TONNE/g, u === 'MWh' ? 'MWh' : u.toUpperCase()) : t);
  lib['synthetic-forward'] = (ex, d, ref) => { const u = (/per (barrel|tonne|MWh)/.exec(String(ex.text)) || [])[1] || 'unit'; return f(ex, d, ref).map((e) => (e ? { ...e, why: say(e.why, u), fix: say(e.fix, u) } : e)); }; }
const more3 = {
  'synthetic-forward': (ex, d) => {
    const q = d.at(/Quantity/), K = d.at(/Strike price/), lo = d.at(/Low price/), hi = d.at(/High price/);
    const FP = 'Put payoff = MAX(strike price − market price, 0).', FC = 'Call payoff = MAX(market price − strike price, 0).', N = 'Total payoff = (call payoff − put payoff) × quantity.', E = 'Cost for one unit = market price − (call payoff − put payoff).';
    const NO = 'You left out MAX, so the payoff went below zero. An option is a right: when using it would cost money, it is not used, and the payoff is 0.';
    // the put payoff as a plain (positive) number in its own cell; the minus sign comes in the total
    return [{ alt: { K1: `=MAX(${lo}-${K},0)`, K2: `=MAX(${K}-${lo},0)`, K3: `=MAX(${hi}-${K},0)`, K4: `=MAX(${K}-${hi},0)`, D3: `=(K1-K2)*${q}`, D6: `=(K3-K4)*${q}`, D7: `=${lo}-(K1-K2)` },
      names: { K1: 'Call payoff for one unit at the low price: the price minus the strike price, zero if that is negative', K2: 'Put payoff for one unit at the low price: the strike price minus the price, zero if that is negative (the firm pays this)', K3: 'Call payoff for one unit at the high price: the price minus the strike price, zero if that is negative', K4: 'Put payoff for one unit at the high price: the strike price minus the price, zero if that is negative (the firm pays this)', D3: 'Total payoff at the low price: call payoff minus put payoff, times the quantity', D6: 'Total payoff at the high price: call payoff minus put payoff, times the quantity', D7: 'Effective cost for one unit at the low price: the low price minus (call payoff minus put payoff)' }, lib: [
        f1('k-put-floor', 'K4', `=${K}-${hi}`, NO, FP), f1('k-call-floor', 'K1', `=${lo}-${K}`, NO, FC),
        f1('k-put-gap', 'K4', `=${hi}-${K}`, 'You turned the put round. A put is worth something only when the market price is BELOW the strike price.', FP),
        f1('k-call-gap', 'K1', `=${K}-${lo}`, 'You turned the call round. A call is worth something only when the market price is ABOVE the strike price.', FC),
        f1('k-put-lo-turned', 'K2', `=${lo}-${K}`, 'You turned the put round, so its payoff is negative. A put pays the strike price minus the market price. The minus sign for the sold put comes only in the total.', FP),
        f1('k-call-hi-turned', 'K3', `=${K}-${hi}`, 'You turned the call round, so its payoff is negative. A call pays the market price minus the strike price.', FC),
        f1('k-put-zero', 'K2', `=MAX(${lo}-${K},0)`, 'Your put pays nothing at the low price. But a put is worth something exactly when the market price is below the strike price.', FP),
        f1('k-call-zero', 'K3', `=MAX(${K}-${hi},0)`, 'Your call pays nothing at the high price. But a call is worth something exactly when the market price is above the strike price.', FC),
        f1('k-put-other', 'K2', `=MAX(${hi}-${lo},0)`, 'You measured the put from the high price. It is measured from the strike price.', FP),
        f1('k-call-other', 'K3', `=MAX(${hi}-${lo},0)`, 'You measured the call from the low price. It is measured from the strike price.', FC),
        f1('k-both-plus', 'D3', `=(K1+K2)*${q}`, 'You added the put payoff. The firm SOLD the put, so it has to pay this amount.', N),
        f1('k-turned', 'D3', `=(K2-K1)*${q}`, 'You took the call payoff off the put payoff. The firm bought the call (it gets this money) and sold the put (it pays this money).', N),
        f1('k-turned-hi', 'D6', `=(K4-K3)*${q}`, 'You took the call payoff off the put payoff. The firm bought the call (it gets this money) and sold the put (it pays this money).', N),
        f1('k-cost-plus', 'D7', `=${lo}+(K1-K2)`, 'You added the option payoff to the price. Money from the options makes the purchase cheaper, and money paid on them makes it dearer.', E),
        f1('k-cost-put', 'D7', `=${lo}-K2`, 'You took the put payoff off the price. The firm SOLD the put, so it pays this money, and the purchase gets dearer.', E),
      ] }];
  },
};
Object.entries(more3).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...(f ? f(ex, d, ref) : []), ...g(ex, d, ref).filter(Boolean)]; });
// ---- round 5: mistakes in the helper cells (price used, payoff for one unit, gaps between two rates) ----
const more5 = {
  'forward-hedge': (ex, d) => {
    const v = (re) => parseFloat(String(d.raw[d.at(re)])), loss = v(/^Exchange rate in 3 months/) < v(/^Forward rate/), F1 = 'Amount times the forward rate, nothing more.';
    const one = loss ? 'You added the loss on the contract to the cost with the forward. But that loss is already in there: the firm pays the forward rate, which is higher than the market rate, and this extra money IS the loss. So you count it twice.' : 'You took the gain on the contract off the cost with the forward. But that gain is already in there: the firm pays the forward rate, which is lower than the market rate, and the money it saves IS the gain. So you count it twice.';
    return [{ patch: 'hedged-minus-gain', why: one, fix: F1 },
      ...(loss ? [{ patch: 't1-round-gain', why: `There are two mistakes here. One: you rounded the exchange rates to one decimal. The amount is very big, so a small rounding changes the result by a lot of kroner. Two: ${one[0].toLowerCase()}${one.slice(1)}` }] : [])];
  },
  'futures': () => {
    const f = 'Add the money of all three days: day 1, day 2 and day 3.', w = (k) => `This is only the money of day ${k}. A futures account is settled every day, so the total is the money of day 1, day 2 and day 3 added together. That is the same as the whole price change from the start to day 3.`;
    return [...['total-day3-only', 'tx-only-day3'].map((id) => ({ patch: id, why: w(3), fix: f })), { patch: 'tx-only-day1', why: w(1), fix: f }];
  },
  'hedge-with-options': (ex, d) => {
    const k = d.at(/Strike price/), pr = d.at(/Premium per unit/), q = d.at(/Quantity/), lo = d.at(/Low price/), hi = d.at(/High price/), put = /put options/.test(ex.text), a = put ? lo : hi, b = put ? hi : lo;
    const F = put ? 'Take the larger of the strike price and the market price.' : 'Take the smaller of the strike price and the market price.', act = put ? 'sell' : 'buy', bad = put ? 'low' : 'high', good = put ? 'high' : 'low', bet = put ? 'higher' : 'lower', wor = put ? 'below' : 'above';
    const pick = (o, w) => (w ? (put ? `=MIN(${k},${o})` : `=MAX(${k},${o})`) : (put ? `=MAX(${k},${o})` : `=MIN(${k},${o})`)), w = `You picked the ${put ? 'lower' : 'higher'} of the two prices (${put ? 'MIN' : 'MAX'}). That would be the worst price for the firm. The firm owns the option and chooses for itself, so it always takes the ${bet} price: the strike price when the market is ${wor} it, otherwise the market price.`, fw = `Use ${put ? 'MAX' : 'MIN'} instead of ${put ? 'MIN' : 'MAX'}.`;
    const gapA = `ABS(${k}-${a})`, gapB = `ABS(${k}-${b})`;
    return [
      f1('p-market', 'D1', `=${a}`, `Here the firm ${act}s at the market price, as if it had no option. But it owns a ${put ? 'put' : 'call'}: the right to ${act} at the strike price. The ${bad} market price is ${wor} the strike price, so the firm uses this right and trades at the strike price.`, F),
      { ...f1('p-worse-both', 'D1', '', w, fw), wrong: undefined, over: { D1: pick(a, 1), D3: pick(b, 1) } },
      { ...f1('p-worse-b', 'D3', '', `Here the firm ${act}s at the strike price, although the market price is ${bet}. An option is a right, not a duty. At the ${good} market price the firm does not use it and trades in the market.`, F), wrong: undefined, over: { D1: pick(a, 1), D3: pick(b, 1) } },
      f1('p-strike-b', 'D3', `=${k}`, `Here the firm ${act}s at the strike price, although the market price is ${bet}. An option is a right, not a duty. At the ${good} market price the firm does not use it and trades in the market.`, F),
      f1('p-gain', 'D1', `=${gapA}`, 'This is only the gap between the strike price and the market price, so what the option brings in. This step needs the price at which the firm trades one unit.', F),
      f1('p-gain-b', 'D3', `=${gapB}`, 'This is only the gap between the strike price and the market price. This step needs the price at which the firm trades one unit.', F),
      f1('p-payoff-b', 'D3', put ? `=MAX(${k}-${b},0)` : `=MAX(${b}-${k},0)`, `This is only the payoff of the option, and it is zero here because the option is not used. The firm still ${act}s the goods, at the market price.`, F),
      f1('p-average', 'D1', `=(${k}+${a})/2`, `You took the average of the strike price and the market price. The firm ${act}s everything at one price, the ${bet} one.`, F),
      f1('p-average-b', 'D3', `=(${k}+${b})/2`, `You took the average of the strike price and the market price. The firm ${act}s everything at one price, the ${bet} one.`, F),
      f1('p-other', 'D1', `=${b}`, `You used the ${good} market price in the case with the ${bad} price. Each case has its own market price.`, F),
      f1('p-other-b', 'D3', `=${a}`, `You used the ${bad} market price in the case with the ${good} price. Each case has its own market price.`, F),
      f1('p-strike-gain', 'D1', put ? `=${k}+${gapA}` : `=${k}-${gapA}`, 'You used the strike price and also counted the gain on the option. The gain is already in the strike price: it is the reason why the firm does not trade at the market price.', F),
      f1('p-market-turned', 'D1', put ? `=${a}-${gapA}` : `=${a}+${gapA}`, `You counted the gap between the strike price and the market price in the wrong direction. The option helps the firm, so the price it gets to is the strike price, not one further away.`, F),
      f1('p-gain-on-b', 'D3', put ? `=${b}+${gapB}` : `=${b}-${gapB}`, 'You counted a gain on the option on top of the market price. The option is not used in this case, so it brings nothing.', F),
      f1('p-prem-as-price', 'D1', `=${pr}`, 'You used the premium as the price. The premium is only what the option costs. This step needs the price at which the firm trades one unit.', F),
      f1('p-all-units', 'D1', `=${k}*${q}`, 'You already multiplied by the quantity. This step is the price for ONE unit. The quantity comes in only at the end, for the total.', F),
      { alt: { K9: `=${pr}`, D2: `=D1${put ? '-' : '+'}K9`, D4: `=D3${put ? '-' : '+'}K9` }, names: { K9: 'Cost of the option for one unit: the premium, as given' }, lib: [
        ['pct-strike', `${k}*${pr}/100`, 'You read the premium as a percentage of the strike price. It is an amount of money for each unit.'], ['pct', `${pr}/100`, 'You divided the premium by 100, as if it was a percentage. It is an amount of money for each unit.'], ['all', `${pr}*${q}`, 'You multiplied the premium by the quantity. The prices in this step are for ONE unit, so the premium must be for one unit too.'], ['per', `${pr}/${q}`, 'You divided the premium by the quantity. It already is the price for one unit.'],
        ['half', `${pr}/2`, 'You took only half of the premium. It is not a yearly cost, and it is paid once, in full.'], ['twice', `${pr}*2`, 'You counted the premium twice. The firm buys one option for each unit and pays for it once.'], ['six', `${pr}*6`, 'You multiplied the premium by the six months. It is paid only once.'], ['month', `${pr}/6`, 'You divided the premium by the six months. It is paid once, in full.'], ['none', '0', 'You counted no premium. The firm paid it at the start, so it counts in every case, also when the option is not used.'],
      ].map(([id, w, why]) => f1(`k9-${id}`, 'K9', `=${w}`, why, 'Use the premium per unit exactly as the question gives it.')) },
      f1('p-all-units-b', 'D3', `=${b}*${q}`, 'You already multiplied by the quantity. This step is the price for ONE unit.', F),
    ];
  },
  'option-profit': (ex, d) => {
    const call = /call option/i.test(ex.text), sh = d.at(/Shares per contract/), K = d.at(/Strike/), pr = d.at(/Premium/), S = d.at(/Share price at expiry/), F = call ? 'MAX(share price minus strike price, 0).' : 'MAX(strike price minus share price, 0).';
    const x = call ? S : K, y = call ? K : S, side = call ? 'A call is the right to BUY at the strike price. It brings money when the share price is ABOVE the strike price.' : 'A put is the right to SELL at the strike price. It brings money when the share price is BELOW the strike price.';
    return [
      f1('pay-turned', 'D1', `=${y}-${x}`, `You subtracted the two prices the wrong way round. ${side}`, F), f1('pay-turned-max', 'D1', `=MAX(${y}-${x},0)`, `You used the rule of the other kind of option. ${side}`, F),
      f1('pay-no-floor', 'D1', `=${x}-${y}`, 'You let the payoff go below zero. An option is a right: when using it would cost money, the buyer does not use it, and the payoff is 0.', F),
      f1('pay-break-even', 'D1', `=MAX(${x}-${y}-${pr},0)`, 'You took the premium off inside the MAX. The premium is paid in every case, so it must come off after the MAX. Inside it, a loss can never show.', 'First the payoff with MAX, then subtract the premium.'),
      f1('pay-plus-prem', 'D1', `=MAX(${x}-${y},0)+${pr}`, 'You added the premium to the payoff. The buyer pays the premium, so it is no part of the money that comes in.', F),
      f1('pay-pct', 'D1', `=${x}/${y}-1`, 'You worked out the gap in percent. The payoff for one share is an amount of money.', F), f1('pay-average', 'D1', `=(${x}-${y})/2`, 'You took only half of the gap between the two prices. The option pays the whole gap.', F),
      f1('pay-sum', 'D1', `=${x}+${y}`, 'You added the two prices. The payoff is only the gap between them.', F), f1('pay-prem', 'D1', `=${pr}`, 'You used the premium as the payoff. The premium is what the option costs. The payoff is what it brings at the end.', F),
      f1('pay-contract', 'D1', `=MAX(${x}-${y},0)*${sh}`, 'You already multiplied by the shares in a contract. This step is the payoff for ONE share, because the premium is for one share too.', 'Take the premium off first, then multiply.'),
    ];
  },
  'swap': (ex, d, ref) => {
    const g = (c) => /^=([A-Z]\d+)-([A-Z]\d+)$/.exec(ref.cells[c]) || [], [, XB, XA] = g('D1'), [, LB, LA] = g('D2'); if (!XB || !LB) return [];
    const gap = (step, b, a, ob, oa, n, o) => { const F = `Take the ${n} rate of the firm with the higher ${n} rate, minus the ${n} rate of the other firm.`, W = `This step compares the two firms in ONE market: how much more does the weaker firm pay for ${n === 'fixed' ? 'a fixed' : 'a floating'} rate?`; return [
      f1(`gap-${n}-turned`, step, `=${a}-${b}`, `You subtracted the two ${n} rates the wrong way round, so the gap is negative. ${W}`, F), f1(`gap-${n}-sum`, step, `=${a}+${b}`, `You added the two ${n} rates. ${W} So the rates are subtracted.`, F),
      f1(`gap-${n}-own-b`, step, `=${b}-${ob}`, `You compared the fixed and the floating rate of the same firm. ${W}`, F), f1(`gap-${n}-own-a`, step, `=${a}-${oa}`, `You compared the fixed and the floating rate of the same firm. ${W}`, F),
      f1(`gap-${n}-cross`, step, `=${b}-${oa}`, `You mixed a fixed rate with a floating rate. ${W} So both numbers come from the same column.`, F), f1(`gap-${n}-only-b`, step, `=${b}`, `You used the rate of one firm only. ${W}`, F), f1(`gap-${n}-only-a`, step, `=${a}`, `You used the rate of one firm only. ${W}`, F),
      f1(`gap-${n}-half`, step, `=(${b}-${a})/2`, `You already divided the gap by 2. The gain is shared between the firms only at the end, after the bank fee is taken off.`, F), f1(`gap-${n}-avg`, step, `=(${b}+${a})/2`, `You took the average of the two ${n} rates. ${W}`, F), f1(`gap-${n}-ratio`, step, `=${b}/${a}-1`, `You worked out the gap in percent of the other rate. The rates are already percentages, so simply subtract them.`, F)]; };
    return [...gap('D1', XB, XA, LB, LA, 'fixed'), ...gap('D2', LB, LA, XB, XA, 'floating')];
  },
  'synthetic-forward': (ex, d) => {
    const q = d.at(/Quantity/), K = d.at(/Strike price/), lo = d.at(/Low price/), hi = d.at(/High price/);
    const F = (p) => `MAX(${p} price minus strike price, 0) minus MAX(strike price minus ${p} price, 0).`, L = F('low'), H = F('high');
    const no = 'Your options pay nothing at the low price, as if an option could never lose money. That is only true for an option you BUY. The firm also SOLD a put. At a price below the strike price the buyer of the put uses it, and the firm must pay the gap: a negative payoff.';
    const P = (step, id, w, why, fix) => f1(`net-${id}`, step, `=${w}`, why, fix);
    const both = (step, p, o, s, F0) => [
      P(step, `${s}-plus`, `MAX(${p}-${K},0)+MAX(${K}-${p},0)`, 'Your options show a gain at the low price, but they should show a loss. The call the firm bought is not used, because the price is below the strike price. But the firm also SOLD a put. The buyer of the put uses it, and the firm must pay the gap. So the payoff needs a minus.', F0),
      P(step, `${s}-turned`, `${K}-${p}`, 'You turned both options round. The firm bought the call and sold the put, so it gains when the price is above the strike price and pays when it is below.', F0),
      P(step, `${s}-other`, `${o}-${K}`, 'You used the market price of the other case. Each case has its own price.', F0),
      P(step, `${s}-prices`, `${p}-${o}`, 'You compared the two market prices with each other. Only one of them happens, and it is compared with the strike price.', F0),
      P(step, `${s}-price`, p, 'You used the whole market price as the payoff. The payoff of an option is only the gap between the market price and the strike price.', F0),
      P(step, `${s}-strike`, K, 'You used the whole strike price as the payoff. The payoff of an option is only the gap between the market price and the strike price.', F0),
      P(step, `${s}-pct`, `${p}/${K}-1`, 'You worked out the change in percent. The payoff for one unit is an amount of money: market price compared with strike price.', F0),
      P(step, `${s}-twice`, `2*(${p}-${K})`, 'You counted the gap twice because there are two options. Only one of them is used at a time: the call when the price is above the strike price, the put when it is below.', F0),
      P(step, `${s}-half`, `(${p}-${K})/2`, 'You took only half of the gap because there are two options. Each option is for the full quantity, and one of them pays the whole gap.', F0)];
    return [
      P('G1', 'lo-call-only', 'D1', no, 'Count the sold put with a minus: minus MAX(strike price minus low price, 0). The bought call brings 0 here, so nothing changes when it stays in your formula.'), ...both('G1', lo, hi, 'lo', L),
      P('G2', 'hi-put-only', 'D5', 'Your options bring nothing at the high price. The sold put is not used there, that is right. But the firm also BOUGHT a call. Above the strike price it uses the call and gains the gap: high price minus strike price.', H), ...both('G2', hi, lo, 'hi', H),
      ...['low-nothing', 'low-put-missing', 'lx-no-put', 'low-put-other-price'].map((id) => ({ patch: id, why: no, fix: 'Count the sold put with a minus: minus MAX(strike price minus low price, 0). Then multiply by the quantity.' })),
      f1('high-divided', 'D6', `=${q}/(D4+D5)`, 'You divided the quantity by the payoff for one unit. Every unit brings the same payoff, so you multiply.', 'Payoff for one unit times the quantity.'),
      f1('low-divided', 'D3', `=${q}/(D1+D2)`, 'You divided the quantity by the payoff for one unit. Every unit has the same payoff, so you multiply.', 'Payoff for one unit times the quantity.'),
    ];
  },
};
Object.entries(more5).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...g(ex, d, ref).filter(Boolean), ...(f ? f(ex, d, ref) : [])]; });
// ---- round 6 ----
const more6 = {
  'futures': (ex, d) => {
    const n = d.at(/^Contracts$/), size = d.at(/Contract size/), P0 = d.at(/Price at start/), p1 = d.at(/^Day 1$/), p2 = d.at(/^Day 2$/), p3 = d.at(/^Day 3$/), v = (c) => parseFloat(String(d.raw[c]).replace(/,/g, '')), U = v(n) * v(size), P = [P0, p1, p2, p3];
    const short = /sells/.test(ex.text), dir = (x, y) => (short ? `${x}-${y}` : `${y}-${x}`), side = short ? 'A seller gains when the price falls: price of the day before minus price of the day.' : 'A buyer gains when the price rises: price of the day minus price of the day before.';
    const FT = 'Total = money of day 1 + day 2 + day 3.', FU = 'Money of one day = price change × contract size × number of contracts.', no = [1, 2, 3], x = (i) => dir(P[i - 1], P[i]), y = (i) => dir(P[i], P[i - 1]);
    const rows = (u) => ({ ...Object.fromEntries(no.map((i) => ['E' + i, `=${x(i)}`])), ...Object.fromEntries(no.map((i) => ['F' + i, `=E${i}*${u}`])), D1: '=F2', D2: '=F1+F2+F3' }), names = { ...Object.fromEntries(no.map((i) => ['E' + i, `Price change of day ${i}, with a plus when it is a gain`])), ...Object.fromEntries(no.map((i) => ['F' + i, `Money of day ${i}: price change times all the units`])) };
    const rnd = no.flatMap((i) => [0, 1].flatMap((k) => { const t = (short ? -1 : 1) * (v(P[i]) - v(P[i - 1])), r = +t.toFixed(k); return Math.abs(r - t) > 1e-9 && r !== 0 ? [f1(`r6-round-${i}-${k}`, 'E' + i, `=${r}`, `The price change of day ${i} is a rounded number. It is multiplied by thousands of units, so a small rounding gives a big error in money.`, 'Let Excel subtract the two prices and keep all decimals.')] : []; }));
    const lib = [...rnd, ...no.flatMap((i) => [f1(`r6-turn-${i}`, 'E' + i, `=${y(i)}`, `You subtracted the wrong way round on day ${i}. ${side}`, side), f1(`r6-full-${i}`, 'E' + i, `=${P[i]}`, `This is the whole price of day ${i}. Only the CHANGE since the day before is paid.`, side), ...(i > 1 ? [f1(`r6-start-${i}`, 'E' + i, `=${dir(P0, P[i])}`, `You compared the price of day ${i} with the price at the start. The account is settled every day, so compare it with the day before.`, side)] : [])]),
      f1('r6-two', 'D2', '=F1+F2', 'Day 3 is missing. The total after day 3 has the money of all three days.', FT), f1('r6-no-one', 'D2', '=F2+F3', 'Day 1 is missing. On day 1 the price already moved away from the price at the start, and that money was paid too.', FT), f1('r6-only3', 'D2', '=F3', 'This is only the money of day 3. A futures account is settled every day, so the total is the money of day 1, day 2 and day 3 added together.', FT), f1('r6-avg', 'D2', '=(F1+F2+F3)/3', 'You took the average of the three days. The question asks for the total, so add them.', FT), f1('r6-minus', 'D2', '=-(F1+F2+F3)', `The sign is wrong. ${side}`, FT)];
    const direct = { D1: `=(${x(2)})*${U}`, D2: `=(${dir(P0, p3)})*${U}` }, un = (id, s, u, w) => f1(id, s, `=(${s === 'D1' ? x(2) : dir(P0, p3)})*${u}`, w, FU), z = 'You typed the number of units by hand, and it is ten times too small. A zero is missing. All the units together are contracts × contract size.', z2 = 'You typed the number of units by hand, and it is ten times too big. All the units together are contracts × contract size.';
    const dl = ['D1', 'D2'].flatMap((s) => { const [a, b] = s === 'D1' ? [p1, p2] : [P0, p3]; return [un(`u6-small-${s}`, s, U / 10, z), un(`u6-big-${s}`, s, U * 10, z2), f1(`u6-turn-${s}`, s, `=(${dir(b, a)})*${U}`, `You subtracted the wrong way round, so the sign is wrong. ${short ? 'A seller gains when the price falls: earlier price minus later price.' : 'A buyer gains when the price rises: later price minus earlier price.'}`, FU)]; });
    dl.push(f1('u6-d1-start', 'D1', `=(${dir(P0, p2)})*${U}`, 'You compared the price of day 2 with the price at the start. The account is settled every day, so on day 2 only the change since day 1 is paid.', FU), f1('u6-d1-one', 'D1', `=(${x(1)})*${U}`, 'This is the money of day 1. The question asks for day 2.', FU), f1('u6-d2-three', 'D2', `=(${x(3)})*${U}`, 'This is only the money of day 3. The total has the change from the start to day 3.', FT), f1('u6-d2-no1', 'D2', `=(${dir(p1, p3)})*${U}`, 'You counted from the price of day 1, so the money of day 1 is missing. Start with the price at the start.', FT));
    const nm = (o, l, w) => ({ alt: o, names: w, lib: l });
    // the changes of day 2 and 3 in their own cells, day 1 left out
    const two = { E2: `=${x(2)}`, E3: `=${x(3)}`, E1: `=${x(1)}`, D1: `=E2*${U}`, D2: `=(E1+E2+E3)*${U}` }, tl = [...lib.filter((e) => /^E/.test(e.step)), f1('t6-no-one', 'D2', `=(E2+E3)*${U}`, 'Day 1 is missing. On day 1 the price already moved away from the price at the start, and that money was paid too.', FT), f1('t6-two', 'D2', `=(E1+E2)*${U}`, 'Day 3 is missing. The total after day 3 has the changes of all three days.', FT)];
    const N = `${size}*${n}`, tw = (u) => { const w = (o) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, String(f).split(String(U)).join(u)])); return nm(w(two), tl.map((e) => ({ ...e, wrong: undefined, over: w(e.over || { [e.step]: e.wrong }) })), names); };
    // (first with the cells of the question, then with all the units typed as one number: the fix must not show a typed number that the student never used)
    return [nm(rows(N), lib, names), tw(N), nm(rows(U), lib, names), nm(direct, dl, {}), nm(two, tl, names)];
  },
  'forward-hedge': (ex, d) => {
    const a = d.at(/^Amount/), f = d.at(/^Forward rate/), m = d.at(/^Exchange rate/);
    return [f1('d6-over-market', 'D3', `=(${m}-${f})*${a}/${m}`, 'You divided by the exchange rate at the end. The difference between the two rates × the amount already gives DKK, so nothing more is divided.', 'Gain = cost without the forward − cost with the forward.')];
  },
  'synthetic-forward': (ex, d) => {
    const lo = d.at(/Low price/), hi = d.at(/High price/), w = 'You used only the market price. The firm buys the copper at the market price, but the two options bring in money too, and at a low price they cost money. Both together give the real cost.', F = 'Real cost per tonne = market price − option payoff per tonne.';
    return [f1('c6-market', 'D7', `=${lo}`, w.replace('the copper', 'the goods'), F), f1('c6-market-hi', 'D7', `=${hi}`, w.replace('the copper', 'the goods'), F)];
  },
  'swap': (ex, d, ref) => {
    const fee = d.at(/Bank fee/), F = 'Total gain = gap between the fixed rates − gap between the floating margins.';
    return [f1('g6-plus-fee', 'D3', `=D1-D2+${fee}`, 'You added the bank fee to the gain. The fee does not make the gain bigger. The bank takes it out of the gain in the next step.', F), f1('g6-sum-fee', 'D3', `=D1+D2+${fee}`, 'You added the two gaps and the bank fee. The gain is the DIFFERENCE between the two gaps, and the bank takes its fee out of it later.', F), f1('g6-sum-less', 'D3', `=D1+D2-${fee}`, 'You added the two gaps. The gain is the DIFFERENCE between them. The bank fee comes off only in the next step.', F)];
  },
};
// ---- round 7: without a hedge, the rate used in a cell of its own ----
more6['forward-hedge'] = ((f6) => (ex, d) => {
  const a = d.at(/^Amount/), f = d.at(/^Forward rate/), m = d.at(/^Exchange rate/), F = 'Without the forward: use the exchange rate in three months.', o = (i, w, why) => f1('k7-' + i, 'K1', `=${w}`, why, F), t = 'Without the forward the firm simply pays the exchange rate of that day.';
  return [...f6(ex, d), { alt: { K1: `=${m}`, D2: `=${a}*K1` }, names: { K1: 'Rate without a hedge: the exchange rate in three months' }, lib: [o('average', `(${f}+${m})/2`, `You took the average of the forward rate and the exchange rate in three months. ${t} The forward rate only counts when the firm has a forward contract.`), o('forward', f, `You used the forward rate. ${t}`), o('gap', `${m}-${f}`, `You used the difference between the two rates. ${t}`), o('gap-turned', `${f}-${m}`, `You used the difference between the two rates. ${t}`), o('sum', `${f}+${m}`, `You added the two rates. ${t}`)] }];
})(more6['forward-hedge']);
Object.entries(more6).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...g(ex, d, ref).filter(Boolean), ...(f ? f(ex, d, ref) : [])]; });
// ---- round 8 ----
// the cost for one unit worked out from the total payoff at the high price: then a wrong total is the mistake, and not the cost
{ const f = more2['synthetic-forward']; more2['synthetic-forward'] = (ex, d, ref) => { const q = d.at(/^Quantity/), K = d.at(/^Strike/), hi = d.at(/^High price/), F = 'Total payoff = (MAX(high price − strike price, 0) − MAX(strike price − high price, 0)) × quantity.';
  return [...(f ? f(ex, d, ref) : []), { alt: { ...ref.cells, D7: `=${hi}-D6/${q}` }, names: { D7: 'Effective cost for one unit: the high price minus the option payoff for one unit' }, lib: [e1('h8-turned', 'D6', `=(${K}-${hi})*${q}`, 'At the high price your options show a loss, but they should show a gain. The firm BOUGHT the call. When the price ends above the strike price, the call pays the firm the difference.', F)] }]; }; }
{ const f = more2['hedge-with-options']; more2['hedge-with-options'] = (ex, d, ref) => [f1('h8-plus-b', 'D4', `=${d.at(/^High price/)}+${d.at(/^Premium/)}`, 'You added the premium. The firm PAID it when it bought the put, also when it does not use the put later. So it makes the price that the firm gets smaller.', 'Net price = market price − premium.'), ...(f ? f(ex, d, ref) : [])]; }
// ---- round 9: these come first ----
const NINE_IN = (nine, all) => Object.fromEntries(Object.entries(all).map(([id, f]) => [id, !nine[id] ? f : (ex, d, ref) => { const L = f(ex, d, ref); let N = []; try { N = nine[id](ex, d, ref, L).filter(Boolean); } catch (x) { if (globalThis.__XP_STRICT) throw x; N = []; } return [...N, ...L]; }]));
const NINE = {
  'forward-hedge': (ex, d) => { const a = d.at(/^Amount/), f = d.at(/^Forward rate/), m = d.at(/^Exchange rate/), low = parseFloat(d.raw[m]) < parseFloat(d.raw[f]);
    return [e1('n9-wrong-way', 'D2', `=${a}*(${f}+(${f}-${m}))`, `You went from the forward rate in the wrong direction. The exchange rate in three months is ${low ? 'LOWER' : 'HIGHER'} than the forward rate, and it stands in the question. So you do not have to work it out.`, 'Without the forward: amount × exchange rate in three months.')]; },
  // the money of each day in a cell of its own
  'futures': (ex, d, ref) => { const c = d.at(/^Contracts/), z = d.at(/^Contract size/), P = [d.at(/^Price at start/), d.at(/^Day 1/), d.at(/^Day 2/), d.at(/^Day 3/)], sell = String(ref.cells.D1).startsWith(`=(${P[1]}-`), g = (i) => (sell ? `(${P[i - 1]}-${P[i]})` : `(${P[i]}-${P[i - 1]})`), K = ['K1', 'K2', 'K3'];
    const F = 'Add the money of all three days: day 1, day 2 and day 3.', o = (i, w, why) => ({ ...e1('n9-' + i, 'D2', '=' + w, why, F) });
    const lay = { alt: { ...Object.fromEntries(K.map((k, i) => [k, `=${g(i + 1)}*${z}*${c}`])), D1: '=K2', D2: '=K1+K2+K3' }, names: Object.fromEntries(K.map((k, i) => [k, `Money added or taken on day ${i + 1}: the price change of this day, times contract size, times contracts`])), lib: [
      o('only3', 'K3', 'You gave only the money of day 3. The account is settled every day, so the money of day 1 and day 2 counts too.'), o('no1', 'K2+K3', 'The money of day 1 is missing. The total starts on the first day.'), o('no3', 'K1+K2', 'The money of day 3 is missing. The question asks for the total AFTER day 3.'), o('avg', '(K1+K2+K3)/3', 'You took the average of the three days. The total is the sum of the three days.')] }; return [lay]; },
};
// ==== round 11 (see last.js) ====
const ELEVEN = {
  // every day in a row of its own: the slip is in the column of changes
  'futures': (ex, d, ref) => {
    const c = d.at(/^Contracts/), z = d.at(/^Contract size/), P = [d.at(/^Price at start/), d.at(/^Day 1/), d.at(/^Day 2/), d.at(/^Day 3/)], sell = String(ref.cells.D1).startsWith(`=(${P[1]}-`), g = (i, j, t) => ((sell ? !t : t) ? `=${P[i]}-${P[j]}` : `=${P[j]}-${P[i]}`), who = sell ? 'seller gains when the price FALLS' : 'buyer gains when the price RISES', F = `A ${who}: ${sell ? 'price of the day before − price of the day' : 'price of the day − price of the day before'}.`;
    return [{ alt: { E1: g(0, 1), E2: g(1, 2), E3: g(2, 3), D1: `=E2*${z}*${c}`, D2: `=(E1+E2+E3)*${z}*${c}` }, names: { E1: 'Price change of day 1, with a plus when it is a gain', E2: 'Price change of day 2, with a plus when it is a gain', E3: 'Price change of day 3, with a plus when it is a gain' }, lib: [
      e11('rows-from-start', 'E3', { E2: g(0, 2), E3: g(0, 3) }, 'You compared every day with the price at the START. When you add the days, the first changes are then counted again and again. Each day only brings the change since the day before.', F),
      e11('rows-turned', 'E3', { E1: g(0, 1, 1), E2: g(1, 2, 1), E3: g(2, 3, 1) }, `All your price changes have the wrong sign. A ${who}. So you subtracted the two prices the wrong way round.`, F),
      e11('row3-from-start', 'E3', g(0, 3), 'You compared day 3 with the price at the START. When you add the days, the changes of day 1 and day 2 are then counted twice. Each day only brings the change since the day before.', F),
    ] }];
  },
  'hedge-with-options': (ex, d) => {
    const k = d.at(/Strike price/), pr = d.at(/Premium per unit/), lo = d.at(/Low price/), hi = d.at(/High price/), put = /put options/.test(ex.text), a = put ? lo : hi, b = put ? hi : lo, act = put ? 'sell' : 'buy', sg = put ? '-' : '+', n = '=1.7390851332', F = put ? 'Take the larger of the strike price and the market price.' : 'Take the smaller of the strike price and the market price.';
    const pay = (x, w) => (put !== !!w ? `=MAX(${k}-${x},0)` : `=MAX(${x}-${k},0)`), FP = put ? 'What the put brings = MAX(strike price − market price, 0).' : 'What the call brings = MAX(market price − strike price, 0).';
    const turned = `You turned the two prices round. This is what a ${put ? 'call' : 'put'} brings. The firm owns a ${put ? 'put: the right to SELL at the strike price. It brings money when the market price is BELOW the strike price' : 'call: the right to BUY at the strike price. It brings money when the market price is ABOVE the strike price'}.`;
    return [
      { alt: { D1: n, D2: `=${put ? 'MAX' : 'MIN'}(${a},${k})${sg}${pr}` }, names: {}, lib: [e11('own-b-strike', 'D3', `=${k}`, `Here the firm ${act}s at the strike price, although the market price is ${put ? 'higher' : 'lower'}. An option is a right, not a duty. In this case the firm does not use the ${put ? 'put' : 'call'} and trades at the market price.`, F)] },
      { alt: { E1: pay(a), D2: `=${a}${put ? '+' : '-'}E1${sg}${pr}`, E2: pay(b), D4: `=${b}${put ? '+' : '-'}E2${sg}${pr}` }, names: { E1: `What the ${put ? 'put' : 'call'} brings for one unit at the ${put ? 'low' : 'high'} price`, E2: `What the ${put ? 'put' : 'call'} brings for one unit at the ${put ? 'high' : 'low'} price` }, lib: [e11('own-pay-turned', 'E1', pay(a, 1), turned, FP), e11('own-pay-turned-b', 'E2', pay(b, 1), turned, FP)] },
      e11('gap-on-top-b', 'D4', `=D3${sg}${pr}${put ? `-(${b}-${k})` : `+(${k}-${b})`}`, `One part is too much: the gap between the strike price and the market price. In this case the firm does not use the ${put ? 'put' : 'call'}, so the strike price plays no role. The firm trades at the market price and has only paid the premium.`, `Net price = market price ${put ? '−' : '+'} premium.`, { after: 1 }),
    ];
  },
  'swap': (ex, d) => {
    const fee = d.at(/^Bank fee/), F = 'Saving for each firm = half of the total gain − half of the bank fee.';
    return [{ alt: { E1: '=D3/2', E2: `=${fee}/2`, D4: '=E1-E2' }, names: { E1: 'Half of the total gain', E2: 'Half of the bank fee: the part that each firm pays' }, lib: [
      e11('own-fee-whole', 'E2', `=${fee}`, 'You let EACH firm pay the whole bank fee. Then the bank gets its fee twice. The two firms share the fee, so each pays half of it.', F),
      e11('own-gain-whole', 'E1', '=D3', 'You gave the whole gain to EACH firm. The two firms share the gain, so each gets half of it.', F),
    ] }];
  },
  'synthetic-forward': (ex, d) => {
    const K1 = d.at(/^Strike price/), Lo = d.at(/^Low price/), Hi = d.at(/^High price/), FU = 'Put that the firm SOLD: −MAX(strike price − market price, 0).', FL = 'Call that the firm BOUGHT: MAX(market price − strike price, 0).';
    const parts = [
      e11('own-put-plus', 'D2', `=MAX(${K1}-${Lo},0)`, 'This is what the BUYER of the put gets. The firm SOLD the put, so the firm must pay this money. It needs a minus.', FU),
      e11('own-put-hi-turned', 'D5', `=-MAX(${Hi}-${K1},0)`, 'You turned the two prices of the put round. A put is the right to sell at the strike price. Nobody uses it when the market price is higher. So at the high price the firm pays nothing on the put.', FU),
      e11('own-call-lo-turned', 'D1', `=MAX(${K1}-${Lo},0)`, 'You turned the two prices of the call round. A call is the right to buy at the strike price. Nobody uses it when the market price is lower. So at the low price the call brings nothing.', FL),
      e11('own-call-minus', 'D4', `=-MAX(${Hi}-${K1},0)`, 'You put a minus in front of the call. The firm BOUGHT the call, so it GETS this money.', FL),
    ];
    const lo = d.at(/^Low price/), hi = d.at(/^High price/), F = 'Cost per unit = market price − what the options pay per unit.', w = 'You added what the options pay to the market price. Money that you GET makes the cost lower, so it is taken off. When the options cost you money, their number is below zero, and taking it off makes the cost higher.';
    return [...parts, e11('cost-plus-low', 'D7', `=${lo}+G1`, w, F), e11('cost-plus-high', 'D7', `=${hi}+G2`, w, F)];
  },
};
// ---- round 12 ----
before(ELEVEN, {
  // the total payoff of all the shares in a cell of its own
  'option-profit': (ex, d) => {
    const c = d.at(/^Contracts/), n = d.at(/^Shares per contract/), p = d.at(/^Premium per share/), F = 'Total profit = total payoff − premium per share × all the shares.';
    const one = 'You took off the premium of only ONE share. But the payoff in your number is for ALL the shares, and the premium is paid for every share too.';
    return [{ drop: /^premium-not-scaled$/, has: /-[A-Z]\d+$/ }, { alt: { E71: `=D1*${c}*${n}`, D2: `=E71-${p}*${c}*${n}` }, names: { E71: 'Total payoff: the payoff for one share times all the shares' }, lib: [
      e11('total-one-premium', 'D2', `=E71-${p}`, one, F), e11('total-no-premium', 'D2', '=E71', 'You left out the premium. This is only what the options pay at the end. The buyer also PAID the premium at the start, for every share, so it must be taken off.', F),
      e11('total-one-contract', 'D2', `=E71-${p}*${n}`, 'You took off the premium of only ONE contract. The premium is paid for every share in ALL the contracts.', F), e11('total-only-contracts', 'D2', `=E71-${p}*${c}`, 'You multiplied the premium only by the number of contracts. One contract has many shares, and the premium is paid for every share.', F),
      e11('total-plus-premium', 'D2', `=E71+${p}*${c}*${n}`, 'You added the premium. The buyer PAYS the premium, so it is taken off.', F)] },
      { alt: { E72: `=${c}*${n}`, D2: '=(D1-' + p + ')*E72' }, names: { E72: 'Number of shares in all contracts: contracts times shares per contract' }, lib: [e11('all-one-premium', 'D2', `=D1*E72-${p}`, `${one} Take the premium off for each share first, in brackets, and then multiply.`, 'Total profit = (payoff for one share − premium for one share) × all the shares.')] }];
  },
  // the gap to the strike price counted in both options: most often one of them has no MAX
  'synthetic-forward': (ex, d) => {
    const K = d.at(/^Strike price/), lo = d.at(/^Low price/), hi = d.at(/^High price/), q = d.at(/^Quantity/), F = 'Total payoff = (MAX(market price − strike price, 0) − MAX(strike price − market price, 0)) × quantity.', pay = (x) => `=(MAX(${x}-${K},0)-MAX(${K}-${x},0))*${q}`;
    const low = 'Your loss at the low price is twice as big as it should be: the gap between the strike price and the market price is counted two times. Look at your call first. Does it have MAX(…, 0)? Nobody uses a call when the market price is below the strike price, so here the call must bring 0. Without MAX it shows the same loss as the put. If your call is 0 already, you counted the put itself two times.';
    const high = 'Your gain at the high price is twice as big as it should be: the gap between the market price and the strike price is counted two times. Look at your put first. Does it have MAX(…, 0)? Nobody uses a put when the market price is above the strike price, so here the put must be 0. Without MAX it shows the same gain as the call. If your put is 0 already, you counted the call itself two times.';
    return [{ drop: /^low-put-twice$/ }, e11('low-two-times', 'D3', `=2*(${lo}-${K})*${q}`, low, F, { raw: pay(lo) }), e11('high-two-times', 'D6', `=2*(${hi}-${K})*${q}`, high, F, { raw: pay(hi) })];
  },
});
export default last(NINE_IN(NINE, extend(lib, more, more2)), ELEVEN);
