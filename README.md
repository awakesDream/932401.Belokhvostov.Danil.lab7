# Лабораторная работа: REST API каталога товаров на Express и SQLite

**Вариант 2.** Тема «Товары» (каталог с фильтрацией по цене).

## Стек технологий

* **Node.js** — серверная среда выполнения JavaScript
* **Express** — веб-фреймворк для обработки HTTP-запросов и маршрутизации
* **better-sqlite3** — синхронная библиотека для работы с базой данных SQLite
* **SQLite** — локальная файловая база данных (`products.db`)

## Структура проекта

```text
932401.Belokhvostov.Danil.lab7/
├── src/
│   ├── app.js          # HTTP-сервер Express, маршруты, валидация, коды ответов
│   ├── productsRepo.js # Слой работы с данными (CRUD-функции и SQL-запросы)
│   └── db.js           # Подключение к SQLite и создание таблицы products
├── products.db         # Файл базы данных SQLite (создаётся автоматически при запуске)
├── package.json        # Зависимости и метаданные проекта
└── package-lock.json   # Зафиксированные версии установленных пакетов
```

## База данных и схема таблицы products
При первом запуске src/db.js создаёт таблицу products со следующей структурой:
| Поле | Тип | Описание |
| :--- | :--- | :--- |
|id	|INTEGER PRIMARY KEY AUTOINCREMENT	|Уникальный идентификатор товара, генерируется автоматически|
|name	|TEXT NOT NULL	|Название товара (обязательное поле, не может быть пустым)|
|price |REAL NOT NULL	|Цена товара (обязательное поле, число >= 0)|
|stock	| INTEGER NOT NULL	|Количество на складе (обязательное поле, целое число >= 0)|

## Установка и запуск с GitHub

### Предварительные требования
* Установленный **Git**
* Установленный **Node.js** (версии 18 или выше) и пакетный менеджер **npm**

1. Клонирование репозитория и переход в папку проекта
Откройте терминал (PowerShell, Terminal или Bash) и выполните:

```
git clone 932401.Belokhvostov.Danil.lab7
cd 932401.Belokhvostov.Danil.lab7
```
2. Установка зависимостей
Установите пакеты проекта (express, better-sqlite3 и остальные зависимости из package.json):

```
npm install
```
3. Запуск сервера
По умолчанию приложение запускается на порту 3001 (или на порту из переменной окружения PORT).
Запуск на порту по умолчанию (3001):

```
node src/app.js
```
При первом запуске модуль src/db.js автоматически создаст файл базы данных products.db в корне проекта и инициализирует таблицу products.

## API эндпоинты
Базовый URL : http://localhost:3001/api/products.

# 1. Получить список товаров — GET /api/products

Возвращает массив всех товаров. Поддерживает фильтрацию по цене через query-параметры:

* `?minPrice=100` — товары с ценой `>= 100`
* `?maxPrice=500` — товары с ценой `<= 500`
* `?minPrice=100&maxPrice=500` — товары в диапазоне (аналог `WHERE price BETWEEN 100 AND 500`)

- Статус ответа: `200 OK`
- Статус при ошибке: `400 Bad Request` — если `minPrice` или `maxPrice` не являются числами или отрицательны.
- Пример ответа (без фильтра):

```
[
  {
    "id": 1,
    "name": "Ноутбук",
    "price": 75000.5,
    "stock": 10
  },
  {
    "id": 2,
    "name": "Мышка",
    "price": 1500,
    "stock": 50
  },
  {
    "id": 3,
    "name": "Коврик",
    "price": 300,
    "stock": 100
  }
]
```
- Пример запроса с фильтром: `GET /api/products?minPrice=300&maxPrice=2000`
- Пример ответа с фильтром:

```
[
  {
    "id": 2,
    "name": "Мышка",
    "price": 1500,
    "stock": 50
  },
  {
    "id": 3,
    "name": "Коврик",
    "price": 300,
    "stock": 100
  }
]
```

# 2. Создать товар — `POST /api/products`

Создаёт новый товар в таблице `products`.

- Тело запроса (JSON):

- `name` (`string`, обязательно) — непустая строка после `trim()`.

- `price` (`number`, обязательно) — число >= 0.

- `stock` (`integer`, обязательно) — целое число >= 0.

- Статус при успехе: `201 Created` (возвращает созданный товар из БД).

- Статус при ошибке: `400 Bad Request`, если `name` отсутствует, не является строкой или состоит только из пробелов; `price` не число или отрицательное; `stock` не целое число или отрицательное.

- Пример тела запроса:

