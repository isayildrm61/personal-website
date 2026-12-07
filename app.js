// Kartlarda fareyi takip eden ışık + hafif 3D eğilme (sadece PC)
const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

document.querySelectorAll('.card').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--x', `${x}px`);
    card.style.setProperty('--y', `${y}px`);

    if (isDesktopPointer && !card.classList.contains('reflex-card')) {
      const rotateX = ((y / rect.height) - 0.5) * -6;
      const rotateY = ((x / rect.width) - 0.5) * 6;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    }
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// Üst Kaydırma Çubuğu (Scroll Progress)
const scrollProgress = document.getElementById('scroll-progress');
if (scrollProgress) {
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = `${percent}%`;
  });
}

// Cam Efektli Bildirim (Toast)
const toastEl = document.getElementById('toast');
const toastText = document.getElementById('toast-text');
let toastTimer;

function showToast(message) {
  if (!toastEl || !toastText) return;
  toastText.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2400);
}

// Daktilo (Typing) Efekti
const typingEl = document.getElementById('typing-text');
const typingWords = {
  tr: ['YBS Öğrencisi', 'Web Geliştirici', 'Unity & C# ile Oyun Geliştirme', 'TFF Futbol Hakemi'],
  en: ['MIS Student', 'Web Developer', 'Unity & C# Game Development', 'TFF Football Referee'],
};

let wordIdx = 0;
let charIdx = 0;
let isDeleting = false;
let typingTimer;

function runTyping() {
  if (!typingEl) return;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'tr';
  const list = typingWords[lang];
  const currentWord = list[wordIdx % list.length];

  if (isDeleting) {
    charIdx--;
  } else {
    charIdx++;
  }

  typingEl.textContent = currentWord.slice(0, charIdx);

  let delay = isDeleting ? 42 : 78;

  if (!isDeleting && charIdx === currentWord.length) {
    delay = 1600;
    isDeleting = true;
  } else if (isDeleting && charIdx === 0) {
    isDeleting = false;
    wordIdx = (wordIdx + 1) % list.length;
    delay = 350;
  }

  typingTimer = setTimeout(runTyping, delay);
}

function resetTyping() {
  clearTimeout(typingTimer);
  wordIdx = 0;
  charIdx = 0;
  isDeleting = false;
  if (typingEl) typingEl.textContent = '';
  runTyping();
}

runTyping();

// Canlı İstanbul saati
function updateClock() {
  const clockEl = document.getElementById('ist-clock');
  if (!clockEl) return;

  const now = new Date();
  const time = now.toLocaleTimeString('tr-TR', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
  });
  clockEl.textContent = time;
}
updateClock();
setInterval(updateClock, 10000);

// E-posta kopyalama
function copyEmailAddress() {
  navigator.clipboard.writeText('iletisim@isayildirim.web.tr');
  const isEn = document.documentElement.lang === 'en';
  showToast(isEn ? 'Email copied to clipboard' : 'E-posta kopyalandı');

  const copyBtn = document.getElementById('copy-btn');
  if (copyBtn) {
    const span = copyBtn.querySelector('span');
    span.textContent = isEn ? 'Copied!' : 'Kopyalandı!';
    setTimeout(() => {
      const currentLang = document.documentElement.lang;
      span.textContent = span.getAttribute(`data-${currentLang}`);
    }, 2000);
  }
}

document.getElementById('copy-btn')?.addEventListener('click', copyEmailAddress);

// Kategori & Sekme Geçişi (Ana Sayfa / Hakkımda / Projeler / İletişim)
const filterButtons = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.bento .card');
const bentoGrid = document.getElementById('bento-grid');

function applyFilter(tab) {
  if (bentoGrid) {
    bentoGrid.setAttribute('data-view', tab);
  }

  filterButtons.forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-filter') === tab);
  });

  let visibleIdx = 0;
  cards.forEach((card) => {
    const tabs = (card.getAttribute('data-tabs') || '').split(' ');
    const show = tabs.includes(tab);
    card.classList.toggle('hidden', !show);

    if (show) {
      card.style.animation = 'none';
      card.offsetHeight;
      card.style.animation = `fadeUp 0.34s cubic-bezier(0.22, 1, 0.36, 1) ${visibleIdx * 0.04}s backwards`;
      visibleIdx++;
    }
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    applyFilter(btn.getAttribute('data-filter'));
  });
});

