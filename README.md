# 🏧 ATM Simulator

Full-stack ATM web app with Next.js 16, MongoDB, and TypeScript.

## Features

-  4-digit PIN login with JWT
-  Check balance in real-time
-  Withdraw/Deposit money
-  Transaction history
-  Create new account
-  Auto logout after inactivity

## Tech Stack

- **Frontend:** Next.js 16, TypeScript, Tailwind CSS
- **Backend:** Next.js API routes, JWT, bcryptjs
- **Database:** MongoDB Atlas, Mongoose

## Quick Start

```bash
# Clone
git clone git@github.com:arya23923/atm.git
cd atm

# Install
npm install

# Create .env.local
cat > .env.local << EOF
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/atm
JWT_SECRET=your_secret_key_32_chars_min
SESSION_TIMEOUT=300000
EOF

# Seed database
npm run seed

# Run dev server
npm run dev
```

## Demo Credentials

| Field          | Value    |
| -------------- | -------- |
| Account Number | `ACC001` |
| PIN            | `1234`   |

## API Endpoints

| Method | Endpoint                    | Description         |
| ------ | --------------------------- | ------------------- |
| POST   | `/api/login`                | Login user          |
| POST   | `/api/register`             | Create account      |
| GET    | `/api/account/me`           | Get balance         |
| POST   | `/api/transaction/deposit`  | Deposit money       |
| POST   | `/api/transaction/withdraw` | Withdraw money      |
| GET    | `/api/transactions/me`      | Transaction history |
| POST   | `/api/logout`               | Logout              |

## Deployment

### Deploy to Vercel

deployed link : atm-ten-phi.vercel.app

## Commands

```bash
npm run lint      # Check code quality
npm run build     # Production build
npm run start     # Run production server
```

## Project Structure

```text
atm-app/
├── app/
│   ├── api/           # API routes
│   ├── dashboard/     # Dashboard page
│   ├── login/         # Login page
│   ├── register/      # Register page
│   ├── transaction/   # Transaction page
│   └── history/       # History page
├── lib/
│   ├── models/        # MongoDB models
│   ├── auth.ts        # JWT helpers
│   └── db.ts          # Database connection
└── public/            # Static assets
```
