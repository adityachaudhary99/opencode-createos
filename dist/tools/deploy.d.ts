export declare const deploy: {
    description: string;
    args: {
        projectName: import("zod").ZodString;
        displayName: import("zod").ZodOptional<import("zod").ZodString>;
        type: import("zod").ZodDefault<import("zod").ZodOptional<import("zod").ZodEnum<{
            vcs: "vcs";
            upload: "upload";
        }>>>;
        vcsInstallationId: import("zod").ZodOptional<import("zod").ZodString>;
        vcsRepoId: import("zod").ZodOptional<import("zod").ZodString>;
        framework: import("zod").ZodOptional<import("zod").ZodString>;
        runtime: import("zod").ZodOptional<import("zod").ZodString>;
        port: import("zod").ZodDefault<import("zod").ZodOptional<import("zod").ZodNumber>>;
        installCommand: import("zod").ZodOptional<import("zod").ZodString>;
        buildCommand: import("zod").ZodOptional<import("zod").ZodString>;
        runCommand: import("zod").ZodOptional<import("zod").ZodString>;
        buildDir: import("zod").ZodOptional<import("zod").ZodString>;
        envVars: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodString>>;
        branch: import("zod").ZodDefault<import("zod").ZodOptional<import("zod").ZodString>>;
        environmentName: import("zod").ZodDefault<import("zod").ZodOptional<import("zod").ZodString>>;
        resourceCpu: import("zod").ZodDefault<import("zod").ZodOptional<import("zod").ZodNumber>>;
        resourceMemory: import("zod").ZodDefault<import("zod").ZodOptional<import("zod").ZodNumber>>;
        resourceReplicas: import("zod").ZodDefault<import("zod").ZodOptional<import("zod").ZodNumber>>;
    };
    execute(args: {
        projectName: string;
        type: "vcs" | "upload";
        port: number;
        branch: string;
        environmentName: string;
        resourceCpu: number;
        resourceMemory: number;
        resourceReplicas: number;
        displayName?: string | undefined;
        vcsInstallationId?: string | undefined;
        vcsRepoId?: string | undefined;
        framework?: string | undefined;
        runtime?: string | undefined;
        installCommand?: string | undefined;
        buildCommand?: string | undefined;
        runCommand?: string | undefined;
        buildDir?: string | undefined;
        envVars?: Record<string, string> | undefined;
    }, context: import("@opencode-ai/plugin").ToolContext): Promise<import("@opencode-ai/plugin").ToolResult>;
};
