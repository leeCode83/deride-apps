Deskripsi Umum: Deride (Decentralized Ride)

Deride adalah aplikasi ride-sharing terdesentralisasi berbasis teknologi blockchain Ethereum yang memungkinkan penumpang (rider) dan pengemudi (driver) melakukan transaksi secara transparan tanpa perantara terpusat. Aplikasi ini menggunakan smart contract sebagai escrow otomatis untuk memastikan pembayaran dikelola secara aman, di mana dana hanya akan diteruskan ke pengemudi setelah perjalanan dikonfirmasi selesai oleh penumpang.
Fitur-Fitur Utama
Fitur	Deskripsi
Registrasi Pengemudi	

Memungkinkan pengguna mendaftar sebagai pengemudi dengan menyimpan data identitas dan tarif kendaraan langsung ke blockchain.
Manajemen Pesanan	

Penumpang dapat membuat permintaan perjalanan yang kemudian dipublikasikan secara terbuka kepada para pengemudi yang tersedia.
Sistem Escrow Terintegrasi	

Menahan dana pembayaran di dalam smart contract selama proses perjalanan berlangsung untuk menjamin keamanan transaksi bagi kedua belah pihak.
Pelacakan Status Real-time	

Mengelola transisi status perjalanan mulai dari Requested hingga Finalized.
Antarmuka Web3	

Koneksi aplikasi ke jaringan Ethereum Sepolia menggunakan MetaMask dan Infura untuk interaksi langsung dengan smart contract.
Alur Kerja (Flow) Aplikasi
1. Flow Registrasi Pengemudi

Alur ini memastikan hanya pengemudi valid yang dapat beroperasi di dalam jaringan:

    Input Data: Pengemudi memasukkan nama/ID, nomor plat, tipe kendaraan, dan skema tarif (per km atau tetap).

    Validasi Sistem: Smart contract memeriksa apakah alamat wallet tersebut sudah terdaftar sebelumnya; pendaftaran ganda tidak diperbolehkan.

    Penyimpanan: Jika valid, data pengemudi disimpan secara permanen di blockchain.

2. Flow Pemesanan Perjalanan

Proses bagi penumpang untuk memulai pencarian pengemudi:

    Pembuatan Order: Penumpang memasukkan detail lokasi jemput, tujuan, estimasi jarak/harga, dan catatan tambahan.

    Inisialisasi: Sistem menetapkan status awal sebagai Requested.

    Publikasi: Pesanan muncul di daftar pesanan yang dapat dilihat oleh semua pengemudi terdaftar.

3. Flow Eksekusi & Escrow (Penerimaan hingga Selesai)

Alur inti yang melibatkan keamanan dana dan penyelesaian tugas:

    Acceptance: Pengemudi memilih pesanan dan status berubah menjadi Accepted.

    Funding (Escrow): Penumpang mengirimkan dana ke smart contract. Status berubah menjadi Funded dan dana tertahan di sistem.

    Trip Progress: Pengemudi memulai perjalanan (Started) dan menandainya sebagai selesai setelah sampai (CompletedByDriver).

    Finalisasi: Penumpang menekan tombol ConfirmArrival. Status menjadi Finalized, dan smart contract secara otomatis mengirimkan dana dari escrow ke dompet pengemudi