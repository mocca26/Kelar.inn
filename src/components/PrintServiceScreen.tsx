import React, { useMemo, useRef, useState } from 'react';
import type { PrintCartItem } from '../types';
import { formatFileSize, formatRupiah, parsePageRange } from '../utils/format';
import { Icon } from './Icon';

interface UploadedDoc {
  id: string;
  name: string;
  pages: number;
  sizeLabel: string;
  type: 'pdf' | 'doc';
}

interface PrintServiceScreenProps {
  mode: 'print' | 'fotokopi';
  onAddPrintToCart: (item: Omit<PrintCartItem, 'id' | 'selected'>) => void;
}

const PAPER_SIZES = [
  { id: 'A4', label: 'A4', dim: '21 x 29.7 cm', multiplier: 1 },
  { id: 'F4/Folio', label: 'F4/Folio', dim: '21.5 x 33 cm', multiplier: 1.1 },
  { id: 'A3', label: 'A3', dim: '29.7 x 42 cm', multiplier: 2 },
  { id: 'Custom', label: 'Custom', dim: 'Atur', multiplier: 1.25 },
];

const INK_OPTIONS = [
  {
    id: 'bw',
    label: 'Hitam Putih',
    desc: 'Teks & dokumen standar',
    pricePerPage: 500,
  },
  {
    id: 'partial',
    label: 'Warna Sebagian',
    desc: 'Header, logo & diagram mini',
    pricePerPage: 1000,
  },
  {
    id: 'full',
    label: 'Full Color',
    desc: 'Resolusi tajam vivid graphics',
    pricePerPage: 2000,
    popular: true,
  },
];

const BINDING_OPTIONS = [
  { id: 'none', label: 'Tanpa Jilid', price: 0, priceLabel: 'Gratis' },
  { id: 'staples', label: 'Jilid Staples', price: 1500, priceLabel: '+Rp1.500' },
  { id: 'spiral', label: 'Jilid Spiral Kawat', price: 8000, priceLabel: '+Rp8.000' },
  { id: 'softcover', label: 'Jilid Soft Cover Mika', price: 5000, priceLabel: '+Rp5.000' },
  { id: 'hardcover', label: 'Hard Cover Skripsi', price: 25000, priceLabel: '+Rp25.000' },
];

