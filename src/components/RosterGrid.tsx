"use client";

import { useMemo, useState } from "react";
import { getDayLabel, getDayOfWeek, getMonthDates } from "@/lib/scheduler";
import {
  BrandCoverageDay,
  RosterCell,
  WorkspaceData,
} from "@/types/roster";

export type RosterViewMode = "COMPANY" | "POD" | "BRAND" | "PROCESS" | "EMPLOYEE";

interface RosterGridProps {
  data: WorkspaceData;
  cells: RosterCell[];
  coverage: BrandCoverageDay[];
  year: number;
  month: number;
  viewMode: RosterViewMode;
  onEditCell: (cell: RosterCell) => void;
  onInspectGap: () => void;
}

function getShortCellBadge(cell: RosterCell | undefined): {
  label: string;
  className: string;
  title: string;
} {
  if (!cell) {
    return {
      label: "-",
      className: "bg-[#faf8f4] text-[#475569]",
      title: "No entry",
    };
  }
  switch (cell.status) {
    case "WORKING": {
      const count = new Set(cell.assignments.map((a) => a.brandId)).size;
      return {
        label: count > 0 ? `W(${count})` : "W",
        className: cell.isManualEdit
          ? "bg-[#0284c7] text-white font-semibold"
          : "bg-[#e0f2fe] text-[#0369a1] font-medium",
        title: `Working (${count} brand${count === 1 ? "" : "s"})`,
      };
    }
    case "WEEKLY_OFF":
      return {
        label: "OFF",
        className: "bg-[#f3efe6] text-[#475569]",
        title: "Weekly Off",
      };
    case "PUBLIC_HOLIDAY":
      return {
        label: "HOL",
        className: "bg-[#f3efe6] text-[#1e293b] font-medium",
        title: "Public Holiday",
      };
    case "PLANNED_LEAVE":
      return {
        label: "LV",
        className: "border border-[#0284c7] bg-white text-[#0284c7] font-medium",
        title: "Planned Leave",
      };
    case "COMP_OFF":
      return {
        label: "CO",
        className: "border border-[#0284c7] bg-white text-[#0369a1] font-medium",
        title: "Comp-Off",
      };
    case "UNAVAILABLE":
      return {
        label: "UNAV",
        className: "border border-[#1e293b] bg-white text-[#1e293b] font-semibold",
        title: "Unavailable",
      };
  }
}

