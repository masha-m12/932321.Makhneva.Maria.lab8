const sqlite3 = require("sqlite3").verbose();

const database = new sqlite3.Database("./library.database", (err) => {
    if (err) {
        console.error("Ошибка при подключении к базе данных:", err.message);
        process.exit(1);
    }
    console.log("Успешно подключено к SQLite (library.database)");
});

database.run(`
    CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    isbn TEXT NOT NULL UNIQUE,
    status TEXT CHECK(status IN ('available', 'borrowed', 'reserved')) DEFAULT 'available',
    due_date TEXT
  )
`, (err) => {
  if (err) console.error("Ошибка при создании таблицы books:", err.message);
});

database.run(`
    CREATE TABLE IF NOT EXISTS borrowers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    contact TEXT NOT NULL
  )
`, (err) => {
    if (err) console.error("Ошибка при создании таблицы borrowers:", err.message);
});

module.exports = database;