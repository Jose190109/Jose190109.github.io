document.addEventListener('DOMContentLoaded', () => {
  initSecurityShield();
  initThemeToggle();
  initNavbar();
  initScrollProgress();
  initTypingEffect();
  initProfileCardTabs();
  initMedanClock();
  initScrollRevealAndBars();
  initExperienceInteractions();
  initSkillsExplorer();
  initProjectDemos();
  initImageFallbacks();
  initDocumentationGallery();
  initCopyButtons();
  initContactForm();
  initScrollTop();

  const printBtn = document.getElementById('btnPrintCV');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }
});

/* ============================================================
   1. Security Shield
   ============================================================ */
const SecurityShield = {
  enforceHTTPS() {
    const isLocalhost = ['localhost', '127.0.0.1', '::1', ''].includes(window.location.hostname);
    if (window.location.protocol === 'http:' && !isLocalhost) {
      window.location.replace(window.location.href.replace('http:', 'https:'));
    }
  },

  preventFraming() {
    try {
      if (window.top !== window.self) {
        window.top.location = window.self.location;
      }
    } catch (e) {
      console.warn('[Security Shield] Frame restriction aktif:', e);
    }
  },

  sanitize(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/<[^>]*>/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .trim();
  },

  detectThreat(str) {
    if (!str) return false;
    const dangerousPatterns = [
      /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
      /javascript:/gi,
      /<iframe[\s\S]*?>/gi,
      /onerror\s*=/gi,
      /onload\s*=/gi,
      /eval\s*\(/gi,
      /UNION\s+SELECT/gi,
      /DROP\s+TABLE/gi
    ];
    return dangerousPatterns.some(pattern => pattern.test(str));
  },

  submissions: [],
  maxSubmissions: 3,
  timeWindowMs: 60000,

  checkRateLimit() {
    const now = Date.now();
    this.submissions = this.submissions.filter(t => now - t < this.timeWindowMs);
    if (this.submissions.length >= this.maxSubmissions) {
      const waitSeconds = Math.ceil((this.timeWindowMs - (now - this.submissions[0])) / 1000);
      return { allowed: false, waitSeconds: waitSeconds > 0 ? waitSeconds : 10 };
    }
    this.submissions.push(now);
    return { allowed: true };
  },

  isBotDetected() {
    const hp = document.getElementById('sec_hp_field');
    return hp && hp.value.trim().length > 0;
  }
};

function initSecurityShield() {
  SecurityShield.enforceHTTPS();
  SecurityShield.preventFraming();
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

/* ============================================================
   2. Theme Toggle (Light Sky & Steel / Deep Steel Dark)
   ============================================================ */
function initThemeToggle() {
  const root = document.documentElement;
  const btn = document.getElementById('themeToggleBtn');
  const icon = document.getElementById('themeToggleIcon');
  const label = document.getElementById('themeToggleLabel');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (icon) {
      icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
    if (label) {
      label.textContent = theme === 'dark' ? 'Siang' : 'Malam';
    }
  }

  let savedTheme = 'light';
  try {
    const stored = localStorage.getItem('jose-portfolio-theme');
    if (stored === 'dark' || stored === 'light') {
      savedTheme = stored;
    }
  } catch (e) {}
  applyTheme(savedTheme);

  if (btn) {
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('jose-portfolio-theme', next);
      } catch (e) {}
      showToast(next === 'dark' ? 'Mode Malam (Deep Steel) aktif' : 'Mode Siang (Sky & Steel) aktif');
    });
  }
}

/* ============================================================
   3. Navbar, Scroll Spy & Progress Bar
   ============================================================ */
function initScrollProgress() {
  const bar = document.getElementById('scrollProgressBar');
  if (!bar) return;

  function updateProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    bar.style.width = `${percent}%`;
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}

function initNavbar() {
  const navbarWrapper = document.querySelector('.navbar-wrapper');
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');

  function onScroll() {
    if (navbarWrapper) {
      navbarWrapper.classList.toggle('scrolled', window.scrollY > 40);
    }

    let current = '';
    const scrollPosition = window.pageYOffset + 180;
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        current = section.getAttribute('id') || '';
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (menuToggle && navMenu) {
    const setMenuOpen = (isOpen) => {
      navMenu.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      const icon = menuToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars', !isOpen);
        icon.classList.toggle('fa-xmark', isOpen);
      }
    };

    menuToggle.addEventListener('click', () => {
      setMenuOpen(!navMenu.classList.contains('open'));
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => setMenuOpen(false));
    });
  }
}

