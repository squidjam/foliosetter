# Pagesetter - Porting Plan: PHP/Zikula → TypeScript/React

Version: 1.0  
Repository: `Pagesetter` (original Zikula module)  
Author: derived from codebase in `modules/pagesetter/`  
Purpose: Provide a complete, machine-readable brief that an AI agent or developer can use to reimplement the Pagesetter module as a modern TypeScript React application with a separate backend API.

---

## Executive summary

This document analyzes the existing `Pagesetter` Zikula module (PHP + JS + XML forms + Guppy editor) and defines:

- functional scope to preserve
- data model and DB schema candidates
- backend API design (endpoints, semantics)
- frontend architecture (pages, components, state, forms)
- migration and integration considerations (editor, images, workflows)
- test, build, and deployment requirements
- a prioritized actionable task list for an AI agent to implement the port

The goal is a feature-equivalent modern web application that is not a line-for-line translation but preserves semantics, UX flows, and business logic.

---

## High-level features inferred from the codebase

Files under `modules/pagesetter/` indicate the module provides:

- Publication management (create, edit, list, versioning) — `pn*`, `pntopicaccessapi.php`, `pnversion.php`
- File and folder management (files, images, folders, uploads, thumbnails) — `pnfile.php`, `pnfolder.php`, `pnimageapi.php`
- Search and relations between publications — `pnsearchapi.php`, `pnrelations.php`, `pnrelationsapi.php`
- Workflow and publishing configuration — `pnworkflowapi.php`, `workflows/`, `wfcfg*` forms and handlers
- User interactions and permissions management — `pnuser.php`, `pnuserapi.php`, `pntopicaccessapi.php`
- Admin UI and admin APIs — `pnadmin.php`, `pnadminapi.php`, admin forms in `forms/`
- Frontend editing and preview — `pnedit.php`, `pneditapi.php`, `pnfeprocapi.php`
- Guppy HTML editor integration — `guppy/` (parser, JS, plugins)
- XML-driven forms/handlers used to build dynamic forms — files in `forms/` (many `*Layout.xml`, `*Spec.xml`, `*Handler.php`)
- Templates and presentation in `pntemplates/` and `index.html`, `index.php` for public pages
- Examples and docs under `docs/` and `examples/`

---

## Constraints and priorities for the port

- Preserve publishing workflow and version control semantics.
- Preserve role/permission checks and topic access control.
- Preserve forms behavior and layouts (convert XML form definitions to JSON schemas).
- Keep the editor experience (Guppy) or replace with a modern, embeddable rich text editor with comparable features and plugin architecture (TipTap, ProseMirror, or Slate). Optionally port Guppy JS if necessary.
- Ensure file/image upload and processing (thumbnails, metadata) remain supported.
- Support i18n (existing translations in `pnlang/` and `guppy/lang/...`).
- Provide a RESTful or GraphQL API for frontend consumption. REST recommended initially for clarity and one-to-one mapping with `pn*api.php` files.

---

## Suggested new project architecture

- Frontend: React + TypeScript (Vite or Next.js if SSR is desired). UI library optional (MUI, AntD, or headless components). Use React Router for navigation. Forms with React Hook Form + Zod for validation or JSON Schema Form for auto generated forms.
- Editor: TipTap (ProseMirror) or Slate with plugin system; evaluate porting `guppy.js` if specific Guppy features are required.
- Backend: Node.js + TypeScript (Express, Fastify, or NestJS). Use an ORM (Prisma or TypeORM) to model DB.
- DB: PostgreSQL recommended (MySQL/MariaDB as alternate to match original Zikula installations).
- Storage: Local FS for dev; S3/compatible object store for production. Images processed with Sharp.
- Auth/Zones: JWT sessions or integrate with existing CMS auth if this will augment a host system. RBAC model to reflect legacy permission checks.
- Search: DB fulltext initially; optional ElasticSearch for advanced search.
- Tests: Jest + React Testing Library for frontend; Jest/Mocha + Supertest for backend.
- CI/CD: GitHub Actions; containerization with Docker.

---

## Inventory mapping: PHP files → responsibilities and target endpoints/components

Use this mapping to guide source parsing and reimplementation. The AI agent should open each PHP file named and extract DB table creation and business logic.

Important files to inspect in `modules/pagesetter/` (parsing order priority):

