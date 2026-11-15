const UserController = require('../controllers/UserController')
const Controller = require('../controllers/controller')
const router = require('express').Router()
const { isLoggedIn, isGuest, isAdmin } = require('../middlewares/auth')


router.get('/', UserController.landing)


router.get(['/login/user', '/login/admin'], isGuest, UserController.loginForm)
router.post(['/login/user', '/login/admin'], isGuest, UserController.postLogin)
router.get('/register/user', isGuest, UserController.getRegistration)
router.post('/register/user', isGuest, UserController.postRegistration)


router.get('/home', isLoggedIn, UserController.home)
router.get(['/logout/user', '/logout/admin'], UserController.logout)

// Fitur profil anak dan pencocokan gejala
router.get('/children', isLoggedIn, Controller.children)
router.get('/children/addprofile', isLoggedIn, Controller.addprofile)
router.post('/children/addprofile', isLoggedIn, Controller.postaddprofile)
router.get('/children/editprofile/:id', isLoggedIn, Controller.editprofile)
router.post('/children/editprofile/:id', isLoggedIn, Controller.posteditprofile)
router.post('/children/delete/:id', isLoggedIn, Controller.deleteProfile)
router.get('/children/:id', isLoggedIn, Controller.childById)
router.get('/childdiagnose/check', isLoggedIn, Controller.renderCheckDiagnose)
router.post('/childdiagnose/check', isLoggedIn, Controller.processCheckDiagnose)

// Informasi dapat dibaca setelah login; pengubahan khusus admin
router.get('/diseases', isLoggedIn, Controller.diseases)
router.get('/symptoms', isLoggedIn, Controller.symptoms)
router.get('/diseases/edit/:id', isLoggedIn, isAdmin, Controller.getdisease)
router.post('/diseases/edit/:id', isLoggedIn, isAdmin, Controller.postdisease)
router.get('/symptoms/edit/:id', isLoggedIn, isAdmin, Controller.getsymptoms)
router.post('/symptoms/edit/:id', isLoggedIn, isAdmin, Controller.postsymptoms)

module.exports = router
