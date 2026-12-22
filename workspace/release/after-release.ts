import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

interface AfterReleaseOptions {
	notes: string
	repositoryUrl: string
	tag: string
	version: string
	webhookUrl: string
}

// Discord rejects a message that is empty or over 2000 characters. Each match is one message:
// as many whole lines as fit. A single line over the limit is split.
const messagePattern = /\S[^]{0,1999}$|\S[^]{0,1999}/gm

export async function afterRelease({
	notes,
	repositoryUrl,
	tag,
	version,
	webhookUrl,
}: AfterReleaseOptions): Promise<void> {
	const repoName = path.posix.basename(repositoryUrl)
	const content = `🎉 **New Release(${repoName}): [v${version}](${repositoryUrl}/releases/tag/${tag})**\n\n${notes}`

	try {
		// With `wait`, Discord answers after it saved the message. So the messages stay in order,
		// and a message that can't be saved returns an error.
		const url = new URL(webhookUrl)
		url.searchParams.set('wait', 'true')

		for (const [message] of content.matchAll(messagePattern)) {
			const response = await fetch(url, {
				body: JSON.stringify({ content: message }),
				headers: { 'Content-Type': 'application/json' },
				method: 'POST',
			})
			const answer = await response.text()

			if (!response.ok) {
				console.error('Error sending notification:', response.status, answer)
				return
			}

			// Discord takes only a few messages in a row. When none are left, wait until it takes more.
			if (response.headers.get('x-ratelimit-remaining') === '0') {
				await sleep(Number(response.headers.get('x-ratelimit-reset-after')) * 1000)
			}
		}

		console.log('Release notification sent successfully!')
	} catch (error) {
		console.error('Error sending notification:', error)
	}
}
