# Варта Світла — Система оцінювання табору

Веб-система для автоматизації оцінювання команд на духовно-патріотичному таборі **Варта Світла**.

## Стек

| Частина | Технологія | Деплой |
|---------|-----------|--------|
| Frontend | React + Vite + Tailwind | **Vercel** |
| Backend | Node.js + Express + Prisma | **Railway** |
| База даних | PostgreSQL | **Railway** |

## Функціонал

- **10 команд** за кольорами
- **6 конкурсів** з окремими наставниками
- **Таборовий склад** — оцінює команди у своєму конкурсі (0–10 балів)
- **Директорський склад** — вносить/редагує оцінки за будь-який конкурс, штрафує команди
- **Публічна таблиця** — live-рейтинг для всіх учасників

## Локальний запуск

### 1. Backend

```bash
cd server
cp .env.example .env
# Вкажіть DATABASE_URL (PostgreSQL)
npm install
npm run db:push
npm run db:seed
npm run dev
```

API: `http://localhost:3001`

### 2. Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Сайт: `http://localhost:5173`

## Тестові акаунти

| Роль | Логін | Пароль |
|------|-------|--------|
| Директорський склад | `director` | `director2025` |
| Веселі ігри | `veseli` | `mentor2025` |
| Майстер Клас | `master` | `mentor2025` |
| Настільні Ігри | `nastilni` | `mentor2025` |
| Спортивні ігри | `sport` | `mentor2025` |
| Тік Ток Секція | `tiktok` | `mentor2025` |
| Підготовка до сценок | `scenky` | `mentor2025` |

> ⚠️ Змініть паролі перед продакшеном!

## Деплой

### Railway (Backend + PostgreSQL)

1. Створіть проєкт на [railway.app](https://railway.app)
2. Додайте **PostgreSQL** plugin
3. Додайте сервіс з папки `server/`
4. Змінні середовища:
   - `DATABASE_URL` — автоматично від PostgreSQL
   - `JWT_SECRET` — довгий випадковий рядок
   - `CORS_ORIGIN` — URL вашого Vercel-сайту

### Vercel (Frontend)

1. Імпортуйте репозиторій на [vercel.com](https://vercel.com)
2. Root Directory: `client`
3. Змінна середовища:
   - `VITE_API_URL` — URL Railway API (наприклад `https://your-app.up.railway.app/api`)

## Структура

```
TSystem/
├── client/          # React frontend → Vercel
│   ├── src/
│   │   ├── pages/   # Сторінки
│   │   ├── components/
│   │   └── lib/     # API клієнт
│   └── vercel.json
├── server/          # Express API → Railway
│   ├── src/
│   │   ├── routes/
│   │   └── middleware/
│   └── prisma/      # Схема БД + seed
└── README.md
```
