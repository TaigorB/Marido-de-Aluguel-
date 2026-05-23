export type UserRole = "client" | "provider" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  phone: string;
  role: UserRole;
  address: string;
  isPremium: boolean;
  cashbackBalance: number;
}

export interface Category {
  id: string;
  name: string;
  label: string;
  iconName: string;
  description: string;
  averagePrice: number;
}

export interface Provider {
  id: string;
  name: string;
  avatar: string;
  category: string; // matches Category.id
  specialties: string[];
  rating: number;
  reviewsCount: number;
  isVerified: boolean;
  isPremium: boolean;
  completedJobs: number;
  phone: string;
  whatsapp: string;
  pricePerCall: number;
  active: boolean;
  bankName: string;
  bankAgency: string;
  bankAccount: string;
  pixKey: string;
  distanceKm: number;
  description: string;
}

export interface ServiceRequest {
  id: string;
  clientId: string;
  clientName: string;
  providerId?: string;
  providerName?: string;
  providerAvatar?: string;
  category: string;
  title: string;
  description: string;
  budget: number;
  scheduledFor?: string; // empty means prompt (emergência)
  status: "pending" | "matching" | "accepted" | "arriving" | "in_progress" | "completed" | "canceled";
  createdAt: string;
  address: string;
  paymentMethod: "pix" | "credit_card" | "wallet";
  isPaid: boolean;
  rated?: boolean;
  ratingStars?: number;
  ratingComment?: string;
  appFee: number; // comissão do marketplace (e.g. 15%)
  providerEarnings: number; // quanto o prestador ganha (85%)
  transactionId?: string;
  picsSent?: string[];
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  status: "sent" | "delivered" | "read";
  image?: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount: number; // valor fixo ou percentual
  type: "percent" | "fixed";
  minPurchase: number;
  description: string;
  expiresBy: string;
}

export interface SupportTicket {
  id: string;
  reporterName: string;
  reporterPhone: string;
  reportedName: string;
  reason: string;
  description: string;
  status: "open" | "resolved";
  createdAt: string;
}
