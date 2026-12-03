import type { MessageData } from '../components/chat/types'

const PREFIX = 'chat_pinned_'
export function loadPinned(user: string, conversationId: string): MessageData[] {
    try {
        const raw = localStorage.getItem(`${PREFIX}${user}_${conversationId}`)
        return raw ? JSON.parse(raw) as MessageData[] : []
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