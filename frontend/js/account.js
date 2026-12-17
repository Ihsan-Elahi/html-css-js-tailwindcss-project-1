(() => {
  const page = document.querySelector("#page-content");
  if (!page || !window.DairaApi) return;

  const renderMessage = (target, text, isError = false) => {
    target.hidden = !text;
    target.textContent = text;
    target.className = `mb-5 rounded-lg px-4 py-3 text-sm ${isError ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`;
  };

  const renderLogin = () => {
    page.innerHTML = `
      <section class="min-h-[75vh] bg-overlay px-4 py-12 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-md">
          <div class="mb-8 text-center">
            <p class="text-sm font-semibold text-primary">Welcome back</p>
            <h1 class="mt-2 font-display text-4xl font-bold uppercase text-menu-text sm:text-5xl">Sign in</h1>
            <p class="mt-2 text-circle">Sign in to manage your account and orders.</p>
          </div>
          <form id="login-form" class="rounded-lg border border-circle/20 bg-white p-6 shadow-sm sm:p-8">
            <p id="login-message" class="mb-5 rounded-lg px-4 py-3 text-sm" role="status" aria-live="polite" hidden></p>
            <label class="mb-5 block text-sm font-semibold text-menu-text">Email address
              <input id="login-email" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" type="email" autocomplete="email" required>
            </label>
            <label class="block text-sm font-semibold text-menu-text">Password
              <input id="login-password" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" type="password" autocomplete="current-password" required>
            </label>
            <div class="mt-4 text-right">
              <a class="text-sm font-semibold text-primary hover:underline" href="forgot-password.php">Forgot password?</a>
            </div>
            <button id="login-submit" class="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3.5 font-semibold text-white transition hover:bg-menu-text disabled:opacity-60" type="submit">
              <i data-lucide="log-in" class="h-5 w-5" aria-hidden="true"></i> Sign in
            </button>
            <p class="mt-5 text-center text-sm text-circle">New customer? <a href="signup.php" class="font-semibold text-primary hover:underline">Create an account</a></p>
          </form>
        </div>
      </section>`;

    const form = page.querySelector("#login-form");
    const message = page.querySelector("#login-message");
    const emailInput = page.querySelector("#login-email");
    const verifyEmail = new URLSearchParams(location.search).get("verify");
    if (verifyEmail) emailInput.value = verifyEmail;
    if (new URLSearchParams(location.search).has("verified")) {
      renderMessage(message, "Your email is verified. Sign in to continue.");
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const button = form.querySelector("#login-submit");
      button.disabled = true;
      try {
        await window.DairaApi.post("login.php", {
          email: emailInput.value.trim(),
          password: page.querySelector("#login-password").value,
        });
        window.location.assign("index.php");
      } catch (error) {
        renderMessage(message, error.message || "Unable to sign in.", true);
        if (error.message?.toLowerCase().includes("verify")) {
          const link = document.createElement("a");
          link.className = "mt-3 inline-block font-semibold underline";
          link.href = `signup.php?verify=${encodeURIComponent(emailInput.value.trim())}`;
          link.textContent = "Enter a verification code";
          message.append(document.createElement("br"), link);
        }
      } finally {
        button.disabled = false;
      }
    });
    window.lucide?.createIcons();
  };

  const renderSignup = () => {
    page.innerHTML = `
      <section class="min-h-[75vh] bg-overlay px-4 py-12 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl">
          <div class="mb-8 text-center">
            <p class="text-sm font-semibold text-primary">Customer account</p>
            <h1 class="mt-2 font-display text-4xl font-bold uppercase text-menu-text sm:text-5xl">Create account</h1>
          </div>
          <form id="signup-form" class="rounded-lg border border-circle/20 bg-white p-6 shadow-sm sm:p-8">
            <p id="signup-message" class="mb-5 rounded-lg px-4 py-3 text-sm" role="status" aria-live="polite" hidden></p>
            <div class="grid gap-5 sm:grid-cols-2">
              <label class="block text-sm font-semibold text-menu-text sm:col-span-2">Full name
                <input name="name" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="name" minlength="3" maxlength="120" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Email address
                <input name="email" type="email" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="email" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Phone
                <input name="phone" type="tel" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="tel" minlength="7" maxlength="30" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Password
                <input name="password" type="password" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="new-password" minlength="8" maxlength="72" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Confirm password
                <input name="confirm_password" type="password" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="new-password" minlength="8" maxlength="72" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text sm:col-span-2">Street address
                <input name="address_line1" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="address-line1" minlength="5" maxlength="190" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text sm:col-span-2">Apartment, suite, etc. <span class="font-normal text-circle">Optional</span>
                <input name="address_line2" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="address-line2" maxlength="190">
              </label>
              <label class="block text-sm font-semibold text-menu-text">City
                <input name="city" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="address-level2">
              </label>
              <label class="block text-sm font-semibold text-menu-text">State / Province
                <input name="state" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="address-level1">
              </label>
              <label class="block text-sm font-semibold text-menu-text">Postal code
                <input name="postal_code" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="postal-code" maxlength="20">
              </label>
              <label class="block text-sm font-semibold text-menu-text">Country
                <input name="country" value="Pakistan" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" autocomplete="country-name" maxlength="100" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Gender
                <select name="gender" class="mt-2 w-full rounded-md border border-circle/30 bg-white px-4 py-3 outline-none focus:border-primary" required>
                  <option value="">Choose one</option><option>Male</option><option>Female</option><option>Other</option>
                </select>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Date of birth
                <input name="date_of_birth" type="date" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
              </label>
            </div>
            <button id="signup-submit" class="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3.5 font-semibold text-white transition hover:bg-menu-text disabled:opacity-60" type="submit">
              <i data-lucide="user-plus" class="h-5 w-5" aria-hidden="true"></i> Create account
            </button>
            <p class="mt-5 text-center text-sm text-circle">Already registered? <a href="login.php" class="font-semibold text-primary hover:underline">Sign in</a></p>
          </form>
        </div>
      </section>`;

    const form = page.querySelector("#signup-form");
    const message = page.querySelector("#signup-message");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const formData = new FormData(form);
      if (formData.get("password") !== formData.get("confirm_password")) {
        renderMessage(message, "Passwords do not match.", true);
        return;
      }

      const payload = Object.fromEntries(formData.entries());
      delete payload.confirm_password;
      const button = form.querySelector("#signup-submit");
      button.disabled = true;
      try {
        const result = await window.DairaApi.post("register.php", payload);
        renderVerification(result.email, "Enter the six-digit code sent to your email.");
      } catch (error) {
        renderMessage(message, error.message || "Unable to create your account.", true);
      } finally {
        button.disabled = false;
      }
    });
    window.lucide?.createIcons();
  };

  const renderVerification = (email, notice = "") => {
    page.innerHTML = `
      <section class="min-h-[75vh] bg-overlay px-4 py-12 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-md">
          <div class="mb-8 text-center">
            <p class="text-sm font-semibold text-primary">Email verification</p>
            <h1 class="mt-2 font-display text-4xl font-bold uppercase text-menu-text sm:text-5xl">Enter your code</h1>
          </div>
          <form id="verify-form" class="rounded-lg border border-circle/20 bg-white p-6 shadow-sm sm:p-8">
            <p id="verify-message" class="mb-5 rounded-lg px-4 py-3 text-sm" role="status" aria-live="polite" hidden></p>
            <label class="mb-5 block text-sm font-semibold text-menu-text">Email address
              <input id="verify-email" type="email" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
            </label>
            <label class="block text-sm font-semibold text-menu-text">Six-digit code
              <input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 text-center text-xl tracking-[0.3em] outline-none focus:border-primary" required>
            </label>
            <button class="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3.5 font-semibold text-white transition hover:bg-menu-text" type="submit">Verify email</button>
            <button id="resend-code" class="mt-4 w-full text-sm font-semibold text-primary hover:underline" type="button">Send a new code</button>
            <p class="mt-5 text-center text-sm text-circle"><a href="login.php" class="font-semibold text-primary hover:underline">Back to sign in</a></p>
          </form>
        </div>
      </section>`;

    const form = page.querySelector("#verify-form");
    const emailInput = page.querySelector("#verify-email");
    const message = page.querySelector("#verify-message");
    emailInput.value = email || "";
    if (notice) renderMessage(message, notice);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      try {
        await window.DairaApi.post("verify_email.php", {
          email: emailInput.value.trim(),
          code: new FormData(form).get("code"),
        });
        window.location.assign("login.php?verified=1");
      } catch (error) {
        renderMessage(message, error.message || "Unable to verify that code.", true);
      }
    });

    page.querySelector("#resend-code").addEventListener("click", async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        const result = await window.DairaApi.post("resend_verification.php", { email: emailInput.value.trim() });
        renderMessage(message, result.message || "A new code has been requested.");
      } catch (error) {
        renderMessage(message, error.message || "Unable to send a new code.", true);
      } finally {
        button.disabled = false;
      }
    });
  };

  if (page.dataset.accountPage === "login") {
    renderLogin();
  } else {
    const verifyEmail = new URLSearchParams(location.search).get("verify");
    if (verifyEmail) renderVerification(verifyEmail);
    else renderSignup();
  }
})();
