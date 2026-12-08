// app.js - the Vue 3 app for the Afterbell after-school lessons shop.
// Uses the global Vue build (vendor/vue.global.prod.js), so there is no build step.
// API_BASE comes from config.js; the fetch functions come from api.js;
// isValidName / isValidPhone come from validation.js.

const { createApp } = Vue

createApp({
  // ---------------------------------------------------------------------------
  // data: everything the page shows or remembers
  // ---------------------------------------------------------------------------
  data() {
    return {
      page: 'lessons', // which page is showing: 'lessons' or 'cart'

      lessons: [], // all lessons from GET /lessons (space goes down as we add to cart)
      teachers: [], // all teachers from GET /teachers
      cart: [], // one lesson id per place in the cart, e.g. ['id1', 'id1', 'id2']

      status: 'loading', // 'loading', 'ready' or 'error'
      loadError: '',
      slowServer: false, // true when the free Render server is still waking up

      // Sorting
      sortBy: 'topic', // 'topic', 'location', 'price' or 'space'
      sortOrder: 'asc', // 'asc' or 'desc'
      sortOptions: [
        { value: 'topic', label: 'Subject' },
        { value: 'location', label: 'Location' },
        { value: 'price', label: 'Price' },
        { value: 'space', label: 'Space' }
      ],

      // Search (done on the server)
      searchText: '',
      searchIds: null, // null = no search; otherwise the ids the server returned
      searching: false,
      searchError: '',
      searchTimer: null,

      // Teacher filter
      teacherId: '', // '' = all teachers
      teacherLessonIds: null, // ids of the chosen teacher's lessons

      // Checkout form
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      country: guessCountry(), // calling code, guessed from the device time zone
      countries: COUNTRIES,
      touched: { firstName: false, lastName: false, email: false, phone: false }, // only show errors after typing
      submitting: false,
      orderError: '',
      confirmation: null, // filled in after a successful order

      bump: false // makes the cart count bounce when a lesson is added
    }
  },

  // ---------------------------------------------------------------------------
  // computed: values worked out from data, updated automatically
  // ---------------------------------------------------------------------------
  computed: {
    // Lessons after the search and teacher filters
    visibleLessons() {
      let list = this.lessons
      if (this.searchIds !== null) {
        list = list.filter((lesson) => this.searchIds.includes(lesson._id))
      }
      if (this.teacherLessonIds !== null) {
        list = list.filter((lesson) => this.teacherLessonIds.includes(lesson._id))
      }
      return list
    },

    // Visible lessons, sorted by the chosen attribute and order
    sortedLessons() {
      const key = this.sortBy
      const direction = this.sortOrder === 'asc' ? 1 : -1
      // [...list] makes a copy so we never reorder the original array
      return [...this.visibleLessons].sort((a, b) => {
        if (typeof a[key] === 'number') {
          return (a[key] - b[key]) * direction // price and space are numbers
        }
        return a[key].localeCompare(b[key]) * direction // topic and location are text
      })
    },

    // The words on the two order buttons depend on what we sort by
    orderLabels() {
      if (this.sortBy === 'price') return { asc: 'Lowest first', desc: 'Highest first' }
      if (this.sortBy === 'space') return { asc: 'Fewest first', desc: 'Most first' }
      return { asc: 'A to Z', desc: 'Z to A' }
    },

    chosenTeacher() {
      return this.teachers.find((t) => t._id === this.teacherId) || null
    },

    cartCount() {
      return this.cart.length
    },

    // Group the cart into one line per lesson: [{ lesson, qty }]
    cartLines() {
      const lines = []
      for (const id of this.cart) {
        let line = lines.find((l) => l.lesson._id === id)
        if (!line) {
          line = { lesson: this.lessonById(id), qty: 0 }
          lines.push(line)
        }
        line.qty++
      }
      return lines
    },

    cartTotal() {
      return this.cartLines.reduce((sum, line) => sum + line.lesson.price * line.qty, 0)
    },

    firstNameValid() {
      return isValidName(this.firstName)
    },
    lastNameValid() {
      return isValidName(this.lastName)
    },
    emailValid() {
      return isValidEmail(this.email)
    },
    chosenCountry() {
      return COUNTRIES.find((c) => c.iso === this.country) || COUNTRIES[0]
    },
    // The local number as the country expects it: a leading 0 is dropped
    // (050... becomes 50...), and a pasted country code is taken off.
    localNumber() {
      const c = this.chosenCountry
      let digits = this.phone
      if (digits.startsWith(c.dial) && digits.length - c.dial.length >= c.min && digits.length > c.max) {
        digits = digits.slice(c.dial.length)
      }
      if (digits.startsWith('0') && c.iso !== 'IT') {
        digits = digits.slice(1)
      }
      return digits
    },
    phoneValid() {
      return isValidPhone(this.localNumber, this.chosenCountry)
    },
    phoneRule() {
      const c = this.chosenCountry
      const count = c.min === c.max ? c.min : c.min + ' to ' + c.max
      return count + ' digits after +' + c.dial
    },

    // Checkout is only clickable when every field is valid
    canCheckout() {
      return this.firstNameValid && this.lastNameValid && this.emailValid && this.phoneValid && this.cartCount > 0 && !this.submitting
    },

    // The cart button works on the cart page, or on the lessons page once something is in the cart
    cartButtonEnabled() {
      return this.page === 'cart' || this.cartCount > 0
    }
  },

  // ---------------------------------------------------------------------------
  // watch: run code when a value changes
  // ---------------------------------------------------------------------------
  watch: {
    // Search as the user types, but wait 300 ms after the last key press
    searchText() {
      clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(this.runSearch, 300)
    },

    // Phone: tidy what is typed or pasted.
    // Spaces, dashes, dots and brackets are removed. If the number starts with
    // + or 00 and a country code (e.g. +44 or 0044), the country picker
    // switches to that country and the code is taken off the number.
    // Letters are left in, so the "numbers only" check can still show.
    phone(value) {
      const cleaned = value.replace(/[\s\-().]/g, '')
      if (/^(\+|00)/.test(cleaned)) {
        const rest = cleaned.replace(/^(\+|00)/, '')
        const match = countryFromTyped(rest)
        if (match) {
          this.country = match.iso
          this.phone = rest.slice(match.dial.length)
          return
        }
      }
      if (cleaned !== value) this.phone = cleaned
    }
  },

  // ---------------------------------------------------------------------------
  // methods: functions the page calls (mostly from v-on / @click)
  // ---------------------------------------------------------------------------
  methods: {
    // CSS class that gives each subject its own icon colour, e.g. 'subject-maths'
    subjectClass(lesson) {
      return 'subject-' + lesson.topic.toLowerCase()
    },

    // Which star to draw in position n (1 to 5) for a rating like 4.5
    starClass(rating, n) {
      if (rating >= n) return 'fa-solid fa-star' // full star
      if (rating >= n - 0.5) return 'fa-solid fa-star-half-stroke' // half star
      return 'fa-regular fa-star' // empty star
    },

    lessonById(id) {
      return this.lessons.find((lesson) => lesson._id === id)
    },

    teacherName(lesson) {
      const teacher = this.teachers.find((t) => t.lessonIDs.includes(lesson._id))
      return teacher ? teacher.firstName + ' ' + teacher.lastName : ''
    },

    initials(teacher) {
      return teacher.firstName[0] + teacher.lastName[0]
    },

    // How many seat dots to draw: at least 5, at most 10
    seatCount(lesson) {
      return Math.min(Math.max(lesson.space, 5), 10)
    },

    seatsLabel(lesson) {
      if (lesson.space === 0) return 'No spaces left'
      return lesson.space === 1 ? '1 space left' : lesson.space + ' spaces left'
    },

    formatPrice(value) {
      return 'AED ' + value.toLocaleString('en-US')
    },

    // GET the lessons and teachers when the page opens
    loadLessons() {
      this.status = 'loading'
      this.loadError = ''
      // Render's free plan sleeps; tell the user if the first answer is slow
      const slowTimer = setTimeout(() => {
        this.slowServer = true
      }, 3000)

      Promise.all([fetchLessons(), fetchTeachers()])
        .then(([lessons, teachers]) => {
          this.lessons = lessons
          this.teachers = teachers
          this.status = 'ready'
        })
        .catch((error) => {
          this.loadError = error.message
          this.status = 'error'
        })
        .finally(() => {
          clearTimeout(slowTimer)
          this.slowServer = false
        })
    },

    // Add one place: one click = one space taken from the lesson
    addToCart(lesson) {
      if (lesson.space <= 0) return // button is disabled, but double-check
      lesson.space--
      this.cart.push(lesson._id)
      // restart the bounce animation on the cart count
      this.bump = false
      this.$nextTick(() => {
        this.bump = true
      })
    },

    // Remove one place of a lesson: the space goes back to the lesson list
    removeFromCart(lessonId) {
      const index = this.cart.lastIndexOf(lessonId)
      if (index === -1) return
      this.cart.splice(index, 1)
      this.lessonById(lessonId).space++
    },

    // The one cart button switches between the two pages
    toggleCart() {
      if (!this.cartButtonEnabled) return
      if (this.page === 'lessons') {
        this.page = 'cart'
      } else {
        this.page = 'lessons'
        this.confirmation = null // hide the old confirmation next time
      }
      window.scrollTo({ top: 0 })
    },

    // Ask the server to search topic, location, price and space
    runSearch() {
      const text = this.searchText.trim()
      this.searchError = ''
      if (text === '') {
        this.searchIds = null // empty search = show everything
        return
      }
      this.searching = true
      searchLessons(text)
        .then((results) => {
          // ignore old answers if the user has typed something new since
          if (text === this.searchText.trim()) {
            this.searchIds = results.map((lesson) => lesson._id)
          }
        })
        .catch((error) => {
          this.searchError = error.message
        })
        .finally(() => {
          this.searching = false
        })
    },

    clearSearch() {
      this.searchText = ''
      this.searchIds = null
      this.$refs.search.focus()
    },

    // Show only the lessons one teacher teaches (GET /teachers/:id/lessons)
    chooseTeacher(id) {
      if (id === '' || id === this.teacherId) {
        this.teacherId = ''
        this.teacherLessonIds = null
        return
      }
      this.teacherId = id
      fetchTeacherLessons(id)
        .then((result) => {
          if (this.teacherId === id) {
            this.teacherLessonIds = result.lessons.map((lesson) => lesson._id)
          }
        })
        .catch(() => {
          this.teacherId = ''
          this.teacherLessonIds = null
        })
    },

    clearFilters() {
      this.searchText = ''
      this.searchIds = null
      this.chooseTeacher('')
    },

    // Checkout: POST the order, then PUT the new spaces for each lesson
    checkout() {
      this.touched = { firstName: true, lastName: true, email: true, phone: true }
      if (!this.canCheckout) return

      this.submitting = true
      this.orderError = ''

      const lines = this.cartLines // keep a copy before the cart is emptied
      const order = {
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        email: this.email.trim(),
        // digits only: country code + local number, e.g. 971501234567
        phone: this.chosenCountry.dial + this.localNumber,
        country: this.chosenCountry.iso,
        items: lines.map((line) => ({ lessonId: line.lesson._id, spaces: line.qty }))
      }

      saveOrder(order)
        .then((result) => {
          // The order is saved. Now set each lesson's spaces on the server
          // to the number left on this page (PUT can set any value).
          const updates = lines.map((line) =>
            updateLesson(line.lesson._id, { space: line.lesson.space })
          )
          return Promise.all(updates).then(() => result)
        })
        .then((result) => {
          this.confirmation = {
            name: order.firstName,
            orderId: result.orderId,
            places: this.cartCount,
            total: this.cartTotal,
            lines: lines.map((line) => ({ topic: line.lesson.topic, qty: line.qty }))
          }
          // Start fresh
          this.cart = []
          this.firstName = ''
          this.lastName = ''
          this.email = ''
          this.phone = ''
          this.touched = { firstName: false, lastName: false, email: false, phone: false }
        })
        .catch((error) => {
          this.orderError = 'Your order did not go through: ' + error.message
        })
        .finally(() => {
          this.submitting = false
        })
    }
  },

  // Runs once when the app starts
  mounted() {
    this.loadLessons()
  }
}).mount('#app')
