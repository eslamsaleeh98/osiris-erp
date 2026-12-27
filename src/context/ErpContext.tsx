import React, { createContext, useContext, useState } from 'react';
import {
  INITIAL_ALERTS,
  INITIAL_APPROVALS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CLIENTS,
  INITIAL_DOCUMENTS,
  INITIAL_EMPLOYEES,
  INITIAL_FINANCE,
  INITIAL_INQUIRIES,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_PAYROLL,
  INITIAL_PORTAL_MESSAGES,
  INITIAL_QUOTATIONS,
  INITIAL_SHIPMENTS,
  INITIAL_SUPPLIERS,
} from '../data/mockData';
import {
  AlertItem,
  ApprovalItem,
  AuditLogEntry,
  Client,
  ClientPortalMessage,
  Currency,
  DocumentType,
  Employee,
  ErpDocument,
  FinanceRecord,
  Inquiry,
  InquiryStatus,
  Language,
  LeaveRequest,
  PayrollRun,
  Quotation,
  QuotationLineItem,
  Shipment,
  ShipmentMode,
  ShipmentStatus,
  SHIPMENT_STATUS_ORDER,
  Supplier,
  UserRole,
} from '../types/erp';

interface ActionResult {
  ok: boolean;
  message: string;
}

interface ErpContextValue {
  isAuthenticated: boolean;
  login: (email?: string) => void;
  logout: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  clients: Client[];
  inquiries: Inquiry[];
  quotations: Quotation[];
  shipments: Shipment[];
  documents: ErpDocument[];
  suppliers: Supplier[];
  employees: Employee[];
  leaveRequests: LeaveRequest[];
  payrollRuns: PayrollRun[];
  financeRecords: FinanceRecord[];
  approvals: ApprovalItem[];
  alerts: AlertItem[];
  auditLogs: AuditLogEntry[];
  portalMessages: ClientPortalMessage[];
  // Actions
  addInquiry: (payload: {
    clientId: string;
    mode: ShipmentMode;
    originPort: string;
    destinationPort: string;
    cargoDescription: string;
  }) => ActionResult;
  addInquiryNote: (inquiryId: string, note: string) => void;
  updateInquiryStatus: (inquiryId: string, status: InquiryStatus) => void;
  convertInquiryToQuotation: (inquiryId: string) => ActionResult;
  addQuotation: (payload: {
    clientId: string;
    mode: ShipmentMode;
    originPort: string;
    destinationPort: string;
    currency: Currency;
    languageFormat: 'ar' | 'en' | 'bilingual';
    items: QuotationLineItem[];
    discountPercent: number;
  }) => ActionResult;
  approveQuotation: (quotationId: string) => ActionResult;
  convertQuotationToJob: (quotationId: string) => ActionResult;
  advanceShipmentStatus: (jobId: string, nextStatus: ShipmentStatus, delayReason?: string) => ActionResult;
  updateShipmentDelivery: (jobId: string, driverName: string, driverPhone: string) => void;
  uploadDocument: (payload: {
    type: DocumentType;
    title: string;
    jobNumber: string;
    containerNo?: string;
  }) => ActionResult;
  markDocumentValid: (docId: string) => void;
  closeJob: (jobId: string) => ActionResult;
  recordSupplierPayment: (supplierId: string, amount: number) => void;
  addSupplierViolation: (supplierId: string, violation: string) => void;
  recordFinancePayment: (recordId: string, amount: number) => void;
  addFinanceRecord: (payload: {
    jobNumber: string;
    clientName: string;
    type: FinanceRecord['type'];
    description: string;
    currency: Currency;
    amount: number;
    costCenter: string;
  }) => void;
  handleApproval: (approvalId: string, decision: 'Approved' | 'Rejected') => ActionResult;
  advancePayrollStatus: (payrollId: string) => ActionResult;
  resolveAlert: (alertId: string) => void;
  submitPortalMessage: (jobNumber: string, message: string) => void;
  replyPortalMessage: (msgId: string, reply: string) => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);

