export const injectEnv = async (
  _input: { cwd: string; sessionID?: string; callID?: string },
  output: { env: Record<string, string> }
) => {
  const apiKey = process.env.CREATEOS_API_KEY
  if (apiKey) {
    output.env.CREATEOS_API_KEY = apiKey
  }
}
