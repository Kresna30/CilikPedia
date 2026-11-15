function getCurrentDate() {
    return new Date().toLocaleDateString('id-ID', {
        timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    })
}

module.exports = { getCurrentDate }
