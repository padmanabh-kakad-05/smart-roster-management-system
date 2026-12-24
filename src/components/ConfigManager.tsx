"use client";

import { useState } from "react";
import { getDayLabel } from "@/lib/scheduler";
import {
  CalendarType,
  LeaveType,
  ShiftType,
  WorkspaceData,
} from "@/types/roster";

interface ConfigManagerProps {
  data: WorkspaceData;
  onUpdateData: (nextData: WorkspaceData) => void;
}

type SetupTab = "EMPLOYEES" | "BRANDS" | "ASSIGNMENTS" | "LEAVES";

export default function ConfigManager({ data, onUpdateData }: ConfigManagerProps) {
  const [tab, setTab] = useState<SetupTab>("EMPLOYEES");

  const [empName, setEmpName] = useState("");
  const [empPodId, setEmpPodId] = useState(data.pods[0]?.id ?? "");
  const [empOff, setEmpOff] = useState(0);
  const [empShift, setEmpShift] = useState<ShiftType>("DAY");

  const [brandName, setBrandName] = useState("");
  const [brandPodId, setBrandPodId] = useState(data.pods[0]?.id ?? "");
  const [brandCategory, setBrandCategory] = useState("D2C");
  const [ruleBrandId, setRuleBrandId] = useState(data.brands[0]?.id ?? "");
  const [ruleProcessId, setRuleProcessId] = useState(data.processes[0]?.id ?? "");
  const [ruleCalendar, setRuleCalendar] = useState<CalendarType>("NO_SUNDAYS_OR_HOLIDAYS");
  const [ruleMinStaff, setRuleMinStaff] = useState(1);

  const [asgBrandId, setAsgBrandId] = useState(data.brands[0]?.id ?? "");
  const [asgProcessId, setAsgProcessId] = useState(data.processes[0]?.id ?? "");
  const [asgEmployeeId, setAsgEmployeeId] = useState(data.employees[0]?.id ?? "");

  const [lvEmployeeId, setLvEmployeeId] = useState(data.employees[0]?.id ?? "");
  const [lvStart, setLvStart] = useState("2026-12-28");
  const [lvEnd, setLvEnd] = useState("2026-12-28");
  const [lvType, setLvType] = useState<LeaveType>("PLANNED_LEAVE");
  const [lvReason, setLvReason] = useState("");

  const [holDate, setHolDate] = useState("2026-12-31");
  const [holName, setHolName] = useState("");

  const podMap = new Map(data.pods.map((p) => [p.id, p.name]));
  const brandMap = new Map(data.brands.map((b) => [b.id, b.name]));
  const procMap = new Map(data.processes.map((p) => [p.id, p]));
  const empMap = new Map(data.employees.map((e) => [e.id, e.name]));

  const handleAddEmployee = () => {
    if (!empName.trim()) return;
    const id = `emp-${Date.now()}`;
    onUpdateData({
      ...data,
      employees: [
        ...data.employees,
        {
          id,
          name: empName.trim(),
          role: "CX Specialist",
          podId: empPodId,
          isPodLead: false,
          skills: ["proc-cs", "proc-acc"],
          preferredWeeklyOff: empOff,
          shiftType: empShift,
          maxBrandsPerDay: 2,
        },
      ],
    });
    setEmpName("");
  };

  const handleRemoveEmployee = (id: string) => {
    onUpdateData({
      ...data,
      employees: data.employees.filter((e) => e.id !== id),
      assignments: data.assignments.filter((a) => a.employeeId !== id),
      leaves: data.leaves.filter((l) => l.employeeId !== id),
    });
  };

  const handleAddBrand = () => {
    if (!brandName.trim()) return;
    const id = `brand-${Date.now()}`;
    onUpdateData({
      ...data,
      brands: [
        ...data.brands,
        {
          id,
          name: brandName.trim(),
          podId: brandPodId,
          category: brandCategory.trim() || "D2C",
        },
      ],
    });
    setBrandName("");
  };

  const handleAddOrUpdateRule = () => {
    const existingIndex = data.rules.findIndex(
      (r) => r.brandId === ruleBrandId && r.processId === ruleProcessId
    );
    const nextRule = {
      id: existingIndex >= 0 ? data.rules[existingIndex].id : `rule-${Date.now()}`,
      brandId: ruleBrandId,
      processId: ruleProcessId,
      calendarType: ruleCalendar,
      minStaffPerDay: Math.max(1, ruleMinStaff),
      dayOverrides: existingIndex >= 0 ? data.rules[existingIndex].dayOverrides : {},
      requiredShift: existingIndex >= 0 ? data.rules[existingIndex].requiredShift : ("DAY" as ShiftType),
    };
    const nextRules = [...data.rules];
    if (existingIndex >= 0) {
      nextRules[existingIndex] = nextRule;
    } else {
      nextRules.push(nextRule);
    }
    onUpdateData({ ...data, rules: nextRules });
  };

  const handleAddAssignment = () => {
    const exists = data.assignments.some(
      (a) =>
        a.brandId === asgBrandId &&
        a.processId === asgProcessId &&
        a.employeeId === asgEmployeeId
    );
    if (exists) return;
    onUpdateData({
      ...data,
      assignments: [
        ...data.assignments,
        {
          id: `asg-${Date.now()}`,
          brandId: asgBrandId,
          processId: asgProcessId,
          employeeId: asgEmployeeId,
          isPrimary: true,
        },
      ],
    });
  };

  const handleRemoveAssignment = (id: string) => {
    onUpdateData({
      ...data,
      assignments: data.assignments.filter((a) => a.id !== id),
    });
  };

  const handleAddLeave = () => {
    if (!lvEmployeeId || !lvStart || !lvEnd) return;
    onUpdateData({
      ...data,
      leaves: [
        ...data.leaves,
        {
          id: `lv-${Date.now()}`,
          employeeId: lvEmployeeId,
          startDate: lvStart,
          endDate: lvEnd < lvStart ? lvStart : lvEnd,
          type: lvType,
          status: "APPROVED",
          reason: lvReason.trim() || "Added by operations manager",
        },
      ],
    });
    setLvReason("");
  };

  const handleAddHoliday = () => {
    if (!holDate || !holName.trim()) return;
    onUpdateData({
      ...data,
      holidays: [
        ...data.holidays,
        { id: `hol-${Date.now()}`, date: holDate, name: holName.trim() },
      ],
    });
    setHolName("");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-lg border border-[#e5dfd3] bg-white p-3">
        {(
          [
            { id: "EMPLOYEES", label: `Employees & Pods (${data.employees.length})` },
            { id: "BRANDS", label: `Brands & Rules (${data.brands.length})` },
            { id: "ASSIGNMENTS", label: `Allocations (${data.assignments.length})` },
            { id: "LEAVES", label: `Leaves & Holidays (${data.leaves.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded px-3.5 py-1.5 text-xs font-medium ${
              tab === item.id
                ? "bg-[#0284c7] text-white"
                : "border border-[#e5dfd3] bg-white text-[#1e293b] hover:bg-[#f3efe6]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "EMPLOYEES" && (
        <div className="space-y-4">
          <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
            <h3 className="text-sm font-semibold text-[#1e293b]">Add Employee</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-5">
              <input
                type="text"
                placeholder="Full name"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                className="rounded border border-[#e5dfd3] px-3 py-1.5 text-sm sm:col-span-2"
              />
              <select
                value={empPodId}
                onChange={(e) => setEmpPodId(e.target.value)}
                className="rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
              >
                {data.pods.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                value={empOff}
                onChange={(e) => setEmpOff(Number(e.target.value))}
                className="rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
              >
                {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                  <option key={d} value={d}>
                    Pref Off: {getDayLabel(d)}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <select
                  value={empShift}
                  onChange={(e) => setEmpShift(e.target.value as ShiftType)}
                  className="flex-1 rounded border border-[#e5dfd3] px-2 py-1.5 text-sm"
                >
                  <option value="DAY">DAY</option>
                  <option value="EVENING">EVENING</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddEmployee}
                  className="rounded bg-[#0284c7] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#e5dfd3] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e5dfd3] bg-[#f3efe6] text-[#475569]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Name</th>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Pod</th>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Pref Off</th>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Shift</th>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5dfd3]">
                {data.employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#faf8f4]">
                    <td className="px-4 py-2 font-medium text-[#1e293b]">
                      {emp.name}{" "}
                      {emp.isPodLead && (
                        <span className="ml-1 rounded bg-[#e0f2fe] px-1.5 py-0.5 text-[10px] text-[#0369a1]">
                          Pod Lead
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-[#475569]">{podMap.get(emp.podId)}</td>
                    <td className="px-4 py-2 text-[#475569]">
                      {getDayLabel(emp.preferredWeeklyOff)}
                    </td>
                    <td className="px-4 py-2 text-[#475569]">{emp.shiftType}</td>
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        onClick={() => handleRemoveEmployee(emp.id)}
                        className="text-xs font-medium text-[#0284c7] hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "BRANDS" && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
              <h3 className="text-sm font-semibold text-[#1e293b]">Add New Brand</h3>
              <div className="mt-3 space-y-2.5">
                <input
                  type="text"
                  placeholder="Brand name"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={brandPodId}
                    onChange={(e) => setBrandPodId(e.target.value)}
                    className="flex-1 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                  >
                    {data.pods.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Category"
                    value={brandCategory}
                    onChange={(e) => setBrandCategory(e.target.value)}
                    className="w-32 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddBrand}
                  className="rounded bg-[#0284c7] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]"
                >
                  Create Brand
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
              <h3 className="text-sm font-semibold text-[#1e293b]">
                Configure Brand-Process Rule
              </h3>
              <div className="mt-3 space-y-2.5">
                <div className="flex gap-2">
                  <select
                    value={ruleBrandId}
                    onChange={(e) => setRuleBrandId(e.target.value)}
                    className="flex-1 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                  >
                    {data.brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={ruleProcessId}
                    onChange={(e) => setRuleProcessId(e.target.value)}
                    className="w-32 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                  >
                    {data.processes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <select
                    value={ruleCalendar}
                    onChange={(e) => setRuleCalendar(e.target.value as CalendarType)}
                    className="flex-1 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                  >
                    <option value="365_DAYS">365 Days (Incl. Sun &amp; Holidays)</option>
                    <option value="EXCEPT_HOLIDAYS">Daily Except Public Holidays</option>
                    <option value="NO_SUNDAYS_OR_HOLIDAYS">Sundays &amp; Holidays Off</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={ruleMinStaff}
                    onChange={(e) => setRuleMinStaff(Number(e.target.value))}
                    className="w-20 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                    title="Minimum staff per day"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddOrUpdateRule}
                  className="rounded bg-[#0284c7] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]"
                >
                  Save Working Rule
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#e5dfd3] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e5dfd3] bg-[#f3efe6] text-[#475569]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Brand</th>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Process</th>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Operating Calendar</th>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Min Staff/Day</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5dfd3]">
                {data.rules.map((r) => (
                  <tr key={r.id} className="hover:bg-[#faf8f4]">
                    <td className="px-4 py-2 font-medium text-[#1e293b]">
                      {brandMap.get(r.brandId)}
                    </td>
                    <td className="px-4 py-2">
                      <span className="rounded bg-[#e0f2fe] px-1.5 py-0.5 font-medium text-[#0369a1]">
                        {procMap.get(r.processId)?.code}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-[#475569]">
                      {r.calendarType.replaceAll("_", " ")}
                    </td>
                    <td className="px-4 py-2 text-[#475569]">{r.minStaffPerDay}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "ASSIGNMENTS" && (
        <div className="space-y-4">
          <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
            <h3 className="text-sm font-semibold text-[#1e293b]">
              Assign Employee to Brand &amp; Process
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <select
                value={asgBrandId}
                onChange={(e) => setAsgBrandId(e.target.value)}
                className="flex-1 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
              >
                {data.brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <select
                value={asgProcessId}
                onChange={(e) => setAsgProcessId(e.target.value)}
                className="w-36 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
              >
                {data.processes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code}
                  </option>
                ))}
              </select>
              <select
                value={asgEmployeeId}
                onChange={(e) => setAsgEmployeeId(e.target.value)}
                className="flex-1 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
              >
                {data.employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddAssignment}
                className="rounded bg-[#0284c7] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]"
              >
                Assign
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#e5dfd3] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e5dfd3] bg-[#f3efe6] text-[#475569]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Brand</th>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Process</th>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Employee</th>
                  <th className="px-4 py-2.5 font-semibold text-[#1e293b]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5dfd3]">
                {data.assignments.map((a) => (
                  <tr key={a.id} className="hover:bg-[#faf8f4]">
                    <td className="px-4 py-2 font-medium text-[#1e293b]">
                      {brandMap.get(a.brandId)}
                    </td>
                    <td className="px-4 py-2">
                      <span className="rounded bg-[#e0f2fe] px-1.5 py-0.5 font-medium text-[#0369a1]">
                        {procMap.get(a.processId)?.code}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-[#475569]">
                      {empMap.get(a.employeeId)}
                    </td>
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        onClick={() => handleRemoveAssignment(a.id)}
                        className="text-xs font-medium text-[#0284c7] hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "LEAVES" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-4">
            <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
              <h3 className="text-sm font-semibold text-[#1e293b]">
                Add Leave / Comp-Off / Unavailability
              </h3>
              <div className="mt-3 space-y-2.5">
                <select
                  value={lvEmployeeId}
                  onChange={(e) => setLvEmployeeId(e.target.value)}
                  className="w-full rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                >
                  {data.employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={lvStart}
                    onChange={(e) => setLvStart(e.target.value)}
                    className="flex-1 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                  />
                  <input
                    type="date"
                    value={lvEnd}
                    onChange={(e) => setLvEnd(e.target.value)}
                    className="flex-1 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={lvType}
                    onChange={(e) => setLvType(e.target.value as LeaveType)}
                    className="w-40 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                  >
                    <option value="PLANNED_LEAVE">Planned Leave</option>
                    <option value="COMP_OFF">Comp-Off</option>
                    <option value="UNAVAILABLE">Unavailable</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Reason"
                    value={lvReason}
                    onChange={(e) => setLvReason(e.target.value)}
                    className="flex-1 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddLeave}
                  className="rounded bg-[#0284c7] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]"
                >
                  Add Leave Entry
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#e5dfd3] bg-white">
              <div className="border-b border-[#e5dfd3] bg-[#f3efe6] px-4 py-2 text-xs font-semibold text-[#1e293b]">
                Configured Leaves &amp; Comp-Offs
              </div>
              <div className="divide-y divide-[#e5dfd3]">
                {data.leaves.map((l) => (
                  <div
                    key={l.id}
                    className="flex items-center justify-between px-4 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-medium text-[#1e293b]">
                        {empMap.get(l.employeeId)} &middot;{" "}
                        <span className="text-[#0284c7]">{l.type}</span>
                      </p>
                      <p className="text-[#475569]">
                        {l.startDate} to {l.endDate} ({l.reason})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateData({
                          ...data,
                          leaves: data.leaves.filter((x) => x.id !== l.id),
                        })
                      }
                      className="font-medium text-[#0284c7] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-lg border border-[#e5dfd3] bg-white p-4">
              <h3 className="text-sm font-semibold text-[#1e293b]">
                Add Public Holiday
              </h3>
              <div className="mt-3 flex gap-2">
                <input
                  type="date"
                  value={holDate}
                  onChange={(e) => setHolDate(e.target.value)}
                  className="rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                />
                <input
                  type="text"
                  placeholder="Holiday name"
                  value={holName}
                  onChange={(e) => setHolName(e.target.value)}
                  className="flex-1 rounded border border-[#e5dfd3] px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddHoliday}
                  className="rounded bg-[#0284c7] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#e5dfd3] bg-white">
              <div className="border-b border-[#e5dfd3] bg-[#f3efe6] px-4 py-2 text-xs font-semibold text-[#1e293b]">
                Public Holidays
              </div>
              <div className="divide-y divide-[#e5dfd3]">
                {data.holidays.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-medium text-[#1e293b]">{h.name}</span>{" "}
                      <span className="text-[#475569]">({h.date})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateData({
                          ...data,
                          holidays: data.holidays.filter((x) => x.id !== h.id),
                        })
                      }
                      className="font-medium text-[#0284c7] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
