## ADDED Requirements

### Requirement: Audited public forms meet accessible reference and contrast quality

The public login and registration forms SHALL expose only valid `aria-describedby` and related references at every initial, validation, loading and error state. Text, placeholder text, focus indicators and status/error content SHALL meet WCAG AA contrast requirements in both supported themes, and automated accessibility checks SHALL evaluate contrast rather than disabling that rule.

#### Scenario: Public form starts without validation messages
- **WHEN** a person opens Login or Cadastro before submitting
- **THEN** no form control references an element that is absent from the rendered document

#### Scenario: Public form displays validation feedback
- **WHEN** a person submits invalid credentials or registration data
- **THEN** each invalid control references a present, specific message and the message remains understandable without relying only on color

#### Scenario: Login placeholder is inspected in either theme
- **WHEN** the login form is rendered in light or dark theme
- **THEN** placeholder text and its input surface meet the WCAG AA contrast threshold

### Requirement: Public authentication layout preserves meaningful copy at narrow widths

The login form SHALL keep the registration prompt and its action readable as a coherent phrase at the audited narrow viewport widths, without horizontal overflow, clipped text or an isolated final word caused by avoidable wrapping.

#### Scenario: Login is rendered at 320px or 375px
- **WHEN** a person views the public login screen on a narrow viewport
- **THEN** the registration prompt remains readable, its link remains reachable, and the layout has no horizontal overflow

### Requirement: Production entry performance remains measurable and bounded

The production build SHALL keep the initial browser bundle within the configured warning budget after the audited optimization, or SHALL provide an explicit measured justification and a separate actionable budget change when the existing budget cannot be met without changing product behavior.

#### Scenario: Production build is generated
- **WHEN** the production build runs after the change
- **THEN** its initial bundle size is reported, the configured budget outcome is visible, and no unaudited warning is silently ignored
