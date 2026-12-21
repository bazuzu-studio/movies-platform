# Web architecture

The web application follows a feature-based (vertical-slice) structure.

## Structure

- `app/` — Next.js App Router entry points, route metadata, layouts and API route handlers. Pages stay thin and delegate UI to a feature.
- `features/<feature>/ui/` — components and client-side screens owned by a feature.
- `features/<feature>/model/` — feature-specific hooks, transformations and domain logic.
- `features/<feature>/api/` — feature-owned GraphQL operations and API integration.
- `shared/ui/` — reusable UI primitives.
- `shared/layout/` — application shell and navigation.
- `shared/providers/` — app-wide React providers.
- `shared/hooks/` and `shared/lib/` — generic hooks and cross-feature utilities.
- `generated/` — generated GraphQL types/documents.

## Feature boundaries

Features include `auth`, `catalog`, `favorites`, `home`, `media`, `movie`, `series`, `search`, `schedule`, `profile`, `contact` and `legal`.

Keep feature-specific code inside its feature. Cross-feature reuse belongs in `shared/` only when the abstraction is genuinely generic. GraphQL operations live beside the feature that owns the data. Generated GraphQL output remains centralized in `generated/`.

## App Router

Route segments remain in `app/` because Next.js requires this convention. Route files should primarily import the relevant feature screen, export route metadata where needed, and render the feature screen. API route handlers and framework-specific loading/error boundaries remain in `app/`.
