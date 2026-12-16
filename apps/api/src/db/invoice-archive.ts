import { AppSetting } from "./schema.js";

const millisecondsPerDay = 24 * 60 * 60 * 1000;
export const defaultInvoiceExpirationDays = 30;

export async function getInvoiceExpirationDays() {
  const setting = await AppSetting.findById("invoiceExpirationDays")
    .select("value")
    .lean<{ value: number } | null>();
  const value = Number(setting?.value);
  return Number.isInteger(value) && value > 0 ? value : defaultInvoiceExpirationDays;
}

export function invoiceExpirationCutoff(now: Date, expirationDays: number) {
  return new Date(now.getTime() - expirationDays * millisecondsPerDay);
}

export function invoiceExpirationDate(createdAt: Date, expirationDays: number) {
  return new Date(createdAt.getTime() + expirationDays * millisecondsPerDay);
}
// An invoice's age comes from its sale date; invoices without one fall back to
// when the record was created. Invoices older than the expiration period are
// archived automatically: active and archived are decided at query time, so
// nothing has to run to move them.
export function activeInvoiceFilter(cutoff: Date) {
  return {
    $or: [
      { saleDate: { $gt: cutoff } },
      { saleDate: null, reportDate: { $gt: cutoff } },
    ],
  };
}

export function archivedInvoiceFilter(cutoff: Date) {
  return {
    $or: [
      { saleDate: { $lte: cutoff } },
      { saleDate: null, reportDate: { $lte: cutoff } },
    ],
  };
}

export function invoiceAgeDate(invoice: { saleDate?: unknown; reportDate?: unknown }) {
  const saleDate = invoice.saleDate instanceof Date && !Number.isNaN(invoice.saleDate.getTime()) ? invoice.saleDate : null;
  return saleDate ?? new Date(invoice.reportDate as Date);
}
