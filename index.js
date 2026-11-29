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

const eventTrack = document.querySelector(".Card_Container");
const eventScrollbar = document.querySelector(".Events_Scrollbar");
const eventSlider = eventScrollbar
  ? eventScrollbar.querySelector('input[type="range"]')
  : null;

if (eventTrack && eventScrollbar && eventSlider) {
  const eventCards = Array.from(eventTrack.querySelectorAll(".event_card"));

  if (eventCards.length > 1) {
    eventTrack.classList.add("has-event-scroll");
    eventSlider.max = String(eventCards.length - 1);
    eventScrollbar.hidden = false;

    const getEventPositions = () => {
      const trackLeft = eventTrack.getBoundingClientRect().left;
      return eventCards.map(
        (card) => card.getBoundingClientRect().left - trackLeft + eventTrack.scrollLeft
      );
    };

    const getSliderValueForScrollPosition = () => {
      const positions = getEventPositions();
      const scrollLeft = eventTrack.scrollLeft;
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
        eventSlider.value = String(getSliderValueForScrollPosition());
      });
    };

    const scrollToEvent = (index, behavior) => {
      eventTrack.scrollTo({
        left: getEventPositions()[index],
        behavior,
      });
    };

    const finishScrubbing = () => {
      if (!isScrubbing) {
        return;
      }

      isScrubbing = false;
      eventTrack.classList.remove("is-scrubbing");

      const nearestEventIndex = Math.round(Number(eventSlider.value));
      eventSlider.value = String(nearestEventIndex);
      scrollToEvent(nearestEventIndex, "smooth");
    };

    eventSlider.addEventListener("pointerdown", () => {
      isScrubbing = true;
      eventTrack.classList.add("is-scrubbing");
    });

    eventSlider.addEventListener("input", () => {
      if (!isScrubbing) {
        return;
      }

      const positions = getEventPositions();
      const value = Number(eventSlider.value);
      const startIndex = Math.floor(value);
      const endIndex = Math.min(startIndex + 1, positions.length - 1);
      const progress = value - startIndex;
      eventTrack.scrollLeft =
        positions[startIndex] + (positions[endIndex] - positions[startIndex]) * progress;
    });

    window.addEventListener("pointerup", finishScrubbing);
    window.addEventListener("pointercancel", finishScrubbing);
    eventSlider.addEventListener("change", finishScrubbing);

    eventSlider.addEventListener("keydown", (event) => {
      const currentIndex = Math.round(Number(eventSlider.value));
      let nextIndex = currentIndex;

      if (event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "PageDown") {
        nextIndex += 1;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowDown" || event.key === "PageUp") {
        nextIndex -= 1;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = eventCards.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      nextIndex = Math.max(0, Math.min(eventCards.length - 1, nextIndex));
      eventSlider.value = String(nextIndex);
      scrollToEvent(nextIndex, "smooth");
    });

    eventTrack.addEventListener("scroll", syncSliderToScrollPosition, { passive: true });
    window.addEventListener("resize", syncSliderToScrollPosition);
    syncSliderToScrollPosition();
  }
}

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