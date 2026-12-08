// validation.js - checks for the checkout form, using regular expressions.

// First name or surname: letters only. One space between words is allowed ("Mary Ann", "Van Dyke").
function isValidName(name) {
  return /^[A-Za-z]+( [A-Za-z]+)*$/.test(name.trim())
}

// Email: something@something.ending, no spaces.
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email.trim())
}

// Phone: numbers only, and as many digits as the chosen country uses.
// `number` is the local part (without the country code).
function isValidPhone(number, country) {
  if (!/^[0-9]+$/.test(number)) return false
  return number.length >= country.min && number.length <= country.max
}
