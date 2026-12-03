import React, { useMemo, useRef, useState } from 'react';
import type { PrintCartItem } from '../types';
import { formatFileSize, formatRupiah } from '../utils/format';
import { Icon } from './Icon';

type BannerCategory = 'poster' | 'spanduk' | 'banner' | 'backdrop';

interface BannerScreenProps {
  onAddPrintToCart: (item: Omit<PrintCartItem, 'id' | 'selected'>) => void;
}

const MATERIALS: Record<
  BannerCategory,
  { id: string; name: string; badge?: string; priceLabel?: string; desc: string; pricePerSqm?: number }[]
> = {
  poster: [
    {
      id: 'albatros',
      name: 'Albatros Matte / Luster',
      badge: 'Rekomendasi Arsi',
      desc: 'Anti sobek, tahan air, permukaan halus tanpa pantulan cahaya. Sangat mewah untuk pameran & sidang tugas akhir.',
    },
    {
      id: 'art_carton',
      name: 'Art Paper / Art Carton 260gsm',
      priceLabel: 'Rp35.000 /m²',
      desc: 'Permukaan semi-gloss halus & tajam dengan warna kontras pekat. Cocok untuk display grafis & portofolio presentasi.',
    },
    {
      id: 'photo_paper',
      name: 'Photo Paper Glossy 230gsm',
      priceLabel: 'Rp45.000 /m²',
      desc: 'Kilap ekstra dengan rentang warna sangat hidup, rendering detail tinggi untuk fotografi arsitektur & visualisasi 3D.',
    },
    {
      id: 'luster_satin',
      name: 'Luster Premium Satin 260gsm',
      priceLabel: 'Rp55.000 /m²',
      desc: 'Tekstur kulit jeruk mikro halus, standar kurasi pameran galeri seni dan presentasi karya profesional kelas atas.',
    },
  ],
  spanduk: [
    {
      id: 'flexi_standard',
      name: 'Flexi Standard 280gr',
      priceLabel: 'Rp22.000 /m²',
      pricePerSqm: 22000,
      desc: 'Bahan spanduk terpal ekonomis untuk promosi outdoor singkat, baksos kampus, dan spanduk selamat datang event.',
    },
    {
      id: 'flexi_korcin',
      name: 'Flexi Korcin 440gr',
      priceLabel: 'Rp48.000 /m²',
      pricePerSqm: 48000,
      desc: 'Ekstra tebal & kuat, serat rapat, tahan angin kencang & panas hujan luar ruangan jangka panjang.',
    },
    {
      id: 'flexi_jerman',
      name: 'Flexi Jerman 510gr',
      priceLabel: 'Rp75.000 /m²',
      pricePerSqm: 75000,
      desc: 'Super premium, serat sangat halus, warna pekat tahan lama hingga bertahun-tahun di cuaca ekstrem.',
    },
  ],
  banner: [
    {
      id: 'albatros_banner',
      name: 'Albatros Matte Luster',
      badge: 'Pilihan Utama',
      desc: 'Halus elegan, anti gulung (anti-curling) di kedua tepi banner saat terpasang pada rangka berdiri.',
    },
    {
      id: 'flexi_korea_banner',
      name: 'Flexi Korea 440gr',
      priceLabel: 'Rp45.000',
      desc: 'Tebal, kencang, tidak mudah tembus cahaya dan tahan gores untuk pemakaian berulang di event kampus.',
    },
    {
      id: 'luster_satin_banner',
      name: 'Luster Satin + Laminasi Doff',
      priceLabel: 'Rp65.000',
      desc: 'Tampilan eksklusif kelas booth pameran internasional, bebas silau sorot lampu panggung.',
    },
  ],
  backdrop: [
    {
      id: 'flexi_korcin_backdrop',
      name: 'Flexi Korcin 440gr Anti-Refleksi / Doff',
      pricePerSqm: 30000,
      desc: 'Optimal untuk dokumentasi foto panggung & seminar. Permukaan doff meredam pantulan lampu blitz kamera.',
    },
    {
      id: 'flexi_jerman_backdrop',
      name: 'Flexi Jerman 510gr Heavy Duty',
      priceLabel: 'Rp75.000 /m²',
      pricePerSqm: 75000,
      desc: 'Sangat kuat untuk bentangan lebar panggung utama tanpa lendut atau kerutan di rangka rigging.',
    },
    {
      id: 'kain_tekstil',
      name: 'Bahan Kain Tekstil Seamless',
      priceLabel: 'Rp95.000 /m²',
      pricePerSqm: 95000,
      desc: 'Kain matte khusus backdrop panggung premium, ringan, bisa dilipat tanpa bekas lipatan permanen.',
    },
  ],
};

