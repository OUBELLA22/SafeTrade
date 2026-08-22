# 🛡️ SafeTrade - Digital Product Escrow Marketplace

> Secure digital product transactions with escrow protection. Buy and sell accounts, software, digital files, and services without getting scammed.

![Node](https://img.shields.io/badge/node-18%2B-green)
![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## 📋 Overview

SafeTrade is a digital product marketplace that eliminates scams through:

- **💰 Escrow Protection** - Buyer's money is held securely until they confirm the product works
- **🪪 KYC Verification** - Sellers must verify identity with ID/Passport + Selfie
- **⏱️ Testing Period** - Buyers get 24-72 hours to test products before money is released
- **❓ Verification Questions** - Buyers can ask sellers questions before purchasing
- **⚖️ Dispute Resolution** - Admin team reviews evidence and decides fairly
- **⭐ Trust Score** - Sellers build reputation over time

## 🚀 Quick Start

```bash
cd backend
node src/server.js
```

Open `http://localhost:3000` — that's it! Zero npm packages needed.

## 💰 Transaction Flow

```
Buyer Pays → Escrow Holds → Seller Delivers → Buyer Tests → Confirm/Dispute
     │              │               │              │              │
  525 MAD        Secure         Product         24-72h         Money released
  (500+5%)      holding       transferred      testing        OR refunded
```

## 🪪 KYC Verification Levels

| Level | Requirements | Sell Limit |
|-------|-------------|------------|
| 0 - None | Email only | Cannot sell |
| 1 - Basic | Email + Phone | 500 MAD |
| 2 - Verified ✓ | ID/Passport + Selfie + Date Note | 5,000 MAD |
| 3 - Trusted ⭐ | Verified + 10 successful trades | Unlimited |

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/profile` - Get profile
- `PUT /api/profile` - Update profile

### KYC
- `POST /api/kyc/submit` - Submit ID + Selfie
- `GET /api/kyc/status` - Check status
- `GET /api/admin/kyc/pending` - Pending reviews (Admin)
- `POST /api/admin/kyc/review` - Approve/Reject (Admin)

### Products
- `GET /api/products` - Browse (search, filter, sort, paginate)
- `GET /api/products/:id` - Detail + verification questions
- `POST /api/products` - Create listing (Verified Seller)
- `PUT /api/products/:id` - Update listing
- `POST /api/questions/ask` - Ask seller a question
- `POST /api/questions/answer` - Answer question

### Transactions (Escrow)
- `POST /api/transactions/buy` - Initiate purchase
- `POST /api/transactions/pay` - Confirm payment → Escrow
- `POST /api/transactions/deliver` - Mark delivered (Seller)
- `POST /api/transactions/confirm` - Confirm receipt → Release (Buyer)
- `GET /api/transactions` - List transactions
- `GET /api/transactions/:id` - Transaction detail + chat

### Disputes
- `POST /api/disputes/open` - Open dispute (Buyer)
- `POST /api/disputes/evidence` - Submit evidence
- `POST /api/admin/disputes/resolve` - Resolve (Admin)

### Chat & Notifications
- `POST /api/messages/send` - Send message
- `GET /api/messages/:transactionId` - Chat history
- `GET /api/notifications` - User notifications

## 📦 Product Categories

- 🎮 Gaming Accounts (72h testing)
- 📱 Social Media Accounts (48h testing)
- 💻 Software Licenses (24h testing)
- 📁 Digital Files (24h testing)
- 🌐 Websites & Domains (7 days testing)
- 🔧 Digital Services (48h testing)

## ⚖️ Legal Compliance (Morocco)

| Law | Purpose |
|-----|---------|
| **Law 09-08** (CNDP) | Data protection, encrypted storage, consent |
| **Law 53-05** | Electronic contracts legally valid |
| **Law 31-08** | Consumer protection, withdrawal rights |
| **Law 103-12** | Payment institution requirements |
| **Penal Code Art. 540** | Scammers reported with verified identity |
| **Law 43-05** (AML) | KYC/identity verification |

## 🔒 Security

- Password: PBKDF2 (100,000 iterations + salt)
- Auth: HMAC-SHA256 JWT (7-day expiry)
- Rate Limiting: Per-IP (auth: 20/15min, API: 100/min)
- Input Sanitization: XSS prevention
- File Validation: Image magic byte verification
- KYC Data: ID numbers partially masked

## 🛠️ Technical Details

- **Zero External Dependencies** - Built with Node.js built-in modules only
- **Custom HTTP Server** - Replaces Express
- **Custom JWT** - Native crypto
- **Custom Password Hashing** - PBKDF2
- **JSON File Database** - Development-ready (swap to PostgreSQL for production)

## 📁 Project Structure

```
safetrade/
├── backend/
│   ├── src/
│   │   ├── config/        # DB + constants
│   │   ├── controllers/   # Auth, KYC, Products, Transactions, Disputes, Chat
│   │   ├── middleware/    # Auth + Rate limiting
│   │   ├── routes/        # HTTP router
│   │   ├── utils/         # Helpers (JWT, hashing, validation)
│   │   └── server.js      # Entry point
│   ├── data/              # JSON database (auto-created)
│   └── uploads/           # KYC documents
├── frontend/
│   └── public/
│       ├── index.html     # SPA shell
│       ├── css/           # Styles
│       └── js/            # API client, router, pages, app logic
└── README.md
```

## 📄 License

MIT License

---

**Built with ❤️ for secure digital commerce 🇲🇦**
