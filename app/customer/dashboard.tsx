import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Modal, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/store/AppContext';
import { Address, CustomerProfile, Shipment, ShipmentStatus } from '../../src/types';
import {
  AppScreen, AppHeader, AppButton, Panel, StatCard, SectionTitle, Pill, BottomNav,
  Field, ChoiceChips, Divider, PhotoPreviewModal, ConfirmDialog, MessageDialog, formatRupiah, statusLabel, statusTone, palette,
} from '../../src/components/ui';

const tabs = [
  { key: 'home', label: 'Beranda', icon: '⌂' },
  { key: 'create', label: 'Kirim', icon: '＋' },
  { key: 'track', label: 'Lacak', icon: '⌕' },
  { key: 'history', label: 'Riwayat', icon: '▤' },
  { key: 'profile', label: 'Profil', icon: '♙' },
];
const id = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

export default function CustomerDashboard() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const customer = state.currentUser?.role === 'customer' ? state.currentUser : state.customers[0];
  const [tab, setTab] = useState('home');
  const tabHistory = useRef<string[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<{ title: string; message: string; confirmText: string; onConfirm: () => void; variant?: 'primary' | 'danger' } | null>(null);
  const [messageDialog, setMessageDialog] = useState<{ title: string; message: string; buttonText?: string; tone?: 'success' | 'error' | 'info' | 'warning'; onClose?: () => void } | null>(null);
  const showMessage = (title: string, message: string, options?: { buttonText?: string; tone?: 'success' | 'error' | 'info' | 'warning'; onClose?: () => void }) => {
    setMessageDialog({ title, message, ...options });
  };
  const dismissMessage = () => {
    const onClose = messageDialog?.onClose;
    setMessageDialog(null);
    onClose?.();
  };
  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);
  const [trackingQuery, setTrackingQuery] = useState('');
  const navigateTab = (next: string) => { if (next !== tab) { tabHistory.current.push(tab); setTab(next); } };
  const [detailId, setDetailId] = useState<string | null>(null);
  const [proofPreviewVisible, setProofPreviewVisible] = useState(false);
  const [modal, setModal] = useState<'address' | 'cancel' | 'delete' | null>(null);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [addressLabel, setAddressLabel] = useState('');
  const [addressName, setAddressName] = useState('');
  const [addressPhone, setAddressPhone] = useState('');
  const [addressCity, setAddressCity] = useState('');
  const [postal, setPostal] = useState('');
  const [fullAddress, setFullAddress] = useState('');

  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [originCity, setOriginCity] = useState('');
  const [senderAddress, setSenderAddress] = useState('');
  const [senderPostal, setSenderPostal] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [recipientPostal, setRecipientPostal] = useState('');
  const [packageDescription, setPackageDescription] = useState('');
  const [weight, setWeight] = useState('1');
  const [length, setLength] = useState('20');
  const [width, setWidth] = useState('15');
  const [height, setHeight] = useState('10');
  const [serviceId, setServiceId] = useState(state.serviceTypes.find(s => s.isActive)?.id || '');
  const [slotId, setSlotId] = useState(state.pickupSlots.find(s => s.isActive && s.currentBookings < s.capacity)?.id || '');

  const myShipments = state.shipments.filter(s => s.customerId === customer.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const activeCount = myShipments.filter(s => !['TERKIRIM', 'DIBATALKAN'].includes(s.status)).length;
  const deliveredCount = myShipments.filter(s => s.status === 'TERKIRIM').length;
  const detail = state.shipments.find(s => s.id === detailId && s.customerId === customer.id) || null;

  const pricing = useMemo(() => {
    const actual = Number(weight), l = Number(length), w = Number(width), h = Number(height);
    const volume = l > 0 && w > 0 && h > 0 ? (l * w * h) / 6000 : 0;
    const billed = Math.max(actual || 0, volume);
    const tariff = state.tariffs.find(t => t.isActive && state.cities.find(c => c.id === t.originCityId)?.name === originCity && state.cities.find(c => c.id === t.destinationCityId)?.name === destinationCity && t.serviceTypeId === serviceId);
    const total = tariff && actual > 0 ? Math.max(billed, tariff.minWeightKg) * tariff.tariffPerKg : null;
    return { actual, volume, billed, tariff, total };
  }, [weight, length, width, height, originCity, destinationCity, serviceId, state.tariffs, state.cities]);

  const resetForm = () => {
    setSenderName(''); setSenderPhone(''); setOriginCity(''); setSenderAddress(''); setSenderPostal('');
    setRecipientName(''); setRecipientPhone(''); setDestinationCity(''); setRecipientAddress(''); setRecipientPostal(''); setPackageDescription('');
    setWeight('1'); setLength('20'); setWidth('15'); setHeight('10');
  };

  const createShipment = () => {
    const numeric = [Number(weight), Number(length), Number(width), Number(height)];
    if (!senderName.trim() || !senderPhone.trim() || !senderAddress.trim() || !senderPostal.trim() || !recipientName.trim() || !recipientPhone.trim() || !recipientAddress.trim() || !recipientPostal.trim() || !packageDescription.trim()) {
      showMessage('Data belum lengkap', 'Lengkapi semua data pengirim, penerima, dan paket.'); return;
    }
    if (numeric.some(v => !Number.isFinite(v) || v <= 0)) { showMessage('Berat/dimensi tidak valid', 'Berat dan semua dimensi harus lebih besar dari 0.'); return; }
    if (!originCity || !destinationCity) { showMessage('Kota belum dipilih', 'Pilih kota asal dan kota tujuan terlebih dahulu.'); return; }
    if (originCity === destinationCity) { showMessage('Rute tidak valid', 'Kota asal dan tujuan harus berbeda.'); return; }
    if (!pricing.tariff || pricing.total === null) { showMessage('Rute belum tersedia', 'Belum ada tarif aktif untuk kombinasi kota dan layanan ini. Pilih rute atau layanan lain.'); return; }
    const slot = state.pickupSlots.find(s => s.id === slotId && s.isActive && s.currentBookings < s.capacity);
    if (!slot) { showMessage('Jadwal tidak tersedia', 'Pilih slot penjemputan lain yang masih memiliki kapasitas.'); return; }
    const today = new Date();
    const tracking = `KK-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}-${String(Date.now()).slice(-4)}`;
    const service = state.serviceTypes.find(s => s.id === serviceId)!;
    const shipment: Shipment = {
      id: id('shp'), trackingNumber: tracking, customerId: customer.id, customerName: customer.name,
      senderName: senderName.trim(), senderPhone: senderPhone.trim(), originCity, senderAddress: senderAddress.trim(), senderPostalCode: senderPostal.trim(),
      recipientName: recipientName.trim(), recipientPhone: recipientPhone.trim(), destinationCity, recipientAddress: recipientAddress.trim(), recipientPostalCode: recipientPostal.trim(),
      packageDescription: packageDescription.trim(), actualWeight: pricing.actual, length: numeric[1], width: numeric[2], height: numeric[3],
      volumetricWeight: pricing.volume, billedWeight: pricing.billed, serviceTypeId: service.id, serviceName: service.name,
      tariffPerKg: pricing.tariff.tariffPerKg, totalCost: pricing.total, pickupSlotId: slot.id,
      pickupDate: slot.date, pickupTime: `${slot.startTime} - ${slot.endTime}`, status: 'MENUNGGU_KONFIRMASI', createdAt: new Date().toISOString(),
      history: [{ id: id('hist'), shipmentId: 'new', status: 'MENUNGGU_KONFIRMASI', note: 'Pesanan dibuat oleh customer', updatedBy: customer.name, timestamp: new Date().toISOString() }],
    };
    shipment.history[0].shipmentId = shipment.id;
    dispatch({ type: 'CREATE_SHIPMENT', payload: shipment });
    resetForm(); setTrackingQuery(tracking); navigateTab('track');
  };

  const saveAddress = () => {
    if (!addressLabel.trim() || !addressName.trim() || !addressPhone.trim() || !addressCity.trim() || !postal.trim() || !fullAddress.trim()) { showMessage('Data belum lengkap', 'Lengkapi seluruh data alamat.'); return; }
    const payload: Address = { id: editingAddress?.id || id('addr'), customerId: customer.id, label: addressLabel.trim(), recipientName: addressName.trim(), phone: addressPhone.trim(), cityName: addressCity.trim(), postalCode: postal.trim(), fullAddress: fullAddress.trim(), isDefault: editingAddress?.isDefault || false };
    dispatch({ type: editingAddress ? 'UPDATE_ADDRESS' : 'ADD_ADDRESS', payload });
    setModal(null); setEditingAddress(null); setAddressLabel(''); setAddressName(''); setAddressPhone(''); setAddressCity(''); setPostal(''); setFullAddress('');
  };
  const openAddress = (address?: Address) => {
    setEditingAddress(address || null);
    // Form tambah alamat selalu kosong; hanya mode edit yang mengisi data alamat terpilih.
    setAddressLabel(address?.label || ''); setAddressName(address?.recipientName || ''); setAddressPhone(address?.phone || '');
    setAddressCity(address?.cityName || ''); setPostal(address?.postalCode || ''); setFullAddress(address?.fullAddress || ''); setModal('address');
  };

  const openProfileEditor = () => {
    setProfileName(customer.name); setProfileEmail(customer.email); setProfilePhone(customer.phone); setProfileModalVisible(true);
  };
  const saveCustomerProfile = () => {
    if (!profileName.trim() || !/^\S+@\S+\.\S+$/.test(profileEmail.trim()) || !profilePhone.trim()) {
      showMessage('Periksa data profil', 'Nama dan nomor telepon wajib diisi, serta email harus menggunakan format yang benar.'); return;
    }
    const updated: CustomerProfile = { ...customer, name: profileName.trim(), email: profileEmail.trim().toLowerCase(), phone: profilePhone.trim() };
    dispatch({ type: 'UPDATE_CUSTOMER_PROFILE', payload: updated });
    setProfileModalVisible(false);
  };
  const submitCancel = () => {
    if (!cancelId || !reason.trim()) { showMessage('Alasan diperlukan', 'Masukkan alasan pembatalan.'); return; }
    dispatch({ type: 'CANCEL_SHIPMENT', payload: { shipmentId: cancelId, reason: reason.trim(), updatedBy: customer.name } });
    setModal(null); setCancelId(null); setReason(''); setDetailId(null);
  };
  const submitDeletion = () => {
    if (!deleteReason.trim()) { showMessage('Alasan diperlukan', 'Masukkan alasan penghapusan akun.'); return; }
    dispatch({ type: 'CREATE_DELETION_REQUEST', payload: { id: id('del'), userId: customer.id, userName: customer.name, reason: deleteReason.trim(), status: 'PENDING', createdAt: new Date().toISOString() } });
    setModal(null); setDeleteReason('');
  };
  const logout = () => setLogoutDialogVisible(true);
  const confirmLogout = () => {
    setLogoutDialogVisible(false);
    dispatch({ type: 'SET_CURRENT_USER', payload: null });
    dispatch({ type: 'SET_NOTIFICATION', payload: { message: 'Berhasil logout dari akun Customer.', type: 'success' } });
    router.replace('/');
  };
  const askConfirmation = (title: string, message: string, onConfirm: () => void, confirmText = 'Ya, hapus', variant: 'primary' | 'danger' = 'danger') => {
    setConfirmDialog({ title, message, onConfirm, confirmText, variant });
  };

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (messageDialog) { dismissMessage(); return true; }
      if (confirmDialog) { setConfirmDialog(null); return true; }
      if (logoutDialogVisible) { setLogoutDialogVisible(false); return true; }
      if (profileModalVisible) { setProfileModalVisible(false); return true; }
      if (modal !== null) { setModal(null); return true; }
      if (proofPreviewVisible) { setProofPreviewVisible(false); return true; }
      if (detailId) { setDetailId(null); return true; }
      const previousTab = tabHistory.current.pop();
      if (previousTab) { setTab(previousTab); return true; }
      if (tab !== 'home') { setTab('home'); return true; }
      return true;
    });
    return () => subscription.remove();
  }, [messageDialog, confirmDialog, logoutDialogVisible, modal, profileModalVisible, proofPreviewVisible, detailId, tab]);


  const shipmentCard = (shipment: Shipment) => <Pressable key={shipment.id} onPress={() => setDetailId(shipment.id)} className="mb-3 rounded-2xl border border-[#E3EAF0] bg-white p-4"><View className="mb-2 flex-row items-center justify-between"><Text className="text-sm font-extrabold text-[#102A43]">{shipment.trackingNumber}</Text><Pill label={statusLabel(shipment.status)} tone={statusTone(shipment.status)} /></View><Text className="text-sm font-semibold text-[#334E68]">{shipment.originCity} → {shipment.destinationCity}</Text><Text className="mt-1 text-xs text-[#627D98]">{shipment.packageDescription} · {shipment.billedWeight} kg</Text><View className="mt-3 flex-row justify-between"><Text className="font-bold text-[#176B87]">{formatRupiah(shipment.totalCost)}</Text><Text className="text-xs font-bold text-[#176B87]">Detail →</Text></View></Pressable>;

  const renderDetail = (shipment: Shipment) => <>
    <AppHeader title="Detail pengiriman" subtitle={shipment.trackingNumber} onBack={() => setDetailId(null)} />
    <Panel><View className="mb-3 flex-row items-center justify-between"><Text className="text-base font-extrabold text-[#102A43]">{shipment.packageDescription}</Text><Pill label={statusLabel(shipment.status)} tone={statusTone(shipment.status)} /></View><Text className="text-xs text-[#627D98]">Rute pengiriman</Text><Text className="my-1 text-lg font-extrabold text-[#176B87]">{shipment.originCity} → {shipment.destinationCity}</Text><Text className="text-xs text-[#627D98]">Pengirim</Text><Text className="mb-3 text-sm font-semibold text-[#102A43]">{shipment.senderName} · {shipment.senderPhone}</Text><Text className="text-xs text-[#627D98]">Penerima</Text><Text className="text-sm font-semibold text-[#102A43]">{shipment.recipientName} · {shipment.recipientPhone}</Text><Text className="text-xs text-[#627D98]">{shipment.recipientAddress}, {shipment.recipientPostalCode}</Text><Divider /><View className="flex-row justify-between"><Text className="text-sm text-[#627D98]">Layanan</Text><Text className="font-semibold text-[#102A43]">{shipment.serviceName}</Text></View><View className="mt-2 flex-row justify-between"><Text className="text-sm text-[#627D98]">Berat tagihan</Text><Text className="font-semibold text-[#102A43]">{shipment.billedWeight} kg</Text></View><View className="mt-2 flex-row justify-between"><Text className="text-sm text-[#627D98]">Biaya</Text><Text className="font-extrabold text-[#176B87]">{formatRupiah(shipment.totalCost)}</Text></View><View className="mt-2 flex-row justify-between"><Text className="text-sm text-[#627D98]">Jadwal pickup</Text><Text className="font-semibold text-[#102A43]">{shipment.pickupDate}</Text></View></Panel>
    <Panel><SectionTitle title="Perjalanan paket" />{shipment.history.map((h, index) => <View key={h.id} className="mb-3 flex-row"><View className="mr-3 items-center"><View className="h-3 w-3 rounded-full" style={{ backgroundColor: index === 0 ? palette.primary : palette.accent }} />{index < shipment.history.length - 1 ? <View className="mt-1 h-8 w-px bg-[#D9E2EC]" /> : null}</View><View className="flex-1"><Text className="text-sm font-bold text-[#102A43]">{statusLabel(h.status)}</Text><Text className="mt-0.5 text-xs text-[#627D98]">{h.note}</Text><Text className="mt-1 text-[10px] text-[#829AB1]">{new Date(h.timestamp).toLocaleString('id-ID')}</Text></View></View>)}</Panel>
    {shipment.proof ? <Panel><SectionTitle title="Bukti paket diterima" /><Text className="text-sm font-bold text-[#102A43]">Diterima oleh {shipment.proof.recipientName}</Text>{shipment.proof.notes ? <Text className="mt-1 text-xs text-[#627D98]">{shipment.proof.notes}</Text> : null}<Text className="mt-1 text-[10px] text-[#829AB1]">{new Date(shipment.proof.timestamp).toLocaleString('id-ID')}</Text>{(shipment.proof.photoUris?.length || shipment.proof.photoUri) ? <AppButton title={`Lihat ${shipment.proof.photoUris?.length || 1} foto bukti pengiriman`} variant="secondary" onPress={() => setProofPreviewVisible(true)} testID="customer-view-delivery-proof" /> : <Text className="mt-2 text-xs text-[#627D98]">Foto bukti tidak tersedia.</Text>}</Panel> : null}
    {['MENUNGGU_KONFIRMASI', 'DIKONFIRMASI', 'KURIR_DITUGASKAN', 'MENUNGGU_PICKUP'].includes(shipment.status) ? <Panel><Text className="mb-3 text-xs text-[#627D98]">Pesanan masih dapat dibatalkan sebelum paket dijemput. Setelah pickup, hubungi Admin.</Text><AppButton title="Ajukan pembatalan" variant="danger" onPress={() => { setCancelId(shipment.id); setModal('cancel'); }} /></Panel> : null}
  </>;

  return <View className="flex-1 bg-[#F4F7FA]">
    <View className="flex-1"><AppScreen>
      {detailId && detail ? renderDetail(detail) : <>
      {tab === 'home' ? <>
        <AppHeader title={`Halo, ${customer.name.split(' ')[0]}!`} subtitle="Siap mengirim paket hari ini?" action={<View className="rounded-full bg-[#EAF3F6] px-3 py-2"><Text className="text-xs font-bold text-[#176B87]">CUSTOMER</Text></View>} />
        <Panel style={{ backgroundColor: '#176B87', borderColor: '#176B87' }}><Text className="text-xs font-semibold text-[#C8F3EF]">Kirim paket antar kota tanpa ribet</Text><Text className="mt-2 text-2xl font-extrabold text-white">Paketmu, kami antar.</Text><Text className="mt-1 text-xs text-white/80">Hitung ongkir, pilih jadwal pickup, lalu pantau perjalanan paket.</Text><View className="mt-4 self-start"><AppButton title="Buat pengiriman  →" onPress={() => navigateTab('create')} variant="secondary" /></View></Panel>
        <View className="mb-4 flex-row gap-3"><StatCard label="Pengiriman aktif" value={activeCount} hint="Dalam proses" /><StatCard label="Paket terkirim" value={deliveredCount} hint="Berhasil sampai" tone="green" /></View>
        <SectionTitle title="Pengiriman terbaru" action={<Pressable onPress={() => navigateTab('history')}><Text className="text-xs font-bold text-[#176B87]">Lihat semua</Text></Pressable>} />
        {myShipments.slice(0, 3).map(shipmentCard)}
        {myShipments.length === 0 ? <Panel><Text className="text-sm text-[#627D98]">Belum ada pengiriman. Mulai kirim paket pertamamu.</Text></Panel> : null}
      </> : null}
      {tab === 'create' ? <>
        <AppHeader title="Buat pengiriman" subtitle="Isi data paket, hitung biaya, dan pilih jadwal penjemputan." />
        <Panel><SectionTitle title="1. Data pengirim" /><Text className="mb-3 text-xs leading-5 text-[#627D98]">Isi data pengirim untuk pesanan ini. Contoh pada kolom hanya petunjuk dan tidak akan disimpan sebagai data.</Text><Field label="Nama pengirim" value={senderName} onChangeText={setSenderName} placeholder="Contoh: Budi Santoso" testID="shipment-sender-name" /><Field label="Nomor telepon" value={senderPhone} onChangeText={setSenderPhone} placeholder="Contoh: 081234567890" keyboardType="phone-pad" testID="shipment-sender-phone" /><ChoiceChips label="Kota asal" value={originCity} onChange={setOriginCity} options={state.cities.filter(c => c.isActive).map(c => ({ label: c.name, value: c.name }))} /><Text className="mb-3 -mt-2 text-xs text-[#829AB1]">{originCity ? `Kota asal dipilih: ${originCity}` : 'Pilih kota asal dari pilihan di atas.'}</Text><Field label="Alamat penjemputan" value={senderAddress} onChangeText={setSenderAddress} placeholder="Contoh: Jl. Sudirman No. 10, RT 01/RW 02" multiline /><Field label="Kode pos" value={senderPostal} onChangeText={setSenderPostal} placeholder="Contoh: 12190" keyboardType="numeric" /></Panel>
        <Panel><SectionTitle title="2. Data penerima" /><Field label="Nama penerima" value={recipientName} onChangeText={setRecipientName} placeholder="Contoh: Siti Rahma" testID="shipment-recipient-name" /><Field label="Nomor telepon" value={recipientPhone} onChangeText={setRecipientPhone} placeholder="Contoh: 081987654321" keyboardType="phone-pad" testID="shipment-recipient-phone" /><ChoiceChips label="Kota tujuan" value={destinationCity} onChange={setDestinationCity} options={state.cities.filter(c => c.isActive && c.name !== originCity).map(c => ({ label: c.name, value: c.name }))} /><Text className="mb-3 -mt-2 text-xs text-[#829AB1]">{destinationCity ? `Kota tujuan dipilih: ${destinationCity}` : 'Pilih kota tujuan dari pilihan di atas.'}</Text><Field label="Alamat lengkap penerima" value={recipientAddress} onChangeText={setRecipientAddress} placeholder="Contoh: Jl. Asia Afrika No. 45" multiline /><Field label="Kode pos tujuan" value={recipientPostal} onChangeText={setRecipientPostal} placeholder="Contoh: 40111" keyboardType="numeric" /></Panel>
        <Panel><SectionTitle title="3. Detail paket" /><Field label="Isi/deskripsi paket" value={packageDescription} onChangeText={setPackageDescription} placeholder="Contoh: Dokumen penting" testID="shipment-description" /><Field label="Berat aktual" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" suffix="kg" testID="shipment-weight" /><View className="flex-row gap-2"><View className="flex-1"><Field label="Panjang" value={length} onChangeText={setLength} keyboardType="decimal-pad" suffix="cm" /></View><View className="flex-1"><Field label="Lebar" value={width} onChangeText={setWidth} keyboardType="decimal-pad" suffix="cm" /></View><View className="flex-1"><Field label="Tinggi" value={height} onChangeText={setHeight} keyboardType="decimal-pad" suffix="cm" /></View></View><ChoiceChips label="Jenis layanan" value={serviceId} onChange={setServiceId} options={state.serviceTypes.filter(s => s.isActive).map(s => ({ label: s.name, value: s.id }))} /><View className="rounded-xl bg-[#EAF3F6] p-3"><Text className="text-xs text-[#176B87]">Berat volumetrik: {pricing.volume.toFixed(2)} kg</Text><Text className="mt-1 text-xs text-[#176B87]">Berat yang ditagihkan: {pricing.billed.toFixed(2)} kg</Text><Text className="mt-2 text-sm font-extrabold text-[#12566D]">{pricing.total === null ? 'Tarif tidak tersedia untuk rute/layanan ini' : formatRupiah(pricing.total)}</Text>{pricing.tariff ? <Text className="mt-1 text-[10px] text-[#176B87]">Perhitungan menggunakan tarif {formatRupiah(pricing.tariff.tariffPerKg)}/kg dan minimum {pricing.tariff.minWeightKg} kg.</Text> : null}</View></Panel>
        <Panel><SectionTitle title="4. Jadwal penjemputan" />{state.pickupSlots.filter(s => s.isActive && s.currentBookings < s.capacity).map(slot => <Pressable key={slot.id} onPress={() => setSlotId(slot.id)} className="mb-2 flex-row items-center justify-between rounded-xl border p-3" style={{ borderColor: slotId === slot.id ? palette.primary : palette.border, backgroundColor: slotId === slot.id ? '#EAF3F6' : '#FFFFFF' }}><View><Text className="text-sm font-bold text-[#102A43]">{slot.date}</Text><Text className="mt-1 text-xs text-[#627D98]">{slot.startTime} – {slot.endTime} · Sisa {slot.capacity - slot.currentBookings} slot</Text></View><Text className="font-bold text-[#176B87]">{slotId === slot.id ? 'Dipilih ✓' : 'Pilih'}</Text></Pressable>)}{state.pickupSlots.filter(s => s.isActive && s.currentBookings < s.capacity).length === 0 ? <Text className="text-xs text-[#C43D4B]">Tidak ada slot tersedia.</Text> : null}</Panel>
        <AppButton title="Konfirmasi & buat pesanan" onPress={createShipment} testID="shipment-submit" />
      </> : null}
      {tab === 'track' ? detail ? renderDetail(detail) : <>
        <AppHeader title="Lacak paket" subtitle="Masukkan nomor resi untuk melihat perjalanan paket." />
        <Panel><Field label="Nomor resi" value={trackingQuery} onChangeText={setTrackingQuery} placeholder="Contoh: KK-20261220-0001" testID="tracking-number-input" /><AppButton title="Cari pengiriman" onPress={() => { const found = myShipments.find(s => s.trackingNumber.toLowerCase() === trackingQuery.trim().toLowerCase()); if (found) setDetailId(found.id); else showMessage('Resi tidak ditemukan', 'Pastikan nomor resi benar dan merupakan pesanan milik akun ini.'); }} testID="tracking-search-button" /></Panel>
        <SectionTitle title="Resi terbaru" />{myShipments.slice(0, 4).map(s => <Pressable key={s.id} onPress={() => { setTrackingQuery(s.trackingNumber); setDetailId(s.id); }} className="mb-2 rounded-xl border border-[#E3EAF0] bg-white p-3"><Text className="font-bold text-[#102A43]">{s.trackingNumber}</Text><Text className="mt-1 text-xs text-[#627D98]">{s.originCity} → {s.destinationCity} · {statusLabel(s.status)}</Text></Pressable>)}
      </> : null}
      {tab === 'history' ? <>
        <AppHeader title="Riwayat pengiriman" subtitle="Semua pesanan yang dibuat dari akun ini." />
        {myShipments.length ? myShipments.map(shipmentCard) : <Panel><Text className="text-sm text-[#627D98]">Belum ada riwayat pengiriman.</Text></Panel>}
      </> : null}
      {tab === 'profile' ? <>
        <AppHeader title="Profil saya" subtitle="Informasi akun dan alamat tersimpan." />
        <Panel><View className="mb-3 h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF3F6]"><Text className="text-xl font-extrabold text-[#176B87]">{customer.name.slice(0, 1).toUpperCase()}</Text></View><Text className="text-lg font-extrabold text-[#102A43]">{customer.name}</Text><Text className="mt-1 text-sm text-[#627D98]">{customer.email}</Text><Text className="mt-1 text-sm text-[#627D98]">{customer.phone}</Text><View className="mt-4 flex-row gap-2"><View className="flex-1"><AppButton title="Ubah profil" compact variant="secondary" onPress={openProfileEditor} testID="customer-edit-profile" /></View><View className="flex-1"><AppButton title="Reset password" compact variant="secondary" onPress={() => router.push('/auth/reset-password')} testID="customer-reset-password" /></View></View></Panel>
        <SectionTitle title="Buku alamat" action={<Pressable onPress={() => openAddress()}><Text className="text-xs font-bold text-[#176B87]">+ Tambah</Text></Pressable>} />
        {state.addresses.filter(a => a.customerId === customer.id).map(address => <Panel key={address.id}><View className="flex-row items-center justify-between"><Text className="font-bold text-[#102A43]">{address.label}</Text>{address.isDefault ? <Pill label="Utama" tone="success" /> : null}</View><Text className="mt-2 text-sm text-[#334E68]">{address.recipientName} · {address.phone}</Text><Text className="mt-1 text-xs text-[#627D98]">{address.fullAddress}, {address.cityName} {address.postalCode}</Text><View className="mt-3 flex-row flex-wrap gap-2"><View className="flex-1"><AppButton compact title="Ubah" variant="secondary" onPress={() => openAddress(address)} /></View>{!address.isDefault ? <View className="flex-1"><AppButton compact title="Jadikan utama" variant="secondary" onPress={() => { state.addresses.filter(a => a.customerId === customer.id).forEach(a => dispatch({ type: 'UPDATE_ADDRESS', payload: { ...a, isDefault: a.id === address.id } })); }} /></View> : null}<View className="flex-1"><AppButton compact title="Hapus" variant="danger" onPress={() => askConfirmation('Hapus alamat?', `Alamat ${address.label} akan dihapus dari daftar alamat demo.`, () => dispatch({ type: 'DELETE_ADDRESS', payload: address.id }))} /></View></View></Panel>)}
        <Panel><SectionTitle title="Penghapusan akun" /><Text className="mb-3 text-xs leading-5 text-[#627D98]">Kamu dapat mengajukan permintaan penghapusan akun. Admin akan meninjau permintaan tersebut.</Text><AppButton title="Ajukan penghapusan akun" variant="danger" onPress={() => setModal('delete')} /></Panel>
        <AppButton title="Keluar" variant="secondary" onPress={logout} testID="customer-logout" />
      </> : null}
      </>}
    </AppScreen></View>
    <BottomNav tabs={tabs} active={tab} onChange={next => { navigateTab(next); setDetailId(null); setProofPreviewVisible(false); }} />
    <Modal visible={modal !== null} transparent animationType="slide" onRequestClose={() => setModal(null)}><View className="flex-1 justify-end bg-black/40"><View className="rounded-t-3xl bg-[#F4F7FA] p-5"><View className="mb-4 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-[#102A43]">{modal === 'address' ? editingAddress ? 'Ubah alamat' : 'Tambah alamat' : modal === 'cancel' ? 'Pembatalan pesanan' : 'Penghapusan akun'}</Text><Pressable onPress={() => setModal(null)}><Text className="font-bold text-[#627D98]">Tutup</Text></Pressable></View>
      {modal === 'address' ? <><Field label="Label alamat" value={addressLabel} onChangeText={setAddressLabel} placeholder="Contoh: Rumah / Kantor" /><Field label="Nama penerima" value={addressName} onChangeText={setAddressName} placeholder="Contoh: Budi Santoso" /><Field label="Nomor telepon" value={addressPhone} onChangeText={setAddressPhone} placeholder="Contoh: 081234567890" keyboardType="phone-pad" /><Field label="Kota" value={addressCity} onChangeText={setAddressCity} placeholder="Contoh: Jakarta" /><Field label="Kode pos" value={postal} onChangeText={setPostal} placeholder="Contoh: 12190" keyboardType="numeric" /><Field label="Alamat lengkap" value={fullAddress} onChangeText={setFullAddress} placeholder="Contoh: Jl. Sudirman No. 10" multiline /><AppButton title="Simpan alamat" onPress={saveAddress} /></> : null}
      {modal === 'cancel' ? <><Text className="mb-3 text-xs leading-5 text-[#627D98]">Pembatalan hanya dapat dilakukan sebelum paket dijemput. Setelah paket dijemput, hubungi Admin.</Text><Field label="Alasan pembatalan" value={reason} onChangeText={setReason} multiline /><AppButton title="Kirim pembatalan" variant="danger" onPress={submitCancel} /></> : null}
      {modal === 'delete' ? <><Text className="mb-3 text-xs leading-5 text-[#627D98]">Permintaan akan dikirim kepada Admin untuk ditinjau.</Text><Field label="Alasan penghapusan" value={deleteReason} onChangeText={setDeleteReason} multiline /><AppButton title="Kirim permintaan" variant="danger" onPress={submitDeletion} /></> : null}
    </View></View></Modal>
    <Modal visible={profileModalVisible} transparent animationType="slide" onRequestClose={() => setProfileModalVisible(false)}><View className="flex-1 justify-end bg-black/40"><View className="rounded-t-3xl bg-[#F4F7FA] p-5"><View className="mb-4 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-[#102A43]">Ubah profil Customer</Text><Pressable onPress={() => setProfileModalVisible(false)}><Text className="font-bold text-[#627D98]">Tutup</Text></Pressable></View><Field label="Nama lengkap" value={profileName} onChangeText={setProfileName} placeholder="Masukkan nama lengkap" /><Field label="Email" value={profileEmail} onChangeText={setProfileEmail} placeholder="nama@email.com" keyboardType="email-address" /><Field label="Nomor telepon" value={profilePhone} onChangeText={setProfilePhone} placeholder="08xxxxxxxxxx" keyboardType="phone-pad" /><AppButton title="Simpan perubahan profil" onPress={saveCustomerProfile} testID="customer-save-profile" /></View></View></Modal>
    <PhotoPreviewModal visible={proofPreviewVisible} uri={detail?.proof?.photoUri || null} uris={detail?.proof?.photoUris} caption={detail?.proof ? `Diterima oleh ${detail.proof.recipientName}` : undefined} onClose={() => setProofPreviewVisible(false)} />
    <ConfirmDialog visible={!!confirmDialog} title={confirmDialog?.title || ''} message={confirmDialog?.message || ''} confirmText={confirmDialog?.confirmText} variant={confirmDialog?.variant} onCancel={() => setConfirmDialog(null)} onConfirm={() => { const action = confirmDialog?.onConfirm; setConfirmDialog(null); action?.(); }} testID="customer-confirm-dialog" />
    <ConfirmDialog visible={logoutDialogVisible} title="Keluar dari akun?" message="Kamu akan keluar dari sesi Customer dan kembali ke halaman preview peran." confirmText="Ya, logout" variant="danger" onCancel={() => setLogoutDialogVisible(false)} onConfirm={confirmLogout} testID="customer-logout-confirm" />
    <MessageDialog visible={!!messageDialog} title={messageDialog?.title || ''} message={messageDialog?.message || ''} buttonText={messageDialog?.buttonText} tone={messageDialog?.tone || 'error'} onClose={dismissMessage} testID='customer-message-dialog' />
  </View>;
}