/* ============================================================
   4. Hero Typing Effect + Interactive Focus Chips
   ============================================================ */
function initTypingEffect() {
  const typingElement = document.getElementById('typing-text');
  const cycleBtn = document.getElementById('focusCycleBtn');
  const focusChips = document.querySelectorAll('.focus-chip');
  if (!typingElement) return;

  const words = [
    'Media Kreatif',
    'Mahasiswa D3 Teknik Informatika USU',
    'Tech & Programming Enthusiast',
    'Organisatoris & Pemimpin Remaja'
  ];

  let wordIndex = 0;
  let charIndex = words[0].length;
  let isDeleting = false;
  let typingTimer = null;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function syncFocusChips(idx) {
    focusChips.forEach(chip => {
      const chipIdx = Number(chip.getAttribute('data-focus-index'));
      chip.classList.toggle('active', chipIdx === idx);
    });
  }

  function jumpToWord(idx) {
    clearTimeout(typingTimer);
    wordIndex = idx % words.length;
    const targetWord = words[wordIndex];
    typingElement.textContent = targetWord;
    charIndex = targetWord.length;
    isDeleting = true;
    syncFocusChips(wordIndex);

    if (!prefersReducedMotion) {
      typingTimer = setTimeout(typeLoop, 2200);
    }
  }

  function typeLoop() {
    const currentWord = words[wordIndex];
    let delay = isDeleting ? 50 : 105;

    if (isDeleting) {
      charIndex = Math.max(0, charIndex - 1);
      typingElement.textContent = currentWord.substring(0, charIndex);
    } else {
      charIndex = Math.min(currentWord.length, charIndex + 1);
      typingElement.textContent = currentWord.substring(0, charIndex);
    }

    if (!isDeleting && charIndex === currentWord.length) {
      isDeleting = true;
      delay = 1800;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      syncFocusChips(wordIndex);
      delay = 360;
    }

    typingTimer = setTimeout(typeLoop, delay);
  }

  focusChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const idx = Number(chip.getAttribute('data-focus-index')) || 0;
      jumpToWord(idx);
    });
  });

  if (cycleBtn) {
    cycleBtn.addEventListener('click', () => {
      jumpToWord((wordIndex + 1) % words.length);
    });
  }

  syncFocusChips(0);
  if (!prefersReducedMotion) {
    isDeleting = true;
    typingTimer = setTimeout(typeLoop, 1800);
  }
}

/* ============================================================
   5. Hero Student / Dev ID Card Tabs & Medan Clock
   ============================================================ */
function initProfileCardTabs() {
  const tabs = document.querySelectorAll('.profile-tab');
  const photoPanel = document.getElementById('profilePanelPhoto');
  const cardPanel = document.getElementById('profilePanelCard');
  if (!tabs.length || !photoPanel || !cardPanel) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-profile-tab');
      tabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });

      const showPhoto = target === 'photo';
      photoPanel.hidden = !showPhoto;
      cardPanel.hidden = showPhoto;
    });
  });
}

function initMedanClock() {
  const clockEl = document.getElementById('medanClock');
  if (!clockEl) return;

  function updateClock() {
    try {
      const formatted = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date());
      clockEl.textContent = `${formatted} WIB`;
    } catch (e) {
      clockEl.textContent = 'WIB (Medan)';
    }
  }

  updateClock();
  setInterval(updateClock, 30000);
}

/* ============================================================
   6. Scroll Reveal & Language Progress Bars
   ============================================================ */
function initScrollRevealAndBars() {
  const progressFills = document.querySelectorAll('.progress-fill[data-width]');
  const revealTargets = document.querySelectorAll('.tactile-card, .timeline-item');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    progressFills.forEach(fill => {
      fill.style.width = `${fill.getAttribute('data-width')}%`;
    });
    return;
  }

  revealTargets.forEach(el => el.classList.add('reveal-ready'));

  const cardObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealTargets.forEach(el => cardObserver.observe(el));

  const barObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const targetWidth = entry.target.getAttribute('data-width');
        entry.target.style.width = `${targetWidth}%`;
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.35 });

  progressFills.forEach(fill => barObserver.observe(fill));
}

