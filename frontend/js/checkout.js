(() => {
  const CART_KEY = "daira-demo-cart";
  const readCart = () => {
    try {
      const cart = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(cart) ? cart : [];
    } catch {
      return [];
    }
  };

  const formatPrice = (value) =>
    `Rs ${Number(value || 0).toLocaleString("en-PK")}`;

  const getTotals = (cart) => {
    const subtotal = cart.reduce(
      (total, item) => total + Number(item.price) * Number(item.quantity),
      0
    );

    const shipping = subtotal >= 5000 ? 0 : 250;
    let promo = null;
    try {
      promo = JSON.parse(localStorage.getItem("daira-promo-code"));
    } catch {
      promo = null;
    }
    const discount = Number(promo?.discount || 0);
    const total = subtotal - discount + shipping;

    return { subtotal, shipping, discount, total };
  };

  const renderCheckout = async () => {
    const page = document.querySelector("#page-content");
    if (!page) return;

    const storedCart = readCart();

    if (!storedCart.length) {
      page.innerHTML = `
        <section class="min-h-[60vh] flex items-center justify-center px-4 py-16">
          <div class="text-center max-w-md">
            <div class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-[#1F6306]">
              <i data-lucide="shopping-cart" class="h-8 w-8"></i>
            </div>

            <h1 class="text-2xl sm:text-3xl font-bold text-[#203420]">
              Your cart is empty
            </h1>

            <p class="mt-3 text-[#546157]">
              Add some products to your cart before continuing to checkout.
            </p>

            <a
              href="products.php"
              class="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1F6306] px-5 py-3 font-semibold text-white transition hover:bg-[#174d05]"
            >
              <i data-lucide="shopping-bag" class="h-5 w-5"></i>
              Continue Shopping
            </a>
          </div>
        </section>
      `;

      window.lucide?.createIcons();
      return;
    }

    const validated = await window.DairaCart?.validateCart();
    const cart = validated?.items || [];
    if (!cart.length) {
      page.innerHTML = '<section class="px-4 py-16 text-center"><h1 class="text-2xl font-bold text-[#203420]">No cart items are available</h1><a class="mt-5 inline-block font-semibold text-[#1F6306] underline" href="products.php">Browse products</a></section>';
      window.lucide?.createIcons();
      return;
    }

    const { subtotal, shipping, discount, total } = getTotals(cart);

    page.innerHTML = `
      <section class="bg-[#f8f6f1] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div class="mx-auto max-w-7xl">

          <div class="mb-8">
            <p class="text-sm font-semibold uppercase tracking-wider text-[#1F6306]">
              Checkout
            </p>

            <h1 class="mt-2 text-3xl font-bold text-[#203420] sm:text-4xl">
              Complete Your Order
            </h1>

            <p class="mt-2 text-[#546157]">
              Enter your details and choose your payment method.
            </p>
          </div>

          <form id="checkout-form" novalidate>
            <div class="grid gap-8 lg:grid-cols-[1fr_380px]">

              <div class="space-y-6">

                <div class="rounded-2xl bg-white p-5 shadow-sm sm:p-7">
                  <div class="mb-6 flex items-center gap-3">
                    <span class="flex h-10 w-10 items-center justify-center rounded-full bg-[#1F6306]/10 text-[#1F6306]">
                      <i data-lucide="user" class="h-5 w-5"></i>
                    </span>

                    <div>
                      <h2 class="text-xl font-bold text-[#203420]">
                        Customer Information
                      </h2>
                      <p class="text-sm text-[#71826C]">
                        Enter your delivery details
                      </p>
                    </div>
                  </div>

                  <div class="grid gap-5 sm:grid-cols-2">

                    <div class="sm:col-span-2">
                      <label for="full-name" class="mb-2 block text-sm font-semibold text-[#203420]">
                        Full Name
                      </label>

                      <input
                        id="full-name"
                        name="fullName"
                        type="text"
                        required
                        placeholder="Enter your full name"
                        class="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none transition focus:border-[#1F6306] focus:ring-2 focus:ring-[#1F6306]/10"
                      >

                      <p data-error="fullName" class="mt-1 hidden text-sm text-red-600"></p>
                    </div>

                    <div>
                      <label for="email" class="mb-2 block text-sm font-semibold text-[#203420]">
                        Email
                      </label>

                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        class="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none transition focus:border-[#1F6306] focus:ring-2 focus:ring-[#1F6306]/10"
                      >

                      <p data-error="email" class="mt-1 hidden text-sm text-red-600"></p>
                    </div>

                    <div>
                      <label for="phone" class="mb-2 block text-sm font-semibold text-[#203420]">
                        Phone
                      </label>

                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        placeholder="03XX XXXXXXX"
                        class="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none transition focus:border-[#1F6306] focus:ring-2 focus:ring-[#1F6306]/10"
                      >

                      <p data-error="phone" class="mt-1 hidden text-sm text-red-600"></p>
                    </div>

                    <div class="sm:col-span-2">
                      <label for="address" class="mb-2 block text-sm font-semibold text-[#203420]">
                        Delivery Address
                      </label>

                      <textarea
                        id="address"
                        name="address"
                        rows="4"
                        required
                        placeholder="Enter your complete delivery address"
                        class="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 outline-none transition focus:border-[#1F6306] focus:ring-2 focus:ring-[#1F6306]/10"
                      ></textarea>

                      <p data-error="address" class="mt-1 hidden text-sm text-red-600"></p>
                    </div>

                    <div>
                      <label for="city" class="mb-2 block text-sm font-semibold text-[#203420]">City</label>
                      <input id="city" name="city" type="text" required autocomplete="address-level2" placeholder="City" class="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#1F6306]">
                    </div>

                    <div>
                      <label for="postal-code" class="mb-2 block text-sm font-semibold text-[#203420]">Postal Code</label>
                      <input id="postal-code" name="postalCode" type="text" required autocomplete="postal-code" placeholder="Postal code" class="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#1F6306]">
                    </div>

                  </div>
                </div>

                <div class="rounded-2xl bg-white p-5 shadow-sm sm:p-7">
                  <h2 class="text-xl font-bold text-[#203420]">Billing Address</h2>
                  <label class="mt-4 flex items-center gap-2 text-sm font-semibold text-[#203420]">
                    <input id="billing-same" type="checkbox" checked class="h-4 w-4 accent-[#1F6306]">
                    Same as shipping address
                  </label>
                  <div id="billing-fields" class="mt-5 hidden grid gap-5 sm:grid-cols-2">
                    <label class="sm:col-span-2 text-sm font-semibold text-[#203420]">Full name
                      <input id="billing-full-name" type="text" autocomplete="billing name" class="mt-2 w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#1F6306]">
                    </label>
                    <label class="sm:col-span-2 text-sm font-semibold text-[#203420]">Billing address
                      <textarea id="billing-address" rows="3" autocomplete="billing street-address" class="mt-2 w-full resize-none rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#1F6306]"></textarea>
                    </label>
                    <label class="text-sm font-semibold text-[#203420]">City
                      <input id="billing-city" type="text" autocomplete="billing address-level2" class="mt-2 w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#1F6306]">
                    </label>
                    <label class="text-sm font-semibold text-[#203420]">Postal code
                      <input id="billing-postal-code" type="text" autocomplete="billing postal-code" class="mt-2 w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#1F6306]">
                    </label>
                  </div>
                </div>

                <div class="rounded-2xl bg-white p-5 shadow-sm sm:p-7">
                  <div class="mb-6 flex items-center gap-3">
                    <span class="flex h-10 w-10 items-center justify-center rounded-full bg-[#1F6306]/10 text-[#1F6306]">
                      <i data-lucide="credit-card" class="h-5 w-5"></i>
                    </span>

                    <div>
                      <h2 class="text-xl font-bold text-[#203420]">
                        Payment Method
                      </h2>
                      <p class="text-sm text-[#71826C]">
                        Select your preferred payment option
                      </p>
                    </div>
                  </div>

                  <div class="space-y-3">

                    <label class="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 transition hover:border-[#1F6306]">
                      <input
                        type="radio"
                        name="payment"
                        value="Cash on Delivery"
                        checked
                        class="h-4 w-4 accent-[#1F6306]"
                      >

                      <span class="flex flex-1 items-center gap-3">
                        <i data-lucide="banknote" class="h-5 w-5 text-[#1F6306]"></i>

                        <span>
                          <span class="block font-semibold text-[#203420]">
                            Cash on Delivery
                          </span>

                          <span class="text-sm text-[#71826C]">
                            Pay when your order arrives
                          </span>
                        </span>
                      </span>
                    </label>


                  </div>
                </div>

              </div>

              <aside class="h-fit rounded-2xl bg-white p-5 shadow-sm sm:p-7 lg:sticky lg:top-[calc(var(--navbar-height,5.5rem)+1rem)]">

                <h2 class="text-xl font-bold text-[#203420]">
                  Order Summary
                </h2>

                <div class="mt-5 max-h-80 space-y-4 overflow-y-auto pr-1">

                  ${cart
                    .map(
                      (item) => `
                        <div class="flex gap-3">
                          <img
                            src="${item.image}"
                            alt="${item.name}"
                            class="h-16 w-16 shrink-0 rounded-lg object-cover"
                          >

                          <div class="min-w-0 flex-1">
                            <h3 class="truncate text-sm font-semibold text-[#203420]">
                              ${item.name}
                            </h3>

                            <p class="mt-1 text-sm text-[#71826C]">
                              Qty: ${item.quantity}
                            </p>
                          </div>

                          <span class="shrink-0 text-sm font-semibold text-[#203420]">
                            ${formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      `
                    )
                    .join("")}

                </div>

                <div class="my-5 border-t border-gray-100"></div>

                <div class="space-y-3 text-sm">
                  <div class="flex justify-between gap-4">
                    <span class="text-[#546157]">Subtotal</span>
                    <span class="font-semibold text-[#203420]">
                      ${formatPrice(subtotal)}
                    </span>
                  </div>

                  <div class="flex justify-between gap-4">
                    <span class="text-[#546157]">Shipping</span>
                    <span class="font-semibold text-[#203420]">
                      ${shipping === 0 ? "Free" : formatPrice(shipping)}
                    </span>
                  </div>

                  <div class="flex justify-between gap-4">
                    <span class="text-[#546157]">Discount</span>
                    <span class="font-semibold text-[#203420]">
                      ${formatPrice(discount)}
                    </span>
                  </div>
                </div>

                <div class="my-5 border-t border-gray-100"></div>

                <div class="flex items-center justify-between gap-4">
                  <span class="text-lg font-bold text-[#203420]">
                    Total
                  </span>

                  <span class="text-xl font-bold text-[#1F6306]">
                    ${formatPrice(total)}
                  </span>
                </div>

                <button
                  type="submit"
                  class="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#1F6306] px-5 py-3.5 font-semibold text-white transition hover:bg-[#174d05]"
                >
                  <i data-lucide="check-circle" class="h-5 w-5"></i>
                  Place Order
                </button>

                <a
                  href="cart.php"
                  class="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#1F6306] px-5 py-3 font-semibold text-[#1F6306] transition hover:bg-[#1F6306]/5"
                >
                  <i data-lucide="arrow-left" class="h-5 w-5"></i>
                  Back to Cart
                </a>

                <p class="mt-4 text-center text-xs leading-5 text-[#71826C]">
                  Cash on delivery is available now. Card payments are not enabled.
                </p>

              </aside>

            </div>
          </form>
        </div>
      </section>
    `;

    window.lucide?.createIcons();

    setupCheckoutForm();
  };

  const showError = (name, message) => {
    const element = document.querySelector(`[data-error="${name}"]`);

    if (!element) return;

    element.textContent = message;
    element.classList.remove("hidden");
  };

  const clearErrors = () => {
    document.querySelectorAll("[data-error]").forEach((element) => {
      element.textContent = "";
      element.classList.add("hidden");
    });
  };

  const setupCheckoutForm = () => {
    const form = document.querySelector("#checkout-form");

    if (!form) return;

    window.DairaApi?.get("me.php").then((user) => {
      if (!user) {
        window.location.assign("login.php?next=checkout.php");
        return;
      }
      const fullName = document.querySelector("#full-name");
      const email = document.querySelector("#email");
      const phone = document.querySelector("#phone");
      const address = document.querySelector("#address");
      if (fullName) fullName.value = user.name || "";
      if (email) email.value = user.email || "";
      if (phone) phone.value = user.phone || "";
      if (address) address.value = user.address_line1 || "";
    }).catch(() => {
      window.location.assign("login.php?next=checkout.php");
    });

    const billingSame = document.querySelector("#billing-same");
    const billingFields = document.querySelector("#billing-fields");
    billingSame?.addEventListener("change", () => {
      billingFields.classList.toggle("hidden", billingSame.checked);
    });

    form.addEventListener("submit", async (event) => {
      event.preventEvent?.();
      event.preventDefault();

      clearErrors();

      const fullName = document.querySelector("#full-name").value.trim();
      const email = document.querySelector("#email").value.trim();
      const phone = document.querySelector("#phone").value.trim();
      const address = document.querySelector("#address").value.trim();
      const city = document.querySelector("#city")?.value.trim() || "";
      const postalCode = document.querySelector("#postal-code")?.value.trim() || "";

      let valid = true;

      if (fullName.length < 3) {
        showError("fullName", "Please enter your full name.");
        valid = false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError("email", "Please enter a valid email address.");
        valid = false;
      }

      if (!/^[0-9+\-\s]{10,15}$/.test(phone)) {
        showError("phone", "Please enter a valid phone number.");
        valid = false;
      }

      if (address.length < 10) {
        showError("address", "Please enter your complete delivery address.");
        valid = false;
      }

      if (!valid) return;

      const submitButton = form.querySelector('button[type="submit"]');
      submitButton.disabled = true;

      try {
        const storedCart = readCart();
        if (!storedCart.length) throw new Error("Your cart is empty.");

        const validated = await window.DairaCart.validateCart();
        if (!validated.items.length) throw new Error("No available cart items remain.");

        const promo = (() => {
          try {
            return JSON.parse(localStorage.getItem("daira-promo-code"));
          } catch {
            return null;
          }
        })();

        const billingAddress = billingSame?.checked
          ? {
              full_name: fullName,
              phone,
              address,
              city,
              postal_code: postalCode,
            }
          : {
              full_name: document.querySelector("#billing-full-name")?.value.trim() || fullName,
              phone,
              address: document.querySelector("#billing-address")?.value.trim() || address,
              city: document.querySelector("#billing-city")?.value.trim() || city,
              postal_code: document.querySelector("#billing-postal-code")?.value.trim() || postalCode,
            };

        if (!billingSame?.checked && (!billingAddress.full_name || billingAddress.address.length < 10)) {
          throw new Error("Enter a complete billing address.");
        }

        const order = await window.DairaApi.post("place_order.php", {
          payment_method: "Cash on delivery",
          promo_code: promo?.code || "",
          items: validated.items.map((item) => ({
            product_id: item.product_id,
            variant_id: item.variant_id,
            quantity: item.quantity,
          })),
          shipping_address: {
            full_name: fullName,
            phone,
            address,
            city,
            postal_code: postalCode,
          },
          billing_address: billingAddress,
        });

        localStorage.removeItem(CART_KEY);
        localStorage.removeItem("daira-promo-code");
        window.DairaCart?.updateNavbarCount?.();
        window.dispatchEvent(new CustomEvent("daira:cart-updated"));
        window.location.assign(`order-details.php?id=${encodeURIComponent(order.id)}&number=${encodeURIComponent(order.order_number)}`);
      } catch (error) {
        alert(error.message || "We could not place the order.");
      } finally {
        submitButton.disabled = false;
      }
    });
  };

  renderCheckout();
})();