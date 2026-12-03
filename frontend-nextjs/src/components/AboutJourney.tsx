'use client';

import { useEffect, useState } from 'react';
import { api, getImageUrl } from '@/lib/api';
import { Journey } from '@/types';
import { Coffee } from 'lucide-react';

const fallbackMilestones: Journey[] = [
  {
    id: 1,
    year: '2023',
    badge: 'Ide Awal',
    title: 'Dari Obrolan Santai & Biji Pilihan',
    description:
      'Berawal dari kecintaan meracik kopi rumahan dan keinginan menghadirkan seduhan berkualitas tanpa harga selangit.',
    image: null,
    sort_order: 1,
  },
  {
    id: 2,
    year: '2024',
    badge: 'Gerai Pertama',
    title: 'Menyapa Penikmat Kopi di Makassar',
    description:
      'Membuka sudut seduh pertama dengan konsep ruang hangat yang nyaman untuk bekerja, berdiskusi, maupun melepas penat.',
    image: null,
    sort_order: 2,
  },
];

export default function AboutJourney() {
  const [items, setItems] = useState<Journey[]>([]);

  useEffect(() => {
    api
      .get('/journeys')
      .then((res) => {
        const data = res.data.data || [];
        setItems(data.length > 0 ? data : fallbackMilestones);
      })
      .catch(() => setItems(fallbackMilestones));
  }, []);

  if (items.length === 0) return null;

  return (
    <section id="tentang-kami" className="space-y-10">
      {/* Judul */}
      <div className="max-w-2xl space-y-3">
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1F1410]">
          Perjalanan di balik setiap cangkir
        </h2>
        <p className="text-base font-medium leading-relaxed text-[#1F1410]/75">
          Setiap rasa punya cerita. Ikuti langkah Perkopian dari ide awal sampai jadi tempat singgah favoritmu.
        </p>
      </div>

      {/* Lini masa bergaya nota kedai */}
      <ol className="relative max-w-3xl space-y-8">
        <span
          aria-hidden="true"
          className="absolute left-[21px] top-4 bottom-4 border-l-[3px] border-dashed border-[#1F1410]"
        />

        {items.map((item, idx) => {
          const imageUrl = getImageUrl(item.image);
          return (
            <li key={item.id} className={`relative pl-16 ${idx % 2 === 1 ? 'sm:ml-10' : ''}`}>
              {/* Penanda: biji kopi bernomor */}
              <span className="absolute left-0 top-3 w-11 h-11 rounded-full bg-[#FFA343] border-[3px] border-[#1F1410] shadow-[3px_3px_0px_#1F1410] flex items-center justify-center font-black text-sm text-[#1F1410]">
                {idx + 1}
              </span>

              <article className="bg-white border-[3px] border-[#1F1410] rounded-2xl shadow-[6px_6px_0px_#1F1410] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
                {/* Stiker gambar / ikon cangkir */}
                <div
                  className={`shrink-0 w-24 h-24 rounded-2xl border-[3px] border-[#1F1410] bg-[#FFE2B8] flex items-center justify-center overflow-hidden ${
                    idx % 2 === 0 ? 'rotate-2' : '-rotate-2'
                  }`}
                >
                  {imageUrl ? (
                    <img src={imageUrl} alt={item.title} className="w-full h-full object-contain p-1.5" />
                  ) : (
                    <Coffee className="w-9 h-9 stroke-[2.5] text-[#1F1410]" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  {/* Baris nota: label ..... tahun */}
                  <div className="flex items-end gap-2">
                    <span className="font-black text-sm text-[#1F1410]">{item.badge}</span>
                    <span
                      aria-hidden="true"
                      className="flex-1 border-b-[3px] border-dotted border-[#1F1410]/50 mb-1"
                    />
                    <span className="px-3 py-0.5 rounded-full bg-[#1F1410] text-[#FFA343] text-xs font-black">
                      {item.year}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-black leading-snug text-[#1F1410]">
                    {item.title}
                  </h3>
                  <p className="text-sm font-medium leading-relaxed text-[#1F1410]/75">
                    {item.description}
                  </p>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}