import "server-only";
import { Pool, type PoolConfig } from "pg";
import { createCinemaUseCases } from "../application/cinema";
import { PostgresCinemaRepository } from "./postgres/cinema-repository";

let cinema: ReturnType<typeof createCinemaUseCases> | undefined;
const urlTlsParameters = ["ssl", "sslmode", "sslcert", "sslkey", "sslrootcert"];

function readPoolConfig(): PoolConfig {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Missing DATABASE_URL");

  let databaseUrl: URL;
  try {
    databaseUrl = new URL(connectionString);
  } catch {
    throw new Error("Invalid DATABASE_URL");
  }

  const ca = process.env.DATABASE_CA_CERT?.trim().replaceAll("\\n", "\n");
  if (ca && urlTlsParameters.some((parameter) => databaseUrl.searchParams.has(parameter))) {
    // node-postgres lets TLS parameters from the URI replace an explicit SSL config.
    throw new Error("Remove TLS parameters from DATABASE_URL when DATABASE_CA_CERT is set.");
  }

  return {
    connectionString,
    ssl: ca ? { ca, rejectUnauthorized: true } : undefined,
    max: 1,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 8_000,
  };
}

export function getCinema() {
  if (!cinema) {
    const pool = new Pool(readPoolConfig());
    pool.on("error", () => console.error("Cine de Barrio lost an idle database connection."));
    cinema = createCinemaUseCases(new PostgresCinemaRepository(pool));
  }
  return cinema;
}
