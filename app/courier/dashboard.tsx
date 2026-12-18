import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Image, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../../src/store/AppContext';
import { CourierProfile, CourierProfileChangeRequest, Shipment, ShipmentStatus } from '../../src/types';
import {
  AppScreen, AppHeader, AppButton, Panel, StatCard, SectionTitle, Pill, BottomNav,
  Field, ChoiceChips, Divider, PhotoPreviewModal, ConfirmDialog, MessageDialog, statusLabel, statusTone, palette,
} from '../../src/components/ui';

const tabs = [
  { key: 'home', label: 'Beranda', icon: '⌂' },
  { key: 'tasks', label: 'Tugas', icon: '▤' },
  { key: 'history', label: 'Riwayat', icon: '◷' },
  { key: 'profile', label: 'Profil', icon: '♙' },
];
const nextStatus: Partial<Record<ShipmentStatus, ShipmentStatus>> = {
  KURIR_DITUGASKAN: 'MENUNGGU_PICKUP',
  MENUNGGU_PICKUP: 'PAKET_DIJEMPUT',
  PAKET_DIJEMPUT: 'DALAM_PENGIRIMAN',
  DALAM_PENGIRIMAN: 'SAMPAI_KOTA_TUJUAN',
  SAMPAI_KOTA_TUJUAN: 'SEDANG_DIANTAR',
};
const stepMessage: Partial<Record<ShipmentStatus, string>> = {
  KURIR_DITUGASKAN: 'Konfirmasi kesiapan untuk melakukan penjemputan.',
  MENUNGGU_PICKUP: 'Paket sudah dijemput dari alamat pengirim.',
  PAKET_DIJEMPUT: 'Paket mulai dibawa menuju kota tujuan.',
  DALAM_PENGIRIMAN: 'Paket telah tiba di kota tujuan.',
  SAMPAI_KOTA_TUJUAN: 'Paket sedang dibawa menuju alamat penerima.',
};

