# ULAB Club Membership Portal

A visitable static web portal for ULAB student club registration, login, and membership management, along with the original PHP/MySQL backend files.

## Static Website (GitHub Pages Ready)
- `index.html` — Home page with campus photo slideshow, club directory, and membership status
- `register.html` — Student account creation & club selection (supports `?club=1|2|3`)
- `login.html` — Student login
- `dashboard.html` — Profile and active club membership dashboard
- `assets/styles.css` & `assets/app.js` — Responsive styling and client-side state (`localStorage`)

## PHP / MySQL Backend (Optional Local Server)
- `schema.sql` & `seed.sql` — MySQL database schema and initial clubs
- `config.php` & `database.php` — Database connection and session helpers
- `public/` — PHP server-rendered pages
