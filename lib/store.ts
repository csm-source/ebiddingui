import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Role = 
  | 'super-admin'
  | 'admin'
  | 'procurement-officer'
  | 'procurement-manager'
  | 'tec-member'
  | 'tec-chairperson'
  | 'approval-committee'
  | 'finance'
  | 'finance-director'
  | 'vendor'
  | 'ceo'
  | 'legal'
  | 'audit'
  | 'department-head'
  | 'compliance-officer'
  | 'registry'
  | 'contract-manager'
  | 'appeals-officer'

export type VendorStatus = 'pending' | 'active' | 'suspended' | 'debarred' | 'under-investigation'

export type DebarmentStage = 'none' | 'investigation' | 'pending-approval' | 'suspended' | 'debarred' | 'reinstated'

export type TenderStatus = 
  | 'draft'
  | 'under-review'
  | 'approved'
  | 'published'
  | 'closed'
  | 'bid-opening-technical'
  | 'technical-evaluation'
  | 'bid-opening-financial'
  | 'under-evaluation'
  | 'award-pending'
  | 'awarded'
  | 'archived'
  | 'cancelled'

export type BidStatus = 'submitted' | 'technical-opened' | 'technical-scored' | 'financial-opened' | 'evaluated' | 'awarded' | 'rejected'

export type ApprovalTier = 'tier-3' | 'tier-2' | 'tier-1'

export interface Vendor {
  id: string
  companyName: string
  registrationNumber: string
  email: string
  phone: string
  address: string
  category: string
  status: VendorStatus
  debarmentStage: DebarmentStage
  documents: {
    name: string
    expiryDate: string
    status: 'valid' | 'expiring' | 'expired'
  }[]
  createdAt: string
  debarmentReason?: string
  debarmentDate?: string
  investigationStartDate?: string
  investigationReason?: string
  debarmentHistory: DebarmentRecord[]
}

export interface DebarmentRecord {
  id: string
  action: 'investigation-started' | 'investigation-completed' | 'suspended' | 'debarred' | 'reinstated' | 'appeal-filed' | 'appeal-resolved'
  reason: string
  performedBy: string
  performedAt: string
  notes?: string
}

export interface TECMember {
  id: string
  name: string
  role: 'member' | 'chairperson'
}

export interface ApprovalMember {
  id: string
  name: string
}

export interface ChecklistItem {
  item: string
  completed: boolean
  requiredForPublish: boolean
  completedBy?: string
  completedAt?: string
}

export interface Tender {
  id: string
  title: string
  description: string
  category: string
  estimatedValue: number
  status: TenderStatus
  publishDate?: string
  closingDate?: string
  tecPanel: TECMember[]
  approvalCommittee: ApprovalMember[]
  checklist: ChecklistItem[]
  createdAt: string
  createdBy: string
  bids: Bid[]
  technicalWeight: number
  priceWeight: number
  awardedVendorId?: string
  technicalOpenedAt?: string
  technicalOpenedBy?: string
  financialOpenedAt?: string
  financialOpenedBy?: string
  chairSubmittedAt?: string
  minimumTechnicalScore: number
}

export interface Bid {
  id: string
  tenderId: string
  vendorId: string
  vendorName: string
  technicalDocument?: string
  priceDocument?: string
  priceAmount?: number
  submittedAt: string
  status: BidStatus
  technicalScores: {
    memberId: string
    memberName: string
    score: number
    comments: string
    submittedAt?: string
  }[]
  finalTechnicalScore?: number
  priceScore?: number
  finalScore?: number
  otpVerified: boolean
  technicalOpenedAt?: string
  financialOpenedAt?: string
  passedTechnical?: boolean
  ranking?: number
}

export interface Approval {
  id: string
  tenderId: string
  tenderTitle: string
  tier: ApprovalTier
  value: number
  status: 'pending' | 'approved' | 'rejected' | 're-evaluate'
  requiredQuorum: number
  currentVotes: {
    memberId: string
    memberName: string
    vote: 'approve' | 'reject' | 're-evaluate'
    justification: string
    votedAt: string
  }[]
  createdAt: string
}

