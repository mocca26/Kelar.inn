import React, { useMemo, useRef, useState } from 'react';
import type { PrintCartItem } from '../types';
import { formatFileSize, formatRupiah } from '../utils/format';
import { Icon } from './Icon';

interface LaminatingScreenProps {
  onAddPrintToCart: (item: Omit<PrintCartItem, 'id' | 'selected'>) => void;
}

const LAMINATING_SIZES = [
  { id: 'ktp', label: 'KTP/ID', fullName: 'KTP / ID Card', dim: '5.4 x 8.6 cm', price: 2000 },
  { id: 'a5', label: 'Foto/A5', fullName: 'Foto / A5', dim: '14.8 x 21 cm', price: 3500 },
  { id: 'a4', label: 'A4', fullName: 'A4 Standar', dim: '21 x 29.7 cm', price: 5000 },
  { id: 'f4', label: 'F4/Folio', fullName: 'F4 / Folio', dim: '21.5 x 33 cm', price: 6000 },
];

const PLASTIC_TYPES = [
  {
    id: 'glossy',
    label: 'Laminasi Panas Glossy',
    desc: 'Mengkilap jernih, tahan air maksimal',
    addon: 0,
    priceLabel: 'Standar',
    popular: true,
  },
  {
    id: 'doff',
    label: 'Laminasi Panas Doff / Matte',
    desc: 'Anti-pantulan cahaya, tekstur halus',
    addon: 1000,
    priceLabel: '+Rp1.000/lbr',
  },
  {
    id: 'cold',
    label: 'Laminasi Dingin / Seal Tipis',
    desc: 'Khusus dokumen & bahan sensitif panas',
    addon: 500,
    priceLabel: '+Rp500/lbr',
  },
];

