# JALGALL — Apartment Rental Website (Final Project, FWT 2026, topic 12)

Our Practice 5 website (all 9 pages, same design) connected to a real server:
**PHP + MySQL**, registration into the database and a **full admin panel** with login and CRUD for all 6 tables.

**Stack:** HTML5 · Bootstrap 5.3 · own CSS (Grid, Flexbox, media queries) · JavaScript (fetch = AJAX)
· **PHP 8.5** · **MySQL (MariaDB) through PDO** · **XAMPP + phpMyAdmin**
· public APIs: ExchangeRate-API (prices in $ € ₽), JSONPlaceholder (Users, Posts).

## How to run (XAMPP)
1. Put the project into `C:\xampp\htdocs` — for example clone the repository to `C:\xampp\htdocs\JALGALL`.
2. XAMPP Control Panel → **Apache → Start** and **MySQL → Start**.
3. Open http://localhost/JALGALL/FinalProject_JALGALL_PHP/

On the first request `api/db.php` creates the database **`jalgall`**, the 6 tables
(`database/schema.sql`) and the demo data (`database/sample-data.sql`, only into an empty database).
Open http://localhost/phpmyadmin to see the tables; **Designer** shows the FOREIGN KEY links.

| Demo account | Login | Password |
|---|---|---|
| Admin panel (`admin.html`) | `admin` | `admin123` |
| Users (for "Request a tour") | `aigerim@mail.kz`, `nurlan@mail.kz` | `demo1234` |

MySQL settings are at the top of `api/db.php` (XAMPP default: user `root`, empty password).
To reset the data: phpMyAdmin → database `jalgall` → Operations → **Drop the database**, then reload the site.
If you still have the database from an older version of the project, the site asks you to drop it the same way.

## Pages (same as Practice 5) and where the data comes from
| Page | What it does now |
|---|---|
| `index.html` Home | search form → Listings; "Recently listed" = 3 newest apartments from MySQL; special offers (Task 3) |
| `apartments-rent.html` Listings | filters (budget, bedrooms, neighborhoods, amenities) → `api/apartments.php`. **CSS Grid, Flexbox, media queries** in `css/listings.css` |
| `apartment-detail.html?id=1` | apartment from MySQL, prices in $ € ₽ (ExchangeRate-API), **Request a tour** → table `bookings` |
| `about.html` | Task 1: change font, colors, image |
| `contact.html` | inquiry form → table `messages` |
| `task4.html` New Task | Task 4 (unchanged) |
| `register.html` | registration with photo → table `users` (password as hash, photo in `uploads/`) |
| `users.html` | registered users from MySQL + Task 6 users from JSONPlaceholder |
| `posts.html` | posts from JSONPlaceholder |
| `admin.html` | **Admin panel**: login, statistics, create / edit / delete / search in all 6 tables |

## Project structure
```
*.html     the 9 Practice 5 pages + admin.html
css/       listings.css (responsive Listings page: Grid, Flexbox, media queries)
js/        one script per page + common.js (api(), escapeHtml, apartment card)
api/       PHP server: one file per resource, answers JSON
  db.php             PDO connection to MySQL, creates the DB, send()/sendError(), requireAdmin()
  apartments.php     GET list with filters / GET ?id=
  neighborhoods.php  GET
  users.php          GET (public list, no email) / POST registration
  bookings.php       POST "Request a tour" (only for registered users)
  messages.php       POST contact form
  login.php          POST login / GET who is logged in / DELETE logout (PHP session)
  admin.php          GET/POST/PUT/DELETE ?table=…&id=… — CRUD for 6 tables, ?stats=1
database/  schema.sql, sample-data.sql, .htaccess (closes the folder for the browser)
uploads/   user photos (created automatically, not in git)
tests/     api_test.php — 29 automated API tests
docs/      presentation (.pptx) and guides
```

## Database (6 tables, InnoDB, utf8mb4)
`neighborhoods` ← `apartments` ← `bookings` → `users`; `messages` → `apartments` (optional); `admins`.

## Tests
MySQL must be running. From the project folder:
```
C:\xampp\php\php.exe tests/api_test.php
```
The script creates a separate database `jalgall_test`, starts its own PHP server on port 8099,
checks 29 cases (filters, 404, registration rules, photo upload, unique email, password hash,
tour rules, contact form, admin login, CRUD, FOREIGN KEY, unknown table) and drops the test database at the end.

## Security
- All SQL uses PDO prepared statements with `?` — protection from SQL injection.
- Text from the database is escaped in JS (`escapeHtml`) — protection from XSS.
- Passwords: `password_hash()` (bcrypt with salt), checked with `password_verify()`, never sent to the browser.
- Admin API works only after login (`$_SESSION`), otherwise 401; only whitelisted tables and columns.
- Validation twice: in JavaScript and again in PHP; MySQL strict mode rejects wrong values.
- Photo: only jpeg/png/gif/webp, max 1 MB, saved under a generated file name.
- InnoDB FOREIGN KEY — an apartment with bookings cannot be deleted.

## Known limitations
- Users can register but there is no user login page yet (only admins log in).
- XAMPP MySQL user `root` has no password — fine on a local computer, not on a real server.
