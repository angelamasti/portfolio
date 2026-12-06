const motion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 850px)');
const symbols = Array.from({ length: 94 }, (_, i) => String.fromCharCode(i + 33));
const animations = new WeakMap();

function scramble(element, text, { duration = 510, soft = false, inline = false } = {}) {
  cancelAnimationFrame(animations.get(element));
  if (motion.matches) {
    element.textContent = text;
    return;
  }

  const letters = [...text];
  const cells = [];
  const fragment = document.createDocumentFragment();
  for (const word of text.split(/( +)/)) {
    if (!word) continue;
    if (/^ +$/.test(word)) {
      fragment.append(word);
      for (const character of word) cells.push(null);
      continue;
    }
    const group = document.createElement('span');
    group.className = 'scramble-word';
    for (const character of word) {
      if (/\s/u.test(character)) {
        group.append(character);
        cells.push(null);
        continue;
      }
      const cell = document.createElement('span');
      cell.className = 'scramble-cell';
      cell.textContent = character;
      cells.push(cell);
      group.append(cell);
    }
    fragment.append(group);
  }

  if (soft && !mobile.matches && !inline) {
    // The final text owns line wrapping while the scramble renders on top.
    const finalText = document.createElement('span');
    finalText.className = 'scramble-layout';
    finalText.textContent = text;
    const overlay = document.createElement('span');
    overlay.className = 'scramble-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.append(fragment);
    element.replaceChildren(finalText, overlay);
  } else {
    element.replaceChildren(fragment);
  }
  element.setAttribute('aria-label', text);
  const started = performance.now();
  let tick = -1;
  function paint(now) {
    const progress = (now - started) / duration;
    if (progress >= 1) {
      element.textContent = text;
      animations.delete(element);
      return;
    }
    const nextTick = Math.floor((now - started) / 54);
    if (nextTick !== tick) {
      tick = nextTick;
      cells.forEach((cell, index) => {
        if (!cell) return;
        const pending = index >= Math.max(0, progress) * letters.length;
        cell.classList.toggle('pending', pending);
        cell.classList.toggle('soft', soft);
        if (pending) {
          cell.dataset.symbol = symbols[Math.floor(Math.random() * symbols.length)];
        }
      });
    }
    animations.set(element, requestAnimationFrame(paint));
  }
  paint(started);
}

const audienceCopy = siteEnglish ? [
  ['Designing since 2024', 'I design websites and interfaces for manufacturing, sports, retail, finance and tech, combining creative ideas with clear usability'],
  ['From idea to launch', 'I research, develop design concepts from scratch and stay involved through launch to carry the ideas through to the finished product'],
  ['Easy to work with', 'I settle into teams quickly, communicate with clients and keep collaboration friendly, wherever we work'],
  ['A clear process', 'I work to a clear plan, share progress regularly and organise design files for a smooth developer handoff'],
] : [
  ['С 2024 года', 'Создаю сайты и интерфейсы для производства, спорта, ритейла, финансов и IT, совмещая творческие идеи с юзабилити'],
  ['От идеи до релиза', 'Провожу аналитику, разрабатываю дизайн-концепции с нуля, сопровождаю проект до релиза, чтобы сохранить все задумки'],
  ['Лажу с людьми', 'Легко вписываюсь в команду, общаюсь с заказчиками и создаю дружелюбную атмосферу, в каком бы формате ни шла работа'],
  ['Держу всё под контролем', 'Работаю по чёткому процессу, регулярно показываю результат и аккуратно передаю макеты в разработку'],
];
const preventOrphans = text => text.replace(
  /([\p{L}\d]+) (?=[\p{L}\d])/gu,
  (match, word) => /^(?:а|бы|в|во|до|за|и|из|к|ко|на|над|не|ни|но|о|об|от|по|под|при|про|с|со|у|без|для)$/iu.test(word)
    ? word + '\u00a0' : match,
);

const headline = document.querySelector('#headline');
const descriptor = document.querySelector('#descriptor');
const audienceBar = document.querySelector('.audiences');
const audienceScroll = audienceBar.closest('.tab-scroll');
const tabs = [...audienceBar.querySelectorAll('[role=tab]')];
const tabPanel = document.querySelector('#audience-copy');
let selected = 0;

let hoveredTab = null;
function positionIndicator(tab = hoveredTab ?? tabs[selected], left = tab.offsetLeft) {
  audienceBar.style.setProperty('--tab-width', tab.offsetWidth + 'px');
  audienceBar.style.setProperty('--tab-left', left + 'px');
}
function revealLastAudience(index) {
  if (!mobile.matches || index !== tabs.length - 1) return;
  audienceScroll.scrollTo({
    left: audienceScroll.scrollWidth - audienceScroll.clientWidth,
    behavior: motion.matches ? 'instant' : 'smooth',
  });
}

function showAudience(index) {
  selected = index;
  const [newDescriptor, newHeadline] = audienceCopy[index];
  scramble(descriptor, preventOrphans(newDescriptor));
  scramble(headline, preventOrphans(newHeadline), { duration: 950, soft: true });
  tabs.forEach((tab, tabIndex) => {
    const active = tabIndex === selected;
    tab.setAttribute('aria-selected', active);
    tab.tabIndex = active ? 0 : -1;
  });
  tabPanel.setAttribute('aria-labelledby', tabs[selected].id);
  positionIndicator(tabs[selected]);
  revealLastAudience(index);
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    if (index !== selected) showAudience(index);
    else revealLastAudience(index);
  });
  tab.addEventListener('keydown', event => {
    const keys = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    showAudience(keys[event.key]);
    tabs[selected].focus({ preventScroll: keys[event.key] === tabs.length - 1 && mobile.matches });
  });
});
audienceBar.addEventListener('pointermove', event => {
  const tab = event.target.closest('[role=tab]');
  if (event.pointerType !== 'mouse' || !tab) return;
  hoveredTab = tab;
  const x = event.clientX - audienceBar.getBoundingClientRect().left;
  const left = Math.max(0, Math.min(x - tab.offsetWidth / 2, audienceBar.offsetWidth - tab.offsetWidth));
  positionIndicator(tab, left);
});
audienceBar.addEventListener('pointerleave', () => {
  hoveredTab = null;
  positionIndicator();
});
new ResizeObserver(() => positionIndicator()).observe(audienceBar);
document.fonts.ready.then(() => positionIndicator());


for (const label of document.querySelectorAll('[data-scramble]')) {
  const trigger = label.closest('button,a');
  const text = label.textContent;
  trigger.setAttribute('aria-label', trigger.getAttribute('aria-label') || trigger.textContent.trim().replace(/\s+/g,' '));
  trigger.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') scramble(label, text);
  });
  trigger.addEventListener('focusin', () => {
    if (trigger.matches(':focus-visible')) scramble(label, text);
  });
}

const menu = document.querySelector('.menu');
const menuToggle = document.querySelector('.menu-toggle');
const menuIcon = document.querySelector('.menu-icon');
const menuPanel = document.querySelector('#menu-panel');
const contacts = document.querySelector('#contacts');
const contactButtons = [...document.querySelectorAll('[data-contact]')];
const sectionTitle = document.querySelector('#section-title');
const contactTrigger = document.querySelector('#contact-trigger');
const contactPopover = document.querySelector('#contact-popover');
const contactClose = contactPopover.querySelector('.contact-close');

function setPopover(open, restoreFocus = false) {
  contactPopover.inert = !open;
  contactTrigger.setAttribute('aria-expanded', open);
  if (open) contactClose.focus({ preventScroll: true });
  else if (restoreFocus) contactTrigger.focus({ preventScroll: true });
}
contactTrigger.addEventListener('click', () => {
  const opening = contactPopover.inert;
  if (opening) setMenu(false);
  setPopover(opening, !opening);
});
contactClose.addEventListener('click', () => setPopover(false, true));
mobile.addEventListener('change', () => setPopover(false));

function setContacts(open) {
  contacts.inert = !open;
  contactButtons.forEach(button => button.setAttribute('aria-expanded', open));
}
function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', open);
  menuToggle.setAttribute('aria-label', siteEnglish ? (open ? 'Close menu' : 'Menu') : (open ? 'Закрыть меню' : 'Меню'));
  menuIcon.src = open ? menuIcon.dataset.open : menuIcon.dataset.closed;
  menuPanel.inert = !open;
  if (open) setPopover(false);
  if (!open) setContacts(false);
}
menuToggle.addEventListener('click', () => setMenu(menuPanel.inert));
for (const button of contactButtons) {
  button.addEventListener('click', () => setContacts(contacts.inert));
}
menuPanel.querySelectorAll('nav a').forEach(link => link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  cancelWheel();
  setMenu(false);
  const target = document.querySelector(link.hash);
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  history.pushState(null, '', link.hash);
  target.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth' });
}));
document.addEventListener('pointerdown', event => {
  if (!menuPanel.inert && !menu.contains(event.target)) setMenu(false);
  if (!contactPopover.inert && !contactPopover.contains(event.target) && !contactTrigger.contains(event.target)) setPopover(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!contactPopover.inert) {
    setPopover(false, true);
    return;
  }
  if (menuPanel.inert) return;
  setMenu(false);
  menuToggle.focus();
});

const sections = [...document.querySelectorAll('[data-section]')];
const hero = sections[0];
let activeSection = hero;
let scrollFrame = 0;

