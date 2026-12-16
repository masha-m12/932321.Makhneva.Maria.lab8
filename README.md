# 932321.Makhneva.Maria.lab8  

## Лабораторная работа №8. Итоговый мини-проект.  

### Описание работы  

Разработано веб-приложение «Библиотека книг» на Node.js с использованием фреймворка Express и реляционной базы данных SQLite. Реализованы сущности «Книги» (books) и «Читатели» (borrowers). Выполнены CRUD-функции для книг, операции выдачи и возврата. Реализованы поиск по названию/автору и фильтрация по статусу.  

## Структура проекта  

- `app.js` — серверная логика, обработка HTTP-запросов и взаимодействие с базой данных.  
- `database.js` — подключение SQLite и создание таблиц `books` и `borrowers`.  
- `books.js` — CRUD-функции для книг, выдача и возврат.  
- `borrowers.js` — функции для работы с читателями.  
- `public/lab8.html` — структура пользовательского интерфейса.  
- `public/style.css` — стили и адаптивная вёрстка.  
- `public/script.js` — клиентская логика, обработка событий и отправка запросов.  
- `package.json` — информация о проекте и его зависимостях.  
- `package-lock.json` — информация о версиях установленных зависимостей.  
- `.gitignore` — исключение служебных файлов из репозитория.  

### Реализация  

**Инициализация проекта:** настроен `package.json`, установлены `express` и `sqlite3`, сервер запускается через `npm start`.  
**База данных:** `database.js` отвечает за подключение к SQLite (`library.database`) и создание таблиц `books` и `borrowers`.  
**CRUD-функции:** логика работы с книгами вынесена в `books.js` (`createBook`, `getBooks`, `getBookById`, `updateBook`, `deleteBook`, `borrowBook`, `returnBook`), с читателями — в `borrowers.js` (`createBorrower`, `getBorrowers`).  
**Маршруты:**  
- Книги: `/api/books`, `/api/books/:id`, `/api/books/:id/borrow`, `/api/books/:id/return`.  
- Читатели: `/api/borrowers`.  

### Запуск проекта  

1. Запустите сервер:  
```bash  
npm start  
```  
2. Откройте в браузере: `http://localhost:3000`.  

### Схема базы данных  

**Таблица `books` (Книги)**  
| Поле | Тип | Ограничения | Описание |
|------|-----|-------------|----------|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Уникальный идентификатор книги |
| `title` | TEXT | NOT NULL | Название книги |
| `author` | TEXT | NOT NULL | Автор |
| `isbn` | TEXT | NOT NULL UNIQUE | ISBN (уникальный) |
| `status` | TEXT | CHECK(status IN ('available','borrowed','reserved')) DEFAULT 'available' | Статус: в наличии / на руках / зарезервирована |
| `due_date` | TEXT | — | Дата возврата (ISO 8601), если книга выдана |

**Таблица `borrowers` (Читатели)**  
| Поле | Тип | Ограничения | Описание |
|------|-----|-------------|----------|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Уникальный идентификатор читателя |
| `full_name` | TEXT | NOT NULL | ФИО читателя |
| `contact` | TEXT | NOT NULL | Контакт (телефон или email) |


## API  

**Книги**  
- `GET /api/books` — список книг (фильтры: `?status=available&search=...`)  
- `GET /api/books/:id` — книга по ID  
- `POST /api/books` — добавить книгу (body: `title`, `author`, `isbn`)  
- `PUT /api/books/:id` — обновить книгу  
- `DELETE /api/books/:id` — удалить книгу  
- `POST /api/books/:id/borrow` — выдать книгу (body: `borrower_id`, `due_date`)  
- `POST /api/books/:id/return` — вернуть книгу  

**Читатели**  
- `GET /api/borrowers` — список читателей  
- `POST /api/borrowers` — добавить читателя (body: `full_name`, `contact`)

### Примеры запросов  

1. Создать книгу  
```bash  
curl -X POST http://localhost:3000/api/books \  
-H "Content-Type: application/json" \  
-d '{"title":"Война и мир","author":"Лев Толстой","isbn":"123"}'  
```  

2. Получить все книги  
```bash  
curl http://localhost:3000/api/books  
```  

3. Фильтр по статусу  
```bash  
curl "http://localhost:3000/api/books?status=available"   
```  

4. Поиск по автору  
```bash  
curl "http://localhost:3000/api/books?search=Толстой"  
```  

5. Создать читателя  
```bash  
curl -X POST http://localhost:3000/api/borrowers \  
-H "Content-Type: application/json" \  
-d '{"full_name":"Иван Иванов","contact":"ivan@mail.ru"}'  
```  

### Граничные случаи и обработка ошибок  

- **Повторная выдача:** `borrowBook` проверяет `status = 'available'`. Если книга уже выдана — `400` «Книга недоступна для выдачи».  
- **Возврат невыданной книги:** `returnBook` проверяет `status = 'borrowed'`. Если книга не выдана — `400` «Книга не была выдана или не найдена».  
- **Возврат несуществующей книги:** `this.changes === 0` → `400` с тем же сообщением.  
- **Дубликат ISBN:** SQLite `UNIQUE` → `409` «Книга с таким ISBN уже существует».  
- **Некорректная дата:** `isValidISODate` → `400` «Некорректный формат даты».  
- **Пустые обязательные поля:** проверка в `app.js` → `400` «Поля ... обязательны».  

## Скриншоты

**Начальная форма**  
![Начальная форма](pictures/initial_form.png)  

**Фильтрация книг**
![Фильтрация](pictures/filtration.png)  

**Книги с разными статусами**  
![Разные статусы](pictures/different_statuses.png)  

**Инструменты:** Node.js, Express, SQLite, HTML5, CSS3, JavaScript, DevTools, npm, терминал.  
