# QuickFix - On-Demand Local Home Services Platform (MERN)

## Folder structure

```
quickfix/
  server/          <- Day 1 (done): Express + MongoDB backend
  client/          <- Day 2: React (Vite) frontend
```

## Backend setup (server/)

1. `cd server`
2. `npm install`
3. Copy `.env.example` to `.env` and fill in:
   - `MONGO_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET` (any long random string)
   - `ADMIN_EMAIL` (college rule: `<roll_no>@lj.ac.in`) and `ADMIN_PASSWORD`
4. `npm run dev`  -> API on http://localhost:5000

The admin account is created automatically on the first start.

## API summary

| Method | Route | Who | What |
|---|---|---|---|
| POST | /api/auth/register | public | Sign up as customer or provider |
| POST | /api/auth/login | public | Login, returns JWT |
| GET | /api/auth/me | logged in | Current user |
| GET | /api/services | public | Search/filter: `category, area, q, minPrice, maxPrice, sort` |
| GET | /api/services/categories | public | Category list |
| GET | /api/services/:id | public | One service |
| GET | /api/services/mine | provider | My services |
| POST/PUT/DELETE | /api/services(/:id) | provider (approved) | CRUD |
| POST | /api/bookings | customer | Create booking (status: pending) |
| GET | /api/bookings/mine | customer/provider | My bookings |
| PATCH | /api/bookings/:id/status | customer/provider | Status workflow |
| POST | /api/reviews | customer | Rate a completed booking |
| GET | /api/reviews/service/:id | public | Reviews of a service |
| GET | /api/admin/stats | admin | Counts |
| GET | /api/admin/users | admin | All users (`?role=provider&approved=false`) |
| PATCH | /api/admin/providers/:id/approve | admin | Approve provider |
| PATCH | /api/admin/users/:id/block | admin | Block/unblock |
| GET | /api/admin/bookings | admin | All bookings |

## Booking status workflow

- Customer creates booking -> `pending`
- Provider: `pending` -> `confirmed` or `rejected`; `confirmed` -> `completed`
- Customer: `pending`/`confirmed` -> `cancelled`
- After `completed`, customer can leave one review (1-5 stars)

## Quick test order (Postman / Thunder Client)

1. Register a provider -> login as admin -> approve the provider
2. Login as provider -> POST /api/services
3. Register a customer -> POST /api/bookings
4. Provider confirms -> completes the booking
5. Customer POST /api/reviews
