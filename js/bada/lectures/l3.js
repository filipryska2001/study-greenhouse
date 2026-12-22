// Topic 3: the value of information.
import { n, s, p, ps } from '../../core.js';
import { person, table } from '../../lectures/h.js';
import { K, S, choose, pick, quiz, topic, tree, firm } from '../kit.js';

const recap = `
<h3>What is it worth to know more?</h3>
<div class="formulas">
  <div>Before a big decision you can often buy information: a market study, a test, an expert. The question is always the same: <b>how much is it worth paying?</b></div>
  <div>Information only has value if it can <b>change what you do</b>. If you would launch the product anyway, a study is a waste of money.</div>
</div>
<h3>EVPI: the value of a crystal ball</h3>
<div class="formulas">
  <div><b>Perfect information</b> tells you for sure what will happen, <b>before</b> you decide. Then you always pick the best decision for that case.</div>
  <div><b>EMV</b> (expected monetary value) is the average payoff from Topic 2: probability × payoff, added up. <b>EV</b> (expected value) also means an average. <b>EVPI</b> = expected value of perfect information. A <b>state</b> is something that can happen, such as rain or sun. The sign <b>Σ</b> means “add up for all states”.</div>
  <div class="fx">EV with perfect information = Σ probability × best payoff in that state</div>
  <div class="fx">EVPI = EV with perfect information − best EMV without information</div>
  <div>EVPI is the <b>most</b> any information can be worth. Never pay more than this for a study.</div>
</div>
<h3>Small example</h3>
${table(['', 'Rain 40%', 'Sun 60%', 'EMV'], [['Umbrellas', 50, 10, 26], ['Ice cream', '−20', 60, 28], ['Best in this state', 50, 60, '']])}
<div class="formulas">
  <div>The profit depends on the weather. EMV of umbrellas: 0.4 × 50 + 0.6 × 10 = 26. EMV of ice cream: 0.4 × (−20) + 0.6 × 60 = 28.</div>
  <div>Without information you take ice cream, EMV 28. With a crystal ball you sell umbrellas when it rains (50) and ice cream when it is sunny (60): 0.4 × 50 + 0.6 × 60 = 56. EVPI = 56 − 28 = <b>28</b>.</div>
</div>
<h3>Real tests make mistakes: Bayes</h3>
<div class="formulas">
  <div>A real study only gives a <b>signal</b>, and it is sometimes wrong. <b>Prior</b> = the chance before the test. <b>Posterior</b> = the chance after you have seen the signal.</div>
  <div><b>P( )</b> means “the chance of”. <b>P(A if B)</b> means “the chance of A when you already know B”.</div>
  <div class="fx">P(signal) = Σ P(signal if state) × P(state)</div>
  <div class="fx">P(state if signal) = P(signal if state) × P(state) ÷ P(signal)</div>
  <div>Easy way: think of 1,000 cases. Say 300 markets are good, and the test says “good” for 80% of them: 240. Of the 700 bad markets it says “good” by mistake for 10%: 70. So “good” is said 310 times, and it is true 240 times: 240 ÷ 310 = <b>77%</b>.</div>
  <div>Is a state very <b>rare</b>, such as a rare disease? Then most “yes” signals can be mistakes, even with a good test. A small error in a very large group is still many cases.</div>
</div>
<h3>EVSI: the value of a real test</h3>
<div class="formulas">
  <div><b>1.</b> For each signal, use the posterior chances to work out the EMV of each decision. Keep the best one.<br><b>2.</b> Average these over the signals, with the chance of each signal. This is the EV with the test.</div>
  <div><b>EVSI</b> = expected value of sample information. A “sample” is a small look at the world, such as a test or a survey.</div>
  <div class="fx">EVSI = EV with the test (if it were free) − best EMV without it</div>
  <div>Pay for the test only if its price is below EVSI. <b>Efficiency</b> = EVSI ÷ EVPI: how close the test is to a crystal ball. EVSI is never larger than EVPI, so efficiency is never above 100%.</div>
  <div><b>Example</b> with the 1,000 markets above. A launch earns 100 in a good market and loses 50 in a bad one. Not launching gives 0.</div>
  <div>Without the test: 0.3 × 100 − 0.7 × 50 = −5. That is below 0, so do not launch. The best EMV is 0.</div>
  <div>The test says “good” (chance 31%): the EMV of launching is 240 ÷ 310 × 100 − 70 ÷ 310 × 50 = 66.1. That is above 0, so launch. The test says “bad” (chance 69%): only 60 of these 690 markets are good, so the EMV is below 0. Do not launch, and get 0.</div>
  <div>EV with the test = 0.31 × 66.1 + 0.69 × 0 = 20.5. EVSI = 20.5 − 0 = <b>20.5</b>. EVPI = 0.3 × 100 − 0 = 30. Efficiency = 20.5 ÷ 30 = <b>68%</b>.</div>
  <div>Shortcut: you win 100 in 24% of all cases (good, and “good”) and lose 50 in 7% (bad, but “good”). 0.24 × 100 − 0.07 × 50 = 20.5. It is the same number, because P(signal) is first divided away and then multiplied back.</div>
</div>
${tree({ d: '', kids: [['buy test', { c: '', best: 1, kids: [['says good', { d: '', kids: [['launch', { e: 'P(good if “good”)' }], ['stop', { e: '0' }]] }], ['says bad', { d: '', kids: [['launch', { e: 'P(good if “bad”)' }], ['stop', { e: '0' }]] }]] }], ['no test', { e: 'best EMV without it' }]] }, 560)}
<p class="tip">EVPI and EVSI can never be negative. If you get a minus, you probably compared with the wrong EMV. Always subtract the <b>best</b> EMV without information.</p>`;

