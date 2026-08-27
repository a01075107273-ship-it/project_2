export type AssetCategory = 'REAGENT' | 'ELECTRONICS' | 'ASSET' | 'SAMPLE_CONSUMABLE';

export type ItemStatus = 
  | 'AVAILABLE'       // 보관중 / 반출가능
  | 'CHECKED_OUT'     // 반출중
  | 'OVERDUE'         // 기한초과
  | 'LOST'            // 분실
  | 'CONSUMED'        // 소모/폐기 종결
  | 'FORCE_CLOSED'    // 관리자 강제종결
  | 'MAINTENANCE';    // 점검/수리중

export type RequestStatus = 
  | 'PENDING_APPROVAL' // 결재 대기
  | 'APPROVED'         // 승인됨 (반출 대기)
  | 'REJECTED'         // 반려됨
  | 'CHECKED_OUT'      // 반출완료
  | 'RETURNED'         // 반입완료
  | 'OVERDUE'          // 기한초과 (미반납)
  | 'LOST'             // 분실처리
  | 'FORCE_CLOSED'     // 강제종결
  | 'CONSUMED';        // 일회성 소모 종결

export type UserRole = 'EMPLOYEE' | 'APPROVER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  role: UserRole;
  roleTitle: string; // e.g. "연구원", "팀장", "파트 관리자"
  avatar: string;
  canApproveForDept?: string;
}

export interface ReagentMeta {
  casNo?: string;
  msdsGrade?: '1급 위험물' | '2급 위험물' | '3급 유독물' | '일반 시약';
  storageTemp?: '-20℃ 냉동' | '4℃ 냉장' | '상온(15~25℃)' | '암소 보관';
  expiryDate?: string;
  isHazardous?: boolean;
  purity?: string;
}

export interface ElectronicsMeta {
  serialNumber?: string;
  macAddress?: string;
  installedSecuritySw?: boolean;
  osSpec?: string;
  ipAddress?: string;
}

export interface GeneralAssetMeta {
  manufacturer?: string;
  acquiredDate?: string;
  modelName?: string;
  departmentInCharge?: string;
}

export interface SampleConsumableMeta {
  sampleBatchNo?: string;
  isDisposable?: boolean;
  disposalMethod?: string;
  specialHandling?: string;
}

export interface Item {
  id: string;
  assetCode: string; // e.g. "REA-2026-0012"
  name: string;
  category: AssetCategory;
  hasBarcode: boolean;
  barcode?: string;
  location: string;
  currentStatus: ItemStatus;
  spec: string;
  quantity: number;
  unit: string;
  createdAt: string;
  reagentMeta?: ReagentMeta;
  electronicsMeta?: ElectronicsMeta;
  assetMeta?: GeneralAssetMeta;
  sampleMeta?: SampleConsumableMeta;
}

export interface ReminderLog {
  id: string;
  sentAt: string;
  sentBy: string;
  recipientEmail: string;
  subject: string;
  message: string;
  method: 'SMTP_MAIL' | 'SMS' | 'PUSH';
}

export interface CheckoutRequest {
  id: string;
  requestNumber: string; // e.g. "REQ-20260827-001"
  itemId: string;
  item: Item;
  requesterId: string;
  requesterName: string;
  requesterDept: string;
  requesterEmail: string;
  purpose: string;
  destination: string;
  requiresReturn: boolean; // 반입 예정 여부
  dueDate: string | null; // 반입 예정일 (YYYY-MM-DD)
  outDate: string | null; // 실제 반출 시각
  returnDate: string | null; // 실제 반입 시각
  status: RequestStatus;
  approverId?: string;
  approverName?: string;
  approvalDate?: string;
  rejectionReason?: string;
  outConfirmedBy?: string;
  inConfirmedBy?: string;
  remindersSent: ReminderLog[];
  notes?: string; // 분실, 강제종결, 특이사항 사유
  createdAt: string;
  isSampleExempt?: boolean; // 샘플 바코드 미부착 예외 종결 여부
}

export interface SystemNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'DANGER' | 'SUCCESS';
  createdAt: string;
  isRead: boolean;
  relatedRequestId?: string;
}

export interface ExcelImportRow {
  rowNum: number;
  assetCode: string;
  name: string;
  category: AssetCategory;
  location: string;
  spec: string;
  quantity: number;
  unit: string;
  barcode?: string;
  hasBarcode: boolean;
  // Specific metas
  casNo?: string;
  msdsGrade?: string;
  storageTemp?: string;
  expiryDate?: string;
  serialNumber?: string;
  manufacturer?: string;
  errors: string[];
  isValid: boolean;
}
