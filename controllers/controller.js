const { User, ChildProfile, ChildDiagnose, Disease, Symptom } = require('../models')

class Controller {
    static async addprofile(req, res) {
        try {
            res.render('addprofile')
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async postaddprofile(req, res) {
        try {
            const { name, age, domicile, weight, height, bloodType } = req.body
            await ChildProfile.create({
                name, age, domicile, weight, height, bloodType, UserId: req.session.userId
            })
            res.redirect('/children')
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async children(req, res) {
        try {
            let data = await ChildProfile.findAll({ where: { UserId: req.session.userId }, include: [{ model: User, attributes: ['username'] }] })
            res.render('children', { data })
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async childById(req, res) {
        try {
            const { id } = req.params
            let data = await ChildProfile.findOne({ where: { id, UserId: req.session.userId } })
            if (!data) return res.send('Profil anak tidak ditemukan.')
            res.render('childdetail', { data })
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async diseases(req, res) {
        try {
            let data = await Disease.findAll()
            res.render('diseases', { data })
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async symptoms(req, res) {
        try {
            let data = await Symptom.findAll({
                include: Disease
            })
            res.render('symptoms', { data })
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async getsymptoms(req, res) {
        try {
            const { id } = req.params
            let symptoms = await Symptom.findByPk(id)
            if (!symptoms) return res.send('Gejala tidak ditemukan.')
            res.render('editsymptoms', { symptoms })
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async postsymptoms(req, res) {
        try {
            const { id } = req.params
            const { name, description } = req.body
            let data = await Symptom.findByPk(id)
            if (!data) return res.send('Data tidak ditemukan.')
            await data.update({
                name, description
            })
            res.redirect('/symptoms')
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async getdisease(req, res) {
        try {
            const { id } = req.params
            let disease = await Disease.findByPk(id)
            if (!disease) return res.send('Penyakit tidak ditemukan.')
            res.render('editdisease', { disease })
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async postdisease(req, res) {
        try {
            const { id } = req.params
            const { name, description, level } = req.body
            let data = await Disease.findByPk(id)
            if (!data) return res.send('Data tidak ditemukan.')
            await data.update({
                name, description, level
            })
            res.redirect('/diseases')
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async editprofile(req, res) {
        try {
            const { id } = req.params
            let data = await ChildProfile.findOne({ where: { id, UserId: req.session.userId } })
            if (!data) return res.send('Profil anak tidak ditemukan.')
            res.render('editprofile', { data })
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async posteditprofile(req, res) {
        try {
            const { id } = req.params
            const { name, age, domicile, weight, height, bloodType } = req.body
            let data = await ChildProfile.findOne({ where: { id, UserId: req.session.userId } })
            if (!data) return res.send('Data tidak ditemukan.')
            await data.update({
                name, age, domicile, weight, height, bloodType
            })
            res.redirect('/children')
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async deleteProfile(req, res) {
        try {
            const { id } = req.params
            let data = await ChildProfile.findOne({ where: { id, UserId: req.session.userId } })
            if (!data) return res.send('Profil anak tidak ditemukan.')
            await ChildDiagnose.destroy({ where: { ChildProfileId: data.id } })
            await data.destroy()
            res.redirect('/children')
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async renderCheckDiagnose(req, res) {
        try {
            const profiles = await ChildProfile.findAll({ where: { UserId: req.session.userId }, include: [{ model: User, attributes: ['username'] }] });
            const symptoms = await Symptom.findAll();

            res.render('checkdisease', { profiles, symptoms });
        } catch (error) {
            console.log(error);
            res.send(error);
        }
    }

    static async processCheckDiagnose(req, res) {
        try {
            const { ChildProfileId, symptoms } = req.body;

            if (!symptoms) {
                return res.redirect('/childdiagnose/check');
            }

            const profile = await ChildProfile.findOne({ where: { id: ChildProfileId, UserId: req.session.userId } });
            if (!profile) return res.send('Profil anak tidak ditemukan.');
            const selectedIds = Array.isArray(symptoms) ? symptoms : [symptoms];
            const selectedSymptoms = await Symptom.findAll({ where: { id: selectedIds } });
            if (selectedSymptoms.length !== new Set(selectedIds).size) {
                return res.send('Pilihan gejala tidak valid.');
            }
            const diagnosis = await ChildDiagnose.createBySymptoms(ChildProfileId, selectedIds);

            res.render('diagnose-result', {
                profile,
                symptoms: selectedSymptoms.map(symptom => symptom.name),
                diagnosis
            });

        } catch (error) {
            console.log(error);
            res.send(error);
        }
    }

}

module.exports = Controller
