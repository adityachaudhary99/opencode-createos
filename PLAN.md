# opencode-createos — OpenCode ↔ CreateOS Integration Plan

## Overview

A dual-deliverable integration that brings CreateOS deployment capabilities
directly into opencode:

1. **opencode-createos plugin (npm)** — registers curated custom tools, handles
   auth injection via `shell.env`, and persists session context across compactions.
2. **createos SKILL.md** — agent-visible skill for discoverability and instructions.

## Status

**Implemented** — plugin code + SKILL.md + README are production-ready.

## Directory Structure

```
opencode-createos/
├── PLAN.md                          # This file
├── package.json                     # npm package manifest
├── tsconfig.json                    # TypeScript config
├── README.md                        # Usage, install, examples
├── src/
│   ├── index.ts                     # Plugin entry point (Plugin export)
│   ├── types.ts                     # TypeScript types for CreateOS API
│   ├── client.ts                    # CreateOS REST API client
│   ├── tools/
│   │   ├── deploy.ts                # createos_deploy tool
│   │   ├── projects.ts             # createos_list_projects, createos_get_project
│   │   ├── env-vars.ts             # createos_set_env, createos_list_env
│   │   └── domains.ts              # createos_add_domain, createos_list_domains
│   └── hooks/
│       ├── shell-env.ts             # Injects CREATEOS_API_KEY
│       └── compaction.ts            # Session context persistence
├── skills/
│   └── createos/
│       └── SKILL.md                 # OpenCode skill for agent discoverability
└── examples/
    ├── basic-deploy.md              # Simple deploy flow
    └── migration-workflow.md        # Combined with netlify-to-createos
```

## Plugin Architecture

### Entry Point (`src/index.ts`)

```typescript
import { type Plugin } from "@opencode-ai/plugin"
import { deploy } from "./tools/deploy"
import { listProjects, getProject } from "./tools/projects"
import { setEnv, listEnv } from "./tools/env-vars"
import { addDomain, listDomains } from "./tools/domains"
import { injectEnv } from "./hooks/shell-env"
import { compactionContext } from "./hooks/compaction"

export const CreateOSPlugin: Plugin = async (ctx) => {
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
  }
}
```

### Custom Tools

| Tool | Description | Key Args | REST API Endpoint |
|------|-------------|----------|-------------------|
| `createos_deploy` | Deploy a GitHub repo to CreateOS | `repoUrl`, `projectName`, `framework?`, `runtime?`, `envVars?` | `POST /projects` + `POST /deployments` |
| `createos_list_projects` | List all projects | — | `GET /projects` |
| `createos_get_project` | Get project details + status | `projectId` | `GET /projects/:id` |
| `createos_set_env` | Set env variables | `projectId`, `envVars`, `environment?` | `PUT /environments/:id/variables` |
| `createos_list_env` | List env variables | `projectId`, `environment?` | `GET /environments/:id/variables` |
| `createos_add_domain` | Add custom domain | `projectId`, `domain`, `environment?` | `POST /domains` |
| `createos_list_domains` | List domains | `projectId` | `GET /projects/:id/domains` |

### Hooks

| Hook | File | Purpose |
|------|------|---------|
| `shell.env` | `src/hooks/shell-env.ts` | Injects `CREATEOS_API_KEY` into shell sessions |
| `experimental.session.compacting` | `src/hooks/compaction.ts` | Persists project state across session compactions |

### Shared Client (`src/client.ts`)

```typescript
const BASE_URL = "https://api-createos.nodeops.network"

class CreateOSClient {
  constructor(private apiKey: string) {}

  async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        "X-Api-Key": this.apiKey,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!res.ok) throw new Error(`CreateOS API error: ${res.status}`)
    return res.json()
  }

  // Typed methods for each tool...
}
```

## SKILL.md Structure

### Frontmatter
```yaml
name: createos
description: "Deploy apps, manage projects, and configure environments on CreateOS
  platform. Use when user wants to deploy, host, ship, go live, launch, publish..."
```

### Sections
1. **Overview** — what CreateOS is and what the agent can do with it
2. **Available tools** — list of registered plugin tools with descriptions
3. **Quick start** — get API key, configure, first deploy
4. **Deployment patterns** — VCS, upload, image (with MCP fallback)
5. **Environment management** — env vars, secrets, resources
6. **Domain configuration** — add domain, DNS setup
7. **Troubleshooting** — common issues and solutions

## User Installation Flow

```
# Install globally via npm/bun
bun install -g opencode-createos

# Add to opencode.json
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["opencode-createos"]
}

# Set API key
export CREATEOS_API_KEY=your_key_here

# Optional: add SKILL.md for agent discoverability
# Copy skills/createos/ to .opencode/skills/createos/
```

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Plugin vs MCP-only | Plugin | Curates 7 tools instead of 75+ raw MCP tools; simpler agent experience |
| REST API vs MCP for tools | REST | More predictable args/returns; MCP added as escape hatch in SKILL.md |
| Auth mechanism | `shell.env` hook | No custom auth UI needed; API key in env var |
| Session persistence | Compaction hook | Survives session compaction; remembers last project/deploy |
| Package format | ESM + TypeScript | Matches opencode plugin conventions |
| Runtime | Bun | Matches opencode's runtime for plugin loading |

## Implementation Order

1. `src/types.ts` — all TypeScript types/interfaces
2. `src/client.ts` — REST API client with typed methods
3. `src/tools/deploy.ts` — deploy tool
4. `src/tools/projects.ts` — list + get project tools
5. `src/tools/env-vars.ts` — env var tools
6. `src/tools/domains.ts` — domain tools
7. `src/hooks/shell-env.ts` — env injection hook
8. `src/hooks/compaction.ts` — session compaction hook
9. `src/index.ts` — plugin entry point
10. `skills/createos/SKILL.md` — agent skill
11. `package.json`, `tsconfig.json`, `README.md`
12. `examples/` — usage examples

## Future Expansion

- [ ] MCP server auto-configuration as fallback
- [ ] GitHub app installation flow via plugin
- [ ] Deployment log streaming
- [ ] Multi-environment management
- [ ] Team workspace support
- [ ] Custom domain SSL status