```
{
  "name": "Ноутбук",
  "price": 75000.5,
  "stock": 10
}
```

# 3. Обновить остаток товара — `PATCH /api/products/:id`

Обновляет существующий товар по числовому `id`. Разрешено изменение **только поля `stock`**; поля `name` и `price` неизменяемы — если они присутствуют в теле запроса, возвращается `400`.

- Тело запроса (JSON):

```
{
  "stock": 77
}
```

- Статус при успехе: `200 OK` (возвращает обновлённый товар из БД).

- Статусы при ошибках:

- `400 Bad Request` — если `stock` отсутствует, не целое число или отрицательный; либо если в теле есть любые поля кроме `stock` (например, `name`, `price`).
- `404 Not Found` — некорректный `id` или товар с таким `id` не найден.

# 4. Удалить товар — `DELETE /api/products/:id`

Удаляет товар по `id`.

- Статус при успехе: `200 OK` (возвращает `{ "message": "Товар удалён", "id": <id> }`)
- Статус при ошибке: `404 Not Found` — некорректный `id` или товар с таким `id` не найден.

## Проверка запросов в PowerShell
Пока сервер запущен в одном терминале, откройте второй терминал PowerShell в папке проекта и выполните проверки:
# 1. Создание товаров (ожидается 201)
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/products" -ContentType "application/json" -Body '{"name":"Ноутбук","price":75000.5,"stock":10}'
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/products" -ContentType "application/json" -Body '{"name":"Мышка","price":1500,"stock":50}'
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/products" -ContentType "application/json" -Body '{"name":"Коврик","price":300,"stock":100}'

# 2. Пустой name (ожидается 400)
try { Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/products" -ContentType "application/json" -Body '{"name":"   ","price":10,"stock":1}' } catch { $_.Exception.Response.StatusCode.value__;$_.ErrorDetails.Message }

# 3. Отрицательная цена (ожидается 400)
try { Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/products" -ContentType "application/json" -Body '{"name":"X","price":-5,"stock":1}' } catch { $_.Exception.Response.StatusCode.value__;$_.ErrorDetails.Message }

# 4. Отрицательный stock (ожидается 400)
try { Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/products" -ContentType "application/json" -Body '{"name":"X","price":10,"stock":-1}' } catch { $_.Exception.Response.StatusCode.value__;$_.ErrorDetails.Message }

# 5. Получение списка товаров (ожидается 200)
Invoke-RestMethod -Method Get -Uri "http://localhost:3001/api/products"

# 6. Фильтрация по цене (ожидается 200, только «Мышка» и «Коврик»)
Invoke-RestMethod -Method Get -Uri "http://localhost:3001/api/products?minPrice=300&maxPrice=2000"

# 7. Некорректный minPrice (ожидается 400)
try { Invoke-RestMethod -Method Get -Uri "http://localhost:3001/api/products?minPrice=abc" } catch { $_.Exception.Response.StatusCode.value__ }

# 8. PATCH — изменить только stock (ожидается 200)
Invoke-RestMethod -Method Patch -Uri "http://localhost:3001/api/products/2" -ContentType "application/json" -Body '{"stock":77}'

# 9. PATCH — попытка изменить name (ожидается 400)
try { Invoke-RestMethod -Method Patch -Uri "http://localhost:3001/api/products/2" -ContentType "application/json" -Body '{"name":"Новое имя"}' } catch { $_.Exception.Response.StatusCode.value__;$_.ErrorDetails.Message }

# 10. PATCH — отрицательный stock (ожидается 400)
try { Invoke-RestMethod -Method Patch -Uri "http://localhost:3001/api/products/2" -ContentType "application/json" -Body '{"stock":-1}' } catch { $_.Exception.Response.StatusCode.value__;$_.ErrorDetails.Message }

# 11. Несуществующий ID (ожидается 404)
try { Invoke-RestMethod -Method Patch -Uri "http://localhost:3001/api/products/99999" -ContentType "application/json" -Body '{"stock":1}' } catch { $_.Exception.Response.StatusCode.value__ }
try { Invoke-RestMethod -Method Delete -Uri "http://localhost:3001/api/products/99999" } catch { $_.Exception.Response.StatusCode.value__ }

# 12. Удаление товара (ожидается 200)
Invoke-RestMethod -Method Delete -Uri "http://localhost:3001/api/products/3"

## Остановка и сброс базы данных
- Остановка сервера: нажмите Ctrl + C в терминале, где запущен node src/app.js.
- Сброс базы: остановите сервер и удалите файл products.db — при следующем запуске таблица products создастся заново пустой.