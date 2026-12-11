# Project Rules

- Public reads of comments and likes are limited to built-in or published articles; public like reads expose only row IDs and article slugs, media-library records remain staff-only, and public taxonomy or relations must reference live content, because draft and media metadata can be sensitive.
- Privileged role checks are self-scoped, AI instructions and visitor-supplied assistant turns stay server-controlled, and sign-in protection does not trust browser-reported outcomes, because client identities and histories are untrusted.
- Pure request validators for edge functions live in the shared edge-function utilities so runtime checks and tests use the same rules.
- The app shell uses one global React error boundary with a localized reload action, because a failed lazy page import must not leave visitors with a blank screen.