function updateScroll() {
  scrollFrame = 0;
  let section = hero;
  for (const candidate of sections) {
    if (candidate.getBoundingClientRect().top <= innerHeight * .42) section = candidate;
  }
  if (section !== activeSection) {
    activeSection = section;
    scramble(sectionTitle, section.dataset.section, { duration: 700 });
    menuPanel.querySelectorAll('nav a').forEach(link => {
      if (link.hash === '#' + section.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }

}
function scheduleScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
}
addEventListener('scroll', scheduleScroll, { passive: true });
addEventListener('resize', scheduleScroll);
motion.addEventListener('change', scheduleScroll);
updateScroll();

const mouseX = document.querySelector('#mouse-x');
const mouseY = document.querySelector('#mouse-y');
const cards = [...document.querySelectorAll('.card')];
const wave = document.querySelector('#water-wave');
const redWave = document.querySelector('#water-red');
const blueWave = document.querySelector('#water-blue');
const noise = document.querySelector('#water feTurbulence');
const collage = document.querySelector('.collage');
const refraction = document.createElement('div');
refraction.className = 'collage-refraction';
refraction.setAttribute('aria-hidden', 'true');
const refractionContent = document.createElement('div');
refractionContent.className = 'collage-refraction-content';
const reflections = cards.map(card => card.cloneNode(true));
refractionContent.append(...reflections);
refraction.append(refractionContent);
collage.append(refraction);
let pointerFrame = 0;
let pointer = null;
let rippleFrame = 0;
let rippleStrength = 0;
let rippleTarget = 0;
let rippleTime = 0;
let ripplePosition;
let rippleDestination;

addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  pointer = event;
  if (pointerFrame) return;
  pointerFrame = requestAnimationFrame(() => {
    pointerFrame = 0;
    mouseX.textContent = 'X: ' + Math.round(pointer.clientX);
    mouseY.textContent = 'Y: ' + Math.round(pointer.clientY);
    const bounds = hero.getBoundingClientRect();
    if (!motion.matches && !mobile.matches && pointer.clientY >= Math.max(0, bounds.top) && pointer.clientY < bounds.bottom) {
      setParallax((pointer.clientX / innerWidth * 2 - 1) * 34, (pointer.clientY / innerHeight * 2 - 1) * 30);
    }

  });
}, { passive: true });

function setParallax(x = 0, y = 0) {
  collage.style.setProperty('--px', x + 'px');
  collage.style.setProperty('--py', y + 'px');
}

let lastGlitch = -Infinity;
function playGlitch(card, event) {
  const now = performance.now();
  if (now - lastGlitch < 160) return;
  lastGlitch = now;

  const image = card.querySelector('img').cloneNode();
  image.alt = '';
  image.className = 'card-glitch';
  image.setAttribute('aria-hidden', 'true');
  const bounds = card.getBoundingClientRect();
  const x = Math.max(12, Math.min(72, (event.clientX - bounds.left) / bounds.width * 100 - 13));
  const y = Math.max(4, Math.min(78, (event.clientY - bounds.top) / bounds.height * 100 - 8));

  function blocks(offset) {
    const top = y + offset;
    return `polygon(0 ${top}%,
      ${x + 25}% ${top}%, ${x + 25}% ${top + 3}%,
      ${x + 16}% ${top + 3}%, ${x + 16}% ${top + 6}%,
      ${x + 27}% ${top + 6}%, ${x + 27}% ${top + 8}%,
      ${x}% ${top + 8}%, ${x}% ${top + 12}%,
      ${x + 13}% ${top + 12}%, ${x + 13}% ${top + 14}%,
      0 ${top + 14}%, 0 ${top + 12}%, ${x}% ${top + 12}%,
      ${x}% ${top + 8}%, 0 ${top + 8}%, 0 ${top + 6}%,
      ${x}% ${top + 6}%, ${x}% ${top + 3}%, 0 ${top + 3}%)`;
  }

  card.append(image);
  const animation = image.animate([
    { clipPath: blocks(0), transform: 'translateX(25px)', opacity: 1, offset: 0 },
    { clipPath: blocks(7), transform: 'translateX(-20px)', opacity: .94, offset: .16 },
    { clipPath: blocks(-4), transform: 'translateX(12px)', opacity: .84, offset: .31 },
    { clipPath: blocks(2), transform: 'translateX(0)', opacity: 0, offset: .45 },
    { clipPath: blocks(5), transform: 'translateX(-23px)', opacity: .96, offset: .58 },
    { clipPath: blocks(-2), transform: 'translateX(16px)', opacity: .86, offset: .72 },
    { clipPath: blocks(2), transform: 'translateX(8px)', opacity: .55, offset: .86 },
    { clipPath: blocks(2), transform: 'translateX(0)', opacity: 0, offset: 1 },
  ], { duration: 390, easing: 'steps(7, end)' });
  animation.finished.then(() => image.remove(), () => image.remove());
}

let heroScrollTime = -Infinity;
addEventListener('scroll', () => {
  heroScrollTime = performance.now();
  if (rippleFrame) stopRipple();
  collage.querySelectorAll('.card-glitch').forEach(image => image.remove());
}, { passive: true });

function canAnimateHeroHover(event) {
  return event.pointerType === 'mouse' && !motion.matches && performance.now() - heroScrollTime > 140;
}

for (const card of cards) {
  card.addEventListener('pointerenter', event => {
    if (canAnimateHeroHover(event)) playGlitch(card, event);
  });
}

function stopRipple() {
  cancelAnimationFrame(rippleFrame);
  rippleFrame = 0;
  rippleStrength = 0;
  rippleTarget = 0;
  collage.classList.remove('ripple');
  ripplePosition = null;
}

function animateRipple(now) {
  const elapsed = Math.min(now - rippleTime, 50);
  rippleTime = now;
  const easing = 1 - Math.exp(-elapsed / (rippleTarget ? 155 : 230));
  rippleStrength += (rippleTarget - rippleStrength) * easing;
  if (!rippleTarget && rippleStrength < .006) {
    stopRipple();
    return;
  }
  const time = now / 1000;
  const follow = 1 - Math.exp(-elapsed / 46);
  ripplePosition.x += (rippleDestination.x - ripplePosition.x) * follow;
  ripplePosition.y += (rippleDestination.y - ripplePosition.y) * follow;
  const amplitude = 16 + 3 * Math.sin(time * 2.4);
  wave.setAttribute('scale', amplitude.toFixed(2));
  redWave.setAttribute('scale', (amplitude + 16).toFixed(2));
  blueWave.setAttribute('scale', (amplitude - 16).toFixed(2));
  refraction.style.setProperty('--ripple-x', ripplePosition.x.toFixed(1) + 'px');
  refraction.style.setProperty('--ripple-y', ripplePosition.y.toFixed(1) + 'px');
  refraction.style.setProperty('--ripple-strength', rippleStrength.toFixed(3));
  noise.setAttribute('baseFrequency', (.009 + .0013 * Math.sin(time * 1.4)).toFixed(5) + ' .015');
  rippleFrame = requestAnimationFrame(animateRipple);
}

collage.addEventListener('pointermove', event => {
  if (!canAnimateHeroHover(event)) return;
  const bounds = collage.getBoundingClientRect();
  rippleDestination = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  ripplePosition ??= { ...rippleDestination };
  rippleTarget = 1;
  if (rippleFrame) return;
  collage.classList.add('ripple');
  rippleTime = performance.now();
  rippleFrame = requestAnimationFrame(animateRipple);
});
collage.addEventListener('pointerleave', () => {
  rippleTarget = 0;
});
document.documentElement.addEventListener('pointerleave', () => setParallax());
motion.addEventListener('change', () => {
  if (!motion.matches) return;
  stopRipple();
  setParallax();
  collage.querySelectorAll('.card-glitch').forEach(image => image.remove());
});
function runLoader() {
  const root = document.documentElement;
  if (!root.classList.contains('loading-intro')) {
    showAudience(0);
    return;
  }

  const loader = document.querySelector('#page-loader');
  const meter = loader.querySelector('.loader-progress');
  const percent = loader.querySelector('.loader-percent');
  const ruler = loader.querySelector('.loader-ticks');
  const started = performance.now();
  const loadDuration = 3000;
  let count = 0;
  let activeTick = -1;
  let previousValue = -1;
  let frame = 0;
  let leaving = false;
  let finished = false;

  function resizeTicks() {
    count = Math.max(2, Math.round(innerWidth / (innerWidth <= 600 ? 12 : 16)));
    ruler.style.setProperty('--tick-count', count);
    ruler.replaceChildren(...Array.from({ length: count }, () => document.createElement('i')));
    activeTick = -1;
  }

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    root.classList.remove('loading-intro', 'intro-exiting');
    removeEventListener('resize', resizeTicks);
    motion.removeEventListener('change', onMotionChange);
    if (!leaving) showAudience(0);
  }

  function onMotionChange() {
    if (motion.matches) finish();
  }

  function paint(value) {
    const number = Math.floor(value);
    if (number !== previousValue) {
      previousValue = number;
      percent.textContent = number + '%';
      meter.setAttribute('aria-valuenow', number);
    }
    const position = value / 100;
    const width = ruler.clientWidth;
    if (!width) return;
    const insetTicks = Math.min(Math.floor((count - 1) / 2), Math.max(0, Math.ceil(22 * count / width - .5)));
    const wavePosition = insetTicks + position * (count - 1 - 2 * insetTicks);
    const nextTick = Math.round(wavePosition);
    for (let index = Math.max(0, activeTick - 3); index <= Math.min(count - 1, activeTick + 3); index++) {
      if (Math.abs(index - nextTick) > 3) ruler.children[index].style.removeProperty('--tick-height');
    }
    activeTick = nextTick;
    meter.style.setProperty('--loader-position', ((activeTick + .5) / count * 100) + '%');
    for (let index = Math.max(0, nextTick - 3); index <= Math.min(count - 1, nextTick + 3); index++) {
      const distance = Math.abs(index - wavePosition);
      const height = 8 + 10 * Math.max(0, 1 - distance / 3);
      ruler.children[index].style.setProperty('--tick-height', height + 'px');
    }
  }

  function tick(now) {
    const progress = Math.min(1, (now - started) / loadDuration);
    paint(progress * 100);
    if (progress < 1) {
      frame = requestAnimationFrame(tick);
      return;
    }
    leaving = true;
    root.classList.add('intro-exiting');
    showAudience(0);
    loader.addEventListener('animationend', event => {
      if (event.animationName === 'loader-lift') finish();
    });
    setTimeout(finish, 1150);
  }

  resizeTicks();
  paint(0);
  addEventListener('resize', resizeTicks);
  motion.addEventListener('change', onMotionChange);
  frame = requestAnimationFrame(tick);
}
runLoader();

