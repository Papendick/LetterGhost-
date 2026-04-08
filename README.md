# 👻 LetterGhost

> An efficient, AI-powered Second Brain / Zettelkasten note-taking system with semantic search and a Modern Pixel Art UI.

![LetterGhost](https://img.shields.io/badge/stack-Next.js%2014-black?style=flat-square&logo=nextdotjs)
![Qdrant](https://img.shields.io/badge/vector%20db-Qdrant-red?style=flat-square)
![Docker](https://img.shields.io/badge/infra-Docker%20Compose-blue?style=flat-square&logo=docker)
![TypeScript](https://img.shields.io/badge/lang-TypeScript-blue?style=flat-square&logo=typescript)

---

## Features

- **Note Management** — Create, edit, and delete Markdown notes with auto-save
- **Semantic Search** — Vector-powered search via Qdrant; falls back to text search if no embedding key is set
- **AI Chat (RAG)** — Ask questions grounded in your notes; Ghost finds the most relevant context automatically
- **Flexible LLM** — Swap between OpenAI, Google Gemini, or a local Ollama model with one env var
- **Modern Pixel Art UI** — Press Start 2P headings, JetBrains Mono body, sharp borders, pixelated drop shadows
- **Persistent storage** — Notes survive container restarts via Docker volumes
- **Three editor modes** — Edit, Preview, and Split side-by-side

---

## Quick Start

### 1. Clone & configure

```bash
git clone <repo-url>
cd LetterGhost-

# Copy the example env file and fill in your values
cp .env.example .env
```

Edit `.env` with your chosen LLM provider (see [LLM Configuration](#llm-configuration) below).

### 2. Launch with Docker Compose

```bash
docker compose up --build
```

The app will be available at **http://localhost:3000**.  
Qdrant dashboard at **http://localhost:6333/dashboard**.

> **First launch** builds the Next.js image, which takes ~2–3 minutes.  
> Subsequent starts are instant.

### 3. Start writing

- Click **+ NOTE** or press `Ctrl+N` to create your first note
- Write in Markdown — preview with the **PREVIEW** / **SPLIT** toggle
- Press `Ctrl+K` or click **👻 GHOST** to open the AI chat panel

---

## LLM Configuration

Open `.env` and set `LLM_PROVIDER` to one of: `openai`, `gemini`, or `ollama`.

### Option A — OpenAI (default)

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
QDRANT_VECTOR_SIZE=1536
```

Get an API key at [platform.openai.com](https://platform.openai.com).

---

### Option B — Google Gemini

```env
LLM_PROVIDER=gemini
GEMINI_API_KEY=AIza...
GEMINI_MODEL=gemini-1.5-flash
GEMINI_EMBEDDING_MODEL=embedding-001
QDRANT_VECTOR_SIZE=768
```

Get an API key at [aistudio.google.com](https://aistudio.google.com).

> **Note:** Gemini's `embedding-001` model outputs 768-dimensional vectors.  
> Set `QDRANT_VECTOR_SIZE=768` accordingly.

---

### Option C — Ollama (local, private)

Run Ollama on your host machine first:

```bash
# Install Ollama: https://ollama.ai
ollama pull llama3.2
ollama pull nomic-embed-text
```

Then configure `.env`:

```env
LLM_PROVIDER=ollama
# Inside Docker, reach the host machine via host.docker.internal
OLLAMA_BASE_URL=http://host.docker.internal:11434
OLLAMA_MODEL=llama3.2
OLLAMA_EMBEDDING_MODEL=nomic-embed-text
QDRANT_VECTOR_SIZE=768
```

On Linux you may need to add `extra_hosts: ["host.docker.internal:host-gateway"]` to the app service in `docker-compose.yml`.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout + fonts
│   ├── page.tsx            # Main UI (sidebar + editor + chat)
│   ├── globals.css         # Pixel art design system + CSS tokens
│   └── api/
│       ├── notes/          # CRUD: GET, POST, PUT, DELETE
│       ├── search/         # POST semantic search
│       └── chat/           # POST RAG chat
├── components/
│   ├── ui/                 # PixelButton, PixelCard, PixelInput, PixelTextarea
│   ├── Sidebar.tsx         # Note list + search bar
│   ├── NoteEditor.tsx      # Title + Markdown editor (edit/preview/split)
│   ├── ChatPanel.tsx       # Sliding AI chat drawer
│   └── StatusBar.tsx       # Bottom pixel status bar
└── lib/
    ├── llm/                # LLM providers (OpenAI, Gemini, Ollama) + factory
    ├── qdrant/             # QdrantClient + vector operations
    ├── embeddings.ts       # getEmbedding() wrapper
    └── notes-store.ts      # File-based note persistence
```

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                 Docker Network                   │
│                                                  │
│  ┌─────────────────┐    ┌──────────────────────┐ │
│  │  Next.js App    │───▶│  Qdrant Vector DB    │ │
│  │  :3000          │    │  :6333               │ │
│  │                 │    └──────────────────────┘ │
│  │  API Routes:    │                             │
│  │  /api/notes     │    ┌──────────────────────┐ │
│  │  /api/search    │───▶│  LLM Provider        │ │
│  │  /api/chat      │    │  (OpenAI/Gemini/      │ │
│  └─────────────────┘    │   Ollama)            │ │
│                          └──────────────────────┘ │
│                                                  │
│  Volumes:                                        │
│  notes_data  → /data/notes (JSON files)          │
│  qdrant_data → /qdrant/storage (vectors)         │
└─────────────────────────────────────────────────┘
```

**RAG Flow:**
1. User sends a question to `/api/chat`
2. Question is embedded using the configured provider
3. Qdrant searches for the top-5 most semantically similar notes
4. Note content is injected into the LLM system prompt
5. LLM generates a grounded answer

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+N` | New note |
| `Ctrl+S` | Save current note |
| `Ctrl+K` | Open AI Ghost chat |
| `Esc` | Close chat panel |
| `Enter` | Send chat message |
| `Shift+Enter` | Newline in chat input |

---

## Development (without Docker)

```bash
# Install pnpm if needed
npm install -g pnpm

# Install dependencies
pnpm install

# Start Qdrant separately (requires Docker)
docker run -p 6333:6333 qdrant/qdrant

# Copy env and configure for local dev
cp .env.example .env
# Set QDRANT_URL=http://localhost:6333 and NOTES_DATA_DIR=./data/notes

# Run dev server
pnpm dev
```

App runs at `http://localhost:3000`.

---

## Switching Providers

1. Stop the stack: `docker compose down`
2. Update `LLM_PROVIDER` (and optionally `QDRANT_VECTOR_SIZE`) in `.env`
3. If you changed the vector size, you'll need to clear the Qdrant collection so it's recreated with the new dimensions:
   ```bash
   docker compose down -v   # removes volumes (also clears notes!)
   # OR just delete the Qdrant collection via the dashboard at :6333/dashboard
   ```
4. Restart: `docker compose up`

---

## Environment Variables Reference

| Variable | Default | Description |
|---|---|---|
| `LLM_PROVIDER` | `openai` | Active LLM provider |
| `OPENAI_API_KEY` | — | OpenAI API key |
| `OPENAI_MODEL` | `gpt-4o-mini` | OpenAI chat model |
| `OPENAI_EMBEDDING_MODEL` | `text-embedding-3-small` | OpenAI embedding model |
| `GEMINI_API_KEY` | — | Google Gemini API key |
| `GEMINI_MODEL` | `gemini-1.5-flash` | Gemini chat model |
| `GEMINI_EMBEDDING_MODEL` | `embedding-001` | Gemini embedding model |
| `OLLAMA_BASE_URL` | `http://ollama:11434` | Ollama server URL |
| `OLLAMA_MODEL` | `llama3.2` | Ollama chat model |
| `OLLAMA_EMBEDDING_MODEL` | `nomic-embed-text` | Ollama embedding model |
| `QDRANT_URL` | `http://qdrant:6333` | Qdrant server URL |
| `QDRANT_COLLECTION` | `notes` | Qdrant collection name |
| `QDRANT_VECTOR_SIZE` | `1536` | Embedding dimensions |
| `NOTES_DATA_DIR` | `/data/notes` | Directory for note JSON files |

---

## License

MIT — build your second brain, keep your ghosts.
