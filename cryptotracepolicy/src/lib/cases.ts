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

/** Hard cap so in-process memory cannot grow without bound. */
const MEMORY_CAP = 50;
const memoryStore: StoredCase[] = [];

function createReferenceId(): string {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:TZ.]/g, "")
    .slice(0, 14);
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CTP-${stamp}-${suffix}`;
}

/**
 * Accept a case review without writing victim PII to a web-readable file.
 * Records stay in process memory only (capped) for this instance.
 */
export async function submitCaseReview(
  payload: CaseReviewPayload,
): Promise<StoredCase> {
  const record: StoredCase = {
    ...payload,
    referenceId: createReferenceId(),
    createdAt: new Date().toISOString(),
  };

  memoryStore.unshift(record);
  if (memoryStore.length > MEMORY_CAP) {
    memoryStore.length = MEMORY_CAP;
  }

  return {
    referenceId: record.referenceId,
    createdAt: record.createdAt,
    name: record.name,
    email: record.email,
    summary: record.summary,
  };
}