export default function CourierDashboard() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const courier = state.currentUser?.role === 'courier' ? state.currentUser : state.couriers[0];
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
  const navigateTab = (next: string) => { if (next !== tab) { tabHistory.current.push(tab); setTab(next); } };
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [recipient, setRecipient] = useState('');
  const [proofNotes, setProofNotes] = useState('');
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const MAX_PROOF_PHOTOS = 5;
  const [proofModal, setProofModal] = useState(false);
  const [proofPreviewVisible, setProofPreviewVisible] = useState(false);
  const [profileEditVisible, setProfileEditVisible] = useState(false);
  const [profileRequestVisible, setProfileRequestVisible] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileVehicle, setProfileVehicle] = useState('Motor');
  const [profilePlate, setProfilePlate] = useState('');
  const [profileChangeReason, setProfileChangeReason] = useState('');

  const myTasks = useMemo(() => state.shipments.filter(s => s.assignedCourierId === courier.id && !['TERKIRIM', 'DIBATALKAN'].includes(s.status)), [state.shipments, courier.id]);
  const selected = state.shipments.find(s => s.id === selectedId && s.assignedCourierId === courier.id) || null;
  const completedTasks = useMemo(() => state.shipments
    .filter(s => s.assignedCourierId === courier.id && s.status === 'TERKIRIM')
    .sort((a, b) => (b.proof?.timestamp || b.history[0]?.timestamp || b.createdAt).localeCompare(a.proof?.timestamp || a.history[0]?.timestamp || a.createdAt)),
  [state.shipments, courier.id]);
  const done = completedTasks.length;

  const changeStatus = (shipment: Shipment) => {
    const next = nextStatus[shipment.status];
    if (!next) return;
    const note = stepMessage[shipment.status] || 'Status pengiriman diperbarui oleh kurir.';
    dispatch({ type: 'UPDATE_SHIPMENT_STATUS', payload: { shipmentId: shipment.id, status: next, note, updatedBy: courier.name } });
  };

  const choosePhoto = async (source: 'camera' | 'library') => {
    if (photoUris.length >= MAX_PROOF_PHOTOS) {
      showMessage('Batas foto tercapai', `Maksimal ${MAX_PROOF_PHOTOS} foto bukti dapat ditambahkan untuk satu pengiriman.`, { tone: 'warning' });
      return;
    }
    try {
      let result;
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) { showMessage('Izin kamera diperlukan', 'Izinkan akses kamera untuk mengambil foto bukti.'); return; }
        result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 0.8 });
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) { showMessage('Izin galeri diperlukan', 'Izinkan akses galeri untuk memilih foto bukti.'); return; }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: false,
          allowsMultipleSelection: true,
          selectionLimit: MAX_PROOF_PHOTOS - photoUris.length,
          quality: 0.8,
        });
      }
      if (!result.canceled && result.assets?.length) {
        const incoming = result.assets.map(asset => asset.uri).filter(uri => !photoUris.includes(uri));
        const available = MAX_PROOF_PHOTOS - photoUris.length;
        const accepted = incoming.slice(0, available);
        if (accepted.length) setPhotoUris(current => [...current, ...accepted]);
        if (incoming.length > available) {
          showMessage('Sebagian foto tidak ditambahkan', `KirimKita membatasi bukti hingga ${MAX_PROOF_PHOTOS} foto per pengiriman.`, { tone: 'warning' });
        }
      }
    } catch {
      showMessage('Foto tidak dapat dibuka', 'Periksa izin kamera/galeri dan coba kembali.');
    }
  };

  const saveProof = () => {
    if (!selected || !recipient.trim() || photoUris.length === 0) { showMessage('Bukti belum lengkap', 'Nama penerima dan minimal satu foto bukti wajib diisi.'); return; }
    dispatch({ type: 'ADD_DELIVERY_PROOF', payload: { shipmentId: selected.id, proof: { id: `proof-${Date.now()}`, shipmentId: selected.id, recipientName: recipient.trim(), notes: proofNotes.trim(), photoUri: photoUris[0], photoUris, timestamp: new Date().toISOString() } } });
    setProofModal(false); setPhotoUris([]); setRecipient(''); setProofNotes(''); setSelectedId(null);
  };
  const openCourierProfileForm = (requestMode: boolean) => {
    setProfileName(courier.name); setProfileEmail(courier.email); setProfilePhone(courier.phone);
    setProfileVehicle(courier.vehicleType); setProfilePlate(courier.plateNumber); setProfileChangeReason('');
    if (requestMode) setProfileRequestVisible(true); else setProfileEditVisible(true);
  };
  const validateCourierProfileFields = () => Boolean(profileName.trim() && /^\S+@\S+\.\S+$/.test(profileEmail.trim()) && profilePhone.trim() && profileVehicle.trim() && profilePlate.trim());
  const saveUnverifiedCourierProfile = () => {
    if (!validateCourierProfileFields()) { showMessage('Periksa data profil', 'Lengkapi nama, email yang valid, nomor telepon, jenis kendaraan, dan nomor polisi.'); return; }
    const updated: CourierProfile = { ...courier, name: profileName.trim(), email: profileEmail.trim().toLowerCase(), phone: profilePhone.trim(), vehicleType: profileVehicle, plateNumber: profilePlate.trim(), isVerified: false };
    dispatch({ type: 'UPDATE_COURIER_PROFILE', payload: updated });
    setProfileEditVisible(false);
  };
  const submitCourierProfileRequest = () => {
    if (!validateCourierProfileFields() || !profileChangeReason.trim()) { showMessage('Data pengajuan belum lengkap', 'Lengkapi seluruh data perubahan dan tuliskan alasan pengajuan.'); return; }
    const request: CourierProfileChangeRequest = {
      id: `courier-profile-${Date.now()}`, courierId: courier.id, courierName: courier.name,
      requestedData: { name: profileName.trim(), email: profileEmail.trim().toLowerCase(), phone: profilePhone.trim(), vehicleType: profileVehicle, plateNumber: profilePlate.trim() },
      reason: profileChangeReason.trim(), status: 'PENDING', createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'SUBMIT_COURIER_PROFILE_CHANGE_REQUEST', payload: request });
    setProfileRequestVisible(false);
  };
  const logout = () => setLogoutDialogVisible(true);
  const confirmLogout = () => {
    setLogoutDialogVisible(false);
    dispatch({ type: 'SET_CURRENT_USER', payload: null });
    dispatch({ type: 'SET_NOTIFICATION', payload: { message: 'Berhasil logout dari akun Kurir.', type: 'success' } });
    router.replace('/');
  };
  const askConfirmation = (title: string, message: string, onConfirm: () => void, confirmText = 'Ya, lanjutkan', variant: 'primary' | 'danger' = 'danger') => {
    setConfirmDialog({ title, message, onConfirm, confirmText, variant });
  };
  const cancelAssignedTask = (shipment: Shipment) => {
    askConfirmation(
      'Batalkan penugasan?',
      `Tugas ${shipment.trackingNumber} akan dikembalikan ke Admin untuk ditugaskan kepada kurir lain. Fitur ini hanya tersedia sebelum paket berhasil dijemput.`,
      () => { setSelectedId(null); dispatch({ type: 'CANCEL_COURIER_ASSIGNMENT', payload: { shipmentId: shipment.id, courierId: courier.id, courierName: courier.name } }); },
      'Ya, batalkan tugas',
      'danger',
    );
  };

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (messageDialog) { dismissMessage(); return true; }
      if (confirmDialog) { setConfirmDialog(null); return true; }
      if (logoutDialogVisible) { setLogoutDialogVisible(false); return true; }
      if (profileRequestVisible) { setProfileRequestVisible(false); return true; }
      if (profileEditVisible) { setProfileEditVisible(false); return true; }
      if (proofModal) { setProofModal(false); return true; }
      if (proofPreviewVisible) { setProofPreviewVisible(false); return true; }
      if (selectedId) { setSelectedId(null); return true; }
      const previousTab = tabHistory.current.pop();
      if (previousTab) { setTab(previousTab); return true; }
      if (tab !== 'home') { setTab('home'); return true; }
      return true;
    });
    return () => subscription.remove();
  }, [messageDialog, confirmDialog, logoutDialogVisible, proofModal, proofPreviewVisible, profileEditVisible, profileRequestVisible, selectedId, tab]);


  const taskCard = (shipment: Shipment) => <Pressable key={shipment.id} onPress={() => setSelectedId(shipment.id)} className="mb-3 rounded-2xl border border-[#E3EAF0] bg-white p-4"><View className="mb-2 flex-row items-center justify-between"><Text className="text-sm font-extrabold text-[#102A43]">{shipment.trackingNumber}</Text><Pill label={statusLabel(shipment.status)} tone={statusTone(shipment.status)} /></View><Text className="text-sm font-semibold text-[#334E68]">{shipment.originCity} → {shipment.destinationCity}</Text><Text className="mt-1 text-xs text-[#627D98]">Penerima: {shipment.recipientName}</Text><Text className="mt-2 text-xs font-bold text-[#176B87]">Lihat detail →</Text></Pressable>;

  const detailPage = (shipment: Shipment) => <>
    <AppHeader title="Detail tugas" subtitle={shipment.trackingNumber} onBack={() => setSelectedId(null)} />
    <Panel><View className="mb-3 flex-row items-center justify-between"><Text className="text-base font-extrabold text-[#102A43]">{shipment.packageDescription}</Text><Pill label={statusLabel(shipment.status)} tone={statusTone(shipment.status)} /></View><Text className="text-xs text-[#627D98]">Pengirim</Text><Text className="font-bold text-[#102A43]">{shipment.senderName} · {shipment.senderPhone}</Text><Text className="mb-3 mt-1 text-sm text-[#334E68]">{shipment.senderAddress}, {shipment.originCity} {shipment.senderPostalCode}</Text><Divider /><Text className="text-xs text-[#627D98]">Penerima</Text><Text className="font-bold text-[#102A43]">{shipment.recipientName} · {shipment.recipientPhone}</Text><Text className="mt-1 text-sm text-[#334E68]">{shipment.recipientAddress}, {shipment.destinationCity} {shipment.recipientPostalCode}</Text><Divider /><View className="flex-row justify-between"><Text className="text-sm text-[#627D98]">Jadwal pickup</Text><Text className="font-semibold text-[#102A43]">{shipment.pickupDate} · {shipment.pickupTime}</Text></View><View className="mt-2 flex-row justify-between"><Text className="text-sm text-[#627D98]">Berat</Text><Text className="font-semibold text-[#102A43]">{shipment.billedWeight} kg</Text></View></Panel>
    <Panel><SectionTitle title="Langkah pengiriman" /><Text className="mb-3 text-xs leading-5 text-[#627D98]">Perbarui status sesuai urutan operasional. Status terkirim hanya dapat diberikan setelah nama penerima dan foto bukti disimpan.</Text>
      {nextStatus[shipment.status] ? <AppButton title={shipment.status === 'KURIR_DITUGASKAN' ? 'Konfirmasi siap pickup' : `Perbarui: ${statusLabel(nextStatus[shipment.status]!)}`} onPress={() => changeStatus(shipment)} testID="courier-update-status" /> : null}
      {['KURIR_DITUGASKAN', 'MENUNGGU_PICKUP'].includes(shipment.status) && shipment.assignedCourierId === courier.id ? <View className="mt-3"><AppButton title="Batalkan penugasan" variant="danger" onPress={() => cancelAssignedTask(shipment)} testID="courier-cancel-assignment" /></View> : null}
      {shipment.status === 'SEDANG_DIANTAR' ? <AppButton title="Selesaikan dengan bukti foto" onPress={() => { setRecipient(shipment.recipientName); setProofNotes(''); setPhotoUris([]); setProofModal(true); }} testID="courier-add-proof" /> : null}
      {shipment.status === 'SEDANG_DIANTAR' ? <Text className="mt-2 text-[10px] text-[#627D98]">Foto bukti dan nama penerima wajib diisi untuk menyelesaikan pengiriman.</Text> : null}
    </Panel>
    <Panel><SectionTitle title="Riwayat perjalanan" />{shipment.history.map(h => <View key={h.id} className="mb-3 border-l-2 border-[#64CCC5] pl-3"><Text className="text-sm font-bold text-[#102A43]">{statusLabel(h.status)}</Text><Text className="mt-1 text-xs text-[#627D98]">{h.note}</Text><Text className="mt-1 text-[10px] text-[#829AB1]">{new Date(h.timestamp).toLocaleString('id-ID')}</Text></View>)}</Panel>
    {shipment.proof ? <Panel><SectionTitle title="Bukti pengiriman" /><Text className="text-sm font-bold text-[#102A43]">Diterima oleh {shipment.proof.recipientName}</Text>{shipment.proof.notes ? <Text className="mt-1 text-xs text-[#627D98]">{shipment.proof.notes}</Text> : null}{(shipment.proof.photoUris?.length || shipment.proof.photoUri) ? <AppButton title={`Lihat ${shipment.proof.photoUris?.length || 1} foto bukti pengiriman`} variant="secondary" onPress={() => setProofPreviewVisible(true)} testID="courier-view-delivery-proof" /> : null}</Panel> : null}
  </>;

  return <View className="flex-1 bg-[#F4F7FA]">
    <View className="flex-1"><AppScreen>
      {selectedId && selected ? detailPage(selected) : <>
      {tab === 'home' ? <>
        <AppHeader title={`Halo, ${courier.name.split(' ')[0]}!`} subtitle="Semangat bertugas dan utamakan keselamatan." action={<Pill label="KURIR" tone="info" />} />
        <Panel style={{ backgroundColor: '#176B87', borderColor: '#176B87' }}><Text className="text-xs font-semibold text-[#C8F3EF]">Panel kurir</Text><Text className="mt-2 text-2xl font-extrabold text-white">{myTasks.length} tugas aktif</Text><Text className="mt-1 text-xs text-white/80">Pantau tugas, perbarui status, dan unggah bukti penerimaan.</Text><View className="mt-4 self-start"><AppButton title="Buka daftar tugas →" variant="secondary" onPress={() => navigateTab('tasks')} /></View></Panel>
        <View className="mb-4 flex-row gap-3"><StatCard label="Tugas berjalan" value={myTasks.length} hint="Perlu ditindaklanjuti" tone="amber" /><StatCard label="Selesai" value={done} hint="Paket terkirim" tone="green" /></View>
        <SectionTitle title="Tugas prioritas" action={<Pressable onPress={() => navigateTab('tasks') }><Text className="text-xs font-bold text-[#176B87]">Lihat semua</Text></Pressable>} />
        {myTasks.slice(0, 3).map(taskCard)}
        {myTasks.length === 0 ? <Panel><Text className="text-sm text-[#627D98]">Belum ada tugas aktif yang ditugaskan kepada akun ini.</Text></Panel> : null}
        <SectionTitle title="Tugas selesai" action={<Pressable onPress={() => navigateTab('history') }><Text className="text-xs font-bold text-[#176B87]">Lihat riwayat</Text></Pressable>} />
        {completedTasks.slice(0, 2).map(taskCard)}
        {completedTasks.length === 0 ? <Text className="mb-3 text-xs text-[#829AB1]">Belum ada tugas yang diselesaikan.</Text> : null}
      </> : null}
      {tab === 'tasks' ? selected ? detailPage(selected) : <>
        <AppHeader title="Daftar tugas" subtitle="Pengiriman aktif yang perlu diselesaikan." />
        {myTasks.length ? myTasks.map(taskCard) : <Panel><Text className="text-sm text-[#627D98]">Tidak ada tugas aktif untuk saat ini.</Text></Panel>}
      </> : null}
      {tab === 'history' ? selected ? detailPage(selected) : <>
        <AppHeader title="Riwayat tugas selesai" subtitle="Daftar pengiriman yang sudah berhasil kamu antar." />
        <Panel><View className="flex-row items-center justify-between"><View><Text className="text-xs font-semibold text-[#627D98]">Total tugas selesai</Text><Text className="mt-1 text-2xl font-extrabold text-[#16865B]">{completedTasks.length}</Text></View><Pill label="TERKIRIM" tone="success" /></View></Panel>
        {completedTasks.length ? completedTasks.map(taskCard) : <Panel><Text className="text-sm text-[#627D98]">Belum ada riwayat tugas yang selesai.</Text></Panel>}
      </> : null}
      {tab === 'profile' ? <>
        <AppHeader title="Profil kurir" subtitle="Informasi akun dan kendaraan." />
        <Panel><View className="mb-3 h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF3F6]"><Text className="text-xl font-extrabold text-[#176B87]">{courier.name.slice(0, 1)}</Text></View><View className="flex-row items-center justify-between"><Text className="text-lg font-extrabold text-[#102A43]">{courier.name}</Text><Pill label={courier.isVerified === false ? 'Menunggu verifikasi' : 'Terverifikasi'} tone={courier.isVerified === false ? 'warning' : 'success'} /></View><Text className="mt-1 text-sm text-[#627D98]">{courier.email}</Text><Text className="mt-1 text-sm text-[#627D98]">{courier.phone}</Text><Divider /><Text className="text-xs text-[#627D98]">Kendaraan</Text><Text className="mt-1 font-bold text-[#102A43]">{courier.vehicleType} · {courier.plateNumber}</Text><View className="mt-3 self-start"><Pill label={courier.isAvailable ? 'Tersedia menerima tugas' : 'Tidak tersedia'} tone={courier.isAvailable ? 'success' : 'neutral'} /></View><View className="mt-4 gap-2">{courier.isVerified === false ? <AppButton title="Ubah data profil" variant="secondary" onPress={() => openCourierProfileForm(false)} testID="courier-edit-profile" /> : <AppButton title="Ajukan perubahan data ke Admin" variant="secondary" onPress={() => openCourierProfileForm(true)} testID="courier-request-profile-change" />}<AppButton title="Reset password" variant="secondary" onPress={() => router.push('/auth/reset-password')} testID="courier-reset-password" /></View></Panel>
        {courier.isVerified === true ? <Panel><Text className="text-xs leading-5 text-[#627D98]">Akun kurir ini sudah diverifikasi oleh Admin. Data identitas dan kendaraan tidak dapat diubah langsung. Gunakan formulir pengajuan agar Admin dapat meninjau perubahan.</Text></Panel> : <Panel><Text className="text-xs leading-5 text-[#627D98]">Akun ini belum diverifikasi. Kamu masih dapat mengubah data profil secara langsung sampai Admin menyelesaikan verifikasi.</Text></Panel>}
        <SectionTitle title="Riwayat pengajuan perubahan" />
        {state.courierProfileChangeRequests.filter(request => request.courierId === courier.id).length ? state.courierProfileChangeRequests.filter(request => request.courierId === courier.id).map(request => <Panel key={request.id}><View className="flex-row items-center justify-between"><Text className="text-sm font-bold text-[#102A43]">Pengajuan {new Date(request.createdAt).toLocaleDateString('id-ID')}</Text><Pill label={request.status === 'PENDING' ? 'Menunggu Admin' : request.status === 'APPROVED' ? 'Disetujui' : 'Ditolak'} tone={request.status === 'PENDING' ? 'warning' : request.status === 'APPROVED' ? 'success' : 'danger'} /></View><Text className="mt-1 text-xs text-[#627D98]">Alasan: {request.reason}</Text></Panel>) : <Panel><Text className="text-sm text-[#627D98]">Belum ada pengajuan perubahan profil.</Text></Panel>}
        <AppButton title="Keluar" variant="secondary" onPress={logout} testID="courier-logout" />
      </> : null}
      </>}
    </AppScreen></View>
    <BottomNav tabs={tabs} active={tab} onChange={next => { navigateTab(next); setSelectedId(null); setProofPreviewVisible(false); }} />
    <Modal visible={profileEditVisible} transparent animationType="slide" onRequestClose={() => setProfileEditVisible(false)}><View className="flex-1 justify-end bg-black/40"><View className="max-h-[92%] rounded-t-3xl bg-[#F4F7FA] p-5"><View className="mb-4 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-[#102A43]">Ubah profil sebelum verifikasi</Text><Pressable onPress={() => setProfileEditVisible(false)}><Text className="font-bold text-[#627D98]">Tutup</Text></Pressable></View><ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}><Field label="Nama lengkap" value={profileName} onChangeText={setProfileName} placeholder="Nama lengkap" /><Field label="Email" value={profileEmail} onChangeText={setProfileEmail} placeholder="nama@email.com" keyboardType="email-address" /><Field label="Nomor telepon" value={profilePhone} onChangeText={setProfilePhone} placeholder="08xxxxxxxxxx" keyboardType="phone-pad" /><ChoiceChips label="Jenis kendaraan" value={profileVehicle} onChange={setProfileVehicle} options={[{ label: 'Motor', value: 'Motor' }, { label: 'Mobil', value: 'Mobil' }, { label: 'Van', value: 'Van' }]} /><Field label="Nomor polisi" value={profilePlate} onChangeText={setProfilePlate} placeholder="Contoh: B 1234 XYZ" /><AppButton title="Simpan profil" onPress={saveUnverifiedCourierProfile} testID="courier-save-profile" /></ScrollView></View></View></Modal>
    <Modal visible={profileRequestVisible} transparent animationType="slide" onRequestClose={() => setProfileRequestVisible(false)}><View className="flex-1 justify-end bg-black/40"><View className="max-h-[92%] rounded-t-3xl bg-[#F4F7FA] p-5"><View className="mb-4 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-[#102A43]">Ajukan perubahan profil</Text><Pressable onPress={() => setProfileRequestVisible(false)}><Text className="font-bold text-[#627D98]">Tutup</Text></Pressable></View><ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}><Text className="mb-3 text-xs leading-5 text-[#627D98]">Data saat ini tetap digunakan sampai Admin meninjau dan menyetujui pengajuan.</Text><Field label="Nama baru" value={profileName} onChangeText={setProfileName} placeholder="Nama lengkap" /><Field label="Email baru" value={profileEmail} onChangeText={setProfileEmail} placeholder="nama@email.com" keyboardType="email-address" /><Field label="Nomor telepon baru" value={profilePhone} onChangeText={setProfilePhone} placeholder="08xxxxxxxxxx" keyboardType="phone-pad" /><ChoiceChips label="Jenis kendaraan" value={profileVehicle} onChange={setProfileVehicle} options={[{ label: 'Motor', value: 'Motor' }, { label: 'Mobil', value: 'Mobil' }, { label: 'Van', value: 'Van' }]} /><Field label="Nomor polisi baru" value={profilePlate} onChangeText={setProfilePlate} placeholder="Contoh: B 1234 XYZ" /><Field label="Alasan perubahan" value={profileChangeReason} onChangeText={setProfileChangeReason} placeholder="Jelaskan alasan perubahan data" multiline /><AppButton title="Kirim pengajuan ke Admin" onPress={submitCourierProfileRequest} testID="courier-submit-profile-change" /></ScrollView></View></View></Modal>
    <Modal visible={proofModal} transparent animationType="slide" onRequestClose={() => setProofModal(false)}><View className="flex-1 justify-end bg-black/40"><View className="max-h-[92%] rounded-t-3xl bg-[#F4F7FA] p-5"><View className="mb-4 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-[#102A43]">Bukti pengiriman</Text><Pressable onPress={() => setProofModal(false)}><Text className="font-bold text-[#627D98]">Tutup</Text></Pressable></View>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
        <Text className="mb-3 text-xs leading-5 text-[#627D98]">Ambil satu foto dengan kamera atau pilih beberapa foto sekaligus dari galeri. Maksimal lima foto dapat disimpan. Foto hanya disimpan sebagai URI lokal pada sesi demo; integrasi penyimpanan cloud dilakukan pada tahap backend.</Text>
        <Field label="Nama penerima" value={recipient} onChangeText={setRecipient} testID="proof-recipient-name" /><Field label="Catatan tambahan (opsional)" value={proofNotes} onChangeText={setProofNotes} multiline />
        <View className="mb-3 flex-row gap-2"><View className="flex-1"><AppButton title="Ambil foto" onPress={() => choosePhoto('camera')} variant="secondary" /></View><View className="flex-1"><AppButton title="Pilih beberapa foto" onPress={() => choosePhoto('library')} variant="secondary" /></View></View>
        {photoUris.length ? <View className="mb-3"><Text className="mb-2 text-xs font-bold text-[#334E68]">Foto terpilih ({photoUris.length}/{MAX_PROOF_PHOTOS})</Text><View className="flex-row flex-wrap gap-2">{photoUris.map((uri, index) => <View key={`${uri}-${index}`} className="relative"><Image source={{ uri }} className="h-24 w-24 rounded-xl" resizeMode="cover" /><Pressable onPress={() => setPhotoUris(current => current.filter((_, photoIndex) => photoIndex !== index))} className="absolute right-1 top-1 h-6 w-6 items-center justify-center rounded-full bg-[#102A43]/85"><Text className="font-extrabold text-white">×</Text></Pressable></View>)}</View><Text className="mt-2 text-xs font-semibold text-[#16865B]">Foto bukti siap disimpan ✓</Text></View> : <View className="mb-3 rounded-xl border border-dashed border-[#9FB3C8] p-5"><Text className="text-center text-xs text-[#627D98]">Belum ada foto bukti yang dipilih. Kamu dapat menambahkan hingga {MAX_PROOF_PHOTOS} foto.</Text></View>}
        <AppButton title="Simpan bukti & tandai terkirim" onPress={saveProof} testID="courier-save-proof" />
      </ScrollView>
    </View></View></Modal>
    <PhotoPreviewModal visible={proofPreviewVisible} uri={selected?.proof?.photoUri || null} uris={selected?.proof?.photoUris} caption={selected?.proof ? `Diterima oleh ${selected.proof.recipientName}` : undefined} onClose={() => setProofPreviewVisible(false)} />
    <ConfirmDialog visible={!!confirmDialog} title={confirmDialog?.title || ''} message={confirmDialog?.message || ''} confirmText={confirmDialog?.confirmText} variant={confirmDialog?.variant} onCancel={() => setConfirmDialog(null)} onConfirm={() => { const action = confirmDialog?.onConfirm; setConfirmDialog(null); action?.(); }} testID="courier-confirm-dialog" />
    <ConfirmDialog visible={logoutDialogVisible} title="Keluar dari akun?" message="Kamu akan keluar dari sesi Kurir dan kembali ke halaman preview peran." confirmText="Ya, logout" variant="danger" onCancel={() => setLogoutDialogVisible(false)} onConfirm={confirmLogout} testID="courier-logout-confirm" />
    <MessageDialog visible={!!messageDialog} title={messageDialog?.title || ''} message={messageDialog?.message || ''} buttonText={messageDialog?.buttonText} tone={messageDialog?.tone || 'error'} onClose={dismissMessage} testID='kurir-message-dialog' />
  </View>;
}
