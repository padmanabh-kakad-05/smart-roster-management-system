"use client";

import { useEffect, useMemo, useState } from "react";
import CellEditModal from "@/components/CellEditModal";
import ConfigManager from "@/components/ConfigManager";
import ConflictPanel from "@/components/ConflictPanel";
import LoginScreen from "@/components/LoginScreen";
import RosterGrid, { RosterViewMode } from "@/components/RosterGrid";
import { createInitialWorkspaceData } from "@/data/seed";
import {
  AuthUser,
  canAccessSetup,
  canEditRosterCell,
  canGenerateRoster,
  canResolveConflicts,
} from "@/lib/auth";
import {
  exportRosterToCsv,
  generateMonthlyRoster,
  GenerationStrategy,
  pad2,
  validateRoster,
} from "@/lib/scheduler";
import { RosterCell, WorkspaceData } from "@/types/roster";

const STORAGE_KEY_DATA = "ops_roster_workspace_data_v1";
const STORAGE_KEY_ROSTER = "ops_roster_cells_v1";
const STORAGE_KEY_AUTH = "ops_roster_auth_session_v1";

type MainSection = "ROSTER" | "CONFLICTS" | "SETUP";

const MONTH_OPTIONS = [
  { label: "December 2026", year: 2026, month: 12 },
  { label: "January 2027", year: 2027, month: 1 },
  { label: "February 2027", year: 2027, month: 2 },
  { label: "March 2027", year: 2027, month: 3 },
];

