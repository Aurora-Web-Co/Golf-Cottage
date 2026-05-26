(() => {
  const track = document.querySelector(".cs-carousel-track");
  if (!track) return;

  const slides = [...track.querySelectorAll(".cs-slide")];
  const n = slides.length;
  let current = 0;
  let animating = false;

  const carouselPrevBtn = document.querySelector(".cs-carousel-btn.cs-prev");
  const carouselNextBtn = document.querySelector(".cs-carousel-btn.cs-next");

  const setVars = (slide, i) => {
    const pos = i - current;
    slide.style.setProperty("--offset", pos);
    slide.style.setProperty("--abs-offset", Math.abs(pos));
    slide.style.setProperty("--direction", Math.sign(pos));
  };

  const update = () => {
    slides.forEach((slide, i) => {
      const wasVisible =
        slide.classList.contains("cs-prev") ||
        slide.classList.contains("cs-active") ||
        slide.classList.contains("cs-next");

      const pos = i - current;
      const willBeVisible = pos >= -1 && pos <= 1;

      if (wasVisible && !willBeVisible) {
        slide.classList.add("cs-no-transition");
      }

      setVars(slide, i);
      slide.classList.remove("cs-active", "cs-prev", "cs-next");
      if (pos === 0) slide.classList.add("cs-active");
      else if (pos === -1) slide.classList.add("cs-prev");
      else if (pos === 1) slide.classList.add("cs-next");
    });

    carouselPrevBtn.disabled = current === 0;
    carouselNextBtn.disabled = current === n - 1;
  };

  update();

  const go = (dir) => {
    if (animating) return;
    if (dir === -1 && current === 0) return;
    if (dir === 1 && current === n - 1) return;
    animating = true;

    if (dir === -1 && current - 2 >= 0) {
      const incoming = slides[current - 2];
      if (
        !incoming.classList.contains("cs-prev") &&
        !incoming.classList.contains("cs-active") &&
        !incoming.classList.contains("cs-next")
      ) {
        incoming.classList.add("cs-from-left");
      }
    }

    current += dir;
    update();

    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        slides.forEach((s) => s.classList.remove("cs-from-left"));
      }),
    );

    setTimeout(() => {
      slides.forEach((slide) => slide.classList.remove("cs-no-transition"));
      animating = false;
    }, 400);
  };

  carouselPrevBtn.addEventListener("click", () => go(-1));
  carouselNextBtn.addEventListener("click", () => go(1));

  let touchStartX = 0;
  track.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.touches[0].clientX;
    },
    { passive: true },
  );
  track.addEventListener("touchend", (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) go(diff > 0 ? 1 : -1);
  });

  // Lightbox
  const group = slides.map((s) => s.querySelector("img"));

  let lbIndex = 0;
  let lbVirtual = 1;
  let lbAnimating = false;

  const lightbox = document.createElement("div");
  lightbox.className = "cs-lightbox";
  lightbox.innerHTML = `
    <button class="cs-lightbox-close" aria-label="Close">&times;</button>
    <div class="cs-lightbox-inner">
      <div class="cs-lightbox-track">
        <div class="cs-lightbox-slides"></div>
      </div>
      <div class="cs-lightbox-controls">
        <button class="cs-lightbox-prev" aria-label="Previous">&#8592;</button>
        <button class="cs-lightbox-next" aria-label="Next">&#8594;</button>
      </div>
    </div>
  `;
  document.body.appendChild(lightbox);

  const lbTrack = lightbox.querySelector(".cs-lightbox-track");
  const lbControls = lightbox.querySelector(".cs-lightbox-controls");
  const slidesEl = lightbox.querySelector(".cs-lightbox-slides");
  const prevBtn = lightbox.querySelector(".cs-lightbox-prev");
  const nextBtn = lightbox.querySelector(".cs-lightbox-next");
  const nav = document.querySelector("#cs-navigation");

  const lbJump = (vi) => {
    slidesEl.style.transition = "none";
    slidesEl.style.transform = `translateX(-${vi * 100}%)`;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        slidesEl.style.transition = "";
      }),
    );
  };

  const navigate = (dir) => {
    if (lbAnimating) return;
    const count = group.length;
    if (count === 1) return;
    lbAnimating = true;
    lbVirtual += dir;
    slidesEl.style.transform = `translateX(-${lbVirtual * 100}%)`;
    lbIndex = (((lbVirtual - 1) % count) + count) % count;
    setTimeout(() => {
      if (lbVirtual <= 0) {
        lbVirtual = count;
        lbJump(lbVirtual);
      } else if (lbVirtual >= count + 1) {
        lbVirtual = 1;
        lbJump(lbVirtual);
      }
      lbAnimating = false;
    }, 350);
  };

  const openLightbox = (index) => {
    lbIndex = index;
    const count = group.length;
    const imgs = count > 1 ? [group[count - 1], ...group, group[0]] : group;
    slidesEl.innerHTML = imgs
      .map((img) => `<img src="${img.src}" alt="${img.alt || ""}" />`)
      .join("");
    lbVirtual = count > 1 ? index + 1 : 0;
    lbJump(lbVirtual);
    prevBtn.style.visibility = count === 1 ? "hidden" : "visible";
    nextBtn.style.visibility = count === 1 ? "hidden" : "visible";
    lightbox.classList.add("cs-lightbox-open");
    nav?.classList.add("cs-hidden");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("cs-lightbox-open");
    nav?.classList.remove("cs-hidden");
    document.body.style.overflow = "";
  };

  slides.forEach((slide, index) => {
    slide.querySelector("img").addEventListener("click", () => {
      if (index === current) openLightbox(index);
      else go(index > current ? 1 : -1);
    });
  });

  prevBtn.addEventListener("click", () => navigate(-1));
  nextBtn.addEventListener("click", () => navigate(1));
  lightbox
    .querySelector(".cs-lightbox-close")
    .addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (!lbTrack.contains(e.target) && !lbControls.contains(e.target)) {
      closeLightbox();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") navigate(-1);
    if (e.key === "ArrowRight") navigate(1);
  });

  window.addEventListener("pageshow", (e) => {
    if (e.persisted) closeLightbox();
  });

  let lbTouchStartX = 0;
  lightbox.addEventListener(
    "touchstart",
    (e) => {
      lbTouchStartX = e.touches[0].clientX;
    },
    { passive: true },
  );
  lightbox.addEventListener("touchend", (e) => {
    const diff = lbTouchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) < 50) return;
    navigate(diff > 0 ? 1 : -1);
  });
})();

const mapFacade = document.querySelector(".cs-map-facade");
if (mapFacade) {
  mapFacade.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = mapFacade.dataset.src;
    iframe.title = mapFacade.dataset.title;
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    mapFacade.replaceWith(iframe);
  }, { once: true });
}
