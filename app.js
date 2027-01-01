const room = document.getElementById('room');
const roomCard = document.getElementById('roomCard');
const cardIcon = document.getElementById('roomCardIcon');
const cardKicker = document.getElementById('roomCardKicker');
const cardTitle = document.getElementById('roomCardTitle');
const cardText = document.getElementById('roomCardText');

const roomItems = {
  lamp: {
    icon: '☼',
    kicker: 'тёплый свет',
    title: 'Лампа у окна',
    on: 'Свет снова включён. Хару говорит, что так читать уютнее.',
    off: 'Лампа погасла. Остался только холодный свет дождливого города.'
  },
  book: {
    icon: '⌁',
    kicker: 'сегодня на полях',
    title: 'Книга Хару',
    text: '«Некоторые места становятся домом не сразу. Сначала ты просто однажды решаешь остаться». На полях нарисована маленькая кошачья лапа.'
  },
  window: {
    icon: '⋮',
    kicker: 'за стеклом',
    title: 'Город не спит',
    text: 'Дождь размывает вывески и окна соседних домов. Отсюда весь город кажется тише, чем он есть на самом деле.'
  },
  neko: {
    icon: '⌘',
    kicker: 'за монитором',
    title: 'Neko снова создаёт',
    text: 'На экране десятки строк, заметки и недопитый чай. Если спросить, скоро ли он закончит, ответ всегда один: «ещё чуть-чуть».'
  },
  cat: {
    icon: '⌇',
    kicker: 'хозяин дома',
    title: 'Кот доволен',
    text: 'Он слегка приоткрыл один глаз, принял поглаживание как должное и снова уснул. Ковёр официально занят.'
  }
};

function openRoomCard(itemId) {
  const item = roomItems[itemId];
  if (!item) return;

  if (itemId === 'lamp') {
    const isOff = room.classList.toggle('lamp-off');
    localStorage.setItem('home-lamp-off', String(isOff));
    cardText.textContent = isOff ? item.off : item.on;
  } else {
    cardText.textContent = item.text;
  }

  cardIcon.textContent = item.icon;
  cardKicker.textContent = item.kicker;
  cardTitle.textContent = item.title;
  roomCard.classList.add('open');
  roomCard.removeAttribute('inert');
  roomCard.setAttribute('aria-hidden', 'false');
}

document.querySelectorAll('[data-room-item]').forEach(button => {
  button.addEventListener('click', () => openRoomCard(button.dataset.roomItem));
});

document.getElementById('roomCardClose').addEventListener('click', () => {
  roomCard.classList.remove('open');
  roomCard.setAttribute('inert', '');
  roomCard.setAttribute('aria-hidden', 'true');
});

if (localStorage.getItem('home-lamp-off') === 'true') {
  room.classList.add('lamp-off');
}

function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent = now.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const hour = now.getHours();
  const greeting = hour < 6
    ? 'Дом не спит'
    : hour < 12
      ? 'Тихое утро'
      : hour < 18
        ? 'Мы дома'
        : 'Тёплый вечер';
  document.getElementById('roomGreeting').textContent = greeting;
}

updateClock();
setInterval(updateClock, 30_000);

const header = document.getElementById('siteHeader');
const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 30);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

document.getElementById('exploreButton').addEventListener('click', () => {
  document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
});

document.getElementById('toTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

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

const letterForm = document.getElementById('letterForm');
const letterText = document.getElementById('letterText');
const letterCount = document.getElementById('letterCount');
const formMessage = document.getElementById('formMessage');
const savedNote = document.getElementById('savedNote');
const savedNoteText = document.getElementById('savedNoteText');

function showSavedNote(value) {
  if (!value) return;
  savedNoteText.textContent = value;
  savedNote.hidden = false;
}

showSavedNote(localStorage.getItem('haru-neko-note'));
letterText.addEventListener('input', () => {
  letterCount.textContent = `${letterText.value.length} / 280`;
  formMessage.textContent = '';
});

letterForm.addEventListener('submit', event => {
  event.preventDefault();
  const note = letterText.value.trim();
  if (!note) return;
  localStorage.setItem('haru-neko-note', note);
  showSavedNote(note);
  letterForm.reset();
  letterCount.textContent = '0 / 280';
  formMessage.textContent = 'Записка осталась дома. Спасибо.';
});

let audioContext;
let rainSource;
let rainGain;
const soundToggle = document.getElementById('soundToggle');

function createRainSound() {
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const seconds = 3;
  const buffer = audioContext.createBuffer(2, audioContext.sampleRate * seconds, audioContext.sampleRate);

  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = last * 0.985 + white * 0.015;
      data[i] = last * 2.2;
    }
  }

  rainSource = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  rainGain = audioContext.createGain();
  rainSource.buffer = buffer;
  rainSource.loop = true;
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  rainGain.gain.value = 0.035;
  rainSource.connect(filter).connect(rainGain).connect(audioContext.destination);
  rainSource.start();
}

soundToggle.addEventListener('click', async () => {
  const turningOn = soundToggle.getAttribute('aria-pressed') !== 'true';

  if (turningOn) {
    if (!audioContext || audioContext.state === 'closed') createRainSound();
    if (audioContext.state === 'suspended') await audioContext.resume();
  } else if (audioContext?.state === 'running') {
    await audioContext.suspend();
  }

  soundToggle.setAttribute('aria-pressed', String(turningOn));
  soundToggle.querySelector('.sound-icon').textContent = turningOn ? '◉' : '◌';
});
