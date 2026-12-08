# JALGALL — Practice task №5 (JavaScript)

Rental apartments website for Almaty, built with Bootstrap 5.3 and Bootstrap Icons.
Practice 5 adds interactive pages with JavaScript.

## Where each task is

| Task | Page | JavaScript |
|---|---|---|
| 1. Registration + validation | `register.html` (new) | `js/register.js` |
| 2. All tags of a page in the console | `apartments-rent.html` (Listings) | `js/listings-tags.js` |
| 3. Update the page with a button (`innerHTML`) | `index.html` (Home) | `js/home-update.js` |
| 4. Change fonts, colors, images | `about.html` | `js/about-styles.js` |
| 5. Save / show / clear profile in localStorage | `register.html` | `js/register.js` |
| 6. Users from REST API (`fetch`, `async/await`) | `users.html` (new) | `js/users.js`, `js/kz-users.js` |
| 7. Post by ID, errors, save in localStorage | `posts.html` (new) | `js/posts.js` |

Every line of JavaScript has a comment (in Russian) that explains what it does.

### Extra
- The photo is visible during registration and in the saved profile
  (it is made smaller to 200×200 px with `<canvas>` so it fits in localStorage).
- Every registered user is added to the list `jalgallUsers` in localStorage
  and is shown on the **Users** page, with the photo.
- Users from the API get Kazakh names, phone numbers and real Almaty streets
  written in Latin letters (`js/kz-users.js`). The data still comes from `fetch()`,
  and `localizeUser()` replaces the fields by the user's `id`.

## How to run

Users and Posts load data from the internet, so open the site through a local server,
not by double-clicking the file:

- **IntelliJ IDEA / WebStorm:** open `index.html`, then click the browser icon
  in the top-right corner of the editor (the built-in server opens the page).
- **VS Code:** install the "Live Server" extension → right-click `index.html` → *Open with Live Server*.

## How to add this folder to the project and commit to GitHub (IntelliJ IDEA)

1. Copy the folder `Task5_JALGALL_JavaScript` into your local `JALGALL` repository
   (next to `Task3_JALGALL_Bootstrap_v3`).
2. Open the `JALGALL` folder in IntelliJ IDEA: *File → Open…*
3. Open the **Commit** tool window (`Ctrl+K`). The new files are under *Unversioned Files* —
   tick them (the whole `Task5_JALGALL_JavaScript` folder).
4. Write a message, for example `Practice task 5: JavaScript interactive pages`.
5. Click **Commit and Push…** → **Push**.

The same in the terminal:

```
git add Task5_JALGALL_JavaScript
git commit -m "Practice task 5: JavaScript interactive pages"
git push
```

## Folder structure

```
Task5_JALGALL_JavaScript/
├── index.html            Home (Task 3)
├── apartments-rent.html  Listings (Task 2)
├── apartment-detail.html
├── about.html            About (Task 4)
├── contact.html
├── task4.html            Practice 4
├── register.html         Registration (Task 1, 5)
├── users.html            Users (Task 6)
├── posts.html            Posts (Task 7)
├── favicon.ico
├── img/
└── js/
    ├── register.js
    ├── listings-tags.js
    ├── home-update.js
    ├── about-styles.js
    ├── kz-users.js
    ├── users.js
    └── posts.js
```
