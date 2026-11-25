import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache, queue or tag cache: every page is rendered per request, which needs no extra
// Cloudflare resources. To add R2 + Durable Object queue + D1 later, follow docs/phase-8/01-launch.md ("Later").
export default defineCloudflareConfig({});
