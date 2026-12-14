// api address
// localhost when testing, render on github pages
const API_BASE =
  location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    ? 'http://localhost:3000'
    : 'https://m00985921-after-school.onrender.com'
