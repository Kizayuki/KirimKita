import {
  AdminProfile,
  CustomerProfile,
  CourierProfile,
  City,
  Address,
  ServiceType,
  Tariff,
  PickupSlot,
  Shipment,
  AccountDeletionRequest
} from '../types';

export const mockAdmin: AdminProfile = {
  id: 'admin-1',
  name: 'Admin KirimKita',
  email: 'admin@kirimkita.com',
  phone: '081100000001',
  role: 'admin',
  employeeCode: 'ADM-001',
};

export const mockCustomers: CustomerProfile[] = [
  {
    id: 'cust-1',
    name: 'Budi Santoso',
    email: 'budi@example.com',
    phone: '081234567890',
    role: 'customer',
    defaultAddressId: 'addr-1'
  },
  {
    id: 'cust-2',
    name: 'Siti Rahma',
    email: 'siti@example.com',
    phone: '081987654321',
    role: 'customer',
    defaultAddressId: 'addr-2'
  }
];

export const mockCouriers: CourierProfile[] = [
  {
    id: 'cour-1',
    name: 'Joko Kurir',
    email: 'joko@kirimkita.com',
    phone: '08111222333',
    role: 'courier',
    vehicleType: 'Motorcycle',
    plateNumber: 'B 1234 XYZ',
    isAvailable: true,
    isVerified: true
  },
  {
    id: 'cour-2',
    name: 'Agus Pengantar',
    email: 'agus@kirimkita.com',
    phone: '08555666777',
    role: 'courier',
    vehicleType: 'Van',
    plateNumber: 'B 5678 ABC',
    isAvailable: true,
    isVerified: true
  }
];

export const mockCities: City[] = [
  { id: 'city-1', name: 'Jakarta', province: 'DKI Jakarta', isActive: true },
  { id: 'city-2', name: 'Bandung', province: 'Jawa Barat', isActive: true },
  { id: 'city-3', name: 'Surabaya', province: 'Jawa Timur', isActive: true },
  { id: 'city-4', name: 'Yogyakarta', province: 'DI Yogyakarta', isActive: true }
];

export const mockAddresses: Address[] = [
  {
    id: 'addr-1',
    customerId: 'cust-1',
    label: 'Rumah Utama',
    recipientName: 'Budi Santoso',
    phone: '081234567890',
    cityName: 'Jakarta',
    postalCode: '12190',
    fullAddress: 'Jl. Sudirman No. 10, RT 01/RW 02',
    isDefault: true
  },
  {
    id: 'addr-2',
    customerId: 'cust-2',
    label: 'Kantor Cabang',
    recipientName: 'Siti Rahma',
    phone: '081987654321',
    cityName: 'Bandung',
    postalCode: '40111',
    fullAddress: 'Jl. Asia Afrika No. 45',
    isDefault: true
  }
];

export const mockServiceTypes: ServiceType[] = [
  {
    id: 'srv-1',
    name: 'Regular',
    description: 'Pengiriman standar ekonomis',
    estimatedDays: '2-3 Hari',
    isActive: true
  },
  {
    id: 'srv-2',
    name: 'Express',
    description: 'Pengiriman cepat sampai hari berikutnya',
    estimatedDays: '1 Hari',
    isActive: true
  },
  {
    id: 'srv-3',
    name: 'Same Day',
    description: 'Sampai di hari yang sama',
    estimatedDays: '0 Hari',
    isActive: true
  }
];

export const mockTariffs: Tariff[] = [
  {
    id: 'tar-1',
    originCityId: 'city-1',
    destinationCityId: 'city-2',
    serviceTypeId: 'srv-1',
    tariffPerKg: 10000,
    minWeightKg: 1,
    volumetricDivisor: 6000,
    isActive: true
  },
  {
    id: 'tar-2',
    originCityId: 'city-1',
    destinationCityId: 'city-2',
    serviceTypeId: 'srv-2',
    tariffPerKg: 20000,
    minWeightKg: 1,
    volumetricDivisor: 6000,
    isActive: true
  },
  {
    id: 'tar-3',
    originCityId: 'city-1',
    destinationCityId: 'city-3',
    serviceTypeId: 'srv-1',
    tariffPerKg: 25000,
    minWeightKg: 1,
    volumetricDivisor: 6000,
    isActive: true
  },
  {
    id: 'tar-4',
    originCityId: 'city-2',
    destinationCityId: 'city-1',
    serviceTypeId: 'srv-1',
    tariffPerKg: 10000,
    minWeightKg: 1,
    volumetricDivisor: 6000,
    isActive: true
  }
];

export const mockPickupSlots: PickupSlot[] = [
  {
    id: 'slot-1',
    date: '2026-12-20',
    startTime: '09:00',
    endTime: '12:00',
    capacity: 10,
    currentBookings: 2,
    isActive: true
  },
  {
    id: 'slot-2',
    date: '2026-12-20',
    startTime: '13:00',
    endTime: '16:00',
    capacity: 10,
    currentBookings: 5,
    isActive: true
  }
];

