export declare const setEnv: {
    description: string;
    args: {
        projectId: import("zod").ZodString;
        envVars: import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodString>;
        environmentName: import("zod").ZodDefault<import("zod").ZodOptional<import("zod").ZodString>>;
    };
    execute(args: {
        projectId: string;
        envVars: Record<string, string>;
        environmentName: string;
    }, context: import("@opencode-ai/plugin").ToolContext): Promise<import("@opencode-ai/plugin").ToolResult>;
};
export declare const listEnv: {
    description: string;
    args: {
        projectId: import("zod").ZodString;
        environmentName: import("zod").ZodDefault<import("zod").ZodOptional<import("zod").ZodString>>;
    };
    execute(args: {
        projectId: string;
        environmentName: string;
    }, context: import("@opencode-ai/plugin").ToolContext): Promise<import("@opencode-ai/plugin").ToolResult>;
};
