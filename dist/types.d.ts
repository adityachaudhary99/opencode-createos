export interface ApiResponse<T> {
    status: "success" | "fail" | "error";
    data: T;
}
export interface Project {
    id: string;
    uniqueName: string;
    displayName: string;
    description: string | null;
    status: string;
    type: "vcs" | "upload" | "image";
    userId: string;
    appId: string | null;
    source: ProjectSource | null;
    settings: ProjectSettings;
    enabledSecurityScan: boolean;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
    expireAt: string | null;
    deploymentResources: ResourceLimits;
    buildResources: BuildResources;
    addonsQuota: AddonsQuota;
    buildCacheDeploymentId: string | null;
    metadata: Record<string, unknown> | null;
}
export interface ProjectSource {
    vcsName: string;
    vcsRepoId: string;
    vcsOwnerId: string;
    vcsFullName: string;
}
export interface ProjectSettings {
    port: number;
    runEnvs: Record<string, string> | null;
    runFlag: string | null;
    runtime: string;
    buildDir: string | null;
    buildFlag: string | null;
    buildVars: Record<string, string> | null;
    framework: string | null;
    runCommand: string | null;
    useBuildAI: boolean;
    buildCommand: string | null;
    directoryPath: string | null;
    hasDockerfile: boolean;
    installCommand: string | null;
    ignoreBranches: string[] | null;
}
export interface CreateProjectInput {
    uniqueName: string;
    displayName: string;
    description?: string;
    type: "vcs" | "upload" | "image";
    source?: {
        vcsName: string;
        vcsRepoId: string;
        vcsInstallationId?: string;
    };
    settings: {
        runtime: string;
        port: number;
        framework?: string;
        useBuildAI?: boolean;
        installCommand?: string;
        buildCommand?: string;
        runCommand?: string;
        buildDir?: string;
        directoryPath?: string;
        buildFlag?: string;
        buildVars?: Record<string, string>;
        runFlag?: string;
    };
    enabledSecurityScan?: boolean;
    deploymentResources?: Partial<ResourceLimits>;
    buildResources?: Partial<BuildResources>;
}
export interface ResourceLimits {
    cpu: number;
    memory: number;
    replicas: number;
}
export interface BuildResources {
    cpu: number;
    memory: number;
    timeoutInSeconds: number;
}
export interface AddonsQuota {
    domains: number;
    securityScanEnabled: boolean;
}
export interface ProjectEnvironment {
    id: string;
    displayName: string;
    uniqueName: string;
    description: string | null;
    projectId: string;
    branch: string;
    settings: EnvironmentSettings;
    projectDeploymentId: string | null;
    isAutoPromoteEnabled: boolean;
    resources: ResourceLimits;
    status: string;
    createdAt: string;
    updatedAt: string;
    extra: {
        endpoint: string;
    } | null;
}
export interface EnvironmentSettings {
    runEnvs: Record<string, string>;
}
export interface CreateEnvironmentInput {
    displayName: string;
    uniqueName: string;
    description?: string;
    branch: string;
    isAutoPromoteEnabled: boolean;
    settings: EnvironmentSettings;
    resources: ResourceLimits;
}
export interface UpdateEnvironmentInput {
    displayName: string;
    uniqueName: string;
    branch: string;
    isAutoPromoteEnabled: boolean;
    settings: EnvironmentSettings;
    resources: ResourceLimits;
}
export interface Deployment {
    id: string;
    projectId: string;
    status: string;
    source: DeploymentSource | null;
    settings: ProjectSettings;
    cancelledAt: string | null;
    cancelReason: string | null;
    createdAt: string;
    updatedAt: string;
    resources: ResourceLimits;
    buildResources: BuildResources;
    isDownloadable: boolean;
    extra: {
        endpoint: string;
    } | null;
    environments?: Array<{
        id: string;
        displayName: string;
        uniqueName: string;
        status: string;
    }>;
}
export interface DeploymentSource {
    branch: string;
    commit: string;
    commitMessage: string;
}
export interface Domain {
    id: string;
    name: string;
    projectId: string;
    environmentId: string | null;
    message: string | null;
    status: string;
    failedVerificationCount: number;
    lastFailedVerifiedAt: string | null;
    domainCertificateId: string | null;
    records: DomainRecords;
    createdAt: string;
    updatedAt: string;
    deletingAt: string | null;
}
export interface DomainRecords {
    a_records: string[];
    txt_records: string[];
}
export interface CreateDomainInput {
    name: string;
    environmentId?: string;
}
export interface GithubAccount {
    id: string;
    name: string;
    type: "user" | "organization";
}
export interface GithubRepository {
    id: string;
    name: string;
    fullName: string;
    url: string;
}
export interface Pagination {
    total: number;
    limit: number;
    offset: number;
    count: number;
}
export interface ListResponse<T> {
    data: T[] | null;
    pagination: Pagination;
}
export interface DeployArgs {
    projectName: string;
    displayName?: string;
    type?: "vcs" | "upload";
    vcsInstallationId?: string;
    vcsRepoId?: string;
    framework?: string;
    runtime?: string;
    port?: number;
    installCommand?: string;
    buildCommand?: string;
    runCommand?: string;
    buildDir?: string;
    envVars?: Record<string, string>;
    branch?: string;
    environmentName?: string;
    resourceCpu?: number;
    resourceMemory?: number;
    resourceReplicas?: number;
}
