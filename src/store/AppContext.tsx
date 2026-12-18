import React, { createContext, useContext, useReducer } from 'react';
import {
  AdminProfile, CustomerProfile, CourierProfile, City, Address, ServiceType,
  Tariff, PickupSlot, Shipment, ShipmentStatus, AccountDeletionRequest, DeliveryProof, CourierProfileChangeRequest,
} from '../types';
import {
  mockAdmin, mockCustomers, mockCouriers, mockCities, mockAddresses,
  mockServiceTypes, mockTariffs, mockPickupSlots, mockShipments, mockDeletionRequests,
} from '../mocks';

export type AppUser = AdminProfile | CustomerProfile | CourierProfile;
export interface AppState {
  currentUser: AppUser | null;
  admins: AdminProfile[];
  customers: CustomerProfile[];
  couriers: CourierProfile[];
  cities: City[];
  addresses: Address[];
  serviceTypes: ServiceType[];
  tariffs: Tariff[];
  pickupSlots: PickupSlot[];
  shipments: Shipment[];
  deletionRequests: AccountDeletionRequest[];
  courierProfileChangeRequests: CourierProfileChangeRequest[];
  demoPasswords: Record<string, string>;
  notification: { message: string; type: 'success' | 'error' | 'info' } | null;
}

export type Action =
  | { type: 'SET_CURRENT_USER'; payload: AppUser | null }
  | { type: 'RESET_DEMO_PASSWORD'; payload: { userId: string; password: string } }
  | { type: 'UPDATE_CUSTOMER_PROFILE'; payload: CustomerProfile }
  | { type: 'UPDATE_ADMIN_PROFILE'; payload: AdminProfile }
  | { type: 'UPDATE_COURIER_PROFILE'; payload: CourierProfile }
  | { type: 'VERIFY_COURIER'; payload: { courierId: string } }
  | { type: 'SUBMIT_COURIER_PROFILE_CHANGE_REQUEST'; payload: CourierProfileChangeRequest }
  | { type: 'REVIEW_COURIER_PROFILE_CHANGE_REQUEST'; payload: { requestId: string; status: 'APPROVED' | 'REJECTED' } }
  | { type: 'CREATE_CUSTOMER'; payload: CustomerProfile }
  | { type: 'CREATE_SHIPMENT'; payload: Shipment }
  | { type: 'VERIFY_SHIPMENT'; payload: { shipmentId: string } }
  | { type: 'ASSIGN_COURIER'; payload: { shipmentId: string; courierId: string; courierName: string } }
  | { type: 'CANCEL_COURIER_ASSIGNMENT'; payload: { shipmentId: string; courierId: string; courierName: string } }
  | { type: 'UPDATE_SHIPMENT_STATUS'; payload: { shipmentId: string; status: ShipmentStatus; note: string; updatedBy: string } }
  | { type: 'ADD_DELIVERY_PROOF'; payload: { shipmentId: string; proof: DeliveryProof } }
  | { type: 'CANCEL_SHIPMENT'; payload: { shipmentId: string; reason: string; updatedBy: string } }
  | { type: 'ADD_ADDRESS'; payload: Address }
  | { type: 'UPDATE_ADDRESS'; payload: Address }
  | { type: 'DELETE_ADDRESS'; payload: string }
  | { type: 'CREATE_DELETION_REQUEST'; payload: AccountDeletionRequest }
  | { type: 'RESOLVE_DELETION_REQUEST'; payload: { requestId: string; status: 'APPROVED' | 'REJECTED' } }
  | { type: 'ADD_CITY'; payload: City }
  | { type: 'UPDATE_CITY'; payload: City }
  | { type: 'DELETE_CITY'; payload: string }
  | { type: 'ADD_TARIFF'; payload: Tariff }
  | { type: 'UPDATE_TARIFF'; payload: Tariff }
  | { type: 'DELETE_TARIFF'; payload: string }
  | { type: 'ADD_SERVICE_TYPE'; payload: ServiceType }
  | { type: 'UPDATE_SERVICE_TYPE'; payload: ServiceType }
  | { type: 'DELETE_SERVICE_TYPE'; payload: string }
  | { type: 'ADD_COURIER'; payload: CourierProfile }
  | { type: 'UPDATE_COURIER'; payload: CourierProfile }
  | { type: 'DELETE_COURIER'; payload: string }
  | { type: 'SET_NOTIFICATION'; payload: { message: string; type: 'success' | 'error' | 'info' } | null }
  | { type: 'CLEAR_NOTIFICATION' };