let wheelFrame = 0;
let wheelTarget = 0;
let lastWheelTime = 0;
function easeWheel(now) {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
  wheelTarget = Math.min(wheelTarget, maxScroll);
  const delta = wheelTarget - scrollY;
  if (Math.abs(delta) <= 1) {
    scrollTo(0, wheelTarget);
    wheelFrame = 0;
    return;
  }
  const elapsed = Math.min(now - lastWheelTime, 50);
  lastWheelTime = now;
  const step = Math.sign(delta) * Math.max(1, Math.abs(delta) * (1 - Math.exp(-elapsed / 145)));
  scrollTo(0, scrollY + step);
  wheelFrame = requestAnimationFrame(easeWheel);
}
function cancelWheel() {
  cancelAnimationFrame(wheelFrame);
  wheelFrame = 0;
}
addEventListener('wheel', event => {
  if (event.defaultPrevented || document.querySelector('.case-viewer[open], .resume[open]') || motion.matches || event.ctrlKey || event.shiftKey || !event.cancelable ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
      event.target.closest('.menu, .tab-scroll')) return;
  event.preventDefault();
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
  wheelTarget = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight,
    (wheelFrame ? wheelTarget : scrollY) + event.deltaY * unit));
  if (!wheelFrame) {
    lastWheelTime = performance.now();
    wheelFrame = requestAnimationFrame(easeWheel);
  }
}, { passive: false });
for (const event of ['pointerdown', 'keydown', 'touchstart', 'hashchange', 'resize']) {
  addEventListener(event, cancelWheel, { passive: true });
}
motion.addEventListener('change', cancelWheel);

// Add a case's final images here in gallery order. Covers are used while a set is pending.
const caseImageSets = {
  '01': [
    'assets/nirva/01.webp',
    'assets/nirva/02.webp',
    'assets/nirva/03.webp',
    'assets/nirva/04.webp',
    'assets/nirva/05.webp',
    'assets/nirva/06.webp',
    'assets/nirva/07.webp',
    'assets/nirva/08.webp',
    'assets/nirva/09.webp',
    'assets/nirva/10.webp',
    'assets/nirva/11.webp',
    'assets/nirva/12.webp',
    'assets/nirva/13.webp',
    'assets/nirva/14.webp',
    'assets/nirva/15.webp',
  ],
  '05': [
    'assets/mono/01.webp',
    'assets/mono/02.webp',
    'assets/mono/03.webp',
    'assets/mono/04.webp',
    'assets/mono/05.webp',
    'assets/mono/06.webp',
  ],
  '03': [
    'assets/psg/01.webp',
    'assets/psg/03.webp',
    'assets/psg/04.webp',
    'assets/psg/05.webp',
    'assets/psg/06.webp',
    'assets/psg/07.webp',
    'assets/psg/08.webp',
    'assets/psg/09.webp',
    'assets/psg/10.webp',
    'assets/psg/11.webp',
    'assets/psg/12.webp',
    'assets/psg/13.webp',
    'assets/psg/14.webp',
    'assets/psg/15.webp',
  ],
  '06': [
    'assets/lombard/01.webp',
    'assets/lombard/03.webp',
    'assets/lombard/04.webp',
    'assets/lombard/05.webp',
    'assets/lombard/06.webp',
    'assets/lombard/07.webp',
    'assets/lombard/08.webp',
    'assets/lombard/09.webp',
    'assets/lombard/10.webp',
    'assets/lombard/11.webp',
    'assets/lombard/12.webp',
    'assets/lombard/13.webp',
    'assets/lombard/14.webp',
    'assets/lombard/15.webp',
    'assets/lombard/16.webp',
    'assets/lombard/17.webp',
  ],
  '07': [
    'assets/baltika/01.webp',
    'assets/baltika/02.webp',
    'assets/baltika/03.webp',
    'assets/baltika/04.webp',
    'assets/baltika/05.webp',
    'assets/baltika/06.webp',
    'assets/baltika/07.webp',
    'assets/baltika/08.webp',
    'assets/baltika/09.webp',
    'assets/baltika/11.webp',
    'assets/baltika/10.webp',
  ],
  '02': [
    'assets/delti/00.webp',
    'assets/delti/01.webp',
    'assets/delti/02.webp',
    'assets/delti/03.webp',
    'assets/delti/04.webp',
    'assets/delti/05.webp',
    'assets/delti/06.webp',
    'assets/delti/07.webp',
    'assets/delti/08.webp',
    'assets/delti/09.webp',
    'assets/delti/10.webp',
  ],
  '08': [
    'assets/ariant/00.webp',
    'assets/ariant/01.webp',
    'assets/ariant/02.webp',
    'assets/ariant/03.webp',
    'assets/ariant/04.webp',
    'assets/ariant/05.webp',
    'assets/ariant/06.webp',
    'assets/ariant/07.webp',
    'assets/ariant/08.webp',
    'assets/ariant/09.webp',
    'assets/ariant/10.webp',
  ],
  '04': [
    'assets/skorey-zaley/01.webp',
    'assets/skorey-zaley/02.webp',
    'assets/skorey-zaley/03.webp',
    'assets/skorey-zaley/04.webp',
    'assets/skorey-zaley/05.webp',
    'assets/skorey-zaley/06.webp',
    'assets/skorey-zaley/07.webp',
    'assets/skorey-zaley/08.webp',
    'assets/skorey-zaley/09.webp',
    'assets/skorey-zaley/10.webp',
    'assets/skorey-zaley/11.webp',
    'assets/skorey-zaley/12.webp',
    'assets/skorey-zaley/13.webp',
    'assets/skorey-zaley/14.webp',
    'assets/skorey-zaley/15.webp',
    'assets/skorey-zaley/16.webp',
    'assets/skorey-zaley/17.webp',
  ],
};
const caseExtraDetails = {
  "01": {
    "year": "2026",
    "agency": "Adelt",
    "role": "Дизайн сайта · конфигуратор",
    "url": "https://www.figma.com/design/jyoDNhootf1LCfCI6cvd2W/portfolio-cases?node-id=2-19021&t=qZ12Di87iAvgHTMc-1",
    "linkLabel": "Смотреть в Figma",
    "linkLabelEn": "View in Figma",
    "linkType": "figma"
  },
  "03": {
    "year": "2026",
    "agency": "Xpage",
    "role": "корпоративный сайт",
    "url": "https://psgacademy.ru/",
    "linkLabel": "psgacademy.ru"
  },
  "04": {
    "year": "2026",
    "agency": "Xpage",
    "role": "личный кабинет · мобильное приложение · сайт",
    "url": "https://www.figma.com/design/jyoDNhootf1LCfCI6cvd2W/portfolio-cases?node-id=9-16518&t=XiDohz8Tda7XCvYp-1",
    "linkLabel": "Смотреть в Figma",
    "linkLabelEn": "View in Figma",
    "linkType": "figma"
  },
  "02": {
    "year": "2026",
    "agency": "Adelt",
    "role": "дизайн лендинга · смм",
    "url": "https://www.figma.com/design/jyoDNhootf1LCfCI6cvd2W/portfolio-cases?node-id=5-17308&t=XiDohz8Tda7XCvYp-1",
    "linkLabel": "Смотреть в Figma",
    "linkLabelEn": "View in Figma",
    "linkType": "figma"
  },
  "06": {
    "year": "2026",
    "agency": "Xpage",
    "role": "портал · личный кабинет · интернет-магазин",
    "url": "https://xn----7sbbdcq0cirx5f.xn--p1ai/",
    "linkLabel": "ваш-ломбард.рф (MVP)"
  },
  "08": {
    "year": "2026",
    "agency": "Xpage",
    "role": "корпоративный сайт",
    "url": "https://www.figma.com/design/jyoDNhootf1LCfCI6cvd2W/portfolio-cases?node-id=7-23337&t=XiDohz8Tda7XCvYp-1",
    "linkLabel": "Смотреть в Figma",
    "linkLabelEn": "View in Figma",
    "linkType": "figma"
  },
  "05": {
    "year": "2026",
    "role": "дизайн-концепция",
    "url": "https://angmastidesign.github.io/monobyangela/",
    "linkLabel": "Смотреть интерактивную концепцию",
    "linkLabelEn": "View interactive concept"
  },
  "07": {
    "year": "2025",
    "agency": "Xpage",
    "role": "e-commerce · личный кабинет",
    "url": "https://shop.fc-baltika.ru/",
    "linkLabel": "shop.fc-baltika.ru"
  }
};

