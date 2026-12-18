// Pure rule for the academic-year setting. No imports, so app/lib/academicYear.test.ts can run it under plain node.
/** "2026-27": four-digit start year, then the last two digits of the next year. */
export const isAcademicYear = (v: string) => {
  const m = /^(\d{4})-(\d{2})$/.exec(v);
  return !!m && (Number(m[1]) + 1) % 100 === Number(m[2]);
};
