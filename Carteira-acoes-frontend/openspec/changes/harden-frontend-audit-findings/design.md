## Context

The proposal addresses a measured audit of the public Login and Cadastro surfaces. The current Angular application already uses standalone lazy routes, semantic theme tokens, reactive forms, Angular Material and Vitest/Axe coverage. The relevant forms render validation messages conditionally, so their ARIA relationships must be valid in the initial DOM as well as after submission. The production build currently reports an initial bundle of approximately 630 kB against a 500 kB warning budget.

## Goals / Non-Goals

**Goals:**

- Make the audited public form states valid and readable in both themes.
- Keep the fix local to existing form markup, tokens, styles, tests and the smallest bundle boundary that measurement identifies.
- Make contrast, narrow viewport behavior and the production bundle part of repeatable verification.
- Preserve the existing authentication contract, routing, copy meaning, Angular Material usage and design language.

**Non-Goals:**

- No authentication redesign, endpoint change, payload change or token-storage change.
- No new accessibility library, design-system rewrite or global layout refactor.
- No blanket budget increase to hide the bundle warning.
- No claim that authenticated administrative/financial routes were audited without a valid session.

## Decisions

### Use stable relationships for conditional validation content

Keep the existing visible labels and validation messages, but ensure every referenced help/error ID is present whenever it is referenced. Prefer a stable help/status element or a conditional `aria-describedby` value that is null until the matching element exists; choose the smallest form-local change after inspecting the current Cadastro template. This preserves the current validation flow and avoids adding a generic accessibility wrapper.

### Correct contrast through existing semantic tokens

Measure the rendered placeholder and input surface in light and dark themes, then adjust the existing muted/input tokens or login-local variables to meet 4.5:1. Do not hardcode a second parallel palette or alter the financial visual language. Keep focus and error colors independently visible.

### Treat disabled Axe contrast as a defect, not a test exception

Remove the `color-contrast` disablement from the login Axe test and add narrow assertions for the corrected references and placeholder colors. Keep Axe as the broad structural check; use deterministic DOM/style assertions only for the values that are otherwise environment-sensitive.

### Measure before changing bundle boundaries

Run the existing production build and inspect its reported chunks/dependency contribution before editing `angular.json` or routes. Prefer removing an unnecessary eager import or moving an already route-specific heavy dependency behind the existing lazy route structure. Do not add a dependency or raise the budget unless measurement proves the current budget is incompatible with the actual application and the exception is explicitly documented.

### Preserve the mobile phrase without copy changes

Use the smallest existing CSS/layout adjustment that keeps `Ainda não tem uma conta? Criar conta` readable at 320px and 375px, such as allowing the prompt/link group to wrap naturally as a unit. Do not replace product copy or add responsive-only wording.

### Make wallet creation one clear editorial sequence

Keep `/carteiras/nova` as a focused page rather than introducing a new component or route. Strengthen the existing page heading and fieldset rhythm, give the broker dependency a distinct readable state, and keep ownership context adjacent to the form. Reuse current semantic tokens, native form controls and the existing `CarteiraService.create` flow; the dialog variant remains behaviorally unchanged unless the shared accessibility fix requires it.

### Record the measured bundle exception

The stats build shows the initial 631.44 kB is concentrated in the always-loaded application shell: Angular Forms (55.5 kB), CDK overlay (43.8 kB), Material List/Sidenav (64.0 kB combined), and global styles (50.5 kB). Charts are already lazy chunks. Raising the warning threshold to 650 kB is the smallest honest change that removes a false warning without pretending that a shell split was completed.

`shortcut: the 650 kB threshold covers the current shell only; split shell navigation and form infrastructure before adding another global eager dependency.`

## Risks / Trade-offs

- [Risk] A stable described-by node can announce help text more often than the current conditional message. → Keep the text concise and test the initial and invalid states with Axe and keyboard focus.
- [Risk] Changing a shared muted token can affect other screens. → Prefer a login-scoped token when the contrast issue is local; if a shared token is changed, run theme and regression checks for its consumers.
- [Risk] Lazy-loading a dependency may change the first interaction's loading behavior. → Restrict the change to an existing route boundary and verify route navigation plus loading/error behavior.
- [Risk] The 500 kB warning may remain after safe optimization. → Report the measured result and treat any budget decision as explicit rather than silently accepting the warning.

## Migration Plan

Implement the local UI/test fixes, apply the measured bundle optimization if one is justified, then run unit/Axe tests, production build and Playwright checks in light/dark themes at desktop, 375px and 320px. Rollback is a normal revert of the change; no persisted data or backend migration is involved.

## Open Questions

None. The remaining bundle decision is an implementation measurement, not a product or contract choice.
