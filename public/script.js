'use strict';

const API = '/api';

const booksTbody = document.getElementById('books-tbody');
const searchInput = document.getElementById('search-input');
const statusFilter = document.getElementById('status-filter');
const addBookBtn = document.getElementById('add-book-btn');

const borrowModal = document.getElementById('borrow-modal');
const borrowForm = document.getElementById('borrow-form');
const borrowBookIdInput = document.getElementById('borrow-book-id');
const borrowerSelect = document.getElementById('borrower-select');
const borrowDueDateInput = document.getElementById('borrow-due-date');
const cancelBorrowBtn = document.getElementById('cancel-borrow');
const addBorrowerBtn = document.getElementById('add-borrower-btn');

async function fetchBooks() {
    const params = new URLSearchParams();
    if (searchInput.value.trim()) {
        params.append('search', searchInput.value.trim());
    }
    if (statusFilter.value) {
        params.append('status', statusFilter.value);
    }

    const res = await fetch(`${API}/books?${params.toString()}`);
    const books = await res.json();
    renderBooks(books);
}

function renderBooks(books) {
    booksTbody.innerHTML = '';

    if (books.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 7;
        td.textContent = "Книги не найдены";
        td.style.textAlign = 'center';
        tr.appendChild(td);
        booksTbody.appendChild(tr);
        return;
    }

    books.forEach(book => {
        const tr = document.createElement('tr');
        const isOverdue = book.status === 'borrowed' && book.due_date && new Date(book.due_date) < new Date();

        tr.innerHTML = `
            <td>${book.id}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.isbn}</td>
            <td>${getStatusLabel(book.status)}</td>
            <td class="${isOverdue ? 'overdue' : ''}">${book.due_date || '—'}</td>
            <td>
                <button class="btn-secondary edit-btn" data-id="${book.id}">Редактировать</button>
                <button class="btn-danger delete-btn" data-id="${book.id}">Удалить</button>
                ${book.status === 'available' ? `<button class="btn-success borrow-btn" data-id="${book.id}">Выдать</button>` : ''}
                ${book.status === 'borrowed' ? `<button class="btn-secondary return-btn" data-id="${book.id}">Вернуть</button>` : ''}
            </td>
        `;

        booksTbody.appendChild(tr);
    });

    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => editBook(Number(btn.dataset.id)));
    });
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteBook(Number(btn.dataset.id)));
    });
    document.querySelectorAll('.borrow-btn').forEach(btn => {
        btn.addEventListener('click', () => openBorrowModal(Number(btn.dataset.id)));
    });
    document.querySelectorAll('.return-btn').forEach(btn => {
        btn.addEventListener('click', () => returnBook(Number(btn.dataset.id)));
    });
}

function getStatusLabel(status) {
    const labels = { available: "В наличии", borrowed: "На руках", reserved: "Зарезервирована" };
    return labels[status] || status;
}

addBookBtn.addEventListener('click', async () => {
    const title = prompt("Введите название книги:");
    if (!title || !title.trim()) {
        return;
    }

    const author = prompt("Введите автора:");
    if (!author || !author.trim()) {
        return;
    }

    const isbn = prompt("Введите ISBN:");
    if (!isbn || !isbn.trim()) {
        return;
    }

    const res = await fetch(`${API}/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), author: author.trim(), isbn: isbn.trim() })
    });

    if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Ошибка добавления");
        return;
    }

    fetchBooks();
});

async function editBook(id) {
    const res = await fetch(`${API}/books/${id}`);
    const book = await res.json();

    const title = prompt("Название:", book.title);
    if (title === null) {
        return;
    }

    const author = prompt("Автор:", book.author);
    if (author === null) {
        return;
    }

    const isbn = prompt("ISBN:", book.isbn);
    if (isbn === null) {
        return;
    }

    const status = prompt("Статус (available / borrowed / reserved):", book.status);
    if (status === null) {
        return;
    }

    const putRes = await fetch(`${API}/books/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title: title.trim(),
            author: author.trim(),
            isbn: isbn.trim(),
            status: status.trim(),
            due_date: book.due_date
        })
    });

    if (!putRes.ok) {
        const err = await putRes.json();
        alert(err.error || "Ошибка обновления");
        return;
    }

    fetchBooks();
}

async function deleteBook(id) {
    if (!confirm("Удалить эту книгу?")) {
        return;
    }

    const res = await fetch(`${API}/books/${id}`, { method: 'DELETE' });
    if (!res.ok) {
        alert("Ошибка удаления");
        return;
    }
    fetchBooks();
}

async function openBorrowModal(id) {
    borrowBookIdInput.value = id;
    borrowDueDateInput.value = "";

    const res = await fetch(`${API}/borrowers`);
    const borrowers = await res.json();
    borrowerSelect.innerHTML = '<option value="">Выберите читателя</option>';
    borrowers.forEach(b => {
        const option = document.createElement('option');
        option.value = b.id;
        option.textContent = b.full_name;
        borrowerSelect.appendChild(option);
    });

    borrowModal.classList.add('active');
}

borrowForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const bookId = borrowBookIdInput.value;
    const borrowerId = borrowerSelect.value;
    const dueDate = borrowDueDateInput.value;

    if (!borrowerId || !dueDate) {
        alert("Выберите читателя и дату возврата");
        return;
    }

    const res = await fetch(`${API}/books/${bookId}/borrow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ borrower_id: Number(borrowerId), due_date: dueDate })
    });

    if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Ошибка выдачи");
        return;
    }

    borrowModal.classList.remove('active');
    fetchBooks();
});

cancelBorrowBtn.addEventListener('click', () => borrowModal.classList.remove('active'));

async function returnBook(id) {
    const res = await fetch(`${API}/books/${id}/return`, { method: 'POST' });
    if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Ошибка возврата");
        return;
    }
    fetchBooks();
}

addBorrowerBtn.addEventListener('click', async () => {
    const fullName = prompt("Введите ФИО читателя:");
    if (!fullName || !fullName.trim()) {
        return;
    }

    const contact = prompt("Введите контакт (телефон или email):");
    if (!contact || !contact.trim()) {
        return;
    }

    const res = await fetch(`${API}/borrowers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName.trim(), contact: contact.trim() })
    });

    if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Ошибка добавления читателя");
        return;
    }

    alert("Читатель успешно добавлен!");
});

searchInput.addEventListener('input', fetchBooks);
statusFilter.addEventListener('change', fetchBooks);

document.addEventListener('DOMContentLoaded', fetchBooks);