'use strict';

const byId = id => document.getElementById(id);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Keep navigation and browser history native so old section links still work.
const menuSwitch = byId('menu-switch');
const mainNav = byId('main-nav');
function setMenu(open) {
  menuSwitch.setAttribute('aria-expanded', String(open));
  menuSwitch.textContent = open ? 'Close' : 'Menu';
  mainNav.classList.toggle('open', open);
}
menuSwitch.addEventListener('click', () => setMenu(menuSwitch.getAttribute('aria-expanded') !== 'true'));
mainNav.addEventListener('click', () => setMenu(false));
document.addEventListener('click', event => {
  if (!event.target.closest('.masthead') && mainNav.classList.contains('open')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mainNav.classList.contains('open')) {
    setMenu(false);
    menuSwitch.focus();
  }
});
if ('IntersectionObserver' in window) {
  const links = [...mainNav.querySelectorAll('a')];
  const navObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach(link => {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }, {rootMargin:'-14% 0px -60% 0px'});
  document.querySelectorAll('main>section').forEach(section => navObserver.observe(section));
}

// Both directions travel along the same sky. Clicking again reverses it in place.
const root = document.documentElement;
const themeSwitch = byId('theme-switch');
const skyPass = byId('sky-pass');
let phase = root.dataset.theme === 'dark' ? 1 : 0;
let destination = phase;
let skyFrame = 0;
let previousTime = 0;
function themeControls() {
  const dark = destination === 1;
  byId('theme-action').textContent = dark ? 'Sunrise' : 'Sunset';
  themeSwitch.setAttribute('aria-label', dark ? 'Switch to light theme with a sunrise' : 'Switch to dark theme with a sunset');
}
function paintSky() {
  const theme = phase >= .5 ? 'dark' : 'light';
  if (root.dataset.theme !== theme) {
    root.dataset.theme = theme;
    document.dispatchEvent(new Event('portfolio-palette'));
  }
  const dusk = Math.sin(Math.PI * phase);
  skyPass.style.setProperty('--phase', phase.toFixed(3));
  skyPass.style.setProperty('--dusk', (dusk * dusk).toFixed(3));
  skyPass.style.setProperty('--stars', Math.max(0, (phase - .52) / .48).toFixed(3));
  skyPass.style.setProperty('--sun-y', (17 + 78 * phase).toFixed(2) + '%');
  skyPass.style.opacity = Math.min(1, dusk * 2.5).toFixed(3);
}
function skyTick(now) {
  const step = Math.min(now - previousTime, 70) / 1500;
  previousTime = now;
  phase = destination ? Math.min(1, phase + step) : Math.max(0, phase - step);
  paintSky();
  if (phase !== destination) skyFrame = requestAnimationFrame(skyTick);
  else { skyFrame = 0; skyPass.hidden = true; }
}
function changeTheme(target, animate) {
  destination = target;
  themeControls();
  if (!animate || reducedMotion.matches) {
    cancelAnimationFrame(skyFrame);
    skyFrame = 0;
    phase = destination;
    paintSky();
    skyPass.hidden = true;
    return;
  }
  if (!skyFrame && phase !== destination) {
    skyPass.hidden = false;
    paintSky();
    previousTime = performance.now();
    skyFrame = requestAnimationFrame(skyTick);
  }
}
themeControls();
themeSwitch.addEventListener('click', () => {
  changeTheme(1 - destination, true);
  try { localStorage.setItem('rounak-theme', destination ? 'dark' : 'light'); } catch {}
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
  let saved;
  try { saved = localStorage.getItem('rounak-theme'); } catch {}
  if (!saved) changeTheme(Number(event.matches), false);
});
reducedMotion.addEventListener('change', event => { if (event.matches) changeTheme(destination, false); });
window.addEventListener('storage', event => {
  if (event.key === 'rounak-theme') changeTheme(event.newValue === null ? Number(matchMedia('(prefers-color-scheme: dark)').matches) : Number(event.newValue === 'dark'), false);
});

const filter = byId('work-filter');
let currentProject = projects[0];
function projectNumber(project) { return String(projects.indexOf(project) + 1).padStart(2, '0'); }
function positionLabel(project) { return inputTypes[project.x] + ' · ' + stages[project.y]; }
function renderProject(project) {
  currentProject = project;
  byId('work-heading').textContent = project.title;
  byId('work-copy').textContent = project.note;
  byId('work-number').textContent = projectNumber(project) + ' / 06';
  byId('work-stage').textContent = positionLabel(project);
  byId('work-figure').textContent = project.figure;
  byId('figure-label').textContent = project.figureLabel;
  byId('work-sticker').className = 'sticker ' + project.sticker;
  document.querySelectorAll('[data-project]').forEach(point => {
    point.setAttribute('aria-pressed', String(point.dataset.project === project.id));
  });
}
for (const project of projects) {
  const point = make('button', 'plot-point');
  point.dataset.number = projectNumber(project);
  point.style.setProperty('--x', (project.x + .5) * 25 + '%');
  point.style.setProperty('--y', (project.y + .5) * 25 + '%');
  point.append(make('span', '', project.short));
  const row = make('button', 'index-row');
  row.append(make('span', '', projectNumber(project)), make('b', '', project.name), make('span', '', stages[project.y]));
  for (const control of [point, row]) {
    control.type = 'button';
    control.dataset.project = project.id;
    control.dataset.field = project.field;
    control.setAttribute('aria-label', project.detail + ', ' + positionLabel(project));
    control.addEventListener('click', () => renderProject(project));
  }
  byId('data-field').append(point);
  byId('project-index').append(row);
}
renderProject(currentProject);
filter.addEventListener('change', () => {
  const allowed = project => filter.value === 'all' || project.field === filter.value;
  document.querySelectorAll('[data-project]').forEach(control => {
    control.hidden = filter.value !== 'all' && control.dataset.field !== filter.value;
  });
  if (!allowed(currentProject)) renderProject(projects.find(allowed));
});
document.querySelectorAll('[data-view]').forEach(control => control.addEventListener('click', () => {
  const plot = control.dataset.view === 'plot';
  byId('project-plot').hidden = !plot;
  byId('project-index').hidden = plot;
  document.querySelectorAll('[data-view]').forEach(other => other.setAttribute('aria-pressed', String(other === control)));
}));
const projectDialog = byId('project-dialog');
function openProject(project) {
  byId('dialog-meta').textContent = positionLabel(project);
  for (const [id, value] of Object.entries({title:project.detail, note:project.note, build:project.build, finding:project.finding, tools:project.tools})) {
    byId('dialog-' + id).textContent = value;
  }
  projectDialog.showModal();
  projectDialog.scrollTop = 0;
}
byId('read-project').addEventListener('click', () => openProject(currentProject));
byId('read-study').addEventListener('click', () => openProject(projects.find(project => project.id === 'dvlog')));
document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
}));

