// The courses on the start page and how each one plugs in. To add a course: add an entry here.
// status 'live' = the card opens `home`; status 'soon' = a "Coming soon" card that does not open.
//
// There are two ways to build a course:
//
// A) Lecture course (Finance, Business Analytics): exercises solved in the spreadsheet. app.js draws all the pages.
//    lectures: how many lecture files; file(n): loads one of them (same format as js/lectures/l1.js);
//    dir: folder with refs/l<n>.js and mistakes/l<n>.js; base: address in front of the lecture number;
//    unit: what a lecture is called on screen; store: matches this course's keys in the saved progress.
//    The `id` of every lecture must be unique on the whole site (it is part of the saved progress), e.g. 'bada1'.
//
// B) Own pages: page() loads a module that exports render(app, rest, ctx). Every address under `home`
//    (#/id, #/id/anything/else) is handed to it, with rest = ['anything', 'else']. ctx = helpers from app.js (see courseCtx).
//    The module may also export search() -> [{ title, sub, href }] and calm(rest) -> true for pages where the
//    greenhouse should be quiet. storeKeys: its own localStorage keys (each must hold a JSON object), so that
//    backup and reset include them. stats(): { done, total, line } for the start card, read without loading the module.
//
// Both: exam = address of the course's exam page (shown as a tab in the top bar), or leave it out.
// Finance keeps its old links (#/l/…, #/exam), only its course home moved from #/ to #/finance.
export const COURSES = [
  {
    id: 'finance',
    name: 'Finance',
    module: 'Subject module 4/5',
    blurb: 'Time value of money, bonds and shares, NPV and IRR, risk and return, WACC, capital structure and options.',
    home: '#/finance',
    base: '#/l',
    exam: '#/exam',
    status: 'live',
    sprout: 'monstera',
    unit: 'Lecture',
    dir: '',
    file: (n) => import(`./lectures/l${n}.js`),
    store: /^l\d+\//,
    line: 'mock exam',
    // shown on the start page before the lectures have loaded; update when a lecture or exercise type is added
    lectures: 9,
    types: 84,
  },
  {
    id: 'ima',
    name: 'International Market Analytics',
    short: 'Market Analytics',
    module: 'SDU · 10 ECTS',
    blurb: 'Surveys, regression, factor analysis, PLS-SEM and NCA in easy steps, with training for the multiple-choice test.',
    home: '#/ima',
    exam: '#/ima/exam',
    status: 'live',
    sprout: 'fern',
    page: () => import('./ima/page.js'),
    storeKeys: ['rfl-ima-v1', 'rfl-ima-work-v1'],
    find: 'HTMT, NCA, p-value', // examples in the search box
    // the page saves its own counts, so the start card does not have to load the questions; update total when questions are added
    stats: () => { let s = {}; try { s = JSON.parse(localStorage.getItem('rfl-ima-v1')) || {}; } catch (_) { /* nothing saved */ } return { done: +s.done || 0, total: 227, line: '14 lessons · mock exam' }; },
  },
  {
    id: 'bada',
    name: 'Business Analytics: Data Driven Decision Making',
    short: 'Business Analytics',
    module: 'SDU · 10 ECTS',
    blurb: 'Decision trees, value of information, risk, simulation, Solver, pricing and new products. Build every model yourself, like in Excel.',
    lead: 'Learn to turn a business question into a model: a short lesson for each topic, then exercises you build yourself, with a Solver like the one in Excel.',
    sheetNote: 'A real spreadsheet next to every question, with SUMPRODUCT, NORM.INV, SLOPE and many more, and a Solver that finds the best plan.',
    // no mock exam in this course (the real one is a take-home task and an oral): the green card on the course home opens the exam training
    training: { href: '#/bada/12', eye: 'Ready to test yourself?', t: 'Exam training', btn: 'Open the exam training',
      p: 'Whole cases like in the take-home exam: choose the model, build it and explain the result. Then train your answers for the oral exam.',
      facts: ['3 cases, 2 practice assignments', 'Oral exam trainer', 'Which model fits?'] },
    home: '#/bada',
    base: '#/bada',
    status: 'live',
    sprout: 'calathea',
    unit: 'Topic',
    dir: 'bada/',
    file: (n) => import(`./bada/lectures/l${n}.js`),
    formulas: () => import('./bada/formulas.js'), // a short formula sheet per topic, for the panel beside the exercise
    store: /^bada\d+\//,
    line: 'Solver',
    find: 'newsvendor, EVPI, Solver',
    lectures: 12,
    types: 91,
  },
];
export const courseById = (id) => COURSES.find((c) => c.id === id) || null;

// Which course and which page an address belongs to: { course, page, rest }, or null for pages outside the courses.
//   #/finance -> home · #/l/3 and #/l/3/npv -> lecture (rest ['3', 'npv']) · #/exam/study -> exam (rest ['study'])
//   #/bada -> home · #/bada/7/lp-blend -> lecture · #/ima/quiz/2 -> own (rest ['quiz', '2'])
export function placeOf(hash) {
  const p = String(hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
  const fin = COURSES[0];
  if (p[0] === 'l') return { course: fin, page: 'lecture', rest: p.slice(1) };
  if (p[0] === 'exam') return { course: fin, page: 'exam', rest: p.slice(1) };
  const course = COURSES.find((c) => c.status === 'live' && c.id === p[0]);
  if (!course) return null;
  const rest = p.slice(1);
  return { course, page: course.page ? 'own' : rest.length && course !== fin ? 'lecture' : 'home', rest };
}