const FINISHINGS: Record<
  BannerCategory,
  { id: string; label: string; desc: string; addon: number; priceLabel: string }[]
> = {
  poster: [
    {
      id: 'no_frame',
      label: 'Tanpa Rangka (Hanya Bahan Cetak)',
      desc: 'Sudah dipotong rapi sesuai pola / pinggiran bersih',
      addon: 0,
      priceLabel: 'Rp0',
    },
    {
      id: 'frame_min',
      label: 'Pasang Frame Minimalis Hitam / Putih',
      desc: 'Bingkai aluminium modern + mika pelindung',
      addon: 45000,
      priceLabel: '+Rp45.000',
    },
    {
      id: 'polyfoam',
      label: 'Tempel Polyfoam / Foam Board 5mm',
      desc: 'Papan busa ringan & rata, standar sidang arsi',
      addon: 25000,
      priceLabel: '+Rp25.000',
    },
    {
      id: 'impraboard',
      label: 'Tempel Impraboard Kaku Tahan Air',
      desc: 'Papan plastik berongga kaku, tahan benturan & lembap',
      addon: 30000,
      priceLabel: '+Rp30.000',
    },
  ],
  spanduk: [
    {
      id: 'eyelet_1m',
      label: 'Mata Ayam / Ring Tiap 1 Meter',
      desc: 'Cocok untuk bentangan panjang agar tidak melengkung',
      addon: 5000,
      priceLabel: '+Rp5.000',
    },
    {
      id: 'sleeve_lr',
      label: 'Selongsong Pipa / Bambu Kiri-Kanan',
      desc: 'Lipatan kantong tepi untuk disisipkan tiang',
      addon: 0,
      priceLabel: 'Gratis',
    },
    {
      id: 'sleeve_tb',
      label: 'Selongsong Atas-Bawah',
      desc: 'Untuk gantungan vertikal atau tiang pemberat bawah',
      addon: 0,
      priceLabel: 'Gratis',
    },
    {
      id: 'hem_only',
      label: 'Lem Lipat Rapi Saja (Tanpa Ring)',
      desc: 'Pinggiran dilem press rapi untuk ditempel mandiri',
      addon: 0,
      priceLabel: 'Gratis',
    },
  ],
  banner: [
    {
      id: 'full_stand',
      label: 'Stand Rangka Lengkap + Sarung Jinjing',
      desc: 'Kaki penyangga fiber kokoh & tas kanvas travel',
      addon: 0,
      priceLabel: 'Rp0',
    },
    {
      id: 'refill',
      label: 'Tanpa Rangka (Refill Cetakan Saja)',
      desc: 'Jika Anda sudah memiliki tiang/rangka banner lama',
      addon: -35000,
      priceLabel: '-Rp35.000',
    },
  ],
  backdrop: [
    {
      id: 'eyelet_50',
      label: 'Hanya Cetak + Mata Ayam Keliling Tiap 50 cm',
      desc: 'Siap dipasang dengan kabel tis ke rangka panggung',
      addon: 0,
      priceLabel: 'Gratis',
    },
    {
      id: 'rigging_sleeve',
      label: 'Finishing Kantong Selongsong Rangka Rigging',
      desc: 'Selongsong atas-bawah untuk disusupkan pipa truss',
      addon: 0,
      priceLabel: 'Gratis',
    },
    {
      id: 'spider_popup',
      label: 'Plus Rangka Portable Pop-Up Spider Display',
      desc: 'Rangka magnetik lipat instan + hardcase troli',
      addon: 350000,
      priceLabel: '+Rp350.000',
    },
    {
      id: 'install_service',
      label: 'Plus Jasa Pemasangan & Bongkar di Lokasi Kampus',
      desc: 'Dikerjakan teknisi profesional hingga tuntas',
      addon: 150000,
      priceLabel: '+Rp150.000',
    },
  ],
};

