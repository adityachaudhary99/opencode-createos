export const compactionContext = async (
  _input: { sessionID: string },
  output: { context: string[]; prompt?: string }
) => {
  output.context.push(`## CreateOS Session State

If you were working with CreateOS (deploying projects, managing environments,
adding domains), include the state below so the session continues smoothly.

### Current State
- lastProjectId: [set this after creating or selecting a project]
- lastDeploymentId: [set this after triggering a deployment]
- lastEnvironment: [set this after selecting an environment]
- activeDomain: [set this after adding a domain]

### How to use
When you create a project, update lastProjectId.
When you deploy, update lastDeploymentId.
When you add a domain, update activeDomain.

This state is ephemeral and only lives for the current session.`)
}
