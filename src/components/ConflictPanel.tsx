"use client";

import { useState } from "react";
import { findBackupCandidates } from "@/lib/scheduler";
import {
  BackupCandidate,
  ConflictItem,
  RosterCell,
  WorkspaceData,
} from "@/types/roster";

interface ConflictPanelProps {
  data: WorkspaceData;
  cells: RosterCell[];
  conflicts: ConflictItem[];
  onAssignBackup: (
    date: string,
    brandId: string,
    processId: string,
    employeeId: string
  ) => void;
  onSimulateUnavailability: (employeeId: string, date: string, reason: string) => void;
  defaultDate: string;
}

export default function ConflictPanel({
  data,
  cells,
  conflicts,
  onAssignBackup,
  onSimulateUnavailability,
  defaultDate,
}: ConflictPanelProps) {
  const [filter, setFilter] = useState<"ALL" | "HARD" | "SOFT">("ALL");
  const [selectedConflictId, setSelectedConflictId] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<BackupCandidate[]>([]);
  const [simEmployeeId, setSimEmployeeId] = useState<string>(data.employees[1]?.id ?? "");
  const [simDate, setSimDate] = useState<string>(defaultDate);

  const filtered = conflicts.filter((c) => {
    if (filter === "ALL") return true;
    return c.severity === filter;
  });

  const hardCount = conflicts.filter((c) => c.severity === "HARD").length;
  const softCount = conflicts.filter((c) => c.severity === "SOFT").length;

  const handleFindBackup = (conflict: ConflictItem) => {
    if (!conflict.brandId || !conflict.processId) return;
    setSelectedConflictId(conflict.id);
    const found = findBackupCandidates(
      data,
      cells,
      conflict.date,
      conflict.brandId,
      conflict.processId
    );
    setCandidates(found);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#1e293b]">
          Test Post-Generation Change (Unavailability / Leave Impact)
        </h3>
        <p className="mt-0.5 text-xs text-[#475569]">
          Mark an employee unavailable on a specific date to see immediate coverage gaps across single-resource or multi-resource brands.
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              Employee
            </label>
            <select
              value={simEmployeeId}
              onChange={(e) => setSimEmployeeId(e.target.value)}
              className="w-full rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm text-[#1e293b]"
            >
              {data.employees.map((emp) => {
                const brandCount = new Set(
                  data.assignments
                    .filter((a) => a.employeeId === emp.id)
                    .map((a) => a.brandId)
                ).size;
                return (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({brandCount} brand{brandCount === 1 ? "" : "s"})
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              Date
            </label>
            <input
              type="date"
              value={simDate}
              onChange={(e) => setSimDate(e.target.value)}
              className="rounded border border-[#e5dfd3] bg-white px-3 py-1.5 text-sm text-[#1e293b]"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              onSimulateUnavailability(
                simEmployeeId,
                simDate,
                "Post-generation unavailability test"
              )
            }
            className="rounded bg-[#0284c7] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]"
          >
            Mark Unavailable &amp; Re-Validate
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-[#e5dfd3] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5dfd3] bg-[#f3efe6] px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-[#1e293b]">
              Conflict &amp; Validation Report
            </h3>
            <p className="text-xs text-[#475569]">
              {hardCount} hard conflicts &middot; {softCount} preference warnings
            </p>
          </div>
          <div className="flex gap-1.5">
            {(["ALL", "HARD", "SOFT"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded px-3 py-1 text-xs font-medium ${
                  filter === tab
                    ? "bg-[#0284c7] text-white"
                    : "border border-[#e5dfd3] bg-white text-[#1e293b] hover:bg-[#faf8f4]"
                }`}
              >
                {tab === "ALL"
                  ? `All (${conflicts.length})`
                  : tab === "HARD"
                  ? `Hard (${hardCount})`
                  : `Soft (${softCount})`}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6 text-center text-sm text-[#475569]">
            No conflicts or warnings found for the current filter.
          </div>
        ) : (
          <div className="divide-y divide-[#e5dfd3]">
            {filtered.slice(0, 80).map((conflict) => (
              <div key={conflict.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          conflict.severity === "HARD"
                            ? "border border-[#0284c7] bg-[#e0f2fe] text-[#0369a1]"
                            : "border border-[#e5dfd3] bg-[#f3efe6] text-[#475569]"
                        }`}
                      >
                        {conflict.severity === "HARD" ? "HARD CONFLICT" : "PREFERENCE"}
                      </span>
                      <span className="text-xs font-medium text-[#475569]">
                        {conflict.date} &middot; {conflict.category}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#1e293b]">
                      {conflict.message}
                    </p>
                    <p className="text-xs text-[#475569]">{conflict.suggestion}</p>
                  </div>

                  {conflict.brandId && conflict.processId && (
                    <button
                      type="button"
                      onClick={() => handleFindBackup(conflict)}
                      className="rounded border border-[#0284c7] bg-white px-3 py-1.5 text-xs font-medium text-[#0284c7] hover:bg-[#e0f2fe]"
                    >
                      Find Backup
                    </button>
                  )}
                </div>

                {selectedConflictId === conflict.id && conflict.brandId && conflict.processId && (
                  <div className="mt-3 rounded border border-[#e5dfd3] bg-[#faf8f4] p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1e293b]">
                        Recommended Backup Employees for {conflict.date}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedConflictId(null)}
                        className="text-xs text-[#475569] hover:underline"
                      >
                        Hide
                      </button>
                    </div>
                    {candidates.length === 0 ? (
                      <p className="text-xs text-[#475569]">
                        No available backup employees found for this date.
                      </p>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {candidates.map((cand) => (
                          <div
                            key={cand.employee.id}
                            className="flex items-center justify-between rounded border border-[#e5dfd3] bg-white p-2.5"
                          >
                            <div>
                              <p className="text-xs font-semibold text-[#1e293b]">
                                {cand.employee.name}
                              </p>
                              <p className="text-[11px] text-[#475569]">
                                {cand.reasons.join(" · ")}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onAssignBackup(
                                  conflict.date,
                                  conflict.brandId!,
                                  conflict.processId!,
                                  cand.employee.id
                                );
                                setSelectedConflictId(null);
                              }}
                              className="rounded bg-[#0284c7] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#0369a1]"
                            >
                              Assign
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
