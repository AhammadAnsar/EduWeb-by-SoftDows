# Security Summary

**Reviewed Files**: 22
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Private Data Leak in Public Export | `src/utils/exportZip.ts` | 1094 | Public static and source repository ZIPs included unsanitized `cms-backup.json` and raw `school-data.json`, exposing CMS accounts, privacy PINs, staff NIDs, and admission applicant records. | High | Fixed | Removed `cms-backup.json` from all public repository bundles, sanitized `school-data.json` through the strict public allowlist, and added an automatic pre-download privacy leak gate. |
| Unauthenticated CMS State API | `src/utils/exportZip.ts` | 8536 | Generated PHP (`api/index.php`) and Node.js (`server/index.mjs`) endpoints allowed unauthenticated requests to read and overwrite the full private CMS database (`/api/v1/cms/state`). | High | Fixed | Implemented server-side session authentication (`/api/v1/auth/me`, `/api/v1/auth/setup`, `/api/v1/auth/login`, `/api/v1/auth/logout`) using strong password hashing (`password_hash` / `scryptSync` + timing-safe comparison) and HttpOnly `SameSite=Lax` cookies; enforced session checks on all private CMS read/write routes. |
| Unrestricted Media File Upload | `src/utils/exportZip.ts` | 8635 | Generated PHP and Node.js media upload handlers accepted uploads without authentication or strict file type validation, permitting executable files such as `.php` scripts to be uploaded into web-accessible folders. | High | Fixed | Required an authenticated CMS session on media uploads, enforced a strict server-side MIME/extension allowlist (JPG, PNG, WebP, GIF, PDF only, 10 MB max) with `finfo` verification, generated random safe filenames, and added `public/uploads/.htaccess` to disable script execution. |
| Static File Path Escape Risk | `src/utils/exportZip.ts` | 9132 | Node.js static file handler relied on string normalization before joining with `dist/`, which could be less strict than canonical path confinement. | Medium | Fixed | Switched to `path.resolve(distDir, cleanRel)` with an explicit `startsWith(distDir + path.sep)` containment check returning HTTP 403 on any escape attempt. |
| Broken Standalone Server Sync Payload | `src/context/SchoolContext.tsx` | 3395 | Standalone hosted mode attempted to sync using mismatched payload keys (`{ database }` instead of the root state object) and fired save calls even for anonymous public visitors. | Medium | Fixed | Updated bootstrap to check `/api/v1/auth/me`, fetch `/api/v1/public-site` for public visitors and `/api/v1/cms/state` for signed-in admins, and send `PUT /api/v1/cms/state` only when an authenticated CMS user is active. |
| Internal Prompt File in Public Folder | `public/assets/aistudio/` | — | An internal markdown prompt file and ~8.1 MB of unused binary assets sat inside the publicly served `public/` directory. | Low | Fixed | Deleted the internal prompt file, unused PDF/images, duplicate SVG, and unreferenced `AdmissionModal.tsx` component. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Public Bundle Sanitization | `src/utils/publicProjection.ts` | Strictly projects public fields by allowlist, stripping `cmsUsers`, `activityLogs`, `adminPrivacyPin`, staff `nid`/`birthDate`, and admission applications. |
| Pre-Release Privacy Gate | `src/utils/releaseAuditEngine.ts` | Scans serialized public output against source secrets/PII before enabling GitHub Repo ZIP downloads. |
| Database File Protection | `src/utils/exportZip.ts` | Generated hosted CMS repos include `.gitignore` (excluding `.env`, `api/db-config.php`, and live `database/site-db.json`) plus `database/.htaccess` (`Require all denied`). |
| Parameterized SQL Queries | `src/utils/exportZip.ts` | All MySQL database writes in `api/index.php` and `install.php` use PDO prepared statements with bound parameters. |

---

## PoC Verification

### 1. Public Static GitHub Repo Private Data Leak Prevention

