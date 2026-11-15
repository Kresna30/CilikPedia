const express = require('express');
const app = express()
const router = require('./routes')
const port = 3000
const session = require('express-session')

app.set('view engine','ejs')
app.use(express.urlencoded({extended:false}))
app.use(express.static(require('path').join(__dirname, 'public')))

app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false,
        sameSite: true, // untuk security dari csrf attack
     }
}))

app.get('/vendor/chart.js', (req, res) => {
    res.sendFile(require('path').join(__dirname, 'node_modules/chart.js/dist/chart.umd.js'))
})

app.use((req, res, next) => {
    res.locals.role = req.session.role
    next()
})

app.use('/', router)

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})