const evpi = {
  id: 'evpi', title: 'EVPI: the value of knowing for sure', ch: 'Perfect information',
  gen(r) {
    const f = firm(r), p1 = r.step(0.2, 0.4, 0.05), p3 = r.step(0.2, 0.4, 0.05), p2 = +(1 - p1 - p3).toFixed(2);
    const A = [r.step(10, 25, 5), r.step(30, 40, 5), r.step(42, 50, 4)], Bb = [-r.step(5, 25, 5), r.step(45, 60, 5), r.step(65, 85, 5)], C = [-r.step(40, 70, 5), r.step(20, 40, 5), r.step(110, 160, 10)], nm = ['Rent 1 boat', 'Rent 2 boats', 'Rent 4 boats'];
    return {
      text: `<p>${f} wants to offer boat trips. The boats must be rented before the summer, when nobody knows how many tourists will come. The profits are (1,000 DKK):</p>${table(['', 'Few tourists', 'Normal', 'Many tourists'], [['Probability', ps(p1), ps(p2), ps(p3)], ...[A, Bb, C].map((x, i) => [nm[i], ...x])])}<p>What is the best EMV without more information? What would the firm earn on average if it always knew the summer in advance? What is the EVPI?</p>`,
      how: 'First do the normal EMV of each row and keep the best. Then imagine a crystal ball: in <b>each column</b> you would pick the best payoff. Average these best payoffs with the same probabilities.',
      vars: `Probabilities ${ps(p1)}, ${ps(p2)}, ${ps(p3)}. Without information you must choose <b>one row</b> for all summers. With perfect information you may choose <b>a new row for each column</b>.`,
      data: [['', 'Few', 'Normal', 'Many'], ['Probability', K('pr.1', p1), K('pr.2', p2), K('pr.3', p3)], ...[A, Bb, C].map((x, i) => [nm[i], ...x.map((v, j) => K(`${'abc'[i]}.${j + 1}`, v))])],
      steps: [
        ...nm.map((x, i) => S(`e${i + 1}`, `EMV: ${x.toLowerCase()}`, `SUMPRODUCT({pr},{${'abc'[i]}})`, 'payoffs times probabilities', 'n2')),
        S('best', 'Best EMV without information', 'MAX({e1}:{e3})', 'you must pick one row for all summers, so take the largest EMV', 'n2'),
        ...['few', 'normal', 'many'].map((x, j) => S(`m${j + 1}`, `Best payoff with ${x} tourists`, `MAX({a.${j + 1}}:{c.${j + 1}})`, 'the largest number in this column')),
        S('ev', 'EV with perfect information', '{pr.1}*{m1}+{pr.2}*{m2}+{pr.3}*{m3}', 'the best payoff of each column times its probability, added up', 'n2'),
        S('evpi', 'EVPI', '{ev}-{best}', 'what knowing for sure adds', 'n2'),
      ],
      answers: [{ label: 'Best EMV without information (1,000 DKK)', of: 'best' }, { label: 'EV with perfect information (1,000 DKK)', of: 'ev', how: 'Go down each column and find its best payoff. Then take the average of those three with the probabilities.' }, { label: 'EVPI (1,000 DKK)', of: 'evpi', how: 'What does the crystal ball add to the best you can do alone?' }],
      slips: [
        { at: 'best', wrong: 'AVERAGE({e1}:{e3})', why: 'You took the average of the three EMVs.', fix: 'You choose the best row, so take the largest EMV.' },
        { at: 'ev', wrong: 'MAX({m1}:{m3})', why: 'You took the best number in the whole table.', fix: 'You cannot choose the summer, you only know it. Average the three column winners with their probabilities.' },
        { at: 'ev', wrong: 'AVERAGE({m1}:{m3})', why: 'You gave the three summers the same weight.', fix: 'Use the probabilities as weights.' },
        { at: 'evpi', wrong: '{ev}', why: 'This is what you earn with the crystal ball, not what the ball is worth.', fix: 'Subtract the best EMV you can get without it.' },
        { at: 'evpi', wrong: '{ev}-MIN({e1}:{e3})', why: 'You compared with the worst decision.', fix: 'Without information you would take the best EMV, so subtract that one.' },
      ],
      check: (v) => new Set([v('e1'), v('e2'), v('e3')].map((x) => x.toFixed(1))).size === 3,
      meaning: (v) => `Without a forecast, the firm should ${nm[[v('e1'), v('e2'), v('e3')].indexOf(v('best'))].toLowerCase()}, because that has the best EMV. Even a perfect forecast is only worth ${s(v('evpi'), 2)} thousand DKK. If somebody asks more for a study, the firm should say no at once.`,
    };
  },
};

