# Watin Store - Backend (Phase 1)

## Run
```bash
docker compose up -d        # MongoDB (27017) + Mongo Express (http://localhost:8081)
npm install
npm run seed                # admin + categories + settings + sample products
npm run dev                 # API on http://localhost:5000/api
```
Admin login (from .env): admin@watin.store / Admin@12345

## Auth endpoints (/api/auth)
POST /register | POST /login | POST /logout | GET /me | PATCH /me
PATCH /change-password | POST /forgot-password | PATCH /reset-password/:token
GET /verify-email/:token
