(() => {
  const SESSION_KEY = "mission-admin-session";
  const ADMIN_EMAIL = "admin@gmail.com";
  const ADMIN_PASSWORD = "admin123";
  const form = document.querySelector("#admin-login-form");
  const message = document.querySelector("#admin-login-message");

  if (!form || !message) return;

  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (session?.authenticated === true) {
      window.location.replace("index.php");
      return;
    }
  } catch (error) {
    console.error("Unable to read the admin demo session:", error);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.querySelector("#admin-email").value.trim().toLowerCase();
    const password = document.querySelector("#admin-password").value;

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      message.textContent = "The email or password is incorrect.";
      message.classList.add("is-error");
      return;
    }

    try {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ authenticated: true, email: ADMIN_EMAIL, createdAt: new Date().toISOString() }),
      );
      window.location.assign("index.php");
    } catch (error) {
      console.error("Unable to save the admin demo session:", error);
      message.textContent = "This browser could not save the demo session. Check storage settings and try again.";
      message.classList.add("is-error");
    }
  });

  window.lucide?.createIcons();
})();
