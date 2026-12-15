# Portfolio workspace

- Start at the root. Use the pinned Node and npm versions, npm workspaces and one root lockfile. See [setup and architecture](README.md#architecture). Run `npm run verify` before review.
- Keep `apps/web` static. Use strict TypeScript and hydrate React only for approved interactions. Pass serializable props, not Sanity clients. No shared package until two consumers actually use it.
- Keep `apps/studio` standalone. Match editor validation to the public content contract and cover changes with malformed and valid examples. Strong references use document IDs; URLs use stable slugs, never titles or translated strings.
- Only `npm run build:pilot` prepares candidate site assets. Never deploy a local example, Studio bundle, or failed build. Never put secrets into source, logs, branch builds or public variables.
- Use one Pellet dev issue. Keep work on separate branches. Get a starting frame, route and approval of the [design revision](DESIGN.md) before visual implementation. Design, merge, pilot deployment and domain cutover require separate decisions.
