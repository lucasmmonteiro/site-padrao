(function () {
  "use strict";

  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var deck = document.getElementById("deck");
  var indicator = document.getElementById("indicator");
  var dotsContainer = document.getElementById("dots");
  var btnPrev = document.getElementById("btnPrev");
  var btnNext = document.getElementById("btnNext");
  var slideImages = Array.prototype.slice.call(document.querySelectorAll(".section-media__img"));
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxClose = document.getElementById("lightboxClose");

  var total = slides.length;
  var index = 0;
  var canTilt = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var isMobileTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  var isLightboxOpen = false;

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "Imagem ampliada";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-lightbox-open");
    isLightboxOpen = true;
  }

  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImg.src = "";
    lightboxImg.alt = "";
    document.body.classList.remove("is-lightbox-open");
    isLightboxOpen = false;
  }

  function renderDots() {
    dotsContainer.innerHTML = "";
    for (var i = 0; i < total; i++) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dot" + (i === index ? " is-current" : "");
      b.setAttribute("aria-label", "Ir para o slide " + (i + 1));
      b.dataset.go = String(i);
      b.addEventListener("click", function (ev) {
        var t = ev.currentTarget;
        var go = parseInt(t.dataset.go, 10);
        if (!isNaN(go)) goTo(go);
      });
      dotsContainer.appendChild(b);
    }
  }

  function update() {
    slides.forEach(function (el, i) {
      el.classList.toggle("is-active", i === index);
      el.setAttribute("aria-hidden", i === index ? "false" : "true");
    });
    indicator.textContent = index + 1 + " / " + total;
    renderDots();
    btnPrev.disabled = index === 0;
    btnNext.disabled = index === total - 1;
    btnPrev.setAttribute("aria-disabled", index === 0 ? "true" : "false");
    btnNext.setAttribute("aria-disabled", index === total - 1 ? "true" : "false");
    btnPrev.style.opacity = index === 0 ? "0.45" : "1";
    btnNext.style.opacity = index === total - 1 ? "0.45" : "1";
    deck.style.setProperty("--tilt-x", "0deg");
    deck.style.setProperty("--tilt-y", "0deg");
  }

  function goTo(i) {
    if (i < 0) i = 0;
    if (i >= total) i = total - 1;
    index = i;
    update();
    deck.focus({ preventScroll: true });
  }

  function next() {
    goTo(index + 1);
  }

  function prev() {
    goTo(index - 1);
  }

  btnNext.addEventListener("click", next);
  btnPrev.addEventListener("click", prev);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isLightboxOpen) {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      prev();
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(total - 1);
    }
  });

  var touchStartX = null;
  var touchStartY = null;
  var touchFromTable = false;

  deck.addEventListener(
    "touchstart",
    function (e) {
      if (!e.touches || !e.touches.length) return;
      touchFromTable = !!(e.target && e.target.closest && e.target.closest(".table-wrap"));
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  deck.addEventListener(
    "touchend",
    function (e) {
      if (isMobileTouch) {
        touchStartX = null;
        touchStartY = null;
        touchFromTable = false;
        return;
      }
      if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
      if (touchFromTable) {
        touchStartX = null;
        touchStartY = null;
        touchFromTable = false;
        return;
      }
      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = e.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) next();
      else prev();
    },
    { passive: true }
  );

  deck.addEventListener("click", function (e) {
    if (isLightboxOpen) return;
    if (isMobileTouch) return;
    var w = window.innerWidth;
    var x = e.clientX;
    if (x < w * 0.18) prev();
    else if (x > w * 0.82) next();
  });

  slideImages.forEach(function (img) {
    img.addEventListener("click", function (e) {
      e.stopPropagation();
      openLightbox(img.src, img.alt);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", function () {
      closeLightbox();
    });
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  if (canTilt) {
    deck.addEventListener("mousemove", function (e) {
      var rect = deck.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      var tiltY = (px - 0.5) * 3.5;
      var tiltX = (0.5 - py) * 3.5;
      deck.style.setProperty("--tilt-x", tiltX.toFixed(2) + "deg");
      deck.style.setProperty("--tilt-y", tiltY.toFixed(2) + "deg");
    });

    deck.addEventListener("mouseleave", function () {
      deck.style.setProperty("--tilt-x", "0deg");
      deck.style.setProperty("--tilt-y", "0deg");
    });
  }

  slides.forEach(function (el, i) {
    el.setAttribute("role", "group");
    el.setAttribute("aria-roledescription", "slide");
    el.setAttribute("aria-label", "Slide " + (i + 1) + " de " + total);
  });

  update();
})();