- `pntables.php` - table/schema definitions [HIGH]
- `pninit.php` - module initialization and install/upgrade routines [HIGH]
- `pnadminapi.php`, `pnadmin.php` - administrative actions and controllers [MED]
- `pneditapi.php`, `pnedit.php`, `pnfeprocapi.php` - publication edit/create flows and front-end processing [HIGH]
- `pnfile.php`, `pnfolder.php`, `pnimageapi.php` - file/folder/image operations [HIGH]
- `pnrelationsapi.php`, `pnrelations.php` - relations between publications [MED]
- `pnsearchapi.php` - searching publications [MED]
- `pnversion.php` - versioning and history [HIGH]
- `pnworkflowapi.php`, `wfcfg*` forms - workflow configuration and transitions [HIGH]
- `pnuser.php`, `pnuserapi.php`, `pntopicaccessapi.php` - user/topic permission logic [HIGH]
- `guppy/` files (`guppy.js`, `guppy_parser.php`, `guppy_plugin.php`) - editor + parser logic [MED]
- `forms/` directory - XML forms layouts, specs, handlers [HIGH]
- `pntemplates/`, `index.php`, `index.html` - public rendering templates and routing [MED]
- `docs/` and `examples/` - functional examples and manual (read for UX and feature details) [LOW]

For each file above the AI agent should extract:
1. public functions and API semantics (input params, output)
2. permission checks (who can call and under what topic/context)
3. DB access patterns (tables, joins, queries)
4. validation and business rules
5. form definitions and field types (from `forms/` XML)
6. editor hooks and content filters (Guppy parser)

---

## Proposed database schema (core tables)

Below are suggested table definitions (fields are inferred and should be reconciled with `pntables.php`):

- `publications`
  - id: bigint, PK
  - title: varchar
  - body: text / html
  - summary: text
  - author_id: bigint -> `users.id`
  - pubtype_id: bigint -> `pub_types.id`
  - status: enum ('draft', 'published', 'archived', 'pending')
  - created_at, updated_at, published_at
  - version_group_id: bigint (link to `versions`)
  - topic_id: bigint (for topic access)
  - metadata: jsonb (custom fields)

- `pub_types` (publication types)
  - id, name, spec_json (structure for fields), templates, permissions

- `files`
  - id, filename, path, mime_type, size, uploaded_by, created_at, metadata(jsonb)

- `folders`
  - id, name, parent_id, owner_id, created_at

- `images`
  - id -> `files.id`, width, height, thumbnails (jsonb)

- `relations`
  - id, from_pub_id, to_pub_id, type, metadata

- `versions`
  - id, publication_id, version_number, content_snapshot(jsonb or text), changed_by, change_note, created_at

- `workflows` & `workflow_states` & `workflow_transitions`
  - standard workflow tables, transition rules, role assignments

- `users` (if local) or user reference table to external CMS identity
  - id, username, display_name, roles(jsonb), email, last_seen

- `topic_access`
  - id, topic_id, role_id, permission_mask

- `search_index` (optional)
  - id, pub_id, indexed_text, updated_at

Note: Use `jsonb` for flexible custom fields that come from `pubType` specs in the original module.

---

## Backend API surface (REST recommended)

Map each `pn*api.php` file to a corresponding REST endpoint group. Use REST naming conventions; example resources below:

- Publications
  - `GET /api/publications` - list, with query params (topic, pubtype, status, search, page, sort)
  - `POST /api/publications` - create (auth + permission)
  - `GET /api/publications/:id` - read
  - `PUT /api/publications/:id` - update (creates new version)
  - `DELETE /api/publications/:id` - delete or archive
  - `GET /api/publications/:id/versions` - list versions
  - `POST /api/publications/:id/versions/:vid/restore` - restore version

- Files & Images
  - `POST /api/uploads` - handle file upload (multipart)
  - `GET /api/files/:id` - metadata
  - `GET /api/files/:id/content` - binary stream or signed URL
  - `DELETE /api/files/:id`

- Folders
  - `GET /api/folders` - tree listing
  - `POST /api/folders` - create

- Relations
  - `GET /api/publications/:id/relations`
  - `POST /api/publications/:id/relations`
  - `DELETE /api/relations/:id`

- Search
  - `GET /api/search` - q=, filters, page

- Workflow
  - `GET /api/workflows`
  - `POST /api/publications/:id/transition` - payload: `transition`, `comment`

- Admin & Config
  - `GET /api/admin/config`
  - `PUT /api/admin/config`

