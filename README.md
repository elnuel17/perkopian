# ☕ Perkopian — Full-Stack Coffee Shop & POS Web App

Aplikasi web pemesanan dan manajemen operasional kedai kopi berbasis full-stack. Dibangun untuk mempermudah pelanggan dalam memesan menu secara digital sekaligus memberikan kontrol penuh bagi pengelola kedai melalui panel admin terpusat.

## ✨ Fitur Utama
* **Pembayaran QRIS Dinamis:** Mendukung tampilan kode QRIS toko yang dapat diatur admin serta fitur unggah bukti pembayaran oleh pelanggan.
* **Struk Otomatis via WhatsApp:** Integrasi konfirmasi pesanan dan rincian struk digital yang langsung terhubung ke WhatsApp.
* **Admin Dashboard Terintegrasi:** Pengelolaan data menu kopi, banner promo, lokasi & jam operasional toko, serta verifikasi status pesanan secara *real-time*.
* **Autentikasi & Keamanan Admin:** Sistem login dan manajemen hak akses (*role*) admin menggunakan Laravel Sanctum.

## 🛠️ Tech Stack
* **Frontend:** Next.js, React, TypeScript, Tailwind CSS
* **Backend:** Laravel (PHP), Laravel Sanctum
* **Database:** MySQL

## 📁 Struktur Proyek
* `/frontend-nextjs` — Antarmuka pemesanan pelanggan dan halaman Admin Dashboard.
* `/backend-laravel` — REST API, autentikasi pengguna, dan manajemen database.