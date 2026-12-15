export const CMS_SAVE_EVENT = 'edusite:cms-trigger-save';

export interface CmsSaveEventDetail {
  handled: boolean;
}

export function triggerGlobalCmsSave(): boolean {
  if (typeof window === 'undefined') return false;
  const detail: CmsSaveEventDetail = { handled: false };
  window.dispatchEvent(new CustomEvent<CmsSaveEventDetail>(CMS_SAVE_EVENT, { detail }));
  return detail.handled;
}
