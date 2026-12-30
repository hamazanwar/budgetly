# Budgetly — Full-stack Budget Planner

A responsive personal finance planner with authentication, income/expense tracking, monthly budgets, savings goals, analytics, currency selection, and dark/light themes.

## Stack
- Frontend: React, Vite, React Router, Axios, Recharts, Lucide React
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs
- Currency: INR, USD, EUR, GBP, AED, CAD, AUD, JPY (display preference; values are not converted)

## Requirements
Node.js 20+ and MongoDB Atlas or local MongoDB.

## Setup
1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and `JWT_SECRET`.
2. In one terminal:
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. In another terminal:
   ```bash
   cd client
   npm install
   npm run dev
   ```
4. Open the Vite URL (usually http://localhost:5173), register an account, and start planning.

## Production build
```bash
cd client && npm run build
```
Set `CLIENT_URL` on the API server to your deployed frontend URL. Set `VITE_API_URL` in the frontend environment to your deployed API base URL (including `/api`).

## Notes
- Each user's transactions, budgets, and goals are private and protected by JWT authentication.
- Currency selection changes display formatting only. It does not perform live currency conversion or alter stored amounts.
- This project does not include payment processing or connect to bank accounts.
