import { tool } from "@opencode-ai/plugin";
import { CreateOSClient } from "../client";
export const deploy = tool({
    description: "Deploy a project to CreateOS. Supports two modes:\n" +
        "  1. VCS (GitHub) — provide vcsInstallationId + vcsRepoId for auto-deploy from GitHub\n" +
        "  2. Upload — provide just projectName for a file-upload project\n" +
        "Creates project, sets up environment, sets env vars, and triggers first deployment.",
    args: {
        projectName: tool.schema
            .string()
            .describe("Unique project name (4-32 chars, lowercase, hyphens allowed)"),
        displayName: tool.schema
            .string()
            .optional()
            .describe("Human-readable name (defaults to projectName)"),
        type: tool.schema
            .enum(["vcs", "upload"])
            .optional()
            .default("upload")
            .describe("Deployment type: 'vcs' for GitHub auto-deploy, 'upload' for file upload"),
        vcsInstallationId: tool.schema
            .string()
            .optional()
            .describe("GitHub installation ID (required if type='vcs', from ListConnectedGithubAccounts)"),
        vcsRepoId: tool.schema
            .string()
            .optional()
            .describe("GitHub repository ID (required if type='vcs', from ListGithubRepositories)"),
        framework: tool.schema
            .string()
            .optional()
            .describe("Framework slug: nextjs, reactjs-spa, vite-spa, vue-spa, angular-spa, vanilla-js, reactjs-ssr, vite-ssr"),
        runtime: tool.schema
            .string()
            .optional()
            .describe("Runtime (e.g., node:20, python:3.12, golang:1.25, bun:1.3). Defaults to node:20."),
        port: tool.schema
            .number()
            .optional()
            .default(3000)
            .describe("Port the app listens on"),
        installCommand: tool.schema
            .string()
            .optional()
            .describe("Install command (e.g., 'npm install'). Auto-detected if omitted."),
        buildCommand: tool.schema
            .string()
            .optional()
            .describe("Build command (e.g., 'npm run build'). Auto-detected if omitted."),
        runCommand: tool.schema
            .string()
            .optional()
            .describe("Start command (e.g., 'npm start'). Auto-detected if omitted."),
        buildDir: tool.schema
            .string()
            .optional()
            .describe("Build output directory (e.g., 'dist', 'out', 'build')"),
        envVars: tool.schema
            .record(tool.schema.string(), tool.schema.string())
            .optional()
            .describe("Environment variables (key-value pairs)"),
        branch: tool.schema
            .string()
            .optional()
            .default("main")
            .describe("Git branch to deploy from (VCS only)"),
        environmentName: tool.schema
            .string()
            .optional()
            .default("production")
            .describe("Environment name (production, staging, preview)"),
        resourceCpu: tool.schema
            .number()
            .optional()
            .default(200)
            .describe("CPU in millicores (200-500)"),
        resourceMemory: tool.schema
            .number()
            .optional()
            .default(500)
            .describe("Memory in MB (500-1024)"),
        resourceReplicas: tool.schema
            .number()
            .optional()
            .default(1)
            .describe("Replica count (1-3)"),
    },
    async execute(args) {
        const apiKey = process.env.CREATEOS_API_KEY;
        if (!apiKey) {
            return ("Error: CREATEOS_API_KEY environment variable is not set. " +
                "Set it via: export CREATEOS_API_KEY=your_key_here");
        }
        const client = new CreateOSClient(apiKey);
        const projectName = args.projectName
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, "-");
        const deployType = args.type ?? "upload";
        if (deployType === "vcs") {
            if (!args.vcsInstallationId || !args.vcsRepoId) {
                return ("Error: VCS deployment requires vcsInstallationId and vcsRepoId.\n" +
                    "First run ListConnectedGithubAccounts to get account IDs,\n" +
                    "then ListGithubRepositories(account_id) to get repo IDs.");
            }
        }
        // 1. Check name availability
        const nameCheck = await client.checkProjectName(projectName);
        if (!nameCheck.isAvailable) {
            return `Error: Project name "${projectName}" is already taken. Choose a different name.`;
        }
        // 2. Create the project
        const created = await client.createProject({
            uniqueName: projectName,
            displayName: args.displayName ?? projectName,
            type: deployType,
            source: deployType === "vcs"
                ? {
                    vcsName: "github",
                    vcsRepoId: args.vcsRepoId,
                    vcsInstallationId: args.vcsInstallationId,
                }
                : undefined,
            settings: {
                runtime: args.runtime ?? "node:20",
                port: args.port ?? 3000,
                framework: args.framework,
                useBuildAI: !args.installCommand && !args.buildCommand,
                installCommand: args.installCommand,
                buildCommand: args.buildCommand,
                runCommand: args.runCommand,
                buildDir: args.buildDir,
                directoryPath: ".",
            },
        });
        const projectId = created.id;
        // 3. Create environment
        const env = await client.createEnvironment(projectId, {
            displayName: args.environmentName ?? "Production",
            uniqueName: args.environmentName ?? "production",
            description: `${args.environmentName ?? "Production"} environment`,
            branch: args.branch ?? "main",
            isAutoPromoteEnabled: true,
            settings: {
                runEnvs: args.envVars ?? {},
            },
            resources: {
                cpu: args.resourceCpu ?? 200,
                memory: args.resourceMemory ?? 500,
                replicas: args.resourceReplicas ?? 1,
            },
        });
        // 4. Trigger deployment (VCS only — upload projects need files uploaded first)
        const lines = [
            `✅ Project "${projectName}" created on CreateOS!`,
            ``,
            `| Detail | Value |`,
            `|--------|-------|`,
            `| Project ID | \`${projectId}\` |`,
            `| Type | ${deployType} |`,
            `| Environment | ${args.environmentName ?? "production"} (ID: \`${env.id}\`) |`,
            ``,
        ];
        if (deployType === "vcs") {
            const deployment = await client.triggerVcsDeployment(projectId);
            lines.push(`| Deployment ID | \`${deployment.id}\` |`, ``);
            lines.push(`Next steps:`, `  1. Wait for the build: use createos_get_project with projectId "${projectId}"`, `  2. The build will auto-deploy from GitHub on every push`, `  3. Add a domain: use createos_add_domain`, `  4. Set more env vars: use createos_set_env`);
        }
        else {
            lines.push(`Next steps:`, `  1. Upload files using the CreateOS MCP UploadDeploymentFiles tool`, `  2. Call: UploadDeploymentFiles("${projectId}", { files: [...] })`, `  3. Then trigger: POST /v1/projects/${projectId}/deployments`, `  4. Check status: createos_get_project`, `  5. Add a domain: use createos_add_domain`, `  6. Set more env vars: use createos_set_env`);
        }
        return lines.join("\n");
    },
});
