
let customerUser = null;

const getAdminSession = () => {
	try {
		return JSON.parse(localStorage.getItem("mission-admin-session"));
	} catch {
		return null;
	}
};

const updateAuthNavbar = () => {
	const adminSession = getAdminSession();
	const isAdminLoggedIn = adminSession?.authenticated === true;
	const isCustomerLoggedIn = !isAdminLoggedIn && customerUser !== null;
	const isLoggedIn = isAdminLoggedIn || isCustomerLoggedIn;
	const fullName = isAdminLoggedIn
		? "Administrator"
		: customerUser?.name || "User";

	document.querySelectorAll("[data-auth-guest]").forEach((element) => {
		element.classList.toggle("hidden", isLoggedIn);
	});

	document.querySelectorAll("[data-auth-user]").forEach((element) => {
		element.classList.toggle("hidden", !isCustomerLoggedIn);
	});

	document.querySelectorAll("[data-auth-admin]").forEach((element) => {
		element.classList.toggle("hidden", !isAdminLoggedIn);
	});

	document.querySelectorAll("[data-customer-name]").forEach((element) => {
		element.textContent = `Hi, ${fullName}`;
	});

	document.querySelectorAll("[data-admin-name]").forEach((element) => {
		element.textContent = `Hi, ${fullName}`;
	});
};

const initializeAuthNavbar = () => {
	updateAuthNavbar();
	window.DairaApi?.get("me.php").then((user) => {
		customerUser = user;
		updateAuthNavbar();
	}).catch((error) => {
		customerUser = null;
		updateAuthNavbar();
		console.error("Unable to load customer session:", error);
	});

	const navbarRoot = document.querySelector("#navbar");
	if (!navbarRoot || navbarRoot.dataset.authBound === "true") return;

	navbarRoot.dataset.authBound = "true";
	window.addEventListener("storage", (event) => {
		if (event.key === "mission-admin-session") {
			updateAuthNavbar();
		}
	});

	navbarRoot.addEventListener("click", async (event) => {
		const logoutButton = event.target.closest("[data-logout]");
		if (logoutButton) {
			try {
				await window.DairaApi?.post("logout.php", {});
			} catch (error) {
				console.error("Customer logout failed:", error);
			}
			customerUser = null;
			updateAuthNavbar();

			const mobileMenu = document.querySelector("#mobile-menu");
			const menuToggle = document.querySelector("#menu-toggle");
			if (mobileMenu?.classList.contains("is-open")) {
				mobileMenu.classList.remove("is-open");
				mobileMenu.setAttribute("aria-hidden", "true");
				menuToggle?.setAttribute("aria-expanded", "false");
				menuToggle?.setAttribute("aria-label", "Open navigation menu");
				document.body.style.overflow = "";
			}

			window.lucide?.createIcons();
			return;
		}

		const adminLogoutButton = event.target.closest("[data-admin-logout]");
		if (!adminLogoutButton) return;

		localStorage.removeItem("mission-admin-session");
		updateAuthNavbar();
		const mobileMenu = document.querySelector("#mobile-menu");
		const menuToggle = document.querySelector("#menu-toggle");
		if (mobileMenu?.classList.contains("is-open")) {
			mobileMenu.classList.remove("is-open");
			mobileMenu.setAttribute("aria-hidden", "true");
			menuToggle?.setAttribute("aria-expanded", "false");
			menuToggle?.setAttribute("aria-label", "Open navigation menu");
			document.body.style.overflow = "";
		}

		window.lucide?.createIcons();
	});
};

const initializeNavbar = () => {
	const menuToggle = document.querySelector("#menu-toggle");
	const mobileMenu = document.querySelector("#mobile-menu");
	if (!menuToggle || !mobileMenu) return;

	const setMenuOpen = (open) => {
		mobileMenu.classList.toggle("is-open", open);
		mobileMenu.setAttribute("aria-hidden", String(!open));
		menuToggle.setAttribute("aria-expanded", String(open));
		menuToggle.setAttribute(
			"aria-label",
			open ? "Close navigation menu" : "Open navigation menu",
		);
		document.body.style.overflow = open ? "hidden" : "";
	};

	menuToggle.addEventListener("click", () => {
		setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
	});

	mobileMenu.querySelectorAll("[data-menu-close]").forEach((button) => {
		button.addEventListener("click", () => setMenuOpen(false));
	});

	mobileMenu.querySelectorAll("[data-menu-link]").forEach((link) => {
		link.addEventListener("click", () => setMenuOpen(false));
	});

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && mobileMenu.classList.contains("is-open")) {
			setMenuOpen(false);
		}
	});

	window.addEventListener("resize", () => {
		if (window.matchMedia("(min-width: 1024px)").matches) {
			setMenuOpen(false);
		}
	});

	const currentPage = window.location.pathname.split("/").pop() || "index.php";
	document.querySelectorAll("[data-nav-page]").forEach((link) => {
		const targetPage = link.dataset.navPage;
		const isCurrentPage = targetPage === currentPage;
		link.classList.toggle("nav-link-active", isCurrentPage);
		if (isCurrentPage) link.setAttribute("aria-current", "page");
		else link.removeAttribute("aria-current");
	});
};

