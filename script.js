
/* BEYOND THE PROMPT — navigation, scroll reveals, team portraits, and scroll-controlled intro */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // SCROLL-REVEAL ANIMATION FOR TEAM DEPARTMENTS AND CLOSING PANEL
  const revealItems = document.querySelectorAll(".team-section .reveal");

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // CYCLE BETWEEN EACH MEMBER'S TWO SOURCE PORTRAITS
  const portraitCards = document.querySelectorAll(".team-member");

  if ("IntersectionObserver" in window && !reduceMotion) {
    const portraitObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle("photo-cycle", entry.isIntersecting);
      });
    }, { threshold: 0.55 });

    portraitCards.forEach(card => portraitObserver.observe(card));
  }

  // MARK THE CURRENT NAVIGATION LINK WHILE SCROLLING
  const navLinks = [...document.querySelectorAll("nav a[href^='#']")];

  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        navLinks.forEach(link => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${entry.target.id}`
          );
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });

    sections.forEach(section => sectionObserver.observe(section));
  }

  // MISSING PHOTOS GRACEFULLY BECOME INITIALS
  document.querySelectorAll(".portrait-wrap").forEach(wrap => {
    const images = [...wrap.querySelectorAll("img")];

    images.forEach(img => {
      const markMissing = () => {
        img.classList.add("photo-missing");
        img.style.display = "none";

        const visibleImages = images.filter(
          image => !image.classList.contains("photo-missing")
        );

        if (visibleImages.length === 0) {
          wrap.classList.add("is-fallback");
        }
      };

      if (img.complete) {
        if (!img.naturalWidth) markMissing();
      } else {
        img.addEventListener("error", markMissing, { once: true });
      }
    });
  });

  // SCROLL-CONTROLLED SPARK INTRO ANIMATION
  const intro = document.getElementById("intro");

  if (intro) {
    const stage = intro.querySelector(".stage");
    const introImages = [...intro.querySelectorAll(".stage img")];
    const flash = intro.querySelector("#flash");

    // Remove the intro only if every image fails to load.
    const checkIntroImages = () => {
      if (
        introImages.length &&
        introImages.every(img => img.complete && !img.naturalWidth)
      ) {
        intro.remove();
      }
    };

    introImages.forEach(img => {
      if (!img.complete) {
        img.addEventListener("load", checkIntroImages);
        img.addEventListener("error", checkIntroImages);
      }
    });

    checkIntroImages();

    if (stage && introImages.length && flash && !reduceMotion) {
      let ticking = false;

      function updateIntro() {
        if (!intro.isConnected) return;

        const scrollDistance = intro.offsetHeight - window.innerHeight;

        if (scrollDistance <= 0) {
          ticking = false;
          return;
        }

        const introTop = intro.getBoundingClientRect().top;

        const progress = Math.max(
          0,
          Math.min(1, -introTop / scrollDistance)
        );

        // Progress through the image sequence.
        const imageProgress = progress * (introImages.length - 1);
        const currentImage = Math.floor(imageProgress);
        const fadeProgress = imageProgress - currentImage;

        introImages.forEach(img => {
          img.style.opacity = "0";
        });

        if (currentImage < introImages.length - 1) {
          introImages[currentImage].style.opacity = 1 - fadeProgress;
          introImages[currentImage + 1].style.opacity = fadeProgress;
        } else {
          introImages[introImages.length - 1].style.opacity = "1";
        }

        // Final white flash near the end of the scroll sequence.
        const flashProgress = Math.max(
          0,
          Math.min(1, (progress - 0.88) / 0.12)
        );

        flash.style.opacity = flashProgress;

        ticking = false;
      }

      function requestIntroUpdate() {
        if (!ticking) {
          window.requestAnimationFrame(updateIntro);
          ticking = true;
        }
      }

      window.addEventListener("scroll", requestIntroUpdate, {
        passive: true
      });

      window.addEventListener("resize", requestIntroUpdate);

      updateIntro();
    } else if (reduceMotion && introImages.length) {
      introImages.forEach((img, index) => {
        img.style.opacity = index === 0 ? "1" : "0";
      });

      if (flash) flash.style.opacity = "0";
    }
  }
})();
