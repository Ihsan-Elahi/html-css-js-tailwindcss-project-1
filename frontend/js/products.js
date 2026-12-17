const defaultProducts = [
	{
		id: 1,
		name: "NPK Balanced Fertilizer 20-20-20",
		slug: "npk-balanced-fertilizer-20-20-20",
		category: "Fertilizers",
		price: 4200,
		oldPrice: 4900,
		rating: 4.8,
		description: "A balanced water-soluble fertilizer for strong roots, healthy leaves, and reliable flowering across a range of crops.",
		image: "https://images.unsplash.com/photo-1719532520316-4cc0d8886ab7?w=900&auto=format&fit=crop&q=80",
		stock: 24,
		featured: true,
	},
	{
		id: 2,
		name: "Urea Nitrogen Fertilizer 50 kg",
		slug: "urea-nitrogen-fertilizer-50kg",
		category: "Fertilizers",
		price: 4600,
		oldPrice: null,
		rating: 4.6,
		description: "Granular nitrogen fertilizer for vegetative growth in field crops. Apply according to soil test and crop guidance.",
		image: "https://images.unsplash.com/photo-1593999094742-4f5280054b23?w=900&auto=format&fit=crop&q=80",
		stock: 38,
		featured: false,
	},
	{
		id: 3,
		name: "DAP Phosphate Fertilizer 50 kg",
		slug: "dap-phosphate-fertilizer-50kg",
		category: "Fertilizers",
		price: 12800,
		oldPrice: 13500,
		rating: 4.9,
		description: "Phosphorus-rich fertilizer to support early root establishment and healthy crop development.",
		image: "https://images.unsplash.com/photo-1602867741746-6df80f40b3f6?w=900&auto=format&fit=crop&q=80",
		stock: 16,
		featured: true,
	},
	{
		id: 4,
		name: "Potash Sulphate 25 kg",
		slug: "potash-sulphate-25kg",
		category: "Fertilizers",
		price: 7900,
		oldPrice: null,
		rating: 4.5,
		description: "A potassium and sulphur source for fruit quality, plant strength, and balanced crop nutrition.",
		image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900&auto=format&fit=crop&q=80",
		stock: 12,
		featured: false,
	},
	{
		id: 5,
		name: "Organic Humic Soil Conditioner 1 L",
		slug: "organic-humic-soil-conditioner",
		category: "Plant Growth",
		price: 1850,
		oldPrice: 2200,
		rating: 4.7,
		description: "Concentrated humic solution for improving soil structure and supporting nutrient availability.",
		image: "https://images.unsplash.com/photo-1590415024718-798cdaab96dd?w=900&auto=format&fit=crop&q=80",
		stock: 31,
		featured: true,
	},
	{
		id: 6,
		name: "Hybrid Maize Seeds 5 kg",
		slug: "hybrid-maize-seeds-5kg",
		category: "Seeds",
		price: 5600,
		oldPrice: null,
		rating: 4.8,
		description: "Selected hybrid maize seed for uniform establishment and dependable performance in suitable growing conditions.",
		image: "https://images.unsplash.com/photo-1563760836797-bf5d5f9d2243?w=900&auto=format&fit=crop&q=80",
		stock: 20,
		featured: true,
	},
	{
		id: 7,
		name: "Hybrid Tomato Seeds 100 g",
		slug: "hybrid-tomato-seeds-100g",
		category: "Seeds",
		price: 1250,
		oldPrice: 1450,
		rating: 4.6,
		description: "Hybrid tomato seed for home gardens and commercial growers, packed for careful storage and sowing.",
		image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=900&auto=format&fit=crop&q=80",
		stock: 42,
		featured: false,
	},
	{
		id: 8,
		name: "Hybrid Cucumber Seeds 50 g",
		slug: "hybrid-cucumber-seeds-50g",
		category: "Seeds",
		price: 890,
		oldPrice: null,
		rating: 4.4,
		description: "Hybrid cucumber seed selected for vigorous vines and consistent fruit development in suitable conditions.",
		image: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=900&auto=format&fit=crop&q=80",
		stock: 27,
		featured: false,
	},
	{
		id: 9,
		name: "Neem-Based Bio Insecticide 1 L",
		slug: "neem-bio-insecticide-1l",
		category: "Crop Protection",
		price: 2150,
		oldPrice: 2450,
		rating: 4.5,
		description: "Neem-based crop protection concentrate for integrated pest management. Follow label directions before use.",
		image: "https://images.unsplash.com/photo-1627920769842-6887c6df05ca?w=900&auto=format&fit=crop&q=80",
		stock: 18,
		featured: false,
	},
	{
		id: 10,
		name: "Copper Crop Fungicide 500 g",
		slug: "copper-crop-fungicide-500g",
		category: "Crop Protection",
		price: 1750,
		oldPrice: null,
		rating: 4.3,
		description: "Copper-based fungicide for preventive crop disease programs. Use only as directed on the product label.",
		image: "https://images.unsplash.com/photo-1586771107445-d3ca888129ff?w=900&auto=format&fit=crop&q=80",
		stock: 9,
		featured: false,
	},
	{
		id: 11,
		name: "Plant Growth Seaweed Extract 1 L",
		slug: "plant-growth-seaweed-extract-1l",
		category: "Plant Growth",
		price: 2650,
		oldPrice: 2950,
		rating: 4.8,
		description: "Seaweed extract for foliar or soil application as part of a balanced crop nutrition program.",
		image: "https://plus.unsplash.com/premium_photo-1678371210267-44e0aeee4b72?w=900&auto=format&fit=crop&q=80",
		stock: 22,
		featured: true,
	},
	{
		id: 12,
		name: "Crop Protection Spray 500 ml",
		slug: "crop-protection-spray-500ml",
		category: "Crop Protection",
		price: 1380,
		oldPrice: null,
		rating: 4.2,
		description: "Ready-to-use garden crop care spray. Read product directions and observe safety precautions before application.",
		image: "https://images.unsplash.com/photo-1719532520316-4cc0d8886ab7?w=900&auto=format&fit=crop&q=80",
		stock: 0,
		featured: false,
	},
];

