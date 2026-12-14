import React, { useState } from 'react';
import type { CampusAddress, UserProfile } from '../types';
import { Icon } from './Icon';

interface ProfilScreenProps {
  profile: UserProfile;
  addresses: CampusAddress[];
  onUpdateProfile: (next: UserProfile) => void;
  onSetPrimaryAddress: (id: string) => void;
  onAddAddress: (title: string, detail: string) => void;
  activeSheet: 'privacy' | 'help' | 'contact' | 'about' | 'settings' | null;
  onSetActiveSheet: (sheet: 'privacy' | 'help' | 'contact' | 'about' | 'settings' | null) => void;
  onLogout: () => void;
}

export const ProfilScreen: React.FC<ProfilScreenProps> = ({
  profile,
  addresses,
  onUpdateProfile,
  onSetPrimaryAddress,
  onAddAddress,
  activeSheet,
  onSetActiveSheet,
  onLogout,
}) => {
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const [draftProfile, setDraftProfile] = useState<UserProfile>(profile);
  const [newAddrTitle, setNewAddrTitle] = useState('');
  const [newAddrDetail, setNewAddrDetail] = useState('');
  const [autoDeleteFiles, setAutoDeleteFiles] = useState(true);
  const [promoAlerts, setPromoAlerts] = useState(true);

  const primaryAddress = addresses.find((a) => a.isPrimary) || addresses[0];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draftProfile);
    setEditProfileOpen(false);
  };

  const handleCreateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrTitle.trim() || !newAddrDetail.trim()) return;
    onAddAddress(newAddrTitle.trim(), newAddrDetail.trim());
    setNewAddrTitle('');
    setNewAddrDetail('');
  };

  return (
    <div className="pb-24 lg:pb-10 space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 1. IDENTITAS PENGGUNA & USER PROFILE CARD */}
        <section className="lg:col-span-6 bg-surface-container-lowest rounded-2xl p-4 lg:p-5 border border-surface-container-highest ambient-card relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-36 h-36 bg-gradient-to-br from-primary-fixed/60 to-secondary-fixed/30 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-start gap-3.5 relative z-10">
            <div className="relative shrink-0">
              <img
                src={profile.avatarUrl}
                alt={`Foto profil ${profile.name}`}
                referrerPolicy="no-referrer"
                className="w-[72px] h-[72px] rounded-2xl object-cover ring-2 ring-primary-container shadow-md"
              />
              <div
                className="absolute -bottom-1 -right-1 bg-primary-container text-white p-1 rounded-full border-2 border-white flex items-center justify-center shadow-sm"
                title="Terverifikasi"
              >
                <Icon name="verified" filled className="text-[13px]" />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[17px] font-bold text-on-surface truncate">
                  {profile.name}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setDraftProfile(profile);
                    setEditProfileOpen(true);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-secondary text-xs font-bold flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                >
                  <Icon name="edit" className="text-[14px]" />
                  <span>Ubah Profil</span>
                </button>
              </div>
              <p className="text-xs text-outline truncate mt-0.5">
                {profile.department} • {profile.semester}
              </p>

              <div className="mt-2.5 space-y-1 text-xs text-on-surface-variant">
                <div className="flex items-center gap-1.5 truncate">
                  <Icon name="call" className="text-[15px] text-secondary shrink-0" />
                  <span className="truncate font-medium tabular-nums">{profile.phone}</span>
                </div>
                <div className="flex items-center gap-1.5 truncate">
                  <Icon name="mail" className="text-[15px] text-primary-container shrink-0" />
                  <span className="truncate font-medium">{profile.email}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Alamat Utama */}
          <div className="mt-4 pt-3.5 border-t border-surface-container-highest relative z-10">
            <div className="p-3 rounded-xl bg-surface-container-low border border-secondary-fixed flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <Icon
                  name="location_on"
                  className="text-secondary text-[20px] mt-0.5 shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-on-surface block mb-0.5">
                    Alamat Utama · {primaryAddress.title}
                  </span>
                  <p className="text-xs text-outline leading-snug">{primaryAddress.detail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddressModalOpen(true)}
                className="text-secondary hover:underline text-xs font-semibold flex items-center gap-0.5 shrink-0 mt-0.5 cursor-pointer"
              >
                <span>Kelola</span>
                <Icon name="chevron_right" className="text-[16px]" />
              </button>
            </div>
          </div>
        </section>

        {/* 4. KELOMPOK MENU PENGATURAN & INFORMASI AKUN */}
        <section className="lg:col-span-6 bg-surface-container-lowest rounded-2xl p-4 lg:p-5 border border-surface-container-highest ambient-card space-y-1">
          <h3 className="text-[17px] font-bold text-on-surface mb-2 px-1">
            Pengaturan &amp; Bantuan Akun
          </h3>

          {(
            [
              {
                id: 'privacy',
                title: 'Pengaturan Privasi',
                desc: 'Keamanan akun, kerahasiaan berkas & data cetak',
                icon: 'lock',
                iconWrap: 'bg-surface-container-high text-outline',
              },
              {
                id: 'help',
                title: 'Pusat Bantuan',
                desc: 'FAQ cetak kilat, batas ukuran file, & panduan kurir',
                icon: 'help',
                iconWrap: 'bg-tertiary-fixed/40 text-tertiary',
              },
              {
                id: 'contact',
                title: 'Hubungi Kami',
                desc: 'WhatsApp & CS Gerai Kampus siaga 24 jam',
                icon: 'support_agent',
                iconWrap: 'bg-primary-fixed/80 text-primary-container',
              },
              {
                id: 'about',
                title: 'Tentang Aplikasi',
                desc: 'Printil v2.4.0 • Solusi Print & Printilan Kampus',
                icon: 'info',
                iconWrap: 'bg-surface-container-high text-secondary',
              },
            ] as const
          ).map((item, idx) => (
            <React.Fragment key={item.id}>
              {idx > 0 && <div className="h-[1px] bg-surface-container-highest w-full my-0.5" />}
              <button
                type="button"
                onClick={() => onSetActiveSheet(item.id)}
                className="w-full text-left flex items-center justify-between py-2.5 px-2 rounded-xl text-on-surface hover:bg-surface-container group transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.iconWrap}`}
                  >
                    <Icon name={item.icon} className="text-[18px]" />
                  </div>
                  <div>
                    <span className="text-xs lg:text-sm font-semibold block">{item.title}</span>
                    <span className="text-[11px] lg:text-xs text-outline">{item.desc}</span>
                  </div>
                </div>
                <Icon
                  name="chevron_right"
                  className="text-outline group-hover:translate-x-1 transition-transform text-[20px]"
                />
              </button>
            </React.Fragment>
          ))}
        </section>
      </div>

      {/* 5. KELUAR DARI AKUN & FOOTER */}
      <section className="pt-2 pb-4 space-y-3 max-w-md mx-auto lg:mx-0">
        <button
          type="button"
          onClick={() => setLogoutConfirmOpen(true)}
          className="w-full py-3.5 px-4 rounded-xl border border-error-container bg-error-container/40 text-error text-sm font-bold flex items-center justify-center gap-2 hover:bg-error-container active:scale-[0.98] transition-all cursor-pointer"
        >
          <Icon name="logout" className="text-[20px]" />
          <span>Keluar dari Akun</span>
        </button>

        <div className="text-center lg:text-left space-y-0.5">
          <p className="text-[11px] text-outline font-medium">
            Printil App v2.4.0 (Campus Edition - UI Depok)
          </p>
          <p className="text-[10px] text-outline/80">
            Solusi Print &amp; Printilan Kampus © 2025
          </p>
        </div>
      </section>

      {/* Edit Profile Modal */}
      {editProfileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setEditProfileOpen(false)}
        >
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 border border-surface-container-highest shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-on-surface">Ubah Profil Mahasiswa</h3>
              <button
                type="button"
                onClick={() => setEditProfileOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={draftProfile.name}
                  onChange={(e) => setDraftProfile({ ...draftProfile, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container-highest text-xs text-on-surface"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Jurusan / Fakultas
                  </label>
                  <input
                    type="text"
                    value={draftProfile.department}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, department: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container-highest text-xs text-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Semester
                  </label>
                  <input
                    type="text"
                    value={draftProfile.semester}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, semester: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container-highest text-xs text-on-surface"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Nomor Telepon
                </label>
                <input
                  type="text"
                  value={draftProfile.phone}
                  onChange={(e) => setDraftProfile({ ...draftProfile, phone: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container-highest text-xs text-on-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Email Kampus
                </label>
                <input
                  type="email"
                  value={draftProfile.email}
                  onChange={(e) => setDraftProfile({ ...draftProfile, email: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container-highest text-xs text-on-surface"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-primary-container hover:bg-primary text-white text-sm font-bold cursor-pointer"
            >
              Simpan Perubahan
            </button>
          </form>
        </div>
      )}

      {/* Address Management Modal */}
      {addressModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setAddressModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 border border-surface-container-highest shadow-2xl space-y-3.5 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-on-surface">Kelola Alamat Kampus</h3>
              <button
                type="button"
                onClick={() => setAddressModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>

            <div className="space-y-2">
              {addresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => onSetPrimaryAddress(addr.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    addr.isPrimary
                      ? 'border-2 border-secondary bg-secondary-fixed/20'
                      : 'border-surface-container-highest bg-surface-container-low/50 hover:bg-surface-container'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-on-surface">{addr.title}</span>
                    {addr.isPrimary && (
                      <span className="text-[10px] font-bold text-secondary">Utama</span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant mt-0.5">{addr.detail}</p>
                </button>
              ))}
            </div>

            <form
              onSubmit={handleCreateAddress}
              className="pt-3 border-t border-surface-container-highest space-y-2"
            >
              <p className="text-xs font-bold text-on-surface">Tambah Titik Pengantaran Baru</p>
              <input
                type="text"
                value={newAddrTitle}
                onChange={(e) => setNewAddrTitle(e.target.value)}
                placeholder="Nama Lokasi (misal: Gedung Dekanat FTUI)"
                className="w-full h-9 px-3 rounded-lg bg-surface-container-low border border-surface-container-highest text-xs"
              />
              <input
                type="text"
                value={newAddrDetail}
                onChange={(e) => setNewAddrDetail(e.target.value)}
                placeholder="Detail Ruangan / Lantai"
                className="w-full h-9 px-3 rounded-lg bg-surface-container-low border border-surface-container-highest text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-secondary text-white text-xs font-bold cursor-pointer"
              >
                + Simpan Alamat Baru
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Account Settings / Help / Privacy / Contact / About Modal */}
      {activeSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => onSetActiveSheet(null)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 border border-surface-container-highest shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-on-surface">
                {activeSheet === 'privacy' || activeSheet === 'settings'
                  ? 'Pengaturan & Privasi Berkas'
                  : activeSheet === 'help'
                    ? 'Pusat Bantuan Printil'
                    : activeSheet === 'contact'
                      ? 'Hubungi Kami (24 Jam)'
                      : 'Tentang Printil'}
              </h3>
              <button
                type="button"
                onClick={() => onSetActiveSheet(null)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>

            {(activeSheet === 'privacy' || activeSheet === 'settings') && (
              <div className="space-y-3">
                <label className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-surface-container-highest cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-on-surface">
                      Hapus File Cetak Otomatis
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      Berkas PDF/DOCX terhapus permanen 24 jam setelah pesanan selesai
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoDeleteFiles}
                    onChange={(e) => setAutoDeleteFiles(e.target.checked)}
                    className="w-5 h-5 accent-primary-container"
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-surface-container-highest cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-on-surface">
                      Notifikasi Promo Mahasiswa
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      Info diskon skripsi &amp; potongan ongkir studio kampus
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={promoAlerts}
                    onChange={(e) => setPromoAlerts(e.target.checked)}
                    className="w-5 h-5 accent-primary-container"
                  />
                </label>
              </div>
            )}

            {activeSheet === 'help' && (
              <div className="space-y-2.5 text-xs text-on-surface-variant">
                <div className="p-3 rounded-xl bg-surface-container-low">
                  <p className="font-bold text-on-surface">Berapa lama estimasi Cetak Kilat?</p>
                  <p className="mt-0.5">
                    Rata-rata 20–45 menit termasuk pengantaran langsung ke gedung fakultas di area UI Depok.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-surface-container-low">
                  <p className="font-bold text-on-surface">Apakah ongkir ATK &amp; Print digabung?</p>
                  <p className="mt-0.5">
                    Ya! Cukup 1 transaksi checkout, kurir kami membawakan cetakan beserta perlengkapan ATK sekaligus.
                  </p>
                </div>
              </div>
            )}

            {activeSheet === 'contact' && (
              <div className="space-y-2.5 text-xs">
                <div className="p-3.5 rounded-xl bg-surface-container-low border border-surface-container-highest">
                  <p className="font-bold text-on-surface">Gerai Pusat Kampus Kukusan / UI Depok</p>
                  <p className="text-on-surface-variant mt-0.5">
                    Buka 24 Jam (Senin - Minggu) · Siap Lembur Skripsi &amp; Maket
                  </p>
                  <p className="text-secondary font-bold mt-2">WhatsApp CS: +62 811-2233-4455</p>
                </div>
              </div>
            )}

            {activeSheet === 'about' && (
              <div className="space-y-2 text-xs text-on-surface-variant leading-relaxed">
                <p className="font-bold text-on-surface text-sm">
                  Printil v2.4.0 (Campus Edition)
                </p>
                <p>
                  Platform layanan cetak kilat, fotokopi, laminating, cetak banner/poster, dan katalog ATK &amp; bahan maket mahasiswa dengan pengantaran same-day terpadu.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => onSetActiveSheet(null)}
              className="w-full py-2.5 rounded-xl bg-primary-container text-white text-xs font-bold cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Logout Confirm Modal */}
      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
          onClick={() => setLogoutConfirmOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-surface-container-lowest rounded-2xl p-5 border border-surface-container-highest shadow-2xl space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-error-container text-error flex items-center justify-center mx-auto">
              <Icon name="logout" className="text-[24px]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-on-surface">Keluar dari Akun?</h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Sesi keranjang &amp; riwayat pesananmu tetap tersimpan aman di perangkat ini.
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutConfirmOpen(false);
                  onLogout();
                }}
                className="flex-1 py-2.5 rounded-xl bg-error text-white text-xs font-bold cursor-pointer"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