export default function RosterGrid({
  data,
  cells,
  coverage,
  year,
  month,
  viewMode,
  onEditCell,
  onInspectGap,
}: RosterGridProps) {
  const dates = useMemo(() => getMonthDates(year, month), [year, month]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPodId, setSelectedPodId] = useState<string>("ALL");
  const [selectedProcessId, setSelectedProcessId] = useState<string>(
    data.processes[0]?.id ?? ""
  );
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    data.employees[0]?.id ?? ""
  );

  const cellMap = useMemo(() => {
    const map = new Map<string, RosterCell>();
    for (const c of cells) {
      map.set(`${c.date}::${c.employeeId}`, c);
    }
    return map;
  }, [cells]);

  const coverageMap = useMemo(() => {
    const map = new Map<string, BrandCoverageDay>();
    for (const cov of coverage) {
      map.set(`${cov.date}::${cov.brandId}::${cov.processId}`, cov);
    }
    return map;
  }, [coverage]);

  const podMap = useMemo(
    () => new Map(data.pods.map((p) => [p.id, p])),
    [data.pods]
  );
  const brandMap = useMemo(
    () => new Map(data.brands.map((b) => [b.id, b])),
    [data.brands]
  );
  const procMap = useMemo(
    () => new Map(data.processes.map((p) => [p.id, p])),
    [data.processes]
  );
  const empMap = useMemo(
    () => new Map(data.employees.map((e) => [e.id, e])),
    [data.employees]
  );

  if (viewMode === "COMPANY" || viewMode === "POD") {
    const filteredEmployees = data.employees.filter((emp) => {
      if (selectedPodId !== "ALL" && emp.podId !== selectedPodId) return false;
      if (
        searchTerm.trim() &&
        !emp.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    const podsToShow =
      viewMode === "POD"
        ? data.pods.filter((p) => selectedPodId === "ALL" || p.id === selectedPodId)
        : null;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e5dfd3] bg-white p-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedPodId}
              onChange={(e) => setSelectedPodId(e.target.value)}
              className="rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm text-[#1e293b]"
            >
              <option value="ALL">All Pods ({data.pods.length})</option>
              {data.pods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Search employee..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm text-[#1e293b] placeholder:text-[#475569]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
            <span className="rounded bg-[#e0f2fe] px-2 py-0.5 font-medium text-[#0369a1]">
              W(n) = Working (n brands)
            </span>
            <span className="rounded bg-[#f3efe6] px-2 py-0.5">OFF = Weekly Off</span>
            <span className="rounded border border-[#0284c7] bg-white px-2 py-0.5 text-[#0284c7]">
              LV / CO = Leave / Comp-Off
            </span>
            <span className="text-[11px]">Click any cell to edit</span>
          </div>
        </div>

        {(podsToShow ?? [{ id: "ALL", name: "Company-Wide Roster", leadId: "" }]).map(
          (group) => {
            const rows =
              group.id === "ALL"
                ? filteredEmployees
                : filteredEmployees.filter((e) => e.podId === group.id);
            if (rows.length === 0) return null;
            const leadName = group.leadId
              ? empMap.get(group.leadId)?.name
              : undefined;

            return (
              <div
                key={group.id}
                className="overflow-hidden rounded-lg border border-[#e5dfd3] bg-white"
              >
                {viewMode === "POD" && (
                  <div className="flex items-center justify-between border-b border-[#e5dfd3] bg-[#f3efe6] px-4 py-2.5">
                    <div>
                      <h4 className="text-sm font-semibold text-[#1e293b]">
                        {group.name}
                      </h4>
                      <p className="text-xs text-[#475569]">
                        Pod Lead: {leadName ?? "Unassigned"} &middot; {rows.length}{" "}
                        members
                      </p>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e5dfd3] bg-[#f3efe6] text-[#475569]">
                        <th className="sticky left-0 z-10 min-w-[180px] border-r border-[#e5dfd3] bg-[#f3efe6] px-3 py-2 font-semibold text-[#1e293b]">
                          Employee
                        </th>
                        {dates.map((d) => {
                          const dow = getDayOfWeek(d);
                          const dayNum = d.slice(8, 10);
                          return (
                            <th
                              key={d}
                              className={`min-w-[44px] border-r border-[#e5dfd3] px-1 py-1.5 text-center font-medium ${
                                dow === 0 ? "bg-[#e0f2fe]/50 text-[#0369a1]" : ""
                              }`}
                            >
                              <div>{dayNum}</div>
                              <div className="text-[10px]">{getDayLabel(dow)}</div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e5dfd3]">
                      {rows.map((emp) => (
                        <tr key={emp.id} className="hover:bg-[#faf8f4]">
                          <td className="sticky left-0 z-10 border-r border-[#e5dfd3] bg-white px-3 py-2">
                            <div className="font-medium text-[#1e293b]">
                              {emp.name}
                              {emp.isPodLead && (
                                <span className="ml-1.5 rounded bg-[#e0f2fe] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369a1]">
                                  Lead
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#475569]">
                              {podMap.get(emp.podId)?.name.split(" (")[0]} &middot;{" "}
                              {emp.shiftType}
                            </div>
                          </td>
                          {dates.map((d) => {
                            const cell = cellMap.get(`${d}::${emp.id}`);
                            const badge = getShortCellBadge(cell);
                            return (
                              <td
                                key={d}
                                className="border-r border-[#e5dfd3] p-1 text-center"
                              >
                                {cell && (
                                  <button
                                    type="button"
                                    title={badge.title}
                                    onClick={() => onEditCell(cell)}
                                    className={`w-full rounded py-1 text-[11px] transition-colors hover:ring-1 hover:ring-[#0284c7] ${badge.className}`}
                                  >
                                    {badge.label}
                                  </button>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          }
        )}
      </div>
    );
  }

  if (viewMode === "BRAND") {
    const filteredRules = data.rules.filter((r) => {
      if (selectedPodId !== "ALL") {
        const b = brandMap.get(r.brandId);
        if (b && b.podId !== selectedPodId) return false;
      }
      if (searchTerm.trim()) {
        const b = brandMap.get(r.brandId);
        if (!b?.name.toLowerCase().includes(searchTerm.trim().toLowerCase())) {
          return false;
        }
      }
      return true;
    });

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e5dfd3] bg-white p-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedPodId}
              onChange={(e) => setSelectedPodId(e.target.value)}
              className="rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm text-[#1e293b]"
            >
              <option value="ALL">All Pods</option>
              {data.pods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Search brand..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm text-[#1e293b]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
            <span className="rounded bg-[#e0f2fe] px-2 py-0.5 font-medium text-[#0369a1]">
              1/1 = Covered
            </span>
            <span className="rounded border border-[#0284c7] bg-white px-2 py-0.5 font-semibold text-[#0284c7]">
              GAP = Missing Coverage
            </span>
            <span className="rounded bg-[#f3efe6] px-2 py-0.5">
              - = Brand Off Day
            </span>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#e5dfd3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e5dfd3] bg-[#f3efe6] text-[#475569]">
                  <th className="sticky left-0 z-10 min-w-[230px] border-r border-[#e5dfd3] bg-[#f3efe6] px-3 py-2 font-semibold text-[#1e293b]">
                    Brand &amp; Process
                  </th>
                  {dates.map((d) => {
                    const dow = getDayOfWeek(d);
                    return (
                      <th
                        key={d}
                        className={`min-w-[44px] border-r border-[#e5dfd3] px-1 py-1.5 text-center font-medium ${
                          dow === 0 ? "bg-[#e0f2fe]/50 text-[#0369a1]" : ""
                        }`}
                      >
                        <div>{d.slice(8, 10)}</div>
                        <div className="text-[10px]">{getDayLabel(dow)}</div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5dfd3]">
                {filteredRules.map((rule) => {
                  const brand = brandMap.get(rule.brandId);
                  const proc = procMap.get(rule.processId);
                  const assignedNames = data.assignments
                    .filter(
                      (a) =>
                        a.brandId === rule.brandId && a.processId === rule.processId
                    )
                    .map((a) => empMap.get(a.employeeId)?.name ?? a.employeeId);

                  return (
                    <tr key={rule.id} className="hover:bg-[#faf8f4]">
                      <td className="sticky left-0 z-10 border-r border-[#e5dfd3] bg-white px-3 py-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-[#1e293b]">
                            {brand?.name ?? rule.brandId}
                          </span>
                          <span className="rounded bg-[#e0f2fe] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369a1]">
                            {proc?.code ?? rule.processId}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#475569]">
                          {rule.calendarType.replaceAll("_", " ")} &middot;{" "}
                          {assignedNames.length > 0
                            ? assignedNames.join(", ")
                            : "Unassigned"}
                        </div>
                      </td>
                      {dates.map((d) => {
                        const cov = coverageMap.get(
                          `${d}::${rule.brandId}::${rule.processId}`
                        );
                        if (!cov || !cov.isRequiredDay) {
                          return (
                            <td
                              key={d}
                              className="border-r border-[#e5dfd3] bg-[#faf8f4] p-1 text-center text-[#475569]"
                            >
                              -
                            </td>
                          );
                        }
                        const count = cov.assignedEmployeeIds.length;
                        if (cov.isCovered) {
                          return (
                            <td
                              key={d}
                              className="border-r border-[#e5dfd3] p-1 text-center"
                            >
                              <div
                                title={cov.assignedEmployeeIds
                                  .map((id) => empMap.get(id)?.name ?? id)
                                  .join(", ")}
                                className="rounded bg-[#e0f2fe] py-1 text-[11px] font-medium text-[#0369a1]"
                              >
                                {count}/{cov.requiredCount}
                              </div>
                            </td>
                          );
                        }
                        return (
                          <td
                            key={d}
                            className="border-r border-[#e5dfd3] p-1 text-center"
                          >
                            <button
                              type="button"
                              onClick={onInspectGap}
                              title="Coverage gap - click to inspect and assign backup"
                              className="w-full rounded border border-[#0284c7] bg-white py-1 text-[10px] font-semibold text-[#0284c7] hover:bg-[#e0f2fe]"
                            >
                              GAP
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === "PROCESS") {
    const processRules = data.rules.filter(
      (r) => r.processId === selectedProcessId
    );
    const activeProc = procMap.get(selectedProcessId);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e5dfd3] bg-white p-3">
          <div className="flex flex-wrap gap-1.5">
            {data.processes.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProcessId(p.id)}
                className={`rounded px-3 py-1.5 text-xs font-medium ${
                  selectedProcessId === p.id
                    ? "bg-[#0284c7] text-white"
                    : "border border-[#e5dfd3] bg-white text-[#1e293b] hover:bg-[#f3efe6]"
                }`}
              >
                {p.code} &middot; {p.name}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#475569]">
            {processRules.length} brand rules in {activeProc?.name}
          </span>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#e5dfd3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e5dfd3] bg-[#f3efe6] text-[#475569]">
                  <th className="sticky left-0 z-10 min-w-[220px] border-r border-[#e5dfd3] bg-[#f3efe6] px-3 py-2 font-semibold text-[#1e293b]">
                    Brand ({activeProc?.code})
                  </th>
                  {dates.map((d) => (
                    <th
                      key={d}
                      className="min-w-[44px] border-r border-[#e5dfd3] px-1 py-1.5 text-center font-medium"
                    >
                      <div>{d.slice(8, 10)}</div>
                      <div className="text-[10px]">
                        {getDayLabel(getDayOfWeek(d))}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5dfd3]">
                {processRules.map((rule) => {
                  const brand = brandMap.get(rule.brandId);
                  return (
                    <tr key={rule.id} className="hover:bg-[#faf8f4]">
                      <td className="sticky left-0 z-10 border-r border-[#e5dfd3] bg-white px-3 py-2">
                        <div className="font-semibold text-[#1e293b]">
                          {brand?.name ?? rule.brandId}
                        </div>
                        <div className="text-[11px] text-[#475569]">
                          Min/day: {rule.minStaffPerDay} &middot;{" "}
                          {rule.requiredShift}
                        </div>
                      </td>
                      {dates.map((d) => {
                        const cov = coverageMap.get(
                          `${d}::${rule.brandId}::${rule.processId}`
                        );
                        if (!cov || !cov.isRequiredDay) {
                          return (
                            <td
                              key={d}
                              className="border-r border-[#e5dfd3] bg-[#faf8f4] p-1 text-center text-[#475569]"
                            >
                              -
                            </td>
                          );
                        }
                        return (
                          <td
                            key={d}
                            className="border-r border-[#e5dfd3] p-1 text-center"
                          >
                            {cov.isCovered ? (
                              <span className="inline-block w-full rounded bg-[#e0f2fe] py-1 font-medium text-[#0369a1]">
                                {cov.assignedEmployeeIds.length}/{cov.requiredCount}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={onInspectGap}
                                className="w-full rounded border border-[#0284c7] bg-white py-1 text-[10px] font-semibold text-[#0284c7]"
                              >
                                GAP
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  const activeEmployee =
    empMap.get(selectedEmployeeId) ?? data.employees[0];
  const employeeAssignments = data.assignments.filter(
    (a) => a.employeeId === activeEmployee?.id
  );
  const employeeCells = dates.map((d) =>
    cellMap.get(`${d}::${activeEmployee?.id}`)
  );

  const workingCount = employeeCells.filter((c) => c?.status === "WORKING").length;
  const offCount = employeeCells.filter((c) => c?.status === "WEEKLY_OFF").length;
  const leaveCount = employeeCells.filter(
    (c) =>
      c?.status === "PLANNED_LEAVE" ||
      c?.status === "COMP_OFF" ||
      c?.status === "UNAVAILABLE"
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e5dfd3] bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeEmployee?.id ?? ""}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
            className="rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm font-medium text-[#1e293b]"
          >
            {data.employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name} ({podMap.get(emp.podId)?.name.split(" (")[0]})
              </option>
            ))}
          </select>
          {activeEmployee && (
            <div className="text-xs text-[#475569]">
              Preferred Off: <strong>{getDayLabel(activeEmployee.preferredWeeklyOff)}</strong>{" "}
              &middot; Shift: <strong>{activeEmployee.shiftType}</strong> &middot;
              Assigned Brands:{" "}
              <strong>
                {new Set(employeeAssignments.map((a) => a.brandId)).size}
              </strong>
            </div>
          )}
        </div>
        <div className="flex gap-3 text-xs">
          <span className="rounded bg-[#e0f2fe] px-2.5 py-1 font-medium text-[#0369a1]">
            Working: {workingCount}d
          </span>
          <span className="rounded bg-[#f3efe6] px-2.5 py-1 font-medium text-[#475569]">
            Weekly Off: {offCount}d
          </span>
          <span className="rounded border border-[#e5dfd3] bg-white px-2.5 py-1 font-medium text-[#1e293b]">
            Leave/Unav: {leaveCount}d
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-7">
        {dates.map((d) => {
          const cell = cellMap.get(`${d}::${activeEmployee?.id}`);
          const dow = getDayOfWeek(d);
          const badge = getShortCellBadge(cell);
          return (
            <button
              key={d}
              type="button"
              onClick={() => cell && onEditCell(cell)}
              className="flex flex-col justify-between rounded-lg border border-[#e5dfd3] bg-white p-3 text-left transition-colors hover:border-[#0284c7]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1e293b]">
                  {d.slice(8, 10)} {getDayLabel(dow)}
                </span>
                <span className={`rounded px-1.5 py-0.5 text-[10px] ${badge.className}`}>
                  {badge.label}
                </span>
              </div>
              <div className="mt-2 space-y-1">
                {cell?.status === "WORKING" && cell.assignments.length > 0 ? (
                  cell.assignments.map((a) => (
                    <div
                      key={`${a.brandId}-${a.processId}`}
                      className="truncate rounded bg-[#faf8f4] px-1.5 py-0.5 text-[11px] text-[#1e293b]"
                    >
                      {brandMap.get(a.brandId)?.name} (
                      {procMap.get(a.processId)?.code})
                    </div>
                  ))
                ) : (
                  <div className="text-[11px] text-[#475569]">{badge.title}</div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
