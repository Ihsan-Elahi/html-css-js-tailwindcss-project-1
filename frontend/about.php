<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Learn about Mission Fertilizers — trusted agricultural partners for fertilizers, seeds, and crop protection.">
  <title>Mission Fertilizers | About</title>
  <link rel="icon" href="./assets/images/favicon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Amatic+SC:wght@400;700&family=DM+Sans:wght@400;500;600;700&family=Great+Vibes&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="./js/tailwind-config.js"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <link rel="stylesheet" href="./css/style.css?v=2">
</head>
<body class="font-body antialiased">
  <div id="navbar"><?php require __DIR__ . '/components/navbar.php'; ?></div>
  <main id="page-content" class="min-w-0">
    <header class="bg-overlay px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div class="mx-auto max-w-[1440px]">
        <nav class="mb-3 text-sm text-circle" aria-label="Breadcrumb">
          <a class="hover:text-primary" href="index.php">Home</a>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">About</span>
        </nav>
        <p class="mb-2 text-sm font-semibold text-primary">About Mission Fertilizers</p>
        <h1 class="font-display text-5xl font-bold uppercase leading-none text-menu-text sm:text-6xl">Growing Better Together</h1>
      </div>
    </header>

    <section class="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div class="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div class="min-w-0">
          <h2 class="font-display text-4xl font-bold uppercase leading-tight text-menu-text sm:text-5xl">Your trusted agricultural partner</h2>
          <p class="mt-5 max-w-xl text-base leading-8 text-circle sm:text-lg">
            Mission Fertilizers provides farmers with dependable fertilizers, certified seeds,
            and crop protection solutions that improve productivity while supporting sustainable farming practices.
          </p>
          <ul class="mt-6 space-y-3 text-base font-bold text-menu-text sm:text-lg">
            <li class="flex items-center gap-3"><span class="check-mark">✓</span>Premium agricultural products</li>
            <li class="flex items-center gap-3"><span class="check-mark">✓</span>Certified quality standards</li>
            <li class="flex items-center gap-3"><span class="check-mark">✓</span>Practical agronomic guidance</li>
          </ul>
          <div class="mt-8 flex flex-wrap gap-3">
            <a class="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-menu-text" href="products.php">
              <i data-lucide="shopping-bag" class="h-4 w-4" aria-hidden="true"></i>
              Browse Products
            </a>
            <a class="inline-flex items-center gap-2 rounded-md border border-circle/30 px-5 py-3 text-sm font-semibold text-menu-text transition hover:border-primary hover:text-primary" href="contact.php">
              <i data-lucide="mail" class="h-4 w-4" aria-hidden="true"></i>
              Contact Us
            </a>
          </div>
        </div>
        <div class="min-w-0 overflow-hidden rounded-lg">
          <img
            class="aspect-[4/3] w-full object-cover"
            src="https://images.unsplash.com/photo-1602867741746-6df80f40b3f6?q=80&w=1100&auto=format&fit=crop"
            alt="Healthy crops growing in a cultivated field"
            loading="lazy"
          >
        </div>
      </div>
    </section>
  </main>
  <div id="footer"><?php require __DIR__ . '/components/footer.php'; ?></div>
  <script src="./js/cart.js" defer></script>
  <script src="./js/config.js" defer></script>
  <script src="./js/api.js" defer></script>
  <script src="./js/main.js" defer></script>
</body>
</html>