const bayes = {
  id: 'bayes', title: 'Can you trust the test? (Bayes)', ch: 'Imperfect information',
  gen(r) {
    const f = firm(r), pg = r.step(0.2, 0.5, 0.05), tp = r.step(0.7, 0.9, 0.05), fp = r.step(0.1, 0.3, 0.05);
    return {
      text: `<p>From experience, ${f} knows that ${ps(pg)} of its new snacks become a success. A taste panel gives each snack a thumbs up or a thumbs down before the launch. When a snack is a future success, the panel says thumbs up in ${ps(tp)} of the cases. When a snack is a future flop, the panel still says thumbs up in ${ps(fp)} of the cases.</p><p>How often does the panel say thumbs up? When it does, what is the chance of a success? And what is the chance of a success after a thumbs down?</p>`,
      how: 'Thumbs up can happen in two ways: the snack is good and the panel is right, or the snack is bad and the panel is wrong. Work out both, and add them. Then ask: which share of all thumbs up comes from good snacks?',
      vars: `P(success) = ${ps(pg)} (the prior) · P(flop) = ${ps(+(1 - pg).toFixed(2))} · P(up if success) = ${ps(tp)} · P(up if flop) = ${ps(fp)}`,
      data: [['Success, before the test', K('g', pg)], ['Thumbs up if success', K('t', tp)], ['Thumbs up if flop', K('u', fp)]],
      steps: [
        S('a', 'Success and thumbs up', '{g}*{t}', 'a good snack, and the panel sees it', 'p4'),
        S('b', 'Flop and thumbs up', '(1-{g})*{u}', 'a bad snack, but the panel is fooled', 'p4'),
        S('up', 'P(thumbs up)', '{a}+{b}', 'the two ways added', 'pct'),
        S('post', 'P(success if thumbs up)', '{a}/{up}', 'the share of the thumbs up that is right', 'pct'),
        S('post2', 'P(success if thumbs down)', '{g}*(1-{t})/(1-{up})', 'good snacks the panel missed, as a share of all thumbs down', 'pct'),
      ],
      answers: [{ label: 'P(thumbs up)', of: 'up', kind: 'pct' }, { label: 'P(success if thumbs up)', of: 'post', kind: 'pct', how: 'Take only the snacks with thumbs up. Which part of them are real successes?' }, { label: 'P(success if thumbs down)', of: 'post2', kind: 'pct', how: 'Now look at the thumbs down. A success gets it with chance 1 − P(up if success). Divide by the chance of a thumbs down.' }],
      slips: [
        { at: 'up', wrong: '{t}+{u}', why: 'You added the two test numbers without looking at how common good and bad snacks are.', fix: 'Multiply each one by the chance of its state first: success or flop.' },
        { at: 'up', wrong: '{a}', why: 'You only counted the good snacks.', fix: 'The panel also gives thumbs up to some flops. Add (1 − P(success)) × P(up if flop).' },
        { at: 'post', wrong: '{t}', why: 'This is the chance of thumbs up <b>if</b> it is a success. The question is the other way round.', fix: 'Divide “success and thumbs up” by all thumbs up.' },
        { at: 'post', wrong: '{a}', why: 'This is the chance that both happen: success and thumbs up.', fix: 'You already know the thumb is up, so divide by P(thumbs up).' },
        { at: 'post2', wrong: '1-{post}', why: 'This is the chance of a <b>flop after thumbs up</b>.', fix: 'Start again with the thumbs down: P(success) × (1 − P(up if success)), divided by P(thumbs down).' },
        { at: 'post2', wrong: '{g}*(1-{t})', why: 'This is the chance that both happen: success and thumbs down.', fix: 'Divide it by P(thumbs down) = 1 − P(thumbs up).' },
      ],
      meaning: (v) => `Before the test the chance was ${ps(pg)}. A thumbs up moves it to ${p(v('post'), 1)}, and a thumbs down to ${p(v('post2'), 1)}. The further these two are apart, the more the test tells you.`,
    };
  },
};

