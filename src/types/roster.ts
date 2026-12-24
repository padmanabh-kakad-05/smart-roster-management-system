export type CalendarType = "365_DAYS" | "EXCEPT_HOLIDAYS" | "NO_SUNDAYS_OR_HOLIDAYS";

export type ShiftType = "DAY" | "EVENING" | "FLEXIBLE";

export type LeaveType = "PLANNED_LEAVE" | "COMP_OFF" | "UNAVAILABLE";

export type LeaveStatus = "APPROVED" | "PENDING";

export type DayWorkStatus =
  | "WORKING"
  | "WEEKLY_OFF"
  | "PUBLIC_HOLIDAY"
  | "PLANNED_LEAVE"
  | "COMP_OFF"
  | "UNAVAILABLE";

export type ConflictSeverity = "HARD" | "SOFT";

export type ConflictCategory =
  | "NO_COVERAGE"
  | "UNDERSTAFFED"
  | "INCOMPATIBLE_SHIFT"
  | "LEAVE_CONFLICT"
  | "PREFERENCE_VIOLATION"
  | "MULTI_BRAND_GAP";

export interface Pod {
  id: string;
  name: string;
  leadId: string;
}

export interface ProcessItem {
  id: string;
  code: string;
  name: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  podId: string;
  isPodLead: boolean;
  skills: string[];
  preferredWeeklyOff: number;
  shiftType: ShiftType;
  maxBrandsPerDay: number;
}

export interface Brand {
  id: string;
  name: string;
  podId: string;
  category: string;
}

export interface BrandProcessRule {
  id: string;
  brandId: string;
  processId: string;
  calendarType: CalendarType;
  minStaffPerDay: number;
  dayOverrides: Record<number, number>;
  requiredShift: ShiftType;
}

export interface Assignment {
  id: string;
  brandId: string;
  processId: string;
  employeeId: string;
  isPrimary: boolean;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  type: LeaveType;
  status: LeaveStatus;
  reason: string;
}

export interface PublicHoliday {
  id: string;
  date: string;
  name: string;
}

export interface CellAssignment {
  brandId: string;
  processId: string;
  shift: ShiftType;
}

export interface RosterCell {
  date: string;
  employeeId: string;
  status: DayWorkStatus;
  assignments: CellAssignment[];
  isManualEdit: boolean;
}

export interface ConflictItem {
  id: string;
  severity: ConflictSeverity;
  category: ConflictCategory;
  date: string;
  brandId?: string;
  processId?: string;
  employeeId?: string;
  message: string;
  suggestion: string;
}

export interface BrandCoverageDay {
  date: string;
  brandId: string;
  processId: string;
  requiredCount: number;
  assignedEmployeeIds: string[];
  isRequiredDay: boolean;
  isCovered: boolean;
}

export interface BackupCandidate {
  employee: Employee;
  score: number;
  reasons: string[];
  currentBrandCount: number;
}

export interface RosterPlanMetrics {
  totalRequiredSlots: number;
  coveredSlots: number;
  coveragePercent: number;
  hardConflicts: number;
  softWarnings: number;
  preferenceMatchPercent: number;
}

export interface WorkspaceData {
  pods: Pod[];
  processes: ProcessItem[];
  employees: Employee[];
  brands: Brand[];
  rules: BrandProcessRule[];
  assignments: Assignment[];
  leaves: LeaveRequest[];
  holidays: PublicHoliday[];
}
