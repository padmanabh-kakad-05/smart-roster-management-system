import {
  BackupCandidate,
  BrandCoverageDay,
  BrandProcessRule,
  CellAssignment,
  ConflictItem,
  DayWorkStatus,
  LeaveRequest,
  RosterCell,
  RosterPlanMetrics,
  ShiftType,
  WorkspaceData,
} from "@/types/roster";

export type GenerationStrategy = "COVERAGE_FIRST" | "PREFERENCE_STRICT";

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function getMonthDates(year: number, month: number): string[] {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const dates: string[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    dates.push(`${year}-${pad2(month)}-${pad2(d)}`);
  }
  return dates;
}

export function getDayOfWeek(dateStr: string): number {
  return new Date(`${dateStr}T00:00:00Z`).getUTCDay();
}

export function getDayLabel(dow: number): string {
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return labels[dow] ?? "";
}

export function isRuleActiveOnDate(
  rule: BrandProcessRule,
  dateStr: string,
  holidaySet: Set<string>
): boolean {
  const dow = getDayOfWeek(dateStr);
  const isHoliday = holidaySet.has(dateStr);
  if (rule.calendarType === "365_DAYS") {
    return true;
  }
  if (rule.calendarType === "EXCEPT_HOLIDAYS") {
    return !isHoliday;
  }
  return dow !== 0 && !isHoliday;
}

export function getRequiredStaffCount(
  rule: BrandProcessRule,
  dateStr: string,
  holidaySet: Set<string>
): number {
  if (!isRuleActiveOnDate(rule, dateStr, holidaySet)) {
    return 0;
  }
  const dow = getDayOfWeek(dateStr);
  if (rule.dayOverrides && typeof rule.dayOverrides[dow] === "number") {
    return rule.dayOverrides[dow];
  }
  return rule.minStaffPerDay;
}

export function getApprovedLeaveForEmployeeOnDate(
  leaves: LeaveRequest[],
  employeeId: string,
  dateStr: string
): LeaveRequest | undefined {
  return leaves.find(
    (l) =>
      l.employeeId === employeeId &&
      l.status === "APPROVED" &&
      dateStr >= l.startDate &&
      dateStr <= l.endDate
  );
}

export function areShiftsCompatible(shifts: ShiftType[]): boolean {
  const hasDay = shifts.includes("DAY");
  const hasEvening = shifts.includes("EVENING");
  return !(hasDay && hasEvening);
}

