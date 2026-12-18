export type UserRole = 'customer' | 'admin' | 'courier';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
}

export interface CustomerProfile extends User {
  role: 'customer';
  defaultAddressId?: string;
}

export interface AdminProfile extends User {
  role: 'admin';
  employeeCode: string;
}

export interface CourierProfile extends User {
  role: 'courier';
  vehicleType: string;
  plateNumber: string;
  isAvailable: boolean;
  /** False while the courier account is awaiting Admin verification. */
  isVerified?: boolean;
}

export interface CourierProfileChangeData {
  name: string;
  email: string;
  phone: string;
  vehicleType: string;
  plateNumber: string;
}

export interface CourierProfileChangeRequest {
  id: string;
  courierId: string;
  courierName: string;
  requestedData: CourierProfileChangeData;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  reviewedAt?: string;
}

export interface City {
  id: string;
  name: string;
  province: string;
  isActive: boolean;
}

export interface Address {
  id: string;
  customerId: string;
  label: string;
  recipientName: string;
  phone: string;
  cityName: string;
  postalCode: string;
  fullAddress: string;
  isDefault: boolean;
}

export interface ServiceType {
  id: string;
  name: string;
  description: string;
  estimatedDays: string;
  isActive: boolean;
}

export interface Tariff {
  id: string;
  originCityId: string;
  destinationCityId: string;
  serviceTypeId: string;
  tariffPerKg: number;
  minWeightKg: number;
  volumetricDivisor: number;
  isActive: boolean;
}

export interface PickupSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  currentBookings: number;
  isActive: boolean;
}

export type ShipmentStatus =
  | 'MENUNGGU_KONFIRMASI'
  | 'DIKONFIRMASI'
  | 'KURIR_DITUGASKAN'
  | 'MENUNGGU_PICKUP'
  | 'PAKET_DIJEMPUT'
  | 'DALAM_PENGIRIMAN'
  | 'SAMPAI_KOTA_TUJUAN'
  | 'SEDANG_DIANTAR'
  | 'TERKIRIM'
  | 'DIBATALKAN'
  | 'GAGAL_PICKUP'
  | 'GAGAL_DIANTAR'
  | 'DIKEMBALIKAN';

export interface ShipmentHistory {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  note: string;
  updatedBy: string;
  timestamp: string;
}

export interface DeliveryProof {
  id: string;
  shipmentId: string;
  recipientName: string;
  notes: string;
  photoUri: string;
  photoUris?: string[];
  timestamp: string;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  customerId: string;
  customerName: string;
  senderName: string;
  senderPhone: string;
  originCity: string;
  senderAddress: string;
  senderPostalCode: string;
  recipientName: string;
  recipientPhone: string;
  destinationCity: string;
  recipientAddress: string;
  recipientPostalCode: string;
  packageDescription: string;
  actualWeight: number;
  length: number;
  width: number;
  height: number;
  volumetricWeight: number;
  billedWeight: number;
  serviceTypeId: string;
  serviceName: string;
  tariffPerKg: number;
  totalCost: number;
  pickupSlotId: string;
  pickupDate: string;
  pickupTime: string;
  status: ShipmentStatus;
  assignedCourierId?: string;
  assignedCourierName?: string;
  createdAt: string;
  history: ShipmentHistory[];
  proof?: DeliveryProof;
}

export interface AccountDeletionRequest {
  id: string;
  userId: string;
  userName: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}
