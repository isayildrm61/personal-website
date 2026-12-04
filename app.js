// Kartlarda fareyi takip eden ışık + hafif 3D eğilme (sadece PC)
const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

document.querySelectorAll('.card').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--x', `${x}px`);
    card.style.setProperty('--y', `${y}px`);

    if (isDesktopPointer) {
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
        card.offsetHeight;
        card.style.animation = 'fadeUp 0.3s cubic-bezier(0.22, 1, 0.36, 1) backwards';
      }
    });
  });
});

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

themeBtn?.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'light' ? 'dark' : 'light');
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
        formStatus.textContent = isEn ? 'Message sent!' : 'Mesajınız iletildi!';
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