export function generateMonthlyRoster(
  data: WorkspaceData,
  year: number,
  month: number,
  strategy: GenerationStrategy = "COVERAGE_FIRST"
): RosterCell[] {
  const dates = getMonthDates(year, month);
  const holidaySet = new Set(data.holidays.map((h) => h.date));
  const cells: RosterCell[] = [];

  const employeeAssignmentsMap = new Map<string, { brandId: string; processId: string; isPrimary: boolean }[]>();
  for (const emp of data.employees) {
    employeeAssignmentsMap.set(emp.id, []);
  }
  for (const asg of data.assignments) {
    const list = employeeAssignmentsMap.get(asg.employeeId);
    if (list) {
      list.push({ brandId: asg.brandId, processId: asg.processId, isPrimary: asg.isPrimary });
    }
  }

  const ruleMap = new Map<string, BrandProcessRule>();
  for (const rule of data.rules) {
    ruleMap.set(`${rule.brandId}::${rule.processId}`, rule);
  }

  const assignmentCountByBrandProcess = new Map<string, number>();
  for (const asg of data.assignments) {
    const key = `${asg.brandId}::${asg.processId}`;
    assignmentCountByBrandProcess.set(key, (assignmentCountByBrandProcess.get(key) ?? 0) + 1);
  }

  const weeklyOffGivenByEmpWeek = new Map<string, number>();

  for (const dateStr of dates) {
    const dow = getDayOfWeek(dateStr);
    const isHoliday = holidaySet.has(dateStr);
    const weekNumber = Math.floor((parseInt(dateStr.slice(8, 10), 10) - 1) / 7);

    for (const emp of data.employees) {
      const leave = getApprovedLeaveForEmployeeOnDate(data.leaves, emp.id, dateStr);
      if (leave) {
        cells.push({
          date: dateStr,
          employeeId: emp.id,
          status: leave.type,
          assignments: [],
          isManualEdit: false,
        });
        continue;
      }

      const empAssignments = employeeAssignmentsMap.get(emp.id) ?? [];
      const activeAssignmentsForDay: CellAssignment[] = [];

      for (const asg of empAssignments) {
        const rule = ruleMap.get(`${asg.brandId}::${asg.processId}`);
        if (!rule) continue;
        const reqCount = getRequiredStaffCount(rule, dateStr, holidaySet);
        if (reqCount > 0) {
          activeAssignmentsForDay.push({
            brandId: asg.brandId,
            processId: asg.processId,
            shift: rule.requiredShift,
          });
        }
      }

      const isPreferredOff = dow === emp.preferredWeeklyOff;
      const weekKey = `${emp.id}::${weekNumber}`;
      const offCountThisWeek = weeklyOffGivenByEmpWeek.get(weekKey) ?? 0;

      if (activeAssignmentsForDay.length === 0) {
        const status: DayWorkStatus = isHoliday
          ? "PUBLIC_HOLIDAY"
          : isPreferredOff || offCountThisWeek === 0
          ? "WEEKLY_OFF"
          : "WEEKLY_OFF";
        if (status === "WEEKLY_OFF") {
          weeklyOffGivenByEmpWeek.set(weekKey, offCountThisWeek + 1);
        }
        cells.push({
          date: dateStr,
          employeeId: emp.id,
          status,
          assignments: [],
          isManualEdit: false,
        });
        continue;
      }

      if (strategy === "PREFERENCE_STRICT" && isPreferredOff) {
        weeklyOffGivenByEmpWeek.set(weekKey, offCountThisWeek + 1);
        cells.push({
          date: dateStr,
          employeeId: emp.id,
          status: "WEEKLY_OFF",
          assignments: [],
          isManualEdit: false,
        });
        continue;
      }

      let canTakeOffSafely = true;
      for (const act of activeAssignmentsForDay) {
        const rule = ruleMap.get(`${act.brandId}::${act.processId}`);
        if (!rule) continue;
        const reqCount = getRequiredStaffCount(rule, dateStr, holidaySet);
        const totalAssignedToSlot = assignmentCountByBrandProcess.get(`${act.brandId}::${act.processId}`) ?? 0;
        const availablePeers = data.assignments.filter((a) => {
          if (a.brandId !== act.brandId || a.processId !== act.processId || a.employeeId === emp.id) {
            return false;
          }
          const peerLeave = getApprovedLeaveForEmployeeOnDate(data.leaves, a.employeeId, dateStr);
          if (peerLeave) return false;
          const peer = data.employees.find((e) => e.id === a.employeeId);
          if (peer && peer.preferredWeeklyOff === dow && dow < emp.preferredWeeklyOff) {
            return false;
          }
          return true;
        });
        if (totalAssignedToSlot <= reqCount || availablePeers.length < reqCount) {
          canTakeOffSafely = false;
          break;
        }
      }

      if (isPreferredOff && canTakeOffSafely) {
        weeklyOffGivenByEmpWeek.set(weekKey, offCountThisWeek + 1);
        cells.push({
          date: dateStr,
          employeeId: emp.id,
          status: "WEEKLY_OFF",
          assignments: [],
          isManualEdit: false,
        });
        continue;
      }

      if (!isPreferredOff && offCountThisWeek === 0 && canTakeOffSafely && dow === 6) {
        weeklyOffGivenByEmpWeek.set(weekKey, offCountThisWeek + 1);
        cells.push({
          date: dateStr,
          employeeId: emp.id,
          status: "WEEKLY_OFF",
          assignments: [],
          isManualEdit: false,
        });
        continue;
      }

      cells.push({
        date: dateStr,
        employeeId: emp.id,
        status: "WORKING",
        assignments: activeAssignmentsForDay,
        isManualEdit: false,
      });
    }
  }

  return cells;
}

