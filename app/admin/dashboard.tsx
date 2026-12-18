import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/store/AppContext';
import { AdminProfile, City, CourierProfile, ServiceType, Tariff, Shipment } from '../../src/types';
import {
  AppScreen, AppHeader, AppButton, Panel, StatCard, SectionTitle, Pill, BottomNav,
  Field, ChoiceChips, Divider, PhotoPreviewModal, ConfirmDialog, MessageDialog, formatRupiah, statusLabel, statusTone, palette,
} from '../../src/components/ui';

const tabs = [
  { key: 'home', label: 'Beranda', icon: '⌂' },
  { key: 'orders', label: 'Pesanan', icon: '▤' },
  { key: 'master', label: 'Data', icon: '▦' },
  { key: 'couriers', label: 'Kurir', icon: '♙' },
  { key: 'more', label: 'Lainnya', icon: '•••' },
];
const id = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

export default function AdminDashboard() {
  const router = useRouter();
  const { state, dispatch } = useApp();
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
  const [filter, setFilter] = useState('ALL');
  const navigateTab = (next: string) => { if (next !== tab) { tabHistory.current.push(tab); setTab(next); } };
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [proofPreviewVisible, setProofPreviewVisible] = useState(false);
  const [masterTab, setMasterTab] = useState<'cities' | 'tariffs' | 'services'>('cities');
  const [modal, setModal] = useState<'city' | 'tariff' | 'service' | 'courier' | null>(null);
  const [editingCity, setEditingCity] = useState<City | null>(null);
  const [editingTariff, setEditingTariff] = useState<Tariff | null>(null);
  const [editingService, setEditingService] = useState<ServiceType | null>(null);
  const [editingCourier, setEditingCourier] = useState<CourierProfile | null>(null);
  const [cityName, setCityName] = useState('');
  const [province, setProvince] = useState('');
  const [originId, setOriginId] = useState(state.cities[0]?.id || '');
  const [destinationId, setDestinationId] = useState(state.cities[1]?.id || '');
  const [serviceId, setServiceId] = useState(state.serviceTypes[0]?.id || '');
  const [rate, setRate] = useState('12000');
  const [minWeight, setMinWeight] = useState('1');
  const [serviceName, setServiceName] = useState('');
  const [serviceDescription, setServiceDescription] = useState('');
  const [serviceDays, setServiceDays] = useState('2-3 Hari');
  const [courierName, setCourierName] = useState('');
  const [courierEmail, setCourierEmail] = useState('');
  const [courierPhone, setCourierPhone] = useState('');
  const [vehicle, setVehicle] = useState('Motor');
  const [plate, setPlate] = useState('');
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');

  const admin = state.currentUser?.role === 'admin' ? state.currentUser : null;
  const orders = state.shipments;
  const selectedOrder = orders.find(s => s.id === selectedId) || null;
  const waiting = orders.filter(s => s.status === 'MENUNGGU_KONFIRMASI').length;
  const active = orders.filter(s => !['TERKIRIM', 'DIBATALKAN'].includes(s.status)).length;
  const delivered = orders.filter(s => s.status === 'TERKIRIM').length;
  const visibleOrders = useMemo(() => orders.filter(s => {
    if (filter === 'WAITING') return s.status === 'MENUNGGU_KONFIRMASI';
    if (filter === 'ACTIVE') return !['TERKIRIM', 'DIBATALKAN'].includes(s.status);
    if (filter === 'DONE') return ['TERKIRIM', 'DIBATALKAN'].includes(s.status);
    return true;
  }), [orders, filter]);

  const addCity = () => {
    if (!cityName.trim() || !province.trim()) { showMessage('Data belum lengkap', 'Isi nama kota dan provinsi.'); return; }
    const payload: City = { id: editingCity?.id || id('city'), name: cityName.trim(), province: province.trim(), isActive: editingCity?.isActive ?? true };
    dispatch({ type: editingCity ? 'UPDATE_CITY' : 'ADD_CITY', payload });
    setCityName(''); setProvince(''); setEditingCity(null); setModal(null);
  };
  const addTariff = () => {
    const numericRate = Number(rate), numericMin = Number(minWeight);
    if (!originId || !destinationId || originId === destinationId || !serviceId || numericRate <= 0 || numericMin <= 0) {
      showMessage('Periksa tarif', 'Pilih kota berbeda, layanan, dan masukkan tarif serta berat minimum yang valid.'); return;
    }
    const payload: Tariff = { id: editingTariff?.id || id('tar'), originCityId: originId, destinationCityId: destinationId, serviceTypeId: serviceId, tariffPerKg: numericRate, minWeightKg: numericMin, volumetricDivisor: editingTariff?.volumetricDivisor || 6000, isActive: editingTariff?.isActive ?? true };
    dispatch({ type: editingTariff ? 'UPDATE_TARIFF' : 'ADD_TARIFF', payload });
    setEditingTariff(null); setModal(null);
  };
  const addService = () => {
    if (!serviceName.trim() || !serviceDescription.trim() || !serviceDays.trim()) { showMessage('Data belum lengkap', 'Lengkapi nama, deskripsi, dan estimasi layanan.'); return; }
    const payload: ServiceType = { id: editingService?.id || id('srv'), name: serviceName.trim(), description: serviceDescription.trim(), estimatedDays: serviceDays.trim(), isActive: editingService?.isActive ?? true };
    dispatch({ type: editingService ? 'UPDATE_SERVICE_TYPE' : 'ADD_SERVICE_TYPE', payload });
    setServiceName(''); setServiceDescription(''); setServiceDays('2-3 Hari'); setEditingService(null); setModal(null);
  };
  const openAddCourier = () => {
    setEditingCourier(null);
    setCourierName('');
    setCourierEmail('');
    setCourierPhone('');
    setVehicle('Motor');
    setPlate('');
    setModal('courier');
  };
  const openEditCourier = (courier: CourierProfile) => {
    setEditingCourier(courier);
    setCourierName(courier.name);
    setCourierEmail(courier.email);
    setCourierPhone(courier.phone);
    setVehicle(courier.vehicleType);
    setPlate(courier.plateNumber);
    setModal('courier');
  };

  const addCourier = () => {
    if (!courierName.trim() || !courierEmail.trim() || !courierPhone.trim() || !plate.trim()) { showMessage('Data belum lengkap', 'Lengkapi identitas kurir, nomor telepon, dan plat kendaraan.'); return; }
    const newCourier: CourierProfile = { id: editingCourier?.id || id('cour'), name: courierName.trim(), email: courierEmail.trim().toLowerCase(), phone: courierPhone.trim(), role: 'courier', vehicleType: vehicle, plateNumber: plate.trim(), isAvailable: editingCourier?.isAvailable ?? true, isVerified: editingCourier ? (editingCourier.isVerified ?? true) : false };
    dispatch({ type: editingCourier ? 'UPDATE_COURIER' : 'ADD_COURIER', payload: newCourier });
    setCourierName(''); setCourierEmail(''); setCourierPhone(''); setPlate(''); setEditingCourier(null); setModal(null);
  };
  const openAdminProfileEditor = () => {
    if (!admin) return;
    setProfileName(admin.name); setProfileEmail(admin.email); setProfilePhone(admin.phone); setProfileModalVisible(true);
  };
  const saveAdminProfile = () => {
    if (!admin || !profileName.trim() || !/^\S+@\S+\.\S+$/.test(profileEmail.trim()) || !profilePhone.trim()) {
      showMessage('Periksa data profil', 'Nama dan nomor telepon wajib diisi, serta email harus menggunakan format yang benar.'); return;
    }
    const updated: AdminProfile = { ...admin, name: profileName.trim(), email: profileEmail.trim().toLowerCase(), phone: profilePhone.trim() };
    dispatch({ type: 'UPDATE_ADMIN_PROFILE', payload: updated });
    setProfileModalVisible(false);
  };
  const logout = () => setLogoutDialogVisible(true);
  const confirmLogout = () => {
    setLogoutDialogVisible(false);
    dispatch({ type: 'SET_CURRENT_USER', payload: null });
    dispatch({ type: 'SET_NOTIFICATION', payload: { message: 'Berhasil logout dari akun Admin.', type: 'success' } });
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
      if (selectedId) { setSelectedId(null); return true; }
      const previousTab = tabHistory.current.pop();
      if (previousTab) { setTab(previousTab); return true; }
      if (tab !== 'home') { setTab('home'); return true; }
      return true;
    });
    return () => subscription.remove();
  }, [messageDialog, confirmDialog, logoutDialogVisible, modal, profileModalVisible, proofPreviewVisible, selectedId, tab]);


  if (!admin) {
    return <AppScreen><AppHeader title="Akses Admin" subtitle="Pilih akun demo Admin untuk membuka halaman ini." />
      <Panel><AppButton title="Masuk sebagai Admin Demo" onPress={() => dispatch({ type: 'SET_CURRENT_USER', payload: { id: 'admin-1', name: 'Admin KirimKita', email: 'admin@kirimkita.com', phone: '081100000001', role: 'admin', employeeCode: 'ADM-001' } })} /></Panel>
      <AppButton title="Kembali" variant="secondary" onPress={() => router.replace('/')} />
    </AppScreen>;
  }

  const requestCourierAssignment = (courier: CourierProfile) => {
    if (!selectedOrder || selectedOrder.status !== 'DIKONFIRMASI' || selectedOrder.assignedCourierId) {
      dispatch({ type: 'SET_NOTIFICATION', payload: { message: 'Pesanan ini sudah memiliki penugasan atau belum siap ditugaskan.', type: 'error' } });
      return;
    }
    askConfirmation(
      'Konfirmasi penugasan kurir',
      `Tugaskan ${courier.name} untuk pesanan ${selectedOrder.trackingNumber}? Setelah dikonfirmasi, Admin tidak dapat mengganti kurir. Kurir yang ditugaskan dapat membatalkan penugasan sebelum paket dijemput.`,
      () => dispatch({ type: 'ASSIGN_COURIER', payload: { shipmentId: selectedOrder.id, courierId: courier.id, courierName: courier.name } }),
      'Ya, tugaskan',
      'primary',
    );
  };

  const renderOrder = (shipment: Shipment) => (
    <Pressable key={shipment.id} testID={`admin-order-${shipment.id}`} onPress={() => setSelectedId(shipment.id)} className="mb-3 rounded-2xl border border-[#E3EAF0] bg-white p-4">
      <View className="mb-2 flex-row items-center justify-between"><Text className="text-sm font-extrabold text-[#102A43]">{shipment.trackingNumber}</Text><Pill label={statusLabel(shipment.status)} tone={statusTone(shipment.status)} /></View>
      <Text className="text-sm font-semibold text-[#334E68]">{shipment.originCity} → {shipment.destinationCity}</Text>
      <Text className="mt-1 text-xs text-[#627D98]">{shipment.customerName} · {shipment.packageDescription}</Text>
      <View className="mt-3 flex-row items-center justify-between"><Text className="text-sm font-bold text-[#176B87]">{formatRupiah(shipment.totalCost)}</Text><Text className="text-xs font-semibold text-[#176B87]">Lihat detail →</Text></View>
    </Pressable>
  );

  const renderOrderDetail = () => selectedOrder && <>
    <AppHeader title="Detail pesanan" subtitle={selectedOrder.trackingNumber} onBack={() => setSelectedId(null)} />
    <Panel>
      <View className="mb-3 flex-row items-center justify-between"><Text className="text-base font-extrabold text-[#102A43]">{selectedOrder.packageDescription}</Text><Pill label={statusLabel(selectedOrder.status)} tone={statusTone(selectedOrder.status)} /></View>
      <Text className="text-xs text-[#627D98]">Pengirim</Text><Text className="mb-2 font-semibold text-[#102A43]">{selectedOrder.senderName} · {selectedOrder.senderPhone}</Text>
      <Text className="text-xs text-[#627D98]">{selectedOrder.originCity}</Text><Text className="mb-4 text-sm text-[#334E68]">{selectedOrder.senderAddress}, {selectedOrder.senderPostalCode}</Text>
      <Divider />
      <Text className="text-xs text-[#627D98]">Penerima</Text><Text className="mb-2 font-semibold text-[#102A43]">{selectedOrder.recipientName} · {selectedOrder.recipientPhone}</Text>
      <Text className="text-xs text-[#627D98]">{selectedOrder.destinationCity}</Text><Text className="mb-3 text-sm text-[#334E68]">{selectedOrder.recipientAddress}, {selectedOrder.recipientPostalCode}</Text>
      <Divider />
      <View className="flex-row justify-between"><Text className="text-sm text-[#627D98]">Layanan</Text><Text className="text-sm font-semibold text-[#102A43]">{selectedOrder.serviceName}</Text></View>
      <View className="mt-2 flex-row justify-between"><Text className="text-sm text-[#627D98]">Berat tagihan</Text><Text className="text-sm font-semibold text-[#102A43]">{selectedOrder.billedWeight} kg</Text></View>
      <View className="mt-2 flex-row justify-between"><Text className="text-sm text-[#627D98]">Jadwal pickup</Text><Text className="text-sm font-semibold text-[#102A43]">{selectedOrder.pickupDate} · {selectedOrder.pickupTime}</Text></View>
      <View className="mt-3 flex-row justify-between"><Text className="font-bold text-[#102A43]">Total</Text><Text className="font-extrabold text-[#176B87]">{formatRupiah(selectedOrder.totalCost)}</Text></View>
    </Panel>
    {selectedOrder.status === 'MENUNGGU_KONFIRMASI' ? <Panel><SectionTitle title="Verifikasi pesanan" /><Text className="mb-3 text-xs text-[#627D98]">Pastikan data pengiriman dan tarif sudah sesuai sebelum menyetujui.</Text>
      <AppButton title="Verifikasi pesanan" testID="admin-verify-order" onPress={() => { dispatch({ type: 'VERIFY_SHIPMENT', payload: { shipmentId: selectedOrder.id } }); }} /></Panel> : null}
    {selectedOrder.status === 'DIKONFIRMASI' && !selectedOrder.assignedCourierId ? <Panel><SectionTitle title="Penugasan kurir" /><Text className="mb-3 text-xs leading-5 text-[#627D98]">Pilih kurir untuk pesanan ini. Setelah ditugaskan, pilihan kurir akan terkunci sampai kurir membatalkan penugasannya sebelum paket dijemput.</Text>
      {state.couriers.filter(c => c.isAvailable).length === 0 ? <Text className="text-sm text-[#627D98]">Belum ada kurir yang tersedia.</Text> : state.couriers.filter(c => c.isAvailable).map(c => <Pressable key={c.id} onPress={() => requestCourierAssignment(c)} className="mb-2 flex-row items-center justify-between rounded-xl border border-[#D9E2EC] p-3"><View><Text className="font-bold text-[#102A43]">{c.name}</Text><Text className="text-xs text-[#627D98]">{c.vehicleType} · {c.plateNumber}</Text></View><Text className="text-xs font-bold text-[#176B87]">Pilih kurir →</Text></Pressable>)}</Panel> : null}
    {selectedOrder.assignedCourierId ? <Panel><View className="mb-2 flex-row items-center justify-between"><SectionTitle title="Kurir yang ditugaskan" /><Pill label="TERKUNCI" tone="success" /></View><Text className="font-bold text-[#102A43]">{selectedOrder.assignedCourierName || state.couriers.find(c => c.id === selectedOrder.assignedCourierId)?.name || 'Kurir terpilih'}</Text><Text className="mt-1 text-xs leading-5 text-[#627D98]">Admin tidak dapat mengganti kurir setelah penugasan dikonfirmasi. Perubahan hanya tersedia kembali apabila kurir tersebut membatalkan tugas sebelum paket dijemput.</Text></Panel> : null}
    <Panel><SectionTitle title="Riwayat status" />{selectedOrder.history.map(h => <View key={h.id} className="mb-3 border-l-2 border-[#64CCC5] pl-3"><Text className="text-sm font-bold text-[#102A43]">{statusLabel(h.status)}</Text><Text className="mt-0.5 text-xs text-[#627D98]">{h.note}</Text><Text className="mt-1 text-[10px] text-[#829AB1]">{new Date(h.timestamp).toLocaleString('id-ID')} · {h.updatedBy}</Text></View>)}</Panel>
    {selectedOrder.proof ? <Panel><SectionTitle title="Bukti pengiriman" /><Text className="text-sm font-bold text-[#334E68]">Diterima oleh {selectedOrder.proof.recipientName}</Text>{selectedOrder.proof.notes ? <Text className="mt-1 text-xs text-[#627D98]">{selectedOrder.proof.notes}</Text> : null}{(selectedOrder.proof.photoUris?.length || selectedOrder.proof.photoUri) ? <AppButton title={`Lihat ${selectedOrder.proof.photoUris?.length || 1} foto bukti pengiriman`} variant="secondary" onPress={() => setProofPreviewVisible(true)} testID="admin-view-delivery-proof" /> : <Text className="mt-2 text-xs text-[#627D98]">Foto bukti tidak tersedia.</Text>}</Panel> : null}
  </>;

  const renderMaster = () => <>
    <AppHeader title="Data operasional" subtitle="Kelola kota, tarif, dan jenis layanan." />
    <ChoiceChips label="Kategori data" value={masterTab} onChange={setMasterTab} options={[{ label: 'Kota', value: 'cities' }, { label: 'Tarif', value: 'tariffs' }, { label: 'Layanan', value: 'services' }]} />
    {masterTab === 'cities' ? <>
      <AppButton title="+ Tambah kota" onPress={() => setModal('city')} testID="admin-add-city" />
      {state.cities.map(city => <Panel key={city.id}>
        <View className="flex-row items-center justify-between"><View className="flex-1"><Text className="font-bold text-[#102A43]">{city.name}</Text><Text className="text-xs text-[#627D98]">{city.province}</Text></View><Pill label={city.isActive ? 'Aktif' : 'Nonaktif'} tone={city.isActive ? 'success' : 'neutral'} /></View>
        <View className="mt-3 flex-row flex-wrap gap-2"><View className="flex-1"><AppButton compact title="Ubah" variant="secondary" onPress={() => { setEditingCity(city); setCityName(city.name); setProvince(city.province); setModal('city'); }} /></View><View className="flex-1"><AppButton compact title={city.isActive ? 'Nonaktifkan' : 'Aktifkan'} variant="secondary" onPress={() => dispatch({ type: 'UPDATE_CITY', payload: { ...city, isActive: !city.isActive } })} /></View><View className="flex-1"><AppButton compact title="Hapus" variant="danger" onPress={() => askConfirmation('Hapus kota?', `Kota ${city.name} dan tarif terkait akan dihapus dari demo.`, () => dispatch({ type: 'DELETE_CITY', payload: city.id }))} /></View></View>
      </Panel>)}
    </> : null}
    {masterTab === 'tariffs' ? <>
      <AppButton title="+ Tambah tarif" onPress={() => setModal('tariff')} testID="admin-add-tariff" />
      {state.tariffs.map(t => { const from = state.cities.find(c => c.id === t.originCityId)?.name || '-'; const to = state.cities.find(c => c.id === t.destinationCityId)?.name || '-'; const service = state.serviceTypes.find(s => s.id === t.serviceTypeId)?.name || '-'; return <Panel key={t.id}><View className="flex-row items-center justify-between"><Text className="font-bold text-[#102A43]">{from} → {to}</Text><Pill label={t.isActive ? 'Aktif' : 'Nonaktif'} tone={t.isActive ? 'success' : 'neutral'} /></View><Text className="mt-1 text-xs text-[#627D98]">{service} · Min. {t.minWeightKg} kg · Pembagi volumetrik {t.volumetricDivisor}</Text><Text className="mt-2 text-base font-extrabold text-[#176B87]">{formatRupiah(t.tariffPerKg)}/kg</Text><View className="mt-3 flex-row flex-wrap gap-2"><View className="flex-1"><AppButton compact title="Ubah" variant="secondary" onPress={() => { setEditingTariff(t); setOriginId(t.originCityId); setDestinationId(t.destinationCityId); setServiceId(t.serviceTypeId); setRate(String(t.tariffPerKg)); setMinWeight(String(t.minWeightKg)); setModal('tariff'); }} /></View><View className="flex-1"><AppButton compact title={t.isActive ? 'Nonaktifkan' : 'Aktifkan'} variant="secondary" onPress={() => dispatch({ type: 'UPDATE_TARIFF', payload: { ...t, isActive: !t.isActive } })} /></View><View className="flex-1"><AppButton compact title="Hapus" variant="danger" onPress={() => askConfirmation('Hapus tarif?', 'Data tarif ini akan dihapus dari daftar operasional.', () => dispatch({ type: 'DELETE_TARIFF', payload: t.id }))} /></View></View></Panel>; })}
    </> : null}
    {masterTab === 'services' ? <>
      <AppButton title="+ Tambah layanan" onPress={() => setModal('service')} testID="admin-add-service" />
      {state.serviceTypes.map(service => <Panel key={service.id}><View className="flex-row items-center justify-between"><Text className="font-bold text-[#102A43]">{service.name}</Text><Pill label={service.isActive ? 'Aktif' : 'Nonaktif'} tone={service.isActive ? 'success' : 'neutral'} /></View><Text className="mt-1 text-xs text-[#627D98]">{service.description}</Text><Text className="mt-2 text-sm font-semibold text-[#176B87]">Estimasi: {service.estimatedDays}</Text><View className="mt-3 flex-row flex-wrap gap-2"><View className="flex-1"><AppButton compact title="Ubah" variant="secondary" onPress={() => { setEditingService(service); setServiceName(service.name); setServiceDescription(service.description); setServiceDays(service.estimatedDays); setModal('service'); }} /></View><View className="flex-1"><AppButton compact title={service.isActive ? 'Nonaktifkan' : 'Aktifkan'} variant="secondary" onPress={() => dispatch({ type: 'UPDATE_SERVICE_TYPE', payload: { ...service, isActive: !service.isActive } })} /></View><View className="flex-1"><AppButton compact title="Hapus" variant="danger" onPress={() => askConfirmation('Hapus layanan?', 'Tarif yang menggunakan layanan ini juga akan dihapus. Tindakan ini tidak dapat dibatalkan.', () => dispatch({ type: 'DELETE_SERVICE_TYPE', payload: service.id }))} /></View></View></Panel>)}
    </> : null}
  </>;

  return <View className="flex-1 bg-[#F4F7FA]">
    <View className="flex-1">
      <AppScreen>
        {selectedOrder ? renderOrderDetail() : <>
        {tab === 'home' ? <>
          <AppHeader title="Dashboard Admin" subtitle={`Selamat datang, ${admin.name}`} action={<View className="rounded-full bg-[#EAF3F6] px-3 py-2"><Text className="text-xs font-bold text-[#176B87]">ADMIN</Text></View>} />
          <View className="mb-4 flex-row gap-3"><StatCard label="Menunggu verifikasi" value={waiting} hint="Perlu ditinjau" tone="amber" /><StatCard label="Pesanan berjalan" value={active} hint="Belum selesai" /></View>
          <View className="mb-4 flex-row gap-3"><StatCard label="Terkirim" value={delivered} hint="Selesai" tone="green" /><StatCard label="Kurir tersedia" value={state.couriers.filter(c => c.isAvailable).length} hint={`Dari ${state.couriers.length} kurir`} tone="blue" /></View>
          <Panel><SectionTitle title="Perlu tindakan" /><Pressable onPress={() => { navigateTab('orders'); setFilter('WAITING'); }} className="flex-row items-center justify-between rounded-xl bg-[#FFF4DB] p-3"><View><Text className="font-bold text-[#A9620A]">{waiting} pesanan menunggu verifikasi</Text><Text className="mt-1 text-xs text-[#A9620A]">Tinjau detail dan konfirmasi pesanan</Text></View><Text className="text-lg text-[#A9620A]">›</Text></Pressable></Panel>
          <SectionTitle title="Pesanan terbaru" action={<Pressable onPress={() => navigateTab('orders')}><Text className="text-xs font-bold text-[#176B87]">Lihat semua</Text></Pressable>} />
          {orders.slice(0, 3).map(renderOrder)}
        </> : null}
        {tab === 'orders' ? selectedOrder ? renderOrderDetail() : <>
          <AppHeader title="Semua pesanan" subtitle={`${orders.length} pengiriman tercatat di demo.`} />
          <ChoiceChips label="Filter status" value={filter} onChange={setFilter} options={[{ label: 'Semua', value: 'ALL' }, { label: 'Menunggu', value: 'WAITING' }, { label: 'Berjalan', value: 'ACTIVE' }, { label: 'Selesai', value: 'DONE' }]} />
          {visibleOrders.length ? visibleOrders.map(renderOrder) : <Panel><Text className="text-center text-sm text-[#627D98]">Tidak ada pesanan pada filter ini.</Text></Panel>}
        </> : null}
        {tab === 'master' ? renderMaster() : null}
        {tab === 'couriers' ? <>
          <AppHeader title="Manajemen kurir" subtitle="Kelola akun dan ketersediaan kurir." />
          <AppButton title="+ Tambah akun kurir" onPress={openAddCourier} testID="admin-add-courier" />
          {state.couriers.map(courier => <Panel key={courier.id}>
            <View className="flex-row items-center justify-between"><View className="flex-1"><Text className="font-bold text-[#102A43]">{courier.name}</Text><Text className="mt-1 text-xs text-[#627D98]">{courier.email} · {courier.phone}</Text><Text className="mt-1 text-xs text-[#627D98]">{courier.vehicleType} · {courier.plateNumber}</Text><View className="mt-2"><Pill label={courier.isVerified === false ? 'Belum diverifikasi' : 'Terverifikasi'} tone={courier.isVerified === false ? 'warning' : 'success'} /></View></View><Pill label={courier.isAvailable ? 'Tersedia' : 'Tidak aktif'} tone={courier.isAvailable ? 'success' : 'neutral'} /></View>
            <View className="mt-3 flex-row flex-wrap gap-2"><View className="flex-1"><AppButton compact title="Ubah data" variant="secondary" onPress={() => openEditCourier(courier)} /></View>{courier.isVerified === false ? <View className="flex-1"><AppButton compact title="Verifikasi" onPress={() => askConfirmation('Verifikasi akun kurir?', `Verifikasi akun ${courier.name}? Setelah diverifikasi, kurir tidak dapat mengubah data sendiri dan harus mengajukan perubahan kepada Admin.`, () => dispatch({ type: 'VERIFY_COURIER', payload: { courierId: courier.id } }), 'Ya, verifikasi', 'primary')} /></View> : null}<View className="flex-1"><AppButton compact title={courier.isAvailable ? 'Nonaktifkan' : 'Aktifkan'} variant="secondary" onPress={() => dispatch({ type: 'UPDATE_COURIER', payload: { ...courier, isAvailable: !courier.isAvailable } })} /></View><View className="flex-1"><AppButton compact title="Hapus" variant="danger" onPress={() => askConfirmation('Hapus akun kurir?', `Akun ${courier.name} akan dihapus dari demo.`, () => dispatch({ type: 'DELETE_COURIER', payload: courier.id }))} /></View></View>
          </Panel>)}
        </> : null}
        {tab === 'more' ? <>
          <AppHeader title="Pengaturan admin" subtitle="Permintaan akun dan sesi demo." />
          <SectionTitle title="Permintaan penghapusan akun" />
          {state.deletionRequests.length === 0 ? <Panel><Text className="text-sm text-[#627D98]">Belum ada permintaan.</Text></Panel> : state.deletionRequests.map(request => <Panel key={request.id}><View className="flex-row items-center justify-between"><Text className="font-bold text-[#102A43]">{request.userName}</Text><Pill label={request.status} tone={request.status === 'PENDING' ? 'warning' : request.status === 'APPROVED' ? 'success' : 'danger'} /></View><Text className="mt-2 text-sm text-[#627D98]">{request.reason}</Text>{request.status === 'PENDING' ? <View className="mt-3 flex-row gap-2"><View className="flex-1"><AppButton compact title="Setujui" onPress={() => dispatch({ type: 'RESOLVE_DELETION_REQUEST', payload: { requestId: request.id, status: 'APPROVED' } })} /></View><View className="flex-1"><AppButton compact title="Tolak" variant="danger" onPress={() => dispatch({ type: 'RESOLVE_DELETION_REQUEST', payload: { requestId: request.id, status: 'REJECTED' } })} /></View></View> : null}</Panel>)}
          <SectionTitle title="Riwayat transaksi" />
          <Panel>
            <View className="mb-2 flex-row items-center justify-between"><Text className="text-sm font-bold text-[#102A43]">Total nilai pesanan</Text><Text className="text-sm font-extrabold text-[#176B87]">{formatRupiah(orders.filter(s => s.status !== 'DIBATALKAN').reduce((sum, s) => sum + s.totalCost, 0))}</Text></View>
            {orders.map(order => <View key={`trx-${order.id}`} className="border-t border-[#E3EAF0] py-2"><View className="flex-row items-center justify-between"><Text className="text-xs font-bold text-[#102A43]">{order.trackingNumber}</Text><Text className="text-xs font-bold text-[#176B87]">{formatRupiah(order.totalCost)}</Text></View><Text className="mt-1 text-[10px] text-[#627D98]">{order.customerName} · {statusLabel(order.status)}</Text></View>)}
          </Panel>
          <SectionTitle title="Pengajuan perubahan profil kurir" />
          {state.courierProfileChangeRequests.length === 0 ? <Panel><Text className="text-sm text-[#627D98]">Belum ada pengajuan perubahan data dari kurir.</Text></Panel> : state.courierProfileChangeRequests.map(request => <Panel key={request.id}><View className="flex-row items-center justify-between"><Text className="font-bold text-[#102A43]">{request.courierName}</Text><Pill label={request.status === 'PENDING' ? 'Menunggu' : request.status === 'APPROVED' ? 'Disetujui' : 'Ditolak'} tone={request.status === 'PENDING' ? 'warning' : request.status === 'APPROVED' ? 'success' : 'danger'} /></View><Text className="mt-2 text-xs text-[#627D98]">Alasan: {request.reason}</Text><View className="mt-3 rounded-xl bg-[#F4F7FA] p-3"><Text className="text-xs font-bold text-[#334E68]">Data yang diajukan</Text><Text className="mt-1 text-xs leading-5 text-[#627D98]">Nama: {request.requestedData.name}{'\n'}Email: {request.requestedData.email}{'\n'}Telepon: {request.requestedData.phone}{'\n'}Kendaraan: {request.requestedData.vehicleType}{'\n'}Nomor polisi: {request.requestedData.plateNumber}</Text></View>{request.status === 'PENDING' ? <View className="mt-3 flex-row gap-2"><View className="flex-1"><AppButton compact title="Setujui perubahan" onPress={() => askConfirmation('Setujui perubahan profil?', `Data profil ${request.courierName} akan diperbarui sesuai pengajuan.`, () => dispatch({ type: 'REVIEW_COURIER_PROFILE_CHANGE_REQUEST', payload: { requestId: request.id, status: 'APPROVED' } }), 'Ya, setujui', 'primary')} /></View><View className="flex-1"><AppButton compact title="Tolak" variant="danger" onPress={() => askConfirmation('Tolak pengajuan?', `Pengajuan perubahan profil ${request.courierName} akan ditolak.`, () => dispatch({ type: 'REVIEW_COURIER_PROFILE_CHANGE_REQUEST', payload: { requestId: request.id, status: 'REJECTED' } }))} /></View></View> : null}</Panel>)}
          <SectionTitle title="Profil Admin" />
          <Panel><Text className="font-bold text-[#102A43]">{admin.name}</Text><Text className="mt-1 text-xs text-[#627D98]">{admin.email} · {admin.phone} · {admin.employeeCode}</Text><View className="mt-3 flex-row gap-2"><View className="flex-1"><AppButton title="Ubah profil" compact variant="secondary" onPress={openAdminProfileEditor} testID="admin-edit-profile" /></View><View className="flex-1"><AppButton title="Reset password" compact variant="secondary" onPress={() => router.push('/auth/reset-password')} testID="admin-reset-password" /></View></View><Divider /><Text className="text-xs leading-5 text-[#627D98]">Mode demo: seluruh data tersimpan sementara di memori aplikasi. Perubahan akan kembali ke data awal ketika aplikasi dimuat ulang.</Text><View className="mt-3"><AppButton title="Keluar dari akun demo" variant="danger" onPress={logout} testID="admin-logout" /></View></Panel>
        </> : null}
        </>}
      </AppScreen>
    </View>
    <BottomNav tabs={tabs} active={tab} onChange={next => { navigateTab(next); setSelectedId(null); setProofPreviewVisible(false); }} />

    <Modal visible={modal !== null} transparent animationType="slide" onRequestClose={() => setModal(null)}>
      <View className="flex-1 justify-end bg-black/40"><View className="max-h-[88%] rounded-t-3xl bg-[#F4F7FA] p-5">
        <View className="mb-4 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-[#102A43]">{modal === 'city' ? editingCity ? 'Ubah kota' : 'Tambah kota' : modal === 'tariff' ? editingTariff ? 'Ubah tarif' : 'Tambah tarif' : modal === 'service' ? editingService ? 'Ubah jenis layanan' : 'Tambah jenis layanan' : editingCourier ? 'Ubah data kurir' : 'Tambah akun kurir'}</Text><Pressable onPress={() => setModal(null)} className="rounded-full bg-white px-3 py-2"><Text className="font-bold text-[#627D98]">Tutup</Text></Pressable></View>
        {modal === 'city' ? <><Field label="Nama kota" value={cityName} onChangeText={setCityName} testID="city-name-input" /><Field label="Provinsi" value={province} onChangeText={setProvince} testID="city-province-input" /><AppButton title="Simpan kota" onPress={addCity} /></> : null}
        {modal === 'tariff' ? <><ChoiceChips label="Kota asal" value={originId} onChange={setOriginId} options={state.cities.map(c => ({ label: c.name, value: c.id }))} /><ChoiceChips label="Kota tujuan" value={destinationId} onChange={setDestinationId} options={state.cities.map(c => ({ label: c.name, value: c.id }))} /><ChoiceChips label="Layanan" value={serviceId} onChange={setServiceId} options={state.serviceTypes.map(s => ({ label: s.name, value: s.id }))} /><Field label="Tarif per kilogram" value={rate} onChangeText={setRate} keyboardType="numeric" /><Field label="Berat minimum (kg)" value={minWeight} onChangeText={setMinWeight} keyboardType="decimal-pad" /><Text className="mb-3 text-xs text-[#627D98]">Berat volumetrik menggunakan pembagi 6000 sesuai ketentuan proyek.</Text><AppButton title="Simpan tarif" onPress={addTariff} /></> : null}
        {modal === 'service' ? <><Field label="Nama layanan" value={serviceName} onChangeText={setServiceName} /><Field label="Deskripsi" value={serviceDescription} onChangeText={setServiceDescription} multiline /><Field label="Estimasi pengiriman" value={serviceDays} onChangeText={setServiceDays} /><AppButton title="Simpan layanan" onPress={addService} /></> : null}
        {modal === 'courier' ? <><Field label="Nama kurir" value={courierName} onChangeText={setCourierName} /><Field label="Email" value={courierEmail} onChangeText={setCourierEmail} keyboardType="email-address" /><Field label="Nomor telepon" value={courierPhone} onChangeText={setCourierPhone} keyboardType="phone-pad" /><ChoiceChips label="Kendaraan" value={vehicle} onChange={setVehicle} options={[{ label: 'Motor', value: 'Motor' }, { label: 'Mobil', value: 'Mobil' }, { label: 'Van', value: 'Van' }]} /><Field label="Nomor polisi" value={plate} onChangeText={setPlate} /><AppButton title="Simpan akun kurir" onPress={addCourier} /></> : null}
      </View></View>
    </Modal>
    <Modal visible={profileModalVisible} transparent animationType="slide" onRequestClose={() => setProfileModalVisible(false)}><View className="flex-1 justify-end bg-black/40"><View className="rounded-t-3xl bg-[#F4F7FA] p-5"><View className="mb-4 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-[#102A43]">Ubah profil Admin</Text><Pressable onPress={() => setProfileModalVisible(false)}><Text className="font-bold text-[#627D98]">Tutup</Text></Pressable></View><Field label="Nama lengkap" value={profileName} onChangeText={setProfileName} placeholder="Masukkan nama lengkap" /><Field label="Email" value={profileEmail} onChangeText={setProfileEmail} placeholder="nama@email.com" keyboardType="email-address" /><Field label="Nomor telepon" value={profilePhone} onChangeText={setProfilePhone} placeholder="08xxxxxxxxxx" keyboardType="phone-pad" /><AppButton title="Simpan perubahan profil" onPress={saveAdminProfile} testID="admin-save-profile" /></View></View></Modal>
    <PhotoPreviewModal visible={proofPreviewVisible} uri={selectedOrder?.proof?.photoUri || null} uris={selectedOrder?.proof?.photoUris} caption={selectedOrder?.proof ? `Diterima oleh ${selectedOrder.proof.recipientName}` : undefined} onClose={() => setProofPreviewVisible(false)} />
    <ConfirmDialog visible={!!confirmDialog} title={confirmDialog?.title || ''} message={confirmDialog?.message || ''} confirmText={confirmDialog?.confirmText} variant={confirmDialog?.variant} onCancel={() => setConfirmDialog(null)} onConfirm={() => { const action = confirmDialog?.onConfirm; setConfirmDialog(null); action?.(); }} testID="admin-confirm-dialog" />
    <ConfirmDialog visible={logoutDialogVisible} title="Keluar dari akun?" message="Kamu akan keluar dari sesi Admin dan kembali ke halaman preview peran." confirmText="Ya, logout" variant="danger" onCancel={() => setLogoutDialogVisible(false)} onConfirm={confirmLogout} testID="admin-logout-confirm" />
    <MessageDialog visible={!!messageDialog} title={messageDialog?.title || ''} message={messageDialog?.message || ''} buttonText={messageDialog?.buttonText} tone={messageDialog?.tone || 'error'} onClose={dismissMessage} testID='admin-message-dialog' />
  </View>;
}
