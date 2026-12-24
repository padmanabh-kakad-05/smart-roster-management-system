export type UserRole = "OPS_MANAGER" | "POD_LEAD" | "EMPLOYEE";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  podId?: string;
  employeeId?: string;
}

export interface DemoAccount extends AuthUser {
  password: string;
  description: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "usr-ops",
    name: "Operations Manager",
    email: "ops@datastraw.local",
    password: "OpsManager@2026",
    role: "OPS_MANAGER",
    description: "Full access to all pods, roster generation, conflict resolution, and setup.",
  },
  {
    id: "usr-lead",
    name: "Aarav Mehta (Pod Lead)",
    email: "aarav@datastraw.local",
    password: "PodLead@2026",
    role: "POD_LEAD",
    podId: "pod-1",
    employeeId: "emp-1",
    description: "Scoped to Pod Alpha: manage pod schedules, edits, and conflicts.",
  },
  {
    id: "usr-emp",
    name: "Priya Sharma (Employee)",
    email: "priya@datastraw.local",
    password: "Employee@2026",
    role: "EMPLOYEE",
    podId: "pod-1",
    employeeId: "emp-2",
    description: "Read-only personal schedule view.",
  },
];

export function authenticateUser(email: string, password: string): AuthUser | null {
  const normalized = email.trim().toLowerCase();
  const match = DEMO_ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === normalized && acc.password === password
  );
  if (!match) return null;
  return {
    id: match.id,
    name: match.name,
    email: match.email,
    role: match.role,
    podId: match.podId,
    employeeId: match.employeeId,
  };
}

export function canGenerateRoster(user: AuthUser): boolean {
  return user.role === "OPS_MANAGER";
}

export function canAccessSetup(user: AuthUser): boolean {
  return user.role === "OPS_MANAGER";
}

export function canEditRosterCell(user: AuthUser, targetPodId: string): boolean {
  if (user.role === "OPS_MANAGER") return true;
  if (user.role === "POD_LEAD") return user.podId === targetPodId;
  return false;
}

export function canResolveConflicts(user: AuthUser): boolean {
  return user.role === "OPS_MANAGER" || user.role === "POD_LEAD";
}