export function validateRoster(
  data: WorkspaceData,
  cells: RosterCell[],
  year: number,
  month: number
): {
  conflicts: ConflictItem[];
  coverage: BrandCoverageDay[];
  metrics: RosterPlanMetrics;
} {
  const dates = getMonthDates(year, month);
  const holidaySet = new Set(data.holidays.map((h) => h.date));
  const conflicts: ConflictItem[] = [];
  const coverage: BrandCoverageDay[] = [];

  const brandMap = new Map(data.brands.map((b) => [b.id, b]));
  const processMap = new Map(data.processes.map((p) => [p.id, p]));
  const employeeMap = new Map(data.employees.map((e) => [e.id, e]));

  const cellMap = new Map<string, RosterCell>();
  for (const cell of cells) {
    cellMap.set(`${cell.date}::${cell.employeeId}`, cell);
  }

  let totalRequiredSlots = 0;
  let coveredSlots = 0;
  let preferenceEligibleDays = 0;
  let preferenceHonoredDays = 0;

  for (const dateStr of dates) {
    const dow = getDayOfWeek(dateStr);

    for (const emp of data.employees) {
      const cell = cellMap.get(`${dateStr}::${emp.id}`);
      if (!cell) continue;

      if (dow === emp.preferredWeeklyOff) {
        preferenceEligibleDays++;
        if (cell.status !== "WORKING") {
          preferenceHonoredDays++;
        } else {
          conflicts.push({
            id: `pref-${dateStr}-${emp.id}`,
            severity: "SOFT",
            category: "PREFERENCE_VIOLATION",
            date: dateStr,
            employeeId: emp.id,
            message: `${emp.name} is scheduled to work on their preferred weekly off (${getDayLabel(dow)}).`,
            suggestion: "Mandatory client coverage took priority. Consider granting a comp-off or rotating coverage.",
          });
        }
      }

      if (cell.status === "WORKING") {
        const leave = getApprovedLeaveForEmployeeOnDate(data.leaves, emp.id, dateStr);
        if (leave) {
          conflicts.push({
            id: `leave-${dateStr}-${emp.id}`,
            severity: "HARD",
            category: "LEAVE_CONFLICT",
            date: dateStr,
            employeeId: emp.id,
            message: `${emp.name} is marked WORKING on ${dateStr} despite approved ${leave.type.replace("_", " ").toLowerCase()}.`,
            suggestion: "Switch employee status to leave/unavailable and assign a backup resource.",
          });
        }

        const shifts = cell.assignments.map((a) => a.shift);
        if (!areShiftsCompatible(shifts)) {
          conflicts.push({
            id: `shift-${dateStr}-${emp.id}`,
            severity: "HARD",
            category: "INCOMPATIBLE_SHIFT",
            date: dateStr,
            employeeId: emp.id,
            message: `${emp.name} is assigned both DAY and EVENING shifts on ${dateStr}.`,
            suggestion: "Reassign one of the conflicting brand-process shifts to another team member.",
          });
        }

        const uniqueBrands = new Set(cell.assignments.map((a) => a.brandId));
        if (uniqueBrands.size > emp.maxBrandsPerDay) {
          conflicts.push({
            id: `multibrand-${dateStr}-${emp.id}`,
            severity: "SOFT",
            category: "MULTI_BRAND_GAP",
            date: dateStr,
            employeeId: emp.id,
            message: `${emp.name} is handling ${uniqueBrands.size} brands on ${dateStr} (max recommended: ${emp.maxBrandsPerDay}).`,
            suggestion: "Consider offloading one brand process to a peer in the same pod.",
          });
        }
      }
    }

    for (const rule of data.rules) {
      const reqCount = getRequiredStaffCount(rule, dateStr, holidaySet);
      const isRequiredDay = reqCount > 0;

      const workingEmployeeIds: string[] = [];
      for (const emp of data.employees) {
        const cell = cellMap.get(`${dateStr}::${emp.id}`);
        if (
          cell &&
          cell.status === "WORKING" &&
          cell.assignments.some((a) => a.brandId === rule.brandId && a.processId === rule.processId)
        ) {
          workingEmployeeIds.push(emp.id);
        }
      }

      const isCovered = !isRequiredDay || workingEmployeeIds.length >= reqCount;
      coverage.push({
        date: dateStr,
        brandId: rule.brandId,
        processId: rule.processId,
        requiredCount: reqCount,
        assignedEmployeeIds: workingEmployeeIds,
        isRequiredDay,
        isCovered,
      });

      if (isRequiredDay) {
        totalRequiredSlots++;
        if (isCovered) {
          coveredSlots++;
        } else {
          const brand = brandMap.get(rule.brandId);
          const proc = processMap.get(rule.processId);
          const assignedToRule = data.assignments
            .filter((a) => a.brandId === rule.brandId && a.processId === rule.processId)
            .map((a) => employeeMap.get(a.employeeId)?.name ?? a.employeeId);

          if (workingEmployeeIds.length === 0) {
            conflicts.push({
              id: `nocov-${dateStr}-${rule.brandId}-${rule.processId}`,
              severity: "HARD",
              category: "NO_COVERAGE",
              date: dateStr,
              brandId: rule.brandId,
              processId: rule.processId,
              message: `${brand?.name ?? rule.brandId} (${proc?.code ?? rule.processId}) has 0 coverage on ${dateStr}. Required: ${reqCount}.`,
              suggestion:
                assignedToRule.length > 0
                  ? `Assigned staff (${assignedToRule.join(", ")}) unavailable. Assign a backup from ${brand?.podId ?? "pod"}.`
                  : "No employee is assigned to this brand-process. Add an assignment.",
            });
          } else {
            conflicts.push({
              id: `under-${dateStr}-${rule.brandId}-${rule.processId}`,
              severity: "HARD",
              category: "UNDERSTAFFED",
              date: dateStr,
              brandId: rule.brandId,
              processId: rule.processId,
              message: `${brand?.name ?? rule.brandId} (${proc?.code ?? rule.processId}) is understaffed on ${dateStr}: ${workingEmployeeIds.length}/${reqCount} working.`,
              suggestion: "Assign a secondary or backup employee to meet minimum staffing.",
            });
          }
        }
      }
    }
  }

  const hardConflicts = conflicts.filter((c) => c.severity === "HARD").length;
  const softWarnings = conflicts.filter((c) => c.severity === "SOFT").length;
  const coveragePercent =
    totalRequiredSlots === 0 ? 100 : Math.round((coveredSlots / totalRequiredSlots) * 100);
  const preferenceMatchPercent =
    preferenceEligibleDays === 0
      ? 100
      : Math.round((preferenceHonoredDays / preferenceEligibleDays) * 100);

  return {
    conflicts,
    coverage,
    metrics: {
      totalRequiredSlots,
      coveredSlots,
      coveragePercent,
      hardConflicts,
      softWarnings,
      preferenceMatchPercent,
    },
  };
}