export interface Notification {
  id: string
  type: 'tender' | 'bid' | 'otp' | 'award' | 'refund' | 'approval' | 'vendor' | 'debarment'
  title: string
  message: string
  read: boolean
  createdAt: string
  link?: string
}

export interface PreBidQuery {
  id: string
  tenderId: string
  vendorId: string
  vendorName: string
  question: string
  response?: string
  type?: 'clarification' | 'amendment'
  createdAt: string
  respondedAt?: string
}

export interface OTPRecord {
  id: string
  userId: string
  action: 'bid-submission' | 'tender-publish' | 'contract-award' | 'debarment' | 'emergency-procurement'
  referenceId: string
  code: string
  expiresAt: string
  verified: boolean
  createdAt: string
}

interface AppState {
  // Current user
  currentRole: Role
  currentUserId: string
  currentUserName: string
  setCurrentRole: (role: Role) => void
  
  // Vendors
  vendors: Vendor[]
  addVendor: (vendor: Vendor) => void
  updateVendor: (id: string, updates: Partial<Vendor>) => void
  
  // Tenders
  tenders: Tender[]
  addTender: (tender: Tender) => void
  updateTender: (id: string, updates: Partial<Tender>) => void
  
  // Bids (top-level for easier access)
  bids: Bid[]
  addBid: (bid: Bid) => void
  updateBid: (id: string, updates: Partial<Bid>) => void
  
  // Approvals
  approvals: Approval[]
  addApproval: (approval: Approval) => void
  updateApproval: (id: string, updates: Partial<Approval>) => void
  
  // Notifications
  notifications: Notification[]
  addNotification: (notification: Notification) => void
  markNotificationRead: (id: string) => void
  
  // Pre-bid queries
  preBidQueries: PreBidQuery[]
  addPreBidQuery: (query: PreBidQuery) => void
  updatePreBidQuery: (id: string, updates: Partial<PreBidQuery>) => void
  
  // OTP
  otpRecords: OTPRecord[]
  generateOTP: (userId: string, action: OTPRecord['action'], referenceId: string) => string
  verifyOTP: (userId: string, code: string) => boolean
}

// Pre-procurement checklist template
export const defaultChecklistItems: ChecklistItem[] = [
  { item: 'Budget approval obtained from Finance', completed: false, requiredForPublish: true },
  { item: 'Technical specifications finalized and reviewed', completed: false, requiredForPublish: true },
  { item: 'Legal review and compliance check completed', completed: false, requiredForPublish: true },
  { item: 'Risk assessment and mitigation plan documented', completed: false, requiredForPublish: true },
  { item: 'Market analysis and price benchmarking conducted', completed: false, requiredForPublish: true },
  { item: 'Procurement method justification documented', completed: false, requiredForPublish: true },
  { item: 'Evaluation criteria and weightings approved', completed: false, requiredForPublish: true },
  { item: 'TEC panel members conflict of interest declared', completed: false, requiredForPublish: true },
  { item: 'Environmental and social impact assessment (if applicable)', completed: false, requiredForPublish: false },
  { item: 'Insurance and bonding requirements defined', completed: false, requiredForPublish: false },
]

