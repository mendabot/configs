#!/usr/bin/env node

import { createRequire } from 'node:module'

import { Command } from 'commander'

import { afterRelease } from './after-release.js'
import { beforeRelease } from './before-release.js'

// Read from package.json so `--version` tracks the version semantic-release bumps.
const { version: packageVersion } = createRequire(import.meta.url)('../package.json') as { version: string }

const program = new Command()

program.name('@mendabot/release-scripts').description('Release scripts for Mendabot packages').version(packageVersion)

program
	.command('before-release <version>')
	.description('Run before release tasks')
	.action(async (version) => {
		try {
			await beforeRelease({ version, workspaceRoot: process.cwd() })
		} catch (error) {
			console.error('Error in before-release:', error)
			process.exit(1)
		}
	})

program
	.command('after-release <repositoryUrl> <version> <notes> <tag> <webhookUrl>')
	.description('Run after release tasks')
	.action(async (repoUrl, version, notes, tag, webhookUrl) => {
		// Stop after 3 minutes, so a slow Discord can't use up GitHub Actions time. The release still succeeds.
		// With `unref`, the timer doesn't keep the command running once everything is sent.
		setTimeout(() => {
			console.error('Error sending notification: stopped after 3 minutes')
			process.exit(0)
		}, 180_000).unref()

		try {
			await afterRelease({ notes, repositoryUrl: repoUrl, tag, version, webhookUrl })
		} catch (error) {
			console.error('Error in after-release:', error)
			process.exit(1)
		}
	})

program.parse()
