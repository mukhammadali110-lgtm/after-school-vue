// validation.js - checks for the checkout form, using regular expressions.

// Name: letters only. One space between words is allowed ("Jane Doe").
function isValidName(name) {
  return /^[A-Za-z]+( [A-Za-z]+)*$/.test(name.trim())
}

// Phone: numbers only, between 7 and 15 digits.
function isValidPhone(phone) {
  return /^[0-9]{7,15}$/.test(phone.trim())
}