// Initial dummy data
const initialVendors: Vendor[] = [
  {
    id: 'v1',
    companyName: 'Lanka Petroleum Supplies Ltd',
    registrationNumber: 'PV123456',
    email: 'contact@lankapetro.lk',
    phone: '+94 11 2345678',
    address: '123 Galle Road, Colombo 03',
    category: 'Fuel & Lubricants',
    status: 'active',
    debarmentStage: 'none',
    documents: [
      { name: 'Business Registration', expiryDate: '2025-12-31', status: 'valid' },
      { name: 'Tax Clearance', expiryDate: '2024-06-15', status: 'expiring' },
      { name: 'Insurance Certificate', expiryDate: '2025-08-20', status: 'valid' },
    ],
    createdAt: '2024-01-15T10:00:00Z',
    debarmentHistory: [],
  },
  {
    id: 'v2',
    companyName: 'Ceylon Energy Solutions',
    registrationNumber: 'PV789012',
    email: 'info@ceylonergy.lk',
    phone: '+94 11 9876543',
    address: '456 Union Place, Colombo 02',
    category: 'Equipment & Machinery',
    status: 'active',
    debarmentStage: 'none',
    documents: [
      { name: 'Business Registration', expiryDate: '2025-10-15', status: 'valid' },
      { name: 'Tax Clearance', expiryDate: '2025-03-30', status: 'valid' },
      { name: 'Insurance Certificate', expiryDate: '2024-02-01', status: 'expired' },
    ],
    createdAt: '2024-02-20T14:30:00Z',
    debarmentHistory: [],
  },
  {
    id: 'v3',
    companyName: 'Island Logistics Partners',
    registrationNumber: 'PV345678',
    email: 'ops@islandlogistics.lk',
    phone: '+94 11 5556677',
    address: '789 Marine Drive, Colombo 04',
    category: 'Transportation & Logistics',
    status: 'pending',
    debarmentStage: 'none',
    documents: [
      { name: 'Business Registration', expiryDate: '2026-01-01', status: 'valid' },
      { name: 'Tax Clearance', expiryDate: '2025-07-15', status: 'valid' },
    ],
    createdAt: '2024-03-05T09:15:00Z',
    debarmentHistory: [],
  },
  {
    id: 'v4',
    companyName: 'Tropical Oil Trading',
    registrationNumber: 'PV901234',
    email: 'sales@tropicaloil.lk',
    phone: '+94 11 4443322',
    address: '321 Baseline Road, Colombo 09',
    category: 'Fuel & Lubricants',
    status: 'under-investigation',
    debarmentStage: 'investigation',
    documents: [
      { name: 'Business Registration', expiryDate: '2025-05-20', status: 'valid' },
      { name: 'Tax Clearance', expiryDate: '2024-01-01', status: 'expired' },
    ],
    createdAt: '2023-11-10T16:45:00Z',
    investigationStartDate: '2024-02-10T00:00:00Z',
    investigationReason: 'Suspected collusion in tender T-2024-003',
    debarmentHistory: [
      {
        id: 'd1',
        action: 'investigation-started',
        reason: 'Suspected collusion in tender T-2024-003',
        performedBy: 'Compliance Officer',
        performedAt: '2024-02-10T00:00:00Z',
        notes: 'Multiple bids from related entities detected',
      },
    ],
  },
  {
    id: 'v5',
    companyName: 'Southern Fuel Distributors',
    registrationNumber: 'PV555666',
    email: 'info@southernfuel.lk',
    phone: '+94 11 7778899',
    address: '555 Galle Road, Matara',
    category: 'Fuel & Lubricants',
    status: 'debarred',
    debarmentStage: 'debarred',
    documents: [
      { name: 'Business Registration', expiryDate: '2025-06-30', status: 'valid' },
    ],
    createdAt: '2022-05-10T10:00:00Z',
    debarmentDate: '2024-01-15T00:00:00Z',
    debarmentReason: 'Fraudulent documentation submitted in tender T-2023-045',
    debarmentHistory: [
      {
        id: 'd2',
        action: 'investigation-started',
        reason: 'Fraudulent documentation suspected',
        performedBy: 'Compliance Officer',
        performedAt: '2023-11-01T00:00:00Z',
      },
      {
        id: 'd3',
        action: 'investigation-completed',
        reason: 'Fraud confirmed - forged insurance certificate',
        performedBy: 'Legal Department',
        performedAt: '2023-12-15T00:00:00Z',
      },
      {
        id: 'd4',
        action: 'suspended',
        reason: 'Pending debarment approval',
        performedBy: 'Procurement Manager',
        performedAt: '2023-12-20T00:00:00Z',
      },
      {
        id: 'd5',
        action: 'debarred',
        reason: 'Debarment approved by committee - 3 year ban',
        performedBy: 'Debarment Committee',
        performedAt: '2024-01-15T00:00:00Z',
        notes: 'Debarment period: Jan 2024 - Jan 2027',
      },
    ],
  },
]

