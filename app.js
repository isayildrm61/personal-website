// Kartlarda fareyi takip eden hafif ışık efekti
document.querySelectorAll('.card').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--y', `${e.clientY - rect.top}px`);
  });
});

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
const copyBtn = document.getElementById('copy-btn');
if (copyBtn) {
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText('iletisim@isayildirim.web.tr');
    const span = copyBtn.querySelector('span');
    const isEn = document.documentElement.lang === 'en';

    span.textContent = isEn ? 'Copied!' : 'Kopyalandı!';
    setTimeout(() => {
      const currentLang = document.documentElement.lang;
      span.textContent = span.getAttribute(`data-${currentLang}`);
    }, 2000);
  });
}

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
}

document.getElementById('btn-tr')?.addEventListener('click', () => setLang('tr'));
document.getElementById('btn-en')?.addEventListener('click', () => setLang('en'));

// Kategori filtreleme (Tümü / Hakkımda / Projeler / İletişim)
const filterButtons = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.bento .card');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.getAttribute('data-filter');

    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    cards.forEach((card) => {
      const cat = card.getAttribute('data-cat');
      const show = filter === 'all' || cat === filter;
      card.classList.toggle('hidden', !show);

      if (show) {
        card.style.animation = 'none';
        card.offsetHeight; // Animasyonu yeniden başlatmak için
        card.style.animation = 'fadeUp 0.3s cubic-bezier(0.22, 1, 0.36, 1) both';
      }
    });
  });
});

// Açık / Koyu Tema geçiş
