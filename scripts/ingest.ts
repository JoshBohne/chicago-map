/**
 * Pulls recent high-value building permits from the Chicago Data Portal
 * and writes them to public/data/developments.json for the web app to consume.
 *
 * Source: https://data.cityofchicago.org/Buildings/Building-Permits/ydr8-5enu
 *
 * Future: replace JSON output with Supabase upsert (see db/migrations/0001_init.sql).
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const PORTAL_BASE = "https://data.cityofchicago.org/resource";
const PERMITS_DATASET = "ydr8-5enu";

const COST_THRESHOLD = 500_000;
const LOOKBACK_DAYS = 90;
const ROW_LIMIT = 2_000;

interface PermitRow {
  id?: string;
  permit_?: string;
  permit_type?: string;
  application_start_date?: string;
  issue_date?: string;
  reported_cost?: string;
  street_number?: string;
  street_direction?: string;
  street_name?: string;
  suffix?: string;
  work_description?: string;
  latitude?: string;
  longitude?: string;
  ward?: string;
}

function buildAddress(p: PermitRow): string {
  return [p.street_number, p.street_direction, p.street_name, p.suffix]
    .filter(Boolean)
    .join(" ")
    .trim();
}

async function fetchPermits(): Promise<PermitRow[]> {
  const since = new Date(Date.now() - LOOKBACK_DAYS * 86_400_000)
    .toISOString()
    .split("T")[0];

  const where = [
    `(permit_type='PERMIT - NEW CONSTRUCTION' OR permit_type='PERMIT - RENOVATION/ALTERATION')`,
    `reported_cost > ${COST_THRESHOLD}`,
    `issue_date > '${since}'`,
    `latitude IS NOT NULL`,
  ].join(" AND ");

  const params = new URLSearchParams({
    $where: where,
    $order: "issue_date DESC",
    $limit: String(ROW_LIMIT),
  });
  const url = `${PORTAL_BASE}/${PERMITS_DATASET}.json?${params}`;

  const headers: HeadersInit = {};
  if (process.env.CHICAGO_APP_TOKEN) {
    headers["X-App-Token"] = process.env.CHICAGO_APP_TOKEN;
  }

  console.log(`→ Fetching permits issued since ${since} (cost > $${COST_THRESHOLD.toLocaleString()})`);
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`Chicago Data Portal returned ${res.status}: ${await res.text()}`);
  }
  return (await res.json()) as PermitRow[];
}

function transform(rows: PermitRow[]) {
  return rows
    .filter((p) => p.latitude && p.longitude)
    .map((p) => ({
      id: p.permit_ ?? p.id ?? crypto.randomUUID(),
      source: "permit" as const,
      type: p.permit_type ?? "PERMIT",
      address: buildAddress(p),
      description: p.work_description ?? null,
      cost_usd: p.reported_cost ? Number(p.reported_cost) : null,
      ward: p.ward ? Number(p.ward) : null,
      issued_at: p.issue_date ?? null,
      lng: Number(p.longitude),
      lat: Number(p.latitude),
    }))
    .filter((d) => Number.isFinite(d.lng) && Number.isFinite(d.lat));
}

async function main() {
  const rows = await fetchPermits();
  console.log(`← Received ${rows.length} rows`);

  const developments = transform(rows);
  console.log(`✓ ${developments.length} developments after transform`);

  const outDir = join(process.cwd(), "public", "data");
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "developments.json");
  writeFileSync(
    outPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        count: developments.length,
        developments,
      },
      null,
      2,
    ),
  );
  console.log(`✓ Wrote ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
