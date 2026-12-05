# FastAPI Blog

A blog with a FastAPI + SQLAlchemy API and a Next.js frontend.

| Folder | What | Stack |
|---|---|---|
| `backend/` | JSON API under `/api` | FastAPI, SQLAlchemy, SQLite, uv |
| `frontend/` | Web app | Next.js, TanStack Query, Tailwind, shadcn/ui |

## Running locally

Backend (http://localhost:8000):

```sh
cd backend
uv sync
uv run fastapi dev main.py
```

Frontend (http://localhost:3000):

```sh
cd frontend
npm install
cp .env.example .env.local   # sets NEXT_PUBLIC_API_URL
npm run dev
```

Run the backend from inside `backend/`: the database (`blog.db`) and `templates/` paths are relative to the working directory.