const PRODUCTS_KEY = "daira-demo-products";
const CATEGORIES_KEY = "daira-demo-categories";
const isStorefrontPage = Boolean(document.querySelector("#product-grid, #product-detail, #home-featured"));
let apiCategories = null;

const readStoredArray = (key) => {
	try {
		const stored = localStorage.getItem(key);
		if (stored === null) return null;
		const parsed = JSON.parse(stored);
		return Array.isArray(parsed) ? parsed : null;
	} catch (error) {
		console.error(`Unable to read ${key}:`, error);
		return null;
	}
};

let products = readStoredArray(PRODUCTS_KEY) || defaultProducts.map((product) => ({ ...product }));

window.DairaCatalog = {
	getProducts: () => products.map((product) => ({ ...product })),
	saveProducts: (nextProducts) => {
		localStorage.setItem(PRODUCTS_KEY, JSON.stringify(nextProducts));
		products = nextProducts.map((product) => ({ ...product }));
		window.dispatchEvent(new CustomEvent("daira:catalog-updated"));
	},
	getCategories: () => {
		if (apiCategories) return apiCategories.map((category) => typeof category === "string" ? category : category.name);
		const categories = readStoredArray(CATEGORIES_KEY);
		return categories || [...new Set(products.map((product) => product.category))];
	},
	saveCategories: (categories) => {
		localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
		window.dispatchEvent(new CustomEvent("daira:catalog-updated"));
	},
};

const formatPrice = (price) => `Rs ${Number(price).toLocaleString("en-PK")}`;

const refreshIcons = () => window.lucide?.createIcons();

const setWishlistButton = (button, product) => {
	const active = window.DairaCart?.isWishlisted(product.id) || false;
	button.classList.toggle("is-wishlisted", active);
	button.setAttribute("aria-pressed", String(active));
	button.setAttribute("aria-label", active ? "Remove from wishlist" : "Add to wishlist");
};

