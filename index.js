const heroImages = document.querySelectorAll(".hero-image-slides > img");

if (heroImages.length === 0) {
  throw new Error("Hero images not found.");
}

let currentHeroImageIndex = 0;

window.setInterval(() => {
  heroImages[currentHeroImageIndex].classList.remove("is-active");
  currentHeroImageIndex = (currentHeroImageIndex + 1) % heroImages.length;
  heroImages[currentHeroImageIndex].classList.add("is-active");
}, 5000);

const setupCarouselScrollbar = (
  trackSelector,
  cardSelector,
  scrollbarSelector,
  endSpacerClass,
  valueOffset = 0,
  respectVisibleCards = false
) => {
  const track = document.querySelector(trackSelector);
  const scrollbar = document.querySelector(scrollbarSelector);
  const slider = scrollbar
    ? scrollbar.querySelector('input[type="range"]')
    : null;

  if (!track || !scrollbar || !slider) {
    return;
  }

  const cards = Array.from(track.querySelectorAll(cardSelector));

  if (cards.length < 2) {
    return;
  }

  if (endSpacerClass) {
    track.classList.add(endSpacerClass);
  }

  let maximumCardIndex = cards.length - 1;
  const updateSliderRange = () => {
    if (respectVisibleCards) {
      const firstCardWidth = cards[0].getBoundingClientRect().width;
      const visibleCardCount = firstCardWidth
        ? Math.max(
            1,
            Math.min(cards.length, Math.round(track.clientWidth / firstCardWidth))
          )
        : 1;
      maximumCardIndex = Math.max(0, cards.length - visibleCardCount);
    }

    slider.min = String(valueOffset);
    slider.max = String(maximumCardIndex + valueOffset);
    const currentIndex = Math.round(Number(slider.value) - valueOffset);
    slider.value = String(
      Math.max(0, Math.min(maximumCardIndex, currentIndex)) + valueOffset
    );
    scrollbar.hidden = maximumCardIndex === 0;
  };

  updateSliderRange();

  const getCardPositions = () => {
    const trackLeft = track.getBoundingClientRect().left;
    return cards.map(
      (card) => card.getBoundingClientRect().left - trackLeft + track.scrollLeft
    );
  };

  const getSliderValueForScrollPosition = () => {
    const positions = getCardPositions();
    const scrollLeft = track.scrollLeft;
    const nearestIndex = positions.reduce(
      (nearest, position, index) =>
        Math.abs(position - scrollLeft) < Math.abs(positions[nearest] - scrollLeft)
          ? index
          : nearest,
      0
    );

    if (Math.abs(positions[nearestIndex] - scrollLeft) < 1) {
      return nearestIndex;
    }

    for (let index = 0; index < positions.length - 1; index += 1) {
      if (scrollLeft < positions[index + 1]) {
        const progress =
          (scrollLeft - positions[index]) /
          (positions[index + 1] - positions[index]);
        return index + Math.max(0, Math.min(1, progress));
      }
    }

    return positions.length - 1;
  };

  let scrollFrame = 0;
  let isScrubbing = false;
  const syncSliderToScrollPosition = () => {
    window.cancelAnimationFrame(scrollFrame);
    scrollFrame = window.requestAnimationFrame(() => {
      slider.value = String(getSliderValueForScrollPosition() + valueOffset);
    });
  };

  const scrollToCard = (index, behavior) => {
    track.scrollTo({
      left: getCardPositions()[index],
      behavior,
    });
  };

  const finishScrubbing = () => {
    if (!isScrubbing) {
      return;
    }

    isScrubbing = false;
    track.classList.remove("is-scrubbing");

    const nearestCardIndex = Math.max(
      0,
      Math.min(maximumCardIndex, Math.round(Number(slider.value) - valueOffset))
    );
    slider.value = String(nearestCardIndex + valueOffset);
    scrollToCard(nearestCardIndex, "smooth");
  };

  slider.addEventListener("pointerdown", () => {
    isScrubbing = true;
    track.classList.add("is-scrubbing");
  });

  slider.addEventListener("input", () => {
    if (!isScrubbing) {
      return;
    }

    const positions = getCardPositions();
    const value = Number(slider.value) - valueOffset;
    const startIndex = Math.floor(value);
    const endIndex = Math.min(startIndex + 1, positions.length - 1);
    const progress = value - startIndex;
    track.scrollLeft =
      positions[startIndex] + (positions[endIndex] - positions[startIndex]) * progress;
  });

  window.addEventListener("pointerup", finishScrubbing);
  window.addEventListener("pointercancel", finishScrubbing);
  slider.addEventListener("change", finishScrubbing);

  slider.addEventListener("keydown", (event) => {
    const currentIndex = Math.round(Number(slider.value) - valueOffset);
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "PageDown") {
      nextIndex += 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown" || event.key === "PageUp") {
      nextIndex -= 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = maximumCardIndex;
    } else {
      return;
    }

    event.preventDefault();
    nextIndex = Math.max(0, Math.min(maximumCardIndex, nextIndex));
    slider.value = String(nextIndex + valueOffset);
    scrollToCard(nextIndex, "smooth");
  });

  track.addEventListener("scroll", syncSliderToScrollPosition, { passive: true });
  window.addEventListener("resize", () => {
    updateSliderRange();
    syncSliderToScrollPosition();
  });
  syncSliderToScrollPosition();
};

