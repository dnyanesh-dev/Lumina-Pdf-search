# Lumina — PDF Research Reader & Annotation Tool

A full-stack, production-ready PDF reader with text highlighting, annotation, and note-taking capabilities. Built with Next.js 14, TypeScript, Tailwind CSS, Prisma, and PostgreSQL.

---

## ✨ Features

- **Document Library** — Upload, search, and manage PDF files
- **PDF Viewer** — Smooth rendering via `react-pdf-highlighter` (PDF.js under the hood)
- **Highlight System** — Select text to create colour-coded highlights
- **Notes & Tags** — Add notes and tags to each highlight
- **Highlights Sidebar** — Browse all annotations; click to jump to location in PDF
- **Search** — Full-text search across highlights, notes, and tags
- **Filter** — Filter highlights by tag or page number
- **Zoom Controls** — 50 % – 200 % zoom levels
- **Dark / Light Mode** — System-aware with manual toggle and localStorage persistence
- **Drag-and-Drop Upload** — Drop a PDF onto the sidebar to upload instantly

---

## 🗂 Project Structure

```
pdf-reader/
├── prisma/
│   ├── schema.prisma              # Database schema (Document, Highlight)
│   └── migrations/
│       └── 20240101000000_init/
│           └── migration.sql      # Initial migration
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── documents/
│   │   │   │   ├── route.ts       # GET (list) + POST (upload)
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts   # GET, PATCH, DELETE by ID
│   │   │   │       └── highlights/
│   │   │   │           └── route.ts # GET + POST highlights
│   │   │   ├── highlights/
│   │   │   │   └── [highlightId]/
│   │   │   │       └── route.ts   # PATCH, DELETE highlight
│   │   │   └── uploads/
│   │   │       └── [filename]/
│   │   │           └── route.ts   # Serve PDF files from disk
│   │   ├── globals.css            # Global styles + CSS variables
│   │   ├── layout.tsx             # Root layout
│   │   └── page.tsx               # Entry point
│   ├── components/
│   │   ├── layout/
│   │   │   ├── MainLayout.tsx     # Orchestrates all panels
│   │   │   └── TopBar.tsx         # Title, search, zoom, theme
│   │   ├── pdf/
│   │   │   ├── PDFViewer.tsx      # PDF rendering + highlight integration
│   │   │   ├── HighlightTip.tsx   # Floating toolbar on text selection
│   │   │   └── HighlightPopup.tsx # Hover popup on existing highlight
│   │   ├── sidebar/
│   │   │   ├── DocumentSidebar.tsx # Left sidebar — document library
│   │   │   └── HighlightsSidebar.tsx # Right sidebar — highlights list
│   │   └── ui/
│   │       ├── Badge.tsx
│   │       ├── DropZone.tsx
│   │       ├── EmptyState.tsx
│   │       ├── Spinner.tsx
│   │       └── Tooltip.tsx
│   ├── hooks/
│   │   ├── useDocuments.ts
│   │   ├── useHighlights.ts
│   │   └── useTheme.ts
│   ├── lib/
│   │   ├── prisma.ts              # Prisma singleton
│   │   └── utils.ts               # cn(), formatDate(), etc.
│   └── types/
│       ├── index.ts               # Shared TypeScript types
│       └── pdf.d.ts               # react-pdf-highlighter type declarations
├── uploads/                       # PDF file storage (git-ignored, Docker-volumed)
│   └── .gitkeep
├── .env.example
├── .gitignore
├── Dockerfile                     # Production multi-stage build
├── Dockerfile.dev                 # Development build
├── docker-compose.yml             # Dev: hot-reload + Postgres
├── docker-compose.prod.yml        # Production deployment
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## 🚀 Quick Start — Docker (Recommended)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) ≥ 4.x
- Docker Compose v2 (included with Docker Desktop)

### 1. Clone & configure

```bash
git clone <your-repo-url> lumina
cd lumina
cp .env.example .env
```

The default `.env` values work out of the box with Docker Compose.

### 2. Start the stack

```bash
docker compose up --build
```

This will:
1. Pull the `postgres:16-alpine` image and start a database
2. Build the Next.js dev image
3. Run Prisma migrations (create tables)
4. Start Next.js on **http://localhost:3000**

> First boot takes ~2 minutes while npm installs packages inside the container.

### 3. Open the app

Navigate to **http://localhost:3000** in your browser.

### 4. Stop

```bash
docker compose down          # Stop containers, preserve data volumes
docker compose down -v       # Stop and DELETE all data (fresh start)
```

---

## 💻 Local Development (Without Docker)

### Prerequisites
- Node.js ≥ 20
- PostgreSQL ≥ 14 running locally

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set your local PostgreSQL connection string:

```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/lumina_db"
```

### 3. Set up the database

```bash
# Create the database (if it doesn't exist)
createdb lumina_db

