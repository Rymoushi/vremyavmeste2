const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const navLinks = document.querySelectorAll(".main-nav a");
const filterButtons = document.querySelectorAll(".filter-button");
const galleryCards = document.querySelectorAll(".gallery-card");
const galleryModal = document.getElementById("gallery-modal");
const modalPreview = document.getElementById("modal-preview");
const modalTitle = document.getElementById("modal-title");
const modalDescription = document.getElementById("modal-description");
const modalClose = document.querySelector(".modal-close");
const feedbackForm = document.getElementById("feedback-form");
const revealItems = document.querySelectorAll(".reveal");
const sections = document.querySelectorAll("section[id]");
const toTopButton = document.getElementById("to-top");
const parallaxItems = document.querySelectorAll("[data-parallax-depth]");

const galleryDescriptions = {
  "Встреча и знакомство":
    "Первые минуты встречи: команда, знакомство с участниками и мягкое включение в общую атмосферу.",
};

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");

    galleryCards.forEach((card) => {
      const kind = card.dataset.kind;
      const isMatch = filter === "all" || kind === filter;
      card.classList.toggle("is-hidden", !isMatch);
    });
  });
});

document.querySelectorAll(".gallery-open").forEach((button) => {
  button.addEventListener("click", () => {
    const title = button.dataset.title || "Материал галереи";
    const type = button.dataset.type || "photo";
    const mediaSrc = button.dataset.src || "";

    modalTitle.textContent = title;
    modalDescription.textContent =
      galleryDescriptions[title] ||
      "После добавления реальных файлов этот просмотр поможет собрать отдельный визуальный архив проекта.";

    modalPreview.className = "modal-preview";
    modalPreview.innerHTML = "";

    if (type === "video") {
      modalPreview.classList.add("is-video");

      if (mediaSrc) {
        const videoShell = document.createElement("div");
        videoShell.className = "modal-video-shell";

        const video = document.createElement("video");
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.src = mediaSrc;

        const note = document.createElement("p");
        note.className = "modal-video-note";
        note.textContent =
          "Если видео не запускается внутри страницы, откройте файл отдельно по ссылке ниже.";

        const link = document.createElement("a");
        link.className = "modal-video-link";
        link.href = mediaSrc;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.textContent = "Открыть видео отдельно";

        videoShell.appendChild(video);
        videoShell.appendChild(note);
        videoShell.appendChild(link);
        modalPreview.appendChild(videoShell);
      }
    } else if (mediaSrc) {
      const image = document.createElement("img");
      image.src = mediaSrc;
      image.alt = title;
      image.loading = "eager";
      modalPreview.appendChild(image);
    }

    if (galleryModal && typeof galleryModal.showModal === "function") {
      galleryModal.showModal();
    } else if (galleryModal) {
      galleryModal.setAttribute("open", "open");
    }
  });
});

if (modalClose && galleryModal) {
  const closeModal = () => {
    modalPreview.innerHTML = "";

    if (typeof galleryModal.close === "function") {
      galleryModal.close();
    } else {
      galleryModal.removeAttribute("open");
    }
  };

  modalClose.addEventListener("click", closeModal);
  galleryModal.addEventListener("click", (event) => {
    if (event.target === galleryModal) {
      closeModal();
    }
  });
}

if (feedbackForm) {
  feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(feedbackForm);
    const name = data.get("name")?.toString().trim() || "Без имени";
    const contact = data.get("contact")?.toString().trim() || "Контакт не указан";
    const message = data.get("message")?.toString().trim() || "Сообщение не добавлено";

    const subject = encodeURIComponent("Обратная связь по проекту «Время Вместе»");
    const body = encodeURIComponent(
      `Имя: ${name}\nКонтакт: ${contact}\n\nСообщение:\n${message}`
    );

    window.location.href = `mailto:vremya.vmeste00@mail.ru?subject=${subject}&body=${body}`;
  });
}

const setCurrentNav = (id) => {
  navLinks.forEach((link) => {
    const isCurrent = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("is-current", isCurrent);
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

const updateTopButton = () => {
  if (!toTopButton) {
    return;
  }

  const shouldShow = window.scrollY > 700;
  toTopButton.classList.toggle("is-visible", shouldShow);
};

if (toTopButton) {
  toTopButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}

const initialHash = window.location.hash.replace("#", "");
if (initialHash) {
  setCurrentNav(initialHash);
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.16,
    }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 35, 240)}ms`;
    revealObserver.observe(item);
  });

  const navObserver = new IntersectionObserver(
    (entries) => {
      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visibleSection) {
        setCurrentNav(visibleSection.target.id);
      }
    },
    {
      threshold: [0.3, 0.55, 0.75],
      rootMargin: "-20% 0px -45% 0px",
    }
  );

  sections.forEach((section) => navObserver.observe(section));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

window.addEventListener("scroll", updateTopButton, { passive: true });
updateTopButton();

const canAnimateDeeply =
  "matchMedia" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canAnimateDeeply && parallaxItems.length > 0) {
  const applyParallax = (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;

    parallaxItems.forEach((item) => {
      const depth = Number(item.dataset.parallaxDepth || 0);
      const offsetX = x * depth;
      const offsetY = y * depth * -1;
      item.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    });
  };

  const resetParallax = () => {
    parallaxItems.forEach((item) => {
      item.style.transform = "";
    });
  };

  window.addEventListener("pointermove", applyParallax, { passive: true });
  window.addEventListener("pointerleave", resetParallax);
}
