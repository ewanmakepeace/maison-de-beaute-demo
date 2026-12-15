(() => {
  // 1. Hero Room Carousel
  const carousel = document.getElementById("heroCarousel");
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll("img"));
    const captionEl = document.getElementById("heroCaption");
    const countEl = document.getElementById("heroCount");
    const prevBtn = document.getElementById("heroPrev");
    const nextBtn = document.getElementById("heroNext");
    let current = 0;

    const showSlide = (nextIndex) => {
      slides[current].hidden = true;
      current = (nextIndex + slides.length) % slides.length;
      slides[current].hidden = false;
      captionEl.textContent = slides[current].dataset.caption || slides[current].alt;
      countEl.textContent = `${String(current + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    };

    prevBtn?.addEventListener("click", () => showSlide(current - 1));
    nextBtn?.addEventListener("click", () => showSlide(current + 1));

    let touchStartX = null;
    carousel.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    carousel.addEventListener("touchend", (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) showSlide(current + (dx < 0 ? 1 : -1));
      touchStartX = null;
    }, { passive: true });
  }

  // 2. Light-dismiss fallback for browsers without <dialog closedby="any">
  const attachBackdropDismiss = (dialog) => {
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  };

  // 3. Gallery Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const galleryTriggers = Array.from(document.querySelectorAll(".gallery-trigger"));
  let activePhoto = 0;

  const openLightbox = (index) => {
    if (!lightbox || !galleryTriggers.length) return;
    activePhoto = (index + galleryTriggers.length) % galleryTriggers.length;
    const trigger = galleryTriggers[activePhoto];
    const img = trigger.querySelector("img");
    const caption = trigger.closest("figure")?.querySelector("figcaption")?.textContent || img.alt;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = `${caption} (${activePhoto + 1} / ${galleryTriggers.length})`;
    if (!lightbox.open) lightbox.showModal();
  };

  galleryTriggers.forEach((btn, index) => {
    btn.addEventListener("click", () => openLightbox(index));
  });

  document.getElementById("lightboxPrev")?.addEventListener("click", () => openLightbox(activePhoto - 1));
  document.getElementById("lightboxNext")?.addEventListener("click", () => openLightbox(activePhoto + 1));

  lightbox?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") openLightbox(activePhoto - 1);
    if (e.key === "ArrowRight") openLightbox(activePhoto + 1);
  });
  attachBackdropDismiss(lightbox);

  // 4. Mobile Navigation Drawer
  const mobileDrawer = document.getElementById("mobileDrawer");
  document.getElementById("menuTrigger")?.addEventListener("click", () => {
    mobileDrawer?.showModal();
  });
  mobileDrawer?.querySelectorAll("[data-drawer-link]").forEach((link) => {
    link.addEventListener("click", () => mobileDrawer.close());
  });
  attachBackdropDismiss(mobileDrawer);

  // 5. Live Doha Opening Hours Status (Asia/Qatar, daily 10:00 - 22:00)
  const updateDohaStatus = () => {
    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Qatar",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(new Date());
      const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
      const isOpen = hour >= 10 && hour < 22;
      document.querySelectorAll("[data-status-dot]").forEach((dot) => {
        dot.dataset.open = isOpen ? "true" : "false";
      });
      const statusEl = document.getElementById("dohaStatus");
      if (statusEl) {
        statusEl.textContent = isOpen
          ? "Open now in Doha · Until 10:00 PM"
          : "Closed now · Opens daily at 10:00 AM";
      }
    } catch {
      // Fallback text already present in HTML
    }
  };
  updateDohaStatus();

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
