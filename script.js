(() => {
    const header = document.querySelector('.site-header');
    const menuButton = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav-links');
    const year = document.querySelector('[data-year]');

    if (year) year.textContent = new Date().getFullYear();

    const closeMenu = () => {
        if (!menuButton || !nav) return;
        menuButton.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
    };

    if (menuButton && nav) {
        menuButton.addEventListener('click', () => {
            const open = menuButton.getAttribute('aria-expanded') === 'true';
            menuButton.setAttribute('aria-expanded', String(!open));
            nav.classList.toggle('is-open', !open);
        });

        nav.addEventListener('click', (event) => {
            if (event.target.closest('a')) closeMenu();
        });

        document.addEventListener('click', (event) => {
            if (!header?.contains(event.target)) closeMenu();
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeMenu();
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 800) closeMenu();
        });
    }

    const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 12);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    const galleryCards = document.querySelectorAll('.gallery-card');
    if (galleryCards.length) {
        const lightbox = document.createElement('div');
        lightbox.className = 'gallery-lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-hidden', 'true');
        lightbox.setAttribute('aria-label', 'Expanded gallery image');
        lightbox.innerHTML = `
            <div class="gallery-lightbox__content">
                <button class="gallery-lightbox__close" type="button" aria-label="Close expanded image">&times;</button>
                <img draggable="false" class="gallery-lightbox__image" src="" alt="">
                <p class="gallery-lightbox__caption"></p>
            </div>
        `;
        document.body.appendChild(lightbox);

        const lightboxImage = lightbox.querySelector('.gallery-lightbox__image');
        const lightboxCaption = lightbox.querySelector('.gallery-lightbox__caption');
        const closeButton = lightbox.querySelector('.gallery-lightbox__close');
        let lastFocusedCard = null;

        const openLightbox = (card) => {
            const image = card.querySelector('img');
            const caption = card.querySelector('figcaption');
            if (!image || !lightboxImage || !lightboxCaption) return;

            lastFocusedCard = card;
            lightboxImage.src = image.currentSrc || image.src;
            lightboxImage.alt = image.alt || '';
            lightboxCaption.textContent = caption?.textContent?.trim() || image.alt || '';
            lightbox.classList.add('is-open');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.classList.add('lightbox-open');
            closeButton?.focus();
        };

        const closeLightbox = () => {
            if (!lightbox.classList.contains('is-open')) return;
            lightbox.classList.remove('is-open');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('lightbox-open');
            lightboxImage.src = '';
            lastFocusedCard?.focus();
        };

        galleryCards.forEach((card) => {
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.setAttribute('aria-label', `Open ${card.querySelector('figcaption')?.textContent?.trim() || 'gallery image'}`);

            card.addEventListener('click', () => openLightbox(card));
            card.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openLightbox(card);
                }
            });
        });

        closeButton?.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (event) => {
            if (event.target === lightbox) closeLightbox();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeLightbox();
        });
    }

    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && revealItems.length) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealItems.forEach((item) => observer.observe(item));
    } else {
        revealItems.forEach((item) => item.classList.add('is-visible'));
    }
})();

// Discourage casual saving, including inside the dynamically created lightbox.
function guardSpaImages(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('img, .logo, .image-frame, .gallery-card') ||
        (target.closest('.hero, .cta, .service-card') &&
         !target.closest('a, button, input, textarea') && !window.getSelection()?.toString())) {
        event.preventDefault();
    }
}
document.addEventListener('contextmenu', guardSpaImages, true);
document.addEventListener('dragstart', guardSpaImages, true);
