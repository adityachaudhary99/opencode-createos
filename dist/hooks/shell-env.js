export const injectEnv = async (_input, output) => {
    const apiKey = process.env.CREATEOS_API_KEY;
    if (apiKey) {
        output.env.CREATEOS_API_KEY = apiKey;
    }
};