/* ============================================================
   7. Organization Experience Stepper & Reflection Notes
   ============================================================ */
function initExperienceInteractions() {
  const stepBtns = document.querySelectorAll('.exp-step-btn');
  const expCards = document.querySelectorAll('.exp-card[data-exp-period]');
  const noteToggles = document.querySelectorAll('.exp-note-toggle');

  stepBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-exp-target');
      stepBtns.forEach(b => b.classList.toggle('active', b === btn));

      expCards.forEach(card => {
        const period = card.getAttribute('data-exp-period');
        const dimmed = target !== 'all' && period !== target;
        card.classList.toggle('is-dimmed', dimmed);
      });
    });
  });

  noteToggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      const noteBody = toggle.nextElementSibling;
      if (!noteBody) return;
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      noteBody.hidden = expanded;
    });
  });
}

/* ============================================================
   8. Skills Explorer (Search + Filter + Expandable Notes)
   ============================================================ */
function initSkillsExplorer() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');
  const searchInput = document.getElementById('skillSearchInput');
  const emptyMsg = document.getElementById('skillsEmptyMsg');
  let activeCategory = 'all';

  function applyFilters() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    skillCards.forEach(card => {
      const category = card.getAttribute('data-category');
      const text = card.textContent.toLowerCase();
      const matchesCategory = activeCategory === 'all' || category === activeCategory;
      const matchesQuery = !query || text.includes(query);

      if (matchesCategory && matchesQuery) {
        card.style.display = 'flex';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (emptyMsg) {
      emptyMsg.hidden = visibleCount > 0;
    }
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.getAttribute('data-filter') || 'all';
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  skillCards.forEach(card => {
    const toggleNote = (event) => {
      if (event.target.closest('a')) return;
      const note = card.querySelector('.skill-note');
      if (!note) return;
      note.hidden = !note.hidden;
    };

    card.addEventListener('click', toggleNote);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleNote(event);
      }
    });
  });
}

/* ============================================================
   9. Interactive Project Sandbox Modal (<dialog>)
   ============================================================ */