const createProductCard = (product) => {
	const template = document.querySelector("#product-card-template");
	if (!template) return null;

	const card = template.content.firstElementChild.cloneNode(true);
	const image = card.querySelector("[data-product-image]");
	const oldPrice = card.querySelector("[data-product-old-price]");
	const stock = card.querySelector("[data-product-stock]");
	const wishButton = card.querySelector("[data-wishlist-toggle]");
	const addButton = card.querySelector("[data-add-to-cart]");

	card.dataset.productId = String(product.id);
	image.src = product.image;
	image.alt = product.name;
	card.querySelector("[data-product-name]").textContent = product.name;
	card.querySelector("[data-product-category]").textContent = product.category;
	card.querySelector("[data-product-rating]").textContent = product.rating.toFixed(1);
	card.querySelector("[data-product-description]").textContent = product.description;
	card.querySelector("[data-product-price]").textContent = formatPrice(product.price);

	if (product.oldPrice) {
		oldPrice.textContent = formatPrice(product.oldPrice);
		oldPrice.hidden = false;
	}

	if (product.featured) card.querySelector("[data-featured-badge]").hidden = false;
	if (product.stock > 0) {
		stock.textContent = "In stock";
	} else {
		stock.textContent = "Out of stock";
		stock.classList.add("text-red-700");
	}

	const detailsLink = card.querySelector("[data-details-link]");
	detailsLink.href = `product-details.php?id=${product.id}`;
	wishButton.dataset.productId = String(product.id);
	setWishlistButton(wishButton, product);
	wishButton.addEventListener("click", () => {
		window.DairaCart?.toggleWishlist(product.id);
		setWishlistButton(wishButton, product);
	});

	const addLabel = addButton.querySelector("span");
	if (product.hasVariants && addLabel) addLabel.textContent = "Choose Options";
	addButton.disabled = product.stock < 1;
	addButton.addEventListener("click", () => {
		if (product.hasVariants) {
			window.location.href = detailsLink.href;
			return;
		}
		window.DairaCart?.addToCart(product);
		const status = document.querySelector("#product-status");
		if (status) status.textContent = `${product.name} added to cart.`;
	});

	return card;
};

const renderProductGrid = (items, target) => {
	if (!target) return;
	target.replaceChildren(...items.map(createProductCard).filter(Boolean));
	refreshIcons();
};

const normalizeApiProduct = (product) => ({
	...product,
	id: Number(product.id),
	price: Number(product.price),
	oldPrice: product.oldPrice === null ? null : Number(product.oldPrice),
	rating: Number(product.rating),
	stock: Number(product.stock),
	featured: Boolean(product.featured),
	hasVariants: Boolean(product.has_variants),
	image: window.DairaApi.assetUrl(product.image),
});