function initCaseViewer(cases) {
  const viewer = document.querySelector('.case-viewer');
  const surface = viewer.querySelector('.case-surface');
  const mosaic = viewer.querySelector('.case-mosaic');
  const back = viewer.querySelector('.case-back');
  const hint = viewer.querySelector('.case-drag-hint');
  const details = viewer.querySelector('.case-details');
  const more = viewer.querySelector('.case-more');
  const info = viewer.querySelector('#case-detail-panel');
  const columns = 5;
  const rows = 6;
  const tiles = Array.from({ length: columns * rows }, () => {
    const image = new Image();
    image.className = 'case-tile';
    image.alt = '';
    image.draggable = false;
    const refresh = () => { if (viewer.open && !frame) render(); };
    image.addEventListener('load', refresh);
    image.addEventListener('error', refresh);
    mosaic.append(image);
    return image;
  });
  let drawLens;
  let lensEnergy = 0;
  const coverFor = number => 'assets/case-' + number + '.webp';
  const modulo = (value, length) => ((value % length) + length) % length;
  let images = [];
  let tileWidth = 0;
  let tileHeight = 0;
  let stepX = 0;
  let stepY = 0;
  let x = 0;
  let y = 0;
  let goalX = 0;
  let goalY = 0;
  let frame = 0;
  let timestamp = 0;
  let pointer = null;
  let opener = null;
  let closeTimer = 0;

  function setExpanded(expanded) {
    more.setAttribute('aria-expanded', expanded);
    info.inert = !expanded;
    details.toggleAttribute('data-expanded', expanded);
  }

  function render() {
    const width = surface.clientWidth;
    const height = surface.clientHeight;
    const left = (width - tileWidth) / 2 + x;
    const top = (height - tileHeight) / 2 + y;
    const bleed = drawLens && !motion.matches ? (CASE_LENS_OVERSCAN - 1) / 2 : 0;
    const startColumn = Math.floor((-left - width * bleed) / stepX);
    const layout = [];
    let visibleTilesReady = true;
    for (let column = 0; column < columns; column++) {
      const col = startColumn + column;
      const stagger = modulo(col, 2) * stepY * .57;
      const startRow = Math.floor((-top - stagger - height * bleed) / stepY);
      for (let row = 0; row < rows; row++) {
        const line = startRow + row;
        const tile = tiles[column * rows + row];
        const src = images[modulo(col * 3 + line, images.length)];
        if (tile.getAttribute('src') !== src) tile.src = src;
        const tx = left + col * stepX;
        const ty = top + stagger + line * stepY;
        if (tx < width && tx + tileWidth > 0 && ty < height && ty + tileHeight > 0) {
          visibleTilesReady &&= tile.complete;
        }
        tile.style.transform = `translate3d(${tx}px,${ty}px,0)`;
        if (drawLens) layout.push({ tile, x: tx, y: ty, w: tileWidth, h: tileHeight });
      }
    }
    drawLens?.(width, height, layout, motion.matches ? null : lensEnergy);
    if (visibleTilesReady) mosaic.setAttribute('data-ready', '');
  }

  function resize() {
    if (!viewer.open) return;
    const width = surface.clientWidth;
    const gap = mobile.matches ? 4 : Math.max(5, Math.min(9, width / 190));
    tileWidth = width * (mobile.matches ? .71 : .62);
    tileHeight = tileWidth * 1400 / 2040;
    stepX = tileWidth + gap;
    stepY = tileHeight + gap;
    for (const tile of tiles) {
      tile.style.width = tileWidth + 'px';
      tile.style.height = tileHeight + 'px';
    }
    render();
  }

  function animate(now) {
    const elapsed = Math.min(now - timestamp, 40);
    timestamp = now;
    const dx = goalX - x;
    const dy = goalY - y;
    const distance = Math.hypot(dx, dy);
    const blend = motion.matches ? 1 : 1 - Math.exp(-elapsed / (pointer ? 40 : 110));
    x += distance < .25 ? dx : dx * blend;
    y += distance < .25 ? dy : dy * blend;
    lensEnergy = Math.min(1, distance / 95);
    render();
    frame = distance < .25 ? 0 : requestAnimationFrame(animate);
  }

  function schedule() {
    if (frame) return;
    timestamp = performance.now();
    frame = requestAnimationFrame(animate);
  }

  function close() {
    if (!viewer.open || viewer.hasAttribute('data-closing')) return;
    if (motion.matches) {
      viewer.close();
      return;
    }
    viewer.setAttribute('data-closing', '');
    closeTimer = setTimeout(() => viewer.close(), 260);
  }

  viewer.addEventListener('animationend', event => {
    if (event.animationName === 'case-leave') viewer.close();
  });
  viewer.addEventListener('cancel', event => {
    event.preventDefault();
    if (!info.inert) {
      setExpanded(false);
      more.focus();
    } else close();
  });
  viewer.addEventListener('close', () => {
    clearTimeout(closeTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    surface.removeAttribute('data-dragging');
    viewer.removeAttribute('data-closing');
    if (opener?.tabIndex === 0) opener.focus({ preventScroll: true });
    opener = null;
  });
  back.addEventListener('click', close);
  more.addEventListener('click', () => setExpanded(info.inert));
  addEventListener('resize', resize);

  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer) return;
    surface.setPointerCapture(event.pointerId);
    goalX = x;
    goalY = y;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, time: performance.now() };
    surface.setAttribute('data-dragging', '');
  });
  function resetHint() {
    hint.style.removeProperty('--hint-x');
    hint.style.removeProperty('--hint-y');
  }
  surface.addEventListener('pointerleave', resetHint);
  viewer.addEventListener('close', resetHint);
  motion.addEventListener('change', () => {
    resetHint();
    resize();
  });
  surface.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && !mobile.matches && !motion.matches) {
      const width = surface.clientWidth;
      const height = surface.clientHeight;
      const left = Math.max(12, Math.min(width - hint.offsetWidth - 12, event.clientX + 24));
      const top = Math.max(64, Math.min(height - 58, event.clientY + 12));
      hint.style.setProperty('--hint-x', (left - width * .698) + 'px');
      hint.style.setProperty('--hint-y', (top - height * .56) + 'px');
    }
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    const now = performance.now();
    const elapsed = Math.max(8, now - pointer.time);
    goalX += dx;
    goalY += dy;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: dx / elapsed, dy: dy / elapsed, time: now };
    schedule();
  });
  function stopDrag(event) {
    if (pointer?.id !== event.pointerId) return;
    if (event.type === 'pointerup' && !motion.matches && performance.now() - pointer.time < 85) {
      goalX += Math.max(-180, Math.min(180, pointer.dx * 125));
      goalY += Math.max(-180, Math.min(180, pointer.dy * 125));
    }
    pointer = null;
    surface.removeAttribute('data-dragging');
    schedule();
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) surface.addEventListener(event, stopDrag);
  surface.addEventListener('wheel', event => {
    if (event.ctrlKey) return;
    event.preventDefault();
    const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? surface.clientHeight : 1;
    goalX -= event.deltaX * multiplier;
    goalY -= event.deltaY * multiplier;
    schedule();
  }, { passive: false });
  surface.addEventListener('keydown', event => {
    const directions = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    if (!Object.hasOwn(directions, event.key)) return;
    event.preventDefault();
    const [dx, dy] = directions[event.key];
    goalX += dx * stepX;
    goalY += dy * stepY;
    schedule();
  });

  const agencyField = info.querySelector('.case-detail-agency');
  const agencyLink = agencyField.querySelector('a');
  const agencyLabel = agencyLink.querySelector('span');
  const projectLink = info.querySelector('.case-detail-link a');
  const projectPlaceholder = projectLink.nextElementSibling;
  const projectLinkHeading = projectLink.closest('.case-detail-link').firstElementChild;
  const defaultLinkHeading = projectLinkHeading.textContent;
  function scrambleProjectLink() {
    if (projectLink.dataset.label) scramble(projectLink, projectLink.dataset.label);
  }
  projectLink.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') scrambleProjectLink(); });
  projectLink.addEventListener('focusin', () => { if (projectLink.matches(':focus-visible')) scrambleProjectLink(); });

  const agencyUrls = new Map([...document.querySelectorAll('#resume-work h3 a')].map(link => [link.textContent.trim(), link.href]));
  function scrambleAgency() {
    if (agencyLink.dataset.label) scramble(agencyLabel, agencyLink.dataset.label);
  }
  agencyLink.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') scrambleAgency(); });
  agencyLink.addEventListener('focusin', () => { if (agencyLink.matches(':focus-visible')) scrambleAgency(); });

  function showFact(name, value) {
    const fact = info.querySelector('.case-detail-' + name);
    fact.hidden = !value;
    fact.querySelector('p').textContent = value || '';
  }

  return (index, card) => {
    if (viewer.open) return;
    const [number, name, summary] = cases[index];
    const fields = caseExtraDetails[number] || {};
    images = caseImageSets[number]?.length ? caseImageSets[number] : [coverFor(number), ...cases.filter(item => item[0] !== number).map(item => coverFor(item[0]))];
    opener = card;
    viewer.setAttribute('aria-label', (siteEnglish ? 'Project gallery: ' : 'Галерея проекта ') + name);
    info.querySelector('h2').textContent = name;
    info.querySelector('.case-detail-summary').textContent = summary;
    const agencyUrl = agencyUrls.get(fields.agency);
    agencyField.hidden = !agencyUrl;
    cancelAnimationFrame(animations.get(agencyLabel));
    agencyLabel.textContent = fields.agency || '';
    agencyLink.dataset.label = fields.agency || '';
    if (agencyUrl) {
      agencyLink.href = agencyUrl;
      agencyLink.setAttribute('aria-label', fields.agency);
    } else agencyLink.removeAttribute('href');
    projectLinkHeading.textContent = fields.linkType === 'figma'
      ? (siteEnglish ? 'Design files' : 'Макеты')
      : defaultLinkHeading;
    cancelAnimationFrame(animations.get(projectLink));
    projectLink.hidden = !fields.url;
    projectPlaceholder.hidden = Boolean(fields.url);
    if (fields.url) {
      projectLink.href = fields.url;
      const label = siteEnglish ? (fields.linkLabelEn ?? fields.linkLabel) : fields.linkLabel;
      projectLink.dataset.label = label;
      projectLink.textContent = label;
      projectLink.setAttribute('aria-label', label);
    }
    else {
      projectLink.removeAttribute('href');
      delete projectLink.dataset.label;
    }
    showFact('year', fields.year);
    setExpanded(false);
    x = y = goalX = goalY = 0;
    lensEnergy = 0;
    mosaic.removeAttribute('data-ready');
    viewer.showModal();
    if (drawLens === undefined) drawLens = typeof createCaseLens === 'function' ? createCaseLens(mosaic) : null;
    resize();
  };
}

