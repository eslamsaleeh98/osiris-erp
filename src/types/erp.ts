export type Language = 'ar' | 'en';

export type UserRole =
  | 'Management'
  | 'Operations'
  | 'CustomerService'
  | 'Freight'
  | 'HR'
  | 'Finance'
  | 'ClientPortal';

export type Currency = 'SAR' | 'USD' | 'EGP';

export type ShipmentMode = 'Sea' | 'Air' | 'Land';

export type InquiryStatus =
  | 'New'
  | 'Under Review'
  | 'Quoted'
  | 'Accepted'
  | 'Rejected';

export type ShipmentStatus =
  | 'Documents Pending'
  | 'Pre-Arrival Review'
  | 'Manifest Pending'
  | 'Bayan Under Process'
  | 'Customs Inspection'
  | 'Duties Pending'
  | 'Ready for Release'
  | 'Appointment Pending'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Empty Return Pending'
  | 'Financial Closure Pending'
  | 'Closed';

export const SHIPMENT_STATUS_ORDER: ShipmentStatus[] = [
  'Documents Pending',
  'Pre-Arrival Review',
  'Manifest Pending',
  'Bayan Under Process',
  'Customs Inspection',
  'Duties Pending',
  'Ready for Release',
  'Appointment Pending',
  'Out for Delivery',
  'Delivered',
  'Empty Return Pending',
  'Financial Closure Pending',
  'Closed',
];

export interface Client {
  id: string;
  nameAr: string;
  nameEn: string;
  contactPerson: string;
  phone: string;
  email: string;
  crNumber: string;
  taxNumber: string;
  country: 'SA' | 'EG';
}

export interface InquiryCorrespondence {
  id: string;
  date: string;
  author: string;
  note: string;
}

export interface Inquiry {
  id: string;
  clientId: string;
  clientName: string;
  mode: ShipmentMode;
  originPort: string;
  destinationPort: string;
  cargoDescription: string;
  status: InquiryStatus;
  responsibleEmployee: string;
  createdAt: string;
  nextFollowUpDate: string;
  isOverdue: boolean;
  correspondence: InquiryCorrespondence[];
  convertedQuotationId?: string;
}

export interface QuotationLineItem {
  id: string;
  category:
    | 'Freight'
    | 'Clearance'
    | 'Transportation'
    | 'SABER'
    | 'Government Fees'
    | 'Additional Services';
  description: string;
  cost: number;
  sellingPrice: number;
}

export interface Quotation {
  id: string;
  inquiryId?: string;
  clientId: string;
  clientName: string;
  mode: ShipmentMode;
  originPort: string;
  destinationPort: string;
  languageFormat: 'ar' | 'en' | 'bilingual';
  currency: Currency;
  exchangeRate: number;
  items: QuotationLineItem[];
  discountPercent: number;
  discountApproved: boolean;
  validityDays: number;
  paymentTerms: string;
  responsibilities: string;
  version: number;
  amendmentHistory: string[];
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Converted';
  createdAt: string;
  convertedJobNumber?: string;
}

export interface Shipment {
  id: string;
  jobNumber: string;
  quotationId?: string;
  clientId: string;
  clientName: string;
  importerName: string;
  mode: ShipmentMode;
  loadType: 'FCL' | 'LCL';
  loadingPort: string;
  destinationPort: string;
  blNumber: string;
  containers: string[];
  shippingLine: string;
  etd: string;
  eta: string;
  actualArrival?: string;
  bayanNumber?: string;
  responsibleEmployee: string;
  lastUpdate: string;
  nextFollowUpDate: string;
  delayReason?: string;
  deliveryStatus: string;
  driverName?: string;
  driverPhone?: string;
  podUploaded: boolean;
  eirUploaded: boolean;
  emptyReturned: boolean;
  freeTimeDaysRemaining: number;
  status: ShipmentStatus;
}

export type DocumentType =
  | 'Commercial Invoice'
  | 'Packing List'
  | 'Bill of Lading'
  | 'Certificate of Origin'
  | 'SABER Certificate'
  | 'Approval'
  | 'Bayan'
  | 'Delivery Order'
  | 'Supplier Invoice'
  | 'Payment Receipt'
  | 'POD'
  | 'EIR';

export interface ErpDocument {
  id: string;
  type: DocumentType;
  title: string;
  clientId: string;
  clientName: string;
  jobNumber: string;
  containerNo?: string;
  status: 'Valid' | 'Missing' | 'Expired';
  expiryDate?: string;
  uploadedBy: string;
  uploadedAt: string;
  amendmentLog: string[];
}

export interface Supplier {
  id: string;
  name: string;
  category: 'Carrier' | 'Customs Broker' | 'Trucking' | 'Shipping Line';
  services: string;
  agreedRateSummary: string;
  assignedTrips: number;
  complianceScore: number;
  totalInvoiced: number;
  totalPaid: number;
  violations: string[];
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  department: 'Management' | 'Operations' | 'Customer Service' | 'Freight' | 'HR' | 'Finance';
  manager: string;
  joiningDate: string;
  contractType: 'Full-Time' | 'Contract';
  attendanceStatus: 'Present' | 'Late' | 'Absent' | 'On Leave';
  workingHoursToday: number;
  overtimeHoursMonth: number;
  leaveBalance: number;
  assignedTasks: number;
  completedTasks: number;
  kpiScore: number;
  warningsCount: number;
  trainingCerts: string[];
  baseSalary: number;
  allowances: number;
  costCenterSplit: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'Annual' | 'Sick' | 'Emergency';
  fromDate: string;
  toDate: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface PayrollRun {
  id: string;
  month: string;
  status: 'Draft' | 'Under Review' | 'Approved' | 'Paid';
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  budgetAmount: number;
  employeeCount: number;
  costCenterSummary: string;
}

export interface FinanceRecord {
  id: string;
  jobNumber: string;
  clientName: string;
  type: 'Client Invoice' | 'Supplier Invoice' | 'Expense';
  description: string;
  currency: Currency;
  amount: number;
  taxAmount: number;
  paidAmount: number;
  costCenter: string;
  dueDate: string;
  status: 'Pending' | 'Partial' | 'Paid' | 'Overdue';
}

export interface ApprovalItem {
  id: string;
  category: 'Quotation' | 'Discount' | 'Expense' | 'Invoice' | 'Job Closure' | 'Leave' | 'Payroll';
  referenceId: string;
  title: string;
  requestedBy: string;
  amountLabel?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}

export interface AlertItem {
  id: string;
  severity: 'high' | 'medium' | 'low';
  category: string;
  titleAr: string;
  titleEn: string;
  referenceId: string;
  resolved: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  action: string;
  entity: string;
  entityId: string;
  field: string;
  previousValue: string;
  newValue: string;
}

export interface ClientPortalMessage {
  id: string;
  jobNumber: string;
  clientName: string;
  message: string;
  reply?: string;
  timestamp: string;
  status: 'Open' | 'Replied';
}
