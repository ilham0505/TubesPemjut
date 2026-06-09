export const ORDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  'Draft': ['Waiting Confirmation', 'Cancelled'],
  'Waiting Confirmation': ['Confirmed', 'Cancelled'],
  'Confirmed': ['Processing', 'Cancelled'],
  'Processing': ['Ready For Pickup', 'Cancelled'],
  'Ready For Pickup': ['Completed', 'Cancelled'],
  'Completed': [],
  'Cancelled': [],
};

/** Status yang boleh di-set Admin (sesuai alur operasional dapur). */
export const ADMIN_SETTABLE_STATUSES = ['Waiting Confirmation', 'Confirmed', 'Processing', 'Ready For Pickup', 'Completed', 'Cancelled'] as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  'Waiting Confirmation': 'Menunggu Konfirmasi',
  'Confirmed': 'Dikonfirmasi',
  'Processing': 'Diproses',
  'Ready For Pickup': 'Siap Diambil',
  'Completed': 'Selesai',
  'Cancelled': 'Dibatalkan',
};

export function getSelectableOrderStatuses(currentStatus: string): string[] {
  const next = ORDER_STATUS_TRANSITIONS[currentStatus] || [];
  return [currentStatus, ...next];
}

/** Dropdown status khusus Admin — Confirmed, Processing, Completed, Cancelled. */
export function getAdminSelectableStatuses(currentStatus: string): string[] {
  if (currentStatus === 'Completed' || currentStatus === 'Cancelled') {
    return [currentStatus];
  }
  return [currentStatus, ...ADMIN_SETTABLE_STATUSES.filter((s) => s !== currentStatus)];
}

export function getOrderStatusStyle(status: string): string {
  if (status === 'Completed') return 'bg-emerald-50 text-emerald-700';
  if (status === 'Cancelled') return 'bg-red-50 text-red-700';
  if (status === 'Waiting Confirmation') return 'bg-amber-50 text-amber-700';
  if (status === 'Processing' || status === 'Confirmed') return 'bg-blue-50 text-blue-700';
  return 'bg-gray-50 text-gray-600';
}
