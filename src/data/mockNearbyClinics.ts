import type { Hospital } from '../context/HospitalContext';

export const MOCK_CLINICS: Hospital[] = [
  {
    id: 'mock-1',
    name: 'Happy Paws Veterinary Clinic',
    address: '123 Pet Lane, Animal Valley, NY 10001',
    rating: 4.8,
    distance: '0.5km',
    status: 'Open',
    phone: '(555) 123-4567',
    location: { lat: 40.7128, lng: -74.0060 },
    placeId: 'mock-place-1',
    category: 'hospital'
  },
  {
    id: 'mock-2',
    name: 'PetCare Animal Hospital',
    address: '456 Whiskers Blvd, Pet City, NY 10002',
    rating: 4.9,
    distance: '1.2km',
    status: 'Open',
    phone: '(555) 987-6543',
    location: { lat: 40.7138, lng: -74.0070 },
    placeId: 'mock-place-2',
    category: 'hospital'
  },
  {
    id: 'mock-3',
    name: 'PawLife Emergency Vet',
    address: '789 Urgent Care Way, Rescue Heights, NY 10003',
    rating: 4.7,
    distance: '2.5km',
    status: 'Emergency Only',
    phone: '(555) 000-9111',
    location: { lat: 40.7158, lng: -74.0090 },
    placeId: 'mock-place-3',
    category: 'hospital'
  },
  {
    id: 'mock-4',
    name: 'City Pet Pharmacy',
    address: '101 Health St, Wellness District, NY 10004',
    rating: 4.5,
    distance: '0.8km',
    status: 'Open',
    phone: '(555) 222-3333',
    location: { lat: 40.7118, lng: -74.0050 },
    placeId: 'mock-place-4',
    category: 'pharmacy'
  },
  {
    id: 'mock-5',
    name: 'Animal Wellness Center',
    address: '202 Holistic Ave, Green Meadow, NY 10005',
    rating: 4.6,
    distance: '3.1km',
    status: 'Open',
    phone: '(555) 444-5555',
    location: { lat: 40.7188, lng: -74.0120 },
    placeId: 'mock-place-5',
    category: 'hospital'
  },
  {
    id: 'mock-6',
    name: 'The Pet Pantry & Store',
    address: '303 Kibble Cir, Foodie Park, NY 10006',
    rating: 4.4,
    distance: '1.5km',
    status: 'Open',
    phone: '(555) 666-7777',
    location: { lat: 40.7148, lng: -74.0080 },
    placeId: 'mock-place-6',
    category: 'store'
  },
  {
    id: 'mock-7',
    name: 'Elite Vet Specialists',
    address: '404 Advanced Dr, Tech Hill, NY 10007',
    rating: 5.0,
    distance: '4.2km',
    status: 'Open',
    phone: '(555) 888-9999',
    location: { lat: 40.7208, lng: -74.0140 },
    placeId: 'mock-place-7',
    category: 'hospital'
  },
  {
    id: 'mock-8',
    name: 'Bark & Meow Supplies',
    address: '505 Toy Terrace, Playland, NY 10008',
    rating: 4.3,
    distance: '2.1km',
    status: 'Closed',
    phone: '(555) 111-2222',
    location: { lat: 40.7168, lng: -74.0100 },
    placeId: 'mock-place-8',
    category: 'store'
  },
  {
    id: 'mock-9',
    name: 'Neighborhood Vet Clinic',
    address: '606 Friendly Way, Community Square, NY 10009',
    rating: 4.7,
    distance: '0.9km',
    status: 'Open',
    phone: '(555) 333-4444',
    location: { lat: 40.7123, lng: -74.0055 },
    placeId: 'mock-place-9',
    category: 'hospital'
  },
  {
    id: 'mock-10',
    name: 'Pet Meds Express',
    address: '707 Rx Road, Fast Lane, NY 10010',
    rating: 4.2,
    distance: '5.5km',
    status: 'Open',
    phone: '(555) 555-6666',
    location: { lat: 40.7258, lng: -74.0190 },
    placeId: 'mock-place-10',
    category: 'pharmacy'
  },
  {
    id: 'mock-11',
    name: 'Tail Waggers Hospital',
    address: '808 Happy St, Joyville, NY 10011',
    rating: 4.8,
    distance: '1.8km',
    status: 'Open',
    phone: '(555) 777-8888',
    location: { lat: 40.7153, lng: -74.0085 },
    placeId: 'mock-place-11',
    category: 'hospital'
  },
  {
    id: 'mock-12',
    name: 'Pet Superstore',
    address: '909 Mega Mall, Commerce City, NY 10012',
    rating: 4.1,
    distance: '6.2km',
    status: 'Open',
    phone: '(555) 999-0000',
    location: { lat: 40.7288, lng: -74.0220 },
    placeId: 'mock-place-12',
    category: 'store'
  }
];
