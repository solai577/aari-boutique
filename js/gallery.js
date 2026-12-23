/* gallery.js - Filtering and Lightbox handling */

document.addEventListener('DOMContentLoaded', () => {
    initGalleryFilters();
    initLightbox();
});

// 1. Gallery Filter Tab System
function initGalleryFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryCards = document.querySelectorAll('.gallery-card');

    if (filterButtons.length === 0 || galleryCards.length === 0) return;

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            galleryCards.forEach(card => {
                const category = card.getAttribute('data-category');
                const matches = filterValue === 'all' || category === filterValue;

                if (card._hideTimer) {
                    clearTimeout(card._hideTimer);
                    card._hideTimer = null;
                }

                if (matches) {
                    card.classList.remove('is-hidden', 'is-fading-out');
                    card.classList.add('active');
                } else {
                    card.classList.add('is-fading-out');
                    card._hideTimer = setTimeout(() => {
                        card.classList.add('is-hidden');
                        card._hideTimer = null;
                    }, 260);
                }
            });
        });
    });
}

// 2. Lightbox Popup with Prev/Next navigation
function initLightbox() {
    const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
    const lightbox = document.getElementById('lightbox');

    if (galleryCards.length === 0 || !lightbox) return;

    const lightboxImg = lightbox.querySelector('.lightbox-media img');
    const lightboxCategory = lightbox.querySelector('.lightbox-category');
    const lightboxTitle = lightbox.querySelector('.lightbox-title');
    const lightboxDesc = lightbox.querySelector('.lightbox-desc');
    const lightboxClose = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');
    const enquiryBtn = lightbox.querySelector('.btn-whatsapp');
    let lastFocusedCard = null;
    let activeCard = null;

    const getVisibleCards = () => galleryCards.filter(card => !card.classList.contains('is-hidden'));

    const renderCard = (card) => {
        const imgSrc = card.getAttribute('data-img');
        const code = card.getAttribute('data-code');
        const category = card.getAttribute('data-category');
        const title = card.getAttribute('data-title');
        const desc = card.getAttribute('data-desc');

        if (!imgSrc || !lightboxImg) return;

        activeCard = card;
        lightboxImg.src = imgSrc;
        lightboxImg.alt = title || 'Aari Design';

        if (lightboxCategory) {
            lightboxCategory.textContent = code ? `${code} · ${category || 'Design'}` : (category || 'Design');
        }
        if (lightboxTitle) lightboxTitle.textContent = title || 'Exclusive Aari Embroidery';
        if (lightboxDesc) lightboxDesc.textContent = desc || 'Intricately handcrafted embroidery blouse design using the finest threads, beads, and materials.';

        if (enquiryBtn) {
            const whatsappNumber = '918940704322';
            const label = code ? `${code} (${title || 'Aari Blouse'})` : `"${title || 'Aari Blouse'}"`;
            const customMessage = encodeURIComponent(
                `Hello Ponnizhai Aari Boutique, I am enquiring about Design ${label} [Category: ${category || 'Embroidery'}]. Please share pricing and delivery timeframe.`
            );
            enquiryBtn.href = `https://wa.me/${whatsappNumber}?text=${customMessage}`;
            enquiryBtn.setAttribute('rel', 'noopener noreferrer');
        }
    };

    const openCard = (card) => {
        lastFocusedCard = card;
        renderCard(card);
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        if (lightboxClose) lightboxClose.focus();
    };

    const stepCard = (delta) => {
        const visible = getVisibleCards();
        if (visible.length === 0) return;
        const idx = visible.indexOf(activeCard);
        const nextIdx = idx === -1 ? 0 : (idx + delta + visible.length) % visible.length;
        renderCard(visible[nextIdx]);
    };

    galleryCards.forEach(card => {
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');

        card.addEventListener('click', () => openCard(card));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openCard(card);
            }
        });
    });

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        activeCard = null;
        if (lastFocusedCard) {
            lastFocusedCard.focus();
            lastFocusedCard = null;
        }
    };

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => stepCard(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepCard(1));

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowLeft') {
            stepCard(-1);
        } else if (e.key === 'ArrowRight') {
            stepCard(1);
        }
    });
}
