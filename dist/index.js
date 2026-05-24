import { deploy } from "./tools/deploy";
import { listProjects, getProject } from "./tools/projects";
import { setEnv, listEnv } from "./tools/env-vars";
import { addDomain, listDomains } from "./tools/domains";
import { injectEnv } from "./hooks/shell-env";
import { compactionContext } from "./hooks/compaction";
/**
 * opencode-createos plugin.
 *
 * Registers curated CreateOS tools and hooks that let the AI agent
 * deploy projects, manage environments, and configure domains
 * on the CreateOS platform.
 *
 * Requires CREATEOS_API_KEY environment variable.
 */
export const CreateOSPlugin = async () => {
    return {
        tool: {
            createos_deploy: deploy,
            createos_list_projects: listProjects,
            createos_get_project: getProject,
            createos_set_env: setEnv,
            createos_list_env: listEnv,
            createos_add_domain: addDomain,
            createos_list_domains: listDomains,
        },
        "shell.env": injectEnv,
        "experimental.session.compacting": compactionContext,
    };
};
export default CreateOSPlugin;
