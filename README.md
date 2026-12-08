# Afterbell – Vue.js front end (CST3144)

A Vue 3 app where students and parents book after-school classes. It talks to the Express.js REST API on Render.

- Live app (GitHub Pages): https://mukhammadali110-lgtm.github.io/after-school-vue/
- Back end: https://m00985921-after-school.onrender.com/lessons

## How it is built

- **Vue 3 from a script tag** (`vendor/vue.global.prod.js`), no build step, so it runs straight from GitHub Pages.
- **Rubik** font (Google Fonts link) and **Font Awesome** icons (cdnjs link) in `index.html`.
- **fetch with promises only** (`js/api.js`). No axios, no XMLHttpRequest.

| File | What it does |
|---|---|
| `index.html` | The page: lessons page, cart page and checkout form (Vue template) |
| `js/config.js` | `API_BASE`: `http://localhost:3000` on my computer, the Render URL on GitHub Pages |
| `js/api.js` | One function per REST route: GET lessons, search, teachers, POST order, PUT lesson |
| `js/validation.js` | Regular expressions: first name and surname letters only, email format, phone numbers only (length per country) |
| `js/countries.js` | Country calling codes for the phone picker; guesses the country from the device time zone and switches when a number is typed with + or 00 |
| `js/app.js` | The Vue app: data, computed values, methods |
| `css/*.css` | Styles (colours, layout, lesson cards, cart) |

## Where each marking point is

| Requirement | Where |
|---|---|
| Lesson list with `v-for` | `index.html`, `<article class="lesson" v-for="lesson in sortedLessons">` |
| Subject, location, price, spaces, Font Awesome icon | each card; the icon name (`lesson.icon`) and star `rating` come from the database |
| Sort by subject / location / price / spaces, asc or desc | radio buttons in the left column; `sortBy`, `sortOrder` and the `sortedLessons` computed value |
| Add to cart (always visible, disabled at 0, one click = one space) | `addToCart()` with `v-on:click`; `:disabled="lesson.space === 0"` |
| Cart button enabled after one item; toggles the two pages | `toggleCart()`, `cartButtonEnabled` |
| Remove from cart puts the space back | `removeFromCart()` |
| Checkout on the cart page, disabled until first name, surname, email and phone are valid | `canCheckout`, `isValidName` (used for both names), `isValidEmail`, `isValidPhone` |
| Confirmation message | the "Order submitted" panel (`confirmation`) |
| GET lessons / POST order / PUT spaces | `fetchLessons`, `saveOrder`, `updateLesson` in `js/api.js`, called in `loadLessons()` and `checkout()` |
| Search on the server | `runSearch()` calls `GET /search?q=` (as you type, 300 ms after the last key) |
| Teachers | the Teacher radio buttons call `GET /teachers/:id/lessons` |

## Run it locally

1. Start the back end on port 3000 (see the Express app README).
2. In this folder: `python3 -m http.server 5500`, then open http://localhost:5500.

Note: Render's free plan sleeps when idle, so the first load on GitHub Pages can take up to a minute; the page says so while it waits.
