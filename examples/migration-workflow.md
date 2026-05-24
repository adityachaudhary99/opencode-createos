# Migration Workflow Example

Combining `netlify-to-createos` skill with the `opencode-createos` plugin.

## 1. Load the migration skill

The agent detects `netlify.toml` in the project and activates
the `netlify-to-createos` skill.

## 2. Inventory

Agent reads `netlify.toml` and produces a migration summary:

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Publish directory | `out` |
| Functions | `netlify/functions` |
| Env vars | `API_URL`, `STRIPE_KEY` |
| Redirects | 12 rules |
| Headers | 5 rules |

## 3. Flag incompatibilities

Agent reports that Edge Functions and Forms are not supported,
and asks the user how to handle them.

## 4. Create CreateOS project

Agent calls `createos_deploy` with the project settings.

## 5. Migrate env vars

Agent calls `createos_set_env` with the mapped variables.

## 6. Trigger deployment

Agent checks `createos_get_project` until status is "ready".

## 7. Add domain

Agent calls `createos_add_domain` and guides DNS setup.

## 8. Post-migration checklist

Agent walks through the 8-item checklist from the SKILL.md.