document.getElementById('brand-home')?.addEventListener('click', (e) => {
  e.preventDefault();
  applyFilter('home');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

applyFilter('home');

// Hakem Refleks Testi Mini Oyunu
const reflexArena = document.getElementById('reflex-arena');
const reflexMain = document.getElementById('reflex-main');
const reflexSub = document.getElementById('reflex-sub');
const reflexBestEl = document.getElementById('reflex-best');

let reflexState = 'idle'; // idle | waiting | ready | early | result
let reflexTimer = null;
let reflexStartTime = 0;
let lastReactionMs = null;
let bestReactionMs = Number(localStorage.getItem('reflexBest')) || null;

function getReflexRating(ms, isEn) {
  if (ms < 210) return isEn ? 'FIFA Badge Level! ⚡' : 'FIFA Kokartı Seviyesi! ⚡';
  if (ms <= 265) return isEn ? 'Top-Flight Referee Reflex 🎯' : 'Süper Lig Hakemi Refleksi 🎯';
  if (ms <= 340) return isEn ? 'Might Need a VAR Check 👀' : 'VAR Kontrolü Gerekebilir 👀';
  return isEn ? 'Needs a Warm-Up Lap 🏃' : 'Isınma Turu Gerekli 🏃';
}

function updateReflexBestUI() {
  if (!reflexBestEl) return;
  const isEn = document.documentElement.lang === 'en';
  const label = isEn ? 'Best' : 'En İyi';
  reflexBestEl.textContent = bestReactionMs ? `${label}: ${bestReactionMs} ms` : `${label}: -- ms`;
}

function renderReflexUI() {
  if (!reflexArena || !reflexMain || !reflexSub) return;
  const isEn = document.documentElement.lang === 'en';
  reflexArena.className = 'reflex-arena';

  if (reflexState === 'idle') {
    reflexMain.textContent = isEn ? 'Start Test' : 'Testi Başlat';
    reflexSub.textContent = isEn ? 'Tap or click to begin' : 'Başlamak için dokun veya tıkla';
  } else if (reflexState === 'waiting') {
    reflexArena.classList.add('waiting');
    reflexMain.textContent = isEn ? 'Wait for green...' : 'Kırmızıyı takip et...';
    reflexSub.textContent = isEn ? 'Do not blow the whistle early!' : 'Erken düdük çalma!';
  } else if (reflexState === 'ready') {
    reflexArena.classList.add('ready');
    reflexMain.textContent = isEn ? 'CLICK NOW!' : 'ŞİMDİ TIKLA!';
    reflexSub.textContent = isEn ? 'Go! Go! Go!' : 'Hemen bas!';
  } else if (reflexState === 'early') {
    reflexArena.classList.add('early');
    reflexMain.textContent = isEn ? 'Early Whistle! ⚠️' : 'Erken Düdük! ⚠️';
    reflexSub.textContent = isEn ? 'Tap to try again' : 'Tekrar denemek için tıkla';
  } else if (reflexState === 'result' && lastReactionMs !== null) {
    reflexArena.classList.add('result');
    reflexMain.textContent = `${lastReactionMs} ms`;
    const rating = getReflexRating(lastReactionMs, isEn);
    const retry = isEn ? 'Tap to play again' : 'Tekrar için tıkla';
    reflexSub.textContent = `${rating} • ${retry}`;
  }

  updateReflexBestUI();
}

function startReflexRound() {
  clearTimeout(reflexTimer);
  reflexState = 'waiting';
  renderReflexUI();

  const waitDelay = Math.floor(Math.random() * 2600) + 1500;
  reflexTimer = setTimeout(() => {
    reflexState = 'ready';
    reflexStartTime = performance.now();
    renderReflexUI();
  }, waitDelay);
}

function handleReflexInteraction(e) {
  if (e) e.preventDefault();

  if (reflexState === 'idle' || reflexState === 'early' || reflexState === 'result') {
    startReflexRound();
  } else if (reflexState === 'waiting') {
    clearTimeout(reflexTimer);
    reflexState = 'early';
    renderReflexUI();
  } else if (reflexState === 'ready') {
    const elapsed = Math.max(1, Math.round(performance.now() - reflexStartTime));
    lastReactionMs = elapsed;
    reflexState = 'result';

    if (!bestReactionMs || elapsed < bestReactionMs) {
      bestReactionMs = elapsed;
      localStorage.setItem('reflexBest', String(elapsed));
      const isEn = document.documentElement.lang === 'en';
      showToast(isEn ? `New Personal Best: ${elapsed} ms!` : `Yeni Rekor: ${elapsed} ms!`);
    }
    renderReflexUI();
  }
}

if (reflexArena) {
  reflexArena.addEventListener('pointerdown', handleReflexInteraction);
  reflexArena.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      handleReflexInteraction(e);
    }
  });
  renderReflexUI();
}

