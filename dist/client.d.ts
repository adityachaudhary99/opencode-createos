import type { Project, CreateProjectInput, ProjectEnvironment, CreateEnvironmentInput, UpdateEnvironmentInput, Deployment, Domain, CreateDomainInput, ListResponse, GithubAccount, GithubRepository } from "./types";
export declare class CreateOSClient {
    private apiKey;
    constructor(apiKey: string);
    private request;
    createProject(input: CreateProjectInput): Promise<{
        id: string;
    }>;
    listProjects(): Promise<ListResponse<Project>>;
    getProject(id: string): Promise<Project>;
    deleteProject(id: string): Promise<void>;
    checkProjectName(name: string): Promise<{
        isAvailable: boolean;
    }>;
    createEnvironment(projectId: string, input: CreateEnvironmentInput): Promise<{
        id: string;
    }>;
    listEnvironments(projectId: string): Promise<ProjectEnvironment[]>;
    updateEnvironment(projectId: string, envId: string, input: UpdateEnvironmentInput): Promise<string>;
    deleteEnvironment(projectId: string, envId: string): Promise<void>;
    triggerDeployment(projectId: string): Promise<{
        id: string;
    }>;
    triggerVcsDeployment(projectId: string): Promise<{
        id: string;
    }>;
    getDeployment(projectId: string, deploymentId: string): Promise<Deployment>;
    listDeployments(projectId: string): Promise<ListResponse<Deployment>>;
    addDomain(projectId: string, input: CreateDomainInput): Promise<{
        id: string;
    }>;
    listDomains(projectId: string): Promise<Domain[]>;
    deleteDomain(projectId: string, domainId: string): Promise<void>;
    refreshDomain(projectId: string, domainId: string): Promise<Domain>;
    listGithubAccounts(): Promise<GithubAccount[]>;
    listGithubRepositories(accountId: string): Promise<GithubRepository[]>;
}
