export type ShowcaseImageItem = {
  src: string;
  alt: string;
  caption: string;
};

// Captured from the owner's public project URLs.
export const screenshots: Record<string, { src: string; alt: string }> = {
  'litera-smart-library': {
    src: '/images/showcase/litera-1.jpg',
    alt: 'LITERA Smart Library student sign-in page for SMAN 4 Tangerang Selatan',
  },
  'indscript-community': {
    src: '/images/showcase/indscript-1.jpg',
    alt: 'Indscript Community homepage introducing Ruang untuk Berkarya, Bertumbuh, dan Berkolaborasi',
  },
  'pride-industri-2026': {
    src: '/images/showcase/pride-1.jpg',
    alt: 'PRIDE Industri 2026 public event homepage with festival branding and countdown',
  },
  'redial-5-0': {
    src: '/images/showcase/redial-1.jpg',
    alt: 'REDIAL 5.0 public event homepage themed Brighter Hopes, Stronger Life',
  },
  'riskitall-k3': {
    src: '/images/showcase/riskitall-cover.jpg',
    alt: 'RiskItAll K3 occupational safety mobile app showcase with branding and screen previews',
  },
  'bumi-manusia': {
    src: '/images/showcase/bumi-cover.jpg',
    alt: 'Bumi Manusia drama adaptation trailer and Instagram character feed poster designs',
  },
};

