// api.js - every call to the REST API, all with fetch() and promises.
// Each function returns a promise. The Vue app calls .then() on it.

// Shared helper: turn a fetch response into JSON, or throw a readable error.
function readJson(response) {
  return response.json().then((data) => {
    if (!response.ok) {
      // The server sends { error: "..." } when something is wrong.
      throw new Error(data.error || 'Request failed (' + response.status + ')')
    }
    return data
  })
}

// GET /lessons - all the lessons.
function fetchLessons() {
  return fetch(API_BASE + '/lessons').then(readJson)
}

// GET /search?q=... - the server searches topic, location, price and space.
function searchLessons(text) {
  return fetch(API_BASE + '/search?q=' + encodeURIComponent(text)).then(readJson)
}

// GET /teachers - every teacher with the ids of the lessons they teach.
function fetchTeachers() {
  return fetch(API_BASE + '/teachers').then(readJson)
}

// GET /teachers/:id/lessons - one teacher and their lessons.
function fetchTeacherLessons(teacherId) {
  return fetch(API_BASE + '/teachers/' + teacherId + '/lessons').then(readJson)
}

// POST /orders - save a new order. order = { name, phone, items: [...] }
function saveOrder(order) {
  return fetch(API_BASE + '/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order)
  }).then(readJson)
}

// PUT /lessons/:id - set any lesson fields, e.g. { space: 3 }.
function updateLesson(lessonId, changes) {
  return fetch(API_BASE + '/lessons/' + lessonId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes)
  }).then(readJson)
}
