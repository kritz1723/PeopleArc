# PeopleArc HR

The hosted version is an owner-private pilot with one administrator per organization. Each signed-in account can create organizations. The sample tenant is private per user, uses fictional records, and retains the date it was initialized.

## Display and navigation

Choose Appearance in the header to switch between Lagoon, Iris and Midnight. Each browser remembers its own selection. In every theme, warm badges identify pending work, green indicates success and red marks errors or rejection.

Choose a dashboard location before opening a department, request queue or calendar. Remove a filter chip to widen the results. The calendar includes shared events. Each attendance point opens the register for its day. The rate divides present staff, including remote and on-duty employees, by active staff in the selection. A gap means no attendance records or approved attendance requests were found. An observed day with no one present shows 0%.

## Workspace setup

1. Click Sample data, then Create organization. Choose a payroll currency, time zone, first department and first location. Add more through Settings.
2. Add employees directly or use Recruitment. Open the careers page for an organization to preview the separate candidate experience. Applicants sign in and see only open roles and their own statuses. An offer can be converted into an onboarding record.
3. Finish joining tasks to activate employees. Under Employees, set the employee's access using their verified sign-in email. Managers can decide direct reports’ requests. Transfers require HR. Site-level access must also be enabled separately before sharing links. The application does not send invitations.
4. Use Calendar for location-specific holidays. Settings supports additional paid or unpaid leave types with optional annual limits. Annual leave allowances are per employee. Requests spanning January 1 are checked against each calendar year’s allowance separately. Registered holidays and marked weekly offs are excluded. Weekly offs must be marked explicitly. Pay is prorated by calendar days and approved unpaid leave. Absences do not automatically reduce salary.
5. Record same-day punches in the organization’s local time. Review requests in Approvals. Upload employee documents and travel receipts separately under Documents. Travel claims reimburse in the starting month. Enter whole-currency adjustments for each pay period. Review and manually add all applicable deductions before finalization. Finalized payroll is locked. Select a finalized row to print or save a PDF payslip.
6. Start offboarding after reassigning reports and resolving requests. This removes access immediately. Finish the clearance checklist to record an exit.

## Engineering

Vinext and React on a Cloudflare Worker with D1 and R2 bindings. The API uses platform identity. Client preferences and filters are stored on the device. The server restricts reads and writes by organization and role. Revisions reject stale edits. Transactional SQL writes store the workspace in chunks. File content lives separately in R2.

Run `npm test` with Node 24. Tests cover workflows, workspace isolation, dashboard filters, missing attendance, annual limits and colour contrast using synthetic identities and in-memory SQLite. Additional setup information is in DEVELOPMENT.md.

## Before commercial rollout

- Define retention, consent, backup and recovery processes. Arrange access-control review and independent security testing. Verify multiple identities with the hosted sign-in service.
- Move high-volume attendance and payroll to indexed tables with record-level transactions and server pagination. This pilot reads a workspace snapshot for each operation. The activity history is operational and does not provide tamper-evident compliance records.
- Validate each target market's payroll, tax and leave policies. Add reconciliation, payroll corrections, effective-dated compensation, overnight shift rules and payment integrations as needed. No statutory filing, automatic tax calculation or payment execution is included.
- Decide pricing, subscription billing, custom domains, identity provider support and customer support model. The current site is private. Public recruiting and paid customer onboarding require separate access and commercial configuration.
