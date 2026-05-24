# Basic Deploy Example

A simple workflow to deploy a Next.js app to CreateOS.

## 1. Set API Key

```bash
export CREATEOS_API_KEY=ck_abc123def456
```

## 2. Tell the agent

```
Deploy my Next.js blog from https://github.com/myuser/my-blog to CreateOS
```

## 3. Agent's flow

1. Call `createos_deploy` with the repo URL and project name
2. Call `createos_get_project` to check status
3. Report deployment URL back to user

## 4. Verify

```
Check the deployment status of my CreateOS project
```

Agent calls `createos_get_project` and returns current status + URL.
