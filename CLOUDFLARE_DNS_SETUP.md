# Cloudflare DNS & Domain Setup Guide
**Target:** `xxxiii.io`
**Objective:** Enable Agent Subdomains (`konnor`, `kaci`, `yoda`, etc.)

The error `ERR_NAME_NOT_RESOLVED` confirms that the **Phone Book (DNS)** does not know where `konnor.xxxiii.io` lives. We need to tell it to send *everything* to your Cloudflare Pages project.

---

## Phase 1: The Wildcard Record (Critical)

This single record will enable all current and future agents instantly.

1.  Log in to the **Cloudflare Dashboard**.
2.  Select your domain: **`xxxiii.io`**.
3.  Click **DNS** > **Records** in the left sidebar.
4.  Click the blue **+ Add Record** button.
5.  Enter the following EXACTLY:

    *   **Type:** `CNAME`
    *   **Name:** `*` (Shift+8)
    *   **Target:** `rare-gift-finder.pages.dev`
        *(Note: Verify this is your exact Pages URL in the Pages dashboard. It might be `rare-gift-finder-xxxx.pages.dev` or similar. Use the main one.)*
    *   **Proxy status:** **Proxied** (Orange Cloud icon must be ON)
    *   **TTL:** Auto

6.  Click **Save**.

---

## Phase 2: Cloudflare Pages Custom Domain

DNS points the traffic, but Pages needs to know it's allowed to answer.

1.  Go to **Workers & Pages** in the left sidebar.
2.  Click your project: **`rare-gift-finder`**.
3.  Click the **Custom Domains** tab.
4.  You likely already have `xxxiii.io`.
5.  Click **+ Set up a custom domain**.
6.  Enter: `*.xxxiii.io` (Wildcard).
7.  Click **Continue**.
8.  Cloudflare will check DNS (which you just added). It should pass.
9.  Click **Activate Domain**.

---

## Phase 3: Verification

Wait 60 seconds, then run the verification script included in the repo:

```bash
npx tsx src/scripts/verify-dns.ts
```

Or manually:
```powershell
nslookup konnor.xxxiii.io
```

You should see a response like:
```
Non-authoritative answer:
Name:    konnor.xxxiii.io
Address: 104.21.x.x (Cloudflare IP)
```

---

## Why This Works

1.  **User** types `konnor.xxxiii.io`.
2.  **DNS** sees `*` CNAME and sends request to Cloudflare Pages.
3.  **Pages** accepts the request because `*.xxxiii.io` is in Custom Domains.
4.  **Middleware** sees `host: konnor.xxxiii.io` and routes to the Konnor Agent logic.
