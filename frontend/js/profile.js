(() => {
  const page = document.querySelector("#page-content");
  if (!page || !window.DairaApi) return;

  const showMessage = (target, text, isError = false) => {
    target.hidden = !text;
    target.textContent = text;
    target.className = `mb-5 rounded-md px-4 py-3 text-sm ${isError ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`;
  };

  const render = (user) => {
    page.innerHTML = `
      <section class="bg-overlay px-4 py-12 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-3xl">
          <p class="mb-2 text-sm font-semibold text-primary">Your account</p>
          <h1 class="font-display text-4xl font-bold uppercase text-menu-text sm:text-5xl">Profile</h1>
          <form id="profile-form" class="mt-7 rounded-lg border border-circle/20 bg-white p-6 shadow-sm sm:p-8">
            <p id="profile-message" class="mb-5 rounded-md px-4 py-3 text-sm" role="status" aria-live="polite" hidden></p>
            <div class="grid gap-5 sm:grid-cols-2">
              <label class="block text-sm font-semibold text-menu-text">Full name
                <input name="name" value="" minlength="3" maxlength="120" autocomplete="name" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Email address
                <input name="email" value="" class="mt-2 w-full rounded-md border border-circle/30 bg-overlay px-4 py-3 text-circle" readonly>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Phone
                <input name="phone" value="" minlength="7" maxlength="30" autocomplete="tel" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Street address
                <input name="address_line1" value="" minlength="5" maxlength="190" autocomplete="address-line1" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text sm:col-span-2">Apartment, suite, etc.
                <input name="address_line2" value="" maxlength="190" autocomplete="address-line2" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary">
              </label>
              <label class="block text-sm font-semibold text-menu-text">City
                <input name="city" value="" autocomplete="address-level2" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary">
              </label>
              <label class="block text-sm font-semibold text-menu-text">State / Province
                <input name="state" value="" autocomplete="address-level1" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary">
              </label>
              <label class="block text-sm font-semibold text-menu-text">Postal code
                <input name="postal_code" value="" maxlength="20" autocomplete="postal-code" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary">
              </label>
              <label class="block text-sm font-semibold text-menu-text">Country
                <input name="country" value="Pakistan" maxlength="100" autocomplete="country-name" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Gender
                <select name="gender" class="mt-2 w-full rounded-md border border-circle/30 bg-white px-4 py-3 outline-none focus:border-primary"><option value="">Choose one</option><option>Male</option><option>Female</option><option>Other</option></select>
              </label>
              <label class="block text-sm font-semibold text-menu-text">Date of birth
                <input name="date_of_birth" type="date" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary">
              </label>
            </div>
            <button class="mt-6 rounded-md bg-primary px-5 py-3 font-semibold text-white transition hover:bg-menu-text" type="submit">Save profile</button>
          </form>

          <form id="password-form" class="mt-8 rounded-lg border border-circle/20 bg-white p-6 shadow-sm sm:p-8">
            <h2 class="text-xl font-bold text-menu-text">Change password</h2>
            <p id="password-message" class="mt-4 rounded-md px-4 py-3 text-sm" role="status" aria-live="polite" hidden></p>
            <div class="mt-5 grid gap-5 sm:grid-cols-2">
              <label class="block text-sm font-semibold text-menu-text">Current password
                <input name="current_password" type="password" autocomplete="current-password" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
              </label>
              <label class="block text-sm font-semibold text-menu-text">New password
                <input name="new_password" type="password" minlength="8" maxlength="72" autocomplete="new-password" class="mt-2 w-full rounded-md border border-circle/30 px-4 py-3 outline-none focus:border-primary" required>
              </label>
            </div>
            <button class="mt-6 rounded-md border border-circle/30 px-5 py-3 font-semibold text-menu-text transition hover:border-primary hover:text-primary" type="submit">Update password</button>
          </form>
        </div>
      </section>`;

    const profileForm = page.querySelector("#profile-form");
    const profileMessage = page.querySelector("#profile-message");
    for (const [field, value] of Object.entries(user)) {
      const input = profileForm.elements.namedItem(field);
      if (input && value !== null) input.value = value;
    }

    profileForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!profileForm.reportValidity()) return;
      const values = Object.fromEntries(new FormData(profileForm).entries());
      try {
        const updated = await window.DairaApi.post("update_profile.php", values);
        showMessage(profileMessage, "Profile updated.");
        profileForm.elements.namedItem("name").value = updated.name;
        document.querySelectorAll("[data-customer-name]").forEach((item) => {
          item.textContent = `Hi, ${updated.name}`;
        });
      } catch (error) {
        showMessage(profileMessage, error.message || "Unable to save profile.", true);
      }
    });

    const passwordForm = page.querySelector("#password-form");
    const passwordMessage = page.querySelector("#password-message");
    passwordForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!passwordForm.reportValidity()) return;
      try {
        const result = await window.DairaApi.post("change_password.php", Object.fromEntries(new FormData(passwordForm).entries()));
        showMessage(passwordMessage, result.message);
        passwordForm.reset();
      } catch (error) {
        showMessage(passwordMessage, error.message || "Unable to change password.", true);
      }
    });
  };

  window.DairaApi.get("me.php").then((user) => {
    if (!user) {
      window.location.replace("login.php");
      return;
    }
    render(user);
  }).catch((error) => {
    const section = document.createElement("section");
    section.className = "px-4 py-12 text-center";
    const message = document.createElement("p");
    message.className = "text-red-700";
    message.textContent = error.message || "Unable to load your profile.";
    const link = document.createElement("a");
    link.className = "mt-4 inline-block font-semibold text-primary underline";
    link.href = "login.php";
    link.textContent = "Sign in";
    section.append(message, link);
    page.replaceChildren(section);
  });
})();
