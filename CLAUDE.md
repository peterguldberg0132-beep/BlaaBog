# Blå Bog — Claude Guide

## What this project is

A Danish school yearbook web app ("Blå Bog" = Blue Book). Students write personal pages with rich text and media; teachers (admins) manage classes and users. All UI text is in Danish.

## Running the project

```bash
./start.sh          # starts both backend and frontend together
```

Or manually:
```bash
# Backend (runs on http://localhost:5126)
cd BlaaBogAPI && dotnet run

# Frontend (runs on http://localhost:4200)
cd frontend && ng serve --port 4200
```

Default admin login: `admin@skole.dk` / `Admin123!`

## Architecture

```
BlaaBog/
├── BlaaBogAPI/          # .NET 9 ASP.NET Core REST API
│   ├── Controllers/     # AuthController, PagesController, ClassesController, UsersController
│   ├── Models/          # User, Page, MediaFile, Class (EF Core entities)
│   ├── DTOs/            # Record types for request/response shapes
│   ├── Services/        # TokenService (JWT), FileService (disk uploads)
│   ├── Data/            # AppDbContext (SQLite via EF Core)
│   ├── Migrations/      # EF Core migrations
│   └── Uploads/         # Uploaded media files (served at /uploads/{guid}.ext)
└── frontend/            # Angular 21 SPA
    └── src/app/
        ├── core/
        │   ├── services/    # auth.service.ts, api.service.ts, auth.interceptor.ts
        │   └── guards/      # auth.guard.ts, adminGuard
        ├── features/
        │   ├── auth/        # login.component.ts
        │   ├── book/        # book.component.ts (main yearbook grid + modal)
        │   ├── page-editor/ # page-editor.component.ts, my-pages.component.ts
        │   └── admin/       # admin.component.ts (classes + users management)
        └── shared/
            └── components/  # navbar.component.ts
```

## Backend conventions (.NET)

- **Primary constructor syntax** for all controllers and services: `public FooController(AppDbContext db) : ControllerBase`
- **Record types** for all DTOs — no classes
- All controllers use `[ApiController]` + `[Route("api/[controller]")]`
- All endpoints require `[Authorize]` by default; admin-only actions add `[Authorize(Roles = "Admin")]`
- `CurrentUserId` and `IsAdmin` helpers via `User.FindFirstValue(ClaimTypes.NameIdentifier)` pattern
- EF Core: always `Include()` related entities before returning; use `.Select(p => MapToResponse(p))` for projection
- Cascade deletes: deleting a User cascades to Pages; deleting a Page cascades to MediaFiles
- Media files: stored as `{Guid}.ext` in `BlaaBogAPI/Uploads/`; served statically at `/uploads/{filename}`
- File size limit: 500 MB per file
- Allowed image types: JPEG, PNG, GIF, WebP; video: MP4, WebM, OGG, QuickTime
- JWT tokens: 7-day expiry, symmetric key, claims include `NameIdentifier`, `Name`, `Email`, `Role`
- DB auto-migrates and seeds admin user on startup

## Frontend conventions (Angular)

- **Angular 21 standalone components** — no NgModules anywhere
- **Template + styles inline** in the component `.ts` file (single-file components)
- **Angular signals** for all reactive state: `signal()`, `computed()`, `.set()`, `.update()`
- Lazy-loaded routes via `loadComponent: () => import(...).then(m => m.XComponent)`
- `ApiService` is the single HTTP layer — all backend calls go through it
- Auth token stored in `localStorage` under keys `blaabog_token` and `blaabog_user`
- `AuthInterceptor` automatically attaches `Authorization: Bearer <token>` to all requests
- Primary color palette: `#1a3a5c` (dark navy), `#2d6a9f` (medium blue), hover states lighten
- ngx-quill is the rich text editor (Quill v2) used in page-editor

## API endpoints summary

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/classes` | User | List all classes |
| POST | `/api/classes` | Admin | Create class |
| DELETE | `/api/classes/{id}` | Admin | Delete class |
| GET | `/api/users` | User | List all users |
| GET | `/api/users/{id}` | User | Get user |
| POST | `/api/users` | Admin | Create user |
| PUT | `/api/users/{id}` | Owner/Admin | Update user profile |
| DELETE | `/api/users/{id}` | Admin | Delete user |
| POST | `/api/users/{id}/change-password` | Owner/Admin | Change password |
| GET | `/api/pages?classId=` | User | List all pages (optional class filter) |
| GET | `/api/pages/my` | User | List own pages |
| GET | `/api/pages/{id}` | User | Get page by id |
| POST | `/api/pages` | User | Create page |
| PUT | `/api/pages/{id}` | Owner/Admin | Update page |
| DELETE | `/api/pages/{id}` | Admin | Delete page |
| POST | `/api/pages/{id}/media` | Owner/Admin | Upload media file |
| DELETE | `/api/pages/{pageId}/media/{mediaId}` | Owner/Admin | Delete media file |

## Data model

```
Class { Id, Name, Year }
  └── User[] (ClassId FK nullable)

User { Id, Name, Email, PasswordHash, Role(Student|Admin), ClassId?, CreatedAt }
  └── Page[]

Page { Id, Title, Content(HTML), UserId, CreatedAt, UpdatedAt }
  └── MediaFile[]

MediaFile { Id, FileName(guid), OriginalName, Type(Image|Video), PageId, UploadedAt }
```

## Frontend routes

| Path | Component | Guard |
|------|-----------|-------|
| `/` → `/bog` | — | — |
| `/login` | LoginComponent | — |
| `/bog` | BookComponent | authGuard |
| `/mine-sider` | MyPagesComponent | authGuard |
| `/ny-side` | PageEditorComponent | authGuard |
| `/rediger/:id` | PageEditorComponent | authGuard |
| `/admin` | AdminComponent | authGuard + adminGuard |

## EF Core migrations

```bash
cd BlaaBogAPI
dotnet ef migrations add <MigrationName>
dotnet ef database update
```

## Build

```bash
# Backend
cd BlaaBogAPI && dotnet build

# Frontend
cd frontend && ng build
```
