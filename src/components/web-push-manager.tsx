'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Bell, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useStore } from './store';

type PushRole = 'ADMIN' | 'CUSTOMER';

type WebPushIdentity = {
  role?: PushRole;
  userId?: string;
  token?: string | null;
};

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function useWebPush(identity: WebPushIdentity = {}) {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const role = identity.role || 'CUSTOMER';
  const userId = identity.userId;
  const token = identity.token || undefined;

  const getApiUrl = useCallback(() => {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
  }, []);

  const getVapidPublicKey = useCallback(async () => {
    const response = await fetch(`${getApiUrl()}/notifications/vapid-key`, { cache: 'no-store' });
    const data = await response.json().catch(() => null);
    const publicKey = data?.data?.publicKey || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!response.ok || !publicKey) {
      throw new Error(data?.message || 'Web Push is not configured on the notification server.');
    }
    return publicKey as string;
  }, [getApiUrl]);

  const saveSubscription = useCallback(async (
    subscription: PushSubscription,
    subscriptionRole: PushRole,
    subscriptionUserId?: string,
    authToken?: string,
  ) => {
    const subJson = subscription.toJSON();
    if (!subJson.endpoint || !subJson.keys?.p256dh || !subJson.keys?.auth) {
      throw new Error('Browser returned an incomplete push subscription.');
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;

    const response = await fetch(`${getApiUrl()}/notifications/subscribe`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        subscription: {
          endpoint: subJson.endpoint,
          keys: subJson.keys,
        },
        role: subscriptionRole,
        userId: subscriptionUserId,
      }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.success || !data?.data?.registered) {
      throw new Error(data?.message || 'The notification server did not save this device.');
    }
  }, [getApiUrl]);

  useEffect(() => {
    const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const canUsePush = typeof window !== 'undefined'
      && window.isSecureContext
      && 'serviceWorker' in navigator
      && 'PushManager' in window
      && 'Notification' in window
      && (!isIos || isStandalone);

    if (canUsePush) {
      setIsSupported(true);
      setPermission(Notification.permission);

      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .then(async (registration) => {
          const sub = await registration.pushManager.getSubscription();
          setIsSubscribed(Boolean(sub));

          // Re-register an existing browser subscription whenever the account
          // changes, so a device moves from anonymous broadcasts to that user's
          // order updates after login.
          if (sub) {
            try {
              await saveSubscription(sub, role, userId, token);
              setIsSubscribed(true);
            } catch (error) {
              console.warn('[WebPush] Existing subscription could not be synced:', error);
              setIsSubscribed(false);
            }
          }
        })
        .catch((err) => {
          console.warn('[WebPush] SW registration warning:', err);
        });
    }
  }, [role, saveSubscription, token, userId]);

  const subscribeUser = useCallback(
    async (
      requestedRole: PushRole = role,
      requestedUserId?: string,
      requestedToken?: string,
    ) => {
      if (!isSupported) return false;
      setLoading(true);

      try {
        const perm = await Notification.requestPermission();
        setPermission(perm);

        if (perm !== 'granted') {
          setLoading(false);
          return false;
        }

        const registration = await navigator.serviceWorker.ready;
        let subscription = await registration.pushManager.getSubscription();
        const vapidPublicKey = await getVapidPublicKey();
        const savedVapidKey = window.localStorage.getItem('hm_push_vapid_public_key');

        // A subscription is bound to the VAPID key used to create it. Recreate
        // it if the deployment rotated keys.
        if (subscription && savedVapidKey && savedVapidKey !== vapidPublicKey) {
          await subscription.unsubscribe();
          subscription = null;
        }

        if (!subscription) {
          const convertedKey = urlBase64ToUint8Array(vapidPublicKey);
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: convertedKey as unknown as BufferSource,
          });
        }

        try {
          await saveSubscription(
            subscription,
            requestedRole,
            requestedUserId,
            requestedToken || token,
          );
        } catch (error) {
          // Do not claim success when the server did not store the device.
          await subscription.unsubscribe().catch(() => undefined);
          throw error;
        }

        window.localStorage.setItem('hm_push_vapid_public_key', vapidPublicKey);
        setIsSubscribed(true);
        setLoading(false);
        return true;
      } catch (error) {
        console.error('[WebPush] Subscription error:', error);
        setLoading(false);
        return false;
      }
    },
    [getVapidPublicKey, isSupported, role, saveSubscription, token]
  );

  return {
    isSupported,
    permission,
    isSubscribed,
    loading,
    subscribeUser,
  };
}

export function WebPushNotificationPrompt({
  role = 'CUSTOMER',
  userId,
}: {
  role?: 'ADMIN' | 'CUSTOMER';
  userId?: string;
}) {
  const { user, token } = useStore();
  const { isSupported, permission, isSubscribed, loading, subscribeUser } = useWebPush({
    role: user?.role || role,
    userId: user?.id || userId,
    token,
  });
  const [dismissed, setDismissed] = useState(true);

  // Check session storage on mount so user isn't re-prompted during the same session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isDismissed = sessionStorage.getItem('hm_push_prompt_dismissed');
      if (!isDismissed) {
        setDismissed(false);
      }
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('hm_push_prompt_dismissed', 'true');
    } catch {}
  };

  // If already subscribed, unsupported, blocked, or dismissed, do not render
  if (!isSupported || isSubscribed || permission === 'denied' || dismissed) {
    return null;
  }

  return (
    <aside
      aria-label="Notification prompt"
      className="animate-notification-enter fixed left-1/2 z-[60] w-[calc(100%-16px)] max-w-[720px] -translate-x-1/2 overflow-hidden rounded-2xl border border-[#C89B3C]/45 bg-[#FFFDF8] shadow-[0_10px_30px_rgba(48,41,35,0.18)] font-sans"
      style={{ top: 'max(8px, env(safe-area-inset-top))' }}
    >
      <div className="flex flex-col gap-2 px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F8E9E8] text-[#9E1830]">
            <Bell className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="flex items-center gap-1 whitespace-nowrap font-bold leading-tight text-[#302923]">
              {role === 'ADMIN' ? 'Live Order Alerts' : 'Order Tracking & Offers'}
              <Sparkles className="w-3 h-3 text-[#C89B3C] shrink-0" />
            </span>
            <p className="truncate pt-0.5 text-[11px] leading-tight text-[#746B62]">
              {role === 'ADMIN'
                ? 'Sound alerts for incoming orders when locked.'
                : 'Get instant dispatch updates & festival blessings.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={async () => {
              const ok = await subscribeUser(role, userId, token || undefined);
              if (ok) handleDismiss();
            }}
            disabled={loading}
            className="flex min-h-8 items-center gap-1 rounded-btn bg-[#9E1830] px-3 text-[11px] font-bold text-white shadow-xs transition-all hover:bg-[#7A1224] active:scale-95 disabled:opacity-50 sm:px-3.5 sm:text-xs"
          >
            <ShieldCheck className="w-3 h-3 text-[#DFB75A]" />
            <span>{loading ? 'Enabling...' : 'Allow'}</span>
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            className="px-2 py-1 text-[11px] font-medium text-[#746B62] transition-colors hover:text-[#302923] sm:text-xs"
          >
            Later
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close notification bar"
            className="rounded-full p-1 text-[#746B62] transition-colors hover:bg-black/5 hover:text-[#302923]"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
