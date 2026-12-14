export type PageKey =
  | "Landing"
  | "Book a Stay"
  | "Dashboard"
  | "Reservations"
  | "Rooms"
  | "Guests"
  | "Housekeeping"
  | "Payments"
  | "Reports";

export type BookingStatus = "Confirmed" | "Checked in" | "Checked out" | "Cancelled";
export type RoomStatus = "Available" | "Occupied" | "Reserved" | "Cleaning" | "Maintenance";
export type StaffRole = "staff" | "manager" | "admin";

export type AdminUserAccount = {
  email: string;
  role: StaffRole;
  createdAt: string;
};

export type PropertyInfo = {
  id: string;
  name: string;
  location: string;
  totalRooms: number;
  tagline: string;
};

export type Reservation = {
  id: string;
  guest: string;
  email: string;
  phone?: string;
  room: string;
  type: string;
  checkIn: string;
  checkOut: string;
  stay: string;
  nights: number;
  guests: number;
  amountNum: number;
  amount: string;
  status: BookingStatus;
  arrival: string;
  source: "Direct booking" | "Booking.com" | "Agoda" | "Corporate";
  vip?: boolean;
  notes?: string;
};

export type RoomItem = {
  number: string;
  floor: string;
  name: string;
  rateNum: number;
  rate: string;
  size: string;
  bed: string;
  view: string;
  maxGuests: number;
  guests: string;
  status: RoomStatus;
  photo: string;
  description: string;
  perks: string[];
};

export type GuestProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  lastReservation: string;
  stays: number;
  lifetimeValue: string;
  lastVisit: string;
  tier: "Platinum" | "Gold" | "Member";
  preferences: string;
};

export type HousekeepingTask = {
  id: string;
  room: string;
  name: string;
  task: string;
  assigned: string;
  time: string;
  priority: "High" | "Normal" | "Attention";
  done: boolean;
};

export type PaymentRecord = {
  id: string;
  guest: string;
  description: string;
  amountNum: number;
  amount: string;
  method: "Card · Visa" | "Card · Mastercard" | "Bank transfer" | "QRIS" | "Cash";
  status: "Paid" | "Pending";
  timestamp: string;
};

export type ActivityItem = {
  id: string;
  initials: string;
  tone: "wine" | "gold" | "green";
  actor: string;
  action: string;
  time: string;
  tag: string;
};

export type NotificationItem = {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
};

export const properties: PropertyInfo[] = [
  {
    id: "jakarta",
    name: "Cortevas Jakarta",
    location: "Sudirman CBD · 50 Suites",
    totalRooms: 50,
    tagline: "Urban heritage sanctuary in the heart of South Jakarta.",
  },
  {
    id: "ubud",
    name: "Cortevas Ubud",
    location: "Gianyar Valley · 34 Villas",
    totalRooms: 34,
    tagline: "Lush river-ridge villas framed by mist and hand-carved teak.",
  },
  {
    id: "seminyak",
    name: "Cortevas Seminyak",
    location: "Petitenget Coast · 42 Suites",
    totalRooms: 42,
    tagline: "Sun-drenched oceanfront suites steps from golden twilight.",
  },
];

export function formatIDRShort(amount: number): string {
  const millions = amount / 1_000_000;
  return `IDR ${millions.toFixed(1)}M`;
}

export function formatIDRFull(amount: number): string {
  return `IDR ${amount.toLocaleString("en-US")}`;
}

export function formatStayRange(checkIn: string, checkOut: string): { stay: string; nights: number } {
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { stay: "Dec 3 – Dec 6, 2026", nights: 3 };
  }
  const diffDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
  return {
    stay: `${fmt.format(start)} – ${fmt.format(end)}, ${end.getFullYear()}`,
    nights: diffDays,
  };
}

let seqCounter = 100;
export function nextCode(prefix: string, base = 2850): string {
  seqCounter += 1;
  return `${prefix}-${base + seqCounter}`;
}

