const body = document.body;
const boot = document.getElementById('boot');
const enterStory = document.getElementById('enterStory');
const progressBar = document.getElementById('progressBar');
const currentYear = document.getElementById('currentYear');
const memoryCard = document.getElementById('memoryCard');
const memoryLabel = document.getElementById('memoryLabel');
const memoryTitle = document.getElementById('memoryTitle');
const memoryText = document.getElementById('memoryText');

const homeMemories = {
  fire: {
    label: 'финальная глава',
    title: 'Огонь не торопится',
    text: 'Здесь нет дедлайна и следующего релиза. Только тихий вечер, тепло и место, куда можно вернуться.'
  },
  book: {
    label: 'Хару',
    title: 'Страница с пометкой',
    text: '«Живым становится не то, что никогда не ошибается, а то, что сохраняет след от каждой ошибки».'
  },
  cat: {
    label: 'хозяин дома',
    title: 'Лучшее место снова занято',
    text: 'Кот пережил все редизайны страницы и не считает нужным открывать pull request.'
  }
};

function closeBoot({ moveFocus = true } = {}) {
  boot.classList.add('closed');
  boot.setAttribute('aria-hidden', 'true');
  boot.setAttribute('inert', '');
  body.classList.remove('booting');
  if (moveFocus) document.querySelector('.header .logo').focus({ preventScroll: true });
}

function openBoot() {
  window.scrollTo({ top: 0, behavior: 'auto' });
  boot.classList.remove('closed');
  boot.removeAttribute('aria-hidden');
  boot.removeAttribute('inert');
  body.classList.add('booting');
  enterStory.focus({ preventScroll: true });
}

enterStory.addEventListener('click', () => closeBoot());

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !boot.classList.contains('closed')) closeBoot();
});

document.getElementById('restartStory').addEventListener('click', openBoot);

function updateProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
}

updateProgress();
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
  : null;

document.querySelectorAll('.reveal').forEach(element => {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add('visible');
});

if ('IntersectionObserver' in window) {
  const chapters = [...document.querySelectorAll('.chapter')];
  const chapterObserver = new IntersectionObserver(entries => {
    const visible = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (visible) {
      const chapter = visible.target;
      currentYear.textContent = chapter.dataset.year;

      let railId = chapter.id;
      if (chapter.classList.contains('lost') || chapter.classList.contains('why-code')) railId = 'origin';
      if (chapter.id === 'lessons') railId = 'site';
      if (chapter.id === 'letter') railId = 'haru';

      document.querySelectorAll('[data-rail]').forEach(link => {
        link.classList.toggle('active', link.dataset.rail === railId);
      });
    }
  }, { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.15, 0.4] });

  chapters.forEach(chapter => chapterObserver.observe(chapter));
}

function openMemory(itemId) {
  const item = homeMemories[itemId];
  if (!item) return;
  memoryLabel.textContent = item.label;
  memoryTitle.textContent = item.title;
  memoryText.textContent = item.text;
  memoryCard.classList.add('open');
  memoryCard.removeAttribute('inert');
  memoryCard.setAttribute('aria-hidden', 'false');
}

function closeMemory() {
  memoryCard.classList.remove('open');
  memoryCard.setAttribute('inert', '');
  memoryCard.setAttribute('aria-hidden', 'true');
}

document.querySelectorAll('[data-home-item]').forEach(button => {
  button.addEventListener('click', () => openMemory(button.dataset.homeItem));
});

document.getElementById('memoryClose').addEventListener('click', closeMemory);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && memoryCard.classList.contains('open')) closeMemory();
});

const homeScene = document.getElementById('home');
const canAnimateRoom = window.matchMedia('(pointer: fine)').matches
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (homeScene && canAnimateRoom) {
  let frame;
  homeScene.addEventListener('pointermove', event => {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = homeScene.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      homeScene.style.setProperty('--room-x', `${x * -12}px`);
      homeScene.style.setProperty('--room-y', `${y * -8}px`);
    });
  });

  homeScene.addEventListener('pointerleave', () => {
    homeScene.style.setProperty('--room-x', '0px');
    homeScene.style.setProperty('--room-y', '0px');
  });
}
