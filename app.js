require("./database");
const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static("public"));

const {
    createBook,
    getBooks,
    getBookById,
    updateBook,
    deleteBook,
    isValidISODate
} = require("./books");

app.get("/api/books", (req, res) => {
    const filters = {
        status: req.query.status,
        search: req.query.search
    };
    getBooks(filters, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: "Ошибка сервера" });
        }
        res.json(rows);
    });
});

app.get("/api/books/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "Неверный ID" });
    }

    getBookById(id, (err, book) => {
        if (err) {
            return res.status(500).json({ error: "Ошибка сервера" });
        }
        if (!book) {
            return res.status(404).json({ error: "Книга не найдена" });
        }
        res.json(book);
    });
});

app.post("/api/books", (req, res) => {
    const { title, author, isbn } = req.body;
    if (!title || !author || !isbn) {
        return res.status(400).json({ error: "Поля title, author и isbn обязательны" });
    }

    createBook({ title, author, isbn, status: "available", due_date: null }, (err, book) => {
        if (err) {
            if (err.code === "SQLITE_CONSTRAINT") {
                return res.status(409).json({ error: "Книга с таким ISBN уже существует" });
            }
            return res.status(500).json({ error: "Ошибка сервера" });
        }
        res.status(201).json(book);
    });
});

app.put("/api/books/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "Неверный ID" });
    }

    const { title, author, isbn, status, due_date } = req.body;
    if (!title || !author || !isbn) {
        return res.status(400).json({ error: "Поля title, author и isbn обязательны" });
    }
    if (due_date && !isValidISODate(due_date)) {
        return res.status(400).json({ error: "Некорректный формат даты" });
    }

    updateBook(id, { title, author, isbn, status, due_date }, (err, updatedBook) => {
        if (err) {
            if (err.code === "SQLITE_CONSTRAINT") {
                return res.status(409).json({ error: "Книга с таким ISBN уже существует" });
            }
            return res.status(500).json({ error: "Ошибка сервера" });
        }
        if (!updatedBook) {
            return res.status(404).json({ error: "Книга не найдена" });
        }
        res.json(updatedBook);
    });
});

app.delete("/api/books/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "Неверный ID" });
    }

    deleteBook(id, (err, deleted) => {
        if (err) {
            return res.status(500).json({ error: "Ошибка сервера" });
        }
        if (!deleted) {
            return res.status(404).json({ error: "Книга не найдена" });
        }
        res.status(204).send();
    });
});

app.listen(3000, () => {
    console.log("Сервер запущен на порту 3000");
});