import { tool } from "@opencode-ai/plugin";
import { CreateOSClient } from "../client";
export const addDomain = tool({
    description: "Add a custom domain to a CreateOS project. " +
        "After adding, guide the user to update DNS at their provider.",
    args: {
        projectId: tool.schema
            .string()
            .describe("The project ID (from createos_list_projects or createos_deploy)"),
        domain: tool.schema
            .string()
            .describe("The domain to add (e.g., example.com or www.example.com)"),
        environmentName: tool.schema
            .string()
            .optional()
            .default("production")
            .describe("Environment name to associate the domain with"),
    },
    async execute(args) {
        const apiKey = process.env.CREATEOS_API_KEY;
        if (!apiKey)
            return "Error: CREATEOS_API_KEY is not set.";
        const client = new CreateOSClient(apiKey);
        const result = await client.addDomain(args.projectId, {
            name: args.domain,
        });
        return (`✅ Domain "${args.domain}" added to project.\n` +
            `\n**Domain ID:** ${result.id}` +
            `\n**Environment:** ${args.environmentName ?? "production"}` +
            `\n\n**Next step — DNS Configuration:**` +
            `\n1. Go to your DNS provider (Cloudflare, Namecheap, GoDaddy, etc.)` +
            `\n2. Add an A record pointing to \`138.199.135.245\` (or CNAME to the deployment URL):` +
            `\n   - **Name:** @ (or the subdomain)` +
            `\n   - **Target:** 138.199.135.245` +
            `\n   - **TTL:** 300 (5 minutes) or Auto` +
            `\n3. Wait 5-30 minutes for DNS propagation` +
            `\n4. Verify with \`RefreshDomain\` MCP tool or check \`createos_list_domains\`` +
            `\n\n> ⚠️ Keep any existing DNS records active until propagation is verified.`);
    },
});
export const listDomains = tool({
    description: "List all custom domains configured for a CreateOS project.",
    args: {
        projectId: tool.schema
            .string()
            .describe("The project ID (from createos_list_projects)"),
    },
    async execute(args) {
        const apiKey = process.env.CREATEOS_API_KEY;
        if (!apiKey)
            return "Error: CREATEOS_API_KEY is not set.";
        const client = new CreateOSClient(apiKey);
        const domains = await client.listDomains(args.projectId);
        if (domains.length === 0) {
            return "No custom domains configured. Add one with createos_add_domain.";
        }
        const lines = ["## Custom Domains", ""];
        lines.push("| Domain | Status | Environment ID | DNS Records |");
        lines.push("|--------|--------|----------------|-------------|");
        for (const d of domains) {
            const icon = d.status === "active"
                ? "✅ active"
                : d.status === "failed"
                    ? "❌ failed"
                    : "⏳ pending";
            const aRecords = d.records?.a_records?.join(", ") ?? "None";
            lines.push(`| ${d.name} | ${icon} | ${d.environmentId ?? "default"} | A: ${aRecords} |`);
        }
        lines.push("");
        lines.push(`**Total: ${domains.length} domain${domains.length !== 1 ? "s" : ""}**`);
        return lines.join("\n");
    },
});