function initProjectDemos() {
  const modal = document.getElementById('projectDemoModal');
  const modalTitle = document.getElementById('demoModalTitle');
  const modalBadge = document.getElementById('demoModalBadge');
  const modalBody = document.getElementById('demoModalBody');
  const closeBtn = document.getElementById('closeDemoModalBtn');
  const openBtns = document.querySelectorAll('.open-demo-btn');

  if (!modal || !modalBody || !modalTitle || !modalBadge) return;

  function closeModal() {
    if (modal.open) modal.close();
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  function renderCashierDemo() {
    modalBadge.textContent = 'Simulasi Python #1';
    modalTitle.textContent = 'Sistem Kasir & Kalkulator Diskon';
    modalBody.innerHTML = `
      <p style="margin-bottom: 1rem;">Simulasi logika percabangan Python untuk menghitung diskon belanja bertingkat otomatis:</p>
      <div class="demo-form-row">
        <div class="demo-field">
          <label for="cashierItemName">Nama Barang</label>
          <input type="text" id="cashierItemName" value="Buku Algoritma & Python">
        </div>
        <div class="demo-field">
          <label for="cashierPrice">Harga Satuan (Rp)</label>
          <input type="number" id="cashierPrice" min="1000" step="1000" value="125000">
        </div>
        <div class="demo-field">
          <label for="cashierQty">Jumlah</label>
          <input type="number" id="cashierQty" min="1" max="100" value="2">
        </div>
        <div class="demo-field">
          <label for="cashierMember">Status Pelanggan</label>
          <select id="cashierMember">
            <option value="non">Reguler (0% ekstra)</option>
            <option value="member" selected>Member (+5% ekstra)</option>
          </select>
        </div>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="runCashierBtn">
        <i class="fa-solid fa-play"></i> Hitung Struk Sekarang
      </button>
      <pre class="terminal-output" id="cashierTerminalOutput"></pre>
    `;

    const runBtn = document.getElementById('runCashierBtn');
    const out = document.getElementById('cashierTerminalOutput');
    const itemInput = document.getElementById('cashierItemName');
    const priceInput = document.getElementById('cashierPrice');
    const qtyInput = document.getElementById('cashierQty');
    const memberSelect = document.getElementById('cashierMember');

    function calculateReceipt() {
      const item = SecurityShield.sanitize(itemInput.value) || 'Barang Belanja';
      const price = Math.max(0, Number(priceInput.value) || 0);
      const qty = Math.max(1, Number(qtyInput.value) || 1);
      const isMember = memberSelect.value === 'member';
      const subtotal = price * qty;

      let tierPercent = 0;
      if (subtotal >= 500000) tierPercent = 15;
      else if (subtotal >= 200000) tierPercent = 10;
      else if (subtotal >= 100000) tierPercent = 5;

      const memberBonus = isMember ? 5 : 0;
      const totalPercent = tierPercent + memberBonus;
      const discountAmount = Math.round((subtotal * totalPercent) / 100);
      const finalTotal = subtotal - discountAmount;

      const fmt = (n) => `Rp ${n.toLocaleString('id-ID')}`;
      out.textContent =
`$ python3 kasir_diskon.py
========================================
Item         : ${item}
Harga x Qty  : ${fmt(price)} x ${qty}
Subtotal     : ${fmt(subtotal)}
Diskon Belanja (${tierPercent}%) + Member (${memberBonus}%) = ${totalPercent}%
Potongan     : -${fmt(discountAmount)}
----------------------------------------
TOTAL BAYAR  : ${fmt(finalTotal)}
========================================`;
    }

    runBtn.addEventListener('click', calculateReceipt);
    [itemInput, priceInput, qtyInput, memberSelect].forEach(el => el.addEventListener('input', calculateReceipt));
    calculateReceipt();
  }

  function renderConverterDemo() {
    modalBadge.textContent = 'Simulasi Python #2';
    modalTitle.textContent = 'String & Numerical Converter Tool';
    modalBody.innerHTML = `
      <p style="margin-bottom: 1rem;">Ketik kata atau kalimat untuk menganalisis string dan mengonversi tiap karakter ke ASCII, Biner, serta Hexadesimal:</p>
      <div class="demo-form-row">
        <div class="demo-field">
          <label for="convTextInput">Teks Masukan</label>
          <input type="text" id="convTextInput" value="Jose USU" maxlength="32">
        </div>
        <div class="demo-field">
          <label for="convSliceStart">Indeks Awal (Slice)</label>
          <input type="number" id="convSliceStart" value="0" min="0" max="32">
        </div>
        <div class="demo-field">
          <label for="convSliceEnd">Indeks Akhir (Slice)</label>
          <input type="number" id="convSliceEnd" value="4" min="0" max="32">
        </div>
      </div>
      <div class="converter-grid">
        <div class="converter-stat"><span>len(teks)</span><strong id="statLen">0</strong></div>
        <div class="converter-stat"><span>Huruf Vokal</span><strong id="statVowels">0</strong></div>
        <div class="converter-stat"><span>teks[start:end]</span><strong id="statSlice">-</strong></div>
      </div>
      <pre class="terminal-output" id="convTerminalOutput"></pre>
    `;

    const textInput = document.getElementById('convTextInput');
    const startInput = document.getElementById('convSliceStart');
    const endInput = document.getElementById('convSliceEnd');
    const statLen = document.getElementById('statLen');
    const statVowels = document.getElementById('statVowels');
    const statSlice = document.getElementById('statSlice');
    const out = document.getElementById('convTerminalOutput');

    function updateConverter() {
      const val = textInput.value;
      const start = Math.max(0, Number(startInput.value) || 0);
      const end = Math.max(start, Number(endInput.value) || 0);

      statLen.textContent = String(val.length);
      const vowelMatches = val.match(/[aiueoAIUEO]/g);
      statVowels.textContent = String(vowelMatches ? vowelMatches.length : 0);
      statSlice.textContent = `"${val.slice(start, end)}"`;

      if (!val) {
        out.textContent = 'Masukkan minimal 1 karakter untuk melihat hasil konversi ASCII, Biner, dan Hex.';
        return;
      }

      const lines = Array.from(val).slice(0, 12).map((ch, idx) => {
        const code = ch.charCodeAt(0);
        const bin = code.toString(2).padStart(8, '0');
        const hex = code.toString(16).toUpperCase().padStart(2, '0');
        return `[${idx}] '${ch}'  -> ASCII: ${String(code).padEnd(3, ' ')} | BIN: ${bin} | HEX: 0x${hex}`;
      });

      if (val.length > 12) {
        lines.push(`... (${val.length - 12} karakter lainnya dipersingkat)`);
      }

      out.textContent = `$ python3 string_converter.py\n${lines.join('\n')}`;
    }

    [textInput, startInput, endInput].forEach(el => el.addEventListener('input', updateConverter));
    updateConverter();
  }

  function renderDesignDemo() {
    modalBadge.textContent = 'Studio Media Kreatif';
    modalTitle.textContent = 'Eksplorasi Palet & Pratinjau Poster';
    const swatches = [
      { hex: '#87CEEB', name: 'Sky Blue' },
      { hex: '#4682B4', name: 'Steel Blue' },
      { hex: '#5F9EA0', name: 'Cadet Blue' },
      { hex: '#00CED1', name: 'Dark Turquoise' },
      { hex: '#20B2AA', name: 'Light Sea Green' }
    ];

    modalBody.innerHTML = `
      <p style="margin-bottom: 0.75rem;">Klik salah satu swatch warna di bawah untuk menyalin kode HEX atau mengubah gradien poster:</p>
      <div class="palette-studio-grid">
        ${swatches.map(s => `
          <button type="button" class="studio-swatch" data-hex="${s.hex}" data-name="${s.name}">
            <span class="studio-swatch-color" style="background: ${s.hex};"></span>
            <span class="studio-swatch-meta">${s.hex}<br>${s.name}</span>
          </button>
        `).join('')}
      </div>
      <div class="demo-form-row">
        <div class="demo-field">
          <label for="posterHeadlineInput">Judul Poster Simulasi</label>
          <input type="text" id="posterHeadlineInput" value="Ibadah & Pembinaan Remaja GBKP KM.8" maxlength="60">
        </div>
      </div>
      <div class="poster-mockup" id="posterMockupPreview">
        <div class="poster-mockup-inner">
          <h4 id="posterPreviewHeading">Ibadah &amp; Pembinaan Remaja GBKP KM.8</h4>
          <p>Desain Publikasi Media Kreatif &bull; Palet Biru Langit &amp; Toska</p>
        </div>
      </div>
    `;

    const mockup = document.getElementById('posterMockupPreview');
    const headlineInput = document.getElementById('posterHeadlineInput');
    const previewHeading = document.getElementById('posterPreviewHeading');

    headlineInput.addEventListener('input', () => {
      previewHeading.textContent = SecurityShield.sanitize(headlineInput.value) || 'Judul Poster Acara';
    });

    modalBody.querySelectorAll('.studio-swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        const hex = btn.getAttribute('data-hex');
        const name = btn.getAttribute('data-name');
        mockup.style.background = `linear-gradient(135deg, ${hex} 0%, #87CEEB 100%)`;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(hex).catch(() => {});
        }
        showToast(`${name} (${hex}) diterapkan & disalin!`);
      });
    });
  }

  openBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const demo = btn.getAttribute('data-demo');
      if (demo === 'cashier') renderCashierDemo();
      else if (demo === 'converter') renderConverterDemo();
      else if (demo === 'design') renderDesignDemo();
      modal.showModal();
    });
  });
}

