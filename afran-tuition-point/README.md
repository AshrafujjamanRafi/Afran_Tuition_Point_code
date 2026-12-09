# Afran Tuition Point
React + TypeScript + Vite, with Supabase PostgreSQL and Auth. Original supplied photograph is in `public/afran.webp`.

## Setup
1. Install Node.js 22 (or compatible LTS). Run `npm install`.
2. Create a fresh Supabase project. In Authentication settings disable public user signups (no public signup is provided by the app). In SQL Editor run `supabase/schema.sql` once. It creates the private tables, singleton administrator, row policies, foreign keys and activity triggers.
3. Copy `.env.example` to `.env.local`. Set only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your project URL and public anon key. Never put service-role keys in frontend variables or commit credentials.
4. Provision the single administrator from a trusted local terminal. Set the service role key and initial password as temporary environment variables; run `npm run provision`. The username is `Afran`. The initial password is the one supplied in the project brief; enter it privately (or preferably use a new strong password). The script maps the username to an internal non-contact Auth identifier. No actual contact email is required. Remove the service key and password from your shell after provisioning. Rotate the initial password immediately using Settings.
   PowerShell example (replace placeholders privately):
   ```powershell
   $env:VITE_SUPABASE_URL='https://YOUR_PROJECT.supabase.co'
   $env:SUPABASE_SERVICE_ROLE_KEY='YOUR_PRIVATE_SERVICE_KEY'
   $env:ADMIN_INITIAL_PASSWORD='YOUR_PRIVATE_INITIAL_PASSWORD'
   npm run provision
   Remove-Item Env:SUPABASE_SERVICE_ROLE_KEY, Env:ADMIN_INITIAL_PASSWORD
   ```
5. Run `npm run dev`; open the URL printed by Vite. `/admin` is the login/dashboard route. Without configuration the public site is visible and the admin login is disabled.
6. Run `npm test` and `npm run build`.

## Deployment to Vercel
Import the source directory into a Git repository and then Vercel; choose Vite, build command `npm run build`, output `dist`. Configure the two public VITE environment variables. Do not deploy the provisioning secrets. The included rewrite supports `/admin`. Deploy, then execute the QA checklist using your deployed URL. Verify Supabase Auth redirect settings and restrict project access.

## Design and data decisions
- Theme and language are stored locally; all business records are stored in PostgreSQL, never browser localStorage.
- Attendance uses one record per student per Dhaka calendar date. Late is not counted as present. Dates without records are excluded. No records displays 0%.
- Student deactivation preserves history. Hard deletion of students is disabled by design; schedule deletion is logged. The schedule uses a seven-day agenda beginning on the selected date and a monthly date grid. Completed is inferred from end time, not proof of actual attendance.
- Audit snapshots are captured by database triggers. History trash persists until explicitly restored or purged. Audit events record history operations separately. Password/login events are managed through Supabase Auth logs, not copied into student history.
- CSV exports are private and escape formula-like values. Protect exported files.
- WhatsApp link uses the supplied number; actual availability of WhatsApp on that number has not been verified.
- Bangla UI labels use a central dictionary; record values, institution names, database snapshots and browser-native controls may remain in their original language. Fonts load from Google Fonts with system fallbacks.

## QA checklist before production
- Run npm install/build and test on desktop and mobile. Confirm photo, public links, theme/language persistence.
- Provision admin, confirm invalid password fails and logged-out direct /admin loads only login. Confirm anonymous requests to each table return no private rows; create a temporary non-admin auth user in a test project and verify RLS blocks it too.
- Create/edit a test student; deactivate and reactivate; search, sort, filter and export. Verify records survive refresh/logout and a different device.
- Enter present, absent and late records, edit the same date and verify uniqueness and reports. Create and edit schedule, reject end time earlier than start, check Dhaka date/time and calendar.
- Check activity log snapshots for mutations; trash, restore and purge selected entries and verify separate audit trail. Confirm deactivation preserves related rows.
- Check all forms, loading/error states, keyboard access and mobile layout. Remove test data in a separate test environment, not a live client database.

## Verification status
The source has been generated, but package installation was blocked by DNS/network restrictions in the authoring environment. The complete Vite build, browser tests, Supabase SQL execution, RLS integration tests and deployment have not been run. This is a deployment-prepared source package, not a verified production deployment. Do not put real student information into it until the above checklist passes.