const initialTenders: Tender[] = [
  {
    id: 't1',
    title: 'Annual Fuel Supply Contract 2024-2025',
    description: 'Supply of diesel and petrol to Lanka IOC retail stations across the Western Province',
    category: 'Fuel & Lubricants',
    estimatedValue: 150000000,
    status: 'bid-opening-technical',
    publishDate: '2024-03-01T00:00:00Z',
    closingDate: '2024-04-15T17:00:00Z',
    tecPanel: [
      { id: 'tec1', name: 'Dr. Kamal Perera', role: 'chairperson' },
      { id: 'tec2', name: 'Ms. Nilanthi Fernando', role: 'member' },
      { id: 'tec3', name: 'Mr. Arun Rajapakse', role: 'member' },
    ],
    approvalCommittee: [
      { id: 'ac1', name: 'Mr. Sunil Jayawardena' },
      { id: 'ac2', name: 'Mrs. Priya Wickramasinghe' },
      { id: 'ac3', name: 'Mr. Rohan de Silva' },
    ],
    checklist: defaultChecklistItems.map(item => ({ ...item, completed: true, completedBy: 'System', completedAt: '2024-02-28T00:00:00Z' })),
    createdAt: '2024-02-15T10:00:00Z',
    createdBy: 'procurement-officer',
    bids: [
      {
        id: 'b1',
        tenderId: 't1',
        vendorId: 'v1',
        vendorName: 'Lanka Petroleum Supplies Ltd',
        technicalDocument: 'technical_doc_v1.pdf',
        priceDocument: 'price_doc_v1.pdf',
        priceAmount: 145000000,
        submittedAt: '2024-04-10T14:30:00Z',
        status: 'submitted',
        technicalScores: [],
        otpVerified: true,
      },
      {
        id: 'b2',
        tenderId: 't1',
        vendorId: 'v2',
        vendorName: 'Ceylon Energy Solutions',
        technicalDocument: 'technical_doc_v2.pdf',
        priceDocument: 'price_doc_v2.pdf',
        priceAmount: 148000000,
        submittedAt: '2024-04-12T09:15:00Z',
        status: 'submitted',
        technicalScores: [],
        otpVerified: true,
      },
    ],
    technicalWeight: 70,
    priceWeight: 30,
    minimumTechnicalScore: 60,
  },
  {
    id: 't2',
    title: 'IT Infrastructure Upgrade',
    description: 'Upgrade of data center and network infrastructure at head office',
    category: 'IT & Technology',
    estimatedValue: 25000000,
    status: 'technical-evaluation',
    publishDate: '2024-02-01T00:00:00Z',
    closingDate: '2024-03-15T17:00:00Z',
    technicalOpenedAt: '2024-03-16T10:00:00Z',
    technicalOpenedBy: 'Dr. Dinesh Kumar (TEC Chairperson)',
    tecPanel: [
      { id: 'tec4', name: 'Mr. Dinesh Kumar', role: 'chairperson' },
      { id: 'tec5', name: 'Ms. Rashmi Gunawardena', role: 'member' },
      { id: 'tec6', name: 'Mr. Prasad Liyanage', role: 'member' },
    ],
    approvalCommittee: [
      { id: 'ac4', name: 'Mr. Nimal Bandara' },
      { id: 'ac5', name: 'Mrs. Chamari Senanayake' },
      { id: 'ac6', name: 'Mr. Lalith Weerasinghe' },
    ],
    checklist: defaultChecklistItems.map(item => ({ ...item, completed: true })),
    createdAt: '2024-01-20T08:00:00Z',
    createdBy: 'procurement-officer',
    bids: [
      {
        id: 'b3',
        tenderId: 't2',
        vendorId: 'v2',
        vendorName: 'Ceylon Energy Solutions',
        technicalDocument: 'tech_it_v2.pdf',
        priceDocument: 'price_it_v2.pdf',
        priceAmount: 24000000,
        submittedAt: '2024-03-14T16:00:00Z',
        status: 'technical-opened',
        technicalScores: [
          { memberId: 'tec4', memberName: 'Mr. Dinesh Kumar', score: 82, comments: 'Strong methodology', submittedAt: '2024-03-20T10:00:00Z' },
          { memberId: 'tec5', memberName: 'Ms. Rashmi Gunawardena', score: 78, comments: 'Good team qualifications', submittedAt: '2024-03-20T11:00:00Z' },
        ],
        otpVerified: true,
        technicalOpenedAt: '2024-03-16T10:00:00Z',
      },
    ],
    technicalWeight: 60,
    priceWeight: 40,
    minimumTechnicalScore: 65,
  },
  {
    id: 't3',
    title: 'Fleet Vehicle Procurement',
    description: 'Purchase of 20 fuel delivery trucks for distribution network',
    category: 'Transportation & Logistics',
    estimatedValue: 80000000,
    status: 'draft',
    tecPanel: [],
    approvalCommittee: [],
    checklist: defaultChecklistItems.map(item => ({ ...item })),
    createdAt: '2024-03-10T11:30:00Z',
    createdBy: 'procurement-officer',
    bids: [],
    technicalWeight: 50,
    priceWeight: 50,
    minimumTechnicalScore: 60,
  },
  {
    id: 't4',
    title: 'Safety Equipment Supply',
    description: 'Annual supply of safety equipment for all retail stations',
    category: 'Safety & Compliance',
    estimatedValue: 5000000,
    status: 'awarded',
    publishDate: '2024-01-05T00:00:00Z',
    closingDate: '2024-02-05T17:00:00Z',
    tecPanel: [
      { id: 'tec7', name: 'Mr. Sampath Ekanayake', role: 'chairperson' },
      { id: 'tec8', name: 'Ms. Iresha Perera', role: 'member' },
      { id: 'tec9', name: 'Mr. Chaminda Silva', role: 'member' },
    ],
    approvalCommittee: [
      { id: 'ac7', name: 'Mr. Viraj Abeysinghe' },
      { id: 'ac8', name: 'Mrs. Dilani Rajapakse' },
      { id: 'ac9', name: 'Mr. Thilina Perera' },
    ],
    checklist: defaultChecklistItems.map(item => ({ ...item, completed: true })),
    createdAt: '2023-12-15T09:00:00Z',
    createdBy: 'procurement-officer',
    bids: [],
    technicalWeight: 40,
    priceWeight: 60,
    awardedVendorId: 'v1',
    minimumTechnicalScore: 55,
  },
]

