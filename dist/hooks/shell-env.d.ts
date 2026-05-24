export declare const injectEnv: (_input: {
    cwd: string;
    sessionID?: string;
    callID?: string;
}, output: {
    env: Record<string, string>;
}) => Promise<void>;
