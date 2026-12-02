/** Acceso de la suite de integración a la BD QA desechable (psql en el contenedor postgres-test) para preparar datos. */
import { execFileSync } from "node:child_process";

const CONTAINER = process.env.QA_PG_CONTAINER ?? "rehni-market-postgres-test-1";
const DATABASE = process.env.QA_PG_DATABASE ?? "rehnimarket_test";
const USER = process.env.QA_PG_USER ?? "rehni_test";

// Se niega a tocar otra base: la suite solo prepara datos en la BD de pruebas.
if (!DATABASE.endsWith("_test")) {
  throw new Error(`QA_PG_DATABASE debe ser una base de pruebas (*_test); recibido: ${DATABASE}`);
}

export function sql(statement: string): string {
  return execFileSync(
    "docker",
    ["exec", CONTAINER, "psql", "-U", USER, "-d", DATABASE, "-Atc", statement],
    { encoding: "utf8" },
  ).trim();
}

export function literal(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}
