const database = require("./database");

function isValidISODate(dateString) {
    if (typeof dateString !== "string") {
        return false;
    }
    const regex = /^\d{4}-\d{2}-\d{2}/;
    if (!regex.test(dateString)) {
        return false;
    }
    return !isNaN(Date.parse(dateString));
}

function createBook(bookData, callback) {
    const { title, author, isbn, status, due_date } = bookData;
    const sql = `INSERT INTO books (title, author, isbn, status, due_date) VALUES (?, ?, ?, ?, ?)`;
    database.run(sql, [title, author, isbn, status || "available", due_date || null], function (err) {
        if (err) {
            return callback(err);
        }
        database.get(`SELECT * FROM books WHERE id = ?`, [this.lastID], callback);
    });
}

function getBooks(filters, callback) {
    let sql = `SELECT * FROM books WHERE 1=1`;
    const params = [];

    if (filters.status) {
        sql += ` AND status = ?`;
        params.push(filters.status);
    }
    if (filters.search) {
        sql += ` AND (title LIKE ? OR author LIKE ?)`;
        params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    sql += ` ORDER BY title ASC`;
    database.all(sql, params, callback);
}


function getBookById(id, callback) {
    database.get(`SELECT * FROM books WHERE id = ?`, [id], callback);
}

function updateBook(id, bookData, callback) {
    const { title, author, isbn, status, due_date } = bookData;
    const sql = `UPDATE books SET title = ?, author = ?, isbn = ?, status = ?, due_date = ? WHERE id = ?`;
    database.run(sql, [title, author, isbn, status, due_date || null, id], function (err) {
        if (err) {
            return callback(err);
        }
        if (this.changes === 0) {
            return callback(null, null);
        }
        database.get(`SELECT * FROM books WHERE id = ?`, [id], callback);
    });
}

function deleteBook(id, callback) {
    database.run(`DELETE FROM books WHERE id = ?`, [id], function (err) {
    if (err) {
        return callback(err);
    }
    callback(null, this.changes > 0);
});
}

function borrowBook(id, borrowerId, dueDate, callback) {
    const sql = `UPDATE books SET status = 'borrowed', due_date = ? WHERE id = ? AND status = 'available'`;
    database.run(sql, [dueDate, id], function (err) {
        if (err) {
            return callback(err);
        }
        if (this.changes === 0) {
            return callback(null, null);
        }
        database.get(`SELECT * FROM books WHERE id = ?`, [id], callback);
    });
}

function returnBook(id, callback) {
    const sql = `UPDATE books SET status = 'available', due_date = NULL WHERE id = ? AND status = 'borrowed'`;
    database.run(sql, [id], function (err) {
        if (err) {
            return callback(err);
        }
        if (this.changes === 0) {
            return callback(null, null);
        }
        database.get(`SELECT * FROM books WHERE id = ?`, [id], callback);
    });
}

module.exports = {
    createBook,
    getBooks,
    getBookById,
    updateBook,
    deleteBook,
    borrowBook,
    returnBook,
    isValidISODate
};