/* ============================================================
   10. Image Fallbacks & Interactive Futsal Lightbox Gallery
   ============================================================ */
function initImageFallbacks() {
  document.querySelectorAll('img[data-fallback-icon="true"]').forEach(img => {
    const showFallback = () => {
      img.style.display = 'none';
      if (img.nextElementSibling) {
        img.nextElementSibling.style.display = 'inline-flex';
      }
    };
    img.addEventListener('error', showFallback);
    if (img.complete && img.naturalWidth === 0) showFallback();
  });

  document.querySelectorAll('img[data-fallback-target]').forEach(img => {
    const targetId = img.getAttribute('data-fallback-target');
    const fallbackEl = targetId ? document.getElementById(targetId) : null;
    if (!fallbackEl) return;

    const showFallback = () => {
      img.style.display = 'none';
      fallbackEl.style.display = 'flex';
    };
    img.addEventListener('error', showFallback);
    if (img.complete && img.naturalWidth === 0) showFallback();
  });
}

function initDocumentationGallery() {
  const mainImg = document.getElementById('docMainFutsalImg');
  const thumbBtns = Array.from(document.querySelectorAll('.doc-thumb-btn'));
  const prevBtn = document.getElementById('futsalPrevBtn');
  const nextBtn = document.getElementById('futsalNextBtn');
  const zoomBtn = document.getElementById('futsalZoomBtn');
  const counterEl = document.getElementById('futsalPhotoCounter');

  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxDots = document.getElementById('lightboxDots');
  const lbPrev = document.getElementById('lightboxPrevBtn');
  const lbNext = document.getElementById('lightboxNextBtn');
  const lbClose = document.getElementById('closeLightboxBtn');

  if (!mainImg || !thumbBtns.length) return;

  const slides = thumbBtns.map(btn => ({
    src: btn.getAttribute('data-src'),
    caption: btn.getAttribute('data-caption') || 'Dokumentasi Futsal'
  }));
  let currentIdx = 0;

  function setSlide(index) {
    currentIdx = (index + slides.length) % slides.length;
    const activeSlide = slides[currentIdx];

    mainImg.style.opacity = '0.35';
    setTimeout(() => {
      mainImg.src = activeSlide.src;
      mainImg.style.opacity = '1';
    }, 120);

    thumbBtns.forEach((btn, i) => btn.classList.toggle('active', i === currentIdx));

    if (counterEl) {
      counterEl.textContent = ` Foto ${currentIdx + 1} / ${slides.length}`;
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-images';
      counterEl.prepend(icon);
    }

    if (lightbox && lightbox.open && lightboxImg && lightboxCaption) {
      lightboxImg.src = activeSlide.src;
      lightboxCaption.textContent = activeSlide.caption;
      if (lightboxDots) {
        Array.from(lightboxDots.children).forEach((dot, i) => {
          dot.classList.toggle('active', i === currentIdx);
        });
      }
    }
  }

  thumbBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => setSlide(i));
  });

  if (prevBtn) prevBtn.addEventListener('click', () => setSlide(currentIdx - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => setSlide(currentIdx + 1));

  function openLightbox() {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    if (lightboxDots && !lightboxDots.children.length) {
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'lightbox-dot';
        dot.setAttribute('aria-label', `Foto ${i + 1}`);
        dot.addEventListener('click', () => setSlide(i));
        lightboxDots.appendChild(dot);
      });
    }
    lightboxImg.src = slides[currentIdx].src;
    lightboxCaption.textContent = slides[currentIdx].caption;
    if (lightboxDots) {
      Array.from(lightboxDots.children).forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIdx);
      });
    }
    lightbox.showModal();
  }

  if (zoomBtn) zoomBtn.addEventListener('click', openLightbox);
  mainImg.style.cursor = 'zoom-in';
  mainImg.addEventListener('click', openLightbox);

  if (lightbox) {
    if (lbClose) lbClose.addEventListener('click', () => lightbox.close());
    if (lbPrev) lbPrev.addEventListener('click', () => setSlide(currentIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => setSlide(currentIdx + 1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') setSlide(currentIdx - 1);
      if (event.key === 'ArrowRight') setSlide(currentIdx + 1);
    });
  }
}