export const showcaseGalleries: Record<string, ShowcaseImageItem[]> = {
  'indscript-community': [
    {
      src: '/images/showcase/indscript-1.jpg',
      alt: 'Indscript Community hero section: Ruang untuk Berkarya, Bertumbuh, dan Berkolaborasi',
      caption: 'Hero: Ruang untuk Berkarya, Bertumbuh, dan Berkolaborasi',
    },
    {
      src: '/images/showcase/indscript-2.jpg',
      alt: 'Tentang Indscript Community and four core pillars',
      caption: 'Tentang Kami: Berkarya, Bertumbuh, Berkolaborasi, Berbagi',
    },
    {
      src: '/images/showcase/indscript-3.jpg',
      alt: 'Indscript Community upcoming events and ecosystem partners',
      caption: 'Event & Kegiatan: Jadwal Komunitas & Ecosystem',
    },
    {
      src: '/images/showcase/indscript-4.jpg',
      alt: 'Indscript Community ecosystem partners and community highlights',
      caption: 'Community Highlights & Ecosystem Partners',
    },
  ],
  'litera-smart-library': [
    {
      src: '/images/showcase/litera-1.jpg',
      alt: 'LITERA Smart Library SMAN 4 Tangerang Selatan login portal',
      caption: 'Portal Masuk Siswa: Smart Library SMAN 4 Tangsel',
    },
    {
      src: '/images/showcase/litera-2.jpg',
      alt: 'LITERA student registration page with class, major, and librarian verification',
      caption: 'Pendaftaran Akun Siswa: Verifikasi Pustakawan',
    },
    {
      src: '/images/showcase/litera-3.jpg',
      alt: 'LITERA forgot password guidance page for students',
      caption: 'Pusat Bantuan Akun & Pemulihan Password',
    },
  ],
  'pride-industri-2026': [
    {
      src: '/images/showcase/pride-1.jpg',
      alt: 'PRIDE Industri 2026 hero section and live countdown',
      caption: 'Hero: Pagelaran Ragam Inovasi & Eksistensi',
    },
    {
      src: '/images/showcase/pride-2.jpg',
      alt: 'Tentang PRIDE Industri 2026 archive cards and IKM metrics',
      caption: 'Tentang Acara: Arsip & Capaian IKM Bandung',
    },
    {
      src: '/images/showcase/pride-3.jpg',
      alt: 'PRIDE Industri 2026 Tujuan Kegiatan carousel',
      caption: 'Tujuan Kegiatan: Eksposur & Daya Saing IKM',
    },
    {
      src: '/images/showcase/pride-4.jpg',
      alt: 'PRIDE Industri 2026 Kreasi Kemasan & Video competition cards',
      caption: 'Kompetisi Resmi: Lomba Video & Desain Kemasan',
    },
    {
      src: '/images/showcase/pride-5.jpg',
      alt: 'PRIDE Industri 2026 Braga City Walk venue map and schedule',
      caption: 'Lokasi Venue: Braga City Walk Bandung',
    },
  ],
  'redial-5-0': [
    {
      src: '/images/showcase/redial-1.jpg',
      alt: 'REDIAL 5.0 hero section: Brighter Hopes, Stronger Life',
      caption: 'Hero: REDIAL 5.0: Brighter Hopes, Stronger Life',
    },
    {
      src: '/images/showcase/redial-2.jpg',
      alt: 'REDIAL 5.0 Light Up for Life narrative and visit documentation',
      caption: 'Light Up for Life & Dokumentasi Kunjungan',
    },
    {
      src: '/images/showcase/redial-3.jpg',
      alt: 'REDIAL 5.0 collaboration with YKAKI Bandung and QRIS donation',
      caption: 'Kolaborasi YKAKI Bandung & Donasi QRIS',
    },
    {
      src: '/images/showcase/redial-4.jpg',
      alt: 'REDIAL 5.0 event rundown at Selah Hall Bandung',
      caption: 'Rangkaian Acara & Venue Selah Hall',
    },
    {
      src: '/images/showcase/redial-5.jpg',
      alt: 'REDIAL 4.0 Throwback and Recap documentary frame',
      caption: 'REDIAL 4.0: Throwback and Recap',
    },
  ],
  'riskitall-k3': [
    {
      src: '/images/showcase/riskitall-1.jpg',
      alt: 'RiskItAll mobile login screen with industrial header and K3 worker shield logo',
      caption: 'Login: Autentikasi Karyawan & Identitas Aplikasi',
    },
    {
      src: '/images/showcase/riskitall-2.jpg',
      alt: 'RiskItAll dashboard showing safety report summary, quick actions, and recent reports',
      caption: 'Dashboard: Ringkasan Laporan & Aksi Nyata K3',
    },
    {
      src: '/images/showcase/riskitall-3.jpg',
      alt: 'RiskItAll hazard location map screen with industrial pins, weather pill, and bottom sheet list',
      caption: 'Lokasi Pengaduan: Peta Area & Daftar Laporan',
    },
    {
      src: '/images/showcase/riskitall-4.jpg',
      alt: 'RiskItAll user profile screen showing Plant Manager details and active K3 certifications',
      caption: 'Profile: Identitas Karyawan & Sertifikasi K3',
    },
    {
      src: '/images/showcase/riskitall-5.jpg',
      alt: 'RiskItAll report creation form with photo upload, location picker, risk severity, and description',
      caption: 'Buat Laporan: Input Bahaya & Tingkat Risiko',
    },
    {
      src: '/images/showcase/riskitall-6.jpg',
      alt: 'RiskItAll emergency dispatch screen with face verification prompt and red emergency call button',
      caption: 'Emergency Only: Verifikasi Wajah & SOS Call',
    },
  ],
  'bumi-manusia': [
    {
      src: '/images/showcase/bumi-1.jpg',
      alt: 'Bumi Manusia official drama trailer video frame showing Minke and Annelies',
      caption: 'Official Drama Trailer Still (02:06)',
    },
    {
      src: '/images/showcase/bumi-2.jpg',
      alt: 'Bumi Manusia Instagram feed character poster for Minke',
      caption: 'Feed IG 01: Minke',
    },
    {
      src: '/images/showcase/bumi-3.jpg',
      alt: 'Bumi Manusia Instagram feed character poster for Annelies',
      caption: 'Feed IG 02: Annelies',
    },
    {
      src: '/images/showcase/bumi-4.jpg',
      alt: 'Bumi Manusia Instagram feed character poster for Nyai Ontosoroh',
      caption: 'Feed IG 03: Nyai Ontosoroh',
    },
    {
      src: '/images/showcase/bumi-5.jpg',
      alt: 'Bumi Manusia Instagram feed character poster for Maiko',
      caption: 'Feed IG 04: Maiko',
    },
    {
      src: '/images/showcase/bumi-6.jpg',
      alt: 'Bumi Manusia Instagram feed character poster for Darsam',
      caption: 'Feed IG 05: Darsam',
    },
    {
      src: '/images/showcase/bumi-7.jpg',
      alt: 'Bumi Manusia Instagram feed character poster for Director',
      caption: 'Feed IG 06: Director',
    },
  ],
};
