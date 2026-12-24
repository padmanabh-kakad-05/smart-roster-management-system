import {
  Assignment,
  Brand,
  BrandProcessRule,
  Employee,
  LeaveRequest,
  Pod,
  ProcessItem,
  PublicHoliday,
  WorkspaceData,
} from "@/types/roster";

export const DEFAULT_PODS: Pod[] = [
  { id: "pod-1", name: "Pod Alpha (Beauty & Wellness)", leadId: "emp-1" },
  { id: "pod-2", name: "Pod Beta (Food & Beverage)", leadId: "emp-9" },
  { id: "pod-3", name: "Pod Gamma (Fashion & Lifestyle)", leadId: "emp-17" },
  { id: "pod-4", name: "Pod Delta (Home & Electronics)", leadId: "emp-25" },
];

export const DEFAULT_PROCESSES: ProcessItem[] = [
  { id: "proc-cs", code: "CS", name: "Customer Support" },
  { id: "proc-acc", code: "ACC", name: "Abandoned Cart Conversions" },
  { id: "proc-ret", code: "RET", name: "Retention" },
  { id: "proc-ndr", code: "NDR", name: "Non-Delivery Report" },
  { id: "proc-ops", code: "OPS", name: "Brand Operations" },
];

export const DEFAULT_EMPLOYEES: Employee[] = [
  { id: "emp-1", name: "Aarav Mehta", role: "Pod Lead", podId: "pod-1", isPodLead: true, skills: ["proc-cs", "proc-acc", "proc-ret", "proc-ndr"], preferredWeeklyOff: 0, shiftType: "DAY", maxBrandsPerDay: 3 },
  { id: "emp-2", name: "Priya Sharma", role: "CX Specialist", podId: "pod-1", isPodLead: false, skills: ["proc-cs", "proc-acc", "proc-ndr"], preferredWeeklyOff: 0, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-3", name: "Rohan Verma", role: "CX Specialist", podId: "pod-1", isPodLead: false, skills: ["proc-cs", "proc-ret", "proc-ops"], preferredWeeklyOff: 1, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-4", name: "Sneha Nair", role: "CX Specialist", podId: "pod-1", isPodLead: false, skills: ["proc-cs", "proc-acc", "proc-ndr"], preferredWeeklyOff: 2, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-5", name: "Vikram Joshi", role: "Retention Specialist", podId: "pod-1", isPodLead: false, skills: ["proc-cs", "proc-ret", "proc-acc"], preferredWeeklyOff: 3, shiftType: "EVENING", maxBrandsPerDay: 2 },
  { id: "emp-6", name: "Ananya Iyer", role: "CX Specialist", podId: "pod-1", isPodLead: false, skills: ["proc-cs", "proc-ndr", "proc-ops"], preferredWeeklyOff: 4, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-7", name: "Karan Patel", role: "ACC Specialist", podId: "pod-1", isPodLead: false, skills: ["proc-acc", "proc-cs"], preferredWeeklyOff: 5, shiftType: "EVENING", maxBrandsPerDay: 2 },
  { id: "emp-8", name: "Meera Krishnan", role: "NDR Specialist", podId: "pod-1", isPodLead: false, skills: ["proc-ndr", "proc-cs", "proc-ret"], preferredWeeklyOff: 6, shiftType: "DAY", maxBrandsPerDay: 2 },

  { id: "emp-9", name: "Siddharth Rao", role: "Pod Lead", podId: "pod-2", isPodLead: true, skills: ["proc-cs", "proc-acc", "proc-ret", "proc-ndr"], preferredWeeklyOff: 0, shiftType: "DAY", maxBrandsPerDay: 3 },
  { id: "emp-10", name: "Divya Menon", role: "CX Specialist", podId: "pod-2", isPodLead: false, skills: ["proc-cs", "proc-acc", "proc-ndr"], preferredWeeklyOff: 0, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-11", name: "Arjun Kulkarni", role: "CX Specialist", podId: "pod-2", isPodLead: false, skills: ["proc-cs", "proc-ret"], preferredWeeklyOff: 1, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-12", name: "Neha Kapoor", role: "CX Specialist", podId: "pod-2", isPodLead: false, skills: ["proc-cs", "proc-acc", "proc-ndr"], preferredWeeklyOff: 2, shiftType: "EVENING", maxBrandsPerDay: 2 },
  { id: "emp-13", name: "Aditya Malhotra", role: "Retention Specialist", podId: "pod-2", isPodLead: false, skills: ["proc-ret", "proc-cs", "proc-ops"], preferredWeeklyOff: 3, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-14", name: "Pooja Deshmukh", role: "CX Specialist", podId: "pod-2", isPodLead: false, skills: ["proc-cs", "proc-ndr"], preferredWeeklyOff: 4, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-15", name: "Rahul Saxena", role: "ACC Specialist", podId: "pod-2", isPodLead: false, skills: ["proc-acc", "proc-cs", "proc-ret"], preferredWeeklyOff: 5, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-16", name: "Tanvi Bhatia", role: "CX Specialist", podId: "pod-2", isPodLead: false, skills: ["proc-cs", "proc-ndr", "proc-acc"], preferredWeeklyOff: 6, shiftType: "EVENING", maxBrandsPerDay: 2 },

  { id: "emp-17", name: "Nikhil Bansal", role: "Pod Lead", podId: "pod-3", isPodLead: true, skills: ["proc-cs", "proc-acc", "proc-ret", "proc-ndr", "proc-ops"], preferredWeeklyOff: 0, shiftType: "DAY", maxBrandsPerDay: 3 },
  { id: "emp-18", name: "Ishita Gupta", role: "CX Specialist", podId: "pod-3", isPodLead: false, skills: ["proc-cs", "proc-acc", "proc-ndr"], preferredWeeklyOff: 0, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-19", name: "Manish Tiwari", role: "CX Specialist", podId: "pod-3", isPodLead: false, skills: ["proc-cs", "proc-ret", "proc-ops"], preferredWeeklyOff: 1, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-20", name: "Riya Choudhary", role: "CX Specialist", podId: "pod-3", isPodLead: false, skills: ["proc-cs", "proc-acc", "proc-ndr"], preferredWeeklyOff: 2, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-21", name: "Varun Sethi", role: "NDR Specialist", podId: "pod-3", isPodLead: false, skills: ["proc-ndr", "proc-cs"], preferredWeeklyOff: 3, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-22", name: "Kavya Reddy", role: "ACC Specialist", podId: "pod-3", isPodLead: false, skills: ["proc-acc", "proc-cs", "proc-ret"], preferredWeeklyOff: 4, shiftType: "EVENING", maxBrandsPerDay: 2 },
  { id: "emp-23", name: "Harshvardhan Roy", role: "CX Specialist", podId: "pod-3", isPodLead: false, skills: ["proc-cs", "proc-ndr", "proc-ops"], preferredWeeklyOff: 5, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-24", name: "Simran Kaur", role: "Retention Specialist", podId: "pod-3", isPodLead: false, skills: ["proc-ret", "proc-cs", "proc-acc"], preferredWeeklyOff: 6, shiftType: "DAY", maxBrandsPerDay: 2 },

  { id: "emp-25", name: "Gaurav Agarwal", role: "Pod Lead", podId: "pod-4", isPodLead: true, skills: ["proc-cs", "proc-acc", "proc-ret", "proc-ndr"], preferredWeeklyOff: 0, shiftType: "DAY", maxBrandsPerDay: 3 },
  { id: "emp-26", name: "Shreya Sengupta", role: "CX Specialist", podId: "pod-4", isPodLead: false, skills: ["proc-cs", "proc-acc", "proc-ndr"], preferredWeeklyOff: 0, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-27", name: "Deepak Chauhan", role: "CX Specialist", podId: "pod-4", isPodLead: false, skills: ["proc-cs", "proc-ret", "proc-ops"], preferredWeeklyOff: 1, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-28", name: "Nandini Bose", role: "CX Specialist", podId: "pod-4", isPodLead: false, skills: ["proc-cs", "proc-acc", "proc-ndr"], preferredWeeklyOff: 2, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-29", name: "Yashwant Hegde", role: "NDR Specialist", podId: "pod-4", isPodLead: false, skills: ["proc-ndr", "proc-cs"], preferredWeeklyOff: 3, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-30", name: "Aishwarya Pillai", role: "CX Specialist", podId: "pod-4", isPodLead: false, skills: ["proc-cs", "proc-ret", "proc-acc"], preferredWeeklyOff: 4, shiftType: "EVENING", maxBrandsPerDay: 2 },
  { id: "emp-31", name: "Pranav Gokhale", role: "CX Specialist", podId: "pod-4", isPodLead: false, skills: ["proc-cs", "proc-ndr", "proc-ops"], preferredWeeklyOff: 5, shiftType: "DAY", maxBrandsPerDay: 2 },
  { id: "emp-32", name: "Bhavna Trivedi", role: "CX Specialist", podId: "pod-4", isPodLead: false, skills: ["proc-cs", "proc-acc", "proc-ret"], preferredWeeklyOff: 6, shiftType: "DAY", maxBrandsPerDay: 2 },
];

export const DEFAULT_BRANDS: Brand[] = [
  { id: "brand-1", name: "GlowCraft Botanics", podId: "pod-1", category: "Skincare" },
  { id: "brand-2", name: "AuraMint Care", podId: "pod-1", category: "Personal Care" },
  { id: "brand-3", name: "SereneHair Labs", podId: "pod-1", category: "Haircare" },
  { id: "brand-4", name: "NutriPulse Daily", podId: "pod-1", category: "Supplements" },
  { id: "brand-5", name: "RoastCraft Coffee", podId: "pod-2", category: "Beverages" },
  { id: "brand-6", name: "Millets & More", podId: "pod-2", category: "Healthy Snacks" },
  { id: "brand-7", name: "ZestBowl Kitchen", podId: "pod-2", category: "Packaged Food" },
  { id: "brand-8", name: "TeaVeda Blends", podId: "pod-2", category: "Beverages" },
  { id: "brand-9", name: "LoomThread Studio", podId: "pod-3", category: "Apparel" },
  { id: "brand-10", name: "StrideSole Footwear", podId: "pod-3", category: "Footwear" },
  { id: "brand-11", name: "CarryKraft Bags", podId: "pod-3", category: "Accessories" },
  { id: "brand-12", name: "DenimCo Street", podId: "pod-3", category: "Apparel" },
  { id: "brand-13", name: "VoltNest Audio", podId: "pod-4", category: "Audio Tech" },
  { id: "brand-14", name: "LumiHome Lighting", podId: "pod-4", category: "Home Decor" },
  { id: "brand-15", name: "ChefEdge Cookware", podId: "pod-4", category: "Kitchen" },
  { id: "brand-16", name: "PureAir Living", podId: "pod-4", category: "Appliances" },
  { id: "brand-17", name: "VelvetSkin D2C", podId: "pod-1", category: "Flagship Beauty" },
  { id: "brand-18", name: "UrbanBrew Co", podId: "pod-2", category: "Flagship Beverage" },
  { id: "brand-19", name: "PeakFit Gear", podId: "pod-3", category: "Athleisure" },
  { id: "brand-20", name: "SmartNest Gadgets", podId: "pod-4", category: "Smart Home" },
];

export const DEFAULT_RULES: BrandProcessRule[] = [
  { id: "rule-1", brandId: "brand-1", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-2", brandId: "brand-1", processId: "proc-acc", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-3", brandId: "brand-2", processId: "proc-cs", calendarType: "EXCEPT_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-4", brandId: "brand-2", processId: "proc-ndr", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-5", brandId: "brand-3", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-6", brandId: "brand-3", processId: "proc-ret", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-7", brandId: "brand-4", processId: "proc-cs", calendarType: "EXCEPT_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-8", brandId: "brand-4", processId: "proc-ndr", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },

  { id: "rule-9", brandId: "brand-5", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-10", brandId: "brand-5", processId: "proc-acc", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-11", brandId: "brand-6", processId: "proc-cs", calendarType: "EXCEPT_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-12", brandId: "brand-7", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-13", brandId: "brand-7", processId: "proc-ops", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-14", brandId: "brand-8", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-15", brandId: "brand-8", processId: "proc-ndr", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },

  { id: "rule-16", brandId: "brand-9", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-17", brandId: "brand-9", processId: "proc-acc", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-18", brandId: "brand-10", processId: "proc-cs", calendarType: "EXCEPT_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-19", brandId: "brand-10", processId: "proc-ndr", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-20", brandId: "brand-11", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-21", brandId: "brand-12", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-22", brandId: "brand-12", processId: "proc-ret", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },

  { id: "rule-23", brandId: "brand-13", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-24", brandId: "brand-14", processId: "proc-cs", calendarType: "EXCEPT_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-25", brandId: "brand-14", processId: "proc-ndr", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-26", brandId: "brand-15", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-27", brandId: "brand-16", processId: "proc-cs", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-28", brandId: "brand-16", processId: "proc-ops", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },

  { id: "rule-29", brandId: "brand-17", processId: "proc-cs", calendarType: "365_DAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-30", brandId: "brand-17", processId: "proc-acc", calendarType: "EXCEPT_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "EVENING" },
  { id: "rule-31", brandId: "brand-17", processId: "proc-ndr", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },

  { id: "rule-32", brandId: "brand-18", processId: "proc-cs", calendarType: "365_DAYS", minStaffPerDay: 1, dayOverrides: { 1: 2, 5: 2 }, requiredShift: "DAY" },
  { id: "rule-33", brandId: "brand-18", processId: "proc-ret", calendarType: "EXCEPT_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },

  { id: "rule-34", brandId: "brand-19", processId: "proc-cs", calendarType: "365_DAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
  { id: "rule-35", brandId: "brand-19", processId: "proc-acc", calendarType: "EXCEPT_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "EVENING" },

  { id: "rule-36", brandId: "brand-20", processId: "proc-cs", calendarType: "365_DAYS", minStaffPerDay: 1, dayOverrides: { 6: 2 }, requiredShift: "DAY" },
  { id: "rule-37", brandId: "brand-20", processId: "proc-ndr", calendarType: "NO_SUNDAYS_OR_HOLIDAYS", minStaffPerDay: 1, dayOverrides: {}, requiredShift: "DAY" },
];

export const DEFAULT_ASSIGNMENTS: Assignment[] = [
  { id: "asg-1", brandId: "brand-1", processId: "proc-cs", employeeId: "emp-2", isPrimary: true },
  { id: "asg-2", brandId: "brand-1", processId: "proc-acc", employeeId: "emp-2", isPrimary: true },

  { id: "asg-3", brandId: "brand-2", processId: "proc-cs", employeeId: "emp-3", isPrimary: true },
  { id: "asg-4", brandId: "brand-2", processId: "proc-ndr", employeeId: "emp-3", isPrimary: true },

  { id: "asg-5", brandId: "brand-3", processId: "proc-cs", employeeId: "emp-4", isPrimary: true },
  { id: "asg-6", brandId: "brand-3", processId: "proc-ret", employeeId: "emp-4", isPrimary: true },

  { id: "asg-7", brandId: "brand-4", processId: "proc-cs", employeeId: "emp-6", isPrimary: true },
  { id: "asg-8", brandId: "brand-4", processId: "proc-ndr", employeeId: "emp-6", isPrimary: true },

  { id: "asg-9", brandId: "brand-5", processId: "proc-cs", employeeId: "emp-10", isPrimary: true },
  { id: "asg-10", brandId: "brand-5", processId: "proc-acc", employeeId: "emp-10", isPrimary: true },

  { id: "asg-11", brandId: "brand-6", processId: "proc-cs", employeeId: "emp-11", isPrimary: true },

  { id: "asg-12", brandId: "brand-7", processId: "proc-cs", employeeId: "emp-13", isPrimary: true },
  { id: "asg-13", brandId: "brand-7", processId: "proc-ops", employeeId: "emp-13", isPrimary: true },

  { id: "asg-14", brandId: "brand-8", processId: "proc-cs", employeeId: "emp-14", isPrimary: true },
  { id: "asg-15", brandId: "brand-8", processId: "proc-ndr", employeeId: "emp-14", isPrimary: true },

  { id: "asg-16", brandId: "brand-9", processId: "proc-cs", employeeId: "emp-18", isPrimary: true },
  { id: "asg-17", brandId: "brand-9", processId: "proc-acc", employeeId: "emp-18", isPrimary: true },

  { id: "asg-18", brandId: "brand-10", processId: "proc-cs", employeeId: "emp-20", isPrimary: true },
  { id: "asg-19", brandId: "brand-10", processId: "proc-ndr", employeeId: "emp-20", isPrimary: true },

  { id: "asg-20", brandId: "brand-11", processId: "proc-cs", employeeId: "emp-23", isPrimary: true },

  { id: "asg-21", brandId: "brand-12", processId: "proc-cs", employeeId: "emp-24", isPrimary: true },
  { id: "asg-22", brandId: "brand-12", processId: "proc-ret", employeeId: "emp-24", isPrimary: true },

  { id: "asg-23", brandId: "brand-13", processId: "proc-cs", employeeId: "emp-26", isPrimary: true },

  { id: "asg-24", brandId: "brand-14", processId: "proc-cs", employeeId: "emp-28", isPrimary: true },
  { id: "asg-25", brandId: "brand-14", processId: "proc-ndr", employeeId: "emp-28", isPrimary: true },

  { id: "asg-26", brandId: "brand-15", processId: "proc-cs", employeeId: "emp-31", isPrimary: true },

  { id: "asg-27", brandId: "brand-16", processId: "proc-cs", employeeId: "emp-32", isPrimary: true },
  { id: "asg-28", brandId: "brand-16", processId: "proc-ops", employeeId: "emp-32", isPrimary: true },

  { id: "asg-29", brandId: "brand-17", processId: "proc-cs", employeeId: "emp-5", isPrimary: true },
  { id: "asg-30", brandId: "brand-17", processId: "proc-acc", employeeId: "emp-7", isPrimary: true },
  { id: "asg-31", brandId: "brand-17", processId: "proc-ndr", employeeId: "emp-8", isPrimary: true },

  { id: "asg-32", brandId: "brand-18", processId: "proc-cs", employeeId: "emp-12", isPrimary: true },
  { id: "asg-33", brandId: "brand-18", processId: "proc-cs", employeeId: "emp-15", isPrimary: false },
  { id: "asg-34", brandId: "brand-18", processId: "proc-ret", employeeId: "emp-16", isPrimary: true },

  { id: "asg-35", brandId: "brand-19", processId: "proc-cs", employeeId: "emp-19", isPrimary: true },
  { id: "asg-36", brandId: "brand-19", processId: "proc-acc", employeeId: "emp-22", isPrimary: true },
  { id: "asg-37", brandId: "brand-19", processId: "proc-cs", employeeId: "emp-21", isPrimary: false },

  { id: "asg-38", brandId: "brand-20", processId: "proc-cs", employeeId: "emp-27", isPrimary: true },
  { id: "asg-39", brandId: "brand-20", processId: "proc-cs", employeeId: "emp-30", isPrimary: false },
  { id: "asg-40", brandId: "brand-20", processId: "proc-ndr", employeeId: "emp-29", isPrimary: true },

  { id: "asg-41", brandId: "brand-11", processId: "proc-cs", employeeId: "emp-19", isPrimary: false },
  { id: "asg-42", brandId: "brand-15", processId: "proc-cs", employeeId: "emp-27", isPrimary: false },
];

export const DEFAULT_HOLIDAYS: PublicHoliday[] = [
  { id: "hol-1", date: "2026-12-25", name: "Christmas Day" },
  { id: "hol-2", date: "2027-01-01", name: "New Year's Day" },
  { id: "hol-3", date: "2027-01-26", name: "Republic Day" },
  { id: "hol-4", date: "2027-03-04", name: "Holi" },
];

export const DEFAULT_LEAVES: LeaveRequest[] = [
  {
    id: "lv-1",
    employeeId: "emp-2",
    startDate: "2026-12-28",
    endDate: "2026-12-29",
    type: "PLANNED_LEAVE",
    status: "APPROVED",
    reason: "Year-end family trip",
  },
  {
    id: "lv-2",
    employeeId: "emp-12",
    startDate: "2026-12-26",
    endDate: "2026-12-26",
    type: "COMP_OFF",
    status: "APPROVED",
    reason: "Comp-off for weekend campaign",
  },
  {
    id: "lv-3",
    employeeId: "emp-19",
    startDate: "2027-01-05",
    endDate: "2027-01-06",
    type: "PLANNED_LEAVE",
    status: "APPROVED",
    reason: "Personal leave",
  },
  {
    id: "lv-4",
    employeeId: "emp-27",
    startDate: "2027-01-12",
    endDate: "2027-01-13",
    type: "PLANNED_LEAVE",
    status: "APPROVED",
    reason: "Medical appointment",
  },
];

export function createInitialWorkspaceData(): WorkspaceData {
  return {
    pods: DEFAULT_PODS.map((p) => ({ ...p })),
    processes: DEFAULT_PROCESSES.map((p) => ({ ...p })),
    employees: DEFAULT_EMPLOYEES.map((e) => ({ ...e, skills: [...e.skills] })),
    brands: DEFAULT_BRANDS.map((b) => ({ ...b })),
    rules: DEFAULT_RULES.map((r) => ({ ...r, dayOverrides: { ...r.dayOverrides } })),
    assignments: DEFAULT_ASSIGNMENTS.map((a) => ({ ...a })),
    leaves: DEFAULT_LEAVES.map((l) => ({ ...l })),
    holidays: DEFAULT_HOLIDAYS.map((h) => ({ ...h })),
  };
}
