# 📋 Project Management Web Application

Aplikasi manajemen proyek berbasis web dengan fitur Kanban board, manajemen tim, dan kolaborasi tim yang efisien menggunakan Laravel + React.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Laravel](https://img.shields.io/badge/Laravel-11.x-red.svg)
![React](https://img.shields.io/badge/React-18.x-blue.svg)

---

## 📌 Daftar Isi

- [Fitur Utama](#-fitur-utama)
- [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [Persyaratan Sistem](#-persyaratan-sistem)
- [Instalasi Lokal](#-instalasi-lokal)
- [Konfigurasi Environment](#️-konfigurasi-environment)
- [Menjalankan Aplikasi](#-menjalankan-aplikasi)
- [Deploy ke Hosting](#-deploy-ke-hosting)
- [Panduan Penggunaan](#-panduan-penggunaan)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Fitur Utama

### 🆕 Update & Fitur Terbaru
1. **Forgot Password** - Reset password aman via email.
2. **Task Filtering** - Filter task berdasarkan member, due date, atau status.
3. **Activity Log** - Riwayat aktivitas lengkap (siapa melakukan apa).
4. **Calendar View** - Mode tampilan kalender bulanan untuk due date task.
5. **Label/Tags** - Kategorisasi task dengan label warna-warni.
6. **Subtasks** - Pecah task besar menjadi checklist subtask kecil.
7. **Duplicate Task** - Duplikasi task dengan mudah untuk template kerja.
8. **Time Tracking** - Timer built-in untuk melacak durasi pengerjaan task.
9. **Board Multiple View** - Pilihan tampilan: **Kanban View**, **List View**, & **Calendar View**.

### 🗂️ Manajemen Proyek
- Buat dan kelola multiple workspace
- Buat proyek dengan warna kustom
- Arsip dan restore proyek

### 📊 Kanban Board
- Drag & drop task antar kolom
- Tambah, edit, hapus kolom
- Set WIP (Work In Progress) limit
- Pilih warna kolom

### ✅ Manajemen Task
- Buat task dengan prioritas (Low, Medium, High, Urgent)
- Set due date dan assignee
- Tambah komentar pada task
- Upload file attachment

### 👥 Manajemen Tim
- Invite member ke workspace via email
- Role-based access (Owner, Admin, Member)
- Lihat semua anggota tim

### 🔍 Fitur Tambahan
- Global search (Ctrl+K)
- Export ke Excel dan PDF
- Notifikasi email
- Mobile responsive

---

## 🛠 Teknologi yang Digunakan

### Backend
- **PHP 8.2+**
- **Laravel 11.x** - Framework PHP
- **Laravel Sanctum** - API Authentication
- **MySQL/PostgreSQL** - Database
- **Maatwebsite Excel** - Export Excel
- **DomPDF** - Export PDF

### Frontend
- **React 18.x** - UI Library
- **Vite** - Build Tool
- **React Router DOM** - Routing
- **TailwindCSS** - Styling
- **dnd-kit** - Drag and Drop
- **Axios** - HTTP Client

---

## 📋 Persyaratan Sistem

### Untuk Development Lokal
- PHP >= 8.2
- Composer >= 2.0
- Node.js >= 18.x
- NPM >= 9.x
- MySQL >= 8.0 atau PostgreSQL >= 13
- Git

---

## 💻 Instalasi Lokal

### Langkah 1: Clone Repository

```bash
git clone https://github.com/username/project-management-web-application.git
cd project-management-web-application
```

### Langkah 2: Setup Backend (Laravel)

```bash
# Masuk ke folder backend
cd backend

# Install dependencies PHP
composer install

# Copy file environment
cp .env.example .env

# Generate application key
php artisan key:generate

# Buat symbolic link untuk storage
php artisan storage:link
```

### Langkah 3: Konfigurasi Database

Buat database baru di MySQL:

```sql
CREATE DATABASE project_management;
```

Edit file `.env` di folder `backend`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=project_management
DB_USERNAME=root
DB_PASSWORD=
```

### Langkah 4: Migrasi dan Seed Database

```bash
# Buat tabel (termasuk tabel notifications)
php artisan make:notifications-table
php artisan migrate

# (Opsional) Jalankan seeder untuk data dummy
php artisan db:seed
```

### Langkah 5: Setup Frontend (React)

```bash
# Kembali ke root folder
cd ../frontend

# Install dependencies Node.js
npm install

# Copy file environment
cp .env.example .env
```

Edit file `.env` di folder `frontend`:

```env
VITE_API_URL=http://localhost:8000/api
```

---

## 🚀 Menjalankan Aplikasi

### Terminal 1: Backend Laravel

```bash
cd backend
php artisan serve
```

Backend akan berjalan di: `http://localhost:8000`

### Terminal 2: Frontend React

```bash
cd frontend
npm run dev
```

Frontend akan berjalan di: `http://localhost:5173`

---

## 🌐 Deploy ke Hosting (cPanel / Shared Hosting)

Aplikasi ini sudah dioptimalkan untuk deployment mudah tanpa WebSocket service.

1. **Backend:**
   - Upload isi folder `backend` ke folder root (misal: `public_html/api` atau folder terpisah).
   - Sesuaikan `.env` dengan database hosting.
   - Pastikan versi PHP >= 8.2.
   - Set permission folder `storage` dan `bootstrap/cache` ke 775.

2. **Frontend:**
   - Jalankan `npm run build` di komputer lokal.
   - Upload isi folder `frontend/dist` ke folder `public_html`.
   - Pastikan file `.htaccess` diatur untuk menangani routing React (SPA).

---

## ❓ Troubleshooting

### Error: CORS (Cross-Origin Request Blocked)

Pastikan `FRONTEND_URL` di `.env` backend sesuai dengan URL frontend.
Jalankan `php artisan config:clear`.

### Error: 401 Unauthorized

1. Pastikan sudah login
2. Coba logout dan login kembali

### Error: Email Tidak Terkirim

1. Cek konfigurasi SMTP di `.env`
2. Untuk Gmail, pastikan menggunakan App Password

---

## 📄 Lisensi

Aplikasi ini dilisensikan di bawah [MIT License](LICENSE).

---

**Dibuat dengan ❤️ menggunakan Laravel + React**
