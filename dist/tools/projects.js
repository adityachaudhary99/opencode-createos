import { tool } from "@opencode-ai/plugin";
import { CreateOSClient } from "../client";
export const listProjects = tool({
    description: "List all projects on your CreateOS account with key metadata.",
    args: {},
    async execute() {
        const apiKey = process.env.CREATEOS_API_KEY;
        if (!apiKey)
            return "Error: CREATEOS_API_KEY is not set.";
        const client = new CreateOSClient(apiKey);
        const result = await client.listProjects();
        const projects = result.data ?? [];
        if (projects.length === 0) {
            return "No projects found. Create one with the createos_deploy tool.";
        }
        const lines = ["## CreateOS Projects", ""];
        for (const p of projects) {
            lines.push(`### ${p.displayName} (\`${p.uniqueName}\`)`);
            lines.push(`- ID: \`${p.id}\``);
            lines.push(`- Type: ${p.type}`);
            lines.push(`- Status: ${p.status}`);
            lines.push(`- Runtime: ${p.settings.runtime}`);
            lines.push(`- Port: ${p.settings.port}`);
            lines.push(`- Framework: ${p.settings.framework ?? "auto"}`);
            lines.push(`- Created: ${p.createdAt}`);
            lines.push("");
        }
        lines.push(`**Total: ${projects.length} project${projects.length !== 1 ? "s" : ""}**`);
        return lines.join("\n");
    },
});
export const getProject = tool({
    description: "Get detailed info about a CreateOS project, including its latest deployment.",
    args: {
        projectId: tool.schema
            .string()
            .describe("The project ID (from createos_list_projects or createos_deploy)"),
    },
    async execute(args) {
        const apiKey = process.env.CREATEOS_API_KEY;
        if (!apiKey)
            return "Error: CREATEOS_API_KEY is not set.";
        const client = new CreateOSClient(apiKey);
        const project = await client.getProject(args.projectId);
        const depResult = await client.listDeployments(args.projectId);
        const deployments = depResult.data ?? [];
        const envs = await client.listEnvironments(args.projectId);
        const latestDeploy = deployments[deployments.length - 1];
        const lines = [
            `## Project: ${project.displayName}`,
            ``,
            `| Property | Value |`,
            `|----------|-------|`,
            `| ID | \`${project.id}\` |`,
            `| Name | ${project.uniqueName} |`,
            `| Type | ${project.type} |`,
            `| Status | ${project.status} |`,
            `| Runtime | ${project.settings.runtime} |`,
            `| Port | ${project.settings.port} |`,
            `| Framework | ${project.settings.framework ?? "auto"} |`,
            `| Build AI | ${project.settings.useBuildAI ? "enabled" : "disabled"} |`,
            `| Created | ${project.createdAt} |`,
            ``,
            `### Deployment Resources`,
            `- CPU: ${project.deploymentResources.cpu}m`,
            `- Memory: ${project.deploymentResources.memory}MB`,
            `- Replicas: ${project.deploymentResources.replicas}`,
            ``,
            `### Latest Deployment`,
            ``,
        ];
        if (!latestDeploy) {
            lines.push("No deployments yet.");
        }
        else {
            const icon = latestDeploy.status === "deployed"
                ? "✅"
                : latestDeploy.status === "failed"
                    ? "❌"
                    : latestDeploy.status === "sleeping"
                        ? "💤"
                        : latestDeploy.status === "cancelled"
                            ? "🚫"
                            : "⏳";
            lines.push(`| Property | Value |`);
            lines.push(`|----------|-------|`);
            lines.push(`| Status | ${icon} ${latestDeploy.status} |`);
            lines.push(`| ID | \`${latestDeploy.id}\` |`);
            lines.push(`| URL | ${latestDeploy.extra?.endpoint ?? "N/A"} |`);
            lines.push(`| Created | ${latestDeploy.createdAt} |`);
            lines.push("");
            if (latestDeploy.status === "failed") {
                lines.push("> ❌ **Deployment failed.** Check your build config and retry.");
            }
            else if (latestDeploy.status === "pending" ||
                latestDeploy.status === "building") {
                lines.push("> ⏳ Deployment in progress. Check again in a few seconds.");
            }
        }
        lines.push(``, `### Environments (${envs.length})`);
        lines.push("");
        if (envs.length > 0) {
            lines.push(`| Name | Branch | Resources |`);
            lines.push(`|------|--------|-----------|`);
            for (const e of envs) {
                lines.push(`| ${e.displayName} | ${e.branch} | CPU: ${e.resources.cpu}m, Mem: ${e.resources.memory}MB, Replicas: ${e.resources.replicas} |`);
            }
        }
        return lines.join("\n");
    },
});
