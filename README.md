# mydoc

Vue 3 + Vuetify clinic app with a local Node.js API (SQLite + JWT). The Node server serves both the API and the built UI as a static app.

## Project setup

```
npm install
```

### Development (API + UI with Vite proxy)

```
npm run dev
```

- UI: http://localhost:5173 (proxies API calls to the local Node server)
- API: http://localhost:8080

### Production

Build the UI, then start the Node server (serves `dist/` + API):

```
npm run build
npm start
```

Open http://localhost:8080

### Default login

- Email: `admin@mydoc.local`
- Password: `admin123`

### Environment

`.env` / `.env.development`:

```
VITE_API_BASE_URL=
JWT_SECRET=mydoc-dev-secret-change-me
PORT=8080
SEED_USERNAME=admin@mydoc.local
SEED_PASSWORD=admin123
```

Leave `VITE_API_BASE_URL` empty so the UI calls the same-origin local API.

### API overview

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/login` | No | Exchange username/password for client credentials |
| POST | `/token` | No | Exchange client credentials for a JWT |
| GET/POST | `/medicines/*` | Bearer JWT | Medicine CRUD |
| GET/POST | `/patient/*` | Bearer JWT | Patient + visit history CRUD |
