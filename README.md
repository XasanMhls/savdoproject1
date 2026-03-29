# SAVDO - Sales Management Dashboard

Production-style full-stack app for small business sales operations.

## Stack
- Frontend: Next.js 14 (App Router, JavaScript), Tailwind CSS, Axios
- Backend: Node.js, Express REST API
- Database: MongoDB Atlas + Mongoose
- Auth: OTP-based login + JWT cookie auth

## Features
- OTP auth (`/login`, `/verify`)
- Protected dashboard routes
- Dashboard stats cards + quick actions
- Products CRUD with validation + optimistic UI
- Sales module with profit calculation + instant stock updates
- Reports: daily, monthly, product-level
- Settings: profile update + logout
- Global error handling + toast notifications + skeleton loaders
- Basic offline support with cached stats/products and offline banner

## Project structure
- `frontend/` - Next.js app
- `backend/` - Express API + MongoDB models
- `.env.example` - environment variable template

## Environment setup
1. Copy `.env.example` to `.env`
2. Fill values:

```env
MONGODB_URI=your_mongodb_connection
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
PORT=5000
CLIENT_URL=http://localhost:3000
OTP_EXPIRES_MINUTES=5
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Run locally
1. Install dependencies:
```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

2. Start both apps:
```bash
npm run dev
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

## API overview
- `POST /api/auth/send-otp`
- `POST /api/auth/verify-otp`
- `POST /api/auth/logout`
- `GET/POST/PUT/DELETE /api/products`
- `GET/POST/DELETE /api/sales`
- `GET /api/dashboard/stats`
- `GET /api/reports/daily`
- `GET /api/reports/monthly`
- `GET /api/reports/products`
- `GET/PUT /api/settings/profile`

## Notes
- OTP is returned as `devOtp` only in non-production mode.
- JWT is set as secure HTTP-only cookie, with in-memory bearer fallback for API interceptor flow.
- No secrets are hardcoded; all sensitive config is env-based.