const initialBids: Bid[] = [
  {
    id: 'b1',
    tenderId: 't1',
    vendorId: 'v1',
    vendorName: 'Lanka Petroleum Supplies Ltd',
    technicalDocument: 'technical_doc_v1.pdf',
    priceDocument: 'price_doc_v1.pdf',
    priceAmount: 145000000,
    submittedAt: '2024-04-10T14:30:00Z',
    status: 'submitted',
    technicalScores: [],
    otpVerified: true,
  },
  {
    id: 'b2',
    tenderId: 't1',
    vendorId: 'v2',
    vendorName: 'Ceylon Energy Solutions',
    technicalDocument: 'technical_doc_v2.pdf',
    priceDocument: 'price_doc_v2.pdf',
    priceAmount: 148000000,
    submittedAt: '2024-04-12T09:15:00Z',
    status: 'submitted',
    technicalScores: [],
    otpVerified: true,
  },
  {
    id: 'b3',
    tenderId: 't2',
    vendorId: 'v2',
    vendorName: 'Ceylon Energy Solutions',
    technicalDocument: 'tech_it_v2.pdf',
    priceDocument: 'price_it_v2.pdf',
    priceAmount: 24000000,
    submittedAt: '2024-03-14T16:00:00Z',
    status: 'technical-opened',
    technicalScores: [
      { memberId: 'tec4', memberName: 'Mr. Dinesh Kumar', score: 82, comments: 'Strong methodology', submittedAt: '2024-03-20T10:00:00Z' },
      { memberId: 'tec5', memberName: 'Ms. Rashmi Gunawardena', score: 78, comments: 'Good team qualifications', submittedAt: '2024-03-20T11:00:00Z' },
    ],
    otpVerified: true,
    technicalOpenedAt: '2024-03-16T10:00:00Z',
  },
]

