const scrollTargets = document.querySelectorAll("[data-scroll]");
const viewTargets = document.querySelectorAll("[data-view]");
const navLinks = document.querySelectorAll(".nav-link");
const dashboardLinks = document.querySelectorAll(".dashboard-link");
const viewSections = document.querySelectorAll(".view-section");
const scrollPage = document.querySelector(".scroll-page");
const dashboard = document.querySelector(".mobile-dashboard");
const dashboardToggle = document.querySelector(".dashboard-toggle");
const dashboardClose = document.querySelector(".dashboard-close");
const dashboardOverlay = document.querySelector(".dashboard-overlay");
const backToTop = document.querySelector(".back-to-top");
const themeToggle = document.querySelector(".theme-toggle");
const themeStorageKey = "maktaba-color-mode";
const siteTitle = document.title;

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle?.setAttribute(
    "aria-label",
    isDark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن",
  );
  themeToggle?.setAttribute(
    "title",
    isDark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن",
  );
  const icon = themeToggle?.querySelector("i");
  if (icon) icon.className = `fas fa-${isDark ? "sun" : "moon"}`;
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem(themeStorageKey);
} catch {
  // The page can still switch themes when storage is unavailable.
}

const systemPrefersDark = window.matchMedia?.(
  "(prefers-color-scheme: dark)",
).matches;
applyTheme(savedTheme || (systemPrefersDark ? "dark" : "light"));

themeToggle?.addEventListener("click", () => {
  const nextTheme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem(themeStorageKey, nextTheme);
  } catch {
    // Keep the selected mode for this page session if storage is unavailable.
  }
});

function setActiveNavigation(sectionId) {
  navLinks.forEach((link) => {
    link.classList.toggle(
      "active",
      link.dataset.scroll === sectionId || link.dataset.view === sectionId,
    );
  });

  dashboardLinks.forEach((link) => {
    link.classList.toggle(
      "active",
      link.dataset.scroll === sectionId || link.dataset.view === sectionId,
    );
  });
}

function closeDashboard() {
  dashboard?.classList.remove("open");
  dashboardOverlay?.classList.remove("open");
  dashboardToggle?.classList.remove("open");
  dashboardToggle?.setAttribute("aria-expanded", "false");
  if (dashboard) {
    dashboard.style.setProperty("display", "none", "important");
    dashboard.style.setProperty("transform", "translateX(105%)", "important");
    dashboard.style.setProperty("visibility", "hidden", "important");
  }
  if (dashboardOverlay) {
    dashboardOverlay.style.setProperty("display", "none", "important");
    dashboardOverlay.style.setProperty("opacity", "0", "important");
    dashboardOverlay.style.setProperty("visibility", "hidden", "important");
  }
}

function openDashboard() {
  dashboard?.classList.add("open");
  dashboardOverlay?.classList.add("open");
  dashboardToggle?.classList.add("open");
  dashboardToggle?.setAttribute("aria-expanded", "true");
  if (dashboard) {
    dashboard.style.setProperty("display", "flex", "important");
    dashboard.style.setProperty("transform", "translateX(0)", "important");
    dashboard.style.setProperty("visibility", "visible", "important");
  }
  if (dashboardOverlay) {
    dashboardOverlay.style.setProperty("display", "block", "important");
    dashboardOverlay.style.setProperty("opacity", "1", "important");
    dashboardOverlay.style.setProperty("visibility", "visible", "important");
  }
}

function leaveProjectUrl() {
  document.title = siteTitle;
  if (window.location.hash.startsWith("#project/")) {
    history.pushState(null, "", window.location.pathname + window.location.search);
  }
}

function showView(viewId, navId = viewId) {
  if (viewId !== "project") leaveProjectUrl();
  document.body.classList.add("view-mode");
  viewSections.forEach((section) => {
    const isActive = section.id === viewId;
    section.classList.toggle("active", isActive);
    section.setAttribute("aria-hidden", String(!isActive));
  });
  setActiveNavigation(navId);
  closeDashboard();
  window.scrollTo({ top: 0, behavior: viewId === "project" ? "instant" : "smooth" });
}