// Açık / Koyu Tema geçişi
const themeBtn = document.getElementById('theme-toggle');
const iconSun = document.getElementById('icon-sun');
const iconMoon = document.getElementById('icon-moon');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  const isLight = theme === 'light';
  iconSun?.classList.toggle('hidden', isLight);
  iconMoon?.classList.toggle('hidden', !isLight);
}

const savedTheme = localStorage.getItem('theme') || 'dark';
applyTheme(savedTheme);

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'light' ? 'dark' : 'light';
  applyTheme(next);
  const isEn = document.documentElement.lang === 'en';
  showToast(
    isEn
      ? `Switched to ${next === 'light' ? 'Light' : 'Dark'} mode`
      : `${next === 'light' ? 'Açık' : 'Koyu'} temaya geçildi`
  );
}

themeBtn?.addEventListener('click', toggleTheme);

// Dil değiştirme
function setLang(lang) {
  document.documentElement.lang = lang;
  document.getElementById('btn-tr')?.classList.toggle('active', lang === 'tr');
  document.getElementById('btn-en')?.classList.toggle('active', lang === 'en');

  document.querySelectorAll(`[data-${lang}]`).forEach((el) => {
    el.innerHTML = el.getAttribute(`data-${lang}`);
  });

  document.querySelectorAll(`[data-placeholder-${lang}]`).forEach((el) => {
    el.placeholder = el.getAttribute(`data-placeholder-${lang}`);
  });

  const cvBtn = document.getElementById('cv-btn');
  if (cvBtn) {
    cvBtn.setAttribute('href', `isa_yildirim_cv_${lang}.pdf`);
  }

  resetTyping();
  renderReflexUI();
  renderCommands();
}

document.getElementById('btn-tr')?.addEventListener('click', () => setLang('tr'));
document.getElementById('btn-en')?.addEventListener('click', () => setLang('en'));

// Ctrl + K Komut Paleti
const cmdOverlay = document.getElementById('cmd-overlay');
const cmdInput = document.getElementById('cmd-input');
const cmdList = document.getElementById('cmd-list');
const cmdTrigger = document.getElementById('cmd-trigger');
const cmdClose = document.getElementById('cmd-close');

let cmdSelectedIndex = 0;
let filteredCommands = [];

