/**
 * Browser Geolocation Permission & Coordinate Resolver
 */

export type PermissionQueryState = 'granted' | 'prompt' | 'denied' | 'unsupported';

export async function queryGeolocationPermission(): Promise<PermissionQueryState> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return 'unsupported';
  }
  try {
    if ('permissions' in navigator && navigator.permissions?.query) {
      const status = await navigator.permissions.query({
        name: 'geolocation' as PermissionName,
      });
      if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
        return status.state;
      }
    }
  } catch {
    // Fallback to prompt when Permissions API isn't supported
  }
  return 'prompt';
}

export interface BrowserCoordinateResult {
  ok: boolean;
  lat?: number;
  lng?: number;
  accuracyMeters?: number;
  errorCode?: string;
  messageBn?: string;
  messageEn?: string;
}

export function requestBrowserCoordinates(timeoutMs = 10000): Promise<BrowserCoordinateResult> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      resolve({
        ok: false,
        errorCode: 'unsupported',
        messageBn: 'এই ব্রাউজারে লোকেশন সুবিধা সাপোর্ট করে না। অনুগ্রহ করে নিজে ঠিকানা নির্বাচন করুন।',
        messageEn: 'Geolocation is not supported in this browser. Please select the address manually.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          ok: true,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyMeters: Math.round(pos.coords.accuracy || 0),
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          resolve({
            ok: false,
            errorCode: 'denied',
            messageBn: 'লোকেশন অনুমতি দেওয়া হয়নি। নিচে থেকে নিজে ঠিকানা বেছে নিন।',
            messageEn: 'Location permission denied. Please choose your address manually.',
          });
        } else {
          resolve({
            ok: false,
            errorCode: 'unavailable',
            messageBn: 'বর্তমান অবস্থান নির্ণয় করা যায়নি। নিচে থেকে নিজে ঠিকানা লিখুন।',
            messageEn: 'Unable to determine current location. Please select or type manually.',
          });
        }
      },
      {
        enableHighAccuracy: false,
        timeout: timeoutMs,
        maximumAge: 60_000,
      }
    );
  });
}
