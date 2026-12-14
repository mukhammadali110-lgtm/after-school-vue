// regex checks for the form

// name: letters only (spaces between words ok)
function isValidName(name) {
  return /^[A-Za-z]+( [A-Za-z]+)*$/.test(name.trim())
}

// phone: numbers only
function isValidPhone(phone) {
  return /^[0-9]+$/.test(phone.trim())
}
