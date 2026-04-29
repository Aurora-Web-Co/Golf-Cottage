(() => {
    const track = document.querySelector('.cs-carousel-track');
    if (!track) return;

    const origSlides = [...track.querySelectorAll('.cs-slide')];
    const n = origSlides.length;

    // Clone for infinite loop
    origSlides.slice().reverse().forEach(s => {
        const c = s.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        track.prepend(c);
    });
    origSlides.forEach(s => {
        const c = s.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        track.append(c);
    });

    const slides = [...track.querySelectorAll('.cs-slide')];

    const targetLeft = (i) => {
        const s = slides[i];
        return s.offsetLeft - (track.clientWidth - s.clientWidth) / 2;
    };

    const jumpTo = (i) => { track.scrollLeft = targetLeft(i); };
    const scrollTo = (i) => { track.scrollTo({ left: targetLeft(i), behavior: 'smooth' }); };

    // Start on the first real slide
    requestAnimationFrame(() => requestAnimationFrame(() => jumpTo(n)));

    // Track the closest slide to centre and apply active class
    let activeSlide = null;
    let rafId;

    const updateActive = () => {
        const mid = track.scrollLeft + track.clientWidth / 2;
        let closest = null, minDist = Infinity;
        slides.forEach(s => {
            const dist = Math.abs(s.offsetLeft + s.clientWidth / 2 - mid);
            if (dist < minDist) { minDist = dist; closest = s; }
        });
        if (closest !== activeSlide) {
            activeSlide?.classList.remove('cs-active');
            closest.classList.add('cs-active');
            activeSlide = closest;
        }
    };

    const getCurrent = () => {
        const mid = track.scrollLeft + track.clientWidth / 2;
        return slides.reduce((best, s, i) => {
            const dist = Math.abs(s.offsetLeft + s.clientWidth / 2 - mid);
            return dist < best.dist ? { i, dist } : best;
        }, { i: 0, dist: Infinity }).i;
    };

    let loopTimer;
    track.addEventListener('scroll', () => {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(updateActive);

        // Silently teleport back to real slides after scrolling stops
        clearTimeout(loopTimer);
        loopTimer = setTimeout(() => {
            const i = getCurrent();
            if (i < n) jumpTo(i + n);
            else if (i >= n * 2) jumpTo(i - n);
        }, 150);
    }, { passive: true });

    const go = (dir) => scrollTo(getCurrent() + dir);

    document.querySelector('.cs-next').addEventListener('click', () => go(1));
    document.querySelector('.cs-prev').addEventListener('click', () => go(-1));

    // Lightbox
    const lightbox = document.createElement('div');
    lightbox.className = 'cs-lightbox';
    lightbox.innerHTML = `
        <button class="cs-lightbox-close" aria-label="Close">&times;</button>
        <img class="cs-lightbox-img" src="" alt="" />
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector('.cs-lightbox-img');

    const nav = document.querySelector('#cs-navigation');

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

    track.addEventListener('click', (e) => {
        const img = e.target.closest('.cs-slide img');
        if (img) openLightbox(img.src, img.alt);
    });

    lightbox.querySelector('.cs-lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
})();