- User / Permissions
  - `GET /api/users/:id/permissions?topic=:topicId`

Error handling: return standard HTTP codes, detailed validation errors in JSON.

Authentication: JWT or session cookie, with middleware checking role/topic access, mirroring old `pntopicaccessapi.php` logic.

---

## Frontend structure and components

Top-level layout:

- `app/`
  - `pages/`
    - `PublicationsList.tsx` (list, search, filters)
    - `PublicationView.tsx` (public view, read only)
    - `PublicationEditor.tsx` (create/edit, stepper if needed)
    - `Admin/WorkflowConfig.tsx`
    - `Admin/FilesManager.tsx`
  - `components/`
    - `Editor/` (wraps TipTap/Slate)
    - `Forms/` (dynamic form renderer from JSON schema)
    - `UI/Toolbar.tsx`, `UI/ConfirmDialog.tsx`
    - `Files/UploadField.tsx`, `Files/FileList.tsx`
  - `hooks/` (usePublications, useFiles, useAuth)
  - `services/` (api client wrappers)
  - `i18n/` (message catalogs)
  - `routes.tsx`

Form conversion: Convert every `forms/*Layout.xml` + `*Spec.xml` to JSON schema + UI schema and use a dynamic form renderer (React Hook Form + custom fields). The `*Handler.php` files likely implement server side logic for form submission; map those to API endpoints.

Editor integration: Create `Editor` component with plugin mounting points for custom macros previously implemented by Guppy plugins. Provide import routine to convert legacy Guppy content to new editor HTML/AST if necessary (use `guppy_parser.php` as reference).

---

## Form conversion plan

1. Parse each XML file in `forms/` (layout, spec). Extract fields (type, label, validation rules, options).
2. Create JSON schema objects and UI schema (layout hints). Keep `name` attributes aligned to DB fields or `metadata` keys.
3. Implement a mapping layer on the backend that accepts the JSON payload and applies the same server side validation/business rules currently present in `*Handler.php` files.
4. Implement form renderer on frontend using the schema. Support conditional fields and repeatable groups.

---

## Editor migration (Guppy)

Options:

- Replace with TipTap/ProseMirror and reimplement Guppy features (macros, menus, templates).
- Wrap `guppy.js` into a React component if Guppy behavior is exactly required (port the plugin parser). This may be faster but consider maintenance cost.
- Reuse `guppy_parser.php` logic as transformation rules for server side conversions (incoming content cleanup or migration of stored content).

Recommendation: Implement TipTap as primary editor and build a compatibility transformer using the `guppy/` parser logic to convert legacy content to the new editor format.

---

## Workflows & versioning

- Implement workflow engine tables that store states and transitions. Workflow transitions should be enforced server side with RBAC checks.
- Versioning: on every publish/save (as determined by UI choices), create a `versions` record snapshot. Keep "current" pointer on `publications`. Provide UI to diff versions (text diff) and restore.

---

## i18n & localization

- Keep message extraction from PHP and `guppy/lang` files. Implement frontend i18n using `react-i18next`.
- Backend messages in a `locales/` directory and an API to serve localized strings if needed.

---

## Tests and quality

- Backend unit tests for business logic (publication lifecycle, workflow transitions, permission checks).
- Integration tests for API endpoints (Supertest).
- Frontend component tests (React Testing Library).
- E2E tests (Playwright) for key user flows (create publication, upload image, publish).

---

## CI / Devops

- Dockerfile and `docker-compose.yml` for dev environment (app, db, minio for storage).
- GitHub Actions for build/test, linting (`eslint`, `prettier`), type checks, and deploy integration.
- Provide migrations using Prisma Migrate or TypeORM migrations.

---

## Migration strategy for existing data

1. Extract DB schema and data from Zikula installation (use SQL dumps). Use `pntables.php` to match table names and fields.
2. Write ETL scripts to transform legacy content fields to new schema (esp. custom `metadata`/`pubtype` fields). Convert old Guppy content using parser to HTML/AST.
3. Migrate files/images by copying file storage to S3 or new public storage and updating `files` table with new paths/URLs.
4. Migrate workflows and permissions carefully; verify role mapping.
5. Verify a sample set via acceptance tests before full migration.

---

## Security considerations

