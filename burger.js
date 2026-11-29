const burger = document.querySelector(".burger");
const nav = document.querySelector(".burgerNav");

const exhibitionsButtons = document.querySelectorAll(".exhibitions-toggle");
const navMain = document.querySelector(".nav-main");
const exhibitionsMenu = document.querySelector(".exhibitions-menu");
const backButton = document.querySelector(".nav-back");

/**** BURGER MENU ****/

burger.addEventListener("click", () => {
  burger.classList.toggle("active");
  nav.classList.toggle("active");

  // Reset undermenu når hovedmenuen lukkes
  if (!nav.classList.contains("active")) {
    navMain.hidden = false;
    exhibitionsMenu.hidden = true;
  }
});

/**** EXHIBITIONS MENU ****/

exhibitionsButtons.forEach((button) => {
  button.addEventListener("click", () => {
    exhibitionsMenu.classList.add("active");

    if (window.innerWidth <= 760) {
      navMain.hidden = true;
    }
  });
});
/**** BACK BUTTON ****/
backButton.addEventListener("click", () => {
  exhibitionsMenu.classList.remove("active");
  navMain.hidden = false;
});

/**** CLOSE EXHIBITIONS MENU ****/

document.addEventListener("click", (event) => {
  const clickedInsideMenu = exhibitionsMenu.contains(event.target);
  const clickedExhibitionsButton = event.target.closest(".exhibitions-toggle");

  if (!clickedInsideMenu && !clickedExhibitionsButton) {
    exhibitionsMenu.classList.remove("active");

    if (window.innerWidth <= 760) {
      navMain.hidden = false;
    }
  }
});
