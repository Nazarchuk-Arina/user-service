# User Service

REST API сервис управления пользователями на **Node.js + TypeScript + Express + TypeORM + SQLite**.

---

## 📁 Структура проекта

```
src/
├── config/
│   ├── index.ts          # Конфигурация из .env
│   └── database.ts       # Инициализация TypeORM DataSource
├── controllers/
│   └── user.controller.ts  # HTTP-обработчики (тонкий слой)
├── middlewares/
│   ├── auth.middleware.ts   # JWT-аутентификация и проверка ролей
│   ├── error.middleware.ts  # Глобальная обработка ошибок
│   └── validate.middleware.ts # express-validator runner
├── models/
│   └── user.model.ts     # TypeORM Entity (User)
├── repositories/
│   └── user.repository.ts  # Слой доступа к данным
├── routes/
│   ├── user.routes.ts    # Express-роуты
│   └── user.validators.ts  # Правила валидации тела запросов
├── services/
│   └── user.service.ts   # Бизнес-логика
├── types/
│   └── index.ts          # Enum'ы и интерфейсы
├── utils/
│   ├── api-error.ts      # Класс ApiError (HTTP-ошибки)
│   └── jwt.ts            # Генерация и верификация JWT
├── app.ts                # Создание Express-приложения
└── index.ts              # Точка входа (bootstrap)
```

---

## 🚀 Запуск

### 1. Установить зависимости
```bash
npm install
```

### 2. Настроить окружение
```bash
cp .env.example .env
# Отредактировать JWT_SECRET и другие параметры
```

### 3. Dev-режим (с hot-reload)
```bash
npm run dev
```

### 4. Production
```bash
npm run build
npm start
```

Сервер запустится на `http://localhost:3000`.

---

## 🔑 Переменные окружения

| Переменная          | По умолчанию                        | Описание                     |
|---------------------|-------------------------------------|------------------------------|
| `NODE_ENV`          | `development`                       | Окружение                    |
| `PORT`              | `3000`                              | Порт сервера                 |
| `DB_TYPE`           | `sqlite`                            | Тип БД (sqlite/postgres/...)  |
| `DB_DATABASE`       | `./data/users.db`                   | Путь к SQLite-файлу          |
| `JWT_SECRET`        | *(обязательно изменить)*            | Секрет для подписи токенов   |
| `JWT_EXPIRES_IN`    | `7d`                                | Время жизни токена           |
| `BCRYPT_SALT_ROUNDS`| `12`                                | Стойкость хеширования пароля |

---

## 📡 API Endpoints

### Публичные

#### `POST /api/users/register` — Регистрация

**Body:**
```json
{
  "fullName": "Иван Иванов",
  "birthDate": "1990-06-15",
  "email": "ivan@example.com",
  "password": "Secret123",
  "role": "user"
}
```

**Response `201`:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbG...",
    "user": { "id": "uuid", "fullName": "Иван Иванов", ... }
  }
}
```

---

#### `POST /api/users/login` — Авторизация

**Body:**
```json
{ "email": "ivan@example.com", "password": "Secret123" }
```

**Response `200`:**
```json
{
  "success": true,
  "data": { "token": "eyJhbG...", "user": { ... } }
}
```

---

### Приватные (требуют `Authorization: Bearer <token>`)

#### `GET /api/users` — Список пользователей *(только admin)*

**Response `200`:**
```json
{
  "success": true,
  "total": 5,
  "data": [ { ... }, { ... } ]
}
```

---

#### `GET /api/users/:id` — Получить пользователя по ID

Доступ: **admin** или **сам пользователь**.

**Response `200`:**
```json
{
  "success": true,
  "data": { "id": "uuid", "fullName": "...", "email": "...", "role": "user", "status": "active", ... }
}
```

---

#### `PATCH /api/users/:id/block` — Заблокировать пользователя

Доступ: **admin** или **сам пользователь**.

**Response `200`:**
```json
{
  "success": true,
  "data": { "id": "uuid", ..., "status": "blocked" }
}
```

---

## 🛡 Модель пользователя

| Поле        | Тип       | Описание                    |
|-------------|-----------|------------------------------|
| `id`        | UUID      | Первичный ключ               |
| `fullName`  | string    | ФИО                          |
| `birthDate` | string    | Дата рождения (ISO 8601)     |
| `email`     | string    | Email (уникальный)           |
| `password`  | string    | Хеш bcrypt (не возвращается) |
| `role`      | enum      | `admin` \| `user`            |
| `status`    | enum      | `active` \| `blocked`        |
| `createdAt` | Date      | Дата создания                |
| `updatedAt` | Date      | Дата обновления              |

---

## 🏗 Архитектурные решения

- **Layered architecture**: Routes → Controller → Service → Repository → Model
- **ApiError**: единый класс ошибок, перехватываемый глобальным middleware
- **JWT Bearer**: stateless-аутентификация, не требует хранения сессий
- **TypeORM `select: false`** на поле `password`: пароль не попадает в обычные запросы
- **`toJSON()`** в модели: пароль исключается при сериализации
- **`synchronize: true`** только в dev-окружении, в production — миграции

---

## 🔄 Смена СУБД

Для PostgreSQL:
```env
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=secret
DB_DATABASE=users_db
```

И в `database.ts` добавить соответствующие поля DataSource.