export function findBackupCandidates(
  data: WorkspaceData,
  cells: RosterCell[],
  dateStr: string,
  brandId: string,
  processId: string
): BackupCandidate[] {
  const brand = data.brands.find((b) => b.id === brandId);
  const rule = data.rules.find((r) => r.brandId === brandId && r.processId === processId);
  const cellMap = new Map(cells.map((c) => [`${c.date}::${c.employeeId}`, c]));

  const candidates: BackupCandidate[] = [];

  for (const emp of data.employees) {
    const leave = getApprovedLeaveForEmployeeOnDate(data.leaves, emp.id, dateStr);
    if (leave) continue;

    const cell = cellMap.get(`${dateStr}::${emp.id}`);
    if (cell && (cell.status === "PLANNED_LEAVE" || cell.status === "COMP_OFF" || cell.status === "UNAVAILABLE")) {
      continue;
    }

    const alreadyCoveringThis = cell?.assignments.some(
      (a) => a.brandId === brandId && a.processId === processId
    );
    if (alreadyCoveringThis) continue;

    let score = 0;
    const reasons: string[] = [];

    if (brand && emp.podId === brand.podId) {
      score += 40;
      reasons.push("Same pod");
    }

    if (emp.skills.includes(processId)) {
      score += 35;
      reasons.push("Process skilled");
    }

    const currentBrands = new Set(cell?.assignments.map((a) => a.brandId) ?? []);
    if (currentBrands.size < emp.maxBrandsPerDay) {
      score += 20;
      reasons.push(`Capacity (${currentBrands.size}/${emp.maxBrandsPerDay} brands)`);
    }

    if (rule && (rule.requiredShift === "FLEXIBLE" || emp.shiftType === rule.requiredShift)) {
      score += 15;
      reasons.push("Compatible shift");
    }

    if (cell?.status === "WEEKLY_OFF" || cell?.status === "PUBLIC_HOLIDAY") {
      score += 10;
      reasons.push("Currently off (comp-off eligible)");
    }

    if (emp.isPodLead) {
      score += 5;
      reasons.push("Pod Lead backup");
    }

    if (score > 0) {
      candidates.push({
        employee: emp,
        score,
        reasons,
        currentBrandCount: currentBrands.size,
      });
    }
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, 6);
}

export function exportRosterToCsv(
  data: WorkspaceData,
  cells: RosterCell[],
  year: number,
  month: number
): string {
  const dates = getMonthDates(year, month);
  const podMap = new Map(data.pods.map((p) => [p.id, p.name]));
  const brandMap = new Map(data.brands.map((b) => [b.id, b.name]));
  const procMap = new Map(data.processes.map((p) => [p.id, p.code]));
  const cellMap = new Map(cells.map((c) => [`${c.date}::${c.employeeId}`, c]));

  const header = ["Employee", "Role", "Pod", ...dates].map((v) => `"${v}"`).join(",");
  const rows = data.employees.map((emp) => {
    const cols = dates.map((d) => {
      const cell = cellMap.get(`${d}::${emp.id}`);
      if (!cell) return '""';
      if (cell.status !== "WORKING") {
        return `"${cell.status}"`;
      }
      const labels = cell.assignments.map(
        (a) => `${brandMap.get(a.brandId) ?? a.brandId} (${procMap.get(a.processId) ?? a.processId})`
      );
      return `"${labels.join("; ")}"`;
    });
    return [
      `"${emp.name}"`,
      `"${emp.role}"`,
      `"${podMap.get(emp.podId) ?? emp.podId}"`,
      ...cols,
    ].join(",");
  });

  return [header, ...rows].join("\n");
}
