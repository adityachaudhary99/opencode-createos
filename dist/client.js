const BASE_URL = "https://api-createos.nodeops.network/v1";
export class CreateOSClient {
    apiKey;
    constructor(apiKey) {
        if (!apiKey)
            throw new Error("CREATEOS_API_KEY is required");
        this.apiKey = apiKey;
    }
    async request(method, path, body) {
        const bodyStr = body ? JSON.stringify(body) : undefined;
        const res = await fetch(`${BASE_URL}${path}`, {
            method,
            headers: {
                "X-Api-Key": this.apiKey,
                "Content-Type": "application/json",
            },
            body: bodyStr,
        });
        const json = (await res.json());
        if (json.status === "fail" || json.status === "error") {
            throw new Error(`CreateOS API error: ${typeof json.data === "string" ? json.data : JSON.stringify(json.data)}`);
        }
        return json.data;
    }
    // -- Projects --
    async createProject(input) {
        return this.request("POST", "/projects", input);
    }
    async listProjects() {
        return this.request("GET", "/projects");
    }
    async getProject(id) {
        return this.request("GET", `/projects/${id}`);
    }
    async deleteProject(id) {
        await this.request("DELETE", `/projects/${id}`);
    }
    async checkProjectName(name) {
        return this.request("POST", "/projects/available-unique-name", { uniqueName: name });
    }
    // -- Environments --
    async createEnvironment(projectId, input) {
        return this.request("POST", `/projects/${projectId}/environments`, input);
    }
    async listEnvironments(projectId) {
        return this.request("GET", `/projects/${projectId}/environments`);
    }
    async updateEnvironment(projectId, envId, input) {
        return this.request("PUT", `/projects/${projectId}/environments/${envId}`, input);
    }
    async deleteEnvironment(projectId, envId) {
        await this.request("DELETE", `/projects/${projectId}/environments/${envId}`);
    }
    // -- Deployments --
    async triggerDeployment(projectId) {
        return this.request("POST", `/projects/${projectId}/deployments`, {});
    }
    async triggerVcsDeployment(projectId) {
        return this.request("POST", `/projects/${projectId}/trigger-latest`);
    }
    async getDeployment(projectId, deploymentId) {
        return this.request("GET", `/projects/${projectId}/deployments/${deploymentId}`);
    }
    async listDeployments(projectId) {
        return this.request("GET", `/projects/${projectId}/deployments`);
    }
    // -- Domains --
    async addDomain(projectId, input) {
        return this.request("POST", `/projects/${projectId}/domains`, input);
    }
    async listDomains(projectId) {
        return this.request("GET", `/projects/${projectId}/domains`);
    }
    async deleteDomain(projectId, domainId) {
        await this.request("DELETE", `/projects/${projectId}/domains/${domainId}`);
    }
    async refreshDomain(projectId, domainId) {
        return this.request("POST", `/projects/${projectId}/domains/${domainId}/refresh`);
    }
    // -- GitHub --
    async listGithubAccounts() {
        return this.request("GET", "/github/accounts");
    }
    async listGithubRepositories(accountId) {
        return this.request("GET", `/github/accounts/${accountId}/repositories`);
    }
}
