# 📋 Project Management Web Application

Aplikasi manajemen proyek berbasis web dengan fitur Kanban board, manajemen tim, dan real-time collaboration menggunakan Laravel + React.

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
- [Laravel Reverb (WebSocket)](#-laravel-reverb-websocket)
- [Deploy ke Hosting](#-deploy-ke-hosting)
- [Panduan Penggunaan](#-panduan-penggunaan)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Fitur Utama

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
- Label/tag pada task

### 👥 Manajemen Tim
- Invite member ke workspace via email
- Role-based access (Owner, Admin, Member)
- Lihat semua anggota tim

### 🔍 Fitur Tambahan
- Global search (Ctrl+K)
- Export ke Excel dan PDF
- Real-time sync dengan WebSocket
- Notifikasi email
- Mobile responsive

---

## 🛠 Teknologi yang Digunakan

### Backend
- **PHP 8.2+**
- **Laravel 11.x** - Framework PHP
- **Laravel Sanctum** - API Authentication
- **Laravel Reverb** - WebSocket Server
- **MySQL/PostgreSQL** - Database
- **Maatwebsite Excel** - Export Excel
- **DomPDF** - Export PDF

### Frontend
- **React 18.x** - UI Library
- **Vite** - Build Tool
- **React Router DOM** - Routing
- **TailwindCSS** - Styling
- **dnd-kit** - Drag and Drop
- **Laravel Echo** - WebSocket Client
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

### Untuk Windows (XAMPP)
- XAMPP dengan PHP 8.2+
- Composer
- Node.js + NPM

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
# Jalankan migrasi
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
VITE_REVERB_APP_KEY=your-reverb-key
VITE_REVERB_HOST=localhost
VITE_REVERB_PORT=8080
VITE_REVERB_SCHEME=http
```

---

## ⚙️ Konfigurasi Environment

### 🔐 Konfigurasi Umum (.env Backend)

```env
APP_NAME="Project Management"
APP_ENV=local
APP_KEY=base64:xxxxxxxxxxxxxxxxxxxxxxxx
APP_DEBUG=true
APP_URL=http://localhost:8000

# Frontend URL (untuk CORS)
FRONTEND_URL=http://localhost:5173
```

### 📧 Konfigurasi Email SMTP

Untuk mengaktifkan fitur notifikasi email, konfigurasi SMTP di file `.env` backend:

#### Menggunakan Gmail:

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=emailanda@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=emailanda@gmail.com
MAIL_FROM_NAME="${APP_NAME}"
```

> ⚠️ **Penting untuk Gmail:**
> 1. Aktifkan **2-Step Verification** di akun Google
> 2. Buat **App Password** di https://myaccount.google.com/apppasswords
> 3. Gunakan App Password, bukan password akun Gmail biasa

#### Menggunakan Mailtrap (untuk testing):

```env
MAIL_MAILER=smtp
MAIL_HOST=sandbox.smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your-mailtrap-username
MAIL_PASSWORD=your-mailtrap-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME="${APP_NAME}"
```

#### Menggunakan SendGrid:

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.sendgrid.net
MAIL_PORT=587
MAIL_USERNAME=apikey
MAIL_PASSWORD=your-sendgrid-api-key
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME="${APP_NAME}"
```

### Test Konfigurasi Email

```bash
php artisan tinker
```

```php
Mail::raw('Test email', function($msg) {
    $msg->to('email@test.com')->subject('Test');
});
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

### Terminal 3: Laravel Reverb (Opsional - untuk real-time)

```bash
cd backend
php artisan reverb:start
```

WebSocket server akan berjalan di: `ws://localhost:8080`

---

## 📡 Laravel Reverb (WebSocket)

### Apa itu Laravel Reverb?

**Laravel Reverb** adalah WebSocket server bawaan Laravel yang memungkinkan **real-time communication** antara server dan client. Dengan Reverb, perubahan data di satu browser akan langsung terlihat di browser lain tanpa perlu refresh halaman.

### Fitur Real-time yang Menggunakan Reverb:
- ✅ Task baru muncul otomatis di Kanban board
- ✅ Perubahan task sync ke semua user
- ✅ Task yang dipindahkan terlihat real-time
- ✅ Notifikasi langsung

### Konfigurasi Laravel Reverb

#### 1. Install Reverb (jika belum)

```bash
cd backend
php artisan install:broadcasting
```

#### 2. Konfigurasi .env Backend

```env
BROADCAST_CONNECTION=reverb

REVERB_APP_ID=your-app-id
REVERB_APP_KEY=your-app-key
REVERB_APP_SECRET=your-app-secret
REVERB_HOST=localhost
REVERB_PORT=8080
REVERB_SCHEME=http
```

> 💡 **Generate kredensial baru:**
> ```bash
> php artisan reverb:generate
> ```

#### 3. Konfigurasi .env Frontend

```env
VITE_REVERB_APP_KEY=your-app-key
VITE_REVERB_HOST=localhost
VITE_REVERB_PORT=8080
VITE_REVERB_SCHEME=http
```

#### 4. Menjalankan Reverb

```bash
# Development (dengan debug output)
php artisan reverb:start --debug

# Production (background process)
php artisan reverb:start --host=0.0.0.0 --port=8080
```

### Test Real-time Sync

1. Buka aplikasi di 2 browser/tab berbeda
2. Login dengan akun yang sama atau berbeda (dalam workspace yang sama)
3. Buat task baru di salah satu browser
4. Task akan muncul otomatis di browser lain! ✨

### Reverb di Production

Untuk production, gunakan **Supervisor** untuk menjaga Reverb tetap berjalan:

```ini
# /etc/supervisor/conf.d/reverb.conf
[program:reverb]
command=php /var/www/html/backend/artisan reverb:start --host=0.0.0.0 --port=8080
autostart=true
autorestart=true
user=www-data
redirect_stderr=true
stdout_logfile=/var/log/reverb.log
```

```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start reverb
```

---

## 🌐 Deploy ke Hosting

### Deploy ke VPS (Ubuntu)

#### 1. Persiapan Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install dependencies
sudo apt install nginx mysql-server php8.2-fpm php8.2-mysql php8.2-xml php8.2-curl php8.2-mbstring php8.2-zip unzip git nodejs npm -y

# Install Composer
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer
```

#### 2. Clone dan Setup Backend

```bash
cd /var/www/html
git clone https://github.com/username/repo.git
cd repo/backend

composer install --optimize-autoloader --no-dev
cp .env.example .env
php artisan key:generate
```

Edit `.env` dengan konfigurasi production:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password

# Email production
MAIL_MAILER=smtp
MAIL_HOST=smtp.youremailprovider.com
# ... konfigurasi email lainnya
```

```bash
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan storage:link
```

#### 3. Setup Frontend

```bash
cd /var/www/html/repo/frontend
npm install
npm run build
```

#### 4. Konfigurasi Nginx

```nginx
# /etc/nginx/sites-available/projectmanagement
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/html/repo/frontend/dist;
    index index.html;

    # Frontend (React)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API Proxy ke Laravel
    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # WebSocket Proxy
    location /app {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/projectmanagement /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 5. Setup SSL (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d yourdomain.com
```

### Deploy ke Shared Hosting (cPanel)

> ⚠️ **Catatan:** Laravel Reverb membutuhkan akses command line dan kemampuan menjalankan proses background. Pastikan hosting Anda mendukung fitur ini.

1. Upload folder `backend` ke `public_html/api`
2. Upload hasil build frontend (`dist`) ke `public_html`
3. Buat database via cPanel
4. Import file SQL atau jalankan migrasi via terminal
5. Edit `.env` sesuai konfigurasi hosting

---

## 📖 Panduan Penggunaan

### 1. Registrasi & Login

1. Buka aplikasi di browser
2. Klik **"Create Account"** untuk registrasi
3. Isi nama, email, dan password
4. Setelah registrasi, Anda otomatis login dan memiliki workspace sendiri

### 2. Membuat Proyek Baru

1. Klik tombol **"+"** di bagian **PROJECTS** pada sidebar
2. Isi nama proyek dan pilih warna
3. Klik **"Create Project"**
4. Proyek baru akan muncul dengan board default

### 3. Menggunakan Kanban Board

#### Menambah Kolom:
1. Klik tombol **"+ Add Column"** di bagian kanan board
2. Isi nama dan pilih warna kolom
3. (Opsional) Set WIP limit

#### Mengedit Kolom:
1. Klik titik 3 (**⋯**) pada header kolom
2. Ubah nama, warna, atau WIP limit
3. Klik **"Save Changes"**

#### Menambah Task:
1. Klik tombol **"+"** pada kolom yang diinginkan
2. Isi detail task (judul, deskripsi, prioritas, due date)
3. Klik **"Create Task"**

#### Memindahkan Task:
1. Drag (tahan) task yang ingin dipindahkan
2. Drop (lepas) ke kolom tujuan
3. Task akan tersimpan otomatis

### 4. Detail Task

Klik pada task untuk membuka modal detail:

- **Edit informasi** - Ubah judul, deskripsi, prioritas, due date
- **Tambah komentar** - Diskusi dengan tim
- **Upload file** - Lampirkan dokumen atau gambar
- **Assign ke member** - Tugaskan ke anggota tim

### 5. Manajemen Tim

1. Klik menu **"Team"** di sidebar
2. Lihat daftar anggota workspace
3. Klik **"Invite Member"** untuk mengundang anggota baru
4. Masukkan email user yang sudah terdaftar

### 6. Search Global

- Tekan **Ctrl+K** (atau klik icon search)
- Ketik kata kunci
- Hasil pencarian menampilkan task dan proyek yang sesuai

### 7. Export Data

1. Buka proyek yang ingin di-export
2. Klik tombol **"Export"** di header
3. Pilih format: **Excel** atau **PDF**
4. File akan otomatis terdownload

---

## ❓ Troubleshooting

### Error: CORS (Cross-Origin Request Blocked)

Pastikan `FRONTEND_URL` di `.env` backend sesuai dengan URL frontend:

```env
FRONTEND_URL=http://localhost:5173
```

Dan jalankan:

```bash
php artisan config:clear
```

### Error: 401 Unauthorized

1. Pastikan sudah login
2. Cek apakah token tersimpan di localStorage
3. Coba logout dan login kembali

### Error: WebSocket Connection Failed

1. Pastikan Reverb berjalan: `php artisan reverb:start`
2. Cek konfigurasi port di `.env` frontend dan backend sama
3. Pastikan tidak ada firewall yang memblokir port 8080

### Error: Email Tidak Terkirim

1. Cek konfigurasi SMTP di `.env`
2. Untuk Gmail, pastikan menggunakan App Password
3. Test dengan: `php artisan tinker` lalu kirim email test

### Database Connection Error

1. Pastikan MySQL/PostgreSQL sudah berjalan
2. Cek username dan password database
3. Pastikan database sudah dibuat

---

## 📄 Lisensi

Aplikasi ini dilisensikan di bawah [MIT License](LICENSE).

---

## 🤝 Kontribusi

Kontribusi sangat diterima! Silakan buat Pull Request atau buka Issue untuk diskusi.

---

**Dibuat dengan ❤️ menggunakan Laravel + React**
