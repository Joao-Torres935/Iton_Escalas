
import type {
  AttendanceRecords
} from '../domain/attendance';

const STORAGE_KEY = 'iton-alpha-attendance';

export function loadAttendanceRecords(): AttendanceRecords {
  try {
    const value = localStorage.getItem(STORAGE_KEY);

    return value ? JSON.parse(value) as AttendanceRecords : {};
  } catch {
    return {};
  }
}

export function saveAttendanceRecords(
  records: AttendanceRecords
): boolean {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(records)
    );

    return true;
  } catch {
    return false;
  }
}