function initProjects() {
  const cases = [
    ["01", "Nirva", "Nirva — ИИ-ассистент в формате украшения, который объединяет технологии эмоционального благополучия и эстетику ювелирного украшения. В дизайн-концепции сайта я раскрыла обе стороны продукта через интерактив, анимации и 3D-визуализацию, а на странице товара предусмотрела пошаговый конфигуратор для создания индивидуального украшения", "2026 · Дизайн сайта · конфигуратор"],
    ["03", "PSG Academy Russia", "PSG Academy Russia — детская футбольная академия под управлением легендарного французского клуба Paris Saint-Germain. Я разработала дизайн сайта, в котором футбольная эстетика сочетается с выразительным интерактивом и продуманным UX, — проект получил высокую оценку управляющей компании PSG Academy в Париже", "2026 · корпоративный сайт"],
    ["04", "Скорей Залей", "«Скорей Залей» — сервис топливных карт с собственной цифровой инфраструктурой для транспортного бизнеса. Я спроектировала три продукта экосистемы — веб-сервис с кабинетами менеджера и диспетчера, мобильное приложение водителя и корпоративный сайт, учитывая специфику задач каждой аудитории", "2026 · личный кабинет · мобильное приложение · сайт"],
    ["02", "Delti", "Delti — компания, которая помогает бизнесу повышать видимость в ответах ИИ-сервисов. За два дня я разработала визуальный стиль, лендинг и материалы для социальных сетей, объединив в дизайне дружелюбную коммуникацию и технологичную эстетику", "2026 · дизайн лендинга · смм"],
    ["06", "Ваш Ломбард", "«Ваш Ломбард» — экосистема цифровых продуктов, объединяющая услуги ломбарда и интернет-торговлю. Я спроектировала корпоративный сайт на 30+ страниц, интернет-магазин и личный кабинет, проработав пользовательские сценарии от расчёта стоимости займа до управления залоговым имуществом", "2026 · портал · личный кабинет · интернет-магазин"],
    ["08", "Ариант", "«Ариант» — крупнейший производитель мясной продукции на Урале с собственной производственной экосистемой. В основу дизайн-концепции сайта я заложила интерактивный сторителлинг, который объединяет разные направления деятельности холдинга в единую визуальную историю", "2026 · корпоративный сайт"],
    ["05", "Mono", "Mono — концепция сайта для строительной компании, разработанная в рамках тестового задания для международной дизайн-студии. Вдохновившись идеей единства, заложенной в названии, я объединила три направления деятельности компании в одном интерактивном экране и реализовала концепцию с помощью Claude Code", "2026 · дизайн-концепция"],
    ["07", "Фан-шоп ФК «Балтика»", "Фан-шоп ФК «Балтика» — официальный интернет-магазин атрибутики и мерча футбольного клуба. Я разработала дизайн главной страницы, каталога и карточки товара, совместив визуальную идентичность команды с удобным пользовательским опытом онлайн-покупок", "2025 · e-commerce · личный кабинет"],
  ];
  if (siteEnglish) cases.forEach(([id], index) => { cases[index] = [id, ...englishCases[id]]; });
  const openCase = initCaseViewer(cases);
  const section = document.querySelector('#projects');
  const stage = section.querySelector('.projects-stage');
  const list = stage.querySelector('.project-cards');
  const title = stage.querySelector('#project-title');
  const description = stage.querySelector('#project-description');
  const meta = stage.querySelector('#project-meta');
  const indexLabel = stage.querySelector('#project-index');
  const view = stage.querySelector('.project-view');
  const source = collage.querySelector('.nirva');
  const sourceReflection = refraction.querySelector('.nirva');
  const flight = document.createElement('div');
  flight.className = 'project-flight';
  flight.hidden = true;
  flight.setAttribute('aria-hidden', 'true');
  flight.append(source.querySelector('img').cloneNode());
  document.body.append(flight);
  const liquidFilter = document.querySelector('#water').cloneNode(true);
  liquidFilter.id = 'project-water';
  const liquidWaves = [...liquidFilter.querySelectorAll('feDisplacementMap')];
  liquidWaves.forEach(wave => wave.removeAttribute('id'));
  document.querySelector('#water').after(liquidFilter);

  const projectCards = cases.map(([number, name], index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.setAttribute('aria-label', (siteEnglish ? 'Open project: ' : 'Открыть проект ') + name);
    card.setAttribute('aria-haspopup', 'dialog');
    card.addEventListener('click', () => openCase(index, card));
    card.className = 'project-card';
    const image = new Image();
    image.src = 'assets/case-' + number + '.webp';
    image.alt = name;
    const liquid = image.cloneNode();
    liquid.alt = '';
    liquid.className = 'case-liquid';
    liquid.setAttribute('aria-hidden', 'true');
    card.append(image, liquid);
    list.append(card);
    return card;
  });
  section.style.setProperty('--project-steps', cases.length - 1);

  let active = -1;
  let copySeen = false;
  let scrollRequest = 0;
  let hovering = null;
  let liquidFrame = 0;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function stopLiquid() {
    hovering?.classList.remove('liquid');
    hovering = null;
    cancelAnimationFrame(liquidFrame);
    liquidFrame = 0;
  }

  function animateLiquid(now) {
    const wave = 17 + 3 * Math.sin(now / 310);
    liquidWaves.forEach((element, index) => {
      element.setAttribute('scale', (wave + [0, 15, -15][index]).toFixed(2));
    });
    liquidFrame = requestAnimationFrame(animateLiquid);
  }

  const aboutPhoto = document.querySelector('.about-photo');
  const portraitLiquid = aboutPhoto.querySelector('img').cloneNode();
  portraitLiquid.className = 'case-liquid';
  portraitLiquid.alt = '';
  portraitLiquid.setAttribute('aria-hidden', 'true');
  aboutPhoto.append(portraitLiquid);

  [...projectCards, aboutPhoto].forEach(card => {
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !motion.matches) playGlitch(card, event);
    });
    card.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || motion.matches) return;
      if (hovering !== card) {
        stopLiquid();
        hovering = card;
        card.classList.add('liquid');
        liquidFrame = requestAnimationFrame(animateLiquid);
      }
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--liquid-x', ((event.clientX - bounds.left) / bounds.width * 100) + '%');
      card.style.setProperty('--liquid-y', ((event.clientY - bounds.top) / bounds.height * 100) + '%');
    });
    card.addEventListener('pointerleave', stopLiquid);
  });

  function revealCopy() {
    const [, name, summary] = cases[active];
    scramble(title, name, { duration: 720, soft: true });
    scramble(description, preventOrphans(summary), { duration: 950, soft: true, inline: true });
  }
  const copyObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    copySeen = true;
    revealCopy();
    copyObserver.disconnect();
  }, { threshold: .12 });
  copyObserver.observe(stage.querySelector('.project-copy'));

  function select(index) {
    if (active === index) return;
    if (hovering) stopLiquid();
    active = index;
    const [, name, summary, category] = cases[index];
    title.textContent = name;
    description.textContent = summary;
    meta.textContent = category;
    indexLabel.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(cases.length).padStart(2, '0');
    projectCards.forEach((card, cardIndex) => {
      const isActive = cardIndex === index;
      card.tabIndex = isActive ? 0 : -1;
      card.setAttribute('aria-hidden', !isActive);
    });
    if (copySeen) revealCopy();
  }

  function updateFlight(sectionTop) {
    const start = sectionTop + scrollY;
    const flying = !motion.matches && sectionTop > 0 && sectionTop < start &&
      !document.documentElement.classList.contains('loading-intro');
    flight.hidden = !flying;
    source.style.visibility = flying ? 'hidden' : '';
    sourceReflection.style.visibility = flying ? 'hidden' : '';
    projectCards[0].style.visibility = flying ? 'hidden' : '';
    if (!flying) return;

    const progress = 1 - sectionTop / start;
    const amount = progress + .35 * Math.sin(Math.PI * progress);
    const origin = source.getBoundingClientRect();
    const target = projectCards[0].getBoundingClientRect();
    const interpolate = (from, to) => from + (to - from) * amount;
    const width = interpolate(origin.width, target.width);
    const height = interpolate(origin.height, target.height);
    flight.style.width = width + 'px';
    flight.style.height = height + 'px';
    // Use viewport-space endpoints so the incoming section cannot pull the cover below the fold.
    const originCenter = origin.top + scrollY + origin.height / 2;
    const targetCenter = target.top - sectionTop + target.height / 2;
    const center = interpolate(originCenter, targetCenter);
    const middle = innerHeight * .51;
    const hold = .65 * Math.sin(Math.PI * progress);
    const flightTop = center + (middle - center) * hold - height / 2;
    const flightLeft = interpolate(origin.left, target.left);
    flight.style.transform = `translate3d(${flightLeft}px,${flightTop}px,0)`;
    collage.style.setProperty('--flight-dx', (flightLeft + width / 2 - origin.left - origin.width / 2) + 'px');
    collage.style.setProperty('--flight-dy', (flightTop + height / 2 - origin.top - origin.height / 2) + 'px');
  }

  function render() {
    scrollRequest = 0;
    const sectionTop = section.getBoundingClientRect().top;
    const stageHeight = stage.clientHeight;
    const distance = Math.max(1, section.offsetHeight - stageHeight);
    const position = clamp(-sectionTop / distance, 0, 1) * (cases.length - 1);
    const activeProject = Math.round(position);
    select(activeProject);
    const cardHeight = projectCards[0].offsetHeight;
    const stacked = mobile.matches;
    const gap = cardHeight * (stacked ? 1.13 : 1.095);
    projectCards.forEach((card, index) => {
      const offset = index - position;
      const weight = Math.min(1, Math.abs(offset));
      const departing = clamp(-offset, 0, 1);
      const y = stacked ? Math.max(0, offset) * gap : offset * gap;
      const scale = stacked ? 1 - departing * .32 : 1 - weight * .145;
      const opacity = stacked ? Math.max(0, 1 - Math.max(0, -offset) * .85) : 1 - weight * .88;
      card.style.setProperty('--case-y', y + 'px');
      card.style.setProperty('--case-scale', scale);
      card.style.setProperty('--case-opacity', opacity);
      card.style.setProperty('--case-z', stacked ? String(index + 1) : index === activeProject ? '2' : '1');
    });
    const heroProgress = motion.matches ? 0 : clamp(scrollY / Math.max(1, hero.offsetHeight), 0, 1);
    const gather = clamp(heroProgress / .62, 0, 1);
    const easedGather = gather * gather * (3 - 2 * gather);
    collage.toggleAttribute('data-gathering', gather > 0);
    collage.style.setProperty('--gather', easedGather);
    collage.style.setProperty('--gather-size', 1 - easedGather * .7);
    collage.style.setProperty('--gather-opacity', 1 - clamp((gather - .85) / .15, 0, 1));
    updateFlight(sectionTop);
  }

  function scheduleRender() {
    if (!scrollRequest) scrollRequest = requestAnimationFrame(render);
  }

  const mobileOpen = stage.querySelector('.project-mobile-open');
  mobileOpen.addEventListener('click', event => {
    event.stopPropagation();
    if (active >= 0) openCase(active, mobileOpen);
  });

  stage.addEventListener('click', event => {
    if (event.target.closest('.project-card') || window.getSelection()?.toString()) return;
    if (active >= 0) openCase(active, projectCards[active]);
  });

  let viewFrame = 0;
  let viewTime = 0;
  let viewX = 0;
  let viewY = 0;
  let targetX = 0;
  let targetY = 0;
  function followPointer(now) {
    const blend = 1 - Math.exp(-Math.min(now - viewTime, 50) / 230);
    viewTime = now;
    viewX += (targetX - viewX) * blend;
    viewY += (targetY - viewY) * blend;
    view.style.setProperty('--view-x', viewX.toFixed(2) + 'px');
    view.style.setProperty('--view-y', viewY.toFixed(2) + 'px');
    viewFrame = Math.hypot(targetX - viewX, targetY - viewY) > .25
      ? requestAnimationFrame(followPointer) : 0;
  }
  function scheduleView() {
    if (viewFrame) return;
    viewTime = performance.now();
    viewFrame = requestAnimationFrame(followPointer);
  }
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || mobile.matches || motion.matches) return;
    const bounds = stage.getBoundingClientRect();
    const x = clamp(event.clientX - bounds.left + 38, view.offsetWidth / 2 + 12, bounds.width - view.offsetWidth / 2 - 12);
    const y = clamp(event.clientY - bounds.top + 16, 90, bounds.height - 26);
    targetX = x - bounds.width * .5;
    targetY = y - bounds.height * .75;
    scheduleView();
  });
  stage.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
    if (!motion.matches) scheduleView();
    stopLiquid();
  });
  addEventListener('scroll', scheduleRender, { passive: true });
  addEventListener('resize', scheduleRender);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      cancelAnimationFrame(viewFrame);
      viewFrame = 0;
      viewX = viewY = targetX = targetY = 0;
      view.style.removeProperty('--view-x');
      view.style.removeProperty('--view-y');
    }
    stopLiquid();
    scheduleRender();
  });
  render();
}

