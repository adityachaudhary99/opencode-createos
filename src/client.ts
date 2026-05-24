import type {
  ApiResponse,
  Project,
  CreateProjectInput,
  ProjectEnvironment,
  CreateEnvironmentInput,
  UpdateEnvironmentInput,
  EnvironmentSettings,
  Deployment,
  Domain,
  CreateDomainInput,
  ResourceLimits,
  BuildResources,
  Pagination,
  ListResponse,
  GithubAccount,
  GithubRepository,
} from "./types"

const BASE_URL = "https://api-createos.nodeops.network/v1"

export class CreateOSClient {
  private apiKey: string

  constructor(apiKey: string) {
    if (!apiKey) throw new Error("CREATEOS_API_KEY is required")
    this.apiKey = apiKey
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<T> {
    const bodyStr = body ? JSON.stringify(body) : undefined
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        "X-Api-Key": this.apiKey,
        "Content-Type": "application/json",
      },
      body: bodyStr,
    })

    const json = (await res.json()) as ApiResponse<T>

    if (json.status === "fail" || json.status === "error") {
      throw new Error(
        `CreateOS API error: ${typeof json.data === "string" ? json.data : JSON.stringify(json.data)}`
      )
    }

    return json.data
  }

  // -- Projects --

  async createProject(input: CreateProjectInput): Promise<{ id: string }> {
    return this.request<{ id: string }>("POST", "/projects", input)
  }

  async listProjects(): Promise<ListResponse<Project>> {
    return this.request<ListResponse<Project>>("GET", "/projects")
  }

  async getProject(id: string): Promise<Project> {
    return this.request<Project>("GET", `/projects/${id}`)
  }

  async deleteProject(id: string): Promise<void> {
    await this.request("DELETE", `/projects/${id}`)
  }

  async checkProjectName(
    name: string
  ): Promise<{ isAvailable: boolean }> {
    return this.request<{ isAvailable: boolean }>(
      "POST",
      "/projects/available-unique-name",
      { uniqueName: name }
    )
  }

  // -- Environments --

  async createEnvironment(
    projectId: string,
    input: CreateEnvironmentInput
  ): Promise<{ id: string }> {
    return this.request<{ id: string }>(
      "POST",
      `/projects/${projectId}/environments`,
      input
    )
  }

  async listEnvironments(
    projectId: string
  ): Promise<ProjectEnvironment[]> {
    return this.request<ProjectEnvironment[]>(
      "GET",
      `/projects/${projectId}/environments`
    )
  }

  async updateEnvironment(
    projectId: string,
    envId: string,
    input: UpdateEnvironmentInput
  ): Promise<string> {
    return this.request<string>(
      "PUT",
      `/projects/${projectId}/environments/${envId}`,
      input
    )
  }

  async deleteEnvironment(projectId: string, envId: string): Promise<void> {
    await this.request(
      "DELETE",
      `/projects/${projectId}/environments/${envId}`
    )
  }

  // -- Deployments --

  async triggerDeployment(projectId: string): Promise<{ id: string }> {
    return this.request<{ id: string }>(
      "POST",
      `/projects/${projectId}/deployments`,
      {}
    )
  }

  async triggerVcsDeployment(projectId: string): Promise<{ id: string }> {
    return this.request<{ id: string }>(
      "POST",
      `/projects/${projectId}/trigger-latest`
    )
  }

  async getDeployment(
    projectId: string,
    deploymentId: string
  ): Promise<Deployment> {
    return this.request<Deployment>(
      "GET",
      `/projects/${projectId}/deployments/${deploymentId}`
    )
  }

  async listDeployments(
    projectId: string
  ): Promise<ListResponse<Deployment>> {
    return this.request<ListResponse<Deployment>>(
      "GET",
      `/projects/${projectId}/deployments`
    )
  }

  // -- Domains --

  async addDomain(
    projectId: string,
    input: CreateDomainInput
  ): Promise<{ id: string }> {
    return this.request<{ id: string }>(
      "POST",
      `/projects/${projectId}/domains`,
      input
    )
  }

  async listDomains(projectId: string): Promise<Domain[]> {
    return this.request<Domain[]>("GET", `/projects/${projectId}/domains`)
  }

  async deleteDomain(projectId: string, domainId: string): Promise<void> {
    await this.request(
      "DELETE",
      `/projects/${projectId}/domains/${domainId}`
    )
  }

  async refreshDomain(
    projectId: string,
    domainId: string
  ): Promise<Domain> {
    return this.request<Domain>(
      "POST",
      `/projects/${projectId}/domains/${domainId}/refresh`
    )
  }

  // -- GitHub --

  async listGithubAccounts(): Promise<GithubAccount[]> {
    return this.request<GithubAccount[]>("GET", "/github/accounts")
  }

  async listGithubRepositories(
    accountId: string
  ): Promise<GithubRepository[]> {
    return this.request<GithubRepository[]>(
      "GET",
      `/github/accounts/${accountId}/repositories`
    )
  }
}
