import { tool } from "@opencode-ai/plugin";
import { CreateOSClient } from "../client";
export const setEnv = tool({
    description: "Set environment variables for a CreateOS project environment. " +
        "Merges with existing variables (new keys added, existing keys updated, unspecified keys preserved). " +
        "To delete a variable, set its value to empty string.",
    args: {
        projectId: tool.schema
            .string()
            .describe("The project ID (from createos_list_projects or createos_deploy)"),
        envVars: tool.schema
            .record(tool.schema.string(), tool.schema.string())
            .describe("Environment variables as key-value pairs"),
        environmentName: tool.schema
            .string()
            .optional()
            .default("production")
            .describe("Environment name (production, staging, preview, etc.)"),
    },
    async execute(args) {
        const apiKey = process.env.CREATEOS_API_KEY;
        if (!apiKey)
            return "Error: CREATEOS_API_KEY is not set.";
        const client = new CreateOSClient(apiKey);
        const envName = args.environmentName ?? "production";
        // Find the environment by unique name
        const envs = await client.listEnvironments(args.projectId);
        const env = envs.find((e) => e.uniqueName === envName);
        if (!env) {
            const available = envs.map((e) => e.uniqueName).join(", ");
            return (`Environment "${envName}" not found. ` +
                `Available: ${available || "none (create one first with createos_deploy)"}`);
        }
        // Merge env vars (runEnvs are redacted in GET, so we only know what we set)
        // We use the current env vars from the environment's settings and merge
        const merged = {
            ...env.settings.runEnvs,
            ...args.envVars,
        };
        // Update the environment with merged runEnvs via PUT
        await client.updateEnvironment(args.projectId, env.id, {
            displayName: env.displayName,
            uniqueName: env.uniqueName,
            branch: env.branch,
            isAutoPromoteEnabled: env.isAutoPromoteEnabled,
            settings: { runEnvs: merged },
            resources: env.resources,
        });
        const varList = Object.entries(args.envVars)
            .map(([k, v]) => {
            const masked = v.length > 0
                ? "\u2022".repeat(Math.min(v.length, 20))
                : "(empty)";
            return `  - ${k}: ${masked}`;
        })
            .join("\n");
        return (`✅ Environment variables updated for "${env.displayName}" (${envName}).\n` +
            `\nVariables set/updated:\n${varList}\n` +
            `\n**Total variables:** ${Object.keys(merged).length}` +
            `\n\n> 🔒 Variable values are masked in this output for security.`);
    },
});
export const listEnv = tool({
    description: "List all environment variables for a CreateOS project environment. " +
        "Shows variable names and truncated values.",
    args: {
        projectId: tool.schema
            .string()
            .describe("The project ID (from createos_list_projects)"),
        environmentName: tool.schema
            .string()
            .optional()
            .default("production")
            .describe("Environment name (production, staging, preview, etc.)"),
    },
    async execute(args) {
        const apiKey = process.env.CREATEOS_API_KEY;
        if (!apiKey)
            return "Error: CREATEOS_API_KEY is not set.";
        const client = new CreateOSClient(apiKey);
        const envName = args.environmentName ?? "production";
        const envs = await client.listEnvironments(args.projectId);
        const env = envs.find((e) => e.uniqueName === envName);
        if (!env) {
            const available = envs.map((e) => e.uniqueName).join(", ");
            return (`Environment "${envName}" not found. ` +
                `Available: ${available || "none"}`);
        }
        const vars = env.settings.runEnvs;
        const varKeys = Object.keys(vars);
        if (varKeys.length === 0) {
            return `No environment variables set for "${env.displayName}" (${envName}).`;
        }
        const lines = [
            `## Environment Variables: ${env.displayName}`,
            ``,
            "| Variable | Value |",
            "|----------|-------|",
        ];
        for (const [key, value] of Object.entries(vars)) {
            const display = value.length === 0
                ? "_(empty)_"
                : value.length > 40
                    ? `\`${value.slice(0, 37)}...\``
                    : `\`${value}\``;
            lines.push(`| ${key} | ${display} |`);
        }
        lines.push("", `**Total: ${varKeys.length} variable${varKeys.length !== 1 ? "s" : ""}**`);
        return lines.join("\n");
    },
});
