const isLoggedIn = function(req, res, next) { 
    if (!req.session.userId) {
        return res.redirect('/login/user')
    } else {
        next()
    }
}

const isGuest = function(req, res, next) {
    if (req.session.userId) {
        return res.redirect('/home')
    } else {
        next()
    }
}

const isAdmin = function(req, res, next) {
    if (req.session.role !== 'admin') {
        return res.send('Halaman ini hanya untuk admin.')
    } else {
        next()
    }
}

module.exports = { isLoggedIn, isGuest, isAdmin }
