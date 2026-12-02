# Escáner de secretos sobre todo el historial de Git — 2026-12-01 17:41 UTC
# Herramienta: gitleaks v8.28.0 (imagen ghcr.io/gitleaks/gitleaks:v8.28.0), rama develop en b705bf9
# Comando: docker run --rm -v "$PWD:/repo:ro" ghcr.io/gitleaks/gitleaks:v8.28.0 git /repo --redact
# Resultado: 213 commits revisados (~138,6 MB en 27,3 s); 12 coincidencias; 0 secretos reales

| # | Regla | Commit | Archivo | Línea | Clasificación |
|---|---|---|---|---|---|
| 1 | generic-api-key | 0bd5765 | scripts/ops/qa-simulacion.sh | 50 | Falso positivo: contraseña desechable de un contenedor temporal de QA creado y borrado por el mismo script; no es una credencial de ningún ambiente |
| 2 | generic-api-key | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 5 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |
| 3 | generic-api-key | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 356 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |
| 4 | generic-api-key | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 16 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |
| 5 | generic-api-key | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 143 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |
| 6 | generic-api-key | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 1060 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |
| 7 | jwt | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 326 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |
| 8 | jwt | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 329 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |
| 9 | generic-api-key | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 523 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |
| 10 | generic-api-key | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 526 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |
| 11 | generic-api-key | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 529 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |
| 12 | generic-api-key | 4793cf7 | RehniMarket-frontend/.pnpm-store/… (paquete de terceros) | 1 | Falso positivo: código de una dependencia npm (nombres de variables, huellas de llaves públicas o el JWT de ejemplo de jwt.io en pruebas de zod) |

Decisión: no hay credenciales que rotar. Observación: el commit 4793cf7 (01/08/2026) versionó por error
RehniMarket-frontend/.pnpm-store/; hoy está fuera del árbol de trabajo y no contiene secretos del proyecto.