function getCommands() {
  const isEn = document.documentElement.lang === 'en';
  return [
    {
      label: isEn ? 'Download Turkish CV (PDF)' : 'Türkçe CV İndir (PDF)',
      hint: 'PDF',
      keywords: 'cv ozgecmis resume turkce pdf indir',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
      action: () => window.open('isa_yildirim_cv_tr.pdf', '_blank', 'noopener'),
    },
    {
      label: isEn ? 'Download English CV (PDF)' : 'İngilizce CV İndir (PDF)',
      hint: 'PDF',
      keywords: 'cv ozgecmis resume english ingilizce pdf download',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
      action: () => window.open('isa_yildirim_cv_en.pdf', '_blank', 'noopener'),
    },
    {
      label: isEn ? 'Send Email via Gmail' : 'Gmail ile Mail Gönder',
      hint: 'Gmail',
      keywords: 'gmail mail email gonder compose mesaj',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
      action: () => window.open('https://mail.google.com/mail/?view=cm&fs=1&to=iletisim@isayildirim.web.tr', '_blank', 'noopener'),
    },
    {
      label: isEn ? 'Copy Email Address' : 'E-posta Adresini Kopyala',
      hint: 'iletisim@isayildirim.web.tr',
      keywords: 'mail email eposta kopyala copy iletisim',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
      action: () => copyEmailAddress(),
    },
    {
      label: isEn ? 'Toggle Dark / Light Theme' : 'Temayı Değiştir (Açık / Koyu)',
      hint: isEn ? 'Theme' : 'Tema',
      keywords: 'tema theme dark light koyu acik mod',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M2 12h2"/><path d="M20 12h2"/></svg>',
      action: () => toggleTheme(),
    },
    {
      label: isEn ? 'Switch Language (TR / EN)' : 'Dili Değiştir (TR / EN)',
      hint: isEn ? 'Türkçe' : 'English',
      keywords: 'dil language tr en turkce ingilizce',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
      action: () => {
        const nextLang = document.documentElement.lang === 'en' ? 'tr' : 'en';
        setLang(nextLang);
        showToast(nextLang === 'en' ? 'Language: English' : 'Dil: Türkçe');
      },
    },
    {
      label: isEn ? 'Go to Home' : 'Ana Sayfaya Git',
      hint: isEn ? 'Home' : 'Ana Sayfa',
      keywords: 'ana sayfa home vitrin baslangic',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
      action: () => {
        applyFilter('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      label: isEn ? 'Go to About & Experience' : 'Hakkımda & Zaman Çizelgesi',
      hint: isEn ? 'About' : 'Hakkımda',
      keywords: 'hakkimda about egitim deneyim medipol tff now',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>',
      action: () => {
        applyFilter('about');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      label: isEn ? 'Go to Projects' : 'Projelere Git',
      hint: isEn ? 'Projects' : 'Projeler',
      keywords: 'proje projects calismalar unity web',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
      action: () => {
        applyFilter('projects');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      label: isEn ? 'Play Referee Reflex Test' : 'Hakem Refleks Testini Oyna',
      hint: isEn ? 'Mini-Game' : 'Mini Oyun',
      keywords: 'oyun game refleks reflex hakem referee test',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
      action: () => {
        applyFilter('projects');
        setTimeout(() => {
          document.getElementById('reflex-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
      },
    },
    {
      label: isEn ? 'Go to Contact Form' : 'İletişim Formuna Git',
      hint: isEn ? 'Contact' : 'İletişim',
      keywords: 'iletisim mesaj form contact send',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      action: () => {
        applyFilter('contact');
        setTimeout(() => {
          document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
      },
    },
    {
      label: isEn ? 'Open GitHub Profile' : 'GitHub Profilini Aç',
      hint: '@isayildrm61',
      keywords: 'github kod repo profil',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/></svg>',
      action: () => window.open('https://github.com/isayildrm61', '_blank', 'noopener'),
    },
    {
      label: isEn ? 'Open LinkedIn Profile' : 'LinkedIn Profilini Aç',
      hint: 'LinkedIn',
      keywords: 'linkedin kariyer profil network',
      icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>',
      action: () => window.open('https://www.linkedin.com/in/isa-y%C4%B1ld%C4%B1r%C4%B1m-266800265/', '_blank', 'noopener'),
    },
  ];
}

function renderCommands() {
  if (!cmdList || !cmdInput) return;
  const query = cmdInput.value.trim().toLowerCase();
  const all = getCommands();

  filteredCommands = query
    ? all.filter((c) => c.label.toLowerCase().includes(query) || c.keywords.includes(query))
    : all;

  if (cmdSelectedIndex >= filteredCommands.length) {
    cmdSelectedIndex = 0;
  }

  if (filteredCommands.length === 0) {
    const isEn = document.documentElement.lang === 'en';
    cmdList.innerHTML = `<div class="cmd-empty">${isEn ? 'No matching commands.' : 'Eşleşen komut bulunamadı.'}</div>`;
    return;
  }

  cmdList.innerHTML = filteredCommands
    .map(
      (cmd, idx) => `
      <button type="button" class="cmd-item ${idx === cmdSelectedIndex ? 'selected' : ''}" data-cmd-idx="${idx}">
        <span class="cmd-item-left">
          <span class="cmd-item-icon">${cmd.icon}</span>
          <span>${cmd.label}</span>
        </span>
        <span class="cmd-item-hint">${cmd.hint}</span>
      </button>
    `
    )
    .join('');

  cmdList.querySelectorAll('.cmd-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-cmd-idx'));
      executeCommand(idx);
    });
  });
}

function executeCommand(idx) {
  const cmd = filteredCommands[idx];
  if (!cmd) return;
  closeCmdPalette();
  cmd.action();
}

function openCmdPalette() {
  if (!cmdOverlay || !cmdInput) return;
  cmdOverlay.classList.remove('hidden');
  cmdInput.value = '';
  cmdSelectedIndex = 0;
  renderCommands();
  setTimeout(() => cmdInput.focus(), 20);
}

function closeCmdPalette() {
  cmdOverlay?.classList.add('hidden');
}

cmdTrigger?.addEventListener('click', openCmdPalette);
cmdClose?.addEventListener('click', closeCmdPalette);

cmdOverlay?.addEventListener('click', (e) => {
  if (e.target === cmdOverlay) closeCmdPalette();
});

cmdInput?.addEventListener('input', () => {
  cmdSelectedIndex = 0;
  renderCommands();
});

cmdInput?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (filteredCommands.length > 0) {
      cmdSelectedIndex = (cmdSelectedIndex + 1) % filteredCommands.length;
      renderCommands();
      cmdList.querySelector('.selected')?.scrollIntoView({ block: 'nearest' });
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (filteredCommands.length > 0) {
      cmdSelectedIndex = (cmdSelectedIndex - 1 + filteredCommands.length) % filteredCommands.length;
      renderCommands();
      cmdList.querySelector('.selected')?.scrollIntoView({ block: 'nearest' });
    }
  } else if (e.key === 'Enter') {
    e.preventDefault();
    executeCommand(cmdSelectedIndex);
  }
});

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (cmdOverlay?.classList.contains('hidden')) {
      openCmdPalette();
    } else {
      closeCmdPalette();
    }
  } else if (e.key === 'Escape' && !cmdOverlay?.classList.contains('hidden')) {
    closeCmdPalette();
  }
});