const initializeProductsPage = () => {
	const grid = document.querySelector("#product-grid");
	if (!grid) return;

	const searchInput = document.querySelector("#product-search");
	const categoryList = document.querySelector("#category-filters");
	const sortSelect = document.querySelector("#product-sort");
	const resultCount = document.querySelector("#product-result-count");
	const emptyState = document.querySelector("#no-products");
	const status = document.querySelector("#product-status");
	const pagination = document.querySelector("#product-pagination");
	const initialCategory = new URLSearchParams(window.location.search).get("category") || "All";
	const matchedCategory = apiCategories?.find((category) =>
		String(category.id) === initialCategory || category.name === initialCategory,
	);
	let activeCategory = matchedCategory?.name || initialCategory;
	let currentPage = 1;
	let currentPageCount = 1;
	let currentProducts = [];
	let requestId = 0;

	const renderCategoryFilters = () => {
		const categories = ["All", ...window.DairaCatalog.getCategories()];
		categoryList.replaceChildren(...categories.map((category) => {
			const button = document.createElement("button");
			button.type = "button";
			button.className = "category-filter";
			button.textContent = category;
			button.dataset.category = category;
			button.setAttribute("aria-pressed", String(category === activeCategory));
			button.addEventListener("click", () => {
				activeCategory = category;
				categoryList.querySelectorAll("[data-category]").forEach((filter) => {
					filter.setAttribute("aria-pressed", String(filter.dataset.category === activeCategory));
				});
				updateGrid();
			});
			return button;
		}));
	};

	const renderGrid = () => {
		let sorted = [...currentProducts];
		switch (sortSelect.value) {
			case "price-low":
				sorted.sort((a, b) => a.price - b.price);
				break;
			case "price-high":
				sorted.sort((a, b) => b.price - a.price);
				break;
			case "rating":
				sorted.sort((a, b) => b.rating - a.rating);
				break;
			case "name":
				sorted.sort((a, b) => a.name.localeCompare(b.name));
				break;
		}

		renderProductGrid(sorted, grid);
	};

	const renderPagination = () => {
		pagination.replaceChildren();
		if (currentPageCount <= 1) return;

		const addButton = (label, page, disabled = false) => {
			const button = document.createElement("button");
			button.type = "button";
			button.className = "rounded-md border border-circle/30 bg-white px-4 py-2 text-sm font-semibold text-menu-text hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50";
			button.textContent = label;
			button.disabled = disabled;
			button.addEventListener("click", () => {
				currentPage = page;
				updateGrid();
				grid.scrollIntoView({ behavior: "smooth", block: "start" });
			});
			pagination.append(button);
		};

		addButton("Previous", currentPage - 1, currentPage === 1);
		const pageLabel = document.createElement("span");
		pageLabel.className = "px-2 text-sm text-circle";
		pageLabel.textContent = `Page ${currentPage} of ${currentPageCount}`;
		pagination.append(pageLabel);
		addButton("Next", currentPage + 1, currentPage === currentPageCount);
	};

	const updateGrid = async () => {
		const activeRequest = ++requestId;
		const parameters = new URLSearchParams({ page: String(currentPage), per_page: "12" });
		const query = searchInput.value.trim();
		if (query) parameters.set("q", query);
		if (activeCategory !== "All") parameters.set("category", activeCategory);
		if (status) status.textContent = "Loading products...";

		try {
			const result = await window.DairaApi.get(`products.php?${parameters}`);
			if (activeRequest !== requestId) return;
			currentProducts = result.products.map(normalizeApiProduct);
			products = currentProducts;
			currentPage = Number(result.page);
			currentPageCount = Number(result.total_pages);
			resultCount.textContent = `${result.total} products`;
			emptyState.hidden = result.total > 0;
			if (status) status.textContent = "";
			renderGrid();
			renderPagination();
		} catch (error) {
			if (activeRequest !== requestId) return;
			currentProducts = [];
			resultCount.textContent = "0 products";
			emptyState.hidden = false;
			if (status) status.textContent = "The product catalog could not be loaded. Please try again later.";
			renderGrid();
			renderPagination();
			console.error("Unable to load products:", error);
		}
	};

	searchInput.addEventListener("input", () => {
		currentPage = 1;
		updateGrid();
	});
	sortSelect.addEventListener("change", renderGrid);
	document.querySelector("#clear-product-filters").addEventListener("click", () => {
		searchInput.value = "";
		sortSelect.value = "default";
		activeCategory = "All";
		currentPage = 1;
		categoryList.querySelectorAll("[data-category]").forEach((filter) => {
			filter.setAttribute("aria-pressed", String(filter.dataset.category === activeCategory));
		});
		updateGrid();
	});

	window.addEventListener("daira:catalog-updated", () => {
		if (isStorefrontPage) return;
		products = window.DairaCatalog.getProducts();
		if (!window.DairaCatalog.getCategories().includes(activeCategory)) activeCategory = "All";
		renderCategoryFilters();
		updateGrid();
	});

	window.addEventListener("storage", (event) => {
		if (isStorefrontPage) return;
		if (event.key !== PRODUCTS_KEY && event.key !== CATEGORIES_KEY) return;
		products = readStoredArray(PRODUCTS_KEY) || defaultProducts;
		if (!window.DairaCatalog.getCategories().includes(activeCategory)) activeCategory = "All";
		renderCategoryFilters();
		updateGrid();
	});

	renderCategoryFilters();
	window.addEventListener("daira:wishlist-updated", () => {
		grid.querySelectorAll("[data-wishlist-toggle]").forEach((button) => {
			const product = products.find((item) => String(item.id) === button.dataset.productId);
			if (product) setWishlistButton(button, product);
		});
	});

	updateGrid();
};

