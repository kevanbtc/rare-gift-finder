# Cloudflare Edge Guards & Security Policy
**Status:** Ready for Implementation  
**Target:** `xxxiii.io` (Cloudflare Pages)

This document defines the **external perimeter rules** required to protect the Agent Swarm architecture. These rules must be applied in the Cloudflare Dashboard under **Security > WAF** and **Security > Bots**.

---

## 1. Subdomain WAF Rules (Zone Level)

Each agent operates as a distinct logical entity. We apply different security postures based on their risk profile.

### A. `terminal.xxxiii.io` (Command & Control)
**Risk Level:** CRITICAL  
**Policy:** Zero Trust / Admin Only

*   **Rule Name:** `Guard_Terminal_Access`
*   **Expression:** `(http.host eq "terminal.xxxiii.io")`
*   **Action:** `Block` (Default)
*   **Bypass Criteria:**
    *   `ip.src in {YOUR_ADMIN_IP_LIST}`
    *   OR `http.request.headers["x-admin-token"] eq "{SECRET_TOKEN}"`

### B. `konnor.xxxiii.io` (High-Speed Tech Procurement)
**Risk Level:** HIGH (Financial Velocity)  
**Policy:** Anti-Bot & Geo-Fenced

*   **Rule Name:** `Guard_Konnor_Procurement`
*   **Expression:** `(http.host eq "konnor.xxxiii.io")`
*   **Checks:**
    1.  **Geo-Fence:** Block if `ip.geoip.country ne "US"` (Konnor only buys from US retailers: BestBuy, Newegg).
    2.  **Bot Score:** Block if `cf.bot_management.score < 30` (Aggressive bot filtering).

### C. `kaci.xxxiii.io` (Lifestyle Arbitrage)
**Risk Level:** MEDIUM (High Traffic / Low Ticket)  
**Policy:** Rate Limited Public Access

*   **Rule Name:** `Guard_Kaci_Traffic`
*   **Expression:** `(http.host eq "kaci.xxxiii.io")`
*   **Checks:**
    1.  **Managed Challenge:** If `cf.bot_management.score < 20`.
    2.  **Rate Limit:** See Section 2.

### D. `yoda.xxxiii.io` (High Value / Rare Assets)
**Risk Level:** EXTREME (High Ticket / Low Velocity)  
**Policy:** Deep Inspection

*   **Rule Name:** `Guard_Yoda_Vault`
*   **Expression:** `(http.host eq "yoda.xxxiii.io")`
*   **Checks:**
    1.  **Browser Integrity Check:** ON.
    2.  **User Agent:** Block empty or known scraper UAs.

---

## 2. Rate Limiting Rules (WAF)

Prevent abuse of agent decision engines.

| Rule Name | Target Path | Limit | Action | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `RL_Agent_Action` | `*/api/agents/*/lock` | 10 req / 1 min | Block (1 hr) | Prevents brute-force deal locking. |
| `RL_TEV_Trigger` | `*/api/agents/*/tev` | 5 req / 1 min | Block (1 hr) | Protects expensive TEV calculation resources. |
| `RL_Global_API` | `*/api/*` | 200 req / 1 min | Managed Challenge | General DDoS protection. |

---

## 3. Transform Rules (Header Injection)

Inject headers at the edge to inform the application of the security context.

*   **Rule:** `Inject_Geo_Context`
*   **Header:** `x-geo-country`
*   **Value:** `ip.geoip.country`
*   **Purpose:** Allows `middleware.ts` to make application-level decisions based on location without re-querying IP APIs.

---

## 4. Implementation Checklist

1.  [ ] Log in to Cloudflare Dashboard.
2.  [ ] Navigate to **Security > WAF > Custom Rules**.
3.  [ ] Create `Guard_Terminal_Access` (Priority 1).
4.  [ ] Create `Guard_Konnor_Procurement` (Priority 2).
5.  [ ] Navigate to **Security > WAF > Rate Limiting**.
6.  [ ] Create `RL_Agent_Action` and `RL_TEV_Trigger`.
7.  [ ] Verify `npm run hunt` still works (ensure your local IP is whitelisted).
