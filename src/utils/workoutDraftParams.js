export function buildDraftParams({
  draftTitle,
  draftSchedule,
  draftFocus,
  draftLocationName,
} = {}) {
  return {
    ...(draftTitle !== undefined ? { draftTitle } : {}),
    ...(draftSchedule !== undefined ? { draftSchedule } : {}),
    ...(draftFocus !== undefined ? { draftFocus } : {}),
    ...(draftLocationName !== undefined ? { draftLocationName } : {}),
  };
}
