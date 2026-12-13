const database = require("./database");

function createBorrower(borrowerData, callback) {
    const { full_name, contact } = borrowerData;
    const sql = `INSERT INTO borrowers (full_name, contact) VALUES (?, ?)`;
    database.run(sql, [full_name, contact], function (err) {
        if (err) {
            return callback(err);
        }
        database.get(`SELECT * FROM borrowers WHERE id = ?`, [this.lastID], callback);
  });
}

function getBorrowers(callback) {
    database.all(`SELECT * FROM borrowers ORDER BY full_name ASC`, callback);
}

module.exports = {
    createBorrower,
    getBorrowers
};