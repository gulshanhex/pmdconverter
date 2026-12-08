# Security Policy

## Supported versions

Security fixes are applied to the latest `main` branch and the latest published release. This project is browser-local: PDFs, images, filenames, and passwords are intended to stay on the user's device.

## Reporting a vulnerability

Please do not open a public issue for an exploitable vulnerability. Report it privately through the repository's GitHub security advisory flow, or contact the maintainer using the private channel listed in [SUPPORT.md](SUPPORT.md).

Include:

- a short description and impact;
- affected commit, route, package entry point, or asset;
- minimal reproduction steps or a proof of concept that does not contain private documents or credentials;
- any suggested mitigation.

We will acknowledge a report when practical, investigate it, and coordinate disclosure after a fix or mitigation is available. Please allow reasonable time for triage before public disclosure.

## Scope notes

Do not include real user documents, passwords, tokens, personal data, or proprietary PageMaker files in reports. The website is designed for local processing, but browser, dependency, supply-chain, and unsafe-file-handling issues are still in scope.
