import { getToken } from "firebase/messaging";
import { messaging } from "./firebase";
import { supabase } from "./supabase";

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;

function detectPlatform(): string {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "android";
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  if (/Edg/.test(ua)) return "edge-web";
  if (/Chrome/.test(ua)) return "chrome-web";
  if (/Firefox/.test(ua)) return "firefox-web";
  if (/Safari/.test(ua)) return "safari-web";
  return "web";
}

function detectDeviceName(): string {
  const ua = navigator.userAgent;
  const browser = ua.match(/(Chrome|Firefox|Safari|Edge|Opera)\/[\d.]+/)?.[0] ?? "Browser";
  const os = ua.match(/(Windows NT|Mac OS X|Android|iPhone|iPad|Linux)/)?.[0] ?? "Unknown OS";
  return `${browser} on ${os}`;
}

/**
 * Requests notification permission, gets an FCM registration token,
 * logs it in development, and returns it.
 * Does NOT store the token — call storeFcmToken() separately.
 */
export async function getFcmToken(): Promise<string | null> {
  if (!("Notification" in window)) {
    console.warn("[FCM] Notifications not supported in this browser");
    return null;
  }

  if (Notification.permission === "denied") {
    console.warn("[FCM] Notification permission denied");
    return null;
  }

  if (Notification.permission !== "granted") {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      console.warn("[FCM] Notification permission not granted:", permission);
      return null;
    }
  }

  let registration: ServiceWorkerRegistration;
  try {
    registration = await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js",
      { scope: "/" },
    );
  } catch (err) {
    console.error("[FCM] Service worker registration failed:", err);
    return null;
  }

  try {
    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (!token) {
      console.warn("[FCM] No token returned from getToken");
      return null;
    }

    if (import.meta.env.DEV) {
      console.log("FCM Token:", token);
    }

    return token;
  } catch (err) {
    console.error("[FCM] getToken failed:", err);
    return null;
  }
}

/**
 * Upserts an FCM token into the device_tokens table for a given student.
 * If the (student_id, device_token) pair already exists, updates it instead of duplicating.
 */
export async function storeFcmToken(
  studentId: string,
  token: string,
): Promise<boolean> {
  const { error } = await supabase
    .from("device_tokens")
    .upsert(
      {
        student_id: studentId,
        device_token: token,
        device_name: detectDeviceName(),
        platform: detectPlatform(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "student_id,device_token" },
    );

  if (error) {
    console.error("[FCM] Failed to store token in Supabase:", error.message);
    return false;
  }

  console.info("[FCM] Token stored in device_tokens for student", studentId);
  return true;
}

/**
 * Convenience: getFcmToken + storeFcmToken in one call.
 * Call this immediately after successful login.
 *
 *   const token = await getFcmToken();
 *   if (token) await storeFcmToken(studentId, token);
 *
 * Or simply:
 *
 *   await getAndStoreFcmToken(studentId);
 */
export async function getAndStoreFcmToken(studentId: string): Promise<string | null> {
  const token = await getFcmToken();
  if (!token) return null;
  await storeFcmToken(studentId, token);
  return token;
}
