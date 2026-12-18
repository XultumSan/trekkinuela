(() => {
  'use strict';
  const config = window.TREKKI_CONFIG || {};
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
  const menuButton = $('.menu-toggle');
  const mainNav = $('#main-nav');
  const modal = $('#info-modal');
  const imageModal = $('#image-modal');
  const regUrl = typeof config.registrationUrl === 'string' ? config.registrationUrl.trim() : '';
  const allowedForm = /^https:\/\/(docs\.google\.com\/forms\/|forms\.gle\/)/i.test(regUrl);

  $('#year').textContent = String(new Date().getFullYear());
  if (config.priceText && typeof config.priceText === 'string') {
    $('#public-price').textContent = config.priceText;
  }
  if (allowedForm) {
    $('#registration-status').textContent = 'Enlace de inscripción incorporado';
    $('#registration-status').classList.add('is-live');
  }
  // Enlaces de cumplimiento solo visibles cuando están configurados.
  const links = [];
  if (/^https:\/\//.test(config.legalNoticeUrl || '')) links.push(`<a href="${escapeAttr(config.legalNoticeUrl)}" target="_blank" rel="noopener noreferrer">Aviso legal</a>`);
  if (/^https:\/\//.test(config.privacyPolicyUrl || '')) links.push(`<a href="${escapeAttr(config.privacyPolicyUrl)}" target="_blank" rel="noopener noreferrer">Privacidad</a>`);
  if (links.length) $('#legal-link').innerHTML = ' · ' + links.join(' · ');

  function escapeAttr(value) {
    return String(value).replace(/[&"'<>]/g, c => ({'&':'&amp;','"':'&quot;',"'":'&#39;','<':'&lt;','>':'&gt;'}[c]));
  }

  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    menuButton.setAttribute('aria-label', expanded ? 'Abrir menú de navegación' : 'Cerrar menú de navegación');
    mainNav.classList.toggle('is-open', !expanded);
    document.body.classList.toggle('menu-open', !expanded);
  });
  $$('.main-nav a').forEach(a => a.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  }));

  // Los botones de inscripción son enlaces HTML reales: siguen funcionando sin JS.
  $$('[data-register]').forEach(link => {
    if (allowedForm) {
      link.href = regUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.href = '#inscripcion';
      link.removeAttribute('target');
      link.addEventListener('click', event => {
        event.preventDefault();
        $('#modal-title').textContent = 'Inscripción pendiente';
        $('#modal-message').textContent = 'El formulario todavía no se ha configurado. Consulta con la organización.';
        modal.showModal();
      });
    }
  });
  $$('[data-close-modal]').forEach(button => button.addEventListener('click', () => modal.close()));
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

  $$('[data-modal-image]').forEach(button => button.addEventListener('click', () => {
    const path = button.getAttribute('data-modal-image');
    const img = $('#image-modal-img');
    img.src = path;
    img.alt = button.getAttribute('data-modal-alt') || 'Ficha del recorrido';
    const dl = $('#image-download');
    dl.href = path;
    dl.download = button.getAttribute('data-download-name') || 'ficha-anaga.webp';
    imageModal.showModal();
  }));
  $$('[data-close-image]').forEach(button => button.addEventListener('click', () => imageModal.close()));
  imageModal.addEventListener('click', e => { if (e.target === imageModal) imageModal.close(); });

  // Mejora progresiva: no se oculta contenido crítico cuando JS está desactivado.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const sections = $$('.feature, .day-card, .route-block, .info-grid article, .lodging-item');
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-seen');
          io.unobserve(entry.target);
        }
      });
    }, {threshold: 0.1});
    sections.forEach(section => { section.classList.add('will-reveal'); io.observe(section); });
  }
})();
