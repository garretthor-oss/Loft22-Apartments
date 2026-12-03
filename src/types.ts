export interface DoorUnit {
  id: string;
  floor: 'upstairs' | 'downstairs';
  available: boolean;
  floorLabel: string;
  perk: string;
}

export type RoomCategory = 'living' | 'bedrooms' | 'bathroom';

export interface RoomPhoto {
  id: string;
  fileId: string;
  category: RoomCategory;
  badge: string;
  title: string;
  desc: string;
  imgUrl: string;
  fallbackUrl: string;
  fallbackKind: 'kitchen' | 'living' | 'primary-bed' | 'secondary-bed' | 'bathroom';
}

export type ApplicationStatus = 'new' | 'reviewing' | 'approved' | 'declined';
export type DeliveryStatus =
  | 'sent_smtp'
  | 'sent_resend'
  | 'relayed_formsubmit'
  | 'needs_activation'
  | 'saved_only';

export interface RentalApplication {
  id: string;
  createdAt: string;
  status: ApplicationStatus;
  deliveryStatus: DeliveryStatus;
  deliveryNote: string;
  selectedUnit: string;
  floorLabel: string;
  primaryApplicantName: string;
  primaryApplicantAge: number;
  emailAddress: string;
  phoneNumber: string;
  desiredMoveInDate: string;
  numberOfOccupants: string;
  allOccupantsNamesAndAges: string;
  monthlyHouseholdIncome: string;
  employerOccupation: string;
  additionalNotes: string;
}

export interface ApplicationSubmissionResponse {
  ok: boolean;
  applicationId: string;
  deliveryStatus: DeliveryStatus;
  deliveryNote: string;
  leasingEmail: string;
  summary: string;
  gmailUrl: string;
}

export interface AdminStatus {
  envConfigured: boolean;
  hasClaimedPasscode: boolean;
  needsSetup: boolean;
  emailTransport: 'smtp' | 'resend' | 'relay';
  leasingEmail: string;
}
