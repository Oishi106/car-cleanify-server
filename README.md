<div align="center">

<img src="https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1400&q=85" alt="CarCleanify Backend Banner" width="100%" height="240" style="object-fit: cover; border-radius: 16px;" />

<br /><br />

# ⚙️ CarCleanify — Backend API & Real-Time Engine

**Scalable Node.js, Express, MongoDB, Socket.io, Stripe & Gemini AI Backend powering CarCleanify**

[![API Status](https://img.shields.io/badge/API_Health-Live_on_Render-10B981?style=for-the-badge&logo=render&logoColor=white)](https://car-cleanify-server.onrender.com/health)
[![Frontend Live](https://img.shields.io/badge/Frontend-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://car-cleanify-tau.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Server_Repo-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Oishi106/car-cleanify-server)

</div>

---

## 🛠️ Tech Stack

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express_4.18-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose_8-880000?style=for-the-badge&logo=mongoose&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io_4.8-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe_SDK-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Google_GenAI_SDK-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)
![JWT](https://img.shields.io/badge/JWT_Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Multer](https://img.shields.io/badge/Multer_Uploads-F59E0B?style=for-the-badge&logo=files&logoColor=white)

</div>

---

## 🚀 Core Backend Modules

| Module | Key Responsibilities |
| :--- | :--- |
| 🔐 **Auth & RBAC** | Bcrypt hashing, Dual-JWT verification (`JWT_SECRET` + `NEXTAUTH_SECRET`), `adminOnly` guards, and secret `ADMIN_ACCESS_CODE` registration. |
| 📅 **Slot Capacity Engine** | Real-time bay availability (`MAX_BAYS_PER_SLOT = 3`), `409 Conflict` double-booking guard, and live `slots:updated` WebSocket broadcasts. |
| 💳 **Stripe Payment API** | Hosted Checkout session builder, idempotent `verify-session` confirmation, and raw-body `express.raw()` webhook signature handler. |
| 📡 **Socket.io Real-Time Hub** | Authenticated user (`user:<id>`) & `admins` rooms streaming live order status updates, chat messages, voice notes, and typing/recording state. |
| 🤖 **Gemini 3.5 AI Engine** | Multimodal image + text vehicle diagnosis (`gemini-3.5-flash-lite`) grounded in MongoDB catalog IDs + Bangla/English audio transcription (`/api/ai/transcribe`). |
| 📁 **Media Upload Service** | `Multer` image uploads (`5MB` limit, Admin-only) & voice clip uploads (`10MB` limit, Auth) served via `/uploads`. |

---

## 📡 API Endpoints

| Group | Endpoint Base | Available Routes |
| :--- | :--- | :--- |
| 🩺 **Health** | `/health` | `GET /health` |
| 🔐 **Auth** | `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `PUT /profile`, `PUT /password` |
| 🚿 **Services** | `/api/products` | `GET /`, `GET /:idOrSlug`, `POST/PUT/DELETE` (Admin), `POST /:id/reviews` |
| 🛒 **Shop** | `/api/shop` | `GET /`, `GET /:idOrSlug`, `POST/PUT/DELETE` (Admin) |
| 🛍️ **Cart** | `/api/cart` | `GET /`, `POST /`, `DELETE /:itemId`, `DELETE /clear` |
| 📦 **Orders** | `/api/orders` | `GET /availability`, `POST /`, `GET /my`, `GET /` (Admin), `PUT /:id/status`, `PUT /:id/cancel` |
| 💳 **Payments** | `/api/payments` | `GET /config`, `POST /create-checkout-session`, `POST /verify-session`, `POST /webhook` |
| 💬 **Chat** | `/api/chat` | `GET /my`, `POST /`, `PUT /read`, `GET /threads` (Admin), `GET /threads/:userId` (Admin) |
| 📤 **Uploads** | `/api/upload` | `POST /` (Admin images), `POST /voice` (Auth voice clips) |
| 🤖 **AI Advisor** | `/api/ai` | `POST /recommend`, `POST /transcribe` |
| 👥 **Users & Categories** | `/api/users`, `/api/categories` | Admin user role/status controls & catalog categories |

---

## 📁 Folder Structure

```text
car-cleanify-server/
├── server.js                      # Express app, HTTP server, Socket.io & middleware
├── seeder.js                      # Database seeder (categories, services, shop products)
├── fixImages.js                   # Non-destructive catalog image URL updater
├── config/db.js                   # MongoDB connection
├── middleware/
│   ├── auth.js                    # protect & adminOnly JWT guards
│   └── errorHandler.js            # Centralized JSON error handler
├── models/                        # User, Product, ShopProduct, Order, Category/Cart, ChatMessage
├── controllers/                   # auth, product, shop, cart, order, payment, chat, ai
├── routes/                        # Express routers mapped under /api/*
├── utils/orderSocket.js           # Shared Socket.io order & slot event emitters
└── uploads/                       # Uploaded product images & voice notes
```

---

## ⚙️ Local Setup & Scripts

1. **Clone & install**
   ```bash
   git clone https://github.com/Oishi106/car-cleanify-server.git
   cd car-cleanify-server
   npm install
   ```

2. **Create `.env`**
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=your_mongodb_atlas_uri
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRE=30d
   NEXTAUTH_SECRET=your_nextauth_secret_must_match_frontend
   ADMIN_ACCESS_CODE=CARCLEANIFY-ADMIN
   CLIENT_URL=http://localhost:3000
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=
   STRIPE_CURRENCY=bdt
   GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Available Commands**
   ```bash
   npm run dev          # Start Express + Socket.io with nodemon
   npm start            # Start production Node server
   npm run seed         # Seed categories, services & shop products
   npm run seed:destroy # Clear seeded catalog data
   npm run fix:images   # Fix legacy broken image URLs cleanly
   ```

---

<div align="center">
  Backend Service for <a href="https://car-cleanify-tau.vercel.app"><strong>CarCleanify</strong></a> · Built with Node.js, Express, MongoDB & Socket.io
</div>