const researchDisplay = byId('research-display');
function drawOutcomes() {
  const dots = make('div', 'waffle');
  dots.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 102; i++) dots.append(make('i', i >= 72 ? 'miss' : ''));
  const legend = make('div', 'legend');
  for (const [icon, description] of [['legend-dot','72 correct'],['legend-cross','30 errors']]) {
    const item = make('span');
    const mark = make('i', icon);
    mark.setAttribute('aria-hidden', 'true');
    item.append(mark, description);
    legend.append(item);
  }
  researchDisplay.append(make('h3', '', '102 validation predictions'), dots, legend,
    make('p', 'figure-foot', 'Each mark is one vlog. I grouped the marks by whether the fused prediction matched its validation label.'));
}
function drawSignals() {
  const rows = make('div', 'signal-rows');
  for (const [label, value] of [['Uncertainty', .5759], ['Disagreement', .5856], ['Both signals', .6088]]) {
    const row = make('div', 'signal-row');
    const track = make('span', 'signal-track');
    track.setAttribute('aria-hidden', 'true');
    const line = make('i');
    line.style.setProperty('--amount', (value - .5) / .15 * 100 + '%');
    track.append(line);
    row.append(make('span', '', label), track, make('b', '', value.toFixed(4)));
    rows.append(row);
  }
  researchDisplay.append(make('h3', '', 'Which signal flagged errors?'), rows,
    make('p', 'scale-label', 'ROC–AUC scale · 0.50 to 0.65'),
    make('p', 'figure-foot', 'A score of 0.50 corresponds to random ranking. Combining uncertainty and disagreement ranked errors highest of these three signals on the validation split.'));
}
function drawModels() {
  const table = make('table', 'model-table');
  table.setAttribute('aria-label', 'Single-model classification results');
  const header = table.createTHead().insertRow();
  ['Model', 'ROC–AUC', 'AP', 'Brier'].forEach(title => {
    const th = make('th', '', title); th.scope = 'col'; header.append(th);
  });
  const body = table.createTBody();
  for (const values of [['Acoustic', '0.6924', '0.7410', '0.2205'], ['Visual', '0.6635', '0.6833', '0.2275']]) {
    const row = body.insertRow();
    const title = make('th', '', values[0]); title.scope = 'row'; row.append(title);
    values.slice(1).forEach(value => row.insertCell().textContent = value);
  }
  researchDisplay.append(make('h3', '', 'Each stream on its own'), table,
    make('p', 'figure-foot', 'The acoustic figures come from five-fold calibration and the visual figures from the validation split. AP is average precision. Lower Brier scores indicate more accurate probabilities.'));
}
const researchDrawings = {outcomes:drawOutcomes, signals:drawSignals, models:drawModels};
document.querySelectorAll('[data-research]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-research]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  researchDisplay.replaceChildren();
  researchDrawings[button.dataset.research]();
}));
drawOutcomes();

function updatePlan() {
  const key = byId('signal-select').value + '-' + byId('constraint-select').value;
  const [, model, metric, copy, checks] = plans[key];
  byId('plan-model').textContent = model;
  byId('plan-metric').textContent = metric;
  byId('plan-copy').textContent = copy;
  byId('plan-checks').textContent = checks.join(' · ');
}
byId('signal-select').addEventListener('change', updatePlan);
byId('constraint-select').addEventListener('change', updatePlan);
updatePlan();
const noteDialog = byId('note-dialog');
const drafts = {};
let draftTopic = 'research';
byId('prepare-note').addEventListener('click', () => {
  draftTopic = byId('contact-topic').value;
  byId('message-text').value = drafts[draftTopic] ?? messages[draftTopic];
  byId('copy-status').textContent = '';
  noteDialog.showModal();
});
byId('message-text').addEventListener('input', event => { drafts[draftTopic] = event.target.value; });
byId('copy-note').addEventListener('click', async () => {
  const field = byId('message-text');
  try {
    await navigator.clipboard.writeText(field.value);
    byId('copy-status').textContent = 'Copied.';
  } catch {
    field.focus();
    field.select();
    const copied = document.execCommand('copy');
    byId('copy-status').textContent = copied ? 'Copied.' : 'Draft selected. Use your device’s Copy command.';
  }
});
byId('year').textContent = new Date().getFullYear();
