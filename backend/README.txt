Mission Fertilizers PHP Admin
=============================

Requirements
------------
- XAMPP with Apache, MySQL/MariaDB, and PHP 8.1 or later.
- PHP extensions PDO MySQL, Fileinfo, Mbstring, and GD (GD is optional; image
  resizing is skipped when it is unavailable).

Install on XAMPP
----------------
1. Copy the complete project-10 folder into C:\xampp\htdocs\project-10.
2. Start Apache and MySQL from the XAMPP Control Panel.
3. Open http://localhost/phpmyadmin/ and import backend/database.sql.
   The script creates the ecommerce_admin database and sample records.
4. Ensure backend/uploads is writable by Apache. Keep its .htaccess file.
5. If uploads larger than 2 MB are needed, adjust upload_max_filesize and
   post_max_size in C:\xampp\php\php.ini to at least 6M, then restart Apache.
6. Copy the needed values from backend/.env.example into backend/.env.
   The local defaults already match XAMPP; set FRONTEND_URL to the exact
   frontend origin used by your local web server.
7. Open http://localhost/project-10/backend/login.php.

The API is available under http://localhost/project-10/backend/api/. For local
development, serve frontend/ at http://localhost:5500 (for example with
VS Code Live Server) and keep FRONTEND_URL=http://localhost:5500 in
backend/.env. Use localhost rather than 127.0.0.1 so SameSite=Lax session
cookies can be sent between the frontend and backend. If the frontend server
uses another origin, set FRONTEND_URL to that exact origin and update
frontend/js/config.js so API_BASE points to the API URL.

The database connection defaults to host 127.0.0.1, database ecommerce_admin,
username root, and an empty password, matching a default local XAMPP install.
For deployment, change DB_HOST, DB_NAME, DB_USER, DB_PASSWORD, FRONTEND_URL,
and APP_ENV in backend/.env. Keep backend/.env private and do not use the
default database credentials on a public server.

Sample admin login
------------------
Username: admin
Email: admin@shop.com
Mobile: 03001234567
Password: admin123

The sample admin password is stored as a password_hash() bcrypt hash.
Change it after the first login from Admin profile.