export default function RosterWorkspace() {
  const [data, setData] = useState<WorkspaceData>(() => createInitialWorkspaceData());
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [year, setYear] = useState<number>(2026);
  const [month, setMonth] = useState<number>(12);
  const [strategy, setStrategy] = useState<GenerationStrategy>("COVERAGE_FIRST");
  const [cells, setCells] = useState<RosterCell[]>(() =>
    generateMonthlyRoster(createInitialWorkspaceData(), 2026, 12, "COVERAGE_FIRST")
  );
  const [hydrated, setHydrated] = useState(false);

  const [section, setSection] = useState<MainSection>("ROSTER");
  const [viewMode, setViewMode] = useState<RosterViewMode>("COMPANY");
  const [editingCell, setEditingCell] = useState<RosterCell | null>(null);
  const [showCompare, setShowCompare] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const savedAuth = localStorage.getItem(STORAGE_KEY_AUTH);
        if (savedAuth) {
          const parsedUser = JSON.parse(savedAuth) as AuthUser;
          setCurrentUser(parsedUser);
          if (parsedUser.role === "POD_LEAD") {
            setViewMode("POD");
          } else if (parsedUser.role === "EMPLOYEE") {
            setViewMode("EMPLOYEE");
          }
        }
        const savedData = localStorage.getItem(STORAGE_KEY_DATA);
        const savedRoster = localStorage.getItem(STORAGE_KEY_ROSTER);
        if (savedData) {
          const parsedData = JSON.parse(savedData) as WorkspaceData;
          setData(parsedData);
          if (savedRoster) {
            setCells(JSON.parse(savedRoster) as RosterCell[]);
          } else {
            setCells(generateMonthlyRoster(parsedData, 2026, 12, "COVERAGE_FIRST"));
          }
        }
      } catch {
        const fresh = createInitialWorkspaceData();
        setData(fresh);
        setCells(generateMonthlyRoster(fresh, 2026, 12, "COVERAGE_FIRST"));
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(data));
      localStorage.setItem(STORAGE_KEY_ROSTER, JSON.stringify(cells));
    } catch {
      return;
    }
  }, [data, cells, hydrated]);

  const validation = useMemo(
    () => validateRoster(data, cells, year, month),
    [data, cells, year, month]
  );

  const comparisonMetrics = useMemo(() => {
    if (!showCompare) return null;
    const covCells = generateMonthlyRoster(data, year, month, "COVERAGE_FIRST");
    const prefCells = generateMonthlyRoster(data, year, month, "PREFERENCE_STRICT");
    return {
      coverageFirst: validateRoster(data, covCells, year, month).metrics,
      preferenceStrict: validateRoster(data, prefCells, year, month).metrics,
    };
  }, [showCompare, data, year, month]);

  const handleRegenerate = (
    nextData: WorkspaceData = data,
    nextYear: number = year,
    nextMonth: number = month,
    nextStrategy: GenerationStrategy = strategy
  ) => {
    const generated = generateMonthlyRoster(
      nextData,
      nextYear,
      nextMonth,
      nextStrategy
    );
    setCells(generated);
    setStatusBanner(
      `Generated roster for ${nextYear}-${pad2(nextMonth)} using ${
        nextStrategy === "COVERAGE_FIRST" ? "Coverage First" : "Preference Strict"
      } strategy.`
    );
  };

  const handleMonthChange = (value: string) => {
    const [y, m] = value.split("-").map(Number);
    setYear(y);
    setMonth(m);
    handleRegenerate(data, y, m, strategy);
  };

  const handleStrategyChange = (nextStrategy: GenerationStrategy) => {
    setStrategy(nextStrategy);
    handleRegenerate(data, year, month, nextStrategy);
  };

  const handleUpdateData = (nextData: WorkspaceData) => {
    setData(nextData);
    const nextCells = generateMonthlyRoster(nextData, year, month, strategy);
    setCells(nextCells);
    setStatusBanner("Configuration updated and monthly roster re-validated.");
  };

  const handleSaveCell = (updatedCell: RosterCell) => {
    setCells((prev) =>
      prev.map((c) =>
        c.date === updatedCell.date && c.employeeId === updatedCell.employeeId
          ? updatedCell
          : c
      )
    );
    setEditingCell(null);
    setStatusBanner(
      `Saved manual edit for ${updatedCell.date} and re-validated conflicts.`
    );
  };

  const handleSimulateUnavailability = (
    employeeId: string,
    dateStr: string,
    reason: string
  ) => {
    const emp = data.employees.find((e) => e.id === employeeId);
    const nextLeaves = [
      ...data.leaves,
      {
        id: `lv-${Date.now()}`,
        employeeId,
        startDate: dateStr,
        endDate: dateStr,
        type: "UNAVAILABLE" as const,
        status: "APPROVED" as const,
        reason,
      },
    ];
    const nextData: WorkspaceData = { ...data, leaves: nextLeaves };
    setData(nextData);
    setCells((prev) =>
      prev.map((c) =>
        c.date === dateStr && c.employeeId === employeeId
          ? {
              ...c,
              status: "UNAVAILABLE",
              assignments: [],
              isManualEdit: true,
            }
          : c
      )
    );
    setStatusBanner(
      `${emp?.name ?? employeeId} marked unavailable on ${dateStr}. Review flagged coverage gaps below.`
    );
  };

  const handleAssignBackup = (
    dateStr: string,
    brandId: string,
    processId: string,
    employeeId: string
  ) => {
    const rule = data.rules.find(
      (r) => r.brandId === brandId && r.processId === processId
    );
    const emp = data.employees.find((e) => e.id === employeeId);
    const brand = data.brands.find((b) => b.id === brandId);

    setCells((prev) =>
      prev.map((c) => {
        if (c.date !== dateStr || c.employeeId !== employeeId) return c;
        const already = c.assignments.some(
          (a) => a.brandId === brandId && a.processId === processId
        );
        const nextAssignments = already
          ? c.assignments
          : [
              ...c.assignments,
              {
                brandId,
                processId,
                shift: rule?.requiredShift ?? emp?.shiftType ?? "DAY",
              },
            ];
        return {
          ...c,
          status: "WORKING",
          assignments: nextAssignments,
          isManualEdit: true,
        };
      })
    );
    setStatusBanner(
      `Assigned ${emp?.name ?? employeeId} as backup for ${brand?.name ?? brandId} on ${dateStr}.`
    );
  };

  const handleExportCsv = () => {
    const csv = exportRosterToCsv(data, cells, year, month);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `roster-${year}-${pad2(month)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDemo = () => {
    const fresh = createInitialWorkspaceData();
    setData(fresh);
    setYear(2026);
    setMonth(12);
    setStrategy("COVERAGE_FIRST");
    setCells(generateMonthlyRoster(fresh, 2026, 12, "COVERAGE_FIRST"));
    setStatusBanner("Workspace reset to default 32-employee, 20-brand dataset.");
  };

  const handleLogin = (user: AuthUser) => {
    setCurrentUser(user);
    try {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
    } catch {
      return;
    }
    setSection("ROSTER");
    if (user.role === "POD_LEAD") {
      setViewMode("POD");
    } else if (user.role === "EMPLOYEE") {
      setViewMode("EMPLOYEE");
    } else {
      setViewMode("COMPANY");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setEditingCell(null);
    try {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    } catch {
      return;
    }
  };

  const handleRequestEditCell = (cell: RosterCell) => {
    if (!currentUser) return;
    const targetEmp = data.employees.find((e) => e.id === cell.employeeId);
    if (!targetEmp || !canEditRosterCell(currentUser, targetEmp.podId)) {
      setStatusBanner(
        `Access restricted: ${currentUser.role.replace("_", " ")} cannot edit ${
          targetEmp?.name ?? "this employee"
        }'s schedule.`
      );
      return;
    }
    setEditingCell(cell);
  };

  const defaultSimDate = `${year}-${pad2(month)}-15`;

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const allowGenerate = canGenerateRoster(currentUser);
  const allowSetup = canAccessSetup(currentUser);
  const allowConflicts = canResolveConflicts(currentUser);

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#1e293b]">
      <header className="border-b border-[#e5dfd3] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <h1 className="text-lg font-semibold text-[#1e293b]">
              Smart Roster Management System
            </h1>
            <p className="text-xs text-[#475569]">
              Signed in as <strong>{currentUser.name}</strong> (
              {currentUser.role.replace("_", " ")})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={`${year}-${month}`}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm font-medium text-[#1e293b]"
            >
              {MONTH_OPTIONS.map((opt) => (
                <option key={`${opt.year}-${opt.month}`} value={`${opt.year}-${opt.month}`}>
                  {opt.label}
                </option>
              ))}
            </select>

            {allowGenerate && (
              <>
                <select
                  value={strategy}
                  onChange={(e) =>
                    handleStrategyChange(e.target.value as GenerationStrategy)
                  }
                  className="rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm text-[#1e293b]"
                >
                  <option value="COVERAGE_FIRST">Coverage First (Mandatory Rules)</option>
                  <option value="PREFERENCE_STRICT">Preference Strict (Test Gaps)</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleRegenerate()}
                  className="rounded bg-[#0284c7] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]"
                >
                  Generate Roster
                </button>

                <button
                  type="button"
                  onClick={() => setShowCompare((v) => !v)}
                  className="rounded border border-[#0284c7] bg-white px-3 py-1.5 text-sm font-medium text-[#0284c7] hover:bg-[#e0f2fe]"
                >
                  {showCompare ? "Hide Compare" : "Compare Plans"}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleExportCsv}
              className="rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm font-medium text-[#1e293b] hover:bg-[#f3efe6]"
            >
              Export CSV
            </button>

            {allowSetup && (
              <button
                type="button"
                onClick={handleResetDemo}
                className="rounded border border-[#e5dfd3] bg-[#f3efe6] px-3 py-1.5 text-sm text-[#475569] hover:bg-[#e5dfd3]"
              >
                Reset Data
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm font-medium text-[#0284c7] hover:bg-[#e0f2fe]"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-5 py-5">
        {statusBanner && (
          <div className="flex items-center justify-between rounded-lg border border-[#0284c7] bg-[#e0f2fe] px-4 py-2.5 text-xs font-medium text-[#0369a1]">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="ml-4 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
            <p className="text-xs font-medium text-[#475569]">Team &amp; Portfolio</p>
            <p className="mt-1 text-xl font-semibold text-[#1e293b]">
              {data.employees.length} Staff &middot; {data.brands.length} Brands
            </p>
            <p className="mt-0.5 text-xs text-[#475569]">
              {data.pods.length} Pods &middot; {data.processes.length} Processes
            </p>
          </div>

          <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
            <p className="text-xs font-medium text-[#475569]">Required Coverage</p>
            <p className="mt-1 text-xl font-semibold text-[#0284c7]">
              {validation.metrics.coveragePercent}%
            </p>
            <p className="mt-0.5 text-xs text-[#475569]">
              {validation.metrics.coveredSlots} / {validation.metrics.totalRequiredSlots}{" "}
              brand-process slots covered
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSection("CONFLICTS")}
            className="rounded-lg border border-[#e5dfd3] bg-white p-4 text-left transition-colors hover:border-[#0284c7]"
          >
            <p className="text-xs font-medium text-[#475569]">Hard Conflicts</p>
            <p className="mt-1 text-xl font-semibold text-[#1e293b]">
              {validation.metrics.hardConflicts}
            </p>
            <p className="mt-0.5 text-xs text-[#0284c7]">
              Click to inspect &amp; resolve gaps
            </p>
          </button>

          <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
            <p className="text-xs font-medium text-[#475569]">Preference Match</p>
            <p className="mt-1 text-xl font-semibold text-[#1e293b]">
              {validation.metrics.preferenceMatchPercent}%
            </p>
            <p className="mt-0.5 text-xs text-[#475569]">
              {validation.metrics.softWarnings} soft warnings
            </p>
          </div>
        </div>

        {showCompare && comparisonMetrics && (
          <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
            <h3 className="text-sm font-semibold text-[#1e293b]">
              Alternative Roster Plan Comparison ({year}-{pad2(month)})
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div className="rounded border border-[#0284c7] bg-[#e0f2fe]/40 p-3">
                <p className="text-xs font-semibold text-[#0369a1]">
                  Plan A: Coverage First (Recommended)
                </p>
                <p className="mt-1 text-xs text-[#1e293b]">
                  Coverage: <strong>{comparisonMetrics.coverageFirst.coveragePercent}%</strong>{" "}
                  &middot; Hard Conflicts:{" "}
                  <strong>{comparisonMetrics.coverageFirst.hardConflicts}</strong> &middot;
                  Preference Match:{" "}
                  <strong>{comparisonMetrics.coverageFirst.preferenceMatchPercent}%</strong>
                </p>
              </div>
              <div className="rounded border border-[#e5dfd3] bg-[#faf8f4] p-3">
                <p className="text-xs font-semibold text-[#1e293b]">
                  Plan B: Preference Strict
                </p>
                <p className="mt-1 text-xs text-[#1e293b]">
                  Coverage: <strong>{comparisonMetrics.preferenceStrict.coveragePercent}%</strong>{" "}
                  &middot; Hard Conflicts:{" "}
                  <strong>{comparisonMetrics.preferenceStrict.hardConflicts}</strong> &middot;
                  Preference Match:{" "}
                  <strong>{comparisonMetrics.preferenceStrict.preferenceMatchPercent}%</strong>
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5dfd3] pb-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "ROSTER", label: "Roster Views", visible: true },
                {
                  id: "CONFLICTS",
                  label: `Conflicts & Changes (${validation.conflicts.length})`,
                  visible: allowConflicts,
                },
                { id: "SETUP", label: "Team, Rules & Leaves", visible: allowSetup },
              ] as const
            )
              .filter((item) => item.visible)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`rounded-md px-4 py-2 text-sm font-medium ${
                    section === item.id
                      ? "bg-[#0284c7] text-white"
                      : "border border-[#e5dfd3] bg-white text-[#1e293b] hover:bg-[#f3efe6]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
          </div>

          {section === "ROSTER" && (
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "COMPANY", label: "Company-wide", visible: currentUser.role !== "EMPLOYEE" },
                  { id: "POD", label: "Pod-wise", visible: currentUser.role !== "EMPLOYEE" },
                  { id: "BRAND", label: "Brand-wise", visible: currentUser.role !== "EMPLOYEE" },
                  { id: "PROCESS", label: "Process-wise", visible: currentUser.role !== "EMPLOYEE" },
                  { id: "EMPLOYEE", label: "Employee-wise", visible: true },
                ] as const
              )
                .filter((v) => v.visible)
                .map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setViewMode(v.id)}
                    className={`rounded px-3 py-1.5 text-xs font-medium ${
                      viewMode === v.id
                        ? "bg-[#e0f2fe] text-[#0369a1] ring-1 ring-[#0284c7]"
                        : "border border-[#e5dfd3] bg-white text-[#475569] hover:bg-[#f3efe6]"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
            </div>
          )}
        </div>

        {section === "ROSTER" && (
          <RosterGrid
            data={data}
            cells={cells}
            coverage={validation.coverage}
            year={year}
            month={month}
            viewMode={viewMode}
            onEditCell={handleRequestEditCell}
            onInspectGap={() => allowConflicts && setSection("CONFLICTS")}
          />
        )}

        {section === "CONFLICTS" && allowConflicts && (
          <ConflictPanel
            data={data}
            cells={cells}
            conflicts={validation.conflicts}
            onAssignBackup={handleAssignBackup}
            onSimulateUnavailability={handleSimulateUnavailability}
            defaultDate={defaultSimDate}
          />
        )}

        {section === "SETUP" && allowSetup && (
          <ConfigManager data={data} onUpdateData={handleUpdateData} />
        )}
      </main>

      {editingCell && (
        <CellEditModal
          cell={editingCell}
          data={data}
          onClose={() => setEditingCell(null)}
          onSave={handleSaveCell}
        />
      )}
    </div>
  );
}
