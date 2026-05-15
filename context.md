# Blå Bog — Product & Domain Context

## What it is

Blå Bog ("Blue Book") is a digital school yearbook application for a Danish school. The name references the traditional physical blue notebooks used in Danish schools. Each student gets their own page in the yearbook where they can write about themselves, their school experiences, and memories, and attach photos and videos.

## Users

**Students** (`UserRole.Student`)
- Log in and write their own page(s)
- Upload photos and videos to their pages
- Browse all other students' pages in the yearbook
- Cannot delete other students' pages or manage users/classes

**Admins** (`UserRole.Admin`) — typically teachers or school staff
- Everything a student can do
- Create and delete classes
- Create, update, and delete user accounts
- Delete any student's page
- Can change any user's password without needing the old one

## Core concepts

**Klasse (Class)** — a school class, e.g. "3A" with a year (e.g. 2024). Students are assigned to a class. Classes are used to filter the yearbook view.

**Side (Page)** — a student's yearbook entry. Has a title and a free-form A4 canvas layout (stored as JSON in `Layout` column). Elements on the canvas can be text blocks, images, or short videos — each freely positioned and resized. Text elements support rich formatting (bold, italic, underline, font size) via `contenteditable` + `document.execCommand`. The old Quill-based `Content` field is kept in the schema but is no longer used by the editor.

**Medier (Media)** — images and videos attached to a page. Stored on disk as GUIDs; served statically. Referenced by canvas elements via `mediaId` and `mediaUrl`. Videos are limited to 10 seconds (client-side validation).

## UX flows

### Student flow
1. Log in at `/login`
2. Land on `/bog` — browse all yearbook pages as cards
3. Click a card to open modal with full content + media gallery
4. Go to `/mine-sider` to see own pages
5. Click "+ Ny side" or "Rediger" to write/edit a page
6. In the editor: fill title, write rich text with Quill, then upload photos/videos

### Admin flow
1. Log in — sees "Admin" link in navbar (highlighted gold)
2. `/admin` panel has two tabs: "Klasser" and "Brugere"
3. Klasser tab: create new classes, delete classes
4. Brugere tab: create users (assign to class, set role), search/filter users, delete users

## Language & tone

All UI text is **Danish**. Error messages, labels, button text, confirmation dialogs — everything is in Danish. When adding or modifying UI text, keep it in Danish.

Examples:
- "Opret klasse" (Create class)
- "Slet bruger" (Delete user)
- "Gem ændringer" (Save changes)
- "Forkert email eller adgangskode" (Wrong email or password)
- "Kun billeder og videoer er tilladt" (Only images and videos are allowed)

## Visual design

- **Primary color**: `#1a3a5c` (dark navy blue — matches the "blå" in Blå Bog)
- **Secondary blue**: `#2d6a9f` for hover states and secondary actions
- White cards with subtle shadows (`box-shadow: 0 2px 8px rgba(0,0,0,0.08)`)
- Rounded corners: `8px`–`12px` on cards, `6px`–`8px` on buttons
- Class badges: light blue `#e8f0fe` background
- Admin badge: gold `#ffd700`
- Error states: red `#fee` background, `#c00` text
- Sticky navbar at top, `60px` height, dark navy background

## Business rules

- Email must be unique across all users
- Students can only edit/delete their own pages; admins can edit/delete any page
- Students can only change their own password (must provide old password); admins can reset anyone's password directly
- Students cannot change their own class assignment — only admins can
- Deleting a class does NOT delete the students in it — they just lose their class assignment
- Deleting a user DOES delete all their pages (cascade)
- Deleting a page DOES delete all its media files (cascade, also from disk)
- JWT tokens expire after 7 days

## Technical constraints

- Database: SQLite (file `BlaaBogAPI/blaabog.db`) — suitable for single-server school use
- Media upload limit: 500 MB per file
- No Swagger/OpenAPI configured — test with `.http` file (`BlaaBogAPI/BlaaBogAPI.http`) or the frontend
- CORS is whitelisted for `localhost:4200` and `localhost:4201` only
- No tests exist yet (test files are stubs)
- The Quill editor stores content as HTML — when displaying, use `[innerHTML]` binding
- `getPreview()` strips HTML tags with a regex for card previews

## Known bugs fixed

**EF Core 9 — instance method in `.Select()` on IQueryable** (`PagesController.cs`): `MapToResponse` is an instance method that captures `Request.Scheme`/`Request.Host`. EF Core 9 throws `InvalidOperationException` when such methods appear inside a LINQ `.Select()` on an `IQueryable`. Fix: call `.ToListAsync()` first to materialize in-memory, then `.Select(MapToResponse)`. Affects `GetAll` and `GetMine` endpoints.
