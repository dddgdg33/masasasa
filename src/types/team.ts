import { Notification, PerformanceNoteType } from './common';
import type { Client } from './clients';
import type { Profile } from './profile';
import type { Project } from './projects';

export interface PerformanceNote {
  id: string;
  date: string;
  note: string;
  type: PerformanceNoteType;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  standardFee: number;
  noRek?: string;
  bankName?: string;
  specialization?: string;
  location?: string;
  emergencyContact?: string;
  rating: number;
  performanceNotes: PerformanceNote[];
  portalAccessId: string;
  category: 'Tim' | 'Vendor';
  createdAt?: string;
  updatedAt?: string;
}

export interface AssignedTeamMember {
  id?: string;
  memberId: string;
  name: string;
  role: string;
  fee: number;
  subJob?: string;
}

export interface TeamProjectPayment {
  id: string;
  projectId: string;
  teamMemberName: string;
  teamMemberId: string;
  role?: string;
  date: string;
  status: 'Paid' | 'Unpaid';
  fee: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TeamPaymentRecord {
  id: string;
  recordNumber: string;
  teamMemberId: string;
  date: string;
  projectPaymentIds: string[];
  totalAmount: number;
  vendorSignature?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FreelancerFeedback {
  id: string;
  freelancerId: string;
  teamMemberName: string;
  date: string;
  message: string;
}

export interface FreelancerPortalProps {
  accessId: string;
  teamMembers: TeamMember[];
  clients?: Client[];
  projects: Project[];
  teamProjectPayments: TeamProjectPayment[];
  teamPaymentRecords: TeamPaymentRecord[];
  showNotification: (message: string) => void;
  userProfile: Profile;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
}
