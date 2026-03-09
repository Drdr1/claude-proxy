# Claude Proxy Server

A lightweight Node.js proxy that forwards requests from your frontend to Anthropic's Claude API, keeping your API key safe on the server side.

## Endpoint

**POST** `/api/chat`

### Request Body

| Field       | Type     | Required | Default                     |
|-------------|----------|----------|-----------------------------|
| `messages`  | array    | Yes      | —                           |
| `model`     | string   | No       | `claude-sonnet-4-20250514` |
| `max_tokens`| number   | No       | `1024`                      |
| `system`    | string   | No       | —                           |

### Example Request

```json
{
  "messages": [
    { "role": "user", "content": "Hello, Claude!" }
  ],
  "model": "claude-sonnet-4-20250514",
  "max_tokens": 1024
}
```

### Frontend Usage (one-liner plug-in)

```javascript
const PROXY_URL = "https://your-app.onrender.com/api/chat";

async function chat(messages) {
  const res = await fetch(PROXY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  const data = await res.json();
  return data.content[0].text;
}
```

## Deploy to Render

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → **New** → **Web Service**
3. Connect your GitHub repo
4. Render auto-detects settings from `render.yaml`
5. Add environment variable: `ANTHROPIC_API_KEY` = your key
6. Click **Deploy**

Your live URL will be: `https://<your-service-name>.onrender.com`

## Run Locally

```bash
npm install
ANTHROPIC_API_KEY=sk-ant-... node server.js
# Server runs on http://localhost:3000
```

## Health Check

**GET** `/` → `{ "status": "ok", "message": "Claude proxy is running" }`

## Notes

- **Free tier cold starts:** Render's free tier spins down after ~15 min of inactivity. First request after idle takes ~30-50s. All subsequent requests are instant.
- **CORS:** Enabled for all origins by default. To restrict, update the `cors()` config in `server.js`.