# Push schema and generate Prisma client
npm run db:push
```

Or use migrations:

```bash
npm run db:migrate
```

### 4. Start the dev server

```bash
npm run dev
```

App is available at **http://localhost:3000**.

---

## 🏭 Production Deployment

### Using docker-compose.prod.yml

```bash
# Set a strong password
cp .env.example .env.prod
nano .env.prod   # set POSTGRES_PASSWORD

# Deploy
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

### Environment variables for production

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | Full PostgreSQL connection string |
| `POSTGRES_PASSWORD` | ✅ | Database password |
| `POSTGRES_USER` | No | DB user (default: `lumina`) |
| `POSTGRES_DB` | No | DB name (default: `lumina_db`) |
| `NODE_ENV` | No | Set to `production` automatically |

### Next.js standalone output

The production `Dockerfile` uses `next build` with `output: 'standalone'` mode for minimal image size. Add this to `next.config.js` for production:

```js
// next.config.js
const nextConfig = {
  output: 'standalone',  // add this for production Docker
  // ... rest of config
};
```

---

## 📡 API Reference

### Documents

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/documents` | List all documents. Query: `?search=` |
| `POST` | `/api/documents` | Upload a PDF. Body: `multipart/form-data` with `file` field |
| `GET` | `/api/documents/:id` | Get document with highlights |
| `PATCH` | `/api/documents/:id` | Update title or pageCount |
| `DELETE` | `/api/documents/:id` | Delete document + file + all highlights |

### Highlights

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/documents/:id/highlights` | List highlights. Query: `?search=&tag=&page=` |
| `POST` | `/api/documents/:id/highlights` | Create a highlight |
| `PATCH` | `/api/highlights/:highlightId` | Update color, note, or tags |
| `DELETE` | `/api/highlights/:highlightId` | Delete a highlight |

### File Serving

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/uploads/:filename` | Stream a PDF file |

---

## 🛠 Useful Scripts

```bash
npm run dev           # Start development server
npm run build         # Build for production
npm run start         # Start production server
npm run lint          # Run ESLint

npm run db:generate   # Regenerate Prisma client after schema changes
npm run db:push       # Push schema to DB (dev, no migration file)
npm run db:migrate    # Create and run a migration
npm run db:studio     # Open Prisma Studio (GUI for your DB)
```

---

## 🗄 Database Schema

```prisma
model Document {
  id          String      @id @default(cuid())
  title       String
  filename    String
  filepath    String
  filesize    Int
  pageCount   Int         @default(0)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  highlights  Highlight[]
}

model Highlight {
  id         String   @id @default(cuid())
  documentId String
  document   Document @relation(...)
  color      String   @default("#FFEB3B")
  quote      String
  note       String?
  tags       String[]
  pageNumber Int
  position   Json     # Stores PDF coordinate data
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
```

---

## 🎨 Design System

The app uses CSS custom properties for theming:

| Variable | Purpose |
|----------|---------|
| `--bg-primary` | Page background |
| `--bg-sidebar` | Sidebar background |
| `--bg-card` | Card / elevated surface |
| `--text-primary` | Main text |
| `--text-secondary` | Secondary / label text |
| `--text-muted` | Placeholder / hint text |
| `--accent-primary` | Brand amber (`#D97706`) |
| `--border-color` | Subtle borders |

All variables have light and dark variants toggled via the `.dark` class on `<html>`.

---

## 🔍 Troubleshooting

**"Cannot connect to database"**
- Ensure PostgreSQL is running: `pg_isready -h localhost`
- Check `DATABASE_URL` in `.env`
- With Docker: wait for `postgres` service to be healthy (`docker compose ps`)

**"PDF not loading"**
- The file must be served via `/api/uploads/:filename`
- Check the `uploads/` directory has write permissions
- Verify `NEXT_PUBLIC_*` env vars are not needed (API routes handle file serving)

**"Highlight positions misaligned after zoom"**
- Positions are stored at the scale the highlight was created
- `react-pdf-highlighter` handles coordinate scaling automatically
- If issues persist, delete and re-create the highlight at the current zoom

**"Prisma client not found"**
- Run `npm run db:generate` to regenerate the client
- Inside Docker, rebuild the image: `docker compose up --build`

---

## 📦 Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `next` | 14.x | Full-stack React framework |
| `react-pdf-highlighter` | 6.x | PDF rendering + highlight engine |
| `pdfjs-dist` | 4.x | PDF.js (used by react-pdf-highlighter) |
| `@prisma/client` | 5.x | Type-safe database ORM |
| `tailwindcss` | 3.x | Utility-first CSS |
| `lucide-react` | latest | Icon library |
| `zod` | 3.x | Runtime validation |
| `uuid` | 9.x | ID generation |

---

## 📄 License

MIT
