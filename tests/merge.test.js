const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ejs = require('ejs')
const router = require('../routes')
const models = require('../models')
const Controller = require('../controllers/controller')
const { getCurrentDate } = require('../helpers/formattingdate')

function dispatch(url, session = {}, body = {}, method = 'GET') {
    return new Promise((resolve, reject) => {
        const req = { url, originalUrl: url, path: url.split('?')[0], method, session, body, query: {} }
        const res = {
            send(value) { resolve({ kind: 'send', value }) },
            redirect(value) { resolve({ kind: 'redirect', value }) },
            render(view, data = {}) {
                ejs.renderFile(path.join(__dirname, '../views', view + '.ejs'), { role: session.role, ...data }, (error, html) => {
                    if (error) reject(error)
                    else resolve({ kind: 'render', view, data, html })
                })
            }
        }
        router.handle(req, res, error => error ? reject(error) : resolve({ kind: 'missing' }))
    })
}

test('merged routes, views, ownership, admin access, and symptom matching', async t => {
    const { ChildProfile, ChildDiagnose, Disease, Symptom } = models
    const user = { userId: 7, role: 'user' }
    t.mock.method(models.User, 'findByPk', async (id, options) => {
        assert.equal(id, 7)
        assert.equal(options.include[0].model, ChildProfile)
        return { ChildProfiles: [{ id: 1 }, { id: 2 }] }
    })
    const admin = { userId: 8, role: 'admin' }
    const child = { id: 1, UserId: 7, name: 'Anak', age: 5, weight: 18, height: 110, bloodType: 'A', domicile: 'Jakarta', User: { username: 'parent' } }
    const disease = Disease.build({ id: 1, name: 'Contoh penyakit', description: 'Deskripsi', level: 2 })
    disease.Symptoms = [{ id: 2 }]
    const symptom = { id: 2, name: 'Gejala contoh', description: 'Deskripsi', Diseases: [disease] }
    t.mock.method(ChildProfile, 'findAll', async () => [child])
    const lookup = t.mock.method(ChildProfile, 'findOne', async () => child)
    t.mock.method(Disease, 'findAll', async () => [disease])
    t.mock.method(Symptom, 'findAll', async () => [symptom])
    t.mock.method(Disease, 'findByPk', async () => disease)
    t.mock.method(Symptom, 'findByPk', async () => symptom)

    assert.equal((await dispatch('/')).view, 'landing')
    assert.equal((await dispatch('/children')).value, '/login/user')
    for (const url of ['/children', '/children/addprofile', '/children/1', '/children/editprofile/1', '/childdiagnose/check', '/diseases', '/symptoms', '/home']) {
        const result = await dispatch(url, user)
        assert.equal(result.kind, 'render', url)
    }
    assert.deepEqual(lookup.mock.calls[0].arguments[0].where, { id: '1', UserId: 7 })
    const home = await dispatch('/home', user)
    assert.equal(home.data.totalChildren, 2)
    assert.ok(!(await dispatch('/diseases', user)).html.includes('href="/diseases/edit/'))
    assert.equal((await dispatch('/diseases/edit/1', user)).kind, 'send')
    assert.equal((await dispatch('/symptoms/edit/1', user, {}, 'POST')).kind, 'send')
    assert.equal((await dispatch('/diseases/edit/1', admin)).view, 'editdisease')
    assert.equal((await dispatch('/symptoms/edit/1', admin)).view, 'editsymptoms')

    const create = t.mock.method(ChildProfile, 'create', async () => child)
    await dispatch('/children/addprofile', user, { name: 'Anak', UserId: 99 }, 'POST')
    assert.equal(create.mock.calls[0].arguments[0].UserId, 7)
    lookup.mock.mockImplementation(async () => null)
    assert.equal((await dispatch('/children/99', user)).kind, 'send')
    assert.equal((await dispatch('/childdiagnose/check', user, { ChildProfileId: 99, symptoms: '2' }, 'POST')).kind, 'send')
    lookup.mock.mockImplementation(async () => child)

    const make = t.mock.method(ChildDiagnose, 'create', async () => ({ id: 3 }))
    t.mock.method(ChildDiagnose, 'findByPk', async () => ({ Disease: disease }))
    const result = await dispatch('/childdiagnose/check', user, { ChildProfileId: '1', symptoms: '2' }, 'POST')
    assert.equal(result.view, 'diagnose-result')
    assert.ok(result.html.includes('Gejala contoh'))
    assert.deepEqual(make.mock.calls[0].arguments[0], { ChildProfileId: '1', DiseaseId: 1 })
    assert.equal(await ChildDiagnose.createBySymptoms(1, ['999']), null)
    assert.equal(make.mock.calls.length, 1, 'no diagnosis saved when there is no match')

    const order = []
    t.mock.method(ChildDiagnose, 'destroy', async () => order.push('diagnoses'))
    child.destroy = async () => order.push('child')
    assert.equal((await dispatch('/children/delete/1', user, {}, 'POST')).value, '/children')
    assert.deepEqual(order, ['diagnoses', 'child'])
    assert.equal((await dispatch('/children/delete/1', user)).kind, 'missing')

    for (const file of fs.readdirSync(path.join(__dirname, '../views')).filter(file => file.endsWith('.ejs'))) {
        ejs.compile(fs.readFileSync(path.join(__dirname, '../views', file), 'utf8'))
    }
    assert.ok(getCurrentDate())
})