const allowedNextStatus: Partial<Record<ShipmentStatus, ShipmentStatus>> = {
  KURIR_DITUGASKAN: 'MENUNGGU_PICKUP',
  MENUNGGU_PICKUP: 'PAKET_DIJEMPUT',
  PAKET_DIJEMPUT: 'DALAM_PENGIRIMAN',
  DALAM_PENGIRIMAN: 'SAMPAI_KOTA_TUJUAN',
  SAMPAI_KOTA_TUJUAN: 'SEDANG_DIANTAR',
};
const now = () => new Date().toISOString();
const historyEntry = (shipmentId: string, status: ShipmentStatus, note: string, updatedBy: string) => ({
  id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  shipmentId, status, note, updatedBy, timestamp: now(),
});

const initialState: AppState = {
  currentUser: mockCustomers[0],
  admins: [mockAdmin],
  customers: mockCustomers,
  couriers: mockCouriers,
  cities: mockCities,
  addresses: mockAddresses,
  serviceTypes: mockServiceTypes,
  tariffs: mockTariffs,
  pickupSlots: mockPickupSlots,
  shipments: mockShipments,
  deletionRequests: mockDeletionRequests,
  courierProfileChangeRequests: [],
  demoPasswords: {},
  notification: null,
};

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'SET_CURRENT_USER': return { ...state, currentUser: action.payload };
    case 'RESET_DEMO_PASSWORD': return { ...state, demoPasswords: { ...state.demoPasswords, [action.payload.userId]: action.payload.password }, notification: { message: 'Password demo berhasil diperbarui pada sesi ini.', type: 'success' } };
    case 'UPDATE_CUSTOMER_PROFILE': return {
      ...state,
      customers: state.customers.map(customer => customer.id === action.payload.id ? action.payload : customer),
      currentUser: state.currentUser?.id === action.payload.id ? action.payload : state.currentUser,
      notification: { message: 'Profil Customer berhasil diperbarui.', type: 'success' },
    };
    case 'UPDATE_ADMIN_PROFILE': return {
      ...state,
      admins: state.admins.map(admin => admin.id === action.payload.id ? action.payload : admin),
      currentUser: state.currentUser?.id === action.payload.id ? action.payload : state.currentUser,
      notification: { message: 'Profil Admin berhasil diperbarui.', type: 'success' },
    };
    case 'UPDATE_COURIER_PROFILE': {
      const currentCourier = state.couriers.find(courier => courier.id === action.payload.id);
      if (!currentCourier || currentCourier.isVerified !== false) {
        return { ...state, notification: { message: 'Profil kurir sudah diverifikasi dan hanya dapat diubah melalui persetujuan Admin.', type: 'error' } };
      }
      return {
        ...state,
        couriers: state.couriers.map(courier => courier.id === action.payload.id ? action.payload : courier),
        currentUser: state.currentUser?.id === action.payload.id ? action.payload : state.currentUser,
        notification: { message: 'Profil kurir berhasil diperbarui sebelum verifikasi.', type: 'success' },
      };
    }
    case 'VERIFY_COURIER': {
      const courier = state.couriers.find(item => item.id === action.payload.courierId);
      if (!courier) return { ...state, notification: { message: 'Akun kurir tidak ditemukan.', type: 'error' } };
      return {
        ...state,
        couriers: state.couriers.map(item => item.id === courier.id ? { ...item, isVerified: true } : item),
        currentUser: state.currentUser?.id === courier.id ? { ...courier, isVerified: true } : state.currentUser,
        notification: { message: `Akun ${courier.name} berhasil diverifikasi. Perubahan data selanjutnya harus melalui Admin.`, type: 'success' },
      };
    }
    case 'SUBMIT_COURIER_PROFILE_CHANGE_REQUEST': {
      const courier = state.couriers.find(item => item.id === action.payload.courierId);
      if (!courier || courier.isVerified !== true) {
        return { ...state, notification: { message: 'Pengajuan hanya tersedia untuk akun kurir yang sudah diverifikasi.', type: 'error' } };
      }
      if (state.courierProfileChangeRequests.some(request => request.courierId === courier.id && request.status === 'PENDING')) {
        return { ...state, notification: { message: 'Masih ada pengajuan perubahan profil yang menunggu tinjauan Admin.', type: 'error' } };
      }
      return {
        ...state,
        courierProfileChangeRequests: [action.payload, ...state.courierProfileChangeRequests],
        notification: { message: 'Pengajuan perubahan profil berhasil dikirim kepada Admin.', type: 'success' },
      };
    }
    case 'REVIEW_COURIER_PROFILE_CHANGE_REQUEST': {
      const request = state.courierProfileChangeRequests.find(item => item.id === action.payload.requestId);
      if (!request || request.status !== 'PENDING') {
        return { ...state, notification: { message: 'Pengajuan ini sudah ditinjau atau tidak ditemukan.', type: 'error' } };
      }
      const couriers = action.payload.status === 'APPROVED'
        ? state.couriers.map(courier => courier.id === request.courierId ? { ...courier, ...request.requestedData, isVerified: true } : courier)
        : state.couriers;
      const updatedCourier = couriers.find(courier => courier.id === request.courierId);
      return {
        ...state,
        couriers,
        currentUser: updatedCourier && state.currentUser?.id === updatedCourier.id ? updatedCourier : state.currentUser,
        courierProfileChangeRequests: state.courierProfileChangeRequests.map(item => item.id === request.id
          ? { ...item, status: action.payload.status, reviewedAt: now() } : item),
        notification: { message: action.payload.status === 'APPROVED' ? 'Pengajuan perubahan profil kurir disetujui dan data diperbarui.' : 'Pengajuan perubahan profil kurir ditolak.', type: action.payload.status === 'APPROVED' ? 'success' : 'info' },
      };
    }
    case 'CREATE_CUSTOMER': return { ...state, customers: [...state.customers, action.payload], currentUser: action.payload, notification: { message: 'Akun demo berhasil dibuat.', type: 'success' } };
    case 'CREATE_SHIPMENT': {
      const slot = state.pickupSlots.find(s => s.id === action.payload.pickupSlotId);
      return {
        ...state,
        shipments: [action.payload, ...state.shipments],
        pickupSlots: slot ? state.pickupSlots.map(s => s.id === slot.id ? { ...s, currentBookings: s.currentBookings + 1 } : s) : state.pickupSlots,
        notification: { message: `Pesanan ${action.payload.trackingNumber} berhasil dibuat.`, type: 'success' },
      };
    }
    case 'VERIFY_SHIPMENT': return {
      ...state,
      shipments: state.shipments.map(s => s.id === action.payload.shipmentId && s.status === 'MENUNGGU_KONFIRMASI'
        ? { ...s, status: 'DIKONFIRMASI', history: [historyEntry(s.id, 'DIKONFIRMASI', 'Pesanan diverifikasi oleh Admin', 'Admin'), ...s.history] } : s),
      notification: { message: 'Pesanan berhasil diverifikasi.', type: 'success' },
    };
    case 'ASSIGN_COURIER': {
      const target = state.shipments.find(s => s.id === action.payload.shipmentId);
      if (!target || target.status !== 'DIKONFIRMASI' || target.assignedCourierId) {
        return { ...state, notification: { message: 'Penugasan tidak dapat diubah. Pesanan sudah memiliki kurir atau belum siap ditugaskan.', type: 'error' } };
      }
      return {
        ...state,
        shipments: state.shipments.map(s => s.id === action.payload.shipmentId
          ? { ...s, status: 'KURIR_DITUGASKAN', assignedCourierId: action.payload.courierId, assignedCourierName: action.payload.courierName,
              history: [historyEntry(s.id, 'KURIR_DITUGASKAN', `Kurir ${action.payload.courierName} ditugaskan oleh Admin`, 'Admin'), ...s.history] } : s),
        notification: { message: `Kurir ${action.payload.courierName} berhasil ditugaskan. Penugasan kini terkunci.`, type: 'success' },
      };
    }
    case 'CANCEL_COURIER_ASSIGNMENT': {
      const target = state.shipments.find(s => s.id === action.payload.shipmentId);
      if (!target || !['KURIR_DITUGASKAN', 'MENUNGGU_PICKUP'].includes(target.status) || target.assignedCourierId !== action.payload.courierId) {
        return { ...state, notification: { message: 'Penugasan tidak dapat dibatalkan. Pastikan tugas masih baru dan ditugaskan kepada akun ini.', type: 'error' } };
      }
      return {
        ...state,
        shipments: state.shipments.map(s => s.id === action.payload.shipmentId
          ? { ...s, status: 'DIKONFIRMASI', assignedCourierId: undefined, assignedCourierName: undefined,
              history: [historyEntry(s.id, 'DIKONFIRMASI', `Kurir ${action.payload.courierName} membatalkan penugasan. Pesanan menunggu penugasan ulang oleh Admin.`, action.payload.courierName), ...s.history] } : s),
        notification: { message: 'Penugasan berhasil dibatalkan. Pesanan kembali ke Admin untuk ditugaskan ulang.', type: 'info' },
      };
    }
    case 'UPDATE_SHIPMENT_STATUS': {
      const shipment = state.shipments.find(s => s.id === action.payload.shipmentId);
      if (!shipment || allowedNextStatus[shipment.status] !== action.payload.status) {
        return { ...state, notification: { message: 'Perubahan status tidak sesuai urutan pengiriman.', type: 'error' } };
      }
      return {
        ...state,
        shipments: state.shipments.map(s => s.id === action.payload.shipmentId
          ? { ...s, status: action.payload.status, history: [historyEntry(s.id, action.payload.status, action.payload.note, action.payload.updatedBy), ...s.history] } : s),
        notification: { message: 'Status pengiriman diperbarui.', type: 'success' },
      };
    }
    case 'ADD_DELIVERY_PROOF': {
      const shipment = state.shipments.find(s => s.id === action.payload.shipmentId);
      if (!shipment || shipment.status !== 'SEDANG_DIANTAR' || !action.payload.proof.recipientName.trim() || !(action.payload.proof.photoUris?.length || action.payload.proof.photoUri)) {
        return { ...state, notification: { message: 'Bukti pengiriman belum valid. Pastikan nama penerima dan foto tersedia.', type: 'error' } };
      }
      return {
        ...state,
        shipments: state.shipments.map(s => s.id === action.payload.shipmentId
          ? { ...s, status: 'TERKIRIM', proof: action.payload.proof, history: [historyEntry(s.id, 'TERKIRIM', `Paket diterima oleh ${action.payload.proof.recipientName}`, s.assignedCourierName || 'Kurir'), ...s.history] } : s),
        notification: { message: 'Bukti pengiriman tersimpan dan status menjadi terkirim.', type: 'success' },
      };
    }
    case 'CANCEL_SHIPMENT': {
      const target = state.shipments.find(s => s.id === action.payload.shipmentId);
      const cancellable = !!target && ['MENUNGGU_KONFIRMASI', 'DIKONFIRMASI', 'KURIR_DITUGASKAN', 'MENUNGGU_PICKUP'].includes(target.status);
      if (!cancellable || !action.payload.reason.trim()) return { ...state, notification: { message: 'Pesanan tidak dapat dibatalkan pada status saat ini.', type: 'error' } };
      return {
        ...state,
        shipments: state.shipments.map(s => s.id === action.payload.shipmentId
          ? { ...s, status: 'DIBATALKAN', history: [historyEntry(s.id, 'DIBATALKAN', `Dibatalkan: ${action.payload.reason}`, action.payload.updatedBy), ...s.history] } : s),
        pickupSlots: target?.pickupSlotId ? state.pickupSlots.map(slot => slot.id === target.pickupSlotId ? { ...slot, currentBookings: Math.max(0, slot.currentBookings - 1) } : slot) : state.pickupSlots,
        notification: { message: 'Pesanan berhasil dibatalkan pada demo lokal.', type: 'info' },
      };
    }
    case 'ADD_ADDRESS': return { ...state, addresses: [...state.addresses, action.payload], notification: { message: 'Alamat berhasil ditambahkan.', type: 'success' } };
    case 'UPDATE_ADDRESS': return { ...state, addresses: state.addresses.map(a => a.id === action.payload.id ? action.payload : a), notification: { message: 'Alamat berhasil diperbarui.', type: 'success' } };
    case 'DELETE_ADDRESS': return { ...state, addresses: state.addresses.filter(a => a.id !== action.payload), notification: { message: 'Alamat dihapus.', type: 'info' } };
    case 'CREATE_DELETION_REQUEST': return { ...state, deletionRequests: [action.payload, ...state.deletionRequests], notification: { message: 'Permintaan penghapusan akun dikirim.', type: 'success' } };
    case 'RESOLVE_DELETION_REQUEST': return { ...state, deletionRequests: state.deletionRequests.map(r => r.id === action.payload.requestId ? { ...r, status: action.payload.status } : r), notification: { message: `Permintaan ${action.payload.status === 'APPROVED' ? 'disetujui' : 'ditolak'}.`, type: 'success' } };
    case 'ADD_CITY': return { ...state, cities: [...state.cities, action.payload], notification: { message: 'Kota berhasil ditambahkan.', type: 'success' } };
    case 'UPDATE_CITY': return { ...state, cities: state.cities.map(c => c.id === action.payload.id ? action.payload : c), notification: { message: 'Data kota diperbarui.', type: 'success' } };
    case 'DELETE_CITY': return { ...state, cities: state.cities.filter(c => c.id !== action.payload), tariffs: state.tariffs.filter(t => t.originCityId !== action.payload && t.destinationCityId !== action.payload), notification: { message: 'Kota dan tarif terkait dihapus dari demo.', type: 'info' } };
    case 'ADD_TARIFF': return { ...state, tariffs: [...state.tariffs, action.payload], notification: { message: 'Tarif berhasil ditambahkan.', type: 'success' } };
    case 'UPDATE_TARIFF': return { ...state, tariffs: state.tariffs.map(t => t.id === action.payload.id ? action.payload : t), notification: { message: 'Tarif diperbarui.', type: 'success' } };
    case 'DELETE_TARIFF': return { ...state, tariffs: state.tariffs.filter(t => t.id !== action.payload), notification: { message: 'Tarif dihapus.', type: 'info' } };
    case 'ADD_SERVICE_TYPE': return { ...state, serviceTypes: [...state.serviceTypes, action.payload], notification: { message: 'Jenis layanan ditambahkan.', type: 'success' } };
    case 'UPDATE_SERVICE_TYPE': return { ...state, serviceTypes: state.serviceTypes.map(s => s.id === action.payload.id ? action.payload : s), notification: { message: 'Jenis layanan diperbarui.', type: 'success' } };
    case 'DELETE_SERVICE_TYPE': return { ...state, serviceTypes: state.serviceTypes.filter(s => s.id !== action.payload), tariffs: state.tariffs.filter(t => t.serviceTypeId !== action.payload), notification: { message: 'Jenis layanan dan tarif terkait dihapus.', type: 'info' } };
    case 'ADD_COURIER': return { ...state, couriers: [...state.couriers, action.payload], notification: { message: 'Akun kurir ditambahkan pada demo.', type: 'success' } };
    case 'UPDATE_COURIER': return { ...state, couriers: state.couriers.map(c => c.id === action.payload.id ? action.payload : c), notification: { message: 'Data kurir diperbarui.', type: 'success' } };
    case 'DELETE_COURIER': return { ...state, couriers: state.couriers.filter(c => c.id !== action.payload), notification: { message: 'Kurir dihapus dari demo.', type: 'info' } };
    case 'SET_NOTIFICATION': return { ...state, notification: action.payload };
    case 'CLEAR_NOTIFICATION': return { ...state, notification: null };
    default: return state;
  }
};

const AppContext = createContext<{ state: AppState; dispatch: React.Dispatch<Action> }>({ state: initialState, dispatch: () => null });
export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
};
export const useApp = () => useContext(AppContext);
