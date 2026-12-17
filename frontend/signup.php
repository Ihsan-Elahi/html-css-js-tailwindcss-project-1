<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Daira Demo | Sign Up</title>
    <link rel="icon" href="./assets/images/favicon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Amatic+SC:wght@400;700&family=DM+Sans:wght@400;500;600;700&family=Great+Vibes&display=swap"
      rel="stylesheet"
    />
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="./js/tailwind-config.js"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <link rel="stylesheet" href="./css/style.css?v=2" />
  </head>
  <body>
    <div id="navbar"><?php require __DIR__ . '/components/navbar.php'; ?></div>
    <main id="page-content" data-account-page="signup"></main>
    <div id="footer"><?php require __DIR__ . '/components/footer.php'; ?></div>
    <script src="./js/config.js" defer></script>
    <script src="./js/api.js" defer></script>
    <script src="./js/account.js" defer></script>
    <script src="./js/cart.js" defer></script>
    <script src="./js/main.js" defer></script>
  </body>
</html>
