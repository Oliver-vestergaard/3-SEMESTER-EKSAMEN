const correctPassword = "EK";

if (sessionStorage.getItem("siteUnlocked") !== "true") {
  document.documentElement.classList.add("password-is-locked");

  document.addEventListener("DOMContentLoaded", () => {
    document.body.insertAdjacentHTML(
      "afterbegin",
      `
        <div class="password-screen" role="dialog" aria-modal="true"
          aria-labelledby="passwordTitle" aria-describedby="passwordDescription">
          <form id="passwordForm">
              <h1 id="passwordTitle">Password required</h1>
              <p id="passwordDescription">This educational project is not affiliated with Kunsthal n.</p>
              <label for="passwordInput">Password</label>
              <input
                type="password"
                id="passwordInput"
                placeholder="Enter password"
                autocomplete="current-password"
                required
              >
              <button type="submit">Enter site</button>
              <p id="passwordError" aria-live="polite"></p>
          </form>
        </div>
      `,
    );

    const passwordForm = document.getElementById("passwordForm");
    const passwordInput = document.getElementById("passwordInput");
    const passwordError = document.getElementById("passwordError");
    const submitButton = passwordForm.querySelector('button[type="submit"]');

    passwordInput.focus();

    passwordForm.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") {
        return;
      }

      if (event.shiftKey && document.activeElement === passwordInput) {
        event.preventDefault();
        submitButton.focus();
      } else if (!event.shiftKey && document.activeElement === submitButton) {
        event.preventDefault();
        passwordInput.focus();
      }
    });

    passwordForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (passwordInput.value === correctPassword) {
        sessionStorage.setItem("siteUnlocked", "true");
        document.documentElement.classList.remove("password-is-locked");
        document.querySelector(".password-screen").remove();
        return;
      }

      passwordError.textContent = "Incorrect password. Please try again.";
      passwordInput.value = "";
      passwordInput.focus();
    });
  });
}