function showScrollSection(sectionId, restoreTop) {
  leaveProjectUrl();
  document.body.classList.remove("view-mode");
  viewSections.forEach((section) => {
    section.classList.remove("active");
    section.setAttribute("aria-hidden", "true");
  });
  setActiveNavigation(sectionId);
  closeDashboard();

  requestAnimationFrame(() => {
    const section = document.getElementById(sectionId);
    if (section) {
      const headerHeight =
        document.querySelector(".site-header")?.getBoundingClientRect()
          .height || 0;
      const targetTop = sectionId === "welcome" ? 0 : section.offsetTop;
      window.scrollTo({
        top: restoreTop ?? targetTop,
        behavior: restoreTop === undefined ? "smooth" : "instant",
      });
    }
  });
}

scrollTargets.forEach((target) => {
  target.addEventListener("click", () =>
    showScrollSection(target.dataset.scroll),
  );
});

viewTargets.forEach((target) => {
  target.addEventListener("click", () => showView(target.dataset.view));
});

dashboardToggle?.addEventListener("click", () => {
  dashboard.classList.contains("open") ? closeDashboard() : openDashboard();
});

dashboardClose?.addEventListener("click", closeDashboard);
dashboardOverlay?.addEventListener("click", closeDashboard);

backToTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener(
  "scroll",
  () => {
    if (!document.body.classList.contains("view-mode")) {
      backToTop?.classList.toggle("visible", window.scrollY > 350);
    }
  },
  { passive: true },
);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeDashboard();
});

const scrollSections = scrollPage.querySelectorAll(".section");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (document.body.classList.contains("view-mode")) return;

      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visible) {
        setActiveNavigation(visible.target.id);
      }
    },
    { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] },
  );

  scrollSections.forEach((section) => observer.observe(section));
}

window.addEventListener("resize", () => {
  if (window.innerWidth > 1024) closeDashboard();
});

// Works showcase. Content lives in projects.js.
const projects = window.PROJECTS || [];
const worksViewport = document.querySelector(".gallery-viewport");
const worksTrack = document.querySelector(".gallery-track");
let galleryIndex = 0;
let galleryReturnScroll = null;
let lastProjectId = null;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function icon(name) {
  const node = el("i", `fas fa-${name}`);
  node.setAttribute("aria-hidden", "true");
  return node;
}

function placeholder(type, caption) {
  const box = el("div", "gallery-placeholder");
  box.append(
    icon(type === "video" ? "video" : "image"),
    el("span", "", caption),
    el("small", "", type === "video" ? "مكان مخصص للفيديو" : "مكان مخصص للصورة"),
  );
  return box;
}

function createMedia(item, alt) {
  const type = item?.type || "image";
  const mediaUrl = item?.url?.trim();
  const url = mediaUrl && !mediaUrl.includes("/")
    ? `Assets/Work/${mediaUrl}`
    : mediaUrl;
  const caption = item?.caption || alt;
  if (!url) return placeholder(type, caption);

  const node = el(type === "video" ? "video" : "img");
  node.addEventListener("error", () =>
    node.replaceWith(placeholder(type, caption)),
  );
  if (type === "video") {
    node.controls = true;
    node.playsInline = true;
    node.preload = "metadata";
    node.setAttribute("aria-label", caption);
  } else {
    node.alt = caption;
    node.loading = "lazy";
  }
  node.src = url;
  return node;
}

function renderGallery() {
  if (!worksTrack) return;
  worksTrack.replaceChildren();

  projects.forEach((project, index) => {
    const slide = el("article", "gallery-slide");
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "شريحة");
    slide.setAttribute("aria-label", `${index + 1} من ${projects.length}`);

    const card = el("div", "project-card");
    const media = el("div", "gallery-media");
    media.append(createMedia(project.media, project.title));

    const details = el("div", "gallery-details");
    const more = el("button", "project-more");
    more.type = "button";
    more.dataset.project = project.id;
    more.setAttribute("aria-label", `اكتشف المشروع: ${project.title}`);
    more.append(el("span", "", "اكتشف المشروع"), icon("arrow-left"));
    more.addEventListener("click", () => openProject(project.id));
    details.append(
      el("h3", "gallery-title", project.title),
      el("p", "gallery-description", project.summary),
      more,
    );

    card.append(media, details);
    slide.append(card);
    worksTrack.append(slide);
  });

  updateGallery();
}

// 3 cards on desktop, 2 on tablets, 1 on phones (set in CSS).
const galleryVisible = () =>
  Number.parseInt(
    getComputedStyle(worksViewport).getPropertyValue("--works-visible"),
    10,
  ) || 3;
const galleryMaxIndex = () => Math.max(0, projects.length - galleryVisible());