// Profil fotoğrafı yüklenemezse yedek metin
const profileImg = document.getElementById('profile-img');
if (profileImg) {
  profileImg.addEventListener('error', () => {
    profileImg.style.display = 'none';
    profileImg.parentElement.textContent = 'Fotoğraf yüklenemedi';
  });
}

// İletişim Formu Gönderimi (FormSubmit)
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const submitBtn = document.getElementById('form-submit-btn');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const isEn = document.documentElement.lang === 'en';
    submitBtn.disabled = true;
    formStatus.textContent = isEn ? 'Sending...' : 'Gönderiliyor...';

    try {
      const res = await fetch('https://formsubmit.co/ajax/iletisim@isayildirim.web.tr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(contactForm))),
      });

      if (res.ok) {
        const msg = isEn ? 'Message sent!' : 'Mesajınız iletildi!';
        formStatus.textContent = msg;
        showToast(msg);
        contactForm.reset();
      } else {
        formStatus.textContent = isEn ? 'Something went wrong.' : 'Bir hata oluştu.';
      }
    } catch {
      formStatus.textContent = isEn ? 'Connection error.' : 'Bağlantı hatası.';
    } finally {
      submitBtn.disabled = false;
    }
  });
}

// Yukarı Çık Butonu
const backToTopBtn = document.getElementById('back-to-top');

if (backToTopBtn) {
  window.addEventListener('scroll', () => {
    backToTopBtn.classList.toggle('visible', window.scrollY > 300);
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
