# Security Policy

## Zero-Backend & Client-Side Privacy Guarantee

**GuanXue (`guanxue-3d-acupoint-atlas`)** executes 100% locally in the user's browser or Node.js runtime with **zero external runtime dependencies**, zero telemetry beacons, and zero network data transmission. Bookmarked acupoints are stored strictly in browser `localStorage`.

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `2.4.x` | ✅ |
| `< 2.4.0` | ❌ |

## Reporting a Vulnerability

If you discover a DOM XSS vector, Shadow DOM isolation issue in `<acupoint-3d-atlas>`, or supply-chain concern in build scripts, please report it via [GitHub Security Advisories](https://github.com/aicuc/3d-acupoint-atlas/security/advisories/new) so we can ship a patch promptly.