const initialApprovals: Approval[] = [
  {
    id: 'a1',
    tenderId: 't1',
    tenderTitle: 'Annual Fuel Supply Contract 2024-2025',
    tier: 'tier-1',
    value: 150000000,
    status: 'pending',
    requiredQuorum: 3,
    currentVotes: [
      {
        memberId: 'ac1',
        memberName: 'Mr. Sunil Jayawardena',
        vote: 'approve',
        justification: 'Meets all technical requirements and competitive pricing',
        votedAt: '2024-04-22T10:00:00Z',
      },
    ],
    createdAt: '2024-04-21T09:00:00Z',
  },
]

const initialNotifications: Notification[] = [
  {
    id: 'n1',
    type: 'tender',
    title: 'New Tender Published',
    message: 'Annual Fuel Supply Contract 2024-2025 is now open for bidding',
    read: false,
    createdAt: '2024-03-01T00:00:00Z',
    link: '/tenders/t1',
  },
  {
    id: 'n2',
    type: 'bid',
    title: 'New Bid Received',
    message: 'Lanka Petroleum Supplies Ltd submitted a bid for Annual Fuel Supply Contract',
    read: true,
    createdAt: '2024-04-10T14:30:00Z',
    link: '/tenders/t1/bids',
  },
  {
    id: 'n3',
    type: 'approval',
    title: 'Approval Required',
    message: 'Annual Fuel Supply Contract requires your approval vote',
    read: false,
    createdAt: '2024-04-21T09:00:00Z',
    link: '/approvals/a1',
  },
  {
    id: 'n4',
    type: 'debarment',
    title: 'Vendor Under Investigation',
    message: 'Tropical Oil Trading is under investigation for suspected collusion',
    read: false,
    createdAt: '2024-02-10T00:00:00Z',
    link: '/vendors/v4',
  },
]

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Current user
      currentRole: 'ceo',
      currentUserId: 'user1',
      currentUserName: 'John Administrator',
      setCurrentRole: (role) => set({ currentRole: role }),
      
      // Vendors
      vendors: initialVendors,
      addVendor: (vendor) => set((state) => ({ vendors: [...state.vendors, vendor] })),
      updateVendor: (id, updates) => set((state) => ({
        vendors: state.vendors.map((v) => v.id === id ? { ...v, ...updates } : v),
      })),
      
      // Tenders
      tenders: initialTenders,
      addTender: (tender) => set((state) => ({ tenders: [...state.tenders, tender] })),
      updateTender: (id, updates) => set((state) => ({
        tenders: state.tenders.map((t) => t.id === id ? { ...t, ...updates } : t),
      })),
      
      // Bids
      bids: initialBids,
      addBid: (bid) => set((state) => ({ bids: [...state.bids, bid] })),
      updateBid: (id, updates) => set((state) => ({
        bids: state.bids.map((b) => b.id === id ? { ...b, ...updates } : b),
      })),
      
      // Approvals
      approvals: initialApprovals,
      addApproval: (approval) => set((state) => ({ approvals: [...state.approvals, approval] })),
      updateApproval: (id, updates) => set((state) => ({
        approvals: state.approvals.map((a) => a.id === id ? { ...a, ...updates } : a),
      })),
      
      // Notifications
      notifications: initialNotifications,
      addNotification: (notification) => set((state) => ({ 
        notifications: [notification, ...state.notifications] 
      })),
      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map((n) => 
          n.id === id ? { ...n, read: true } : n
        ),
      })),
      
      // Pre-bid queries
      preBidQueries: [],
      addPreBidQuery: (query) => set((state) => ({ 
        preBidQueries: [...state.preBidQueries, query] 
      })),
      updatePreBidQuery: (id, updates) => set((state) => ({
        preBidQueries: state.preBidQueries.map((q) => 
          q.id === id ? { ...q, ...updates } : q
        ),
      })),
      
      // OTP
      otpRecords: [],
      generateOTP: (userId, action, referenceId) => {
        const code = Math.floor(100000 + Math.random() * 900000).toString()
        const record: OTPRecord = {
          id: `otp${Date.now()}`,
          userId,
          action,
          referenceId,
          code,
          expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(), // 5 minutes
          verified: false,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ otpRecords: [...state.otpRecords, record] }))
        return code
      },
      verifyOTP: (userId, code) => {
        const state = get()
        const record = state.otpRecords.find(
          (r) => r.userId === userId && r.code === code && !r.verified && new Date(r.expiresAt) > new Date()
        )
        if (record) {
          set((state) => ({
            otpRecords: state.otpRecords.map((r) =>
              r.id === record.id ? { ...r, verified: true } : r
            ),
          }))
          return true
        }
        return false
      },
    }),
    {
      name: 'lioc-procurement-storage',
    }
  )
)