export const BannerScreen: React.FC<BannerScreenProps> = ({ onAddPrintToCart }) => {
  const [category, setCategory] = useState<BannerCategory>('spanduk');
  const [fileInfo, setFileInfo] = useState({
    name: 'Poster_Sayembara_Arsi_A1.pdf',
    size: '38 MB',
  });
  const [materialId, setMaterialId] = useState<Record<BannerCategory, string>>({
    poster: 'albatros',
    spanduk: 'flexi_standard',
    banner: 'albatros_banner',
    backdrop: 'flexi_korcin_backdrop',
  });
  const [dimensionId, setDimensionId] = useState<Record<BannerCategory, string>>({
    poster: 'A1',
    spanduk: 'horizontal',
    banner: 'x_banner',
    backdrop: 'medium',
  });
  const [finishingId, setFinishingId] = useState<Record<BannerCategory, string>>({
    poster: 'no_frame',
    spanduk: 'eyelet_1m',
    banner: 'full_stand',
    backdrop: 'eyelet_50',
  });

  const [spandukCustomW, setSpandukCustomW] = useState('3.0');
  const [spandukCustomH, setSpandukCustomH] = useState('1.0');
  const [backdropCustomW, setBackdropCustomW] = useState('5.0');
  const [backdropCustomH, setBackdropCustomH] = useState('3.0');
  const [qty, setQty] = useState(1);
  const [addingFeedback, setAddingFeedback] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileInfo({
      name: file.name,
      size: formatFileSize(file.size),
    });
  };

  const basePrice = useMemo(() => {
    const dim = dimensionId[category];
    if (category === 'poster') {
      if (dim === 'A3') return 25000;
      if (dim === 'A2') return 38000;
      if (dim === 'A0') return 120000;
      return 65000; // A1
    }
    if (category === 'spanduk') {
      const mat = MATERIALS.spanduk.find((m) => m.id === materialId.spanduk);
      const sqmRate = mat?.pricePerSqm || 22000;
      if (dim === 'horizontal') return 3 * 1 * sqmRate;
      if (dim === 'vertical') return 1 * 2 * sqmRate;
      const area = Math.max(0.5, (parseFloat(spandukCustomW) || 3) * (parseFloat(spandukCustomH) || 1));
      return Math.round(area * sqmRate);
    }
    if (category === 'banner') {
      if (dim === 'mini_x') return 25000;
      if (dim === 'y_banner') return 65000;
      if (dim === 'rollup') return 95000;
      if (dim === 'tripod') return 85000;
      return 55000; // x_banner
    }
    // backdrop
    const mat = MATERIALS.backdrop.find((m) => m.id === materialId.backdrop);
    const sqmRate = mat?.pricePerSqm || 30000;
    if (dim === 'small') return 4 * sqmRate;
    if (dim === 'large') return 12 * sqmRate;
    if (dim === 'custom') {
      const area = Math.max(1, (parseFloat(backdropCustomW) || 5) * (parseFloat(backdropCustomH) || 3));
      return Math.round(area * sqmRate);
    }
    return 225000;
  }, [category, dimensionId, materialId, spandukCustomW, spandukCustomH, backdropCustomW, backdropCustomH]);

  const activeFinishing =
    FINISHINGS[category].find((f) => f.id === finishingId[category]) || FINISHINGS[category][0];

  const totalPrice = useMemo(() => {
    const perItem = Math.max(10000, basePrice + activeFinishing.addon);
    return perItem * qty;
  }, [basePrice, activeFinishing, qty]);

  const activeMaterial =
    MATERIALS[category].find((m) => m.id === materialId[category]) || MATERIALS[category][0];

  const handleAddToCart = () => {
    const catLabel =
      category === 'poster'
        ? 'Poster'
        : category === 'spanduk'
          ? 'Spanduk'
          : category === 'banner'
            ? 'Banner'
            : 'Backdrop';

    onAddPrintToCart({
      serviceType: 'banner',
      title: `${catLabel}: ${fileInfo.name}`,
      badges: [
        `${qty} Pcs`,
        activeMaterial.name,
        dimensionId[category].toUpperCase(),
        activeFinishing.label,
      ],
      summaryMeta: `${catLabel} × ${qty}`,
      unitPrice: totalPrice,
      quantity: 1,
    });

    setAddingFeedback(true);
    setTimeout(() => setAddingFeedback(false), 1400);
  };

  const tabs: { id: BannerCategory; label: string; icon: string }[] = [
    { id: 'poster', label: 'Poster', icon: 'photo_size_select_actual' },
    { id: 'spanduk', label: 'Spanduk', icon: 'view_carousel' },
    { id: 'banner', label: 'Banner', icon: 'crop_portrait' },
    { id: 'backdrop', label: 'Backdrop', icon: 'table_bar' },
  ];

  return (
    <div className="pb-36 lg:pb-10">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.tif,.tiff,.jpg,.jpeg,.png,.cdr,.ai"
        onChange={handleFileUpload}
        className="hidden"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Section 1: Pilihan Kategori Produk */}
          <section aria-labelledby="category-heading">
            <h2 id="category-heading" className="sr-only">
              Kategori Produk Cetak
            </h2>
            <div className="p-1 bg-surface-container-low rounded-xl flex items-center gap-1 shadow-inner">
              {tabs.map((tab) => {
                const isActive = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategory(tab.id)}
                    className={`flex-1 py-2.5 px-2 rounded-lg flex items-center justify-center gap-1 text-xs transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-surface-container-lowest text-primary-container shadow-xs font-bold'
                        : 'text-on-surface-variant hover:text-on-surface font-semibold'
                    }`}
                  >
                    <Icon name={tab.icon} className="text-[17px]" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 2: Upload File Desain */}
          <section className="bg-surface-container-lowest p-4 rounded-xl border border-surface-container shadow-xs space-y-3.5">
            <div className="flex items-center gap-2">
              <Icon name="cloud_upload" className="text-secondary text-[20px]" />
              <h3 className="text-base font-bold text-on-surface">Unggah Berkas Desain</h3>
            </div>

            <div className="p-3 bg-primary-fixed/20 rounded-xl border border-primary-fixed-dim flex items-start gap-2.5">
              <Icon name="info" className="text-primary-container text-[20px] shrink-0 mt-0.5" />
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Pastikan resolusi minimal{' '}
                <strong className="text-on-surface font-semibold">150-300 DPI</strong> dan mode warna{' '}
                <strong className="text-on-surface font-semibold">CMYK</strong> agar cetakan tidak
                pecah atau meleset warna.
              </p>
            </div>

            <div className="p-3.5 bg-surface-bright rounded-xl border border-surface-container flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-primary-container shrink-0">
                  <Icon name="picture_as_pdf" className="text-[26px]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-on-surface truncate">{fileInfo.name}</p>
                  <div className="flex items-center gap-2 mt-0.5 text-xs">
                    <span className="text-outline">{fileInfo.size}</span>
                    <span aria-hidden="true" className="text-outline-variant">
                      •
                    </span>
                    <span className="text-tertiary font-semibold flex items-center gap-0.5">
                      <Icon name="check_circle" className="text-[14px]" />
                      <span>Siap Cetak</span>
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg border border-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container active:scale-95 transition-transform shrink-0 cursor-pointer"
              >
                Ganti
              </button>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-surface-container-highest rounded-xl p-3 text-center hover:border-secondary transition-colors cursor-pointer bg-surface-container-low/50"
            >
              <p className="text-xs font-semibold text-secondary flex items-center justify-center gap-1.5">
                <Icon name="add_circle" className="text-[18px]" />
                <span>Tambahkan berkas</span>
              </p>
              <p className="text-[11px] text-outline mt-0.5">
                Format didukung: PDF, TIFF, JPG, CDR, AI (Maks 250MB)
              </p>
            </button>
          </section>

          {/* Section 3: Pilihan Bahan & Media Cetak */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Icon name="layers" className="text-primary-container text-[20px]" />
              <h3 className="text-base font-bold text-on-surface">
                Pilihan Bahan &amp; Media Cetak
              </h3>
            </div>

            <div className="space-y-2.5">
              {MATERIALS[category].map((mat) => {
                const isSelected = materialId[category] === mat.id;
                return (
                  <label
                    key={mat.id}
                    className={`relative flex items-start gap-3 p-3.5 rounded-xl cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? 'border-2 border-primary-container bg-surface-container-lowest shadow-xs'
                        : 'border border-surface-container bg-surface-container-lowest hover:border-outline-variant'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`material-${category}`}
                      checked={isSelected}
                      onChange={() =>
                        setMaterialId((prev) => ({ ...prev, [category]: mat.id }))
                      }
                      className="mt-1 w-4 h-4 accent-primary-container"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-on-surface">{mat.name}</span>
                        {mat.badge ? (
                          <span className="text-[10px] bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                            {mat.badge}
                          </span>
                        ) : (
                          mat.priceLabel && (
                            <span className="text-xs text-on-surface font-bold whitespace-nowrap tabular-nums">
                              {mat.priceLabel}
                            </span>
                          )
                        )}
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1 leading-snug">
                        {mat.desc}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Section 4: Dimensi & Ukuran */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Icon name="straighten" className="text-secondary text-[20px]" />
              <h3 className="text-base font-bold text-on-surface">Dimensi &amp; Ukuran</h3>
            </div>

            {category === 'poster' && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                {[
                  { id: 'A3', dim: '29.7 x 42 cm', price: 25000, w: 32, h: 45 },
                  { id: 'A2', dim: '42 x 59.4 cm', price: 38000, w: 42, h: 59 },
                  { id: 'A1', dim: '59.4 x 84.1 cm', price: 65000, w: 52, h: 74 },
                  { id: 'A0', dim: '84.1 x 118.9 cm', price: 120000, w: 62, h: 88 },
                ].map((p) => {
                  const isActive = dimensionId.poster === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setDimensionId((prev) => ({ ...prev, poster: p.id }))
                      }
                      className={`p-3 rounded-xl flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                        isActive
                          ? 'border-2 border-primary-container bg-surface-container-lowest ring-2 ring-primary-container/20'
                          : 'border border-surface-container bg-surface-container-lowest hover:border-outline-variant'
                      }`}
                    >
                      <div className="h-24 w-full flex items-center justify-center">
                        <div
                          style={{ width: p.w, height: p.h }}
                          className={`rounded flex items-center justify-center shadow-inner ${
                            isActive
                              ? 'bg-primary-fixed/30 border-2 border-primary-container text-primary-container'
                              : 'bg-surface-container-low border-2 border-dashed border-outline-variant text-outline'
                          }`}
                        >
                          <span className="text-xs font-bold">{p.id}</span>
                        </div>
                      </div>
                      <div className="w-full">
                        <span
                          className={`text-sm font-bold block ${
                            isActive ? 'text-primary-container' : 'text-on-surface'
                          }`}
                        >
                          {p.id}
                        </span>
                        <span className="text-[11px] text-outline mt-0.5 block">{p.dim}</span>
                        <span className="text-xs font-bold text-primary mt-1 block tabular-nums">
                          {formatRupiah(p.price)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {category === 'spanduk' && (
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    id: 'horizontal',
                    title: 'Horizontal (Landscape)',
                    ratio: '3 : 1',
                    desc: '300 x 100 cm (Standar Rentang Panggung/Jalan)',
                    price: 3 * (MATERIALS.spanduk.find((m) => m.id === materialId.spanduk)?.pricePerSqm || 22000),
                    boxClass: 'w-24 h-12',
                  },
                  {
                    id: 'vertical',
                    title: 'Vertikal (Portrait)',
                    ratio: '1 : 2',
                    desc: '100 x 200 cm (Spanduk Tiang / Gapura)',
                    price: 2 * (MATERIALS.spanduk.find((m) => m.id === materialId.spanduk)?.pricePerSqm || 22000),
                    boxClass: 'w-14 h-20',
                  },
                ].map((opt) => {
                  const isActive = dimensionId.spanduk === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setDimensionId((prev) => ({ ...prev, spanduk: opt.id }))
                      }
                      className={`p-3.5 rounded-xl text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                        isActive
                          ? 'border-2 border-primary-container bg-surface-container-lowest ring-2 ring-primary-container/20'
                          : 'border border-surface-container bg-surface-container-lowest hover:border-outline-variant'
                      }`}
                    >
                      <div
                        className={`${opt.boxClass} rounded flex items-center justify-center shrink-0 shadow-inner ${
                          isActive
                            ? 'bg-primary-fixed/30 border-2 border-primary-container text-primary-container'
                            : 'bg-surface-container-low border-2 border-dashed border-outline-variant text-outline'
                        }`}
                      >
                        <span className="text-[10px] font-bold tracking-wider">{opt.ratio}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-bold ${
                              isActive ? 'text-primary-container' : 'text-on-surface'
                            }`}
                          >
                            {opt.title}
                          </span>
                          <span className="text-xs font-bold text-primary tabular-nums">
                            {formatRupiah(opt.price)}
                          </span>
                        </div>
                        <span className="text-xs text-on-surface-variant block mt-0.5">
                          {opt.desc}
                        </span>
                      </div>
                    </button>
                  );
                })}

                <div
                  onClick={() =>
                    setDimensionId((prev) => ({ ...prev, spanduk: 'custom' }))
                  }
                  className={`p-3.5 rounded-xl cursor-pointer transition-all ${
                    dimensionId.spanduk === 'custom'
                      ? 'border-2 border-primary-container bg-surface-container-lowest ring-2 ring-primary-container/20'
                      : 'border border-surface-container bg-surface-container-lowest hover:border-outline-variant'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-12 rounded bg-surface-container-low border-2 border-dashed border-outline-variant flex items-center justify-center shrink-0">
                      <Icon name="tune" className="text-[20px] text-outline" />
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-semibold text-on-surface block">
                        Custom (Atur Sendiri)
                      </span>
                      <span className="text-xs text-on-surface-variant block mt-0.5">
                        Bebas tentukan panjang &amp; lebar sesuai luas area
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-surface-container grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-outline mb-1">
                        Panjang (m)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        value={spandukCustomW}
                        onChange={(e) => {
                          setSpandukCustomW(e.target.value);
                          setDimensionId((prev) => ({ ...prev, spanduk: 'custom' }));
                        }}
                        className="w-full h-9 px-2.5 bg-surface-container-low border border-surface-container rounded-lg text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-outline mb-1">
                        Lebar (m)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        value={spandukCustomH}
                        onChange={(e) => {
                          setSpandukCustomH(e.target.value);
                          setDimensionId((prev) => ({ ...prev, spanduk: 'custom' }));
                        }}
                        className="w-full h-9 px-2.5 bg-surface-container-low border border-surface-container rounded-lg text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {category === 'banner' && (
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    id: 'mini_x',
                    title: 'Mini X-Banner',
                    badge: 'Meja',
                    icon: 'table_restaurant',
                    desc: '25 x 40 cm (Display meja registrasi/kasir)',
                    price: 25000,
                  },
                  {
                    id: 'x_banner',
                    title: 'X-Banner',
                    badge: 'Kaki X',
                    icon: 'close',
                    desc: '60 x 160 cm (Standing display standar)',
                    price: 55000,
                  },
                  {
                    id: 'y_banner',
                    title: 'Y-Banner',
                    badge: 'Kaki Y',
                    icon: 'navigation',
                    desc: '60 x 160 cm (Konstruksi kaki tripod Y lebih kokoh)',
                    price: 65000,
                  },
                  {
                    id: 'rollup',
                    title: 'Roll-Up Banner',
                    badge: 'Roll Up',
                    icon: 'stay_current_portrait',
                    desc: '60 x 160 cm / 80 x 200 cm (Aluminium roll-up otomatis)',
                    price: 95000,
                  },
                  {
                    id: 'tripod',
                    title: 'Tripod Banner (2 Sisi)',
                    badge: 'Tripod',
                    icon: 'accessibility',
                    desc: '60 x 80 cm (Bisa display poster bolak-balik)',
                    price: 85000,
                  },
                ].map((opt) => {
                  const isActive = dimensionId.banner === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setDimensionId((prev) => ({ ...prev, banner: opt.id }))
                      }
                      className={`p-3.5 rounded-xl text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                        isActive
                          ? 'border-2 border-primary-container bg-surface-container-lowest ring-2 ring-primary-container/20'
                          : 'border border-surface-container bg-surface-container-lowest hover:border-outline-variant'
                      }`}
                    >
                      <div
                        className={`w-12 h-18 rounded flex flex-col items-center justify-center shrink-0 shadow-inner ${
                          isActive
                            ? 'bg-primary-fixed/30 border-2 border-primary-container text-primary-container'
                            : 'bg-surface-container-low border-2 border-dashed border-outline-variant text-outline'
                        }`}
                      >
                        <Icon name={opt.icon} className="text-[18px]" />
                        <span className="text-[9px] font-bold mt-0.5">{opt.badge}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-bold ${
                              isActive ? 'text-primary-container' : 'text-on-surface'
                            }`}
                          >
                            {opt.title}
                          </span>
                          <span className="text-xs font-bold text-primary tabular-nums">
                            {formatRupiah(opt.price)}
                          </span>
                        </div>
                        <span className="text-xs text-on-surface-variant block mt-0.5">
                          {opt.desc}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {category === 'backdrop' && (
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    id: 'small',
                    title: 'Kecil (Photobooth)',
                    badge: '2x2m',
                    icon: 'crop_square',
                    desc: '200 x 200 cm (Photobooth sudut / stand pameran)',
                    price: 120000,
                  },
                  {
                    id: 'medium',
                    title: 'Sedang (Seminar & Sidang)',
                    badge: '3x2.5m',
                    icon: 'aspect_ratio',
                    desc: '300 x 250 cm (Panggung seminar & workshop)',
                    price: 225000,
                  },
                  {
                    id: 'large',
                    title: 'Besar (Panggung Megah)',
                    badge: '4x3m',
                    icon: 'theaters',
                    desc: '400 x 300 cm (Auditorium & panggung konser kampus)',
                    price: 360000,
                  },
                ].map((opt) => {
                  const isActive = dimensionId.backdrop === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setDimensionId((prev) => ({ ...prev, backdrop: opt.id }))
                      }
                      className={`p-3.5 rounded-xl text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                        isActive
                          ? 'border-2 border-primary-container bg-surface-container-lowest ring-2 ring-primary-container/20'
                          : 'border border-surface-container bg-surface-container-lowest hover:border-outline-variant'
                      }`}
                    >
                      <div
                        className={`w-18 h-14 rounded flex flex-col items-center justify-center shrink-0 shadow-inner ${
                          isActive
                            ? 'bg-primary-fixed/30 border-2 border-primary-container text-primary-container'
                            : 'bg-surface-container-low border-2 border-dashed border-outline-variant text-outline'
                        }`}
                      >
                        <Icon name={opt.icon} className="text-[18px]" />
                        <span className="text-[9px] font-bold mt-0.5">{opt.badge}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-bold ${
                              isActive ? 'text-primary-container' : 'text-on-surface'
                            }`}
                          >
                            {opt.title}
                          </span>
                          <span className="text-xs font-bold text-primary tabular-nums">
                            {formatRupiah(opt.price)}
                          </span>
                        </div>
                        <span className="text-xs text-on-surface-variant block mt-0.5">
                          {opt.desc}
                        </span>
                      </div>
                    </button>
                  );
                })}

                <div
                  onClick={() =>
                    setDimensionId((prev) => ({ ...prev, backdrop: 'custom' }))
                  }
                  className={`p-3.5 rounded-xl cursor-pointer transition-all ${
                    dimensionId.backdrop === 'custom'
                      ? 'border-2 border-primary-container bg-surface-container-lowest ring-2 ring-primary-container/20'
                      : 'border border-surface-container bg-surface-container-lowest hover:border-outline-variant'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-12 rounded bg-surface-container-low border-2 border-dashed border-outline-variant flex items-center justify-center shrink-0">
                      <Icon name="grid_view" className="text-[20px] text-outline" />
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-semibold text-on-surface block">
                        Custom (Modular / Atur)
                      </span>
                      <span className="text-xs text-on-surface-variant block mt-0.5">
                        Sesuaikan dengan rangka rigging panggung lokasi
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-surface-container grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-outline mb-1">
                        Panjang (m)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="1"
                        value={backdropCustomW}
                        onChange={(e) => {
                          setBackdropCustomW(e.target.value);
                          setDimensionId((prev) => ({ ...prev, backdrop: 'custom' }));
                        }}
                        className="w-full h-9 px-2.5 bg-surface-container-low border border-surface-container rounded-lg text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-outline mb-1">
                        Tinggi (m)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="1"
                        value={backdropCustomH}
                        onChange={(e) => {
                          setBackdropCustomH(e.target.value);
                          setDimensionId((prev) => ({ ...prev, backdrop: 'custom' }));
                        }}
                        className="w-full h-9 px-2.5 bg-surface-container-low border border-surface-container rounded-lg text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Section 5: Finishing & Aksesori Display */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Icon name="hardware" className="text-tertiary text-[20px]" />
              <h3 className="text-base font-bold text-on-surface">
                Finishing &amp; Aksesori Display
              </h3>
            </div>

            <div className="space-y-2">
              {FINISHINGS[category].map((fin) => {
                const isSelected = finishingId[category] === fin.id;
                return (
                  <label
                    key={fin.id}
                    className={`flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-2 border-primary-container bg-surface-container-lowest shadow-xs'
                        : 'border border-surface-container bg-surface-container-lowest hover:border-outline-variant'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name={`finishing-${category}`}
                        checked={isSelected}
                        onChange={() =>
                          setFinishingId((prev) => ({ ...prev, [category]: fin.id }))
                        }
                        className="w-4 h-4 accent-primary-container"
                      />
                      <div>
                        <span className="text-sm text-on-surface block font-semibold">
                          {fin.label}
                        </span>
                        <span className="text-xs text-outline">{fin.desc}</span>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold shrink-0 ml-2 tabular-nums ${
                        fin.addon > 0
                          ? 'text-primary'
                          : fin.addon < 0
                            ? 'text-tertiary'
                            : 'text-outline'
                      }`}
                    >
                      {fin.priceLabel}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Section 6: Jumlah Cetak */}
          <section className="bg-surface-container-lowest p-4 rounded-xl border border-surface-container flex items-center justify-between shadow-xs">
            <div>
              <h3 className="text-base font-bold text-on-surface">Jumlah Cetak</h3>
              <p className="text-xs text-outline">Minimal pemesanan 1 lembar</p>
            </div>
            <div className="flex items-center gap-3 bg-surface-container-low p-1.5 rounded-xl border border-surface-container">
              <button
                type="button"
                aria-label="Kurangi jumlah"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-variant flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
              >
                <Icon name="remove" className="text-[18px]" />
              </button>
              <span className="w-7 text-center text-base font-bold text-on-surface tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah"
                onClick={() => setQty((q) => q + 1)}
                className="w-9 h-9 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-variant flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
              >
                <Icon name="add" className="text-[18px]" />
              </button>
            </div>
          </section>
        </div>

        {/* Desktop Sticky Calculation Card */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-24 bg-surface-container-lowest rounded-2xl p-5 border border-surface-container-highest shadow-sm space-y-4">
          <h2 className="text-base font-bold text-on-surface">Ringkasan Cetak Besar</h2>
          <div className="space-y-2 text-xs text-on-surface-variant border-y border-surface-container py-3">
            <div className="flex justify-between">
              <span>Kategori</span>
              <span className="font-bold text-on-surface capitalize">{category}</span>
            </div>
            <div className="flex justify-between">
              <span>Bahan</span>
              <span className="font-semibold text-on-surface text-right max-w-[180px]">
                {activeMaterial.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Finishing</span>
              <span className="font-semibold text-on-surface text-right max-w-[180px]">
                {activeFinishing.label}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Jumlah</span>
              <span className="font-bold text-on-surface tabular-nums">{qty} pcs</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-on-surface-variant font-medium">Total Biaya</span>
            <span className="text-2xl font-extrabold text-primary-container tabular-nums">
              {formatRupiah(totalPrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className={`w-full h-12 text-white text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 font-bold cursor-pointer ${
              addingFeedback
                ? 'bg-tertiary'
                : 'bg-primary-container hover:brightness-105 active:scale-[0.99]'
            }`}
          >
            <Icon
              name={addingFeedback ? 'check_circle' : 'shopping_cart'}
              className="text-[20px]"
            />
            <span>
              {addingFeedback ? 'Berhasil Masuk Keranjang!' : 'Tambahkan ke Keranjang'}
            </span>
          </button>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Calculation Bar */}
      <aside
        aria-label="Checkout Ringkasan"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-surface-container shadow-2xl"
      >
        <div className="max-w-lg mx-auto p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-on-surface-variant font-medium">Total Biaya</span>
            <span className="text-xl text-primary-container font-extrabold tabular-nums">
              {formatRupiah(totalPrice)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className={`w-full h-12 text-white text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 font-bold cursor-pointer ${
              addingFeedback
                ? 'bg-tertiary'
                : 'bg-primary-container hover:brightness-105 active:scale-[0.99]'
            }`}
          >
            <Icon
              name={addingFeedback ? 'check_circle' : 'shopping_cart'}
              className="text-[20px]"
            />
            <span>
              {addingFeedback ? 'Berhasil Masuk Keranjang!' : 'Tambahkan ke Keranjang'}
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
};
