import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type CaseReviewPayload = {
  name: string;
  email: string;
  phone?: string;
  country?: string;
  lossType?: string;
  lossAmount?: string;
  paymentMethod?: string;
  bankName?: string;
  summary: string;
  walletAddresses?: string;
  txIds?: string;
  suspectIps?: string;
  attachedVisitorIp?: string;
  ipReport?: string;
};

export type StoredCase = CaseReviewPayload & {
  referenceId: string;
  createdAt: string;
};

const memoryStore: StoredCase[] = [];
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "case-reviews.json");

function createReferenceId(): string {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:TZ.]/g, "")
    .slice(0, 14);
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CTP-${stamp}-${suffix}`;
}

async function persist(caseRecord: StoredCase): Promise<void> {
  memoryStore.unshift(caseRecord);
  try {
    await mkdir(DATA_DIR, { recursive: true });
    let existing: StoredCase[] = [];
    try {
      const raw = await readFile(DATA_FILE, "utf8");
      existing = JSON.parse(raw) as StoredCase[];
      if (!Array.isArray(existing)) existing = [];
    } catch {
      existing = [];
    }
    existing.unshift(caseRecord);
    await writeFile(DATA_FILE, JSON.stringify(existing.slice(0, 200), null, 2));
  } catch {
    // File persistence is best-effort for preview environments.
  }
}

export async function submitCaseReview(
  payload: CaseReviewPayload,
): Promise<StoredCase> {
  const record: StoredCase = {
    ...payload,
    referenceId: createReferenceId(),
    createdAt: new Date().toISOString(),
  };
  await persist(record);
  return record;
}

export function listRecentCases(): StoredCase[] {
  return [...memoryStore];
}