const evsi = {
  id: 'evsi', title: 'EVSI: is the market study worth its price?', ch: 'Imperfect information',
  gen(r) {
    const f = firm(r), pg = r.step(0.35, 0.6, 0.05), tp = r.step(0.75, 0.95, 0.05), fp = r.step(0.1, 0.3, 0.05), win = r.step(200, 600, 20), lose = r.step(150, 500, 10), fee = r.step(5, 60, 5);
    return {
      text: `<p>${f} can launch a new cooler bag or not. In a good market it earns ${n(win, 0)}. In a bad market it loses ${n(lose, 0)}. Not launching gives 0. The chance of a good market is ${ps(pg)}.</p><p>A market study costs ${fee}. In a good market it says “go” in ${ps(tp)} of the cases. In a bad market it says “go” in ${ps(fp)} of the cases. If it says “stop”, the firm will not launch. All money is in 1,000 DKK.</p><p>What is the best EMV without the study? What is the EV with the study, before you pay for it? What is the EVSI?</p>`,
      how: 'Without the study: launch if the EMV is above 0. With the study: you launch only when it says “go”. So you win when the market is good and it says “go”, and you lose when the market is bad and it still says “go”.',
      vars: `P(good) = ${ps(pg)} · “go” if good = ${ps(tp)} · “go” if bad = ${ps(fp)} · gain = ${n(win, 0)} · loss = ${n(lose, 0)} · price of the study = ${fee}`,
      data: [['Chance of a good market', K('g', pg)], ['Gain in a good market', K('w', win)], ['Loss in a bad market', K('l', lose)], ['Study says go, if good', K('t', tp)], ['Study says go, if bad', K('u', fp)], ['Price of the study', K('fee', fee)]],
      steps: [
        S('go0', 'EMV of launching now', '{g}*{w}-(1-{g})*{l}', 'chance of a good market times the gain, minus chance of a bad market times the loss. The chance of a bad market is 1 − the chance of a good one. The loss is typed without a minus, so you subtract it.', 'n2'),
        S('best', 'Best EMV without the study', 'MAX({go0},0)', 'you can always choose not to launch, which gives 0', 'n2'),
        S('pgo', 'P(study says go)', '{g}*{t}+(1-{g})*{u}', 'right “go” plus wrong “go”', 'pct'),
        S('post', 'P(good if go)', '{g}*{t}/{pgo}', 'Bayes: the share of “go” that is right', 'pct'),
        S('ego', 'EMV of launching after “go”', '{post}*{w}-(1-{post})*{l}', 'the same formula as in the first step, but with the new chance of a good market', 'n2'),
        S('ev', 'EV with the study', '{pgo}*MAX({ego},0)+(1-{pgo})*0', 'average over the two signals. “Go”: launch. “Stop”: do nothing and get 0. The chance of “stop” is 1 − P(go).', 'n2'),
        S('evsi', 'EVSI', '{ev}-{best}', 'what the study adds, before its price', 'n2'),
      ],
      // the study must be able to change the decision, and after "stop" it must really be right not to launch
      check: (v) => { const q = v('pgo'), bad = pg * (1 - tp) / (1 - q); return v('ego') > 5 && bad * win - (1 - bad) * lose < -5 && v('evsi') > 2 && Math.abs(v('evsi') - fee) > 1.5; },
      answers: [{ label: 'Best EMV without the study', of: 'best' }, { label: 'P(good if the study says “go”)', of: 'post', kind: 'pct', how: 'This is Bayes again. All “go” answers: right ones plus wrong ones. Which share is right?' }, { label: 'EV with the study (before its price)', of: 'ev', how: 'Work out the EMV of launching with the new chance. You only launch when the study says “go”, so multiply by P(go). After “stop” you get 0.' }, { label: 'EVSI', of: 'evsi', how: 'Compare the EV with the study with the best you can do without it.' },
        { kind: 'choice', make: (v) => { const y = v('evsi') > fee; return choose(`Should the firm buy the study for ${fee}?`, [['Yes, buy it', y ? 'It is worth more than it costs.' : 'It costs more than the EVSI.'], ['No, decide without it', y ? 'The EVSI is higher than the price, so the study pays for itself.' : 'The EVSI is lower than the price.']], y ? 0 : 1, { how: 'Compare the EVSI with the price of the study. Buy it only if the EVSI is higher.' }); } }],
      slips: [
        { at: 'best', wrong: '{g}*{w}+(1-{g})*{l}', why: 'You added the loss as if it were a gain.', fix: 'Subtract the chance of a bad market times the loss.' },
        { at: 'post', wrong: '{t}', why: 'This is how often the study says “go” in a good market. You need it the other way round.', fix: 'Divide P(good) × P(go if good) by P(go).' },
        { at: 'ev', wrong: '{ego}', why: 'You forgot that the study does not always say “go”.', fix: 'Multiply by P(go). In the other cases you do not launch and get 0.' },
        { at: 'evsi', wrong: '{ev}', why: 'This is what you earn with the study. It is not what the study adds.', fix: 'Subtract the best EMV without the study.' },
        { at: 'evsi', wrong: '{ev}-{best}-{fee}', why: 'You already took away the price of the study.', fix: 'EVSI is the value before the price. Compare it with the price afterwards.' },
      ],
      meaning: (v) => (v('evsi') > fee ? `The study adds ${s(v('evsi'), 1)} thousand DKK on average and costs only ${fee} thousand. So buy it, and launch only if it says “go”. Never pay more than the EVSI.` : `The study adds only ${s(v('evsi'), 1)} thousand DKK on average, but it costs ${fee} thousand. So do not buy it. Without the study, ${v('go0') > 0 ? 'launch, because the EMV of launching is above 0' : 'do not launch, because the EMV of launching is not above 0'}.`),
    };
  },
};

