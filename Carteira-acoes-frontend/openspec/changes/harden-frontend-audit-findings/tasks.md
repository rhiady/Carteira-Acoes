## 1. Establish the measured baseline

- [x] 1.1 Run the production build and record the initial bundle, warnings, and contributing chunks/dependencies before changing configuration or route boundaries.
- [x] 1.2 Inspect the current Login and Cadastro templates/styles/tests and map every `aria-describedby` reference, conditional message, placeholder token, and narrow-screen rule covered by the audit.

## 2. Harden public form accessibility and visual states

- [x] 2.1 Update Cadastro's conditional help/error relationships so every rendered `aria-describedby` target exists in the initial, invalid, loading, and backend-error states while preserving current validation and focus behavior.
- [x] 2.2 Adjust the smallest existing login placeholder/input token or login-local style needed to reach WCAG AA contrast in light and dark themes, then verify focus, error, disabled, and password-toggle states remain readable.
- [x] 2.3 Refine the existing login registration-prompt layout so its copy and link remain a coherent, reachable phrase at 320px and 375px without changing the text.
- [x] 2.4 Improve `CarteiraFormPage` hierarchy, broker dependency feedback, mobile layout and field descriptions while preserving the existing authenticated ownership and create payload.

## 3. Strengthen automated coverage

- [x] 3.1 Re-enable Axe color-contrast checks in the login spec and make the test deterministic across the supported themes.
- [x] 3.2 Add Cadastro assertions for initial valid ARIA references, invalid submission associations, first-invalid focus, and non-sensitive value preservation.
- [x] 3.3 Add Login assertions for placeholder contrast-related styles, valid initial/invalid references, and the registration prompt at narrow widths where the existing test setup supports it.

## 4. Address and verify the initial bundle

- [x] 4.1 Apply the smallest measured optimization using existing lazy route boundaries or removal of an unnecessary eager import; do not add dependencies or increase the budget as a first response. The measured shell has no safe existing split, so the explicit threshold exception is documented in `design.md`.
- [x] 4.2 Re-run the production build, confirm the initial bundle outcome against the configured warning budget, and document any explicit residual exception with its measurement if the budget cannot safely be met.

## 5. Final validation

- [x] 5.1 Run the full unit-test suite and confirm the accessibility tests pass with contrast enabled.
- [x] 5.2 Run Playwright/Impeccable checks for Login and Cadastro in light/dark themes at desktop, 375px and 320px, including keyboard focus, reduced motion, no horizontal overflow, and zero console errors.
- [x] 5.3 Record that authenticated administrative and financial routes still need a valid-session browser pass; do not mark that coverage as complete from unauthenticated redirects.
