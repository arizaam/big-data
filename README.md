# Dashboard Analitik Penjualan Retail & Model Preskriptif

Proyek ini adalah web dashboard interaktif berbasis *client-side single-page application* untuk analitik penjualan retail, segmentasi pelanggan, dan rekomendasi model preskriptif. Seluruh arsitektur dibangun menggunakan HTML, CSS, JavaScript (Chart.js), dan file pre-generated JSON (`results.json`) yang diekstrak langsung dari hasil analisis PySpark (Google Colab).

---

## 🛠️ Persyaratan Sistem

- Python 3.x (terinstal secara default di lingkungan Linux/macOS/Windows).
- Browser modern (Chrome, Firefox, Edge, Safari).
- Tidak memerlukan Java, PySpark, atau Node.js backend untuk menjalankan penampil web dashboard.

---

## 🚀 Cara Menjalankan di Localhost

1. Buka terminal dan arahkan ke direktori proyek:
   ```bash
   cd "/home/rizaaa/Documents/proyek big data"
   ```

2. Jalankan Python HTTP Server di direktori `web`:
   ```bash
   python3 -m http.server 8000 --bind 127.0.0.1 --directory web
   ```

3. Buka browser dan akses URL berikut:
   ```text
   http://127.0.0.1:8000
   ```

---

## ✨ Fitur Utama Web Dashboard

1. **Filter Dinamis Real-Time:**
   - Filter Kategori Produk (`Beauty`, `Clothing`, `Electronics`)
   - Filter Gender (`Male`, `Female`)
   - Filter Rekomendasi Preskriptif (`Reward / Loyalitas`, `Promo Pendorong Pembelian`)
   - Slider Minimum Total Revenue ($0 - $2000)
   - Seluruh KPI, Grafik, dan Tabel langsung diperbarui secara instan tanpa memuat ulang halaman.

2. **Grafik Interaktif (Chart.js):**
   - **Bar Chart:** Total Penjualan & Jumlah Transaksi per Kategori Produk dengan tooltip detail.
   - **Line Chart:** Tren Penjualan Bulanan (Januari 2023 - Januari 2024) dengan penanda khusus pada bulan parsial `2024-01`.
   - **Donut Chart:** Porsi rekomendasi preskriptif bisnis.

3. **Eksplorasi Tabel Transaksi & Prediksi:**
   - **Live Search Bar:** Pencarian instan berdasarkan ID Customer, ID Transaksi, atau kategori.
   - **Column Sorting:** Klik header tabel untuk mengurutkan data (ASC / DESC).
   - **Pagination:** Pengaturan jumlah baris per halaman (10, 25, 50, 100).
   - **Badge Warna Preskriptif:** Penanda status High-Value vs Normal.

4. **Modul Simulasi Preskriptif On-the-Fly:**
   - Formulir interaktif untuk memasukkan `Umur`, `Gender`, `Kategori`, `Quantity`, dan `Harga per Unit`.
   - Menghitung probabilitas kelas *High-Value* menggunakan persamaan Logistic Regression (`auc_0.70`) dan threshold `0.18` secara langsung di browser dalam hitungan milidetik.

5. **Tab Perbandingan Model:**
   - Perbandingan komprehensif antara **Model Baseline Realistis (AUC 0.70)** dan **Model Target Leakage (AUC 1.00)** beserta Confusion Matrix dan penjelasan kebocoran data.

---

## 📁 Struktur Direktori Proyek

```text
/home/rizaaa/Documents/proyek big data/
├── data/
│   └── retail_sales.csv            # Dataset transaksi 1.000 baris
├── notebooks/
│   ├── auc_070.ipynb               # Notebook model baseline realistis (AUC 0.70)
│   └── auc_100.ipynb               # Notebook model eksperimental (AUC 1.00)
├── web/
│   ├── index.html                  # Halaman utama dashboard
│   ├── style.css                   # Desain tampilan UI modern & responsif
│   ├── app.js                      # Logika interaktif Chart.js, filter, & simulator
│   └── results.json                # Payload terstruktur hasil ekstraksi & prediksi
├── generate_results.py             # Script Python untuk pemrosesan & pembuatan results.json
└── README.md                       # Dokumentasi instruksi penggunaan
=======
# big-data
projek uas