export const initialReservations: Reservation[] = [
  {
    id: "CV-2841",
    guest: "Nadia Putri",
    email: "nadia.putri@email.com",
    phone: "+62 812-8840-2100",
    room: "402",
    type: "Executive Suite",
    checkIn: "2026-12-03",
    checkOut: "2026-12-06",
    stay: "Dec 3 – Dec 6, 2026",
    nights: 3,
    guests: 2,
    amountNum: 18_900_000,
    amount: "IDR 18.9M",
    status: "Confirmed",
    arrival: "10:30 AM",
    source: "Direct booking",
    vip: true,
    notes: "Prefers high-floor quiet wing & chamomile tea service on arrival.",
  },
  {
    id: "CV-2839",
    guest: "Michael Tan",
    email: "michael.tan@email.com",
    phone: "+62 811-2349-908",
    room: "305",
    type: "Grand Deluxe",
    checkIn: "2026-12-03",
    checkOut: "2026-12-05",
    stay: "Dec 3 – Dec 5, 2026",
    nights: 2,
    guests: 1,
    amountNum: 8_400_000,
    amount: "IDR 8.4M",
    status: "Confirmed",
    arrival: "11:00 AM",
    source: "Corporate",
    notes: "Early airport transfer requested from Soekarno-Hatta Terminal 3.",
  },
  {
    id: "CV-2837",
    guest: "Siti Rahmawati",
    email: "siti.r@email.com",
    phone: "+62 813-7701-5521",
    room: "218",
    type: "Deluxe Room",
    checkIn: "2026-12-03",
    checkOut: "2026-12-07",
    stay: "Dec 3 – Dec 7, 2026",
    nights: 4,
    guests: 2,
    amountNum: 12_800_000,
    amount: "IDR 12.8M",
    status: "Confirmed",
    arrival: "12:15 PM",
    source: "Booking.com",
    vip: true,
    notes: "Celebrating 5th anniversary — complimentary rose petal setup.",
  },
  {
    id: "CV-2833",
    guest: "Daniel Wijaya",
    email: "daniel.w@email.com",
    phone: "+62 818-9920-4410",
    room: "801",
    type: "Presidential Suite",
    checkIn: "2026-12-03",
    checkOut: "2026-12-08",
    stay: "Dec 3 – Dec 8, 2026",
    nights: 5,
    guests: 3,
    amountNum: 70_000_000,
    amount: "IDR 70.0M",
    status: "Confirmed",
    arrival: "02:00 PM",
    source: "Direct booking",
    vip: true,
    notes: "Private butler welcome & evening dining reservation at Soraia.",
  },
  {
    id: "CV-2828",
    guest: "Grace Lim",
    email: "grace.lim@email.com",
    phone: "+65 9182 4401",
    room: "605",
    type: "Junior Suite",
    checkIn: "2026-12-02",
    checkOut: "2026-12-04",
    stay: "Dec 2 – Dec 4, 2026",
    nights: 2,
    guests: 2,
    amountNum: 11_000_000,
    amount: "IDR 11.0M",
    status: "Checked in",
    arrival: "Yesterday",
    source: "Agoda",
  },
  {
    id: "CV-2825",
    guest: "Arif Setiawan",
    email: "arif.s@email.com",
    phone: "+62 812-3004-8122",
    room: "406",
    type: "Grand Deluxe",
    checkIn: "2026-12-01",
    checkOut: "2026-12-03",
    stay: "Dec 1 – Dec 3, 2026",
    nights: 2,
    guests: 2,
    amountNum: 8_400_000,
    amount: "IDR 8.4M",
    status: "Checked out",
    arrival: "Yesterday",
    source: "Direct booking",
  },
];

