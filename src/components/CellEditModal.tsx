"use client";

import { useState } from "react";
import {
  CellAssignment,
  DayWorkStatus,
  RosterCell,
  WorkspaceData,
} from "@/types/roster";

interface CellEditModalProps {
  cell: RosterCell;
  data: WorkspaceData;
  onClose: () => void;
  onSave: (updatedCell: RosterCell) => void;
}

const STATUS_OPTIONS: { value: DayWorkStatus; label: string }[] = [
  { value: "WORKING", label: "Working" },
  { value: "WEEKLY_OFF", label: "Weekly Off" },
  { value: "PUBLIC_HOLIDAY", label: "Public Holiday" },
  { value: "PLANNED_LEAVE", label: "Planned Leave" },
  { value: "COMP_OFF", label: "Comp-Off" },
  { value: "UNAVAILABLE", label: "Unavailable" },
];

export default function CellEditModal({
  cell,
  data,
  onClose,
  onSave,
}: CellEditModalProps) {
  const employee = data.employees.find((e) => e.id === cell.employeeId);
  const [status, setStatus] = useState<DayWorkStatus>(cell.status);
  const [assignments, setAssignments] = useState<CellAssignment[]>(cell.assignments);
  const [newBrandId, setNewBrandId] = useState<string>(data.brands[0]?.id ?? "");
  const [newProcessId, setNewProcessId] = useState<string>(data.processes[0]?.id ?? "");

  const brandMap = new Map(data.brands.map((b) => [b.id, b.name]));
  const procMap = new Map(data.processes.map((p) => [p.id, p.code]));

  const handleAddAssignment = () => {
    if (!newBrandId || !newProcessId) return;
    const exists = assignments.some(
      (a) => a.brandId === newBrandId && a.processId === newProcessId
    );
    if (exists) return;
    const rule = data.rules.find(
      (r) => r.brandId === newBrandId && r.processId === newProcessId
    );
    setAssignments([
      ...assignments,
      {
        brandId: newBrandId,
        processId: newProcessId,
        shift: rule?.requiredShift ?? employee?.shiftType ?? "DAY",
      },
    ]);
    if (status !== "WORKING") {
      setStatus("WORKING");
    }
  };

  const handleRemoveAssignment = (brandId: string, processId: string) => {
    setAssignments(
      assignments.filter((a) => !(a.brandId === brandId && a.processId === processId))
    );
  };

  const handleSave = () => {
    onSave({
      ...cell,
      status,
      assignments: status === "WORKING" ? assignments : [],
      isManualEdit: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-lg rounded-lg border border-[#e5dfd3] bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-[#e5dfd3] bg-[#f3efe6] px-5 py-3">
          <div>
            <h3 className="text-base font-semibold text-[#1e293b]">
              Edit Schedule Cell
            </h3>
            <p className="text-xs text-[#475569]">
              {employee?.name ?? cell.employeeId} &middot; {cell.date}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-sm text-[#475569] hover:bg-[#e5dfd3]"
          >
            Close
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#475569]">
              Day Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as DayWorkStatus)}
              className="w-full rounded border border-[#e5dfd3] bg-white px-3 py-2 text-sm text-[#1e293b] focus:border-[#0284c7] focus:outline-none"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {status === "WORKING" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#475569]">
                  Brand &amp; Process Assignments
                </span>
                <span className="text-xs text-[#475569]">
                  {assignments.length} assigned
                </span>
              </div>

              {assignments.length === 0 ? (
                <p className="rounded border border-[#e5dfd3] bg-[#faf8f4] p-3 text-xs text-[#475569]">
                  No brand assignments for this day. Add one below.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {assignments.map((a) => (
                    <li
                      key={`${a.brandId}-${a.processId}`}
                      className="flex items-center justify-between rounded border border-[#e5dfd3] bg-[#faf8f4] px-3 py-2 text-sm"
                    >
                      <span>
                        <span className="font-medium text-[#1e293b]">
                          {brandMap.get(a.brandId) ?? a.brandId}
                        </span>{" "}
                        <span className="rounded bg-[#e0f2fe] px-1.5 py-0.5 text-xs font-medium text-[#0369a1]">
                          {procMap.get(a.processId) ?? a.processId}
                        </span>{" "}
                        <span className="text-xs text-[#475569]">({a.shift})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAssignment(a.brandId, a.processId)}
                        className="text-xs font-medium text-[#0284c7] hover:underline"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex gap-2 pt-1">
                <select
                  value={newBrandId}
                  onChange={(e) => setNewBrandId(e.target.value)}
                  className="flex-1 rounded border border-[#e5dfd3] bg-white px-2.5 py-1.5 text-xs text-[#1e293b]"
                >
                  {data.brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <select
                  value={newProcessId}
                  onChange={(e) => setNewProcessId(e.target.value)}
                  className="w-28 rounded border border-[#e5dfd3] bg-white px-2.5 py-1.5 text-xs text-[#1e293b]"
                >
                  {data.processes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddAssignment}
                  className="rounded bg-[#0284c7] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0369a1]"
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-[#e5dfd3] bg-[#faf8f4] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#e5dfd3] bg-white px-4 py-1.5 text-sm font-medium text-[#1e293b] hover:bg-[#f3efe6]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded bg-[#0284c7] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]"
          >
            Save &amp; Validate
          </button>
        </div>
      </div>
    </div>
  );
}