function updateGallery() {
  if (!worksTrack) return;
  const visible = galleryVisible();
  galleryIndex = Math.min(galleryIndex, galleryMaxIndex());
  worksTrack.style.setProperty("--gallery-index", galleryIndex);
  worksTrack.querySelectorAll(".gallery-slide").forEach((slide, index) => {
    const isShown = index >= galleryIndex && index < galleryIndex + visible;
    slide.setAttribute("aria-hidden", String(!isShown));
    slide.inert = !isShown;
    if (!isShown) slide.querySelectorAll("video").forEach((v) => v.pause());
  });
}

function moveGallery(direction) {
  const positions = galleryMaxIndex() + 1;
  galleryIndex = (galleryIndex + direction + positions) % positions;
  updateGallery();
}

document
  .querySelector(".gallery-prev")
  ?.addEventListener("click", () => moveGallery(-1));
document
  .querySelector(".gallery-next")
  ?.addEventListener("click", () => moveGallery(1));
window.addEventListener("resize", updateGallery);
renderGallery();

// Touch swipe. The track is RTL: dragging right brings in the next card.
let galleryStartX = 0;
let galleryStartY = 0;
let galleryTracking = false;
worksViewport?.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse") return;
  galleryStartX = event.clientX;
  galleryStartY = event.clientY;
  galleryTracking = true;
});
worksViewport?.addEventListener("pointerup", (event) => {
  if (!galleryTracking) return;
  galleryTracking = false;
  const dx = event.clientX - galleryStartX;
  const dy = event.clientY - galleryStartY;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    moveGallery(dx > 0 ? 1 : -1);
  }
});
worksViewport?.addEventListener("pointercancel", () => {
  galleryTracking = false;
});

// ---------- Project details view ----------
const sectionRenderers = {
  text: (data) => data.paragraphs.map((text) => el("p", "", text)),
  list: (data) => {
    const list = el("ul", "detail-list");
    data.items.forEach((text) => list.append(el("li", "", text)));
    return [list];
  },
  cards: (data) => {
    const grid = el("ul", "detail-cards");
    data.items.forEach((item) => {
      const card = el("li");
      card.append(icon(item.icon || "star"), el("strong", "", item.name));
      if (item.text) card.append(el("span", "", item.text));
      grid.append(card);
    });
    return [grid];
  },
  steps: (data) => {
    const list = el("ol", "detail-steps");
    data.items.forEach((item) => {
      const step = el("li");
      const copy = el("div");
      copy.append(el("strong", "", item.name));
      if (item.text) copy.append(el("p", "", item.text));
      step.append(copy);
      list.append(step);
    });
    return [list];
  },
  dimensions: (data) => {
    const wrap = el("div", "detail-dimensions");
    data.items.forEach((item) => {
      const box = el("div", "detail-dimension");
      const list = el("ul", "detail-list");
      item.points.forEach((text) => list.append(el("li", "", text)));
      box.append(el("h3", "", item.name), list);
      wrap.append(box);
    });
    return [wrap];
  },
};

function renderSection(data) {
  if (data.type === "highlight") {
    const note = el("aside", "detail-highlight");
    note.append(el("strong", "", data.label), el("p", "", data.text));
    return note;
  }
  const section = el("section", "detail-section");
  section.append(el("h2", "", data.title));
  if (data.lead) section.append(el("p", "", data.lead));
  section.append(...(sectionRenderers[data.type]?.(data) || []));
  return section;
}

function renderProject(project) {
  const root = document.querySelector(".project-content");
  if (!root) return;

  const header = el("header", "project-header");
  const title = el("h1", "", project.title);
  title.tabIndex = -1;
  header.append(title, el("p", "project-intro", project.intro));

  const hero = el("div", "project-hero");
  hero.append(createMedia(project.media, project.title));

  const body = el("div", "project-body");
  (project.sections || []).forEach((data) => body.append(renderSection(data)));

  root.replaceChildren(header, hero, body);
}

