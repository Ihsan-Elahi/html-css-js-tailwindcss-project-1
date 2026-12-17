Mission Fertilizers PHP Admin
=============================

Requirements
------------
- XAMPP with Apache, MySQL/MariaDB, and PHP 8.1 or later.
- PHP extensions PDO MySQL, cURL, Fileinfo, Mbstring, and GD (GD is optional;
   image resizing is skipped when it is unavailable).

Install on XAMPP
----------------
1. Copy the complete project-10 folder into C:\xampp\htdocs\project-10.
2. Start Apache and MySQL from the XAMPP Control Panel.
3. Open http://localhost/phpmyadmin/ and import backend/database.sql.
   The script creates the ecommerce_admin database and sample records.
4. Import backend/database_update.sql after database.sql. It adds catalog
   variants/specifications and customer account/OTP schema.
5. Ensure backend/uploads is writable by Apache. Keep its .htaccess file.
6. If uploads larger than 2 MB are needed, adjust upload_max_filesize and
   post_max_size in C:\xampp\php\php.ini to at least 6M, then restart Apache.
7. Copy the needed values from backend/.env.example into backend/.env.
   For the XAMPP storefront URL below, set FRONTEND_URL=http://localhost.
8. Open http://localhost/project-10/backend/login.php.

The storefront and API share the Apache origin at
http://localhost/project-10/frontend/index.php. The API is available under
http://localhost/project-10/backend/api/. frontend/js/config.js derives the API
host from the current origin; change that file only when deploying elsewhere.

Customer email (Resend)
-----------------------
Set RESEND_API_KEY in backend/.env. MAIL_FROM defaults to
onboarding@resend.dev. The key is used only by PHP cURL in backend/mail.php and
must never be added to frontend JavaScript. No Composer mail package, SMTP, or
Mailtrap configuration is used.

Until a sending domain is verified in Resend, its free-tier onboarding sender
can deliver only to the Resend account owner's email address. For local signup,
email-verification, and password-reset tests, enter that exact account-owner
address. Verify a domain in Resend before testing delivery to other recipients.

The database connection defaults to host 127.0.0.1, database ecommerce_admin,
username root, and an empty password, matching a default local XAMPP install.
For deployment, change DB_HOST, DB_NAME, DB_USER, DB_PASSWORD, FRONTEND_URL,
RESEND_API_KEY, MAIL_FROM, and APP_ENV in backend/.env. Keep backend/.env private and do not use the
default database credentials on a public server.

Sample admin login
------------------
Username: admin
Email: admin@shop.com
Mobile: 03001234567
Password: admin123

The sample admin password is stored as a password_hash() bcrypt hash.
Change it after the first login from Admin profile.
