# Smart Roster Management System

A browser-based monthly roster planning, conflict detection, and coverage management tool built for D2C customer experience and operations teams.

## Features

- **Central Operations Database**: Pre-seeded with 32 employees across 4 operational pods (with Pod Leads), 20 D2C brands (16 single-resource brands and 4 multi-resource brands), and 5 core processes (CS, ACC, Retention, NDR, Brand Ops).
- **Client-Specific Working Rules**: Supports `365_DAYS`, `EXCEPT_HOLIDAYS`, and `NO_SUNDAYS_OR_HOLIDAYS` calendars per brand-process, minimum daily staffing, day-of-week staffing overrides, and shift requirements.
- **Deterministic Monthly Scheduler**: Generates monthly rosters while prioritizing mandatory client coverage over soft weekly-off preferences, respecting approved leaves, comp-offs, public holidays, and multi-brand allocations.
- **Real-Time Conflict & Gap Detection**: Flags hard conflicts (`NO_COVERAGE`, `UNDERSTAFFED`, `LEAVE_CONFLICT`, `INCOMPATIBLE_SHIFT`) and soft warnings (`PREFERENCE_VIOLATION`, `MULTI_BRAND_GAP`) with actionable explanations.
- **Post-Generation Change Handling & Backup Recommender**: Simulates employee unavailability after roster generation, evaluates coverage impact, and ranks backup candidates by pod, process skill, capacity, and shift compatibility.
- **5 Stakeholder Views**: Company-wide, Pod-wise, Brand-wise, Process-wise, and Employee-wise views, plus click-to-edit cells, plan comparison, CSV export, and dynamic CRUD setup.

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. No database setup or paid API keys are required; workspace changes persist in `localStorage` with a one-click **Reset Data** option.

## Authentication & Role-Based Authorization

The app includes role-based login with three demo accounts:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Operations Manager** | `ops@datastraw.local` | `OpsManager@2026` | Full access: generate rosters, compare plans, edit any schedule, resolve conflicts, and configure teams/rules/leaves. |
| **Pod Lead (Pod Alpha)** | `aarav@datastraw.local` | `PodLead@2026` | Scoped access: view schedules, resolve conflicts, and edit schedules for Pod Alpha members. |
| **Employee** | `priya@datastraw.local` | `Employee@2026` | Read-only personal schedule view. |

## Production Build

```bash
npm run lint
npm run build
npm start
```

## Approach Note

The core challenge is balancing non-uniform brand-process staffing (80% single-resource brands vs. 20% multi-resource brands) against heterogeneous client operating calendars and individual employee availability. Instead of treating the roster as a static spreadsheet, the system separates **brand-process operating rules** from **employee availability/preferences**, runs a deterministic constraint-based monthly generator, and validates every cell against hard coverage requirements and soft preferences. When a conflict or post-generation unavailability occurs, the system surfaces the exact gap and ranks qualified backup employees for one-click resolution.

## Tell Us How You Think

### 1. How did you model employees, brands, processes, pods, and their relationships?
- **Pods** group employees and brands under a designated Pod Lead.
- **Processes** are first-class configurable entities (`CS`, `ACC`, `RET`, `NDR`, `OPS`) rather than hardcoded strings.
- **BrandProcessRule** defines the operational contract for each `(brand, process)` pair: operating calendar (`365_DAYS`, `EXCEPT_HOLIDAYS`, `NO_SUNDAYS_OR_HOLIDAYS`), minimum daily staff, day-of-week overrides, and shift type.
- **Assignment** links `(brand, process, employee)` as a many-to-many mapping, allowing one employee to cover all processes of a brand, multiple brands, or share a single process with peers.

### 2. How does your system generate a roster and determine whether it satisfies the required constraints?
For each day of the selected month and each employee, the generator first checks approved leaves, comp-offs, and unavailability. It then resolves all active brand-process rules for that employee on that day. Before granting a preferred weekly off, it checks whether peer coverage can still satisfy every assigned brand's minimum staffing requirement. Finally, `validateRoster` independently audits every `(date, brand, process)` slot and `(date, employee)` cell to compute coverage percentage, hard conflicts, and soft preference warnings.

### 3. How did you handle the difference between single-resource brands and brands with multiple employees?
For single-resource brands, the assigned employee has zero peer redundancy on that brand-process, so the scheduler blocks automatic weekly offs on required operating days unless another employee is assigned, and any leave immediately surfaces a `NO_COVERAGE` hard conflict. For multi-resource brands, the scheduler evaluates peer availability on each day so employees can rotate weekly offs while still meeting `minStaffPerDay` (or `dayOverrides`).

### 4. What happens when an employee manages all processes for a brand but is unavailable on a required working day?
Marking that employee unavailable immediately flags `NO_COVERAGE` hard conflicts for every active process of that brand on that date. In the **Conflicts & Changes** panel, the manager can click **Find Backup** to see ranked backup candidates from the same pod with matching process skills and remaining brand capacity, and assign a backup in one click.

### 5. How does your system handle conflicting requirements or insufficient staffing?
It never hides an invalid schedule. Hard constraints (missing coverage, understaffing, leave conflicts, incompatible day/evening shifts) are separated from soft preferences (working on a preferred weekly-off day, exceeding recommended max brands per day). If a conflict cannot be resolved automatically, it is flagged with the exact date, brand, process, and plain-English remediation suggestion.

### 6. Which parts of the process did you automate, and which did you leave under human control? Why?
- **Automated**: Monthly schedule generation across 30+ employees, rule-based calendar evaluation, hard/soft conflict detection, and backup candidate ranking.
- **Human Control**: Final approval of manual overrides, choosing which backup employee takes over a single-resource gap, and modifying leaves/rules. Operations managers need final judgment for client relationships and workload fairness when constraints collide.

### 7. If the company doubled its team and brand count, what would you change about your solution?
- Move persistence from browser `localStorage` to a relational database (PostgreSQL) with role-based access for Pod Leads vs. Operations Managers.
- Run roster generation and validation in a background worker or API route with pagination/virtualized table rendering so 60+ employees and 40+ brands stay fast in the browser.
- Add an ILP/constraint-solver pass for global multi-week weekly-off fairness optimization.

### 8. If you had one additional week to work on this, what would you improve first?
1. Automated multi-week fairness scoring so employees covering 365-day brands automatically receive balanced comp-offs on low-volume days.
2. Approval workflow where Pod Leads can propose and lock pod rosters before the Operations Manager publishes the company-wide schedule.
3. Unit and end-to-end test suite covering edge cases like mid-month rule changes and cascading multi-brand absences.
