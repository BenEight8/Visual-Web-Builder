# Security policy / Politique de sécurité

VWB is a local visual editor for trusted workspaces. PHP previews execute project code with the user's permissions. Detached Mode and browser isolation are not security boundaries. See [SECURITE-ET-LIMITES.md](SECURITE-ET-LIMITES.md) for the threat model, limitations and safeguards.

## Reporting / Signalement

Contact the maintainer privately. If GitHub private vulnerability reporting is enabled, use the repository's Security → Report a vulnerability feature. Otherwise ask the maintainer for a private channel without disclosing exploit details in a public issue. Include the version, platform, minimal reproduction and impact; remove tokens, credentials and personal information. Do not test against third-party projects without authorization.

The 1.1.5 stable release retains experimental PHP and Detached Mode features. A passing test suite is not an independent security audit. No response-time or security-support guarantee is implied.