initProjects();

function initAbout() {
  const section = document.querySelector('#about');
  const stage = section.querySelector('.about-stage');
  const intro = stage.querySelector('.about-intro');
  const portrait = stage.querySelector('.about-photo');
  const reviews = document.querySelector('#reviews');
  const left = [...stage.querySelectorAll('.about-note-left > div')];
  const right = [...stage.querySelectorAll('.about-note-right > div')];
  const texts = [...stage.querySelectorAll('.about-note dt, .about-note dd, .about-statement p')].map(element => ({
    element,
    original: [...element.childNodes].map(node => node.cloneNode(true)),
  }));
  function measureLines() {
    for (const { element, original } of texts) {
      element.replaceChildren(...original.map(node => node.cloneNode(true)));
      if (motion.matches || mobile.matches) continue;
      const lines = [];
      const range = document.createRange();
      for (const node of element.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE) continue;
        for (const match of node.textContent.matchAll(/\S+/gu)) {
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const top = range.getBoundingClientRect().top;
          const previous = lines.at(-1);
          if (previous && Math.abs(previous.top - top) < 1) previous.words.push(match[0]);
          else lines.push({ top, words: [match[0]] });
        }
      }
      element.replaceChildren(...lines.map(({ words }) => {
        const line = document.createElement('span');
        line.className = 'about-line';
        line.textContent = words.join(' ');
        return line;
      }));
    }
    for (const note of [...left, ...right]) {
      note.aboutLines = [...note.querySelectorAll('.about-line')].map(element => ({
        element,
        offset: element.offsetTop,
        height: element.offsetHeight,
      }));
    }
  }

  const root = document.documentElement;
  let frame = 0;
  let visualProgress;
  let lastFrameTime;
  const unit = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const smooth = value => value ** 3 * (value * (value * 6 - 15) + 10);
  const mix = (from, to, amount) => from + (to - from) * amount;
  const color = (from, to, amount) => from.map((value, index) => Math.round(mix(value, to[index], amount))).join(' ');
  const headingObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    scramble(intro, preventOrphans(intro.textContent), { duration: 950, soft: true });
    headingObserver.disconnect();
  }, { threshold: .22 });
  headingObserver.observe(intro);

  function render(now = performance.now()) {
    frame = 0;
    const rect = section.getBoundingClientRect();
    const height = stage.clientHeight;
    if (!height) return;
    if (motion.matches) {
      visualProgress = lastFrameTime = undefined;
      root.style.removeProperty('--about-bg');
      root.style.removeProperty('--about-ink');
      return;
    }
    const viewHeight = mobile.matches ? innerHeight : height;
    const enter = ease(unit((viewHeight - rect.top) / (viewHeight * .64)));
    const reviewTop = mobile.matches ? reviews.getBoundingClientRect().top : rect.bottom;
    const leaveStart = viewHeight * (mobile.matches ? .38 : 1);
    const leaving = unit((leaveStart - reviewTop) / (viewHeight * .31));
    const leave = ease(leaving);
    const darkness = enter * (1 - leave);
    root.style.setProperty('--about-bg', color([255, 255, 255], [25, 22, 23], darkness));
    root.style.setProperty('--about-ink', color([25, 22, 23], [255, 255, 255], darkness));

    if (mobile.matches) {
      visualProgress = lastFrameTime = undefined;
      const photo = portrait.getBoundingClientRect();
      const rounding = ease(unit((viewHeight * .85 - photo.top) / (viewHeight * .48)));
      stage.style.setProperty('--mobile-photo-radius', 48 * rounding + 'px');
      return;
    }

    const targetProgress = unit(-rect.top / Math.max(1, section.offsetHeight - height));
    const elapsed = Math.min(now - (lastFrameTime ?? now - 16), 32);
    lastFrameTime = now;
    visualProgress = mix(visualProgress ?? targetProgress, targetProgress, 1 - Math.exp(-elapsed / 170));
    if (Math.abs(visualProgress - targetProgress) > .0003) schedule();
    else {
      visualProgress = targetProgress;
      lastFrameTime = undefined;
    }
    const progress = visualProgress;
    const designScale = mobile.matches ? .85 : Math.min(1.4, Math.max(.65, innerWidth / 1920));
    const arrival = ease(unit(progress / .34));
    const wrap = unit((progress - .34) / (1 - .34));
    const zoom = mix(.7, 1, ease(unit(progress / .47)));
    const portraitHeight = portrait.offsetHeight * zoom;
    const portraitWidth = portrait.offsetWidth * zoom;
    const leftRows = left.map((note, row) => ({ note, row, direction: -1 }));
    const rightRows = right.map((note, index) => ({ note, row: index, direction: 1 }));
    const rows = [...leftRows, ...rightRows];
    const offsets = [0];
    for (let row = 1; row < left.length; row++) {
      const previousHeight = Math.max(left[row - 1].offsetHeight, right[row - 1].offsetHeight);
      offsets.push(offsets[row - 1] + previousHeight + 24 * designScale);
    }
    const noteHeight = Math.max(...rows.map(({ note, row }) => offsets[row] + note.offsetHeight));
    const centeredTop = (height - portraitHeight) / 2;
    const finalTop = Math.max(centeredTop, (mobile.matches ? 64 : 84) + noteHeight + 60);
    const portraitTop = mix(height * .74, centeredTop, arrival) + (finalTop - centeredTop) * ease(wrap);
    const radius = ease(unit((progress - .08) / .25)) * 40;
    const introY = mix(height * .36, -intro.offsetHeight - 22, ease(unit(progress / .48)));
    const approachRange = 75 * designScale;
    const initialY = portraitTop + portraitHeight + 50 + approachRange;
    const noteOpacity = ease(unit((progress - .11) / .15));
    stage.style.setProperty('--about-intro-y', introY + 'px');
    stage.style.setProperty('--about-photo-y', (portraitTop - Math.max(0, height - reviewTop) * .85) + 'px');
    stage.style.setProperty('--about-radius', radius + 'px');
    stage.style.setProperty('--about-note-opacity', noteOpacity);
    stage.style.setProperty('--about-zoom', zoom);

    function moveNote(note, row, direction) {
      const lag = row * .04 + (direction > 0 ? .07 : 0);
      const ascent = smooth(unit((wrap - lag) / (1 - lag)));
      const start = initialY + offsets[row];
      const end = finalTop - 60 - noteHeight + offsets[row];
      const y = mix(start, end, ascent);
      const target = portraitTop + portraitHeight / 2;
      const halfHeight = portraitHeight / 2;
      const corner = Math.min(radius, portraitWidth / 2, halfHeight);
      const columnGap = mobile.matches ? 10 : 30 * Math.min(1.4, Math.max(.65, innerWidth / 1920));
      const clearance = mobile.matches ? Math.min(50, Math.max(24, (innerWidth - portraitWidth) / 2 - note.offsetWidth - 8)) : 50;
      const outerRadius = corner + clearance;
      note.style.setProperty('--note-y', y + 'px');
      for (const line of note.aboutLines ?? []) {
        const first = y + line.offset;
        const nearest = Math.max(first, Math.min(first + line.height, target));
        const distance = Math.abs(nearest - target);
        const cornerY = Math.min(outerRadius, Math.max(0, distance - halfHeight + corner));
        const edge = portraitWidth / 2 - corner + Math.sqrt(Math.max(0, outerRadius ** 2 - cornerY ** 2));
        const fadeDistance = nearest > target ? approachRange : 10;
        const approach = 1 - smooth(unit((distance - halfHeight - clearance) / fadeDistance));
        const spread = wrap === 1 ? 0 : Math.max(0, edge - columnGap) * approach;
        line.element.style.setProperty('--line-x', (direction * spread) + 'px');
      }
    }
    rows.forEach(({ note, row, direction }) => moveNote(note, row, direction));
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  addEventListener('scroll', schedule, { passive: true });
  function refresh() {
    measureLines();
    schedule();
  }
  addEventListener('resize', refresh);
  motion.addEventListener('change', refresh);
  portrait.addEventListener('load', schedule);
  document.fonts.ready.then(refresh);
  measureLines();
  render();
}

