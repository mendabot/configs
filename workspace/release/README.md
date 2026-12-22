# @mendabot/release-scripts

[![npm](https://img.shields.io/npm/v/@mendabot/release-scripts?logo=npm&logoColor=white&label=npm)](https://www.npmjs.com/package/@mendabot/release-scripts)
[![downloads](https://img.shields.io/npm/dm/@mendabot/release-scripts)](https://www.npmjs.com/package/@mendabot/release-scripts)
[![CI](https://img.shields.io/github/actions/workflow/status/mendabot/configs/build.yml?branch=main&logo=github&label=CI)](https://github.com/mendabot/configs/actions/workflows/build.yml)
[![license](https://img.shields.io/npm/l/@mendabot/release-scripts)](https://github.com/mendabot/configs/blob/main/LICENSE)

semantic-release configuration factory for Mendabot pnpm workspaces.

Produces a semantic-release config that bumps the version in every workspace `package.json`,
refreshes `pnpm-lock.yaml`, writes `CHANGELOG.md`, tags as `v<version>`, and creates a GitHub
Release. It can also post the release notes to Discord. Commits are analysed with the
conventionalcommits preset; `chore` commits produce a patch release.

## Install

**pnpm**

```sh
pnpm add -D @mendabot/release-scripts semantic-release
```

**npm**

```sh
npm install -D @mendabot/release-scripts semantic-release
```

**yarn**

```sh
yarn add -D @mendabot/release-scripts semantic-release
```

**bun**

```sh
bun add -d @mendabot/release-scripts semantic-release
```

## Usage

`release.config.js` at the workspace root:

```js
import path from 'node:path'

import { createSemanticReleaseConfig } from '@mendabot/release-scripts'

export default createSemanticReleaseConfig({
	repositoryUrl: 'https://github.com/mendabot/<repo>',
	workspaceRoot: path.join(import.meta.dirname),
})
```

### Options

| Option | Required | Description |
| --- | --- | --- |
| `repositoryUrl` | yes | Repository the release is published to |
| `workspaceRoot` | yes | Absolute path to the workspace root, used to discover packages |
| `additionalAssets` | no | Extra files to include in the release commit |
| `webhookUrl` | no | Discord webhook that gets the release notes |

Every `package.json` under `workspaceRoot` (excluding `node_modules`) is version-bumped and added to
the release commit automatically. Releases run from `main`.

### Discord

Pass the address of a Discord webhook and each release posts its notes there. Without one nothing is
posted, and the log doesn't mention it:

```js
export default createSemanticReleaseConfig({
	repositoryUrl: 'https://github.com/mendabot/<repo>',
	webhookUrl: process.env.DISCORD_RELEASES_WEBHOOK_URL,
	workspaceRoot: path.join(import.meta.dirname),
})
```

Keep the address in a GitHub secret and give it to the step that runs semantic-release, in a variable
with `WEBHOOK` in its name: the log shows the command with the address, and GitHub hides secrets
there, semantic-release the values of such variables. Notes longer than Discord's 2,000 characters go
out as several messages. When Discord can't be reached or refuses a message, the log says why and the
release still succeeds.

### CLI

The version bump and the Discord messages run through a bundled CLI, invoked by the generated
config — you do not normally call it yourself:

```bash
release-scripts before-release <version>
release-scripts after-release <repositoryUrl> <version> <notes> <tag> <webhookUrl>
```

## License

[MIT](./LICENSE)
