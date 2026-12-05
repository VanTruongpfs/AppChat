import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hook'
import type { ConversationData } from '../components/conversations/Conversation'
import type { MessageData, ServerMessage } from '../components/chat/types'
import {
    setError,
    setMessages,
    setHasMore,
    setLoading,
    setPage,
    appendMessages,
    prependMessages,
    setMembers,
    setPinnedMessages
} from '../components/chat/ChatSlice'
import { getChatMessages } from '../services/chatService'
import { sendChatMessage, sendImageMessage } from '../services/sendChatService'
import { uploadImageToCloudinary } from '../services/uploadService'
import { parseMessageContent } from '../utils/messageMedia'
import { loadPinned, savePinned, MAX_PINNED } from '../utils/pinStorage'

function mapServerMessage(m: ServerMessage, authUser: string | null): MessageData {
    const parsed = parseMessageContent(m.mes)
    return {
        id: m.id,
        text: parsed.text,
        time: m.createAt
            ? new Date(m.createAt.replace(" ", "T")).toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
              })
            : "",
        isMine: m.name === authUser,
        senderName: m.name,
        type: parsed.type,
        ...(parsed.type === 'image' ? { imageUrl: parsed.imageUrl } : {}),
    }
}
export function useChatMessages(
    selectedConversation: ConversationData | null,
    authUser: string | null
) {
    const dispatch = useAppDispatch()
    const [uploadingByConversation, setUploadingByConversation] = useState<Record<string, boolean>>({})
    const {
        messagesByConversation,
        pageByConversation,
        hasMoreByConversation,
        membersByConversation,
        loadingByConversation,
        errorByConversation,
        pinnedByConversation
    } = useAppSelector(state => state.chat)
    useEffect(() => {
        if (!selectedConversation) return
        let isMounted = true
        const id = selectedConversation.id
        dispatch(setError({ conversationId: id, error: "" }))
        dispatch(setLoading({ conversationId: id, loading: true }))
        dispatch(setPage({ conversationId: id, page: 1 }))
        if (authUser) {
            dispatch(setPinnedMessages({ conversationId: id, messages: loadPinned(authUser, id) }))
        }
        async function loadHistory() {
            if (!selectedConversation) return
            try {
                const result = await getChatMessages(selectedConversation.name, 1, selectedConversation.isGroup)
                if (isMounted) {
                    const messages: MessageData[] = result.messages
                        .map((m) => mapServerMessage(m, authUser))
                        .sort((a, b) => a.id - b.id)
                    dispatch(setMessages({conversationId: id, messages}))
                    dispatch(setMembers({conversationId: id, members: result.members ?? []}))
                    dispatch(setHasMore({conversationId: id, hasMore: result.hasMore}))
                    dispatch(setLoading({conversationId: id, loading: false}))
                }
            } catch (err) {
                if (isMounted) {
                    dispatch(setError({
                        conversationId: id,
                        error: err instanceof Error ? err.message : "Không tải được tin nhắn."
                    }))
                    dispatch(setLoading({conversationId: id, loading: false}))
                }
            }
        }
        void loadHistory()
        return () => {
            isMounted = false
        }
    }, [selectedConversation, authUser, dispatch])
    const currentMessages = selectedConversation
        ? messagesByConversation[selectedConversation.id] || []
        : []
    const currentError = selectedConversation ? errorByConversation[selectedConversation.id] : ""
    const currentLoading = selectedConversation ? loadingByConversation[selectedConversation.id] : false
    const currentHasMore = selectedConversation ? hasMoreByConversation[selectedConversation.id] : false
    const currentMembers = selectedConversation ? membersByConversation[selectedConversation.id] ?? [] : []
    const isUploadingImage = selectedConversation
        ? Boolean(uploadingByConversation[selectedConversation.id])
        : false
    const currentPinned = selectedConversation ? pinnedByConversation[selectedConversation.id] ?? [] : []
    const handleSendMessage = async (text: string) => {
        const conversation = selectedConversation;
        const content = text.trim();

        if (!conversation || !content) return

        const conversationId = conversation.id
        dispatch(setError({conversationId,error:""}))
        try {
            await sendChatMessage(conversation.name, content, conversation.isGroup);
            const newMessage: MessageData = {
                id: Date.now(),
                text,
                time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
                isMine: true,
                type: 'text',
                isLocal: true,
            }
            dispatch(appendMessages({ conversationId, messages: [newMessage] }))
        }catch (error) {
            dispatch(setError({conversationId, error: error instanceof Error ? error.message : "Không gửi được tin nhắn"}))
        }

    }

    const handleSendImage = async (file: File) => {
        const conversation = selectedConversation
        if (!conversation) return

        const conversationId = conversation.id
        if (uploadingByConversation[conversationId]) return

        dispatch(setError({ conversationId, error: "" }))
        setUploadingByConversation(prev => ({ ...prev, [conversationId]: true }))
        try {
            const imageUrl = await uploadImageToCloudinary(file)
            await sendImageMessage(conversation.name, imageUrl, conversation.isGroup)
            const newMessage: MessageData = {
                id: Date.now(),
                text: '',
                time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
                isMine: true,
                type: 'image',
                imageUrl,
                isLocal: true,
            }
            dispatch(appendMessages({ conversationId, messages: [newMessage] }))
        } catch (error) {
            dispatch(setError({
                conversationId,
                error: error instanceof Error ? error.message : "Không gửi được ảnh.",
            }))
        } finally {
            setUploadingByConversation(prev => ({ ...prev, [conversationId]: false }))
        }
    }

    const handleLoadMore = async () => {
        if (!selectedConversation) return
        const conversationId = selectedConversation.id
        const currentPage = pageByConversation[conversationId] ?? 1
        if (!currentHasMore || currentLoading) return

        dispatch(setLoading({ conversationId, loading: true }))
        try {
            const result = await getChatMessages(selectedConversation.name, currentPage + 1, selectedConversation.isGroup)
            const messages: MessageData[] = result.messages
                .map((m) => mapServerMessage(m, authUser))
                .sort((a, b) => a.id - b.id)
            if (messages.length > 0) {
                dispatch(prependMessages({ conversationId, messages }))
                dispatch(setPage({ conversationId, page: currentPage + 1 }))
            }
            dispatch(setHasMore({ conversationId, hasMore: result.hasMore }))
            dispatch(setLoading({ conversationId, loading: false }))
        } catch (err) {
            dispatch(setLoading({ conversationId, loading: false }))
            dispatch(setError({ conversationId, error: err instanceof Error ? err.message : "Lỗi tải thêm tin nhắn." }))
        }
    }
    const handleTogglePin = (message: MessageData) => {
        if (!selectedConversation || !authUser) return
        const conversationId = selectedConversation.id
        const exists = currentPinned.some(m => m.id === message.id)
        if (!exists && (message.isLocal || currentPinned.length >= MAX_PINNED)) return
        const next = exists
            ? currentPinned.filter(m => m.id !== message.id)
            : [message, ...currentPinned]
        dispatch(setPinnedMessages({ conversationId, messages: next }))
        savePinned(authUser, conversationId, next)
    }
    return {
        currentMessages,
        currentError,
        currentLoading,
        currentHasMore,
        currentMembers,
        isUploadingImage,
        handleSendMessage,
        handleSendImage,
        handleLoadMore,
        currentPinned,
        handleTogglePin,
    }
}