setupCarouselScrollbar(
  ".Card_Container",
  ".event_card",
  ".Events_Scrollbar",
  "has-event-scroll"
);
setupCarouselScrollbar(
  ".Former_Exhibitions_Track",
  ".Former_Exhibition_Card",
  ".Former_Exhibitions_Scrollbar",
  null,
  1,
  true
);

document.querySelectorAll(".Former_Exhibition_Link, .About_Visit_Link").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
  });
});

const previousWorksTrack = document.querySelector(".Previous_Works_Track");
const previousWorksPreviousButton = document.querySelector(
  '.Previous_Works_Control[aria-label="Previous work"]'
);
const previousWorksNextButton = document.querySelector(
  '.Previous_Works_Control[aria-label="Next work"]'
);

if (
  previousWorksTrack &&
  previousWorksPreviousButton &&
  previousWorksNextButton &&
  previousWorksTrack.querySelector(".Previous_Works_Card")
) {
  const previousWorksCards = Array.from(
    previousWorksTrack.querySelectorAll(".Previous_Works_Card")
  );
  let currentPreviousWorkIndex = 0;

  const getVisiblePreviousWorksCount = () =>
    window.matchMedia("(min-width: 60.0625rem)").matches ? 2 : 1;
  const getMaximumPreviousWorkIndex = () =>
    Math.max(0, previousWorksCards.length - getVisiblePreviousWorksCount());
  const getPreviousWorkPosition = (index) => {
    const trackLeft = previousWorksTrack.getBoundingClientRect().left;
    return (
      previousWorksCards[index].getBoundingClientRect().left -
      trackLeft +
      previousWorksTrack.scrollLeft
    );
  };
  const updatePreviousWorkButtons = () => {
    previousWorksPreviousButton.disabled = currentPreviousWorkIndex === 0;
    previousWorksNextButton.disabled =
      currentPreviousWorkIndex >= getMaximumPreviousWorkIndex();
  };
  const scrollToPreviousWork = (index, behavior = "smooth") => {
    currentPreviousWorkIndex = Math.max(
      0,
      Math.min(index, getMaximumPreviousWorkIndex())
    );
    previousWorksTrack.scrollTo({
      left: getPreviousWorkPosition(currentPreviousWorkIndex),
      behavior,
    });
    updatePreviousWorkButtons();
  };

  previousWorksPreviousButton.addEventListener("click", () => {
    scrollToPreviousWork(currentPreviousWorkIndex - 1);
  });
  previousWorksNextButton.addEventListener("click", () => {
    scrollToPreviousWork(currentPreviousWorkIndex + 1);
  });
  previousWorksTrack.addEventListener(
    "scroll",
    () => {
      currentPreviousWorkIndex = previousWorksCards.reduce(
        (closestIndex, card, index) =>
          Math.abs(getPreviousWorkPosition(index) - previousWorksTrack.scrollLeft) <
          Math.abs(
            getPreviousWorkPosition(closestIndex) - previousWorksTrack.scrollLeft
          )
            ? index
            : closestIndex,
        0
      );
      currentPreviousWorkIndex = Math.min(
        currentPreviousWorkIndex,
        getMaximumPreviousWorkIndex()
      );
      updatePreviousWorkButtons();
    },
    { passive: true }
  );
  window.addEventListener("resize", () => {
    scrollToPreviousWork(currentPreviousWorkIndex, "auto");
  });

  updatePreviousWorkButtons();
}

const scrollRevealElements = document.querySelectorAll(
  ".Current_Section, .Events, .Former_Exhibitions_Heading, .Former_Exhibitions, " +
    ".About_Visit_Section, .Previous_Works_Section"
);
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const scrollRevealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -8% 0px",
    }
  );

  document.documentElement.classList.add("has-scroll-reveal");
  scrollRevealElements.forEach((element) => {
    element.classList.add("scroll-reveal");
    scrollRevealObserver.observe(element);
  });
}