const initializeHeroSlider = () => {
	const heroSlides = [...document.querySelectorAll("[data-hero-slide]")];
	if (!heroSlides.length) return;

	let activeHeroIndex = 0;
	let heroTimer;

	const showHeroSlide = (index) => {
		activeHeroIndex = (index + heroSlides.length) % heroSlides.length;

		heroSlides.forEach((slide, slideIndex) => {
			const isActive = slideIndex === activeHeroIndex;
			slide.classList.toggle("is-active", isActive);
			slide.setAttribute("aria-hidden", String(!isActive));
		});

	};

	const restartHeroTimer = () => {
		window.clearInterval(heroTimer);
		if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			heroTimer = window.setInterval(() => showHeroSlide(activeHeroIndex + 1), 6500);
		}
	};

	document.querySelector(".hero-arrow-prev")?.addEventListener("click", () => {
		showHeroSlide(activeHeroIndex - 1);
		restartHeroTimer();
	});

	document.querySelector(".hero-arrow-next")?.addEventListener("click", () => {
		showHeroSlide(activeHeroIndex + 1);
		restartHeroTimer();
	});

	document.querySelector(".hero-slider")?.addEventListener("mouseenter", () => {
		window.clearInterval(heroTimer);
	});

	document.querySelector(".hero-slider")?.addEventListener("mouseleave", restartHeroTimer);
	restartHeroTimer();
};

const initializeStatistics = () => {
	const statisticItems = [...document.querySelectorAll("[data-count]")];
	if (!statisticItems.length) return;

	const animateStatistics = () => {
		const duration = 1100;
		const startTime = performance.now();

		const update = (now) => {
			const progress = Math.min((now - startTime) / duration, 1);
			const eased = 1 - (1 - progress) ** 3;

			statisticItems.forEach((item) => {
				const target = Number(item.dataset.count);
				item.textContent = `${Math.floor(target * eased)}+`;
			});

			if (progress < 1) requestAnimationFrame(update);
		};

		requestAnimationFrame(update);
	};

	if ("IntersectionObserver" in window) {
		const statsObserver = new IntersectionObserver((entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				animateStatistics();
				statsObserver.disconnect();
			}
		}, { threshold: 0.35 });

		const statsSection = document.querySelector("#statistics");
		if (statsSection) statsObserver.observe(statsSection);
	} else {
		statisticItems.forEach((item) => {
			item.textContent = `${item.dataset.count}+`;
		});
	}
};

const initializeContactForm = () => {
	const contactForm = document.querySelector("#contact-form");
	const contactStatus = document.querySelector("#contact-status");
	if (!contactForm || !contactStatus) return;

	contactForm.addEventListener("submit", (event) => {
		event.preventDefault();
		contactStatus.textContent = "";

		if (!contactForm.reportValidity()) return;

		contactStatus.textContent = "Thanks for reaching out. This demo form does not send data.";
		contactStatus.classList.add("text-primary");
		contactForm.reset();
	});
};

const initializeSharedLayout = () => {
	initializeNavbar();
	initializeAuthNavbar();

	const navbar = document.querySelector("#navbar > header, header[aria-label='Main navigation']");
	if (navbar) {
		const updateNavbarHeight = () => {
			document.documentElement.style.setProperty(
				"--navbar-height",
				`${navbar.offsetHeight}px`,
			);
		};

		updateNavbarHeight();
		window.addEventListener("resize", updateNavbarHeight);
	}

	window.DairaCart?.updateNavbarCount();
	window.lucide?.createIcons();

	const copyrightYear = document.querySelector("#copyright-year");
	if (copyrightYear) {
		copyrightYear.textContent = String(new Date().getFullYear());
	}

	initializeHeroSlider();
	initializeStatistics();
	initializeContactForm();
};

initializeSharedLayout();
