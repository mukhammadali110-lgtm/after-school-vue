// validation.js - checks for the checkout form, using regular expressions.

// Name: letters only (spaces between words are allowed, e.g. "Mary Ann").
function isValidName(name) {
  return /^[A-Za-z]+( [A-Za-z]+)*$/.test(name.trim())
}

// Phone: numbers only (digits 0 to 9, at least one).
function isValidPhone(phone) {
  return /^[0-9]+$/.test(phone.trim())
}