- Validate and sanitize HTML content (server side) to avoid XSS. Use a safe HTML sanitizer (DOMPurify or server side sanitizer).
- Enforce CSRF tokens for cookie sessions or use secure JWT practices.
- Validate file uploads (MIME-type + scanning) and store outside web root or use signed access URLs.
- Ensure RBAC checks match the logic in `pntopicaccessapi.php`. Provide a migration checklist for role names/IDs.

---

## Files that the AI agent must parse first (priority)

1. `modules/pagesetter/pntables.php`
2. `modules/pagesetter/pninit.php`
3. `modules/pagesetter/pneditapi.php`
4. `modules/pagesetter/pnversion.php`
5. `modules/pagesetter/pnfile.php` and `pnfolder.php`
6. `modules/pagesetter/pnimageapi.php`
7. `modules/pagesetter/pnworkflowapi.php` and `forms/wfcfg*`
8. `modules/pagesetter/forms/*` (all XML layouts/specs)
9. `modules/pagesetter/guppy/*` (JS and parser)
10. `modules/pagesetter/pnsearchapi.php` and `pnrelationsapi.php`

For each file: extract function signatures, SQL, validation rules, hooks, and strings for i18n.

---

## Development roadmap (phased)

Phase 1 - Foundations (MVP)
- Build backend skeleton, DB schema from `pntables.php`.
- Implement publications CRUD and basic search.
- Implement file upload + image processing.
- Implement frontend listing and editor page with a basic rich text editor.
- Implement simple RBAC integration and login stub.

Phase 2 - Forms & Workflows
- Convert XML forms to JSON schema and implement dynamic form renderer.
- Implement workflows, transitions, and versioning.
- Implement relations and topic access.

Phase 3 - Advanced features
- Full Guppy feature parity (macros, special plugins) or complete migration to a modern editor with plugin compatibility.
- Migrate data from legacy system scripts.
- Add admin UIs, tests, CI, and production hardening.

---

## Acceptance criteria (for successful port)

- All publication operations available in original module are possible (create, edit, publish, version, restore).
- Files and images upload/serve and thumbnailing work.
- Workflows and permission checks are enforced.
- Forms and layouts behave like original, including custom pub types.
- Editor supports content that was previously authored in Guppy, with a migration route for legacy content.
- Tests cover critical business logic and CI runs green.

---

## Actionable task list for an AI agent / developer

1. Read `modules/pagesetter/pntables.php` and extract canonical DB table definitions. Output a SQL (Postgres) migration file.
2. Read `modules/pagesetter/pninit.php` to extract install/upgrade tasks and create backend migration scripts and seeders.
3. Parse `forms/` XML files and produce a JSON schema set for each form. Save to `backend/src/schemas/` and `frontend/src/schemas/`.
4. Inspect `pn*api.php` files and list every API function (name, parameters, permission checks, SQL queries). Create an OpenAPI (Swagger) spec draft mapping these to REST endpoints.
5. Extract business logic from `pnversion.php`, `pnworkflowapi.php`, `pnuserapi.php` and implement backend services for versions, workflows, and topic access.
6. Inspect `guppy/` directory and create a feature matrix of Guppy features used (macros, parser rules, plugins). Decide to port or replace. Implement a `guppy-compat` transformer utility.
7. Design frontend routes and scaffolding with TypeScript types generated from backend models (via Prisma or OpenAPI codegen).
8. Implement core endpoints and a minimal React UI for listing and editing publications. Validate end-to-end.
9. Create tests mirroring the legacy behaviors (examples in `docs/examples` help define expected outputs).
10. Plan data migration scripts and a dry run on a copy of legacy data.

---

## Files and folders to create in new project (recommended skeleton)

- `backend/`
  - `src/controllers/` - maps to endpoints above
  - `src/services/` - business logic (publications, files, workflows)
  - `src/models/` or `prisma/schema.prisma`
  - `migrations/`
  - `scripts/migrate-legacy/` - ETL helpers (parse guppy content, copy files)

- `frontend/`
  - `src/pages/`
  - `src/components/Editor/`
  - `src/components/Forms/`
  - `src/services/api.ts` (client wrappers)

- `infra/`
  - `docker-compose.yml`, `Dockerfile`, GH Actions workflows

- `docs/`
  - migration guide, API reference, acceptance tests

---

## Final notes

This document is intended as a directive for automated agents or developers to begin implementation. The next concrete step is for the agent to parse `pntables.php` and the `forms/` directory to produce DB migrations and JSON schemas. After those are produced, implement a minimal backend API and a simple React editor page to validate the end-to-end flow.