/* ============================================================
   11. Copy Buttons & Interactive Contact Form
   ============================================================ */
function initCopyButtons() {
  const copyButtons = document.querySelectorAll('.copy-btn');
  copyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (!textToCopy) return;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(textToCopy)
          .then(() => showToast(`Berhasil disalin: ${textToCopy}`))
          .catch(() => showToast('Gagal menyalin teks'));
      } else {
        showToast(`Salin manual: ${textToCopy}`);
      }
    });
  });
}

function initContactForm() {
  const btnWA = document.getElementById('btnSendWA');
  const btnEmail = document.getElementById('btnSendEmail');
  const inputName = document.getElementById('senderName');
  const inputSubject = document.getElementById('messageSubject');
  const inputMsg = document.getElementById('senderMessage');
  const charCounter = document.getElementById('msgCharCounter');
  const previewEl = document.getElementById('liveMessagePreview');
  const topicChips = document.querySelectorAll('.topic-chip');

  function updatePreviewAndCounter() {
    const name = SecurityShield.sanitize(inputName ? inputName.value : '') || '[Nama Anda]';
    const subject = SecurityShield.sanitize(inputSubject ? inputSubject.value : '') || '[Subjek / Topik]';
    const msg = SecurityShield.sanitize(inputMsg ? inputMsg.value : '') || '...';

    if (charCounter && inputMsg) {
      charCounter.textContent = `${inputMsg.value.length} / 500`;
    }

    if (previewEl) {
      previewEl.textContent = `Halo Jose Amando,\nSaya: ${name}\nSubjek: ${subject}\nPesan: ${msg}`;
    }
  }

  topicChips.forEach(chip => {
    chip.addEventListener('click', () => {
      topicChips.forEach(c => c.classList.toggle('active', c === chip));
      if (inputSubject) {
        inputSubject.value = chip.getAttribute('data-subject') || '';
        updatePreviewAndCounter();
      }
    });
  });

  [inputName, inputSubject, inputMsg].forEach(el => {
    if (el) el.addEventListener('input', updatePreviewAndCounter);
  });
  updatePreviewAndCounter();

  function validateInputs() {
    if (SecurityShield.isBotDetected()) {
      showToast('Pengiriman ditolak oleh sistem keamanan.');
      return null;
    }

    const rateCheck = SecurityShield.checkRateLimit();
    if (!rateCheck.allowed) {
      showToast(`Mohon tunggu ${rateCheck.waitSeconds} detik sebelum mengirim lagi.`);
      return null;
    }

    const rawName = inputName ? inputName.value.trim() : '';
    const rawSubject = inputSubject ? inputSubject.value.trim() : '';
    const rawMessage = inputMsg ? inputMsg.value.trim() : '';

    if (!rawName || !rawSubject || !rawMessage) {
      showToast('Harap lengkapi Nama, Subjek, dan Pesan.');
      return null;
    }

    if (
      SecurityShield.detectThreat(rawName) ||
      SecurityShield.detectThreat(rawSubject) ||
      SecurityShield.detectThreat(rawMessage)
    ) {
      showToast('Peringatan: Karakter berbahaya / skrip dicegat oleh Security Shield!');
      return null;
    }

    return {
      name: SecurityShield.sanitize(rawName),
      subject: SecurityShield.sanitize(rawSubject),
      message: SecurityShield.sanitize(rawMessage)
    };
  }

  if (btnWA) {
    btnWA.addEventListener('click', () => {
      const data = validateInputs();
      if (!data) return;

      const waNumber = '6282184095954';
      const waText = `Halo Jose Amando,\n\nSaya: ${data.name}\nSubjek: ${data.subject}\n\nPesan:\n${data.message}`;
      const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast('Membuka WhatsApp terenkripsi...');
    });
  }

  if (btnEmail) {
    btnEmail.addEventListener('click', () => {
      const data = validateInputs();
      if (!data) return;

      const emailTo = 'josetarigan29@gmail.com';
      const mailtoUrl = `mailto:${emailTo}?subject=${encodeURIComponent(`${data.subject} - dari ${data.name}`)}&body=${encodeURIComponent(`${data.message}\n\nSalam,\n${data.name}`)}`;
      window.location.href = mailtoUrl;
      showToast('Membuka klien email...');
    });
  }
}

/* ============================================================
   12. Scroll To Top Button
   ============================================================ */
function initScrollTop() {
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (!scrollTopBtn) return;

  window.addEventListener('scroll', () => {
    scrollTopBtn.style.opacity = window.scrollY > 400 ? '1' : '0.6';
  }, { passive: true });

  scrollTopBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