export const PrintServiceScreen: React.FC<PrintServiceScreenProps> = ({
  mode,
  onAddPrintToCart,
}) => {
  const isFotokopi = mode === 'fotokopi';

  const [files, setFiles] = useState<UploadedDoc[]>([
    {
      id: 'doc-1',
      name: 'Draft_Proposal_Final.pdf',
      pages: 18,
      sizeLabel: '4.2 MB',
      type: 'pdf',
    },
    {
      id: 'doc-2',
      name: 'Lampiran_Kuesioner.docx',
      pages: 6,
      sizeLabel: '1.1 MB',
      type: 'doc',
    },
  ]);
  const [fotokopiSource, setFotokopiSource] = useState<'pickup' | 'scan'>('pickup');
  const [fotokopiPages, setFotokopiPages] = useState(12);
  const [paperSize, setPaperSize] = useState('A4');
  const [customWidth, setCustomWidth] = useState('21');
  const [customHeight, setCustomHeight] = useState('30');
  const [inkId, setInkId] = useState<'bw' | 'partial' | 'full'>('full');
  const [printSide, setPrintSide] = useState<'single' | 'duplex'>('duplex');
  const [pageMode, setPageMode] = useState<'all' | 'custom'>('all');
  const [customRange, setCustomRange] = useState('1-18, 20-24');
  const [bindingId, setBindingId] = useState('softcover');
  const [copies, setCopies] = useState(2);
  const [notes, setNotes] = useState('Mohon print bolak-balik (duplex) rapi ya kak');
  const [addingFeedback, setAddingFeedback] = useState(false);

  const addFileInputRef = useRef<HTMLInputElement>(null);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);
  const [replacingId, setReplacingId] = useState<string | null>(null);

  const totalUploadedPages = useMemo(() => {
    if (isFotokopi && fotokopiSource === 'pickup') {
      return Math.max(1, fotokopiPages);
    }
    return Math.max(
      1,
      files.reduce((sum, f) => sum + f.pages, 0)
    );
  }, [files, isFotokopi, fotokopiSource, fotokopiPages]);

  const effectivePages = useMemo(() => {
    if (isFotokopi || pageMode === 'all') return totalUploadedPages;
    return parsePageRange(customRange, totalUploadedPages);
  }, [isFotokopi, pageMode, customRange, totalUploadedPages]);

  const selectedPaper = PAPER_SIZES.find((p) => p.id === paperSize) || PAPER_SIZES[0];
  const selectedInk = INK_OPTIONS.find((i) => i.id === inkId) || INK_OPTIONS[2];
  const selectedBinding = BINDING_OPTIONS.find((b) => b.id === bindingId) || BINDING_OPTIONS[3];

  const totalPrice = useMemo(() => {
    const duplexDiscount = printSide === 'duplex' ? 0.9 : 1;
    const printCostPerCopy = Math.round(
      effectivePages * selectedInk.pricePerPage * selectedPaper.multiplier * duplexDiscount
    );
    const totalPerCopy = printCostPerCopy + selectedBinding.price;
    return Math.max(1000, totalPerCopy * copies);
  }, [effectivePages, selectedInk, selectedPaper, printSide, selectedBinding, copies]);

  const handleAddFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(e.target.files || []);
    if (chosen.length === 0) return;

    const newDocs: UploadedDoc[] = chosen.map((file, idx) => {
      const estPages = Math.max(2, Math.min(80, Math.round(file.size / 180000) || 8));
      const isPdf = file.name.toLowerCase().endsWith('.pdf');
      return {
        id: `doc-${Date.now()}-${idx}`,
        name: file.name,
        pages: estPages,
        sizeLabel: formatFileSize(file.size),
        type: isPdf ? 'pdf' : 'doc',
      };
    });

    setFiles((prev) => [...prev, ...newDocs]);
    e.target.value = '';
  };

  const handleReplaceFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replacingId) return;
    const estPages = Math.max(2, Math.min(80, Math.round(file.size / 180000) || 10));
    const isPdf = file.name.toLowerCase().endsWith('.pdf');

    setFiles((prev) =>
      prev.map((doc) =>
        doc.id === replacingId
          ? {
              ...doc,
              name: file.name,
              pages: estPages,
              sizeLabel: formatFileSize(file.size),
              type: isPdf ? 'pdf' : 'doc',
            }
          : doc
      )
    );
    setReplacingId(null);
    e.target.value = '';
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleAddToCart = () => {
    if (!isFotokopi && files.length === 0) return;
    const primaryTitle = isFotokopi
      ? fotokopiSource === 'pickup'
        ? `Fotokopi Berkas Fisik (${effectivePages} hal)`
        : files[0]?.name || 'Fotokopi Dokumen'
      : files.length > 1
        ? `${files[0].name} (+${files.length - 1} berkas)`
        : files[0].name;

    const paperLabel =
      paperSize === 'Custom'
        ? `Custom (${customWidth}x${customHeight}cm)`
        : `${selectedPaper.label} (${selectedPaper.dim})`;

    onAddPrintToCart({
      serviceType: mode,
      title: primaryTitle,
      badges: [
        `${copies} Rangkap`,
        paperLabel,
        selectedInk.label,
        printSide === 'duplex' ? 'Bolak-Balik' : '1 Sisi',
        selectedBinding.label,
      ],
      summaryMeta: `${effectivePages} Halaman x ${copies}`,
      unitPrice: totalPrice,
      quantity: 1,
      notes: notes.trim() || undefined,
    });

    setAddingFeedback(true);
    setTimeout(() => setAddingFeedback(false), 1400);
  };

  const visibleInks = isFotokopi
    ? INK_OPTIONS.filter((i) => i.id !== 'partial')
    : INK_OPTIONS;

  return (
    <div className="pb-36 lg:pb-10">
      <input
        ref={addFileInputRef}
        type="file"
        multiple
        accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.png"
        onChange={handleAddFiles}
        className="hidden"
      />
      <input
        ref={replaceFileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.png"
        onChange={handleReplaceFile}
        className="hidden"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* File Upload / Fotokopi Source Box */}
          {isFotokopi ? (
            <section className="bg-surface-container-lowest rounded-2xl p-4 border border-surface-container-highest shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-on-surface font-bold text-sm">
                <Icon name="content_copy" className="text-secondary text-[18px]" />
                <span>Sumber Berkas Fotokopi</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFotokopiSource('pickup')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    fotokopiSource === 'pickup'
                      ? 'border-2 border-secondary bg-secondary-fixed/25 text-secondary'
                      : 'border-surface-container-highest bg-surface-container-low text-on-surface-variant'
                  }`}
                >
                  Berkas Fisik (Dijemput)
                </button>
                <button
                  type="button"
                  onClick={() => setFotokopiSource('scan')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    fotokopiSource === 'scan'
                      ? 'border-2 border-secondary bg-secondary-fixed/25 text-secondary'
                      : 'border-surface-container-highest bg-surface-container-low text-on-surface-variant'
                  }`}
                >
                  Unggah Scan File
                </button>
              </div>

              {fotokopiSource === 'pickup' ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-surface-container-highest">
                  <div>
                    <p className="text-xs font-bold text-on-surface">Jumlah Halaman Berkas Asli</p>
                    <p className="text-[11px] text-on-surface-variant">
                      Kurir menjemput dokumen fisik dari lokasimu
                    </p>
                  </div>
                  <div className="flex items-center gap-2 bg-white rounded-lg border border-surface-container-highest p-1">
                    <button
                      type="button"
                      aria-label="Kurangi halaman"
                      onClick={() => setFotokopiPages((p) => Math.max(1, p - 1))}
                      className="w-8 h-8 rounded-md hover:bg-surface-container flex items-center justify-center font-bold cursor-pointer"
                    >
                      <Icon name="remove" className="text-[16px]" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold tabular-nums">
                      {fotokopiPages}
                    </span>
                    <button
                      type="button"
                      aria-label="Tambah halaman"
                      onClick={() => setFotokopiPages((p) => p + 1)}
                      className="w-8 h-8 rounded-md hover:bg-surface-container flex items-center justify-center font-bold cursor-pointer"
                    >
                      <Icon name="add" className="text-[16px]" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => addFileInputRef.current?.click()}
                  className="w-full py-3 px-3 rounded-xl border border-secondary border-dashed bg-secondary-fixed/20 text-secondary text-xs font-semibold hover:bg-secondary-fixed/30 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Icon name="cloud_upload" className="text-[18px]" />
                  <span>Unggah File Scan ({files.length} berkas aktif)</span>
                </button>
              )}
            </section>
          ) : (
            <section className="bg-surface-container-lowest rounded-xl p-3.5 lg:p-4 border border-surface-container-highest shadow-xs">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5">
                  <Icon name="cloud_done" className="text-secondary text-[18px]" />
                  <span className="text-xs lg:text-sm text-on-surface font-bold">Unggah Berkas</span>
                </div>
                <span className="text-xs text-on-surface-variant font-medium tabular-nums">
                  {files.length} berkas ({totalUploadedPages} hal)
                </span>
              </div>

              <div className="space-y-2">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="bg-surface-container-low rounded-lg p-2.5 border border-surface-container-highest flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          file.type === 'pdf'
                            ? 'bg-primary-fixed text-primary-container'
                            : 'bg-secondary-fixed text-secondary'
                        }`}
                      >
                        <Icon
                          name={file.type === 'pdf' ? 'picture_as_pdf' : 'description'}
                          className="text-[22px]"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-on-surface truncate font-semibold">
                          {file.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-on-surface-variant tabular-nums">
                          <span>{file.pages} hal</span>
                          <span aria-hidden="true">•</span>
                          <span>{file.sizeLabel}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setReplacingId(file.id);
                          replaceFileInputRef.current?.click();
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-secondary text-secondary text-[11px] font-bold hover:bg-surface-container active:scale-95 transition-transform flex items-center gap-1 cursor-pointer"
                      >
                        <Icon name="sync" className="text-[14px]" />
                        <span>Ganti</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus berkas ${file.name}`}
                        onClick={() => handleRemoveFile(file.id)}
                        className="w-8 h-8 rounded-lg bg-error-container text-error hover:opacity-80 active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Icon name="delete_outline" className="text-[18px]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => addFileInputRef.current?.click()}
                className="w-full mt-2.5 py-2.5 px-3 rounded-lg border border-secondary border-dashed bg-secondary-fixed/20 text-secondary text-xs font-semibold hover:bg-secondary-fixed/30 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="add_circle" className="text-[18px]" />
                <span>Tambah Berkas Lain</span>
              </button>
            </section>
          )}

          {/* Ukuran Kertas */}
          <section className="bg-surface-container-lowest p-3.5 lg:p-4 rounded-xl border border-surface-container-highest shadow-xs">
            <div className="flex items-center gap-1.5 mb-2.5">
              <Icon name="aspect_ratio" className="text-secondary text-[18px]" />
              <h2 className="text-xs lg:text-sm text-on-surface font-bold">Ukuran Kertas</h2>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {PAPER_SIZES.map((size) => {
                const isActive = paperSize === size.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setPaperSize(size.id)}
                    className={`py-2.5 px-1 rounded-lg flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isActive
                        ? 'bg-secondary text-white shadow-xs border border-secondary font-bold'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container border border-surface-container-highest font-semibold'
                    }`}
                  >
                    <span className="text-xs">{size.label}</span>
                    <span
                      className={`text-[9px] mt-0.5 ${
                        isActive ? 'text-white/85' : 'text-on-surface-variant'
                      }`}
                    >
                      {size.dim}
                    </span>
                  </button>
                );
              })}
            </div>

            {paperSize === 'Custom' && (
              <div className="mt-3 pt-3 border-t border-surface-container grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-outline mb-1">
                    Lebar (cm)
                  </label>
                  <input
                    type="number"
                    value={customWidth}
                    onChange={(e) => setCustomWidth(e.target.value)}
                    className="w-full h-9 px-2.5 bg-surface-container-low border border-surface-container-highest rounded-lg text-xs text-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-outline mb-1">
                    Tinggi (cm)
                  </label>
                  <input
                    type="number"
                    value={customHeight}
                    onChange={(e) => setCustomHeight(e.target.value)}
                    className="w-full h-9 px-2.5 bg-surface-container-low border border-surface-container-highest rounded-lg text-xs text-on-surface"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Pilihan Warna Tinta */}
          <section className="bg-surface-container-lowest p-3.5 lg:p-4 rounded-xl border border-surface-container-highest shadow-xs">
            <div className="flex items-center gap-1.5 mb-2.5">
              <Icon name="palette" className="text-secondary text-[18px]" />
              <h2 className="text-xs lg:text-sm text-on-surface font-bold">Pilihan Warna Tinta</h2>
            </div>

            <div className="space-y-2">
              {visibleInks.map((ink) => {
                const isSelected = inkId === ink.id;
                return (
                  <label
                    key={ink.id}
                    className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-all ${
                      isSelected
                        ? 'border-2 border-secondary bg-secondary-fixed/30'
                        : 'border border-surface-container-highest bg-surface-container-low/60 hover:bg-surface-container'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="color_option"
                        checked={isSelected}
                        onChange={() => setInkId(ink.id as 'bw' | 'partial' | 'full')}
                        className="w-4 h-4 accent-secondary"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p
                            className={`text-xs text-on-surface ${
                              isSelected ? 'font-bold' : 'font-semibold'
                            }`}
                          >
                            {ink.label}
                          </p>
                          {ink.popular && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-secondary text-white font-bold">
                              Populer
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-on-surface-variant">{ink.desc}</p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        isSelected ? 'text-secondary' : 'text-on-surface'
                      }`}
                    >
                      {formatRupiah(ink.pricePerPage)}/lbr
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Pengaturan Sisi & Halaman */}
          <section className="bg-surface-container-lowest p-3.5 lg:p-4 rounded-xl border border-surface-container-highest shadow-xs space-y-3.5">
            <div className="flex items-center gap-1.5">
              <Icon name="auto_stories" className="text-secondary text-[18px]" />
              <h2 className="text-xs lg:text-sm text-on-surface font-bold">
                {isFotokopi ? 'Pengaturan Sisi' : 'Pengaturan Sisi & Halaman'}
              </h2>
            </div>

            <div>
              <p className="text-xs text-on-surface font-medium mb-2">Sisi Cetak</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPrintSide('single')}
                  className={`py-2.5 px-3 rounded-lg text-xs transition-all cursor-pointer ${
                    printSide === 'single'
                      ? 'border-2 border-secondary bg-secondary-fixed/20 text-secondary font-bold'
                      : 'border border-surface-container-highest bg-surface-container-low text-on-surface hover:bg-surface-container font-medium'
                  }`}
                >
                  1 Sisi
                </button>
                <button
                  type="button"
                  onClick={() => setPrintSide('duplex')}
                  className={`py-2.5 px-3 rounded-lg text-xs transition-all cursor-pointer ${
                    printSide === 'duplex'
                      ? 'border-2 border-secondary bg-secondary-fixed/20 text-secondary font-bold'
                      : 'border border-surface-container-highest bg-surface-container-low text-on-surface hover:bg-surface-container font-medium'
                  }`}
                >
                  Bolak-Balik
                </button>
              </div>
            </div>

            {!isFotokopi && (
              <>
                <div className="h-[1px] bg-surface-container-highest w-full" />
                <div>
                  <p className="text-xs text-on-surface font-medium mb-2">Rentang Halaman</p>
                  <div className="grid grid-cols-2 gap-2 mb-2.5">
                    <button
                      type="button"
                      onClick={() => setPageMode('all')}
                      className={`py-2 px-3 rounded-lg text-xs transition-all cursor-pointer tabular-nums ${
                        pageMode === 'all'
                          ? 'border-2 border-secondary bg-secondary-fixed/20 text-secondary font-bold'
                          : 'border border-surface-container-highest bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      Semua Halaman ({totalUploadedPages})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPageMode('custom')}
                      className={`py-2 px-3 rounded-lg text-xs transition-all cursor-pointer ${
                        pageMode === 'custom'
                          ? 'border-2 border-secondary bg-secondary-fixed/20 text-secondary font-bold'
                          : 'border border-surface-container-highest bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      Pilih Halaman
                    </button>
                  </div>

                  {pageMode === 'custom' && (
                    <div className="flex items-center justify-between rounded-lg border-2 border-secondary bg-surface-container-low/50 px-3 py-2">
                      <input
                        type="text"
                        value={customRange}
                        onChange={(e) => setCustomRange(e.target.value)}
                        placeholder="Contoh: 1-10, 15, 20-24"
                        className="bg-transparent border-0 p-0 text-xs text-on-surface focus:ring-0 focus:outline-none w-full mr-2"
                      />
                      <span className="shrink-0 text-xs font-bold text-primary tabular-nums">
                        Total: {effectivePages} Hal
                      </span>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>

          {/* Pilihan Finishing / Jilid */}
          <section className="bg-surface-container-lowest p-3.5 lg:p-4 rounded-xl border border-surface-container-highest shadow-xs">
            <div className="flex items-center gap-1.5 mb-2.5">
              <Icon name="book" className="text-secondary text-[18px]" />
              <h2 className="text-xs lg:text-sm text-on-surface font-bold">
                Pilihan Finishing / Jilid
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {BINDING_OPTIONS.map((bind) => {
                const isSelected = bindingId === bind.id;
                return (
                  <label
                    key={bind.id}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                      isSelected
                        ? 'border-2 border-secondary bg-secondary-fixed/20'
                        : 'border border-surface-container-highest bg-surface-container-low/40 hover:bg-surface-container'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="binding_option"
                        checked={isSelected}
                        onChange={() => setBindingId(bind.id)}
                        className="w-4 h-4 accent-secondary"
                      />
                      <span
                        className={`text-xs lg:text-sm text-on-surface ${
                          isSelected ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {bind.label}
                      </span>
                    </div>
                    <span
                      className={`text-xs tabular-nums ${
                        isSelected
                          ? 'text-secondary font-bold'
                          : 'text-on-surface-variant font-medium'
                      }`}
                    >
                      {bind.priceLabel}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Jumlah Salinan & Catatan Tambahan */}
          <section className="bg-surface-container-lowest p-3.5 lg:p-4 rounded-xl border border-surface-container-highest shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs lg:text-sm text-on-surface font-bold">Jumlah Salinan</p>
              <p className="text-[11px] text-on-surface-variant">Kebutuhan rangkap berkas</p>
            </div>
            <div className="flex items-center bg-surface-container-low rounded-full border border-surface-container-highest p-1">
              <button
                type="button"
                aria-label="Kurang Salinan"
                onClick={() => setCopies((c) => Math.max(1, c - 1))}
                className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-on-surface shadow-2xs hover:bg-surface-container active:scale-90 transition-transform cursor-pointer"
              >
                <Icon name="remove" className="text-[16px]" />
              </button>
              <span className="px-3 text-base text-on-surface font-bold min-w-[46px] text-center tabular-nums">
                {copies}
              </span>
              <button
                type="button"
                aria-label="Tambah Salinan"
                onClick={() => setCopies((c) => c + 1)}
                className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-on-surface shadow-2xs hover:bg-surface-container active:scale-90 transition-transform cursor-pointer"
              >
                <Icon name="add" className="text-[16px]" />
              </button>
            </div>
          </section>

          <section className="bg-surface-container-lowest p-3.5 lg:p-4 rounded-xl border border-surface-container-highest shadow-xs">
            <label
              htmlFor="order-notes"
              className="block text-xs lg:text-sm text-on-surface font-bold mb-1.5"
            >
              Catatan Tambahan
            </label>
            <div className="relative">
              <input
                id="order-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Nomor halaman di kanan bawah..."
                className="w-full text-xs lg:text-sm rounded-lg border border-surface-container-highest px-3 py-2.5 pr-9 text-on-surface bg-surface-container-low/50 focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none"
              />
              <Icon
                name="edit_note"
                className="absolute right-3 top-2.5 text-on-surface-variant text-[18px] pointer-events-none"
              />
            </div>
          </section>
        </div>

        {/* Desktop Sticky Summary Panel */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-24 bg-surface-container-lowest rounded-2xl p-5 border border-surface-container-highest shadow-sm space-y-4">
          <h2 className="text-base font-bold text-on-surface">Ringkasan Cetak</h2>
          <div className="space-y-2 text-xs text-on-surface-variant border-y border-surface-container py-3">
            <div className="flex justify-between">
              <span>Jumlah Halaman</span>
              <span className="font-bold text-on-surface tabular-nums">
                {effectivePages} hal × {copies} rangkap
              </span>
            </div>
            <div className="flex justify-between">
              <span>Ukuran &amp; Tinta</span>
              <span className="font-semibold text-on-surface">
                {selectedPaper.label} · {selectedInk.label}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Sisi Cetak</span>
              <span className="font-semibold text-on-surface">
                {printSide === 'duplex' ? 'Bolak-Balik' : '1 Sisi'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Finishing</span>
              <span className="font-semibold text-on-surface">{selectedBinding.label}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-on-surface-variant">Total Biaya</span>
            <span className="text-2xl font-extrabold text-primary-container tabular-nums">
              {formatRupiah(totalPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={!isFotokopi && files.length === 0}
            onClick={handleAddToCart}
            className={`w-full h-[52px] rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 ${
              addingFeedback
                ? 'bg-tertiary'
                : 'bg-primary-container hover:bg-primary brand-glow active:scale-[0.98]'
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

      {/* Mobile Sticky Bottom CTA */}
      <div className="lg:hidden fixed left-0 right-0 bottom-0 z-30 max-w-lg mx-auto px-4 py-3 bg-surface-container-lowest/95 backdrop-blur-md shadow-lg border-t border-surface-container-highest">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-on-surface-variant font-medium">Total Biaya</span>
          <p className="text-[20px] text-primary-container font-extrabold leading-none tabular-nums">
            {formatRupiah(totalPrice)}
          </p>
        </div>
        <button
          type="button"
          disabled={!isFotokopi && files.length === 0}
          onClick={handleAddToCart}
          className={`w-full h-[50px] rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 ${
            addingFeedback
              ? 'bg-tertiary'
              : 'bg-primary-container hover:bg-primary brand-glow active:scale-[0.98]'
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
