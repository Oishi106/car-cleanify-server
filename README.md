# ⚙️ CarCleanify — Backend API (Express + MongoDB + Socket.io)

Production-ready REST API, real-time WebSocket server, Stripe Checkout handler, media upload service, and Gemini AI diagnostic engine powering **CarCleanify**.

---

## 🌐 Live API & Repositories

| Resource | URL |
| :--- | :--- |
| **Live API (Render)** | https://car-cleanify-server.onrender.com |
| **Health Endpoint** | https://car-cleanify-server.onrender.com/health |
| **Live Frontend (Vercel)** | https://car-cleanify-tau.vercel.app |
| **Backend Repo** | https://github.com/Oishi106/car-cleanify-server |
| **Frontend Repo** | https://github.com/Oishi106/car-cleanify-client |

---

## ✨ Core Capabilities

- **Dual-JWT Authentication & RBAC:** Register, login, profile updates, password updates, and `adminOnly` role guards supporting both Express JWT (`JWT_SECRET`) and NextAuth JWT (`NEXTAUTH_SECRET`) in `middleware/auth.js`. Admin registration requires `ADMIN_ACCESS_CODE`.
- **Services, Shop & Cart Engine:** Full CRUD for detailing services (`Product`), car care shop items (`ShopProduct` with automatic stock deduction), categories, reviews, and MongoDB-synced user carts (`Cart`).
- **Studio Bay Capacity & Double-Booking Guard:** `GET /api/orders/availability?date=YYYY-MM-DD` computes live bay availability (`MAX_BAYS_PER_SLOT = 3`), rejects overbooked service slots with `409 Conflict`, and broadcasts `slots:updated` over `Socket.io`.
- **Stripe Checkout & Webhook Verification:** `POST /api/payments/create-checkout-session`, idempotent `POST /api/payments/verify-session`, and signature-verified `POST /api/payments/webhook` (mounted with `express.raw` prior to JSON body parsing).
- **Real-Time Orders & Support Chat (`Socket.io`):** JWT-authenticated WebSocket rooms (`user:<id>`, `admins`) pushing `order:created`, `order:status_updated`, `chat:new_message`, `chat:typing` (`typing` / `recording`), and `chat:thread_read`.
- **Media Upload Service (`multer`):** Admin image uploads (`POST /api/upload`, max 5MB) and authenticated member/admin voice note uploads (`POST /api/upload/voice`, max 10MB) served via `/uploads`.
- **Google Gemini AI Advisor (`@google/genai`):** `POST /api/ai/recommend` (`gemini-3.5-flash-lite` multimodal text + image analysis + catalog-grounded fallback) and `POST /api/ai/transcribe` (Bangla/English voice-to-text transcription).

---

## 🛠️ Tech Stack

- **Runtime & Framework:** Node.js, Express `4.18.2`
- **Database:** MongoDB & Mongoose `8.0.3`
- **Real-Time:** Socket.io `4.8.4`
- **Payments:** Stripe `23.3.0`
- **AI:** `@google/genai` `3.11.1` (`gemini-3.5-flash-lite`)
- **Security & Utilities:** `jsonwebtoken`, `bcryptjs`, `cors`, `express-rate-limit`, `multer`, `validator`, `morgan`

---

## 📁 Folder Structure

```text
car-cleanify-server/
├── server.js                      # Express app, HTTP server, Socket.io & route mounting
├── seeder.js                      # Seed services, shop products & categories
├── fixImages.js                   # Non-destructive MongoDB image URL migration
├── config/db.js                   # MongoDB Atlas connection
├── middleware/
│   ├── auth.js                    # protect & adminOnly middleware
│   └── errorHandler.js            # Global Express error handler
├── models/
│   ├── User.js
│   ├── Product.js                 # Detailing service packages + reviews
│   ├── ShopProduct.js             # Physical car care shop inventory
│   ├── Order.js                   # Bookings, shop orders & Stripe paymentResult
│   ├── Category.js                # Category & Cart schemas
│   └── ChatMessage.js             # Persistent text & voice chat messages
├── controllers/
│   ├── authController.js
│   ├── productController.js
│   ├── shopController.js
│   ├── cartController.js
│   ├── orderController.js
│   ├── paymentController.js
│   ├── chatController.js
│   └── aiController.js
├── routes/
│   ├── authRoutes.js
│   ├── productRoutes.js
│   ├── shopRoutes.js
│   ├── cartRoutes.js
│   ├── orderRoutes.js
│   ├── paymentRoutes.js
│   ├── chatRoutes.js
│   ├── uploadRoutes.js
│   ├── userRoutes.js
│   ├── categoryRoutes.js
│   └── aiRoutes.js
├── utils/orderSocket.js           # Shared Socket.io order & slot broadcasters
└── uploads/                       # Stored image & voice assets
```

---

## 📡 API Endpoints Overview

| Group | Base Path | Highlights |
| :--- | :--- | :--- |
| **Health** | `/health` | `GET` server status check |
| **Auth** | `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `PUT /profile`, `PUT /password` |
| **Services** | `/api/products` | `GET` list/slug, `POST/PUT/DELETE` (Admin), `POST /:id/reviews` |
| **Shop** | `/api/shop` | `GET` list/slug, `POST/PUT/DELETE` (Admin) |
| **Cart** | `/api/cart` | `GET`, `POST`, `DELETE /:itemId`, `DELETE /clear` |
| **Orders** | `/api/orders` | `GET /availability`, `POST /`, `GET /my`, `GET /` (Admin), `PUT /:id/status`, `PUT /:id/cancel` |
| **Payments** | `/api/payments` | `GET /config`, `POST /create-checkout-session`, `POST /verify-session`, `POST /webhook` |
| **Chat** | `/api/chat` | `GET /my`, `POST /`, `PUT /read`, `GET /threads` (Admin), `GET /threads/:userId` (Admin) |
| **Uploads** | `/api/upload` | `POST /` (Admin images), `POST /voice` (Auth audio notes) |
| **AI** | `/api/ai` | `POST /recommend`, `POST /transcribe` |
| **Users & Categories** | `/api/users`, `/api/categories` | Admin user role/status controls & category listing |

---

## ⚙️ Local Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/Oishi106/car-cleanify-server.git
cd car-cleanify-server
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root of `car-cleanify-server`:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d
NEXTAUTH_SECRET=your_nextauth_secret_must_match_frontend
ADMIN_ACCESS_CODE=CARCLEANIFY-ADMIN

CLIENT_URL=http://localhost:3000

STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=
STRIPE_CURRENCY=bdt

GEMINI_API_KEY=your_google_ai_studio_api_key
```

### 4. Seed initial catalog (optional)
```bash
npm run seed
```

### 5. Run the server
```bash
# Development (nodemon)
npm run dev

# Production
npm start
```

---

## 📜 Scripts

| Command | Description |
| :--- | :--- |
| `npm start` | Start Node.js production server |
| `npm run dev` | Start development server with `nodemon` |
| `npm run seed` | Seed sample categories, services & shop products |
| `npm run seed:destroy` | Clear seeded catalog data |
| `npm run fix:images` | Replace legacy broken image URLs non-destructively |

---

## ☁️ Deployment (Render)

1. Create a **Web Service** on [Render](https://render.com) connected to `Oishi106/car-cleanify-server`.
2. Build Command: `npm install` · Start Command: `npm run start`.
3. Whitelist `0.0.0.0/0` in MongoDB Atlas **Network Access**.
4. Set all Environment Variables above with `NODE_ENV=production` and `CLIENT_URL=https://car-cleanify-tau.vercel.app`.