// Helper functions
export const getRoleLabel = (role: Role): string => {
  const labels: Record<Role, string> = {
    'super-admin': 'Super Admin',
    'admin': 'Admin',
    'procurement-officer': 'Procurement Officer',
    'procurement-manager': 'Procurement Manager',
    'tec-member': 'TEC Member',
    'tec-chairperson': 'TEC Chairperson',
    'approval-committee': 'Approval Committee',
    'finance': 'Finance',
    'finance-director': 'Finance Director',
    'vendor': 'Vendor',
    'ceo': 'CEO',
    'legal': 'Legal',
    'audit': 'Audit',
    'department-head': 'Department Head',
    'compliance-officer': 'Compliance Officer',
    'registry': 'Registry',
    'contract-manager': 'Contract Manager',
    'appeals-officer': 'Appeals Officer',
  }
  return labels[role]
}

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    // Vendor statuses
    'pending': 'bg-amber-100 text-amber-800',
    'active': 'bg-emerald-100 text-emerald-800',
    'suspended': 'bg-red-100 text-red-800',
    'debarred': 'bg-slate-800 text-white',
    'under-investigation': 'bg-orange-100 text-orange-800',
    // Tender statuses
    'draft': 'bg-slate-100 text-slate-800',
    'under-review': 'bg-blue-100 text-blue-800',
    'approved': 'bg-emerald-100 text-emerald-800',
    'published': 'bg-sky-100 text-sky-800',
    'closed': 'bg-amber-100 text-amber-800',
    'bid-opening-technical': 'bg-purple-100 text-purple-800',
    'technical-evaluation': 'bg-indigo-100 text-indigo-800',
    'bid-opening-financial': 'bg-violet-100 text-violet-800',
    'under-evaluation': 'bg-indigo-100 text-indigo-800',
    'award-pending': 'bg-purple-100 text-purple-800',
    'awarded': 'bg-emerald-100 text-emerald-800',
    'archived': 'bg-slate-100 text-slate-800',
    'cancelled': 'bg-red-100 text-red-800',
    // Bid statuses
    'submitted': 'bg-blue-100 text-blue-800',
    'technical-opened': 'bg-purple-100 text-purple-800',
    'technical-scored': 'bg-indigo-100 text-indigo-800',
    'financial-opened': 'bg-violet-100 text-violet-800',
    'evaluated': 'bg-purple-100 text-purple-800',
    'rejected': 'bg-red-100 text-red-800',
    // Debarment stages
    'none': 'bg-slate-100 text-slate-800',
    'investigation': 'bg-orange-100 text-orange-800',
    'pending-approval': 'bg-amber-100 text-amber-800',
    'reinstated': 'bg-emerald-100 text-emerald-800',
  }
  return colors[status] || 'bg-slate-100 text-slate-800'
}

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const getApprovalTier = (value: number): ApprovalTier => {
  if (value > 100000000) return 'tier-1'
  if (value >= 10000000) return 'tier-2'
  return 'tier-3'
}

