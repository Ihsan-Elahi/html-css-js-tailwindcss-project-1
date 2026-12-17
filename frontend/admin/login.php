<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0e2207" />
    <title>Admin Login | Mission Fertilizers</title>
    <link rel="icon" href="../assets/images/favicon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="../js/tailwind-config.js"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <link rel="stylesheet" href="../css/style.css?v=2" />
    <link rel="stylesheet" href="./admin.css" />
  </head>
  <body class="font-body antialiased">
    <main class="admin-login-page">
      <section class="admin-login-card" aria-labelledby="admin-login-title">
        <a class="admin-login-brand" href="../index.php">
          <img src="../assets/images/mission-logo.png" alt="" />
          <span>Mission Fertilizers</span>
        </a>
        <p class="admin-eyebrow">Administration</p>
        <h1 id="admin-login-title">Admin sign in</h1>
        <p class="admin-muted">Sign in to manage the storefront demo.</p>

        <!-- <div class="admin-demo-notice" role="note">
          <strong>Frontend demo credentials</strong>
          <span>Email: admin@mission.local</span>
          <span>Password: admin123</span>
          <small>This browser-only login is not secure and is not production authentication.</small>
        </div> -->

        <form id="admin-login-form" class="admin-form-stack">
          <label class="admin-field">
            <span>Email address</span>
            <input id="admin-email" name="email" type="email" autocomplete="username" required />
          </label>
          <label class="admin-field">
            <span>Password</span>
            <input id="admin-password" name="password" type="password" autocomplete="current-password" required />
          </label>
          <p id="admin-login-message" class="admin-form-message" role="status" aria-live="polite"></p>
          <button class="admin-button admin-button-primary admin-button-wide" type="submit">
            <i data-lucide="log-in" aria-hidden="true"></i>
            Sign in to admin
          </button>
        </form>
        <a class="admin-back-link" href="../index.php">← Back to storefront</a>
      </section>
    </main>
    <script src="./admin-login.js" defer></script>
  </body>
</html>