const initializeProductDetailsPage = (data) => {
	const details = document.querySelector("#product-detail");
	if (!details) return;

	const product = data?.product ? normalizeApiProduct(data.product) : null;
	const notFound = document.querySelector("#product-not-found");

	if (!product) {
		details.hidden = true;
		notFound.hidden = false;
		return;
	}

	details.hidden = false;
	notFound.hidden = true;
	document.querySelector("#detail-image").src = product.image;
	document.querySelector("#detail-image").alt = product.name;
	document.querySelector("#detail-name").textContent = product.name;
	document.querySelector("#detail-category").textContent = product.category;
	document.querySelector("#detail-rating").textContent = `${product.rating.toFixed(1)} / 5`;
	document.querySelector("#detail-product-id").textContent = String(product.id);
	document.querySelector("#detail-price").textContent = formatPrice(product.price);
	document.querySelector("#detail-description").textContent = product.description;
	document.querySelector("#detail-stock").textContent = product.stock > 0 ? `${product.stock} available` : "Out of stock";

	const oldPrice = document.querySelector("#detail-old-price");
	if (product.oldPrice) {
		oldPrice.textContent = formatPrice(product.oldPrice);
		oldPrice.hidden = false;
	}

	const variants = data.variants || [];
	const variantsFieldset = document.querySelector("#detail-variants");
	const variantOptions = document.querySelector("#detail-variant-options");
	const quantityInput = document.querySelector("#detail-quantity");
	const addButton = document.querySelector("#detail-add-to-cart");
	let selectedVariant = null;
	variantsFieldset.hidden = variants.length === 0;
	variantOptions.replaceChildren();
	variants.forEach((variant) => {
		const label = document.createElement("label");
		label.className = "inline-flex cursor-pointer items-center gap-2 rounded-md border border-circle/30 px-3 py-2 text-sm text-menu-text has-[:checked]:border-primary has-[:checked]:bg-overlay";
		const input = document.createElement("input");
		input.type = "radio";
		input.name = "product-variant";
		input.value = String(variant.id);
		input.required = true;
		input.disabled = Number(variant.stock) < 1;
		const optionText = document.createElement("span");
		optionText.textContent = `${variant.type}: ${variant.value}${Number(variant.extra_price) ? ` (+${formatPrice(variant.extra_price)})` : ""}`;
		label.append(input, optionText);
		input.addEventListener("change", () => {
			selectedVariant = variant;
			document.querySelector("#detail-price").textContent = formatPrice(product.price + Number(variant.extra_price));
			document.querySelector("#detail-stock").textContent = `${variant.stock} available for this option`;
			quantityInput.max = String(variant.stock);
			quantityInput.value = "1";
			addButton.disabled = false;
		});
		variantOptions.append(label);
	});

	document.querySelector("#quantity-decrease").addEventListener("click", () => {
		quantityInput.value = String(Math.max(1, Number(quantityInput.value) - 1));
	});
	document.querySelector("#quantity-increase").addEventListener("click", () => {
		const stock = selectedVariant ? Number(selectedVariant.stock) : product.stock;
		quantityInput.value = String(Math.min(Math.max(1, stock), Number(quantityInput.value) + 1));
	});

	addButton.disabled = variants.length
		? true
		: product.stock < 1;
	addButton.addEventListener("click", () => {
		if (variants.length && !selectedVariant) {
			document.querySelector("#detail-status").textContent = "Choose an available option before adding this product to your cart.";
			return;
		}
		const selectedProduct = selectedVariant
			? {
				...product,
				price: product.price + Number(selectedVariant.extra_price),
				stock: Number(selectedVariant.stock),
				variant: { id: Number(selectedVariant.id), type: selectedVariant.type, value: selectedVariant.value },
			}
			: product;
		window.DairaCart?.addToCart(selectedProduct, Number(quantityInput.value));
		document.querySelector("#detail-status").textContent = `${product.name} added to cart.`;
	});

	const wishlistButton = document.querySelector("#detail-wishlist");
	const updateWishlistButton = () => setWishlistButton(wishlistButton, product);
	updateWishlistButton();
	wishlistButton.addEventListener("click", () => {
		window.DairaCart?.toggleWishlist(product.id);
		updateWishlistButton();
	});
	window.addEventListener("daira:wishlist-updated", updateWishlistButton);

	const specs = data.specs || [];
	const specsSection = document.querySelector("#detail-specifications-section");
	const specsTarget = document.querySelector("#detail-specifications");
	specsSection.hidden = specs.length === 0;
	specsTarget.replaceChildren(...specs.flatMap((specification) => {
		const term = document.createElement("dt");
		term.className = "py-3 text-sm font-semibold text-menu-text";
		term.textContent = specification.key;
		const value = document.createElement("dd");
		value.className = "py-3 text-sm text-circle";
		value.textContent = specification.value;
		return [term, value];
	}));

	const reviews = data.reviews || [];
	const reviewsTarget = document.querySelector("#detail-reviews");
	document.querySelector("#detail-no-reviews").hidden = reviews.length > 0;
	reviewsTarget.replaceChildren(...reviews.map((review) => {
		const article = document.createElement("article");
		article.className = "rounded-md border border-circle/20 bg-white p-5";
		const heading = document.createElement("h3");
		heading.className = "font-semibold text-menu-text";
		heading.textContent = review.name;
		const rating = document.createElement("p");
		rating.className = "mt-1 text-sm text-primary";
		rating.textContent = `${"★".repeat(Number(review.rating))} ${review.rating}/5`;
		const comment = document.createElement("p");
		comment.className = "mt-3 text-sm leading-6 text-circle";
		comment.textContent = review.comment;
		article.append(heading, rating, comment);
		return article;
	}));

	const related = (data.related || []).map(normalizeApiProduct);
	products = [product, ...related];
	renderProductGrid(related, document.querySelector("#related-products-grid"));
};