export const initialRooms: RoomItem[] = [
  {
    number: "301",
    floor: "Floor 3",
    name: "Deluxe Room",
    rateNum: 3_200_000,
    rate: "IDR 3.2M",
    size: "42 m²",
    bed: "King Bed",
    view: "Garden View",
    maxGuests: 2,
    guests: "2 Guests",
    status: "Available",
    photo: "/cortevas_room_deluxe_960x540.jpeg",
    description:
      "Warm teak accents, hand-woven Indonesian textiles, and serene views overlooking the courtyard tropical garden.",
    perks: ["Breakfast for 2", "Rain Shower", "Nespresso Bar", "High-Speed Wi-Fi"],
  },
  {
    number: "402",
    floor: "Floor 4",
    name: "Executive Suite",
    rateNum: 6_300_000,
    rate: "IDR 6.3M",
    size: "68 m²",
    bed: "King + Lounge",
    view: "City Skyline",
    maxGuests: 3,
    guests: "3 Guests",
    status: "Occupied",
    photo: "/cortevas_room_executive_suite_960x540.jpeg",
    description:
      "Expansive corner suite with separate living parlor, marble soaking tub, and executive lounge privileges.",
    perks: ["Executive Lounge", "Soaking Tub", "Evening Canapés", "Late Check-out"],
  },
  {
    number: "801",
    floor: "Floor 8",
    name: "Presidential Suite",
    rateNum: 14_000_000,
    rate: "IDR 14.0M",
    size: "120 m²",
    bed: "2 King Suites",
    view: "Pool Terrace",
    maxGuests: 4,
    guests: "4 Guests",
    status: "Reserved",
    photo: "/cortevas_room_presidential_suite_960x540.jpeg",
    description:
      "Our flagship penthouse residence featuring private terrace dining, dedicated butler service, and panoramic skyline vistas.",
    perks: ["24/7 Private Butler", "Airport Chauffeur", "Private Terrace", "Spa Credit"],
  },
  {
    number: "305",
    floor: "Floor 3",
    name: "Grand Deluxe",
    rateNum: 4_200_000,
    rate: "IDR 4.2M",
    size: "48 m²",
    bed: "King / Twin",
    view: "Pool View",
    maxGuests: 2,
    guests: "2 Guests",
    status: "Cleaning",
    photo: "/cortevas_room_deluxe_960x540.jpeg",
    description:
      "Sunlit pool-facing room designed with bespoke brass fixtures, ergonomic daybed, and artisanal bath amenities.",
    perks: ["Breakfast for 2", "Pool Terrace View", "Welcome Jamu", "Smart TV"],
  },
  {
    number: "605",
    floor: "Floor 6",
    name: "Junior Suite",
    rateNum: 5_500_000,
    rate: "IDR 5.5M",
    size: "54 m²",
    bed: "King Bed",
    view: "City View",
    maxGuests: 2,
    guests: "2 Guests",
    status: "Occupied",
    photo: "/cortevas_room_junior_suite_960x540.jpeg",
    description:
      "Thoughtfully zoned open-plan suite with curated artwork, plush seating lounge, and golden-hour city views.",
    perks: ["Breakfast for 2", "Lounge Seating", "Welcome Wine", "Turndown Service"],
  },
  {
    number: "406",
    floor: "Floor 4",
    name: "Grand Deluxe",
    rateNum: 4_200_000,
    rate: "IDR 4.2M",
    size: "48 m²",
    bed: "King Bed",
    view: "Garden View",
    maxGuests: 2,
    guests: "2 Guests",
    status: "Maintenance",
    photo: "/cortevas_room_deluxe_960x540.jpeg",
    description:
      "Quiet garden-wing sanctuary ideal for restorative business or weekend retreats.",
    perks: ["Breakfast for 2", "Garden Balcony", "Pillow Menu", "High-Speed Wi-Fi"],
  },
  {
    number: "608",
    floor: "Floor 6",
    name: "Junior Suite",
    rateNum: 5_500_000,
    rate: "IDR 5.5M",
    size: "54 m²",
    bed: "King Bed",
    view: "City Skyline",
    maxGuests: 3,
    guests: "3 Guests",
    status: "Available",
    photo: "/cortevas_room_junior_suite_960x540.jpeg",
    description:
      "Elevated sixth-floor suite offering floor-to-ceiling twilight views, spacious work alcove, and artisan tea bar.",
    perks: ["Breakfast for 2", "Bathtub", "Evening Turndown", "Fitness & Spa"],
  },
  {
    number: "502",
    floor: "Floor 5",
    name: "Executive Suite",
    rateNum: 6_300_000,
    rate: "IDR 6.3M",
    size: "68 m²",
    bed: "King + Lounge",
    view: "Pool Terrace",
    maxGuests: 3,
    guests: "3 Guests",
    status: "Available",
    photo: "/cortevas_room_executive_suite_960x540.jpeg",
    description:
      "Refined residential suite with private dining nook, walk-in dressing closet, and curated Nusantara minibar.",
    perks: ["Executive Lounge", "Private Bar", "Late Check-out", "Spa Access"],
  },
];

export const initialGuests: GuestProfile[] = [
  {
    id: "G-101",
    name: "Nadia Putri",
    email: "nadia.putri@email.com",
    phone: "+62 812-8840-2100",
    lastReservation: "CV-2841",
    stays: 3,
    lifetimeValue: "IDR 32.4M",
    lastVisit: "Dec 3, 2026",
    tier: "Gold",
    preferences: "High floor, extra feather pillows, chamomile tea before sleep.",
  },
  {
    id: "G-102",
    name: "Michael Tan",
    email: "michael.tan@email.com",
    phone: "+62 811-2349-908",
    lastReservation: "CV-2839",
    stays: 1,
    lifetimeValue: "IDR 8.4M",
    lastVisit: "Dec 3, 2026",
    tier: "Member",
    preferences: "Quiet desk area, early breakfast box at 06:30 AM.",
  },
  {
    id: "G-103",
    name: "Siti Rahmawati",
    email: "siti.r@email.com",
    phone: "+62 813-7701-5521",
    lastReservation: "CV-2837",
    stays: 5,
    lifetimeValue: "IDR 46.2M",
    lastVisit: "Dec 3, 2026",
    tier: "Platinum",
    preferences: "Garden view, lactose-free milk, anniversary flower arrangement.",
  },
  {
    id: "G-104",
    name: "Daniel Wijaya",
    email: "daniel.w@email.com",
    phone: "+62 818-9920-4410",
    lastReservation: "CV-2833",
    stays: 2,
    lifetimeValue: "IDR 70.0M",
    lastVisit: "Dec 3, 2026",
    tier: "Platinum",
    preferences: "Private chauffeur pickup, sparkling water, butler check-in in suite.",
  },
  {
    id: "G-105",
    name: "Grace Lim",
    email: "grace.lim@email.com",
    phone: "+65 9182 4401",
    lastReservation: "CV-2828",
    stays: 7,
    lifetimeValue: "IDR 58.2M",
    lastVisit: "Dec 2, 2026",
    tier: "Platinum",
    preferences: "Late 2 PM check-out when available, poolside cabana reservation.",
  },
];