const efficiency = {
  id: 'efficiency', title: 'Two experts: which one is worth more?', ch: 'Imperfect information',
  gen(r) {
    const who = person(r), pg = r.step(0.4, 0.6, 0.05), win = r.step(80, 200, 10), lose = r.step(80, 200, 10), t1 = r.step(0.85, 0.95, 0.05), u1 = r.step(0.15, 0.3, 0.05), t2 = r.step(0.65, 0.8, 0.05), u2 = r.step(0.05, 0.1, 0.05);
    const ev = (t, u) => pg * t * win - (1 - pg) * u * lose, base = Math.max(0, pg * win - (1 - pg) * lose);
    return {
      text: `<p>${who} can buy an old house, repair it and sell it. If the house is sound, this gives ${win}. If it has hidden damage, it costs ${lose}. Not buying gives 0. ${ps(pg)} of such houses are sound. (All money in 1,000 DKK.)</p><p>Two experts can look at the house first. <b>Anna</b> says “buy” for ${ps(t1)} of the sound houses, and by mistake for ${ps(u1)} of the damaged ones. <b>Bo</b> says “buy” for ${ps(t2)} of the sound houses, and by mistake for ${ps(u2)} of the damaged ones. ${who} always does what the expert says.</p><p>Find the EVPI, the EVSI of each expert, and the efficiency of the better one.</p>`,
      how: 'A perfect expert would say “buy” for all sound houses and never for a damaged one. So the EV with perfect information is P(sound) × gain. Then subtract the best you can do without an expert: buy without help, or do nothing and get 0.',
      vars: `P(sound) = ${ps(pg)} · gain = ${win} · loss = ${lose} · Anna says “buy” for ${ps(t1)} of the sound houses and ${ps(u1)} of the damaged ones · Bo says “buy” for ${ps(t2)} of the sound houses and ${ps(u2)} of the damaged ones`,
      data: [['Chance the house is sound', K('g', pg)], ['Gain if sound', K('w', win)], ['Loss if damaged', K('l', lose)], ['', 'Anna', 'Bo'], ['Says buy, if sound', K('t1', t1), K('t2', t2)], ['Says buy, if damaged', K('u1', u1), K('u2', u2)]],
      steps: [
        S('base', 'Best EMV without an expert', 'MAX({g}*{w}-(1-{g})*{l},0)', 'buy without help, or do nothing and get 0. Take the better one.', 'n2'),
        S('per', 'EV with perfect information', '{g}*{w}', 'buy only the sound houses, and never lose', 'n2'),
        S('evpi', 'EVPI', '{per}-{base}', 'the most any expert can be worth', 'n2'),
        S('v1', 'EVSI of Anna', '{g}*{t1}*{w}-(1-{g})*{u1}*{l}-{base}', 'chance of “sound and buy” times the gain, minus chance of “damaged but buy” times the loss, minus the best EMV without an expert. This is the shortcut from the lesson. You do not need P(buy) first.', 'n2'),
        S('v2', 'EVSI of Bo', '{g}*{t2}*{w}-(1-{g})*{u2}*{l}-{base}', 'the same with the two numbers of Bo', 'n2'),
        S('eff', 'Efficiency of the better expert', 'MAX({v1},{v2})/{evpi}', 'EVSI as a share of EVPI', 'pct'),
      ],
      check: () => ev(t1, u1) - base > 1 && ev(t2, u2) - base > 1 && Math.abs(ev(t1, u1) - ev(t2, u2)) > 1 && [[t1, u1], [t2, u2]].every(([t, u]) => pg * (1 - t) * win < (1 - pg) * (1 - u) * lose),
      answers: [{ label: 'EVPI', of: 'evpi' }, { label: 'EVSI of Anna', of: 'v1', how: 'You win when the house is sound <b>and</b> Anna says “buy”. You lose when it is damaged <b>and</b> she still says “buy”. Gain part: P(sound) × P(buy if sound) × gain. Loss part: P(damaged) × P(buy if damaged) × loss. Then subtract the best EMV without an expert.' }, { label: 'EVSI of Bo', of: 'v2', how: 'Same formula, with Bo’s two numbers.' }, { label: 'Efficiency of the better expert', of: 'eff', kind: 'pct', how: 'How large is the better EVSI, compared with the EVPI?' },
        { ...pick(r, 'What does an efficiency of 60% mean?', [['The expert is worth 60% of what a perfect forecast is worth', 'EVSI ÷ EVPI = 0.6.'], ['The expert is right in 60% of the cases', 'That is not what efficiency measures.'], ['You should pay 60% of the gain', 'The most you should pay is the EVSI.'], ['The house is sound with a chance of 60%', 'That is a probability of a state, not the value of a test.']], { how: 'Look at the formula: efficiency = EVSI ÷ EVPI. What stands on top, and what stands below?' }) }],
      slips: [
        { at: 'evpi', wrong: '{per}', why: 'This is the EV with perfect information.', fix: 'Subtract the best EMV without information to get the EVPI.' },
        { at: 'v1', wrong: '{g}*{t1}*{w}-(1-{g})*{u1}*{l}', why: 'This is what you earn with Anna’s advice.', fix: 'EVSI is what she adds, so subtract the best EMV without an expert.' },
        { at: 'v2', wrong: '{g}*{t2}*{w}-(1-{g})*{u2}*{l}', why: 'This is what you earn with Bo’s advice.', fix: 'EVSI is what he adds, so subtract the best EMV without an expert.' },
        { at: 'v1', wrong: '{g}*{t1}*{w}-{base}', why: 'You forgot Anna’s mistakes.', fix: 'She says “buy” for some damaged houses. Subtract that chance times the loss.' },
        { at: 'v2', wrong: '{g}*{t2}*{w}-{base}', why: 'You forgot Bo’s mistakes.', fix: 'He says “buy” for some damaged houses. Subtract that chance times the loss.' },
        { at: 'eff', wrong: '{evpi}/MAX({v1},{v2})', why: 'You turned the fraction upside down.', fix: 'Efficiency is EVSI ÷ EVPI. It can never be above 100%.' },
      ].filter((x) => base > 0 || !/^(\{per\}|\{g\}\*\{t\d\}\*\{w\}-\(1-\{g\}\)\*\{u\d\}\*\{l\})$/.test(x.wrong)),
      meaning: (v) => { const a = v('v1') > v('v2'); return `${a ? 'Anna' : 'Bo'} is the better expert, if both cost the same. Never pay more than ${s(v(a ? 'v1' : 'v2'), 1)} thousand DKK for this advice. The efficiency of ${p(v('eff'), 1)} means: the advice is worth ${p(v('eff'), 1)} of what a perfect forecast is worth. It does not say how often the expert is right.`; },
    };
  },
};

