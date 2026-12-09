const menuButton = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
  siteNav?.classList.toggle('is-open', !isOpen);
});

document.querySelectorAll('[data-gallery-scroll]').forEach((button) => {
  button.addEventListener('click', () => {
    const gallery = document.querySelector('#gallery-track');
    if (!gallery) return;
    gallery.scrollBy({ left: Number(button.dataset.galleryScroll) * gallery.clientWidth * 0.8, behavior: 'smooth' });
  });
});

const cardImages = {
  'jefes.html': 'images/bosses.svg',
  'armas.html': 'images/weapons.svg',
  'regiones.html': 'images/landscape.svg',
  'personajes.html': 'images/characters.svg',
  'historia.html': 'images/lore.svg',
  'gameplay.html': 'images/combat.svg',
  'galeria.html': 'images/landscape.svg',
  'requisitos.html': 'images/grace.svg',
  'expansiones.html': 'images/shadow-realm.svg',
  '#expansion-regiones': 'images/landscape.svg',
  '#expansion-objetos': 'images/grace.svg',
  '#expansion-personajes': 'images/characters.svg',
  '#expansion-jefes': 'images/bosses.svg'
};

document.querySelectorAll('.guide-card, .codex-card').forEach((card) => {
  const link = card.getAttribute('href');
  if (!link) return;

  const image = cardImages[link.startsWith('#') ? link : new URL(link, document.baseURI).pathname.split('/').pop() ?? ''];
  if (image) card.style.setProperty('--hover-image', `url("${image}")`);
});

const currentPage = location.pathname.split('/').pop() ?? '';
const entryImages = {
  'jefes.html': 'images/bosses.svg',
  'armas.html': 'images/weapons.svg',
  'regiones.html': 'images/landscape.svg',
  'personajes.html': 'images/characters.svg',
  'historia.html': 'images/lore.svg',
  'expansiones.html': 'images/shadow-realm.svg'
};
const expansionSectionImages = {
  'expansion-regiones': 'images/landscape.svg',
  'expansion-objetos': 'images/grace.svg',
  'expansion-personajes': 'images/characters.svg',
  'expansion-jefes': 'images/bosses.svg'
};

document.querySelectorAll('.entry-card').forEach((card) => {
  const section = card.closest('section[id^="expansion-"]');
  const image = section ? expansionSectionImages[section.id] : entryImages[currentPage];
  if (image) card.style.setProperty('--hover-image', `url("${image}")`);
});

document.querySelectorAll('.button, .gallery-controls button, .menu-toggle').forEach((control) => {
  control.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const bounds = control.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'button-ripple';
    ripple.style.left = `${event.clientX - bounds.left}px`;
    ripple.style.top = `${event.clientY - bounds.top}px`;
    control.append(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });
});

const referenceSearch = document.querySelector('.reference-search');
if (referenceSearch) {
  const searchInput = document.querySelector('#topic-search');
  const cards = [...document.querySelectorAll('.reference-card')];
  const noResults = document.querySelector('#no-results');
  const searchStatus = document.querySelector('#search-status');

  const normalizeText = (text) => text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  const filterCards = () => {
    const query = normalizeText(searchInput.value);
    const terms = query.split(/\s+/).filter(Boolean);
    let visibleCount = 0;

    cards.forEach((card) => {
      const cardSearchTerms = new Set(normalizeText(card.dataset.search).split(/\s+/));
      const searchableText = normalizeText(`${card.dataset.search} ${card.textContent}`);
      const isVisible = terms.every((term) => (
        term.length <= 2
          ? cardSearchTerms.has(term)
          : searchableText.includes(term)
      ));
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    noResults.hidden = visibleCount > 0;
    searchStatus.textContent = query
      ? `${visibleCount} ${visibleCount === 1 ? 'ejemplo relacionado' : 'ejemplos relacionados'}.`
      : 'Mostrando todos los ejemplos.';
  };

  referenceSearch.addEventListener('submit', (event) => {
    event.preventDefault();
    filterCards();
  });
  searchInput.addEventListener('input', filterCards);
  document.querySelectorAll('.search-suggestion').forEach((suggestion) => {
    suggestion.addEventListener('click', () => {
      searchInput.value = suggestion.dataset.query;
      filterCards();
      searchInput.focus();
    });
  });
}

const copyUsingTextArea = (text) => {
  const temporaryInput = document.createElement('textarea');
  temporaryInput.value = text;
  temporaryInput.setAttribute('readonly', '');
  temporaryInput.style.position = 'fixed';
  temporaryInput.style.opacity = '0';
  document.body.append(temporaryInput);

  try {
    temporaryInput.select();
    return document.execCommand('copy');
  } finally {
    temporaryInput.remove();
  }
};

document.querySelectorAll('.copy-code').forEach((button) => {
  button.addEventListener('click', async () => {
    const card = button.closest('.reference-card');
    const code = card?.querySelector('pre code');
    const feedback = card?.querySelector('.copy-feedback');
    if (!code || !feedback) return;

    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(code.textContent);
        } catch (error) {
          if (!document.execCommand || !copyUsingTextArea(code.textContent)) throw error;
        }
      } else if (!document.execCommand || !copyUsingTextArea(code.textContent)) {
        throw new Error('El navegador no pudo copiar el código.');
      }
      feedback.textContent = 'Código copiado.';
    } catch (error) {
      console.error('No se pudo copiar el código.', error);
      feedback.textContent = 'No se pudo copiar. Selecciona el código para copiarlo manualmente.';
    }
  });
});