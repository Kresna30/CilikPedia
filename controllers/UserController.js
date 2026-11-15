const {User, Disease, Symptom, ChildProfile} = require('../models')
const { Op } = require('sequelize')
const bcrypt = require('bcryptjs')
const { getCurrentDate } = require('../helpers/formattingdate')

class UserController {  

    static landing(req,res){
        res.render('landing')
    }

    static async home(req,res){
        try {
            const user = await User.findByPk(req.session.userId, {
                attributes: ['id'],
                include: [{ model: ChildProfile, attributes: ['id'] }]
            })
            let totalChildren = 0
            if (user) {
                totalChildren = user.ChildProfiles.length
            }
            const { search = '', type = '' } = req.query
            const opt = { where: {}, order: [['name', 'ASC']] }
            if (search) {
                opt.where[Op.or] = [
                    { name: { [Op.iLike]: `%${search}%` } },
                    { description: { [Op.iLike]: `%${search}%` } }
                ]
            }
            let diseases = []
            let symptoms = []
            if (type !== 'symptom') {
                diseases = await Disease.findAll(opt)
            }
            if (type !== 'disease') {
                symptoms = await Symptom.findAll(opt)
            }
            res.render('home', { role: req.session.role, diseases, symptoms, search, type, getCurrentDate, totalChildren })
        } catch (error) {
            res.send(error)
        }
    }

    static getRegistration(req,res){
        res.render('register')
    }

    static loginForm(req,res){
        let role
        if (req.path === '/login/admin') {
            role = 'admin'
        } else {
            role = 'user'
        }
        res.render('login', { role })
    }

    static async postLogin(req,res){
        try {
            const {username, password} = req.body
            let role
            if (req.path === '/login/admin') {
                role = 'admin'
            } else {
                role = 'user'
            }
            if (!username || !password) { // kondisi jika tidak di isi
                const error = 'Username dan password wajib diisi.'
                return res.render('login', { role, error })
            }
            const user = await User.findOne({
                where: {
                    role,
                    username
                }
            })
            if (!user || !bcrypt.compareSync(password, user.password)) { 
                const error = 'Maaf, username atau password Anda salah.'
                return res.render('login', { role, error })
            }
            req.session.userId = user.id
            req.session.role = user.role
            return res.redirect('/home')
        } catch (error) {
            res.send(error)
        }
    }

    static async postRegistration(req,res){
        try {
            const { username, email, password } = req.body
            const role = 'user'
            await User.create({username, email, password, role})
            res.redirect('/login/user')
        } catch (error) {
            res.send(error)
        }
    }

    static logout(req,res){
        let role
        if (req.path === '/logout/admin') {
            role = 'admin'
        } else {
            role = 'user'
        }
        req.session.destroy(function(error){
            if (error) {
                res.send(error)
            } else {
                res.redirect(`/login/${role}`)
            }
        })
    }
}

module.exports = UserController
