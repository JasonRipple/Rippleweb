(function () {
  const data = window.RIPPLE_DATA;
  if (!data) return;

  function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburgerBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    window.addEventListener('scroll', () => {
      if (!navbar) return;
      navbar.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });

    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.toggle('open');
        hamburger.setAttribute('aria-expanded', String(isOpen));
      });

      mobileMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobileMenu.classList.remove('open');
          hamburger.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  function initHeroRotator() {
    const container = document.getElementById('heroRotator');
    if (!container || !data.heroPhrases.length) return;

    container.innerHTML = data.heroPhrases
      .map(
        (item, idx) =>
          `<span class="hero-rotator-item ${idx === 0 ? 'is-active' : ''}" aria-hidden="${idx !== 0}">${item.prefix} <span class="accent-word">${item.word}</span></span>`
      )
      .join('');

    const items = Array.from(container.querySelectorAll('.hero-rotator-item'));
    if (items.length <= 1) return;

    let currentIndex = 0;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setInterval(() => {
      const current = items[currentIndex];
      const nextIndex = (currentIndex + 1) % items.length;
      const next = items[nextIndex];

      next.classList.remove('is-exiting', 'is-reset');
      // Ensure starting position below mask before transition
      if (!prefersReducedMotion) {
        next.classList.add('is-reset');
        void next.offsetHeight;
        next.classList.remove('is-reset');
      }

      current.classList.remove('is-active');
      current.classList.add('is-exiting');
      current.setAttribute('aria-hidden', 'true');

      next.classList.add('is-active');
      next.setAttribute('aria-hidden', 'false');

      setTimeout(() => {
        current.classList.remove('is-exiting');
        current.classList.add('is-reset');
      }, 520);

      currentIndex = nextIndex;
    }, 2600);
  }

  function createCaseStudyCard(study) {
    const chipsHtml = study.results
      ? `<div class="work-results-strip">${study.results.map((r) => `<span class="result-chip">${r}</span>`).join('')}</div>`
      : '';

    return `
      <article class="work-card reveal visible" data-study-id="${study.id}" tabindex="0" role="button" aria-label="Lihat studi kasus ${study.title}">
        <div class="work-thumb" style="background: ${study.gradient};">
          <span class="work-badge">${study.category}</span>
          <div class="work-metric-hero">
            <div class="work-metric-value">${study.primaryMetric}</div>
            <div class="work-metric-label">${study.primaryMetricLabel}</div>
          </div>
        </div>
        <div class="work-body">
          <div class="work-client">${study.client}</div>
          <h3>${study.title}</h3>
          <p>${study.summary}</p>
          ${document.getElementById('workCatalog') ? chipsHtml : ''}
          <span class="work-link-hint">Lihat Detail & Work Result →</span>
        </div>
      </article>
    `;
  }

  function createTestimonialCard(item) {
    return `
      <article class="testimonial-card reveal visible">
        <p class="testimonial-quote">${item.quote}</p>
        <div class="testimonial-meta">
          <div class="testimonial-author">
            <strong>${item.author}</strong>
            <span>${item.role}</span>
          </div>
          <span class="testimonial-tag">${item.tag}</span>
        </div>
      </article>
    `;
  }

  function bindStudyCards(container) {
    container.querySelectorAll('[data-study-id]').forEach((card) => {
      const open = () => openCaseStudyModal(card.getAttribute('data-study-id'));
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function initHomePreview() {
    const previewGrid = document.getElementById('workPreviewGrid');
    const testimonialGrid = document.getElementById('homeTestimonialGrid');

    if (previewGrid) {
      const featured = data.caseStudies.filter((s) => s.featured).slice(0, 4);
      previewGrid.innerHTML = featured.map(createCaseStudyCard).join('');
      bindStudyCards(previewGrid);
    }

    if (testimonialGrid) {
      testimonialGrid.innerHTML = data.testimonials.slice(0, 2).map(createTestimonialCard).join('');
    }
  }

  function initWorkPage() {
    const catalog = document.getElementById('workCatalog');
    const filterBar = document.getElementById('workFilterBar');
    const testimonialGrid = document.getElementById('workTestimonialGrid');

    if (catalog) {
      const render = (category) => {
        const filtered =
          category === 'Semua'
            ? data.caseStudies
            : data.caseStudies.filter((item) => item.category === category);
        catalog.innerHTML = filtered.map(createCaseStudyCard).join('');
        bindStudyCards(catalog);
      };

      render('Semua');

      if (filterBar) {
        filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            filterBar.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            render(btn.getAttribute('data-category'));
          });
        });
      }
    }

    if (testimonialGrid) {
      testimonialGrid.innerHTML = data.testimonials.map(createTestimonialCard).join('');
    }
  }

  function openCaseStudyModal(studyId) {
    const study = data.caseStudies.find((s) => s.id === studyId);
    const backdrop = document.getElementById('caseModalBackdrop');
    const body = document.getElementById('caseModalBody');
    if (!study || !backdrop || !body) return;

    body.innerHTML = `
      <span class="service-number" style="margin-bottom: 12px; display: inline-block;">${study.category}</span>
      <div class="work-client">${study.client}</div>
      <h2 style="font-family: var(--font-heading); font-size: 1.55rem; line-height: 1.25; margin-bottom: 12px;">${study.title}</h2>
      <div class="work-results-strip" style="margin-bottom: 18px;">
        ${study.results.map((r) => `<span class="result-chip">${r}</span>`).join('')}
      </div>
      <div class="modal-section">
        <h4>Tantangan Klien</h4>
        <p style="color: var(--ink-secondary);">${study.challenge}</p>
      </div>
      <div class="modal-section">
        <h4>Pendekatan Marketing Consulting</h4>
        <p style="color: var(--ink-secondary);">${study.consultingApproach}</p>
      </div>
      <div class="modal-section">
        <h4>Eksekusi Advertisement Production</h4>
        <p style="color: var(--ink-secondary);">${study.productionExecution}</p>
      </div>
      <div style="margin-top: 26px; display: flex; gap: 12px; flex-wrap: wrap;">
        <a href="https://wa.me/${data.contact.whatsappNumber}?text=${encodeURIComponent('Halo Ripple, saya tertarik diskusi setelah melihat studi kasus ' + study.client)}" target="_blank" rel="noopener" class="btn btn-ripple">
          Diskusikan Proyek Serupa →
        </a>
        <button type="button" class="btn btn-outline" id="modalCloseInner">Tutup</button>
      </div>
    `;

    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';

    const innerClose = document.getElementById('modalCloseInner');
    if (innerClose) innerClose.addEventListener('click', closeModal);
  }

  function closeModal() {
    const backdrop = document.getElementById('caseModalBackdrop');
    if (backdrop) {
      backdrop.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  function initModalsAndContact() {
    const backdrop = document.getElementById('caseModalBackdrop');
    const closeBtn = document.getElementById('caseModalClose');
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    // Hydrate WhatsApp links & contact values from single source
    const waUrl = `https://wa.me/${data.contact.whatsappNumber}?text=${encodeURIComponent(
      'Halo Tim Ripple! Saya ingin berkonsultasi mengenai kebutuhan marketing consultant & advertisement production untuk brand kami.'
    )}`;
    document.querySelectorAll('[data-wa-link]').forEach((el) => {
      el.setAttribute('href', waUrl);
    });

    const consultUrl = `mailto:${data.contact.email}?subject=${encodeURIComponent(
      'Book a Consultation — Ripple Marketing & Ad Production'
    )}&body=${encodeURIComponent(
      'Halo Tim Ripple,\n\nSaya ingin menjadwalkan sesi konsultasi untuk membahas kebutuhan brand dan kampanye bisnis kami.\n\nNama:\nPerusahaan/Brand:\nNomor Kontak:\n'
    )}`;
    document.querySelectorAll('[data-consult-link]').forEach((el) => {
      el.setAttribute('href', consultUrl);
    });

    const mapField = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    mapField('contactWaValue', data.contact.whatsappDisplay);
    mapField('contactEmailValue', data.contact.email);
    mapField('contactIgValue', data.contact.instagram);
    mapField('contactAddressValue', data.contact.address);
    mapField('contactAddressNote', data.contact.addressNote);
  }

  function initReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((t) => t.classList.add('visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((t) => observer.observe(t));
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initHeroRotator();
    initHomePreview();
    initWorkPage();
    initModalsAndContact();
    initReveal();
  });
})();
