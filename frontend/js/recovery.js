(() => {
  const page = document.querySelector("#page-content");
  if (!page || !window.DairaApi) return;

  const showMessage = (target, text, isError = false) => {
    target.hidden = !text;
    target.textContent = text;
    target.className = `mb-5 rounded-md px-4 py-3 text-sm ${isError ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`;
  };

  if (page.dataset.recoveryPage === "request") {
    page.innerHTML = `
      <section class="min-h-[70vh] bg-overlay px-4 py-12 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-md">
          <p class="mb-2 text-sm font-semibold text-primary">Account recovery</p>
          <h1 class="font-display text-4xl font-bold uppercase text-menu-text sm:text-5xl">Forgot password</h1>
          <p class="mt-3 text-sm leading-6 text-circle">Enter your verified account email to request a reset code.</p>
          <form id="forgot-form" class="mt-7 rounded-lg border border-circle/20 bg-white p-6 shadow-sm">
            <p id="forgot-message" class="mb-5 rounded-md px-4 py-3 text-sm" role="status" aria-live="polite" hidden></p>
            <label class="block text-sm font-semibold text-menu-text">Email address
              <input id="forgot-email" type="email" autocomplete="email" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
            </label>
            <button class="mt-6 w-full rounded-md bg-primary px-5 py-3.5 font-semibold text-white transition hover:bg-menu-text" type="submit">Send reset code</button>
            <p class="mt-5 text-center text-sm text-circle"><a href="login.php" class="font-semibold text-primary hover:underline">Back to sign in</a></p>
          </form>
        </div>
      </section>`;

    const form = page.querySelector("#forgot-form");
    const message = page.querySelector("#forgot-message");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const email = page.querySelector("#forgot-email").value.trim();
      try {
        const result = await window.DairaApi.post("forgot_password.php", { email });
        showMessage(message, result.message);
        const link = document.createElement("a");
        link.className = "mt-3 inline-block font-semibold underline";
        link.href = `reset-password.php?email=${encodeURIComponent(email)}`;
        link.textContent = "Enter reset code";
        message.append(document.createElement("br"), link);
      } catch (error) {
        showMessage(message, error.message || "Unable to request a password reset.", true);
      }
    });
    return;
  }

  page.innerHTML = `
    <section class="min-h-[70vh] bg-overlay px-4 py-12 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-md">
        <p class="mb-2 text-sm font-semibold text-primary">Account recovery</p>
        <h1 class="font-display text-4xl font-bold uppercase text-menu-text sm:text-5xl">Reset password</h1>
        <p class="mt-3 text-sm leading-6 text-circle">Enter the six-digit code from your email and choose a new password.</p>
        <form id="reset-form" class="mt-7 rounded-lg border border-circle/20 bg-white p-6 shadow-sm">
          <p id="reset-message" class="mb-5 rounded-md px-4 py-3 text-sm" role="status" aria-live="polite" hidden></p>
          <label class="mb-5 block text-sm font-semibold text-menu-text">Email address
            <input id="reset-email" type="email" autocomplete="email" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
          </label>
          <label class="mb-5 block text-sm font-semibold text-menu-text">Six-digit code
            <input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 text-center text-xl tracking-[0.3em] outline-none focus:border-primary" required>
          </label>
          <label class="mb-5 block text-sm font-semibold text-menu-text">New password
            <input name="password" type="password" minlength="8" maxlength="72" autocomplete="new-password" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
          </label>
          <label class="block text-sm font-semibold text-menu-text">Confirm new password
            <input name="confirm_password" type="password" minlength="8" maxlength="72" autocomplete="new-password" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
          </label>
          <button class="mt-6 w-full rounded-md bg-primary px-5 py-3.5 font-semibold text-white transition hover:bg-menu-text" type="submit">Save new password</button>
        </form>
      </div>
    </section>`;

  const form = page.querySelector("#reset-form");
  const emailInput = page.querySelector("#reset-email");
  const message = page.querySelector("#reset-message");
  emailInput.value = new URLSearchParams(location.search).get("email") || "";
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    if (formData.get("password") !== formData.get("confirm_password")) {
      showMessage(message, "Passwords do not match.", true);
      return;
    }
    try {
      const result = await window.DairaApi.post("reset_password.php", {
        email: emailInput.value.trim(),
        code: formData.get("code"),
        new_password: formData.get("password"),
      });
      showMessage(message, result.message);
      const link = document.createElement("a");
      link.className = "mt-3 inline-block font-semibold underline";
      link.href = "login.php";
      link.textContent = "Sign in";
      message.append(document.createElement("br"), link);
      form.querySelector("button[type=submit]").disabled = true;
    } catch (error) {
      showMessage(message, error.message || "Unable to reset your password.", true);
    }
  });
})();
