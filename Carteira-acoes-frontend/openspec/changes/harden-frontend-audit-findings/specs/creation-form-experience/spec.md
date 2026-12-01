## ADDED Requirements

### Requirement: Registration validation relationships are valid before and after submission

The registration form SHALL keep visible labels, help text and validation messages associated with their controls throughout the initial, editing, invalid, loading and error states. It MUST preserve entered non-sensitive values when validation prevents submission and MUST NOT expose sensitive values through accessible descriptions or status text.

#### Scenario: Registration form opens empty
- **WHEN** a person opens Cadastro before interacting with the fields
- **THEN** every described-by reference resolves to an element that is present and relevant to the field

#### Scenario: Registration submission reveals validation errors
- **WHEN** a person submits an incomplete or invalid registration
- **THEN** each invalid field has a present associated explanation, focus can reach the first invalid field, and no request is sent

#### Scenario: Registration request fails
- **WHEN** the backend rejects registration after valid client-side input
- **THEN** the form keeps non-sensitive values, presents an associated actionable error, and does not render the password or confirmation as feedback

### Requirement: Wallet creation makes ownership and broker dependency clear

The dedicated wallet-creation screen SHALL present the wallet name and broker selection as a clear, sequential form, explain that the wallet belongs to the authenticated account, and make the unavailable/loading broker dependency understandable. Its controls SHALL retain valid accessible descriptions and its primary action SHALL remain reachable without horizontal overflow on narrow screens.

#### Scenario: Person opens wallet creation with brokers available
- **WHEN** an authenticated person opens `/carteiras/nova`
- **THEN** the screen presents a clear title, wallet-name guidance, broker selection, authenticated-ownership context and one visually dominant `Criar carteira` action

#### Scenario: Broker options are loading or unavailable
- **WHEN** broker options are loading, fail to load, or the API returns no brokers
- **THEN** the screen communicates the current dependency state, prevents an invalid creation request, and tells the person what to do next

#### Scenario: Person uses wallet creation on mobile
- **WHEN** the form is rendered at a narrow viewport and navigated with keyboard or touch
- **THEN** labels, help, validation, dependency messages and actions remain readable, associated and reachable without horizontal overflow
