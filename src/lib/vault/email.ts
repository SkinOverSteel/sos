/**
 * The emailed link opens a page with a button instead of signing in directly.
 * Mail scanners and link previews fetch every link, and one fetch of the
 * Auth.js callback uses the one-time token up before the member clicks.
 */
export function confirmUrl(callback: string): string {
  const url = new URL(callback);
  url.pathname = "/vault/sign-in/confirm";
  return url.toString();
}

/**
 * The magic-link email. Deliberately bland: the subject and preview line say
 * nothing about sexual health, because inboxes get read over shoulders and
 * synced to shared devices. No tracking pixel, no images, no links but one.
 */
export function magicLinkEmail(url: string): { subject: string; text: string; html: string } {
  const safe = url.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return {
    subject: "Your sign-in link",
    text: `Use this link to sign in. It works once and expires in 15 minutes.\n\n${url}\n\nIf you didn't ask for it, ignore this email; nothing happens without the link.`,
    html: `<!doctype html><html><body style="margin:0;padding:24px;background:#ffffff;color:#242A31;font:16px/1.5 Georgia,serif">
<p>Use this link to sign in. It works once and expires in 15 minutes.</p>
<p><a href="${safe}" style="display:inline-block;padding:10px 18px;background:#242A31;color:#ffffff;text-decoration:none;font:600 14px/1 monospace;letter-spacing:.06em">SIGN IN</a></p>
<p style="color:#5C6873;font-size:14px">If you didn't ask for it, ignore this email; nothing happens without the link.</p>
</body></html>`,
  };
}
