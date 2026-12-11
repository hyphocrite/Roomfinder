export type ListingStatus = "pending" | "approved" | "rejected" | "archived";
export type UserRole = "owner" | "admin";

export type Amenity = { id: number; name: string; icon: string };
export type Landmark = {
  id: number;
  name: string;
  short_name: string;
  lat: number;
  lng: number;
  is_default: boolean;
};

export type ListingImage = { id: string; path: string; position: number };

export type Listing = {
  id: string;
  owner_id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string;
  purok: string;
  street: string | null;
  landmark_note: string | null;
  lat: number;
  lng: number;
  price_min: number;
  price_max: number;
  room_types: string[];
  total_rooms: number | null;
  vacancies: number | null;
  gender_policy: "mixed" | "female" | "male";
  curfew: string | null;
  contact_name: string;
  contact_phone: string;
  contact_facebook: string | null;
  status: ListingStatus;
  rejection_reason: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
  amenities: Amenity[];
  images: ListingImage[];
};

export type Profile = {
  id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  is_verified: boolean;
  created_at: string;
};

export type Report = {
  id: string;
  boarding_house_id: string;
  reason: "outdated" | "wrong_location" | "wrong_price" | "fake" | "other";
  details: string | null;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
  resolved_at: string | null;
  listing?: { name: string; slug: string } | null;
};

export const ROOM_TYPES = ["Bedspace", "Single room", "Double room", "Studio"] as const;

export const REPORT_REASONS: Record<Report["reason"], string> = {
  outdated: "Information is outdated",
  wrong_location: "Wrong location",
  wrong_price: "Wrong price",
  fake: "Looks fake or doesn't exist",
  other: "Something else",
};

export const GENDER_LABEL: Record<Listing["gender_policy"], string> = {
  mixed: "Mixed",
  female: "Female only",
  male: "Male only",
};
