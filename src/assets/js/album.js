(() => {
    const grid = document.querySelector('#album .wrapper');
    if (!grid) return;

    const nav = document.querySelector('#cs-navigation');

    const lightbox = document.createElement('div');
    lightbox.className = 'cs-lightbox';
    lightbox.innerHTML = `
        <button class="cs-lightbox-close" aria-label="Close">&times;</button>
        <img class="cs-lightbox-img" src="" alt="" />
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector('.cs-lightbox-img');

    const openLightbox = (src, alt) => {
        lightboxImg.src = src;
        lightboxImg.alt = alt;
        lightbox.classList.add('cs-lightbox-open');
        nav?.classList.add('cs-hidden');
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        lightbox.classList.remove('cs-lightbox-open');
        nav?.classList.remove('cs-hidden');
        document.body.style.overflow = '';
    };

    grid.addEventListener('click', (e) => {
        const img = e.target.closest('li img');
        if (img) openLightbox(img.src, img.alt);
    });

    lightbox.querySelector('.cs-lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
})();
