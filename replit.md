# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Leave management system for physiotherapist employees (kinésithérapeutes) in French.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite with shadcn/ui, TailwindCSS, date-fns, framer-motion

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── conges-kine/        # React frontend (leave management app)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## App Features (conges-kine)

### KinéCongés - Leave Management System

**Employee View (Vue Salarié):**
- Select yourself from a list of employees
- Submit leave requests (type, date range, reason)
- Monthly calendar view with colored day cells
- Annual overview of all months
- Leave balance counter (total/used/pending/remaining)
- Status colors: orange=pending, green=approved, red=rejected, blue=proposed

**Admin View (Vue Admin):**
- View all employees' leave requests
- Approve, reject, or propose alternative dates
- Add admin comments
- Full overview of the team's leaves

**Leave Types (in French):**
- Congé payé (paid)
- Congé maladie (sick)
- Congé sans solde (unpaid)
- Congé maternité/paternité (maternity/paternity)
- Autre (other)

## Database Schema

- `employees` table: id, name, email, role (employee/admin), totalLeaveDays, createdAt
- `leaves` table: id, employeeId, leaveType, startDate, endDate, totalDays, reason, status, adminComment, proposedStartDate, proposedEndDate, createdAt, updatedAt

## API Endpoints

- `GET /api/employees` - List all employees
- `POST /api/employees` - Create employee
- `GET /api/employees/:id` - Get employee
- `GET /api/leaves` - List leaves (with filters: employeeId, year, month, status)
- `POST /api/leaves` - Create leave request
- `GET /api/leaves/:id` - Get leave request
- `PATCH /api/leaves/:id/status` - Update leave status (admin)
- `DELETE /api/leaves/:id` - Delete leave
- `GET /api/leave-balance/:employeeId` - Get leave balance

## Seeded Data

5 employees pre-seeded (4 kinésithérapeutes + 1 admin), with sample leave requests in various statuses.
