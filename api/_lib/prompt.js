import { readFileSync } from 'node:fs'
import path from 'node:path'

/**
 * The system prompt: docs/ask-firehorse-assistant.md from the line after the first "---" up to the
 * "Not part of the prompt" section, with {{TODAY}} filled in on every request (Pacific time).
 * vercel.json ships the doc with the function (includeFiles).
 */

const DOC = path.join(process.cwd(), 'docs', 'ask-firehorse-assistant.md')

function loadTemplate() {
  const lines = readFileSync(DOC, 'utf8').replace(/\r\n/g, '\n').split('\n')
  const start = lines.findIndex((line) => line.trim() === '---')
  const end = lines.findIndex((line) => /^##\s+Not part of the prompt/i.test(line))
  if (start === -1 || end === -1 || end < start) {
    throw new Error('ask-firehorse-assistant.md: prompt markers not found')
  }
  const body = lines.slice(start + 1, end)
  // Drop the "---" that separates the prompt from the section after it.
  while (body.length && ['', '---'].includes(body.at(-1).trim())) body.pop()
  return body.join('\n').trim()
}

let template

const today = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

export function systemPrompt(now = new Date()) {
  template ??= loadTemplate()
  return template.replaceAll('{{TODAY}}', today.format(now))
}
