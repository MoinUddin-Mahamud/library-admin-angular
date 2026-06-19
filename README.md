# 🔷 Smart Library — Admin Interface (Angular)

> **This is the admin panel of the Smart Library Management System.**
> It works together with two other projects to form a complete full-stack application:
> - ⚙️ [REST API (ASP.NET Core)](https://github.com/MoinUddin-Mahamud/smart-library-api) — backend powering all data and auth
> - ⚛️ [React User Interface](https://github.com/MoinUddin-Mahamud/library-user-react) — for library members

---

## 🧠 About the System

The **Smart Library Management System** is a full-stack platform built as a group final project. This admin panel is used by **librarians and staff** to manage all library operations — catalog, inventory, procurement, borrowing approvals, members, fines, and reports.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Angular 21 |
| Language | TypeScript |
| Rendering | SSR (Angular Universal) |
| Styling | CSS |
| HTTP | Angular HttpClient |
| Auth | JWT (stored & injected via interceptor) |
| Build | Angular CLI |

---

## ✨ Key Features

### 📖 Catalog Management
- Books, Book Editions, Authors, Publishers
- Item Categories & Subcategories

### 🏛️ Inventory & Location Management
- Physical copy tracking with Floor → Section → Rack → Shelf hierarchy
- Capacity enforcement per shelf

### 🛒 Procurement
- Supplier management
- Purchase Orders (PO) creation and tracking
- Goods Received Notes (GRN) — links deliveries to shelves

### 👥 Member Management
- Member registration and profile management
- Membership types configuration

### 📋 Circulation
- Borrow request approval/rejection
- Reservation management
- Fine rules configuration
- Payment recording

### 📊 Reports & Dashboard
- Admin dashboard with real-time stats
- Borrowing, payment, and member reports

### 🔐 Roles & Permissions
- Role management with 19 granular permissions
- Permission-based UI rendering (guards + directives)

---

## 📁 Project Structure

```
src/app/
├── components/
│   ├── admin/
│   │   ├── admin-core/     # Layout, sidebar, dashboard
│   │   ├── catalog/        # Books, authors, publishers
│   │   ├── circulation/    # Borrowing, reservations, fines
│   │   ├── inventory/      # Floors, sections, racks, shelves, copies
│   │   ├── members/        # Member management
│   │   ├── procurement/    # Suppliers, POs, GRN
│   │   └── reports/        # Reports view
│   ├── login/
│   ├── register/
│   └── shared/             # Reusable UI components
├── guards/                 # Route auth guards
├── interceptors/           # JWT token interceptor
├── services/               # API service layer
├── directives/             # Permission-based directives
└── pipes/                  # Custom pipes
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [Angular CLI](https://angular.io/cli) v21

### Setup

1. **Clone the repo**
   ```bash
   git clone https://github.com/MoinUddin-Mahamud/library-admin-angular.git
   cd library-admin-angular
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API URL**

   Update `src/environments/environment.development.ts`:
   ```ts
   export const environment = {
     production: false,
     apiUrl: 'http://localhost:5200/api',
     fileBaseUrl: 'http://localhost:5200'
   };
   ```

4. **Run the dev server**
   ```bash
   npm start
   ```

5. **Open in browser**
   ```
   http://localhost:4200
   ```

> ⚠️ Make sure the [API](https://github.com/MoinUddin-Mahamud/smart-library-api) is running first.

---

## 👨‍💻 Author

**Moin Uddin Mahamud**
- GitHub: [@MoinUddin-Mahamud](https://github.com/MoinUddin-Mahamud)

---

## 👥 Related Repositories

| Project | Repo | Description |
|---|---|---|
| ASP.NET Core API | [smart-library-api](https://github.com/MoinUddin-Mahamud/smart-library-api) | Backend REST API |
| React User Portal | [library-user-react](https://github.com/MoinUddin-Mahamud/library-user-react) | Member self-service portal |