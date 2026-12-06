/**
 * Ask Firehorse settings shared by the page (src/lib/useChat.js) and the server (api/chat.js).
 * The fixed messages come from the table at the end of docs/ask-firehorse-assistant.md.
 */

/** Longest question, in characters. The input stops here and the server rejects anything longer. */
export const MAX_LENGTH = 500

/** Questions per conversation. The one after this gets TURN_LIMIT_REPLY instead of an answer. */
export const MAX_TURNS = 10

/** Per visitor. The server answers RATE_LIMIT_REPLY above either limit. */
export const RATE_LIMIT = { perMinute: 10, perDay: 30 }

export const RATE_LIMIT_REPLY = "Whoa there, that's a lot of questions! Take a breather and try again later."

export const ERROR_REPLY = 'Firehorse is resting. [The FAQ](/faq) has the essentials.'

export const TURN_LIMIT_REPLY = "That's a full gallop! For anything else, [the FAQ](/faq) has the essentials."
