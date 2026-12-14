// vue app

// vue instance
let webstore = new Vue({
  // mount on #app
  el: '#app',

  // data
  data() {
    return {
      page: 'lessons', // 'lessons' or 'cart'

      lessons: [], // from GET /lessons
      teachers: [], // from GET /teachers
      cart: [], // lesson ids

      status: 'loading', // loading, ready or error
      loadError: '',
      slowServer: false, // render server waking up

      // sort
      sortBy: 'topic', // topic, location, price or space
      sortOrder: 'asc', // asc or desc
      sortOptions: [
        { value: 'topic', label: 'Subject' },
        { value: 'location', label: 'Location' },
        { value: 'price', label: 'Price' },
        { value: 'space', label: 'Space' }
      ],

      // search
      searchText: '',
      searchIds: null, // null = no search
      searching: false,
      searchError: '',
      searchTimer: null,

      // teacher filter
      teacherId: '', // '' = all
      teacherLessonIds: null,

      // checkout form
      name: '',
      phone: '',
      touched: { name: false, phone: false }, // show errors after typing
      submitting: false,
      orderError: '',
      confirmation: null, // after the order

      bump: false // cart count animation
    }
  },

  // computed
  computed: {
    // lessons after search and teacher filter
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

    // sorted lessons
    sortedLessons() {
      const key = this.sortBy
      const direction = this.sortOrder === 'asc' ? 1 : -1
      // copy so the original is not changed
      return [...this.visibleLessons].sort((a, b) => {
        if (typeof a[key] === 'number') {
          return (a[key] - b[key]) * direction // numbers
        }
        return a[key].localeCompare(b[key]) * direction // text
      })
    },

    // text on the order buttons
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

    // one line per lesson in the cart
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

    nameValid() {
      return isValidName(this.name)
    },
    phoneValid() {
      return isValidPhone(this.phone)
    },

    // checkout only when name and phone are ok
    canCheckout() {
      return this.nameValid && this.phoneValid && this.cartCount > 0 && !this.submitting
    },

    // cart button works when the cart has something
    cartButtonEnabled() {
      return this.page === 'cart' || this.cartCount > 0
    }
  },

  // watch
  watch: {
    // search 300ms after typing stops
    searchText() {
      clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(this.runSearch, 300)
    }
  },

  // methods
  methods: {
    // icon colour class for each subject
    subjectClass(lesson) {
      return 'subject-' + lesson.topic.toLowerCase()
    },

    // which star to show
    starClass(rating, n) {
      if (rating >= n) return 'fa-solid fa-star' // full
      if (rating >= n - 0.5) return 'fa-solid fa-star-half-stroke' // half
      return 'fa-regular fa-star' // empty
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

    // number of seat dots (5 to 10)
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

    // load lessons and teachers
    loadLessons() {
      this.status = 'loading'
      this.loadError = ''
      // render free plan can be slow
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

    // add one place to the cart
    addToCart(lesson) {
      if (lesson.space <= 0) return // no spaces left
      lesson.space--
      this.cart.push(lesson._id)
      // restart the animation
      this.bump = false
      this.$nextTick(() => {
        this.bump = true
      })
    },

    // remove one place and give the space back
    removeFromCart(lessonId) {
      const index = this.cart.lastIndexOf(lessonId)
      if (index === -1) return
      this.cart.splice(index, 1)
      this.lessonById(lessonId).space++
    },

    // switch between lessons and cart
    toggleCart() {
      if (!this.cartButtonEnabled) return
      if (this.page === 'lessons') {
        this.page = 'cart'
      } else {
        this.page = 'lessons'
        this.confirmation = null
      }
      window.scrollTo({ top: 0 })
    },

    // search on the server
    runSearch() {
      const text = this.searchText.trim()
      this.searchError = ''
      if (text === '') {
        this.searchIds = null // empty search = show all
        return
      }
      this.searching = true
      searchLessons(text)
        .then((results) => {
          // ignore old results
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

    // show lessons of one teacher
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

    // checkout: POST the order then PUT the spaces
    checkout() {
      this.touched = { name: true, phone: true }
      if (!this.canCheckout) return

      this.submitting = true
      this.orderError = ''

      const lines = this.cartLines // copy before emptying the cart
      const order = {
        name: this.name.trim(),
        phone: this.phone.trim(),
        items: lines.map((line) => ({ lessonId: line.lesson._id, spaces: line.qty }))
      }

      saveOrder(order)
        .then((result) => {
          // order saved, now update the spaces
          const updates = lines.map((line) =>
            updateLesson(line.lesson._id, { space: line.lesson.space })
          )
          return Promise.all(updates).then(() => result)
        })
        .then((result) => {
          this.confirmation = {
            name: order.name,
            orderId: result.orderId,
            places: this.cartCount,
            total: this.cartTotal,
            lines: lines.map((line) => ({ topic: line.lesson.topic, qty: line.qty }))
          }
          // reset
          this.cart = []
          this.name = ''
          this.phone = ''
          this.touched = { name: false, phone: false }
        })
        .catch((error) => {
          this.orderError = 'Your order did not go through: ' + error.message
        })
        .finally(() => {
          this.submitting = false
        })
    }
  },

  // runs when the app starts
  created: function () {
    this.loadLessons()
  }
})
