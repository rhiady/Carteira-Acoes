## Why

The completed browser audit found a small set of concrete production-quality gaps in the public authentication flow: invalid initial ARIA references, placeholder contrast below WCAG AA, disabled contrast coverage in Axe tests, an oversized initial bundle warning, and an awkward mobile line break. These issues are independently actionable now and should be closed with evidence before the authenticated areas receive their own session-backed audit.

## What Changes

- Ensure registration fields never reference missing error or help elements, while preserving accessible validation after submission.
- Raise login placeholder contrast to WCAG AA in the supported themes without changing authentication behavior or copy meaning.
- Re-enable Axe color-contrast checks and add focused assertions for the corrected login and registration states.
- Reduce the production initial bundle or otherwise isolate the identified non-critical payload so the configured warning budget is met, using existing Angular lazy-loading and dependencies.
- Keep the registration link readable as a unit at narrow widths, including 320px and 375px viewports.
- Improve the dedicated wallet-creation screen's hierarchy, dependency guidance, responsive layout and accessible field relationships without changing its published request contract.
- Preserve an explicit 650 kB initial-bundle warning threshold justified by the measured shell composition until a separate shell-splitting initiative is planned.
- Re-run the relevant unit, Axe, production-build, and browser checks, while recording that authenticated routes still require a valid session for complete coverage.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-usability-and-visual-consistency`: require WCAG AA contrast, valid accessible references, resilient public-form layout, and production-ready verification for the audited surfaces.
- `creation-form-experience`: require registration validation relationships to resolve both before and after submission without exposing broken ARIA references.

## Impact

- UI: `src/app/features/cadastro/cadastro.page.ts`, `src/app/features/login/login.page.ts`, shared semantic color tokens/styles, and the narrow-screen login layout.
- Verification: login and registration specs, Axe configuration, and browser checks for light/dark themes at 320px, 375px, and desktop widths.
- Build/configuration: `angular.json` and only the route/component loading boundaries needed to address the measured initial bundle.
- Backend/API: no endpoint, payload, authentication, financial rule, or data contract changes.
- Scope boundary: authenticated administrative and financial screens remain pending a valid authenticated browser audit.
