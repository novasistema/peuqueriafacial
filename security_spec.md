# Security Specification – Ficha de Diagnóstico Facial (Protocolo GO)

## 1. Data Invariants
1. Every `Client` document belongs strictly to a single verified aesthetician (`ownerId == request.auth.uid`).
2. Every `Diagnostic` document belongs strictly to a verified `ownerId == request.auth.uid` AND must reference an existing `Client` document (`clientId`) owned by the exact same `ownerId` (Master Gate).
3. PII (`nombreApellido`, `edad`, `telefono`, medical anamnesis, signatures) is never readable or listable by unauthenticated users or other signed-in users (`resource.data.ownerId == request.auth.uid`).
4. `ownerId`, `clientId`, and `createdAt` are immutable once created.
5. All timestamps (`createdAt`, `updatedAt`) must equal `request.time`.
6. Once a diagnostic reaches terminal state `estado == "archivada"`, no further updates are permitted.
7. All arrays (`motivosConsulta`, `antecedentes`, `lamparaWood`, `tratamientos`) are bounded and restricted to their exact clinical allowlists.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Create**: Creating a client without `request.auth` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Creating a client with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Owner Spoofing on Create**: Setting `ownerId: "victim-uid"` instead of `request.auth.uid` -> `PERMISSION_DENIED`.
4. **Orphaned Diagnostic**: Creating a diagnostic with a non-existent `clientId` -> `PERMISSION_DENIED`.
5. **Cross-Tenant Diagnostic Link**: Creating a diagnostic referencing another aesthetician's `clientId` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Creating or updating a client with an unexpected field (`isAdmin: true`) -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Writing to `/clients/invalid$id...` or an ID > 128 chars -> `PERMISSION_DENIED`.
8. **Resource Exhaustion (Oversized String)**: Submitting a 50KB string in `observacionesAnamnesis` -> `PERMISSION_DENIED`.
9. **Unlisted Array Injection**: Passing `["ArbitraryScript"]` in `tratamientos` -> `PERMISSION_DENIED`.
10. **Blanket List Query Scraping**: Querying `/clients` without `where("ownerId", "==", uid)` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Providing a backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
12. **Archived Record Mutation**: Updating a diagnostic whose `estado == "archivada"` -> `PERMISSION_DENIED`.
