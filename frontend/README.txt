Daira Storefront

Storefront pages use PHP includes and load the customer product catalog from the
PHP API. CSS, JavaScript, and images remain in their separate asset folders.
Tailwind CSS, Google Fonts, icons, and remote product photography require internet
access.

XAMPP setup
-----------
1. Copy the project folder into C:\xampp\htdocs\project-10.
2. Start Apache and MySQL from the XAMPP Control Panel.
3. Import backend/database.sql into phpMyAdmin.
4. Import backend/database_update.sql after the initial schema is installed. It adds
   catalog variants/specifications, customer accounts/OTP tables, promo codes, and
   order fulfillment fields.
5. Configure backend/.env with the local MySQL connection settings.
6. Open http://localhost/project-10/frontend/index.php.

The storefront API URL is configured in frontend/js/config.js. The PHP backend
admin panel remains available at http://localhost/project-10/backend/login.php.

Phase 4 cart and checkout
-------------------------
Cart items are stored locally as product ID, variant ID, and quantity only.
The server refreshes current prices and stock through backend/api/cart_validate.php.
Promo codes WELCOME10 and SAVE500 are sample database records. Checkout requires
a logged-in customer and creates a Cash-on-delivery order in a database transaction.
The server re-reads prices and stock, applies promo discounts, inserts order items,
decreases stock, and returns the order number. Admins can set tracking number and
estimated delivery date on backend/orders.php.

Customer verification and password reset use the Resend HTTP API. Set
RESEND_API_KEY in backend/.env; MAIL_FROM defaults to onboarding@resend.dev.
Until you verify a sending domain with Resend, the free-tier sender can deliver
only to the Resend account owner's email. Use that address in signup and password
reset tests. Never put the Resend key in frontend JavaScript.

The separate frontend/admin pages are still a browser-only demo which stores its
own administrative state in localStorage. They are not the PHP admin panel and
must not be used for real authentication or protected data.
