# EtsyLens — Profit Analytics for Etsy Sellers

See your real profit per product after Etsy takes its cut. No more spreadsheets.

## Quick start (backend)

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy and edit the env file
cp .env.example .env
# → Add your ETSY_API_KEY and ETSY_SHARED_SECRET from https://www.etsy.com/developers/your-apps

# Run the server
uvicorn main:app --reload --port 8000
```

## Getting your Etsy API credentials

1. Go to https://www.etsy.com/developers and sign in
2. Click "Create a New App"
3. Fill in the app details (name: EtsyLens, description: Profit analytics)
4. Set the callback URL to `http://localhost:3000/auth/callback`
5. Copy the **Keystring** → paste as `ETSY_API_KEY` in `.env`
6. Copy the **Shared Secret** → paste as `ETSY_SHARED_SECRET` in `.env`

## OAuth flow

1. Visit `http://localhost:8000/auth/login`
2. You'll be redirected to Etsy to authorize the app
3. After granting access, you'll be redirected back to the frontend
4. The backend stores your access + refresh tokens securely

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/auth/login` | Start OAuth flow |
| GET | `/auth/callback` | Handle OAuth callback |
| GET | `/api/shop` | Get connected shop info |
| GET | `/api/receipts` | Get shop orders |
| GET | `/api/listings` | Get shop listings |
| POST | `/api/costs/{listing_id}` | Set product costs |
| GET | `/api/dashboard` | Aggregated profit data |
| GET | `/health` | Health check |

## Tech stack

- **Backend**: FastAPI + SQLAlchemy + PostgreSQL (SQLite for dev)
- **Frontend**: React + Vite (coming in Week 4)
- **Auth**: Etsy OAuth 2.0 with PKCE
- **Deploy**: Render (backend) + Vercel (frontend)