initAbout();

function initReviews() {
  const section = document.querySelector('#reviews');
  const quote = section.querySelector('.review-quote');
  const credit = section.querySelector('.review-credit');
  const buttons = [...section.querySelectorAll('.review-choices button')];
  const firstReview = { text: quote.textContent, name: credit.querySelector('span').textContent, role: credit.querySelector('small').textContent };
  const reviews = siteEnglish ? [
    firstReview,
    {
      text: 'Angela can break even a complex task into clear steps. She makes things easy for the whole team, from the first conversations with colleagues through to handing off designs to developers',
      name: 'Vladislav Nefyodov',
      role: 'Head of Design, Xpage',
    },
    {
      text: 'The site Angela designed for us was also well received by PSG Academy’s management company in Paris. We’ve seen many sports school websites in Russia and across Europe, and I can’t think of another one like ours',
      name: 'Pavel Pecherskikh',
      role: 'CMO, PSG Academy Russia',
    },
  ] : [
    firstReview,
    {
      text: 'Ангела умеет разложить даже сложную задачу на понятные шаги. С ней легко работать всей команде, от первых обсуждений с коллегами до передачи макетов разработчикам',
      name: 'Владислав Нефёдов',
      role: 'Руководитель отдела дизайна, xpage',
    },
    {
      text: 'Дизайн, который Ангела сделала для нас, оценили и в управляющей компании PSG Academy в Париже. Мы видели много сайтов спортивных школ и в России, и в Европе, и я не припомню ни одного похожего на наш',
      name: 'Павел Печёрских',
      role: 'CMO, PSG Academy Russia',
    },
  ];
  for (const review of reviews) {
    const sizing = document.createElement('span');
    sizing.className = 'review-quote review-sizing';
    sizing.setAttribute('aria-hidden', 'true');
    sizing.textContent = review.text;
    quote.before(sizing);
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    const review = reviews[index];
    buttons.forEach((choice, current) => choice.setAttribute('aria-pressed', current === index));
    scramble(quote, review.text, { duration: 950, soft: true });
    credit.querySelector('span').textContent = review.name;
    credit.querySelector('small').textContent = review.role;
  }));
}

initReviews();

function initResume() {
  const dialog = document.querySelector('#resume');
  const scroller = dialog.querySelector('.resume-scroll');
  const closeButton = dialog.querySelector('[data-resume-close]');
  const tabBar = dialog.querySelector('.resume-tabs');
  const tabs = [...dialog.querySelectorAll('[role=tab]')];
  let opener = null;
  let timer;
  let activeTab = 0;
  let hoveredTab = null;

  function positionIndicator(tab = hoveredTab ?? tabs[activeTab], left = tab.offsetLeft) {
    tabBar.style.setProperty('--tab-width', tab.offsetWidth + 'px');
    tabBar.style.setProperty('--tab-left', left + 'px');
  }

  tabBar.addEventListener('pointermove', event => {
    const tab = event.target.closest('[role=tab]');
    if (event.pointerType !== 'mouse' || !tab) return;
    hoveredTab = tab;
    const x = event.clientX - tabBar.getBoundingClientRect().left;
    positionIndicator(tab, Math.max(0, Math.min(x - tab.offsetWidth / 2, tabBar.clientWidth - tab.offsetWidth)));
  });
  tabBar.addEventListener('pointerleave', () => {
    hoveredTab = null;
    positionIndicator();
  });
  new ResizeObserver(() => positionIndicator()).observe(tabBar);

  function select(index) {
    activeTab = index;
    tabs.forEach((tab, current) => {
      const selected = index === current;
      tab.setAttribute('aria-selected', selected);
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    });
    positionIndicator(tabs[index]);
  }

  function close() {
    if (!dialog.open || dialog.hasAttribute('data-closing')) return;
    if (motion.matches) {
      dialog.close();
      return;
    }
    dialog.setAttribute('data-closing', '');
    timer = setTimeout(() => dialog.close(), 300);
  }

  document.querySelectorAll('[data-resume-open]').forEach(button => button.addEventListener('click', () => {
    if (dialog.open) return;
    cancelWheel();
    opener = menuPanel.contains(button) ? menuToggle : button;
    setMenu(false);
    setPopover(false);
    hoveredTab = null;
    dialog.showModal();
    select(0);
    scroller.scrollTop = 0;
  }));
  closeButton.addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('animationend', event => {
    if (event.animationName === 'resume-out') dialog.close();
  });
  dialog.addEventListener('close', () => {
    clearTimeout(timer);
    dialog.removeAttribute('data-closing');
    opener?.focus({ preventScroll: true });
    opener = null;
  });
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      const directions = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(directions, event.key)) return;
      event.preventDefault();
      select(directions[event.key]);
      tabs[directions[event.key]].focus();
    });
  });
}

initResume();

