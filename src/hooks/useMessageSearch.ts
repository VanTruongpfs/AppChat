import { useEffect, useMemo, useState } from 'react'
import type { MessageData } from '../components/chat/types'
import { normalizeText } from '../utils/normalizeText'

export function useMessageSearch(messages: MessageData[], conversationId: string | null) {
    const [isOpen, setIsOpen] = useState(false)
    const [keyword, setKeyword] = useState('')
    const [selectedId, setSelectedId] = useState<number | null>(null)
    const [trackedConversationId, setTrackedConversationId] = useState(conversationId)

    if (trackedConversationId !== conversationId) {
        setTrackedConversationId(conversationId)
        setIsOpen(false)
        setKeyword('')
        setSelectedId(null)
    }

    const matchIds = useMemo(() => {
        const target = normalizeText(keyword)
        if (!isOpen || !target) return []
        return messages
            .filter(message => message.type !== 'file' && normalizeText(message.text).includes(target))
            .map(message => message.id)
    }, [messages, keyword, isOpen])

    const selectedIndex = selectedId === null ? -1 : matchIds.indexOf(selectedId)
    const activeIndex = selectedIndex !== -1 ? selectedIndex : matchIds.length - 1
    const activeMatchId = activeIndex >= 0 ? matchIds[activeIndex] : null

    useEffect(() => {
        if (activeMatchId === null) return
        document
            .getElementById(`message-${activeMatchId}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, [activeMatchId])

    const open = () => setIsOpen(true)

    const close = () => {
        setIsOpen(false)
        setKeyword('')
        setSelectedId(null)
    }

    const changeKeyword = (value: string) => {
        setKeyword(value)
        setSelectedId(null)
    }

    const goOlder = () => {
        if (activeIndex > 0) setSelectedId(matchIds[activeIndex - 1])
    }

    const goNewer = () => {
        if (activeIndex >= 0 && activeIndex < matchIds.length - 1) {
            setSelectedId(matchIds[activeIndex + 1])
        }
    }

    return {
        isOpen,
        keyword,
        highlightKeyword: isOpen ? keyword : '',
        matchCount: matchIds.length,
        activeIndex,
        activeMatchId,
        open,
        close,
        changeKeyword,
        goOlder,
        goNewer,
    }
}
