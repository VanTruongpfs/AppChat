import type { MessageData } from '../components/chat/types'

const PREFIX = 'chat_pinned_'
export const MAX_PINNED = 3
export function loadPinned(user: string, conversationId: string): MessageData[] {
    try {
        const raw = localStorage.getItem(`${PREFIX}${user}_${conversationId}`)
        return raw ? (JSON.parse(raw) as MessageData[]).slice(0, MAX_PINNED) : []
    } catch {
        return []
    }
}

export function savePinned(user: string, conversationId: string, messages: MessageData[]) {
    try {
        localStorage.setItem(`${PREFIX}${user}_${conversationId}`, JSON.stringify(messages))
    } catch {
        return
    }
}