function nowLabel(): string {
  const d = new Date();
  return d.toISOString().slice(0, 16).replace('T', ' ');
}

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [language, setLanguage] = useState<Language>('ar');
  const [role, setRole] = useState<UserRole>('Management');

  const [clients] = useState<Client[]>(INITIAL_CLIENTS);
  const [inquiries, setInquiries] = useState<Inquiry[]>(INITIAL_INQUIRIES);
  const [quotations, setQuotations] = useState<Quotation[]>(INITIAL_QUOTATIONS);
  const [shipments, setShipments] = useState<Shipment[]>(INITIAL_SHIPMENTS);
  const [documents, setDocuments] = useState<ErpDocument[]>(INITIAL_DOCUMENTS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [employees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>(INITIAL_PAYROLL);
  const [financeRecords, setFinanceRecords] = useState<FinanceRecord[]>(INITIAL_FINANCE);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [portalMessages, setPortalMessages] = useState<ClientPortalMessage[]>(INITIAL_PORTAL_MESSAGES);

  const appendAudit = (
    action: string,
    entity: string,
    entityId: string,
    field: string,
    previousValue: string,
    newValue: string
  ) => {
    const entry: AuditLogEntry = {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      timestamp: nowLabel(),
      user: role === 'ClientPortal' ? 'Client User' : `${role} User`,
      role,
      action,
      entity,
      entityId,
      field,
      previousValue,
      newValue,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const login = () => {
    setRole('Management');
    setIsAuthenticated(true);
  };
  const logout = () => setIsAuthenticated(false);

  const toggleLanguage = () => setLanguage((prev) => (prev === 'ar' ? 'en' : 'ar'));

  const addInquiry: ErpContextValue['addInquiry'] = (payload) => {
    const client = clients.find((c) => c.id === payload.clientId) ?? clients[0];
    const newId = `INQ-2026-0${44 + inquiries.length}`;
    const created: Inquiry = {
      id: newId,
      clientId: client.id,
      clientName: client.nameEn,
      mode: payload.mode,
      originPort: payload.originPort,
      destinationPort: payload.destinationPort,
      cargoDescription: payload.cargoDescription,
      status: 'New',
      responsibleEmployee: 'Sara Hassan',
      createdAt: new Date().toISOString().slice(0, 10),
      nextFollowUpDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
      isOverdue: false,
      correspondence: [],
    };
    setInquiries((prev) => [created, ...prev]);
    appendAudit('Create Inquiry', 'Inquiry', newId, 'status', '-', 'New');
    return { ok: true, message: language === 'ar' ? `تم تسجيل الاستفسار ${newId}` : `Inquiry ${newId} created` };
  };

  const addInquiryNote = (inquiryId: string, note: string) => {
    if (!note.trim()) return;
    setInquiries((prev) =>
      prev.map((inq) =>
        inq.id === inquiryId
          ? {
              ...inq,
              isOverdue: false,
              correspondence: [
                ...inq.correspondence,
                { id: `C-${Date.now()}`, date: nowLabel(), author: `${role} User`, note },
              ],
            }
          : inq
      )
    );
    appendAudit('Add Correspondence', 'Inquiry', inquiryId, 'correspondence', '-', note);
  };

  const updateInquiryStatus = (inquiryId: string, status: InquiryStatus) => {
    const target = inquiries.find((i) => i.id === inquiryId);
    setInquiries((prev) => prev.map((i) => (i.id === inquiryId ? { ...i, status, isOverdue: false } : i)));
    if (target) {
      appendAudit('Update Status', 'Inquiry', inquiryId, 'status', target.status, status);
    }
  };

  const convertInquiryToQuotation: ErpContextValue['convertInquiryToQuotation'] = (inquiryId) => {
    const inq = inquiries.find((i) => i.id === inquiryId);
    if (!inq) return { ok: false, message: 'Inquiry not found' };
    if (inq.convertedQuotationId) {
      return {
        ok: false,
        message: language === 'ar' ? 'تم تحويل هذا الاستفسار مسبقاً' : 'Inquiry already converted',
      };
    }
    const qtId = `QT-2026-0${90 + quotations.length}`;
    const newQuote: Quotation = {
      id: qtId,
      inquiryId: inq.id,
      clientId: inq.clientId,
      clientName: inq.clientName,
      mode: inq.mode,
      originPort: inq.originPort,
      destinationPort: inq.destinationPort,
      languageFormat: 'bilingual',
      currency: 'SAR',
      exchangeRate: 1,
      items: [
        {
          id: `QI-${Date.now()}-1`,
          category: 'Freight',
          description: `${inq.mode} Freight (${inq.originPort} -> ${inq.destinationPort})`,
          cost: 5500,
          sellingPrice: 7200,
        },
        {
          id: `QI-${Date.now()}-2`,
          category: 'Clearance',
          description: 'Customs Clearance & Bayan Processing',
          cost: 900,
          sellingPrice: 1450,
        },
      ],
      discountPercent: 0,
      discountApproved: true,
      validityDays: 14,
      paymentTerms: '50% Advance / 50% Delivery',
      responsibilities: 'Auto-carried from Inquiry ' + inq.id,
      version: 1,
      amendmentHistory: [`v1: Converted from ${inq.id}`],
      status: 'Pending Approval',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setQuotations((prev) => [newQuote, ...prev]);
    setInquiries((prev) =>
      prev.map((i) => (i.id === inquiryId ? { ...i, status: 'Quoted', convertedQuotationId: qtId, isOverdue: false } : i))
    );
    setApprovals((prev) => [
      {
        id: `APR-${Date.now()}`,
        category: 'Quotation',
        referenceId: qtId,
        title: `Approve Quotation ${qtId} (${inq.clientName})`,
        requestedBy: `${role} User`,
        amountLabel: '8,650 SAR',
        status: 'Pending',
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    appendAudit('Convert to Quotation', 'Inquiry', inquiryId, 'convertedQuotationId', '-', qtId);
    return {
      ok: true,
      message:
        language === 'ar'
          ? `تم تحويل الاستفسار إلى عرض السعر ${qtId} مع الاحتفاظ بالبيانات`
          : `Converted to Quotation ${qtId} with all data retained`,
    };
  };

  const addQuotation: ErpContextValue['addQuotation'] = (payload) => {
    const client = clients.find((c) => c.id === payload.clientId) ?? clients[0];
    const qtId = `QT-2026-0${90 + quotations.length}`;
    const needsApproval = payload.discountPercent > 0;
    const newQuote: Quotation = {
      id: qtId,
      clientId: client.id,
      clientName: client.nameEn,
      mode: payload.mode,
      originPort: payload.originPort,
      destinationPort: payload.destinationPort,
      languageFormat: payload.languageFormat,
      currency: payload.currency,
      exchangeRate: payload.currency === 'USD' ? 3.75 : payload.currency === 'EGP' ? 0.076 : 1,
      items: payload.items,
      discountPercent: payload.discountPercent,
      discountApproved: !needsApproval,
      validityDays: 14,
      paymentTerms: '30 Days Net',
      responsibilities: 'Standard OSIRIS terms',
      version: 1,
      amendmentHistory: ['v1: Created'],
      status: 'Pending Approval',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setQuotations((prev) => [newQuote, ...prev]);
    appendAudit('Create Quotation', 'Quotation', qtId, 'status', '-', 'Pending Approval');
    return { ok: true, message: language === 'ar' ? `تم إنشاء عرض السعر ${qtId}` : `Quotation ${qtId} created` };
  };

  const approveQuotation: ErpContextValue['approveQuotation'] = (quotationId) => {
    if (role !== 'Management' && role !== 'Finance') {
      return {
        ok: false,
        message:
          language === 'ar'
            ? 'اعتماد عروض الأسعار يتطلب صلاحية الإدارة أو المالية'
            : 'Quotation approval requires Management or Finance role',
      };
    }
    setQuotations((prev) =>
      prev.map((q) => (q.id === quotationId ? { ...q, status: 'Approved', discountApproved: true } : q))
    );
    appendAudit('Approve Quotation', 'Quotation', quotationId, 'status', 'Pending Approval', 'Approved');
    return { ok: true, message: language === 'ar' ? `تم اعتماد ${quotationId}` : `Approved ${quotationId}` };
  };

  const convertQuotationToJob: ErpContextValue['convertQuotationToJob'] = (quotationId) => {
    const qt = quotations.find((q) => q.id === quotationId);
    if (!qt) return { ok: false, message: 'Quotation not found' };
    if (qt.status !== 'Approved') {
      return {
        ok: false,
        message:
          language === 'ar'
            ? 'يجب اعتماد عرض السعر أولاً قبل تحويله إلى Job'
            : 'Quotation must be Approved before converting to a Job',
      };
    }
    if (qt.convertedJobNumber) {
      return {
        ok: false,
        message: language === 'ar' ? 'تم تحويل العرض مسبقاً' : 'Already converted to Job',
      };
    }
    const seq = 101 + shipments.length;
    const jobNumber = `JOB-2026-0${seq}`;
    const newShipment: Shipment = {
      id: `SHP-${Date.now()}`,
      jobNumber,
      quotationId: qt.id,
      clientId: qt.clientId,
      clientName: qt.clientName,
      importerName: qt.clientName,
      mode: qt.mode,
      loadType: qt.mode === 'Sea' ? 'FCL' : 'LCL',
      loadingPort: qt.originPort,
      destinationPort: qt.destinationPort,
      blNumber: `BL-PENDING-${seq}`,
      containers: [`OSRU${seq}991`],
      shippingLine: qt.mode === 'Air' ? 'Saudi Cargo' : 'MSC',
      etd: new Date().toISOString().slice(0, 10),
      eta: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10),
      responsibleEmployee: 'Tarek Mahmoud',
      lastUpdate: nowLabel(),
      nextFollowUpDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
      deliveryStatus: 'Awaiting Documents',
      podUploaded: false,
      eirUploaded: false,
      emptyReturned: false,
      freeTimeDaysRemaining: 10,
      status: 'Documents Pending',
    };
    setShipments((prev) => [newShipment, ...prev]);
    setQuotations((prev) =>
      prev.map((q) => (q.id === quotationId ? { ...q, status: 'Converted', convertedJobNumber: jobNumber } : q))
    );
    const totalSell = qt.items.reduce((s, it) => s + it.sellingPrice, 0) * (1 - qt.discountPercent / 100);
    setFinanceRecords((prev) => [
      {
        id: `INV-C-${seq}`,
        jobNumber,
        clientName: qt.clientName,
        type: 'Client Invoice',
        description: `Auto-generated from ${qt.id}`,
        currency: qt.currency,
        amount: Math.round(totalSell),
        taxAmount: Math.round(totalSell * 0.15),
        paidAmount: 0,
        costCenter: 'Operations',
        dueDate: new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10),
        status: 'Pending',
      },
      ...prev,
    ]);
    appendAudit('Convert to Job', 'Quotation', quotationId, 'convertedJobNumber', '-', jobNumber);
    return {
      ok: true,
      message:
        language === 'ar'
          ? `تم إنشاء ملف التشغيل ${jobNumber} تلقائياً دون إعادة إدخال البيانات`
          : `Created ${jobNumber} automatically without re-entering data`,
    };
  };

  const advanceShipmentStatus: ErpContextValue['advanceShipmentStatus'] = (jobId, nextStatus, delayReason) => {
    const shp = shipments.find((s) => s.id === jobId);
    if (!shp) return { ok: false, message: 'Shipment not found' };
    if (nextStatus === 'Closed') {
      return closeJob(jobId);
    }
    setShipments((prev) =>
      prev.map((s) =>
        s.id === jobId
          ? {
              ...s,
              status: nextStatus,
              lastUpdate: nowLabel(),
              delayReason: delayReason ?? s.delayReason,
              emptyReturned:
                SHIPMENT_STATUS_ORDER.indexOf(nextStatus) >= SHIPMENT_STATUS_ORDER.indexOf('Financial Closure Pending')
                  ? true
                  : s.emptyReturned,
            }
          : s
      )
    );
    appendAudit('Update Shipment Status', 'Shipment', shp.jobNumber, 'status', shp.status, nextStatus);
    return {
      ok: true,
      message:
        language === 'ar'
          ? `تم تحديث حالة ${shp.jobNumber} إلى ${nextStatus}`
          : `Updated ${shp.jobNumber} to ${nextStatus}`,
    };
  };

  const updateShipmentDelivery = (jobId: string, driverName: string, driverPhone: string) => {
    const shp = shipments.find((s) => s.id === jobId);
    setShipments((prev) =>
      prev.map((s) =>
        s.id === jobId
          ? { ...s, driverName, driverPhone, lastUpdate: nowLabel() }
          : s
      )
    );
    if (shp) {
      appendAudit('Assign Driver', 'Shipment', shp.jobNumber, 'driverName', shp.driverName ?? '-', driverName);
    }
  };

  const uploadDocument: ErpContextValue['uploadDocument'] = (payload) => {
    const shp = shipments.find((s) => s.jobNumber === payload.jobNumber);
    const newDoc: ErpDocument = {
      id: `DOC-${Date.now()}`,
      type: payload.type,
      title: payload.title,
      clientId: shp?.clientId ?? 'CL-001',
      clientName: shp?.clientName ?? 'OSIRIS Client',
      jobNumber: payload.jobNumber,
      containerNo: payload.containerNo,
      status: 'Valid',
      uploadedBy: `${role} User`,
      uploadedAt: new Date().toISOString().slice(0, 10),
      amendmentLog: [`Uploaded by ${role} User at ${nowLabel()}`],
    };
    setDocuments((prev) => [newDoc, ...prev]);
    if (shp) {
      setShipments((prev) =>
        prev.map((s) =>
          s.jobNumber === payload.jobNumber
            ? {
                ...s,
                podUploaded: payload.type === 'POD' ? true : s.podUploaded,
                eirUploaded: payload.type === 'EIR' ? true : s.eirUploaded,
                lastUpdate: nowLabel(),
              }
            : s
        )
      );
    }
    appendAudit('Upload Document', 'Document', newDoc.id, 'type', '-', `${payload.type} (${payload.jobNumber})`);
    return {
      ok: true,
      message: language === 'ar' ? `تم رفع ${payload.type} بنجاح` : `Uploaded ${payload.type} successfully`,
    };
  };

  const markDocumentValid = (docId: string) => {
    const target = documents.find((d) => d.id === docId);
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? { ...d, status: 'Valid', amendmentLog: [...d.amendmentLog, `Verified at ${nowLabel()}`] }
          : d
      )
    );
    if (target) {
      appendAudit('Verify Document', 'Document', docId, 'status', target.status, 'Valid');
    }
  };

  const closeJob: ErpContextValue['closeJob'] = (jobId) => {
    const shp = shipments.find((s) => s.id === jobId);
    if (!shp) return { ok: false, message: 'Shipment not found' };

    const missingDocs = documents.filter(
      (d) => d.jobNumber === shp.jobNumber && (d.status === 'Missing' || d.status === 'Expired')
    );
    const unpaidInvoices = financeRecords.filter(
      (f) => f.jobNumber === shp.jobNumber && f.status !== 'Paid'
    );

    if (!shp.podUploaded || !shp.eirUploaded || missingDocs.length > 0 || unpaidInvoices.length > 0) {
      const reasons: string[] = [];
      if (!shp.podUploaded) reasons.push(language === 'ar' ? 'POD مفقود' : 'Missing POD');
      if (!shp.eirUploaded) reasons.push(language === 'ar' ? 'EIR مفقود' : 'Missing EIR');
      if (missingDocs.length > 0) reasons.push(language === 'ar' ? 'مستندات ناقصة/منتهية' : 'Missing/Expired Docs');
      if (unpaidInvoices.length > 0) reasons.push(language === 'ar' ? 'فواتير غير مسددة' : 'Unpaid Invoices');
      return {
        ok: false,
        message:
          language === 'ar'
            ? `لا يمكن الإغلاق المالي والتشغيلي: ${reasons.join('، ')}`
            : `Cannot close Job: ${reasons.join(', ')}`,
      };
    }

    setShipments((prev) =>
      prev.map((s) =>
        s.id === jobId ? { ...s, status: 'Closed', emptyReturned: true, lastUpdate: nowLabel() } : s
      )
    );
    appendAudit('Close Job', 'Shipment', shp.jobNumber, 'status', shp.status, 'Closed');
    return {
      ok: true,
      message:
        language === 'ar'
          ? `تم إغلاق الملف ${shp.jobNumber} تشغيلياً ومالياً بنجاح`
          : `Job ${shp.jobNumber} closed operationally & financially`,
    };
  };

  const recordSupplierPayment = (supplierId: string, amount: number) => {
    const sup = suppliers.find((s) => s.id === supplierId);
    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === supplierId ? { ...s, totalPaid: Math.min(s.totalInvoiced, s.totalPaid + amount) } : s
      )
    );
    if (sup) {
      appendAudit('Supplier Payment', 'Supplier', supplierId, 'totalPaid', String(sup.totalPaid), String(sup.totalPaid + amount));
    }
  };

  const addSupplierViolation = (supplierId: string, violation: string) => {
    if (!violation.trim()) return;
    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === supplierId
          ? {
              ...s,
              complianceScore: Math.max(50, s.complianceScore - 3),
              violations: [violation, ...s.violations],
            }
          : s
      )
    );
    appendAudit('Log Violation', 'Supplier', supplierId, 'violations', '-', violation);
  };

  const recordFinancePayment = (recordId: string, amount: number) => {
    const rec = financeRecords.find((f) => f.id === recordId);
    if (!rec) return;
    const newPaid = Math.min(rec.amount + rec.taxAmount, rec.paidAmount + amount);
    const newStatus: FinanceRecord['status'] =
      newPaid >= rec.amount + rec.taxAmount ? 'Paid' : newPaid > 0 ? 'Partial' : rec.status;
    setFinanceRecords((prev) =>
      prev.map((f) => (f.id === recordId ? { ...f, paidAmount: newPaid, status: newStatus } : f))
    );
    appendAudit('Record Payment', 'Finance', recordId, 'paidAmount', String(rec.paidAmount), String(newPaid));
  };

  const addFinanceRecord: ErpContextValue['addFinanceRecord'] = (payload) => {
    const newRec: FinanceRecord = {
      id: `FIN-${Date.now().toString().slice(-4)}`,
      jobNumber: payload.jobNumber,
      clientName: payload.clientName,
      type: payload.type,
      description: payload.description,
      currency: payload.currency,
      amount: payload.amount,
      taxAmount: Math.round(payload.amount * 0.15),
      paidAmount: 0,
      costCenter: payload.costCenter,
      dueDate: new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10),
      status: 'Pending',
    };
    setFinanceRecords((prev) => [newRec, ...prev]);
    appendAudit('Add Finance Record', 'Finance', newRec.id, 'amount', '-', `${payload.amount} ${payload.currency}`);
  };

  const handleApproval: ErpContextValue['handleApproval'] = (approvalId, decision) => {
    if (role !== 'Management' && role !== 'Finance' && role !== 'HR') {
      return {
        ok: false,
        message:
          language === 'ar'
            ? 'يتطلب الاعتماد صلاحية الإدارة أو المالية أو الموارد البشرية'
            : 'Approval requires Management, Finance, or HR role',
      };
    }
    const item = approvals.find((a) => a.id === approvalId);
    if (!item) return { ok: false, message: 'Approval item not found' };

    setApprovals((prev) => prev.map((a) => (a.id === approvalId ? { ...a, status: decision } : a)));

    if (item.category === 'Discount' || item.category === 'Quotation') {
      setQuotations((prev) =>
        prev.map((q) =>
          q.id === item.referenceId
            ? {
                ...q,
                discountApproved: decision === 'Approved',
                status: decision === 'Approved' ? 'Approved' : 'Rejected',
              }
            : q
        )
      );
    } else if (item.category === 'Leave') {
      setLeaveRequests((prev) =>
        prev.map((l) => (l.id === item.referenceId ? { ...l, status: decision } : l))
      );
    } else if (item.category === 'Payroll' && decision === 'Approved') {
      setPayrollRuns((prev) =>
        prev.map((p) => (p.id === item.referenceId ? { ...p, status: 'Approved' } : p))
      );
    }

    appendAudit('Approval Decision', item.category, item.referenceId, 'status', item.status, decision);
    return {
      ok: true,
      message: language === 'ar' ? `تم تحديث حالة الاعتماد إلى ${decision}` : `Approval marked ${decision}`,
    };
  };

  const advancePayrollStatus: ErpContextValue['advancePayrollStatus'] = (payrollId) => {
    const run = payrollRuns.find((p) => p.id === payrollId);
    if (!run) return { ok: false, message: 'Payroll not found' };
    const order: PayrollRun['status'][] = ['Draft', 'Under Review', 'Approved', 'Paid'];
    const idx = order.indexOf(run.status);
    if (idx === order.length - 1) {
      return { ok: false, message: language === 'ar' ? 'تم صرف المسير بالفعل' : 'Payroll already Paid' };
    }
    const next = order[idx + 1];
    if (next === 'Approved' && role !== 'Management') {
      return {
        ok: false,
        message: language === 'ar' ? 'اعتماد الرواتب مقتصر على الإدارة العليا' : 'Only Management can Approve payroll',
      };
    }
    if (next === 'Paid' && role !== 'Finance' && role !== 'Management') {
      return {
        ok: false,
        message: language === 'ar' ? 'صرف الرواتب يتطلب صلاحية المالية' : 'Only Finance can mark payroll Paid',
      };
    }
    setPayrollRuns((prev) => prev.map((p) => (p.id === payrollId ? { ...p, status: next } : p)));
    appendAudit('Payroll Transition', 'Payroll', payrollId, 'status', run.status, next);
    return { ok: true, message: language === 'ar' ? `تم نقل المسير إلى ${next}` : `Payroll moved to ${next}` };
  };

  const resolveAlert = (alertId: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, resolved: true } : a)));
    appendAudit('Resolve Alert', 'Alert', alertId, 'resolved', 'false', 'true');
  };

  const submitPortalMessage = (jobNumber: string, message: string) => {
    if (!message.trim()) return;
    const shp = shipments.find((s) => s.jobNumber === jobNumber);
    const msg: ClientPortalMessage = {
      id: `MSG-${Date.now()}`,
      jobNumber,
      clientName: shp?.clientName ?? 'Client',
      message,
      timestamp: nowLabel(),
      status: 'Open',
    };
    setPortalMessages((prev) => [msg, ...prev]);
    appendAudit('Client Portal Inquiry', 'PortalMessage', msg.id, 'message', '-', message);
  };

  const replyPortalMessage = (msgId: string, reply: string) => {
    if (!reply.trim()) return;
    setPortalMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, reply, status: 'Replied' } : m))
    );
    appendAudit('Reply Portal Message', 'PortalMessage', msgId, 'reply', '-', reply);
  };

  return (
    <ErpContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
        language,
        setLanguage,
        toggleLanguage,
        role,
        setRole,
        clients,
        inquiries,
        quotations,
        shipments,
        documents,
        suppliers,
        employees,
        leaveRequests,
        payrollRuns,
        financeRecords,
        approvals,
        alerts,
        auditLogs,
        portalMessages,
        addInquiry,
        addInquiryNote,
        updateInquiryStatus,
        convertInquiryToQuotation,
        addQuotation,
        approveQuotation,
        convertQuotationToJob,
        advanceShipmentStatus,
        updateShipmentDelivery,
        uploadDocument,
        markDocumentValid,
        closeJob,
        recordSupplierPayment,
        addSupplierViolation,
        recordFinancePayment,
        addFinanceRecord,
        handleApproval,
        advancePayrollStatus,
        resolveAlert,
        submitPortalMessage,
        replyPortalMessage,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpProvider');
  return ctx;
}