const bank = [
  ['When does information have a value of zero?', [['When you would make the same decision whatever it says', 'Information only helps if it can change what you do.'], ['When it is sometimes wrong', 'Imperfect information can still be worth a lot.'], ['When it is free', 'Price and value are two different things.'], ['When the EMV is negative', 'Then information can be very useful.']]],
  ['A study costs 80. The EVPI is 60. What do you do?', [['Do not buy it', 'Even a perfect forecast would only be worth 60.'], ['Buy it if it is accurate enough', 'No accuracy can make it worth more than the EVPI.'], ['First calculate the EVSI', 'Not needed. EVSI is never larger than EVPI.'], ['Buy it and launch in any case', 'Then the study could not even change the decision.']]],
  ['What is a posterior probability?', [['The chance after you have seen the test result', 'Bayes turns the prior into the posterior.'], ['The chance before the test', 'That is the prior.'], ['The chance that the test is wrong', 'That is part of the input for Bayes.'], ['The chance of the last state in the table', 'The order in the table has no meaning here.']]],
  ['Which statement is always true?', [['EVSI is never larger than EVPI', 'A real test cannot beat a crystal ball.'], ['EVSI is never smaller than EVPI', 'It is the other way round.'], ['EVPI is the same as the best EMV', 'EVPI is what you gain on top of the best EMV.'], ['EVPI is sometimes negative', 'Extra knowledge can be ignored, so it can never hurt.']]],
  ['A disease is very rare. A good test says you have it. Why can the chance still be low?', [['Most positive results come from the many healthy people', 'A small error rate of a very large group is still many people.'], ['Because the test is always wrong', 'The test can be good. The disease is just rare.'], ['Because probabilities cannot be calculated', 'Bayes calculates exactly this.'], ['Because the test must be done twice', 'A second test helps, but it is not the reason.']]],
  ['EV with perfect information uses which payoffs?', [['The best payoff in each state', 'You know the state, so you pick the best decision for it.'], ['The best payoff of each decision', 'That is maximax thinking: rows instead of columns.'], ['The payoffs of the decision with the best EMV', 'That is what you do without information.'], ['Only the payoffs in the most likely state', 'All states can happen and all must be counted.']]],
];

export default topic(3, 'What is information worth?', 'EVPI · Bayes · EVSI · efficiency', recap, [evpi, bayes, evsi, efficiency, quiz('quiz-information', 'Quick quiz: information', bank)]);
