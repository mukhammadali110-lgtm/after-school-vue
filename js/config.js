// config.js - where the Express back end lives.
// When I open the page on my own computer (localhost) it talks to the
// server running on port 3000. On GitHub Pages it talks to Render.
const API_BASE =
  location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    ? 'http://localhost:3000'
    : 'https://m00985921-after-school.onrender.com'