const projectIdFromHash = () =>
  window.location.hash.match(/^#project\/([\w-]+)$/)?.[1];

function showProject(id) {
  const project = projects.find((item) => item.id === id);
  if (!project) return false;
  lastProjectId = id;
  document.querySelectorAll("video").forEach((video) => video.pause());
  renderProject(project);
  showView("project", "works");
  document.title = `${project.title} | مدارك`;
  document
    .querySelector(".project-content h1")
    ?.focus({ preventScroll: true });
  return true;
}

function openProject(id) {
  galleryReturnScroll = window.scrollY;
  history.pushState({ fromGallery: true }, "", `#project/${id}`);
  showProject(id);
}

// Return to the gallery at the same card and scroll position.
function showGallery() {
  document.querySelectorAll(".project-content video").forEach((v) => v.pause());
  showScrollSection("works", galleryReturnScroll ?? undefined);
  const works = document.getElementById("works");
  works?.classList.add("returning");
  works?.addEventListener("animationend", (event) => {
    if (event.target === works) works.classList.remove("returning");
  });
  requestAnimationFrame(() => {
    document
      .querySelector(`.project-more[data-project="${lastProjectId}"]`)
      ?.focus({ preventScroll: true });
  });
}

document.querySelector(".project-back")?.addEventListener("click", () => {
  if (history.state?.fromGallery) {
    history.back();
  } else {
    history.replaceState(null, "", "#works");
    showGallery();
  }
});

// Browser back / forward buttons.
window.addEventListener("popstate", () => {
  const id = projectIdFromHash();
  if (id) {
    showProject(id);
  } else if (document.querySelector("#project.active")) {
    window.location.hash === "#welcome"
      ? showScrollSection("welcome")
      : showGallery();
  }
});

// Services carousel: one-step sliding track, RTL-aware.
// Track item 0 sits at the right edge. Moving to a higher index slides the
// track to the right (the next card enters from the left); a lower index slides
// it to the left (the previous card enters from the right).
(() => {
  const carousel = document.querySelector(".services-carousel");
  if (!carousel) return;

  const viewport = carousel.querySelector(".services-viewport");
  const track = carousel.querySelector(".services-track");
  const prevButton = carousel.querySelector(".services-prev");
  const nextButton = carousel.querySelector(".services-next");
  if (!viewport || !track || !prevButton || !nextButton) return;

  const SLIDE_MS = 450;
  let index = 0;
  let locked = false;
  let unlockTimer = 0;

  const visibleCount = () =>
    Number.parseInt(
      getComputedStyle(carousel).getPropertyValue("--services-visible"),
      10,
    ) || 3;
  const maxIndex = () => Math.max(0, track.children.length - visibleCount());

  function render() {
    track.style.setProperty("--services-index", String(index));
    prevButton.disabled = index <= 0;
    nextButton.disabled = index >= maxIndex();
  }

  function unlock() {
    locked = false;
    clearTimeout(unlockTimer);
  }

  // direction: +1 = next card (enters from the left), -1 = previous (enters from the right)
  function go(direction) {
    if (locked) return;
    const target = Math.min(Math.max(index + direction, 0), maxIndex());
    if (target === index) return;
    index = target;
    locked = true;
    render();
    unlockTimer = setTimeout(unlock, SLIDE_MS + 80);
  }

  track.addEventListener("transitionend", (event) => {
    if (event.target === track && event.propertyName === "transform") unlock();
  });

  prevButton.addEventListener("click", () => go(-1));
  nextButton.addEventListener("click", () => go(1));

  // Touch / pen swipe. Dragging the content left reveals the card on the right
  // (previous in RTL); dragging right reveals the card on the left (next).
  let startX = 0;
  let startY = 0;
  let tracking = false;
  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    startX = event.clientX;
    startY = event.clientY;
    tracking = true;
  });
  viewport.addEventListener("pointerup", (event) => {
    if (!tracking) return;
    tracking = false;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      go(dx < 0 ? -1 : 1);
    }
  });
  viewport.addEventListener("pointercancel", () => {
    tracking = false;
  });

  // Breakpoint changes (3 / 2 / 1 visible): clamp the index, no animation.
  let resizeFrame = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      index = Math.min(index, maxIndex());
      track.style.transition = "none";
      render();
      void track.offsetWidth;
      track.style.transition = "";
      unlock();
    });
  });

  render();
})();

const desktopNav = document.querySelector(".desktop-nav");
if (desktopNav && !desktopNav.querySelector('[data-scroll="newsletters"]')) {
  const servicesLink = document.createElement("button");
  servicesLink.className = "nav-link";
  servicesLink.type = "button";
  servicesLink.dataset.scroll = "newsletters";
  servicesLink.textContent = "الخدمات المكتبية";
  servicesLink.addEventListener("click", () =>
    showScrollSection("newsletters"),
  );
  desktopNav.insertBefore(
    servicesLink,
    desktopNav.querySelector('[data-scroll="news"]'),
  );
}

// Open a shared project link directly.
if (projectIdFromHash()) showProject(projectIdFromHash());
