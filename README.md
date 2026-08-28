# POS Minimarket — Aplikasi Kasir Web

Aplikasi Point of Sale (POS) berbasis web untuk minimarket mandiri (non-franchise). Dibangun dengan Laravel 11 (Backend API) dan React 18 + Tailwind CSS (Frontend).

## Fitur MVP

- **Transaksi Kasir**: Scan barcode, keranjang belanja, metode pembayaran (Tunai/QRIS), hitung kembalian, cetak struk thermal
- **Manajemen Barang**: CRUD barang dengan barcode, harga beli/jual, stok
- **Dashboard**: Ringkasan omzet harian, grafik penjualan 7 hari, top 5 barang terlaris, alert stok menipis
- **Riwayat Transaksi**: Filter per tanggal, detail transaksi lengkap
- **Stok Masuk**: Pencatatan barang masuk dari supplier
- **RBAC (Role-Based Access Control)**: Admin, Manager, Kasir dengan hak akses berbeda

## Struktur Project

```
pos-minimarket/
├── pos-backend/          # Laravel 11 API
│   ├── app/
│   │   ├── Http/Controllers/   # Auth, Product, Transaction, Dashboard, Stock, User
│   │   ├── Http/Middleware/    # RoleMiddleware
│   │   └── Models/             # User, Product, Transaction, TransactionItem, StockLog
│   ├── database/
│   │   ├── migrations/         # 5 tabel utama
│   │   └── seeders/            # Demo data (3 user + 20 produk)
│   └── routes/api.php          # API endpoints dengan RBAC
│
└── pos-frontend/         # React 18 + Vite + Tailwind
    ├── src/
    │   ├── components/ui/      # Button, Input, Badge, Toast, Modal
    │   ├── components/         # AppShell (sidebar layout)
    │   ├── contexts/           # AuthContext
    │   ├── services/           # API service (axios)
    │   └── pages/              # Login, POS, Dashboard, Transactions, Products, StockIn
    └── index.html
```

## Cara Menjalankan

### 1. Backend (Laravel)

```bash
cd pos-backend

# Install dependencies
composer install

# Setup environment
cp .env.example .env
php artisan key:generate

# Edit .env — sesuaikan database MySQL Anda
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=pos_minimarket
# DB_USERNAME=root
# DB_PASSWORD=

# Buat database dan jalankan migration + seeder
php artisan migrate
php artisan db:seed

# Jalankan server
php artisan serve
```

Backend akan berjalan di `http://localhost:8000`

### 2. Frontend (React)

```bash
cd pos-frontend

# Install dependencies
npm install

# Jalankan dev server
npm run dev
```

Frontend akan berjalan di `http://localhost:3000`

## Akun Demo

| Role     | Username | Password    |
|----------|----------|-------------|
| Admin    | admin    | admin123    |
| Manager  | manager  | manager123  |
| Kasir    | kasir    | kasir123    |

## API Endpoints

| Method | Endpoint | Role | Deskripsi |
|--------|----------|------|-----------|
| POST | /api/login | Public | Login |
| GET | /api/me | All | Data user login |
| POST | /api/logout | All | Logout |
| GET | /api/dashboard | Manager/Admin | Ringkasan dashboard |
| GET | /api/products | Manager/Admin | Daftar barang |
| POST | /api/products | Manager/Admin | Tambah barang |
| GET | /api/products/lookup | Cashier+ | Cari barang by barcode |
| GET | /api/transactions | Cashier+ | Riwayat transaksi |
| POST | /api/transactions | Cashier+ | Buat transaksi baru |
| POST | /api/stock/in | Manager/Admin | Catat stok masuk |

## Tech Stack

- **Backend**: PHP 8.2, Laravel 11, Laravel Sanctum (auth), MySQL
- **Frontend**: React 18, React Router 6, Axios, Tailwind CSS 3, Recharts, Lucide React
- **Hardware**: USB Barcode Scanner (HID keyboard), Thermal Receipt Printer (58mm/80mm)

## Lisensi

MIT License — Free for commercial use.
