// all the fetch requests to the api

// turn the response into json or throw an error
function readJson(response) {
  return response.json().then((data) => {
    if (!response.ok) {
      // server sends { error }
      throw new Error(data.error || 'Request failed (' + response.status + ')')
    }
    return data
  })
}

// GET all lessons
function fetchLessons() {
  return fetch(API_BASE + '/lessons').then(readJson)
}

// search lessons on the server
function searchLessons(text) {
  return fetch(API_BASE + '/search?q=' + encodeURIComponent(text)).then(readJson)
}

// GET all teachers
function fetchTeachers() {
  return fetch(API_BASE + '/teachers').then(readJson)
}

// GET one teacher's lessons
function fetchTeacherLessons(teacherId) {
  return fetch(API_BASE + '/teachers/' + teacherId + '/lessons').then(readJson)
}

// POST new order
function saveOrder(order) {
  return fetch(API_BASE + '/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order)
  }).then(readJson)
}

// PUT update a lesson
function updateLesson(lessonId, changes) {
  return fetch(API_BASE + '/lessons/' + lessonId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes)
  }).then(readJson)
}
