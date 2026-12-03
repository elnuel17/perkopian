'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, getImageUrl } from '@/lib/api';
import { Banner, Menu, Spot } from '@/types';
import MenuCard from '@/components/MenuCard';
import AboutJourney from '@/components/AboutJourney';
import { Clock, MapPin, ExternalLink, CalendarDays, MessageCircle, Star, Send, X } from 'lucide-react';

interface ReviewItem {
  id: number;
  name: string;
  rating: number;
  comment: string;
  created_at?: string;
}

interface HeroTag {
  id: number;
  label: string;
  is_highlight: boolean;
  sort_order: number;
}

function isVideoFile(path: string | null): boolean {
  if (!path) return false;
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(path);
}

const DEFAULT_HERO_TAGS: HeroTag[] = [
  { id: -1, label: 'Espresso', is_highlight: false, sort_order: 1 },
  { id: -2, label: 'Manual Brew', is_highlight: false, sort_order: 2 },
  { id: -3, label: 'Susu & Non-kopi', is_highlight: false, sort_order: 3 },
  { id: -4, label: 'Donat', is_highlight: false, sort_order: 4 },
  { id: -5, label: 'Santai', is_highlight: true, sort_order: 5 },
];

const TILTS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', '-rotate-1'];

export default function HomePage() {
  const [featuredMenus, setFeaturedMenus] = useState<Menu[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [heroTags, setHeroTags] = useState<HeroTag[]>(DEFAULT_HERO_TAGS);
  const [heroTitle, setHeroTitle] = useState('Kopi segar untuk setiap momen santai.');
  const [heroSubtitle, setHeroSubtitle] = useState('Fokus pada tujuanmu, biar kami yang siapkan kopinya.');

  // State Kontak (mengambil dari /settings — dikelola dari Admin)
  const [contactTitle, setContactTitle] = useState('Ada pertanyaan atau mau pesan banyak?');
  const [contactWhatsapp, setContactWhatsapp] = useState('6281234567890');
  const [contactInstagram, setContactInstagram] = useState('@perkopian.mks');

  // State Kotak Ulasan (buka/tutup saat tombol Ulasan di Kontak Kami diklik)
  const [showReviewBox, setShowReviewBox] = useState(false);
  const [reviews, setReviews] = useState<ReviewItem[]>([
    {
      id: -1,
      name: 'Raka Pratama',
      rating: 5,
      comment: 'Es Kopi Susu Gula Aren-nya pas banget manisnya, nggak bikin enek dan kopinya tetap berasa!',
    },
    {
      id: -2,
      name: 'Nadia Putri',
      rating: 5,
      comment: 'Tempatnya asik buat santai sore, V60 Toraja Sapan-nya wangi dan segar.',
    },
  ]);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/menus?featured=1'),
      api.get('/banners'),
      api.get('/locations'),
      api.get('/settings').catch(() => null),
      api.get('/reviews').catch(() => null),
      api.get('/hero-tags').catch(() => null),
    ])
      .then(([menuRes, bannerRes, locRes, settingRes, reviewRes, tagRes]) => {
        setFeaturedMenus(menuRes.data.data || []);
        setBanners(bannerRes.data.data || []);
        const locData = locRes.data.data;
        setSpots(Array.isArray(locData) ? locData : locData ? [locData] : []);

        const settingData = settingRes?.data?.data ?? settingRes?.data;
        if (settingData?.hero_title) setHeroTitle(settingData.hero_title);
        if (settingData?.hero_subtitle) setHeroSubtitle(settingData.hero_subtitle);

        if (settingData?.contact_title) setContactTitle(settingData.contact_title);
        if (settingData?.contact_whatsapp) setContactWhatsapp(settingData.contact_whatsapp);
        if (settingData?.contact_instagram) setContactInstagram(settingData.contact_instagram);

        const reviewData = reviewRes?.data?.data ?? reviewRes?.data;
        if (Array.isArray(reviewData) && reviewData.length > 0) {
          setReviews(reviewData);
        }

        const tagData = tagRes?.data?.data ?? tagRes?.data;
        if (Array.isArray(tagData) && tagData.length > 0) {
          setHeroTags(tagData);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await api.post('/reviews', {
        name: reviewName.trim(),
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      const created = res.data?.data ?? res.data;
      setReviews((prev) => [created, ...prev]);
      setReviewName('');
      setReviewRating(5);
      setReviewComment('');
      alert('Berhasil tersimpan ke database!');
    } catch (err: any) {
      alert(
        'Gagal simpan ke database: ' +
          (err?.response?.data?.message || err?.message || 'Error tidak diketahui')
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const heroVideo = banners.find((b) => isVideoFile(b.image));
  const imageBanners = banners.filter((b) => !isVideoFile(b.image));

  const waNumberClean = contactWhatsapp.replace(/[^0-9]/g, '');
  const igHandleClean = contactInstagram.replace(/^@/, '');

  return (
    <div className="w-full bg-[#FFF5E6] text-[#1F1410] pb-16">
      {/* Hero */}
      <section className="relative w-full bg-[#FFA343] border-b-[3px] border-[#1F1410]">
        <style>{`
          @keyframes soft-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
          .btn-blink { animation: soft-blink 2.4s ease-in-out infinite; }
          .btn-blink:hover { animation: none; }
          @media (prefers-reduced-motion: reduce) { .btn-blink { animation: none; } }
        `}</style>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-20 sm:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.05]">
              {heroTitle}
            </h1>
            <p className="text-base sm:text-lg font-semibold leading-relaxed max-w-md">
              {heroSubtitle}
            </p>
            <Link
              href="/menu"
              className="btn-blink inline-block px-6 py-3 bg-[#FFF5E6] border-[3px] border-[#1F1410] rounded-full shadow-[4px_4px_0px_#1F1410] font-black text-sm hover:bg-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1F1410] transition-all"
            >
              Lihat menu
            </Link>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            {heroVideo ? (
              <div className="w-full max-w-lg bg-[#FFF5E6] border-[3px] border-[#1F1410] rounded-3xl shadow-[8px_8px_0px_#1F1410] overflow-hidden">
                <video
                  src={getImageUrl(heroVideo.image) || ''}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full aspect-[4/3] object-cover block"
                />
              </div>
            ) : (
              <div className="w-full max-w-xs bg-[#FFF5E6] border-[3px] border-[#1F1410] rounded-t-[999px] rounded-b-3xl shadow-[8px_8px_0px_#1F1410] px-6 pt-12 pb-6 text-center">
                <svg viewBox="0 0 220 230" className="w-40 h-40 mx-auto" fill="none" aria-hidden="true">
                  <path
                    d="M52 68H168L154 196C152.8 206.5 143.9 214 133.3 214H86.7C76.1 214 67.2 206.5 66 196L52 68Z"
                    fill="#FFFFFF"
                    stroke="#1F1410"
                    strokeWidth="5"
                  />
                  <path d="M57 106H163L157 166H63L57 106Z" fill="#FFA343" stroke="#1F1410" strokeWidth="4" />
                  <circle cx="110" cy="136" r="15" fill="#1F1410" />
                  <rect x="42" y="50" width="136" height="20" rx="6" fill="#FFE2B8" stroke="#1F1410" strokeWidth="4" />
                  <path
                    d="M54 40C54 34.5 58.5 30 64 30H156C161.5 30 166 34.5 166 40V50H54V40Z"
                    fill="#FFE2B8"
                    stroke="#1F1410"
                    strokeWidth="4"
                  />
                </svg>
                <p className="mt-4 font-black text-lg">Diseduh segar setiap hari</p>
              </div>
            )}
          </div>
        </div>

        {/* Deretan Pill Tag dari Database */}
        <div className="absolute inset-x-0 bottom-0 translate-y-1/2 z-10 px-5">
          <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-3 sm:gap-4">
            {heroTags.map((tag, idx) => {
              const surface = tag.is_highlight
                ? 'bg-[#1F1410] text-[#FFF5E6]'
                : idx % 2 === 0
                  ? 'bg-white'
                  : 'bg-[#FFE2B8]';
              const tilt = TILTS[idx % TILTS.length];

              return (
                <span
                  key={tag.id}
                  className={`${surface} ${tilt} px-4 sm:px-5 py-2 border-[3px] border-[#1F1410] rounded-full shadow-[4px_4px_0px_#1F1410] font-black text-sm sm:text-base`}
                >
                  {tag.label}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-20 mt-20">
        {/* Banner promo */}
        {imageBanners.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {imageBanners.map((banner, idx) => {
              const img = getImageUrl(banner.image);
              const surface = idx % 2 === 0 ? 'bg-white' : 'bg-[#FFE2B8]';
              return (
                <div
                  key={banner.id}
                  className={`${surface} border-[3px] border-[#1F1410] rounded-3xl shadow-[6px_6px_0px_#1F1410] overflow-hidden`}
                >
                  {img && (
                    <img
                      src={img}
                      alt={banner.title}
                      className="w-full h-52 object-cover border-b-[3px] border-[#1F1410]"
                    />
                  )}
                  <div className="p-6">
                    <h3 className="font-black text-lg">{banner.title}</h3>
                    {banner.subtitle && (
                      <p className="text-sm font-medium mt-1.5 leading-relaxed">{banner.subtitle}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Menu favorit */}
        <section className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">Menu favorit hari ini</h2>
            <Link
              href="/menu"
              className="px-5 py-2.5 bg-[#FFA343] border-[3px] border-[#1F1410] rounded-full shadow-[4px_4px_0px_#1F1410] text-sm font-black hover:bg-[#ff9628] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1F1410] transition-all"
            >
              Lihat semua
            </Link>
          </div>

          {loading ? (
            <div className="p-12 bg-white border-[3px] border-[#1F1410] rounded-3xl shadow-[6px_6px_0px_#1F1410] font-bold text-sm text-center">
              Menyeduh daftar kopi...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {featuredMenus.map((menu) => (
                <MenuCard key={menu.id} menu={menu} />
              ))}
            </div>
          )}
        </section>

        {/* Tentang kami (Perjalanan di balik setiap cangkir) */}
        <div className="bg-[#FFE2B8] border-[3px] border-[#1F1410] rounded-3xl shadow-[8px_8px_0px_#1F1410] p-3 sm:p-5">
          <AboutJourney />
        </div>

        {/* Kontak Kami & Tombol Buka Kotak Ulasan */}
        <section className="space-y-8">
          <div className="bg-white border-[3px] border-[#1F1410] rounded-3xl shadow-[8px_8px_0px_#1F1410] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="inline-block px-3 py-1 bg-[#FFA343] border-[2px] border-[#1F1410] rounded-full text-xs font-black">
                Kontak Kami
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{contactTitle}</h2>
              <p className="text-sm font-semibold opacity-80">
                Hubungi tim kami langsung lewat WhatsApp, Instagram, atau bagikan ulasanmu tentang kopi kami.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              {contactWhatsapp && (
                <a
                  href={`https://wa.me/${waNumberClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-300 hover:bg-emerald-400 border-[3px] border-[#1F1410] rounded-full shadow-[4px_4px_0px_#1F1410] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1F1410] font-black text-xs sm:text-sm transition-all"
                >
                  <MessageCircle className="w-4 h-4 stroke-[2.5]" />
                  WhatsApp
                </a>
              )}

              {contactInstagram && (
                <a
                  href={`https://instagram.com/${igHandleClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#FFE2B8] hover:bg-[#ffd599] border-[3px] border-[#1F1410] rounded-full shadow-[4px_4px_0px_#1F1410] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1F1410] font-black text-xs sm:text-sm transition-all"
                >
                  <svg className="w-4 h-4 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  {contactInstagram.startsWith('@') ? contactInstagram : `@${contactInstagram}`}
                </a>
              )}

              {/* Tombol Ulasan di dalam Kontak Kami */}
              <button
                type="button"
                onClick={() => setShowReviewBox((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-5 py-3 border-[3px] border-[#1F1410] rounded-full shadow-[4px_4px_0px_#1F1410] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1F1410] font-black text-xs sm:text-sm transition-all cursor-pointer ${
                  showReviewBox
                    ? 'bg-[#1F1410] text-[#FFF5E6]'
                    : 'bg-[#FFA343] hover:bg-[#ff9628] text-[#1F1410]'
                }`}
              >
                <Star className="w-4 h-4 stroke-[2.5]" />
                {showReviewBox ? 'Tutup Ulasan' : 'Ulasan'}
              </button>
            </div>
          </div>

          {/* Kotak Ulasan (Muncul saat tombol Ulasan diklik) */}
          {showReviewBox && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
              {/* Form Tulis Ulasan */}
              <form
                onSubmit={handleReviewSubmit}
                className="lg:col-span-5 bg-[#FFA343] border-[3px] border-[#1F1410] rounded-3xl shadow-[8px_8px_0px_#1F1410] p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black">Bagikan pengalamanmu</h3>
                  <button
                    type="button"
                    onClick={() => setShowReviewBox(false)}
                    className="p-1.5 bg-[#FFF5E6] hover:bg-white border-[2px] border-[#1F1410] rounded-full transition-colors cursor-pointer"
                    aria-label="Tutup form ulasan"
                  >
                    <X className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-black">Nama Kamu</label>
                  <input
                    type="text"
                    placeholder="Mis. Andi Pratama"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 bg-[#FFF5E6] border-[3px] border-[#1F1410] rounded-2xl text-sm font-semibold focus:outline-none focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-black">Rating Rasa & Pelayanan</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className={`p-2 border-[2px] border-[#1F1410] rounded-xl transition-all cursor-pointer ${
                          star <= reviewRating
                            ? 'bg-[#FFF5E6] shadow-[2px_2px_0px_#1F1410]'
                            : 'bg-[#FFE2B8]/60 opacity-60'
                        }`}
                        aria-label={`Beri ${star} bintang`}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            star <= reviewRating ? 'fill-[#1F1410] text-[#1F1410]' : 'text-[#1F1410]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-black">Ulasan Singkat</label>
                  <textarea
                    rows={3}
                    placeholder="Menu favoritmu apa dan bagaimana rasanya?"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 bg-[#FFF5E6] border-[3px] border-[#1F1410] rounded-2xl text-sm font-semibold focus:outline-none focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1F1410] text-[#FFF5E6] hover:bg-[#32211a] border-[3px] border-[#1F1410] rounded-full shadow-[4px_4px_0px_#FFF5E6] active:translate-x-[2px] active:translate-y-[2px] font-black text-xs sm:text-sm transition-all disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submittingReview ? 'Mengirim ulasan...' : 'Kirim Ulasan'}
                </button>
              </form>

              {/* Daftar Ulasan */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-block px-3 py-1 bg-[#FFE2B8] border-[2px] border-[#1F1410] rounded-full text-xs font-black">
                    Kata Mereka ({reviews.length})
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {reviews.map((rev, idx) => (
                    <div
                      key={rev.id}
                      className={`${
                        idx % 2 === 0 ? 'bg-white' : 'bg-[#FFE2B8]'
                      } border-[3px] border-[#1F1410] rounded-3xl shadow-[6px_6px_0px_#1F1410] p-5 flex flex-col justify-between gap-4`}
                    >
                      <p className="text-sm font-semibold leading-relaxed">“{rev.comment}”</p>
                      <div className="flex items-center justify-between pt-3 border-t-[2px] border-[#1F1410]/15">
                        <span className="font-black text-xs">{rev.name}</span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-[#FFA343] text-[#1F1410]" />
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Multi-Lokasi & Jadwal Mangkal */}
        {spots.length > 0 && (
          <section className="border-t-[3px] border-[#1F1410] pt-10 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Lokasi & Jadwal Seduh</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {spots.map((s: any) => (
                <div
                  key={s.id}
                  className="bg-white border-[3px] border-[#1F1410] rounded-3xl shadow-[6px_6px_0px_#1F1410] p-6 flex flex-col justify-between gap-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="shrink-0 w-12 h-12 rounded-full bg-[#FFA343] border-[3px] border-[#1F1410] shadow-[3px_3px_0px_#1F1410] flex items-center justify-center">
                      <MapPin className="w-5 h-5 stroke-[2.5]" />
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-black tracking-tight">{s.name}</h3>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-0.5 text-xs font-black border-[2px] border-[#1F1410] rounded-full ${
                            s.is_open ? 'bg-emerald-300' : 'bg-rose-300'
                          }`}
                        >
                          <span className="w-2 h-2 rounded-full bg-[#1F1410]" />
                          {s.is_open ? 'Sedang buka' : 'Tutup'}
                        </span>
                      </div>

                      {s.open_days && (
                        <p className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-[#FFE2B8] border-[2px] border-[#1F1410] rounded-full text-xs font-black">
                          <CalendarDays className="w-3.5 h-3.5" /> Hari: {s.open_days}
                        </p>
                      )}

                      <p className="text-sm font-semibold">{s.address}</p>
                      {(s.hours || s.open_hours) && (
                        <p className="inline-flex items-center gap-1.5 text-sm font-bold">
                          <Clock className="w-4 h-4" /> {s.hours || s.open_hours}
                        </p>
                      )}
                      {s.notes && <p className="text-xs font-medium opacity-75">{s.notes}</p>}
                    </div>
                  </div>

                  {s.maps_url && (
                    <a
                      href={s.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FFA343] hover:bg-[#ff9628] border-[3px] border-[#1F1410] rounded-full shadow-[4px_4px_0px_#1F1410] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1F1410] font-black text-xs transition-all self-start"
                    >
                      Buka Google Maps <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}