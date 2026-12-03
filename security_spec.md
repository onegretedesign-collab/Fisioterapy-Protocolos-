# Security Specification — Fisioterapy Firestore Database

## 1. Data Invariants
1. Every patient and clinical record lives under `/clinics/{ownerId}/...` and belongs strictly to `ownerId`.
2. Only verified authenticated users (`request.auth != null && request.auth.token.email_verified == true`) who are either the clinic owner (`request.auth.uid == ownerId`) or a verified administrator (`onegretedesign@gmail.com` or doc in `/admins/{uid}`) may access `/clinics/{ownerId}` or any subcollection.
3. Every subcollection record (`anamneses`, `patientProtocols`, `evolutions`, `terms`, `ndiResults`) must reference an existing parent clinic `/clinics/{ownerId}` and an existing patient `/clinics/{ownerId}/patients/{patientId}` on creation.
4. `ownerId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must strictly equal `request.time`.
5. No client may create, update, or delete `/admins/{adminId}` documents.
6. Every string field enforces strict `.size()` bounds matching `firebase-blueprint.json`; no shadow/unexpected keys are permitted (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated PII Read**: `GET /clinics/uid-1/patients/pac-1` with `auth == null`.
2. **Cross-Tenant PII Read**: `GET /clinics/uid-1/patients/pac-1` signed in as `uid-2`.
3. **Unverified Email Admin Spoof**: `GET /clinics/uid-1/patients/pac-1` with `email == 'onegretedesign@gmail.com'` and `email_verified == false`.
4. **Shadow Field Injection on Patient Create**: `CREATE /clinics/uid-1/patients/pac-1` including extra ghost field `isAdmin: true`.
5. **Identity Spoofing on Create**: `CREATE /clinics/uid-1/patients/pac-1` as `uid-1` with `ownerId: 'uid-2'`.
6. **Orphaned Clinical Record**: `CREATE /clinics/uid-1/evolutions/evo-1` referencing non-existent `patientId: 'pac-ghost'`.
7. **Immutable Field Tampering**: `UPDATE /clinics/uid-1/patients/pac-1` attempting to alter `ownerId` or `createdAt`.
8. **Client-Forged Timestamp**: `CREATE /clinics/uid-1/patients/pac-1` with backdated `createdAt` != `request.time`.
9. **Resource Poisoning via Oversized ID**: `CREATE /clinics/uid-1/patients/${'a'.repeat(200)}`.
10. **Value Poisoning on Update**: `UPDATE /clinics/uid-1/patients/pac-1` setting `name` to a 500-char string (exceeding `maxLength: 160`) or boolean.
11. **Self-Assigned Admin Escalation**: `CREATE /admins/uid-2` with `{ role: 'admin' }`.
12. **Blanket List Scraping**: `LIST /clinics/uid-1/patients` as `uid-2` without owning the records.
