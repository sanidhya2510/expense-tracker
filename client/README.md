## Expense Analysis Client

### Getting started

1. Install dependencies:

```bash
cd client
npm install
```

2. Start the dev server:

```bash
npm run dev
```

The app will run on `http://localhost:5173` by default.

### API configuration

The frontend expects the backend at `http://localhost:4000/api` by default.  
You can customise this by creating a `.env` file in `client`:

```bash
VITE_API_BASE_URL=http://localhost:4000/api
```