export const initialTasks: HousekeepingTask[] = [
  {
    id: "HK-01",
    room: "305",
    name: "Grand Deluxe",
    task: "Full room turnover & sanitization",
    assigned: "Maya S.",
    time: "Due 10:45 AM",
    priority: "High",
    done: false,
  },
  {
    id: "HK-02",
    room: "218",
    name: "Deluxe Room",
    task: "Anniversary floral & turndown setup",
    assigned: "Lina P.",
    time: "Due 11:15 AM",
    priority: "Normal",
    done: false,
  },
  {
    id: "HK-03",
    room: "406",
    name: "Grand Deluxe",
    task: "Smart thermostat & AC calibration",
    assigned: "Budi K.",
    time: "Due 12:00 PM",
    priority: "Attention",
    done: false,
  },
  {
    id: "HK-04",
    room: "512",
    name: "Deluxe Room",
    task: "Deep refresh & linen replacement",
    assigned: "Sari W.",
    time: "Due 01:30 PM",
    priority: "Normal",
    done: true,
  },
];

export const initialPayments: PaymentRecord[] = [
  {
    id: "TX-9134",
    guest: "Nadia Putri",
    description: "Room 402 · 3 nights",
    amountNum: 18_900_000,
    amount: "IDR 18,900,000",
    method: "Card · Visa",
    status: "Paid",
    timestamp: "Dec 3, 2026 · 09:42 AM",
  },
  {
    id: "TX-9132",
    guest: "Michael Tan",
    description: "Room 305 · 2 nights",
    amountNum: 8_400_000,
    amount: "IDR 8,400,000",
    method: "Bank transfer",
    status: "Paid",
    timestamp: "Dec 3, 2026 · 09:15 AM",
  },
  {
    id: "TX-9128",
    guest: "Daniel Wijaya",
    description: "Room 801 · 5 nights",
    amountNum: 70_000_000,
    amount: "IDR 70,000,000",
    method: "Card · Mastercard",
    status: "Pending",
    timestamp: "Dec 3, 2026 · 08:50 AM",
  },
  {
    id: "TX-9123",
    guest: "Grace Lim",
    description: "Room 605 · 2 nights",
    amountNum: 11_000_000,
    amount: "IDR 11,000,000",
    method: "QRIS",
    status: "Paid",
    timestamp: "Dec 2, 2026 · 04:18 PM",
  },
];

export const initialActivities: ActivityItem[] = [
  {
    id: "ACT-1",
    initials: "RA",
    tone: "wine",
    actor: "Rania Adinata",
    action: "prepared welcome amenity for Nadia Putri in Room 402",
    time: "12 minutes ago",
    tag: "VIP PREP",
  },
  {
    id: "ACT-2",
    initials: "MS",
    tone: "gold",
    actor: "Maya S.",
    action: "started priority turnover for Grand Deluxe 305",
    time: "28 minutes ago",
    tag: "HOUSEKEEPING",
  },
  {
    id: "ACT-3",
    initials: "GL",
    tone: "green",
    actor: "Grace Lim",
    action: "settled folio TX-9123 (IDR 11.0M) via QRIS",
    time: "1 hour ago",
    tag: "PAYMENT",
  },
];

export const initialNotifications: NotificationItem[] = [
  {
    id: "N-1",
    title: "VIP Arrival in 45 mins",
    detail: "Nadia Putri (Executive Suite 402) arrives at 10:30 AM.",
    time: "Just now",
    unread: true,
  },
  {
    id: "N-2",
    title: "Housekeeping Priority",
    detail: "Room 305 turnover due by 10:45 AM for Michael Tan.",
    time: "18m ago",
    unread: true,
  },
  {
    id: "N-3",
    title: "Direct Website Booking",
    detail: "Presidential Suite 801 confirmed for Daniel Wijaya (5 nights).",
    time: "1h ago",
    unread: false,
  },
];
