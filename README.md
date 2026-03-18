# EventMi – Campus Event System

A full-stack React + Supabase campus event management system with **admin** and **user** roles.

## Project Structure
```
src/
├── components/
│   ├── Layout.jsx         # Admin sidebar layout wrapper
│   ├── Sidebar.jsx        # Admin navigation sidebar
│   └── Toast.jsx          # Toast notification component
├── context/
│   └── AuthContext.jsx    # Auth state, signIn, signUp, signOut, isAdmin
├── hooks/
│   └── useToast.js        # Toast state management hook
├── lib/
│   └── supabase.js        # Supabase client
├── pages/
│   ├── admin/
│   │   ├── CheckIn.jsx        # QR scanner check-in desk
│   │   ├── Dashboard.jsx      # Admin dashboard with stats
│   │   ├── EventDetail.jsx    # Event detail + registrants table
│   │   ├── EventForm.jsx      # Create + edit event form
│   │   ├── ManageEvents.jsx   # Events list with search/filter
│   │   ├── Registrations.jsx  # All registrations across events
│   │   └── Users.jsx          # User management + role toggle
│   └── user/
│       ├── BrowseEvents.jsx   # Public events grid with register/unregister
│       ├── MyTickets.jsx      # User's tickets with QR modal
│       └── UserDashboard.jsx  # User stats + upcoming events
├── Login.jsx
├── Register.jsx
├── App.jsx                # Routes + PrivateRoute guard
└── index.css              # Global CSS variables + styles
```

## Role System
| Role  | Access |
|-------|--------|
| `user` | Browse events, register/unregister, view QR tickets, personal dashboard |
| `admin` | Full admin portal: manage events, view all registrations, manage users, QR check-in desk |

Routing auto-redirects:
- Admin → `/admin/dashboard`
- User → `/user/dashboard`

## Setup

### 1. Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the full contents of `supabase_schema.sql`
3. Register an account through the app, then run:
   ```sql
   update public.profiles set role = 'admin' where email = 'your@email.com';
   ```

### 2. Environment Variables
```bash
cp .env.example .env
```
Fill in your **Project URL** and **anon public key** from Supabase → Project Settings → API.

### 3. Install & Run
```bash
npm install
npm run dev
```

## Routes
| Path | Role | Page |
|------|------|------|
| `/login` | Public | Login |
| `/register` | Public | Register |
| `/admin/dashboard` | Admin | Dashboard with stats |
| `/admin/events` | Admin | Event list |
| `/admin/events/new` | Admin | Create event |
| `/admin/events/edit/:id` | Admin | Edit event |
| `/admin/events/:id` | Admin | Event detail + registrants |
| `/admin/registrations` | Admin | All registrations |
| `/admin/users` | Admin | User management |
| `/admin/check-in` | Admin | QR scanner check-in desk |
| `/user/dashboard` | User | Personal dashboard |
| `/user/events` | User | Browse & register for events |
| `/user/tickets` | User | My tickets + QR viewer |
