export type DesktopNotification = {
  title: string;
  body?: string;
  /** In-app route to open when the notification is clicked, e.g. "/orders". */
  route?: string;
};

type CraveDesktopApi = {
  isDesktop: true;
  notify(payload: DesktopNotification): Promise<void>;
  onNavigate(callback: (route: string) => void): () => void;
};

declare global {
  interface Window {
    craveDesktop?: CraveDesktopApi;
  }
}

export function isDesktopApp() {
  return typeof window !== "undefined" && Boolean(window.craveDesktop?.isDesktop);
}

/** Shows a system notification. Does nothing in a normal browser. */
export function notifyDesktop(payload: DesktopNotification) {
  return window.craveDesktop?.notify(payload) ?? Promise.resolve();
}
