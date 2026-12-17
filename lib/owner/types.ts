export type SubmitterRole =
    | 'Owner'
    | 'Rector'
    | 'Manager'
    | 'Authorized Representative';

export type PreferredContact = 'Email' | 'Phone' | 'WhatsApp';

export type ApplicationStatus =
    | 'Pending Review'
    | 'Info Requested'
    | 'Approved'
    | 'Rejected'
    | 'Withdrawn';

export type AdvertisingStatus =
    | 'Not Requested'
    | 'Pending Review'
    | 'Awaiting Payment'
    | 'Payment Pending Verification'
    | 'Approved'
    | 'Rejected'
    | 'Active'
    | 'Completed'
    | 'Cancelled';

export type PaymentStatus =
    | 'Not Applicable'
    | 'Not Paid'
    | 'Pending'
    | 'Paid'
    | 'Failed'
    | 'Refunded';

export type PromotionStatus =
    | 'Pending Review'
    | 'Awaiting Payment'
    | 'Payment Pending Verification'
    | 'Approved'
    | 'Rejected'
    | 'Active'
    | 'Paused'
    | 'Completed'
    | 'Cancelled';

export type PlacementKey =
    | 'homepage_featured'
    | 'city_featured'
    | 'search_sponsored';

export interface HostelSubmission {
    id: string;
    ownerId: string;
    referenceId: string;

    contactName: string;
    contactEmail: string;
    contactPhone: string;
    submitterRole: SubmitterRole;
    preferredContact: PreferredContact;

    hostelName: string;
    city: string;
    area?: string;
    address?: string;
    googleMapsUrl?: string;
    latitude?: number;
    longitude?: number;
    hostelPhone?: string;
    website?: string;
    gender: string;
    roomType?: string;
    monthlyRent?: number;
    securityDeposit?: number;
    availability: string;
    description?: string;

    food: boolean;
    wifi: boolean;
    laundry: boolean;
    ac: boolean;
    parking: boolean;
    cctv: boolean;
    security24x7: boolean;
    studyRoom: boolean;

    images: string[];

    selectedPlan: 'free' | 'premium';
    requestedPlacements: PlacementKey[];

    applicationStatus: ApplicationStatus;
    advertisingStatus: AdvertisingStatus;
    paymentStatus: PaymentStatus;
    paymentReference?: string;

    adminNotes?: string;
    reviewedBy?: string;
    reviewedAt?: string;
    approvedHostelId?: string;

    createdAt: string;
    updatedAt: string;
}

export interface SubmissionInput {
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    submitterRole: SubmitterRole;
    preferredContact: PreferredContact;

    hostelName: string;
    city: string;
    area?: string;
    address?: string;
    googleMapsUrl?: string;
    latitude?: number;
    longitude?: number;
    hostelPhone?: string;
    website?: string;
    gender: string;
    roomType?: string;
    monthlyRent?: number;
    securityDeposit?: number;
    availability: string;
    description?: string;

    food: boolean;
    wifi: boolean;
    laundry: boolean;
    ac: boolean;
    parking: boolean;
    cctv: boolean;
    security24x7: boolean;
    studyRoom: boolean;

    images: string[];

    selectedPlan: 'free' | 'premium';
    requestedPlacements: PlacementKey[];
}

export interface PromotionRequest {
    id: string;
    hostelId: string;
    ownerId: string;
    submissionId?: string;

    requestedPlacements: PlacementKey[];
    requestedDurationDays?: number;

    status: PromotionStatus;
    paymentStatus: PaymentStatus;
    paymentReference?: string;
    priceAmount?: number;
    currency: string;

    approvedPlacements: PlacementKey[];
    approvedStart?: string;
    approvedEnd?: string;

    adminNotes?: string;
    approvedBy?: string;

    createdAt: string;
    updatedAt: string;
}

export interface AdvertisingSettings {
    premiumPriceInr?: number;
    defaultDurationDays: number;
    placementsAvailable: PlacementKey[];
    termsText?: string;
    refundPolicyText?: string;
    updatedAt: string;
}