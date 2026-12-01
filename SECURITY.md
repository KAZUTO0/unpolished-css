# Security policy

The 0.1 release candidate is the supported development line. Do not put untrusted HTML into component templates or toast content; the toast API uses text content. Custom documentation examples and theme exports must escape values or validate inputs.

Before a public repository launch, enable private vulnerability reporting on GitHub and document its URL here. Do not disclose exploit details in a public issue before maintainers have had a chance to assess them. No unattended mailbox or response-time guarantee is claimed in this local source distribution.

Reports should include affected version, reproduction, impact and suggested mitigation, without credentials or personal data. Dependency audit findings should distinguish build tooling from shipped runtime dependencies. The core and optional interaction package ship no runtime npm dependencies.
