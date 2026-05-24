export declare const addDomain: {
    description: string;
    args: {
        projectId: import("zod").ZodString;
        domain: import("zod").ZodString;
        environmentName: import("zod").ZodDefault<import("zod").ZodOptional<import("zod").ZodString>>;
    };
    execute(args: {
        projectId: string;
        domain: string;
        environmentName: string;
    }, context: import("@opencode-ai/plugin").ToolContext): Promise<import("@opencode-ai/plugin").ToolResult>;
};
export declare const listDomains: {
    description: string;
    args: {
        projectId: import("zod").ZodString;
    };
    execute(args: {
        projectId: string;
    }, context: import("@opencode-ai/plugin").ToolContext): Promise<import("@opencode-ai/plugin").ToolResult>;
};