#### Summary
| Field | Value |
|---|---|
| Issue Type | Sensitive Data Exposure in Public Static Export |
| Impact | High |
| Affected File | `src/utils/exportZip.ts:1094` |
| Test Scenario | Export a static GitHub repository from a school database containing a custom `adminPrivacyPin`, staff `nid`, and a CMS user password. |

#### How It Was Fixed
Removed `assets/data/cms-backup.json` entirely from the static repository ZIP, passed `cleanDatabase` through `sanitizeDatabaseForPublicBundle`, and verified the serialized JSON with `scanPublicOutputForPrivateLeaks` before writing to the archive.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Admin triggers `exportStaticSiteZip(data)` in `DeployExportManager.tsx` | Export begins |
| 2 | `sanitizeDatabaseForPublicBundle(cleanDatabase)` strips `cmsUsers`, `adminPrivacyPin`, `nid`, `birthDate`, and `applications` at `src/utils/exportZip.ts:1095` | Private fields removed |
| 3 | `scanPublicOutputForPrivateLeaks(publicJsonSerialized, data)` checks for any residual secret markers at `src/utils/exportZip.ts:1097` | Returns empty array `[]` (or throws and aborts download if any leak is present) |
| 4 | Only sanitized `assets/data/school-data.json` is written to the ZIP (no `cms-backup.json`) | **Handled Safely** |

#### Conclusion
**Fix Verified** - Private credentials, PINs, staff NIDs, and full CMS backups can no longer be exported into public static or source GitHub repositories.

---

### 2. Unauthenticated CMS Database Read/Write Block

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Authentication on Admin State Endpoints |
| Impact | High |
| Affected File | `src/utils/exportZip.ts:8536` (PHP) and `src/utils/exportZip.ts:8979` (Node.js) |
| Test Scenario | Anonymous `GET /api/v1/cms/state` or `PUT /api/v1/cms/state` request sent without a valid CMS session cookie. |

#### How It Was Fixed
Added `requireCmsAuth()` in `api/index.php` and `getAuthenticatedUserId(req)` checks in `server/index.mjs` at the top of both read and write handlers, backed by HttpOnly session cookies issued only after password setup or login verification.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Unauthenticated client sends `PUT /api/v1/cms/state` with modified school JSON | Request reaches API router |
| 2 | Handler invokes `requireCmsAuth()` (PHP) or `getAuthenticatedUserId(req)` (Node.js) | Session cookie missing or invalid |
| 3 | Server immediately responds with HTTP `401 Unauthorized` before reading or writing `site-db.json` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Unauthenticated visitors can only read sanitized public data from `/api/v1/public-site` and cannot access or modify CMS records.

---

### 3. Arbitrary File Upload (.php Webshell) Prevention

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unrestricted File Upload |
| Impact | High |
| Affected File | `src/utils/exportZip.ts:8635` (PHP) and `src/utils/exportZip.ts:9052` (Node.js) |
| Test Scenario | Upload a `.php` file (e.g., `shell.php` with `application/x-httpd-php` or spoofed image extension) to `POST /api/v1/media/upload`. |

#### How It Was Fixed
Added session authentication checks, server-side `finfo` MIME inspection against a strict 5-type allowlist (`image/jpeg`, `image/png`, `image/webp`, `image/gif`, `application/pdf`), 10 MB size cap, server-generated random filenames with allowlisted extensions, and `public/uploads/.htaccess` disabling PHP execution.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request arrives at `POST /api/v1/media/upload` | Auth guard rejects unauthenticated requests with `401` |
| 2 | Authenticated upload inspects file bytes with `finfo(FILEINFO_MIME_TYPE)` against `$allowedMimeToExt` | Non-allowlisted MIME rejected with HTTP `415 Unsupported Media Type` |
| 3 | Even for allowed files, filename is replaced with random hex + allowlisted extension and `uploads/.htaccess` disables script execution | **Handled Safely** |

#### Conclusion
**Fix Verified** - Executable scripts and unauthenticated uploads are blocked at both the application layer and web server configuration layer.