export const LaminatingScreen: React.FC<LaminatingScreenProps> = ({ onAddPrintToCart }) => {
  const [submissionMethod, setSubmissionMethod] = useState<'upload' | 'physical'>('upload');
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);
  const [sizeId, setSizeId] = useState('a4');
  const [plasticId, setPlasticId] = useState('glossy');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('Mohon laminating rapi tanpa gelembung ya kak');
  const [addingFeedback, setAddingFeedback] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedSize =
    LAMINATING_SIZES.find((s) => s.id === sizeId) || LAMINATING_SIZES[2];
  const selectedPlastic =
    PLASTIC_TYPES.find((p) => p.id === plasticId) || PLASTIC_TYPES[0];

  const totalPrice = useMemo(
    () => (selectedSize.price + selectedPlastic.addon) * quantity,
    [selectedSize, selectedPlastic, quantity]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile({
      name: file.name,
      size: formatFileSize(file.size),
    });
  };

  const handleAddToCart = () => {
    const title =
      submissionMethod === 'upload' && uploadedFile
        ? `Laminating: ${uploadedFile.name}`
        : `Laminating ${selectedSize.fullName}`;

    onAddPrintToCart({
      serviceType: 'laminating',
      title,
      badges: [
        `${quantity} Lembar`,
        selectedSize.label,
        selectedPlastic.label,
        submissionMethod === 'upload' ? 'Unggah File' : 'Berkas Fisik',
      ],
      summaryMeta: `${quantity} Lembar × ${formatRupiah(selectedSize.price + selectedPlastic.addon)}`,
      unitPrice: totalPrice,
      quantity: 1,
      notes: notes.trim() || undefined,
    });

    setAddingFeedback(true);
    setTimeout(() => setAddingFeedback(false), 1400);
  };

  return (
    <div className="pb-36 lg:pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Metode Penyerahan Dokumen */}
          <section className="bg-surface-container-lowest rounded-2xl p-4 border border-surface-container-highest shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-on-surface font-semibold text-sm">
              <Icon name="input" className="text-secondary text-[18px]" />
              <span>Metode Penyerahan Dokumen</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSubmissionMethod('upload')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold text-center cursor-pointer transition-all ${
                  submissionMethod === 'upload'
                    ? 'border-2 border-secondary-container bg-surface-container-low text-secondary'
                    : 'border border-surface-container-highest bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                Unggah File
              </button>
              <button
                type="button"
                onClick={() => setSubmissionMethod('physical')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold text-center cursor-pointer transition-all ${
                  submissionMethod === 'physical'
                    ? 'border-2 border-secondary-container bg-surface-container-low text-secondary'
                    : 'border border-surface-container-highest bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                Berkas Fisik
              </button>
            </div>

            {submissionMethod === 'upload' ? (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border-2 border-dashed border-surface-container-highest bg-surface-container-low/50 hover:border-secondary-container hover:bg-surface-container-low cursor-pointer transition-all text-center"
                >
                  <Icon name="cloud_upload" className="text-secondary text-[24px]" />
                  {uploadedFile ? (
                    <>
                      <span className="text-xs font-bold text-on-surface">
                        {uploadedFile.name} ({uploadedFile.size})
                      </span>
                      <span className="text-[11px] text-secondary font-semibold">
                        Ketuk untuk mengganti berkas
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-xs font-semibold text-on-surface">
                        Ketuk untuk memilih atau unggah file
                      </span>
                      <span className="text-[11px] text-on-surface-variant">
                        PDF, JPG, PNG (Maks. 20MB)
                      </span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-surface-container-low border border-surface-container-highest text-xs text-on-surface-variant leading-relaxed">
                Kurir Kelar.in akan menjemput berkas fisikmu di titik kampus sebelum dilaminating dan diantar kembali dengan kemasan pelindung.
              </div>
            )}
          </section>

          {/* Ukuran Dokumen Laminating */}
          <section className="bg-surface-container-lowest rounded-2xl p-4 border border-surface-container-highest shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-on-surface font-semibold text-sm">
              <Icon name="crop" className="text-secondary text-[18px]" />
              <span>Ukuran Dokumen</span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {LAMINATING_SIZES.map((size) => {
                const isActive = sizeId === size.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSizeId(size.id)}
                    className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl transition-all cursor-pointer ${
                      isActive
                        ? 'bg-secondary-container text-white font-bold shadow-xs border border-secondary-container'
                        : 'bg-surface-container-low border border-surface-container-highest text-on-surface hover:bg-surface-container font-semibold'
                    }`}
                  >
                    <span className="text-xs">{size.label}</span>
                    <span
                      className={`text-[9px] mt-0.5 ${
                        isActive ? 'text-white/85 font-normal' : 'text-on-surface-variant'
                      }`}
                    >
                      {size.dim}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Jenis Plastik Laminating */}
          <section className="bg-surface-container-lowest rounded-2xl p-4 border border-surface-container-highest shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-on-surface font-semibold text-sm">
              <Icon name="palette" className="text-secondary text-[18px]" />
              <span>Jenis Plastik Laminating</span>
            </div>

            <div className="space-y-2">
              {PLASTIC_TYPES.map((plastic) => {
                const isSelected = plasticId === plastic.id;
                return (
                  <label
                    key={plastic.id}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-2 border-secondary-container bg-surface-container-low'
                        : 'border border-surface-container-highest hover:border-secondary-container bg-surface-container-lowest'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="plastic_type"
                        checked={isSelected}
                        onChange={() => setPlasticId(plastic.id)}
                        className="accent-secondary-container w-4 h-4"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-on-surface">{plastic.label}</p>
                          {plastic.popular && (
                            <span className="bg-secondary-container text-white text-[9px] font-semibold px-1.5 py-0.5 rounded-full">
                              Populer
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-on-surface-variant">{plastic.desc}</p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        isSelected ? 'text-secondary' : 'text-on-surface'
                      }`}
                    >
                      {plastic.priceLabel}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Jumlah Salinan */}
          <section className="bg-surface-container-lowest rounded-2xl p-4 border border-surface-container-highest shadow-xs flex items-center justify-between">
            <div>
              <h2 className="text-xs lg:text-sm font-bold text-on-surface">Jumlah Salinan</h2>
              <p className="text-[11px] text-on-surface-variant">Kebutuhan rangkap berkas</p>
            </div>
            <div className="flex items-center gap-3 bg-surface-container-high px-2 py-1 rounded-xl">
              <button
                type="button"
                aria-label="Kurangi Lembar"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg bg-surface-container-lowest shadow-2xs flex items-center justify-center text-on-surface font-bold hover:bg-surface-container cursor-pointer"
              >
                -
              </button>
              <span className="text-sm font-bold text-on-surface min-w-[24px] text-center tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Tambah Lembar"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-lg bg-surface-container-lowest shadow-2xs flex items-center justify-center text-on-surface font-bold hover:bg-surface-container cursor-pointer"
              >
                +
              </button>
            </div>
          </section>

          {/* Catatan Tambahan */}
          <section className="bg-surface-container-lowest rounded-2xl p-4 border border-surface-container-highest shadow-xs space-y-2">
            <label htmlFor="laminating-notes" className="block text-xs lg:text-sm font-bold text-on-surface">
              Catatan Tambahan
            </label>
            <div className="relative">
              <input
                id="laminating-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Sertifikat asli jangan sampai bergelembung ya kak"
                className="w-full text-xs lg:text-sm text-on-surface bg-surface-container-low border border-surface-container-highest rounded-xl px-3 py-2.5 pr-9 focus:outline-none focus:border-secondary"
              />
              <Icon
                name="edit_note"
                className="text-outline text-[18px] absolute right-2.5 top-2.5 pointer-events-none"
              />
            </div>
          </section>
        </div>

        {/* Desktop Sticky Summary */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-24 bg-surface-container-lowest rounded-2xl p-5 border border-surface-container-highest shadow-sm space-y-4">
          <h2 className="text-base font-bold text-on-surface">Ringkasan Laminating</h2>
          <div className="space-y-2 text-xs text-on-surface-variant border-y border-surface-container py-3">
            <div className="flex justify-between">
              <span>Ukuran Dokumen</span>
              <span className="font-bold text-on-surface">{selectedSize.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span>Jenis Plastik</span>
              <span className="font-semibold text-on-surface">{selectedPlastic.label}</span>
            </div>
            <div className="flex justify-between">
              <span>Jumlah Lembar</span>
              <span className="font-bold text-on-surface tabular-nums">{quantity} lembar</span>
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
            className={`w-full py-3.5 px-4 rounded-xl text-white font-bold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
              addingFeedback
                ? 'bg-tertiary'
                : 'bg-primary-container hover:bg-primary active:scale-95'
            }`}
          >
            <Icon
              name={addingFeedback ? 'check_circle' : 'add_shopping_cart'}
              className="text-[20px]"
            />
            <span>
              {addingFeedback ? 'Berhasil Masuk Keranjang!' : '+ Tambahkan ke Keranjang'}
            </span>
          </button>
        </aside>
      </div>

      {/* Mobile Sticky Footer */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-t border-surface-container-highest p-4 max-w-lg mx-auto shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-on-surface-variant font-medium">Total Biaya</span>
          <span className="text-lg font-extrabold text-primary-container tabular-nums">
            {formatRupiah(totalPrice)}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          className={`w-full text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer ${
            addingFeedback ? 'bg-tertiary' : 'bg-primary-container hover:bg-primary'
          }`}
        >
          <Icon
            name={addingFeedback ? 'check_circle' : 'add_shopping_cart'}
            className="text-[20px]"
          />
          <span>
            {addingFeedback ? 'Berhasil Masuk Keranjang!' : '+ Tambahkan ke Keranjang'}
          </span>
        </button>
      </div>
    </div>
  );
};
