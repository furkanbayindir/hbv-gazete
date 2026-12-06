// Sınıf (users.semester) değerleri için tek kaynak.

export const HAZIRLIK = 0
export const MEZUN = 7

export const SEMESTER_OPTIONS: Array<{ value: number; label: string }> = [
  { value: HAZIRLIK, label: 'Hazırlık' },
  { value: 1, label: '1. Sınıf' },
  { value: 2, label: '2. Sınıf' },
  { value: 3, label: '3. Sınıf' },
  { value: 4, label: '4. Sınıf' },
  { value: 5, label: 'Yüksek Lisans 1' },
  { value: 6, label: 'Yüksek Lisans 2' },
  { value: MEZUN, label: 'Mezun' },
]

export const MIN_SEMESTER = HAZIRLIK
export const MAX_SEMESTER = MEZUN

export function semesterLabel(value: number | bigint | null | undefined): string {
  const n = Number(value ?? 1)
  return SEMESTER_OPTIONS.find((o) => o.value === n)?.label ?? `${n}. Sınıf`
}

/** Akademik yıl 1 Eylül'de başlar; verilen tarihin içinde bulunduğu akademik yılın başlangıcı. */
export function academicYearStart(now: Date): Date {
  const year = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1
  return new Date(year, 8, 1)
}

/**
 * Öğrenci bu akademik yıl içinde sınıfını güncellemediyse true.
 * Mezunlara sorulmaz. Hiç güncelleme tarihi olmayan (eski) hesaplara sorulur.
 */
export function needsSemesterUpdate(
  semester: number | bigint | null | undefined,
  semesterUpdatedAt: Date | null | undefined,
  now: Date = new Date()
): boolean {
  if (Number(semester) === MEZUN) return false
  if (!semesterUpdatedAt) return true
  return semesterUpdatedAt < academicYearStart(now)
}
