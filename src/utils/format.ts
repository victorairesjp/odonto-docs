export function formatDatePtBR(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

export function computeAge(birthISO?: string | null): number | null {
  if (!birthISO) return null;
  const birth = new Date(birthISO);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function todayPtBR(): string {
  return new Date().toLocaleDateString('pt-BR');
}
