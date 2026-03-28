const infoPanel = document.querySelector(".info-panel");
const infoOpenButton = document.querySelector("[data-open-info]");
const infoCloseButtons = document.querySelectorAll("[data-close-info]");
const galleryFrame = document.querySelector("[data-gallery-frame]");
const cardTrack = document.querySelector("[data-card-track]");
const cards = Array.from(document.querySelectorAll("[data-card]"));
const scrollButtons = Array.from(document.querySelectorAll("[data-scroll-to]"));
const detailPanel = document.querySelector("[data-detail-panel]");
const detailCloseButtons = document.querySelectorAll("[data-close-detail]");
const detailImage = document.querySelector("[data-detail-image]");
const detailIndex = document.querySelector("[data-detail-index]");
const detailTitle = document.querySelector("[data-detail-title]");
const detailDescription = document.querySelector("[data-detail-description]");
const detailNavButtons = document.querySelectorAll("[data-detail-nav]");

const state = {
  activeIndex: -1,
  targetOffset: 0,
  currentOffset: 0,
  detailOpen: false,
  touchStartX: 0,
  touchCurrentX: 0,
};

function toggleInfoPanel(isOpen) {
  infoPanel.classList.toggle("is-open", isOpen);
  infoPanel.setAttribute("aria-hidden", String(!isOpen));
  infoOpenButton.setAttribute("aria-expanded", String(isOpen));
}

function setActiveCard(index) {
  const nextIndex = Math.max(0, Math.min(index, cards.length - 1));

  if (state.activeIndex === nextIndex) return;

  state.activeIndex = nextIndex;
  cards.forEach((card, cardIndex) => {
    card.classList.toggle("is-active", cardIndex === nextIndex);
  });

  requestAnimationFrame(updateTargetOffset);
}

function getMaxOffset() {
  return Math.max(cardTrack.scrollWidth - galleryFrame.clientWidth, 0);
}

function updateTargetOffset() {
  const activeCard = cards[state.activeIndex];
  const cardCenter = activeCard.offsetLeft + activeCard.offsetWidth / 2;
  const frameCenter = galleryFrame.clientWidth / 2;
  state.targetOffset = Math.max(0, Math.min(cardCenter - frameCenter, getMaxOffset()));
}

function animateTrack() {
  updateTargetOffset();
  state.currentOffset += (state.targetOffset - state.currentOffset) * 0.12;
  cardTrack.style.transform = `translateX(${-state.currentOffset}px)`;
  requestAnimationFrame(animateTrack);
}

function toggleDetailPanel(isOpen) {
  state.detailOpen = isOpen;
  detailPanel.classList.toggle("is-open", isOpen);
  detailPanel.setAttribute("aria-hidden", String(!isOpen));
}

function renderDetailPanel(index) {
  const card = cards[index];
  const imageElement = card.querySelector(".card-art");
  const indexElement = card.querySelector(".card-index");
  const titleElement = card.querySelector("h2");
  const descriptionElement = card.querySelector(".card-description");
  const imageSource = imageElement.style.backgroundImage.slice(5, -2);

  detailImage.src = imageSource;
  detailImage.alt = titleElement.textContent;
  detailIndex.textContent = `No. ${indexElement.textContent}`;
  detailTitle.textContent = titleElement.textContent;
  detailDescription.textContent = descriptionElement.textContent;
}

function openDetailPanel(index) {
  setActiveCard(index);
  renderDetailPanel(index);
  toggleDetailPanel(true);
}

function stepDetail(direction) {
  const nextIndex = (state.activeIndex + direction + cards.length) % cards.length;
  openDetailPanel(nextIndex);
}

function updateByPointer(clientX) {
  const bounds = galleryFrame.getBoundingClientRect();
  const ratio = (clientX - bounds.left) / bounds.width;
  const index = Math.floor(Math.max(0, Math.min(ratio, 0.9999)) * cards.length);
  setActiveCard(index);
}

function isMobileViewport() {
  return window.innerWidth <= 640;
}

infoOpenButton.addEventListener("click", () => toggleInfoPanel(true));
infoCloseButtons.forEach((button) => {
  button.addEventListener("click", () => toggleInfoPanel(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    toggleInfoPanel(false);
    toggleDetailPanel(false);
  }
  if (state.detailOpen && event.key === "ArrowRight") {
    stepDetail(1);
    return;
  }
  if (state.detailOpen && event.key === "ArrowLeft") {
    stepDetail(-1);
    return;
  }
  if (event.key === "ArrowRight") setActiveCard(state.activeIndex + 1);
  if (event.key === "ArrowLeft") setActiveCard(state.activeIndex - 1);
  if ((event.key === "Enter" || event.key === " ") && document.activeElement?.matches("[data-card]")) {
    event.preventDefault();
    openDetailPanel(cards.indexOf(document.activeElement));
  }
});

scrollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.scrollTo;
    const target = document.getElementById(targetId);
    if (!target) return;

    scrollButtons.forEach((tab) => {
      tab.classList.toggle("is-active", tab === button && button.classList.contains("tab"));
    });

    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

galleryFrame.addEventListener("mousemove", (event) => {
  if (isMobileViewport()) return;
  updateByPointer(event.clientX);
});

galleryFrame.addEventListener("mouseenter", (event) => {
  if (isMobileViewport()) return;
  updateByPointer(event.clientX);
});

galleryFrame.addEventListener("touchstart", (event) => {
  const touch = event.touches[0];
  if (!touch) return;

  state.touchStartX = touch.clientX;
  state.touchCurrentX = touch.clientX;
});

galleryFrame.addEventListener("touchmove", (event) => {
  const touch = event.touches[0];
  if (!touch) return;

  state.touchCurrentX = touch.clientX;

  if (!isMobileViewport()) {
    updateByPointer(touch.clientX);
  }
});

galleryFrame.addEventListener("touchend", () => {
  if (!isMobileViewport()) return;

  const deltaX = state.touchCurrentX - state.touchStartX;
  const threshold = 36;

  if (Math.abs(deltaX) < threshold) return;

  if (deltaX < 0) {
    setActiveCard(state.activeIndex + 1);
    return;
  }

  setActiveCard(state.activeIndex - 1);
});

cards.forEach((card, index) => {
  card.addEventListener("click", () => {
    openDetailPanel(index);
  });
});

detailCloseButtons.forEach((button) => {
  button.addEventListener("click", () => toggleDetailPanel(false));
});

detailNavButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const direction = button.dataset.detailNav === "next" ? 1 : -1;
    stepDetail(direction);
  });
});

window.addEventListener("resize", updateTargetOffset);

setActiveCard(0);
updateTargetOffset();
animateTrack();
