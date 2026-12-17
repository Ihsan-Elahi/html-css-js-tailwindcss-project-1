(() => {
	const CART_KEY = "daira-demo-cart";
	const WISHLIST_KEY = "daira-demo-wishlist";

	const readStorage = (key, fallback) => {
		try {
			const value = JSON.parse(localStorage.getItem(key));
			return Array.isArray(value) ? value : fallback;
		} catch {
			return fallback;
		}
	};

	const getCart = () => readStorage(CART_KEY, []);
	const getWishlist = () => readStorage(WISHLIST_KEY, []);

	const notifyCartUpdate = () => {
		window.dispatchEvent(new CustomEvent("daira:cart-updated"));
	};

	const saveCart = (cart) => {
		localStorage.setItem(CART_KEY, JSON.stringify(cart));
		updateNavbarCount();
		notifyCartUpdate();
	};

	const updateNavbarCount = () => {
		const count = getCart().reduce((total, item) => total + item.quantity, 0);
		document.querySelectorAll("[data-cart-count]").forEach((badge) => {
			badge.textContent = count > 99 ? "99+" : String(count);
			badge.style.display = count ? badge.dataset.cartDisplay : "none";
			badge.setAttribute("aria-hidden", String(count === 0));
		});
		document.querySelectorAll("[data-cart-link]").forEach((link) => {
			link.setAttribute("aria-label", count ? `Shopping cart, ${count} items` : "Shopping cart");
		});
	};

	const addToCart = (product, quantity = 1) => {
		const id = String(product.id);
		const variantId = product.variant?.id == null ? null : Number(product.variant.id);
		const amount = Math.max(1, Number(quantity) || 1);
		const cart = getCart();
		const existing = cart.find((item) =>
			String(item.product_id ?? item.id) === id
			&& Number(item.variant?.id ?? item.variant_id ?? 0) === Number(variantId ?? 0),
		);

		if (existing) {
			existing.quantity += amount;
		} else {
			cart.push({
				product_id: Number(product.id),
				variant: variantId ? { id: variantId } : null,
				quantity: amount,
			});
		}

		saveCart(cart);
		return cart;
	};

	const setQuantity = (productId, quantity, variantId = null) => {
		const nextQuantity = Number(quantity);
		if (!Number.isFinite(nextQuantity) || nextQuantity < 1) return;

		saveCart(getCart().map((item) =>
			String(item.product_id ?? item.id) === String(productId)
				&& Number(item.variant?.id ?? item.variant_id ?? 0) === Number(variantId ?? 0)
				? { product_id: Number(productId), variant: variantId ? { id: Number(variantId) } : null, quantity: nextQuantity }
				: {
					product_id: Number(item.product_id ?? item.id),
					variant: (item.variant?.id ?? item.variant_id) ? { id: Number(item.variant?.id ?? item.variant_id) } : null,
					quantity: Number(item.quantity),
				},
		));
	};

	const removeFromCart = (productId, variantId = null) => {
		saveCart(getCart().filter((item) =>
			String(item.product_id ?? item.id) !== String(productId)
			|| Number(item.variant?.id ?? item.variant_id ?? 0) !== Number(variantId ?? 0),
		).map((item) => ({
			product_id: Number(item.product_id ?? item.id),
			variant: (item.variant?.id ?? item.variant_id) ? { id: Number(item.variant?.id ?? item.variant_id) } : null,
			quantity: Number(item.quantity),
		})));
	};

	const isWishlisted = (productId) => getWishlist().some((id) => String(id) === String(productId));

	const toggleWishlist = (productId) => {
		const id = String(productId);
		const wishlist = getWishlist();
		const next = isWishlisted(id) ? wishlist.filter((item) => String(item) !== id) : [...wishlist, id];
		localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
		window.dispatchEvent(new CustomEvent("daira:wishlist-updated", { detail: { productId, active: next.includes(id) } }));
		return next.includes(id);
	};

	const validateCart = async () => {
		const storedItems = getCart();
		if (!storedItems.length) return { items: [], warnings: [] };
		const payloadItems = storedItems.map((item) => ({
			product_id: Number(item.product_id ?? item.id),
			variant_id: Number(item.variant?.id ?? item.variant_id ?? 0) || null,
			quantity: Number(item.quantity),
		}));
		try {
			return await window.DairaApi.post("cart_validate.php", { items: payloadItems });
		} catch (error) {
			console.error("Unable to refresh cart:", error);
			return { items: [], warnings: ["Cart prices could not be refreshed."] };
		}
	};

	const applyPromo = async (code) => {
		const result = await validateCart();
		return window.DairaApi.post("apply_promo.php", {
			code,
			items: result.items.map((item) => ({
				product_id: item.product_id,
				variant_id: item.variant_id,
				quantity: item.quantity,
			})),
		});
	};

	const renderCartPage = async () => {
		const list = document.querySelector("[data-cart-items]");
		if (!list) return;

		const template = document.querySelector("#cart-item-template");
		const empty = document.querySelector("#cart-empty");
		const content = document.querySelector("#cart-content");
		const validated = await validateCart();
		const items = validated.items;

		if (validated.warnings.length) {
			const status = document.querySelector("[data-cart-status]");
			if (status) {
				status.textContent = validated.warnings.join(" ");
				status.hidden = false;
			}
		}

		list.replaceChildren();
		if (empty) empty.hidden = items.length > 0;
		if (content) {
			content.hidden = items.length === 0;
			content.style.display = items.length === 0 ? "none" : "";
		}

		items.forEach((item) => {
			const row = template.content.firstElementChild.cloneNode(true);
			row.dataset.cartId = `${item.product_id}:${item.variant_id ?? ""}`;
			const image = row.querySelector("[data-cart-image]");
			image.src = window.DairaApi.assetUrl(item.image);
			image.alt = item.name;
			row.querySelector("[data-cart-name]").textContent = item.name;
			row.querySelector("[data-cart-category]").textContent = [item.category, item.variant_name].filter(Boolean).join(" · ");
			row.querySelector("[data-cart-price]").textContent = `Rs ${Number(item.price).toLocaleString("en-PK")}`;
			const quantity = row.querySelector("[data-cart-quantity]");
			quantity.value = String(item.quantity);
			quantity.max = String(item.stock);
			row.querySelector("[data-cart-subtotal]").textContent = `Rs ${(item.price * item.quantity).toLocaleString("en-PK")}`;

			row.querySelector("[data-cart-decrease]").addEventListener("click", () => {
				if (item.quantity > 1) setQuantity(item.product_id, item.quantity - 1, item.variant_id);
			});
			row.querySelector("[data-cart-increase]").addEventListener("click", () => setQuantity(item.product_id, Math.min(item.quantity + 1, item.stock), item.variant_id));
			quantity.addEventListener("change", () => setQuantity(item.product_id, Math.min(Number(quantity.value), item.stock), item.variant_id));
			row.querySelector("[data-cart-remove]").addEventListener("click", () => removeFromCart(item.product_id, item.variant_id));
			list.append(row);
		});

		const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
		document.querySelectorAll("[data-cart-total]").forEach((element) => {
			element.textContent = `Rs ${subtotal.toLocaleString("en-PK")}`;
		});
		const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);
		const itemCount = document.querySelector("[data-cart-item-count]");
		if (itemCount) itemCount.textContent = `${totalQuantity} item${totalQuantity === 1 ? "" : "s"}`;
		window.lucide?.createIcons();
	};

	window.DairaCart = {
		getCart,
		getWishlist,
		addToCart,
		setQuantity,
		removeFromCart,
		isWishlisted,
		toggleWishlist,
		updateNavbarCount,
		validateCart,
		applyPromo,
		renderCartPage,
	};

	const setupPromoForm = () => {
		const form = document.querySelector("#promo-form");
		if (!form) return;
		const input = form.querySelector("#promo-code");
		const status = form.querySelector("[data-promo-status]");
		try {
			const stored = JSON.parse(localStorage.getItem("daira-promo-code"));
			if (stored?.code) input.value = stored.code;
		} catch {
			localStorage.removeItem("daira-promo-code");
		}
		form.addEventListener("submit", async (event) => {
			event.preventDefault();
			status.textContent = "Checking promo code...";
			try {
				const promo = await applyPromo(input.value);
				localStorage.setItem("daira-promo-code", JSON.stringify(promo));
				status.textContent = `Promo applied: Rs ${Number(promo.discount).toLocaleString("en-PK")} off.`;
			} catch (error) {
				localStorage.removeItem("daira-promo-code");
				status.textContent = error.message || "Promo code could not be applied.";
			}
		});
	};

	window.addEventListener("storage", (event) => {
		if (event.key === CART_KEY || event.key === WISHLIST_KEY) {
			updateNavbarCount();
			renderCartPage();
		}
	});

	window.addEventListener("daira:cart-updated", renderCartPage);
	updateNavbarCount();
	renderCartPage();
	setupPromoForm();
})();