export const getTierLabel = (tier: ApprovalTier): string => {
  const labels: Record<ApprovalTier, string> = {
    'tier-1': 'Tier 1 (>100M)',
    'tier-2': 'Tier 2 (10M-100M)',
    'tier-3': 'Tier 3 (<10M)',
  }
  return labels[tier]
}

// Best-Value Scoring Engine
export const calculateBestValueScore = (
  technicalScore: number,
  priceAmount: number,
  lowestPrice: number,
  technicalWeight: number,
  priceWeight: number
): { technicalWeighted: number; priceScore: number; priceWeighted: number; finalScore: number } => {
  // Technical component: (Technical Score / 100) * Technical Weight
  const technicalWeighted = (technicalScore / 100) * technicalWeight
  
  // Price Score: (Lowest Price / Bid Price) * 100
  const priceScore = lowestPrice > 0 ? (lowestPrice / priceAmount) * 100 : 0
  
  // Price component: (Price Score / 100) * Price Weight
  const priceWeighted = (priceScore / 100) * priceWeight
  
  // Final Score = Technical Component + Price Component
  const finalScore = technicalWeighted + priceWeighted
  
  return {
    technicalWeighted: Math.round(technicalWeighted * 100) / 100,
    priceScore: Math.round(priceScore * 100) / 100,
    priceWeighted: Math.round(priceWeighted * 100) / 100,
    finalScore: Math.round(finalScore * 100) / 100,
  }
}

export const calculateTenderRankings = (
  bids: Bid[],
  technicalWeight: number,
  priceWeight: number,
  minimumTechnicalScore: number
): Array<Bid & { ranking: number; scores: ReturnType<typeof calculateBestValueScore>; passedTechnical: boolean }> => {
  // Filter bids that have been evaluated
  const evaluatedBids = bids.filter(b => b.finalTechnicalScore !== undefined && b.priceAmount !== undefined)
  
  if (evaluatedBids.length === 0) return []
  
  // Find lowest price among technically qualified bids
  const qualifiedBids = evaluatedBids.filter(b => (b.finalTechnicalScore || 0) >= minimumTechnicalScore)
  const lowestPrice = qualifiedBids.length > 0 
    ? Math.min(...qualifiedBids.map(b => b.priceAmount || Infinity))
    : Math.min(...evaluatedBids.map(b => b.priceAmount || Infinity))
  
  // Calculate scores for all bids
  const rankedBids = evaluatedBids.map(bid => {
    const passedTechnical = (bid.finalTechnicalScore || 0) >= minimumTechnicalScore
    const scores = calculateBestValueScore(
      bid.finalTechnicalScore || 0,
      bid.priceAmount || 0,
      lowestPrice,
      technicalWeight,
      priceWeight
    )
    return { ...bid, scores, passedTechnical, ranking: 0 }
  })
  
  // Sort: Qualified bids first (by final score), then disqualified bids
  rankedBids.sort((a, b) => {
    if (a.passedTechnical && !b.passedTechnical) return -1
    if (!a.passedTechnical && b.passedTechnical) return 1
    return b.scores.finalScore - a.scores.finalScore
  })
  
  // Assign rankings
  rankedBids.forEach((bid, index) => {
    bid.ranking = index + 1
  })
  
  return rankedBids
}