const initializeHomePage = async () => {
	const categoriesTarget = document.querySelector("#home-categories");
	const featuredTarget = document.querySelector("#home-featured");
	const promotionsTarget = document.querySelector("#home-promotions");
	const status = document.querySelector("#home-catalog-status");
	if (!featuredTarget) return;

	try {
		const [featuredResult, offersResult] = await Promise.all([
			window.DairaApi.get("products.php?featured=1&per_page=4"),
			window.DairaApi.get("products.php?offers=1&per_page=4"),
		]);
		const featured = featuredResult.products.map(normalizeApiProduct);
		const offers = offersResult.products.map(normalizeApiProduct);
		products = [...featured, ...offers];
		renderProductGrid(featured, featuredTarget);
		renderProductGrid(offers, promotionsTarget);
		document.querySelector("#home-promotions-empty").hidden = offers.length > 0;
		categoriesTarget.replaceChildren(...apiCategories.map((category) => {
			const link = document.createElement("a");
			link.className = "rounded-full border border-circle/30 px-4 py-2 text-sm font-semibold text-menu-text transition hover:border-primary hover:text-primary";
			link.href = `products.php?category=${encodeURIComponent(category.id)}`;
			link.textContent = category.name;
			return link;
		}));
	} catch (error) {
		if (status) status.textContent = "The product catalog could not be loaded. Please try again later.";
		document.querySelector("#home-promotions-empty").hidden = false;
		console.error("Unable to load homepage products:", error);
	}
};

const initializeStorefrontCatalog = async () => {
	try {
		apiCategories = await window.DairaApi.get("categories.php");
		if (document.querySelector("#product-grid")) initializeProductsPage();
		if (document.querySelector("#home-featured")) await initializeHomePage();
		if (document.querySelector("#product-detail")) {
			const productId = new URLSearchParams(window.location.search).get("id");
			if (!productId) {
				initializeProductDetailsPage(null);
				return;
			}
			const detail = await window.DairaApi.get(`products.php?id=${encodeURIComponent(productId)}`);
			initializeProductDetailsPage(detail);
		}
	} catch (error) {
		products = [];
		apiCategories = [];
		console.error("Unable to load the product catalog:", error);
		const status = document.querySelector("#product-status, #home-catalog-status");
		if (status) {
			status.textContent = "The product catalog could not be loaded. Please try again later.";
			status.classList.add("text-red-700");
		}
		if (document.querySelector("#product-detail")) initializeProductDetailsPage(null);
	}
};

if (isStorefrontPage) {
	initializeStorefrontCatalog();
} else {
	initializeProductsPage();
	initializeProductDetailsPage();
}