function initFinalContact(section) {
  const pink = section.classList.contains('final-contact--pink');
  const stage = section.querySelector('.final-stage');
  const frame = section.querySelector('.final-frame');
  const card = section.querySelector('.final-card');
  const canvas = section.querySelector('.final-code');
  const context = canvas.getContext('2d');
  const cursor = section.querySelector('.final-cursor');
  const word = section.querySelector('.final-word');
  const toggle = section.querySelector('.final-actions [aria-expanded]');
  const links = section.querySelector('.final-links');
  const outline = section.querySelector('.final-outline');
  const tag = outline.querySelector('.final-tag');
  const revealColor = pink ? 'rgb(255 255 255 / 40%)' : getComputedStyle(section).getPropertyValue('--pink').trim();
  const hoverArea = pink ? stage : card;
  const words = siteEnglish ? ['talk', 'collaborate', 'design'] : ['пообщаться', 'поработать', 'подизайнить'];
  let wordIndex = 0;
  let deleting = true;
  let visible = false;
  let typeTimer;
  let cursorTimer;
  let scrollUpdate = 0;
  let digits = [];
  let pointer = null;
  let previousPointer = null;
  let codeFrame = 0;
  let codeTime = 0;
  let strokeTimer;
  let stroke = null;

  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(links.hidden));
    links.hidden = !links.hidden;
  });

  function typeWord() {
    const current = words[wordIndex];
    const length = word.textContent.length + (deleting ? -1 : 1);
    word.textContent = current.slice(0, length);
    let delay = deleting ? 55 : 95;
    if (length === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 190;
    } else if (length === current.length) {
      deleting = true;
      delay = 1900;
    }
    typeTimer = setTimeout(typeWord, delay);
  }

  function moveCursor() {
    const bounds = stage.getBoundingClientRect();
    const cardEdge = frame.getBoundingClientRect().right - bounds.left;
    const minX = cardEdge + 24;
    const maxX = bounds.width - cursor.offsetWidth - 24;
    if (maxX <= minX) {
      cursor.style.visibility = 'hidden';
      return;
    }
    const x = minX + Math.random() * (maxX - minX);
    const y = 110 + Math.random() * Math.max(0, bounds.height - 185);
    cursor.style.transition = cursor.style.visibility === 'visible' ? 'transform 1.25s cubic-bezier(.36,.03,.24,1)' : 'none';
    cursor.style.transform = `translate(${x}px,${y}px)`;
    cursor.style.visibility = 'visible';
    cursorTimer = setTimeout(moveCursor, 1450 + Math.random() * 1000);
  }

  function stopMotion() {
    clearTimeout(typeTimer);
    clearTimeout(cursorTimer);
    clearTimeout(strokeTimer);
    stroke = null;
    cursor.style.visibility = 'hidden';
  }

  function startMotion() {
    stopMotion();
    if (!visible || motion.matches) return;
    typeTimer = setTimeout(typeWord, 1650);
    moveCursor();
    if (pink && mobile.matches && context) strokeTimer = setTimeout(startStroke, 400);
  }

  function startStroke() {
    if (!visible || motion.matches || !mobile.matches) return;
    const rect = canvas.getBoundingClientRect();
    const area = outline.getBoundingClientRect();
    const x = area.left - rect.left + area.width * (.14 + Math.random() * .4);
    const y = Math.max(92, area.top - rect.top + area.height * (.10 + Math.random() * .62));
    stroke = { x, y, dx: area.width * (.22 + Math.random() * .38), dy: (Math.random() - .5) * 170, start: performance.now() };
    if (!codeFrame) codeFrame = requestAnimationFrame(paintCode);
    strokeTimer = setTimeout(startStroke, 2200 + Math.random() * 1900);
  }

  function updateWidth() {
    scrollUpdate = 0;
    const { top } = section.getBoundingClientRect();
    const progress = motion.matches || frame.matches(':has(:focus-visible)')
      ? 1 : Math.max(0, Math.min(1, (innerHeight * .74 - top) / (innerHeight * .84)));
    const eased = progress * progress * (3 - 2 * progress);
    if (pink) {
      const area = stage.getBoundingClientRect();
      const bounds = frame.getBoundingClientRect();
      const remaining = 1 - eased;
      stage.toggleAttribute('data-pink-full', progress >= 1);
      stage.style.setProperty('--pink-top', (bounds.top - area.top) * remaining + 'px');
      stage.style.setProperty('--pink-bottom', (area.bottom - bounds.bottom) * remaining + 'px');
      const side = Math.max(0, (area.width - tag.offsetWidth) / 2) * remaining;
      stage.style.setProperty('--pink-side', side + 'px');
      frame.style.setProperty('--pink-content-side', Math.max(0, side - (area.width - bounds.width) / 2) + 'px');
      document.body.classList.toggle('final-pink-header',
        area.top + (bounds.top - area.top) * remaining < 32 && area.bottom > 82);
      const pinkBottom = area.bottom - (area.bottom - bounds.bottom) * remaining;
      const coordinateY = innerHeight - 22;
      document.body.classList.toggle('final-pink-coordinates',
        progress === 1 && area.top <= coordinateY && pinkBottom >= coordinateY);
    } else {
      frame.style.setProperty('--final-inset', (40 * (1 - eased)) + '%');
    }
  }

  function scheduleWidth() {
    if (!scrollUpdate) scrollUpdate = requestAnimationFrame(updateWidth);
  }

  function sizeCode() {
    if (!context) return;
    const { width, height } = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.font = '12px Geist, monospace';
    digits = [];
    for (let y = 14; y < height; y += 17) {
      for (let x = 9; x < width; x += 13) {
        digits.push({
          x, y, value: Math.floor(Math.random() * 10), opacity: 0, crest: 0, phase: 0,
        });
      }
    }
  }

  function clearCode() {
    context?.clearRect(0, 0, canvas.width, canvas.height);
  }

  function paintCode(now) {
    codeFrame = 0;
    const elapsed = codeTime ? Math.min(now - codeTime, 48) : 16;
    codeTime = now;
    const rise = 1 - Math.exp(-elapsed / 85);
    const fall = Math.exp(-elapsed / 490);
    if (stroke) {
      const progress = Math.max(0, Math.min(1, (now - stroke.start) / 880));
      pointer = {
        x: stroke.x + stroke.dx * progress,
        y: stroke.y + stroke.dy * progress + 30 * Math.sin(progress * Math.PI),
      };
      if (progress === 1) stroke = null;
    }
    const from = previousPointer ?? pointer;
    const dx = pointer ? pointer.x - from.x : 0;
    const dy = pointer ? pointer.y - from.y : 0;
    const travel = dx * dx + dy * dy;
    let fading = false;

    clearCode();
    context.fillStyle = pink ? 'rgb(255 255 255 / 40%)' : revealColor;
    for (const digit of digits) {
      let target = 0;
      let distance = 0;
      if (pointer) {
        const along = travel ? Math.max(0, Math.min(1, ((digit.x - from.x) * dx + (digit.y - from.y) * dy) / travel)) : 0;
        distance = Math.hypot(digit.x - from.x - dx * along, digit.y - from.y - dy * along);
        const edge = 126 + 19 * Math.sin(digit.x * .029 + digit.y * .017 - now * .0016);
        const strength = Math.max(0, 1 - distance / edge);
        target = strength * strength * (3 - 2 * strength);
      }

      if (target > digit.opacity) {
        if (digit.opacity === 0) {
          digit.crest = 0;
          digit.phase = distance * .055 + Math.sin(digit.y * .03);
        }
        digit.opacity += (target - digit.opacity) * rise;
        digit.crest = Math.max(digit.crest, digit.opacity);
      } else {
        digit.opacity = Math.max(target, digit.opacity * fall);
      }
      if (digit.opacity < .008) {
        digit.opacity = 0;
        continue;
      }

      fading = true;
      const residue = Math.max(0, (digit.crest - digit.opacity) / digit.crest);
      const wave = digit.phase - now * .0052;
      const x = digit.x + Math.sin(wave + digit.y * .023) * (1 + residue * 5);
      const y = digit.y + Math.cos(wave + digit.x * .021) * (1 + residue * 4);
      const opacity = digit.opacity * (.75 + .25 * Math.cos(wave));
      const lighter = Math.max(0, Math.min(1, (residue - .18) / .32));
      if (lighter < 1) {
        context.globalAlpha = opacity * (1 - lighter);
        context.fillText(digit.value, x, y);
      }
      if (lighter > 0) {
        context.globalAlpha = opacity * lighter;
        context.fillText(residue > .79 ? '·' : '~', x, y);
      }
    }
    context.globalAlpha = 1;
    previousPointer = pointer;
    pointer = null;
    if (stroke || fading) codeFrame = requestAnimationFrame(paintCode);
    else codeTime = 0;
  }

  hoverArea.addEventListener('pointermove', event => {
    if (!context || motion.matches || mobile.matches || event.pointerType !== 'mouse') return;
    if (pink) {
      const area = outline.getBoundingClientRect();
      if (event.clientX < area.left || event.clientX > area.right ||
          event.clientY < area.top || event.clientY > area.bottom) {
        pointer = previousPointer = null;
        return;
      }
    }
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (!codeFrame) codeFrame = requestAnimationFrame(paintCode);
  });
  hoverArea.addEventListener('pointerleave', () => {
    pointer = previousPointer = null;
  });
  new ResizeObserver(sizeCode).observe(canvas);
  if (pink) new ResizeObserver(scheduleWidth).observe(frame);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    startMotion();
  }, { threshold: .35 }).observe(stage);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      wordIndex = 0;
      deleting = true;
      word.textContent = words[0];
      pointer = previousPointer = null;
      cancelAnimationFrame(codeFrame);
      codeFrame = codeTime = 0;
      digits.forEach(digit => { digit.opacity = 0; });
      clearCode();
    }
    startMotion();
    scheduleWidth();
  });
  addEventListener('resize', () => {
    clearTimeout(cursorTimer);
    if (visible && !motion.matches) moveCursor();
    scheduleWidth();
  });
  addEventListener('scroll', scheduleWidth, { passive: true });
  mobile.addEventListener('change', startMotion);
  frame.addEventListener('focusin', updateWidth);
  frame.addEventListener('focusout', scheduleWidth);
  updateWidth();
}

document.querySelectorAll('.final-contact').forEach(initFinalContact);
