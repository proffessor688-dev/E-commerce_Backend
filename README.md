# Ecommerce Backend (Node + Express + MongoDB)

A full backend API for an ecommerce app with:
- JWT authentication
- Role-based access (`customer`, `admin`)
- Categories and products
- User cart
- Order creation and status lifecycle
- Validation and centralized error handling

## Tech
- Node.js
- Express
- MongoDB + Mongoose
- JWT + bcrypt
- express-validator

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env template:
   ```bash
   copy .env.example .env
   ```
3. Update `.env` values.
4. Run dev server:
   ```bash
   npm run dev
   ```

## Environment Variables
- `PORT`
- `NODE_ENV`
- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CORS_ORIGIN`
- `TAX_RATE`
- `SHIPPING_FEE`
- `ADMIN_EMAIL` (for seed)
- `ADMIN_PASSWORD` (for seed)

## Seed Admin
```bash
npm run seed:admin
```

## API Routes
### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Users (Admin)
- `GET /api/users`
- `PATCH /api/users/:id/role`

### Categories
- `GET /api/categories`
- `POST /api/categories` (admin)
- `PUT /api/categories/:id` (admin)
- `DELETE /api/categories/:id` (admin)

### Products
- `GET /api/products?q=&category=&minPrice=&maxPrice=&page=&limit=`
- `GET /api/products/:id`
- `POST /api/products` (admin)
- `PUT /api/products/:id` (admin)
- `DELETE /api/products/:id` (admin, soft delete)

### Cart (Customer)
- `GET /api/cart`
- `POST /api/cart/items`
- `PUT /api/cart/items`
- `DELETE /api/cart/items/:productId`
- `DELETE /api/cart`

### Orders
- `POST /api/orders`
- `GET /api/orders/my`
- `GET /api/orders/:id`
- `GET /api/orders` (admin)
- `PATCH /api/orders/:id/status` (admin)

## Notes
- Add payment gateway integration (Stripe/Razorpay/PayPal) in order flow for card mode.
- Product delete is soft delete via `isActive = false`.