export const mockShipments: Shipment[] = [
  {
    id: 'shp-1',
    trackingNumber: 'KK-20261220-0001',
    customerId: 'cust-1',
    customerName: 'Budi Santoso',
    senderName: 'Budi Santoso',
    senderPhone: '081234567890',
    originCity: 'Jakarta',
    senderAddress: 'Jl. Sudirman No. 10',
    senderPostalCode: '12190',
    recipientName: 'Siti Rahma',
    recipientPhone: '081987654321',
    destinationCity: 'Bandung',
    recipientAddress: 'Jl. Asia Afrika No. 45',
    recipientPostalCode: '40111',
    packageDescription: 'Dokumen Penting',
    actualWeight: 1,
    length: 20,
    width: 15,
    height: 5,
    volumetricWeight: 0.25,
    billedWeight: 1,
    serviceTypeId: 'srv-1',
    serviceName: 'Regular',
    tariffPerKg: 10000,
    totalCost: 10000,
    pickupSlotId: 'slot-1',
    pickupDate: '2026-12-20',
    pickupTime: '09:00 - 12:00',
    status: 'MENUNGGU_KONFIRMASI',
    createdAt: new Date().toISOString(),
    history: [
      {
        id: 'hist-1',
        shipmentId: 'shp-1',
        status: 'MENUNGGU_KONFIRMASI',
        note: 'Pesanan dibuat oleh customer',
        updatedBy: 'Budi Santoso',
        timestamp: new Date().toISOString()
      }
    ]
  },
  {
    id: 'shp-2',
    trackingNumber: 'KK-20261220-0002',
    customerId: 'cust-1',
    customerName: 'Budi Santoso',
    senderName: 'Budi Santoso',
    senderPhone: '081234567890',
    originCity: 'Jakarta',
    senderAddress: 'Jl. Sudirman No. 10',
    senderPostalCode: '12190',
    recipientName: 'Ahmad Dahlan',
    recipientPhone: '081333444555',
    destinationCity: 'Bandung',
    recipientAddress: 'Jl. Riau No. 12',
    recipientPostalCode: '40115',
    packageDescription: 'Kotak Sepatu',
    actualWeight: 2,
    length: 30,
    width: 20,
    height: 15,
    volumetricWeight: 1.5,
    billedWeight: 2,
    serviceTypeId: 'srv-2',
    serviceName: 'Express',
    tariffPerKg: 20000,
    totalCost: 40000,
    pickupSlotId: 'slot-1',
    pickupDate: '2026-12-20',
    pickupTime: '09:00 - 12:00',
    status: 'DIKONFIRMASI',
    createdAt: new Date().toISOString(),
    history: [
      {
        id: 'hist-2',
        shipmentId: 'shp-2',
        status: 'MENUNGGU_KONFIRMASI',
        note: 'Pesanan dibuat',
        updatedBy: 'Budi Santoso',
        timestamp: new Date().toISOString()
      },
      {
        id: 'hist-3',
        shipmentId: 'shp-2',
        status: 'DIKONFIRMASI',
        note: 'Pesanan diverifikasi oleh Admin',
        updatedBy: 'Admin',
        timestamp: new Date().toISOString()
      }
    ]
  },
  {
    id: 'shp-3',
    trackingNumber: 'KK-20261220-0003',
    customerId: 'cust-2',
    customerName: 'Siti Rahma',
    senderName: 'Siti Rahma',
    senderPhone: '081987654321',
    originCity: 'Bandung',
    senderAddress: 'Jl. Asia Afrika No. 45',
    senderPostalCode: '40111',
    recipientName: 'Budi Santoso',
    recipientPhone: '081234567890',
    destinationCity: 'Jakarta',
    recipientAddress: 'Jl. Sudirman No. 10',
    recipientPostalCode: '12190',
    packageDescription: 'Kue Kering',
    actualWeight: 1.5,
    length: 25,
    width: 25,
    height: 10,
    volumetricWeight: 1.04,
    billedWeight: 1.5,
    serviceTypeId: 'srv-1',
    serviceName: 'Regular',
    tariffPerKg: 10000,
    totalCost: 15000,
    pickupSlotId: 'slot-2',
    pickupDate: '2026-12-20',
    pickupTime: '13:00 - 16:00',
    status: 'KURIR_DITUGASKAN',
    assignedCourierId: 'cour-1',
    assignedCourierName: 'Joko Kurir',
    createdAt: new Date().toISOString(),
    history: [
      {
        id: 'hist-4',
        shipmentId: 'shp-3',
        status: 'MENUNGGU_KONFIRMASI',
        note: 'Pesanan dibuat',
        updatedBy: 'Siti Rahma',
        timestamp: new Date().toISOString()
      },
      {
        id: 'hist-5',
        shipmentId: 'shp-3',
        status: 'DIKONFIRMASI',
        note: 'Diverifikasi Admin',
        updatedBy: 'Admin',
        timestamp: new Date().toISOString()
      },
      {
        id: 'hist-6',
        shipmentId: 'shp-3',
        status: 'KURIR_DITUGASKAN',
        note: 'Kurir Joko Kurir ditugaskan',
        updatedBy: 'Admin',
        timestamp: new Date().toISOString()
      }
    ]
  },
  {
    id: 'shp-4',
    trackingNumber: 'KK-20261220-0004',
    customerId: 'cust-1',
    customerName: 'Budi Santoso',
    senderName: 'Budi Santoso',
    senderPhone: '081234567890',
    originCity: 'Jakarta',
    senderAddress: 'Jl. Sudirman No. 10',
    senderPostalCode: '12190',
    recipientName: 'Dewi Lestari',
    recipientPhone: '087788990011',
    destinationCity: 'Surabaya',
    recipientAddress: 'Jl. Pemuda No. 50',
    recipientPostalCode: '60271',
    packageDescription: 'Elektronik Laptop',
    actualWeight: 3,
    length: 40,
    width: 30,
    height: 10,
    volumetricWeight: 2,
    billedWeight: 3,
    serviceTypeId: 'srv-1',
    serviceName: 'Regular',
    tariffPerKg: 25000,
    totalCost: 75000,
    pickupSlotId: 'slot-1',
    pickupDate: '2026-12-20',
    pickupTime: '09:00 - 12:00',
    status: 'DALAM_PENGIRIMAN',
    assignedCourierId: 'cour-1',
    assignedCourierName: 'Joko Kurir',
    createdAt: new Date().toISOString(),
    history: [
      {
        id: 'hist-7',
        shipmentId: 'shp-4',
        status: 'MENUNGGU_KONFIRMASI',
        note: 'Pesanan dibuat',
        updatedBy: 'Budi Santoso',
        timestamp: new Date().toISOString()
      },
      {
        id: 'hist-8',
        shipmentId: 'shp-4',
        status: 'DIKONFIRMASI',
        note: 'Diverifikasi',
        updatedBy: 'Admin',
        timestamp: new Date().toISOString()
      },
      {
        id: 'hist-9',
        shipmentId: 'shp-4',
        status: 'KURIR_DITUGASKAN',
        note: 'Ditugaskan ke Joko',
        updatedBy: 'Admin',
        timestamp: new Date().toISOString()
      },
      {
        id: 'hist-10',
        shipmentId: 'shp-4',
        status: 'DALAM_PENGIRIMAN',
        note: 'Paket sedang dikirim ke kota tujuan',
        updatedBy: 'Joko Kurir',
        timestamp: new Date().toISOString()
      }
    ]
  },
  {
    id: 'shp-5',
    trackingNumber: 'KK-20261220-0005',
    customerId: 'cust-2',
    customerName: 'Siti Rahma',
    senderName: 'Siti Rahma',
    senderPhone: '081987654321',
    originCity: 'Bandung',
    senderAddress: 'Jl. Asia Afrika No. 45',
    senderPostalCode: '40111',
    recipientName: 'Budi Santoso',
    recipientPhone: '081234567890',
    destinationCity: 'Jakarta',
    recipientAddress: 'Jl. Sudirman No. 10',
    recipientPostalCode: '12190',
    packageDescription: 'Buku Novel',
    actualWeight: 1,
    length: 20,
    width: 15,
    height: 3,
    volumetricWeight: 0.15,
    billedWeight: 1,
    serviceTypeId: 'srv-1',
    serviceName: 'Regular',
    tariffPerKg: 10000,
    totalCost: 10000,
    pickupSlotId: 'slot-1',
    pickupDate: '2026-12-20',
    pickupTime: '09:00 - 12:00',
    status: 'TERKIRIM',
    assignedCourierId: 'cour-1',
    assignedCourierName: 'Joko Kurir',
    createdAt: new Date().toISOString(),
    history: [
      {
        id: 'hist-11',
        shipmentId: 'shp-5',
        status: 'MENUNGGU_KONFIRMASI',
        note: 'Dibuat',
        updatedBy: 'Siti Rahma',
        timestamp: new Date().toISOString()
      },
      {
        id: 'hist-12',
        shipmentId: 'shp-5',
        status: 'TERKIRIM',
        note: 'Paket telah diterima dengan baik',
        updatedBy: 'Joko Kurir',
        timestamp: new Date().toISOString()
      }
    ],
    proof: {
      id: 'prf-1',
      shipmentId: 'shp-5',
      recipientName: 'Budi Santoso',
      notes: 'Diterima langsung di depan pintu',
      photoUri: 'https://via.placeholder.com/300',
      timestamp: new Date().toISOString()
    }
  }
];

export const mockDeletionRequests: AccountDeletionRequest[] = [
  {
    id: 'del-1',
    userId: 'cust-2',
    userName: 'Siti Rahma',
    reason: 'Sudah tidak aktif menggunakan aplikasi',
    status: 'PENDING',
    createdAt: new Date().toISOString()
  }
];
