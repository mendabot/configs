import path from 'node:path'

import { globSync } from 'glob'
import type { GlobalConfig } from 'semantic-release'

interface SemanticReleaseOptions {
	additionalAssets?: string[]
	repositoryUrl: string
	webhookUrl?: string
	workspaceRoot: string
}

export function createSemanticReleaseConfig({
	additionalAssets = [],
	repositoryUrl,
	webhookUrl,
	workspaceRoot,
}: SemanticReleaseOptions): GlobalConfig {
	const workspacePackages = globSync(`${workspaceRoot}/**/package.json`, {
		ignore: ['**/node_modules/**'],
	}).map((package_) => path.relative(workspaceRoot, package_))

	const baseAssets = ['CHANGELOG.md', 'package.json', 'pnpm-lock.yaml', ...workspacePackages]

	return {
		branches: ['main'],
		plugins: [
			[
				'@semantic-release/exec',
				{
					prepareCmd: 'node ./node_modules/@mendabot/release-scripts/dist/cli.js before-release ${nextRelease.version}',
					// This command runs in a shell, and the notes hold text from commits. In double quotes, the shell runs
					// `this` and $(this). In single quotes it runs nothing, and only ' has to be escaped, as '"'"'.
					// The webhook address has quotes too, so a release doesn't fail when the secret isn't set.
					...(webhookUrl !== undefined && {
						successCmd: `node ./node_modules/@mendabot/release-scripts/dist/cli.js after-release '${repositoryUrl}' \${nextRelease.version} '\${nextRelease.notes.replaceAll("'", \`'"'"'\`)}' \${nextRelease.gitTag} '${webhookUrl}'`,
					}),
				},
			],
			[
				'@semantic-release/commit-analyzer',
				{
					preset: 'conventionalcommits',
					releaseRules: [{ release: 'patch', type: 'chore' }],
				},
			],
			[
				'@semantic-release/release-notes-generator',
				{
					preset: 'conventionalcommits',
					presetConfig: {
						types: [
							{ section: 'Features', type: 'feat' },
							{ section: 'Bug Fixes', type: 'fix' },
							{ hidden: false, section: 'Chores', type: 'chore' },
						],
					},
				},
			],
			[
				'@semantic-release/changelog',
				{
					changelogFile: 'CHANGELOG.md',
				},
			],
			[
				'@semantic-release/git',
				{
					assets: [...baseAssets, ...additionalAssets],
					message: 'chore(release): ${nextRelease.version}\n\n${nextRelease.notes}',
				},
			],
			'@semantic-release/github',
		],
		repositoryUrl,
		tagFormat: 'v${version}',
	}
}
