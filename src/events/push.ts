// Command on merkaly.signals
export const PUSH_SEND = 'push.send';

// Event of merkaly.signals: the device no longer takes notices, whoever stores the subscription deletes it
export const PUSH_SUBSCRIPTION_EXPIRED = 'push.subscription.expired';

const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/, // Chrome, Edge on Android
  /\.push\.apple\.com$/, // Safari and the apps installed on iOS
  /\.push\.services\.mozilla\.com$/, // Firefox
  /\.notify\.windows\.com$/, // Edge on Windows
];

// The browser picks the endpoint: anything else would make the server call an address chosen by a client
export function isPushEndpoint(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== 'string' || !URL.canParse(endpoint)) return false;

  const { hostname, password, port, protocol, username } = new URL(endpoint);

  if (protocol !== 'https:' || port || username || password) return false;

  return PUSH_HOSTS.some((host) => host.test(hostname));
}

// PushSubscription of the browser. Secret: whoever has it can write to the device, never log it
export interface PushSubscriptionData {
  id: string; // of its owner, comes back in PushSubscriptionExpired
  endpoint: string; // see isPushEndpoint
  publicKey: string; // base64url, `keys.p256dh` in Web Push
  auth: string; // base64url
}

// One command per device. The id and organization travel in the envelope
export interface PushSendData {
  subscription: PushSubscriptionData;
  title: string;
  body: string;
  url: string; // path of the app that shows it, opened by the tap
  tag: string; // a notice with the same tag replaces the previous one on the device
}

// The organization travels in the envelope
export interface PushSubscriptionExpired {
  subscription: string; // id of PushSubscriptionData
}
