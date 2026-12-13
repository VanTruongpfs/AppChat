import type { ConversationData } from '../conversations/Conversation'
import ChatHeader from './ChatHeader'
import MessageList from './MessageList'
import MessageInput from './MessageInput'
import PinnedBar from './PinnedBar'
import MessageSearchBar from './MessageSearchBar'
import type { MessageData } from './types'
import { MAX_PINNED } from '../../utils/pinStorage'
import { useMessageSearch } from '../../hooks/useMessageSearch'
import { collectImageMessages } from '../../utils/messageMedia'
import MediaLightbox from '../DetailPanel/MediaLightbox'
import { useMemo, useState } from 'react'
import { startCall } from '../../services/zegoService'
type ChatPanelProps = {
    conversation: ConversationData | null
    messages: MessageData[]
    onSendMessage: (text: string) => void
    onSendImage: (file: File) => void
    isUploadingImage?: boolean
    onLoadMore?: () => void
    isLoadingMore?: boolean
    hasMore?: boolean
    error?: string
    isOnline: boolean | null
    isCheckingOnline: boolean
    pinnedMessages: MessageData[]
    onTogglePin: (message: MessageData) => void
    callees: string[]
}
export default function ChatPanel({
                                      conversation,
                                      messages,
                                      onSendMessage,
                                      onSendImage,
                                      isUploadingImage,
                                      onLoadMore,
                                      isLoadingMore,
                                      hasMore,
                                      error,
                                      isOnline,
                                      isCheckingOnline,
                                      pinnedMessages,
                                      onTogglePin,
                                      callees,
                                  }: ChatPanelProps) {
    const search = useMessageSearch(messages, conversation?.id ?? null)
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null)
    const images = useMemo(() => collectImageMessages(messages), [messages])
    const activeImageIndex = activeImageUrl
        ? images.findIndex(message => message.imageUrl === activeImageUrl)
        : -1
    if (!conversation) {
        return (
            <div className="chat-empty-state">
                <div className="chat-empty-state__icon">
                    <i className="bi bi-chat-square-dots" />
                </div>
                <h2>Chào mừng đến với AppChat</h2>
                <p>Chọn một cuộc trò chuyện để bắt đầu nhắn tin.</p>
            </div>
        )
    }
    const pinnedIds = new Set(pinnedMessages.map(message => message.id))
    const canPinMore = pinnedMessages.length < MAX_PINNED
    const handleSelectPinned = (message: MessageData) => {
        document
            .getElementById(`message-${message.id}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    const handleCall = (isVideo: boolean) => {
        startCall(callees, isVideo)
            .then(offline => {
                if (offline.length > 0) alert(`Không gọi được: ${offline.join(', ')} (không online)`)
            })
            .catch(err => alert(err.message))
    }
    return (
        <div className="chat-panel__content">
            {error && (
                <div className="chat-error">{error}</div>
            )}
            <ChatHeader
                conversation={conversation}
                isOnline={isOnline}
                isCheckingOnline={isCheckingOnline}
                isSearchOpen={search.isOpen}
                onToggleSearch={search.isOpen ? search.close : search.open}
                onVoiceCall={() => handleCall(false)}
                onVideoCall={() => handleCall(true)}
            />
            {search.isOpen && (
                <MessageSearchBar
                    keyword={search.keyword}
                    matchCount={search.matchCount}
                    activeIndex={search.activeIndex}
                    hasMore={hasMore}
                    isLoadingMore={isLoadingMore}
                    onKeywordChange={search.changeKeyword}
                    onOlder={search.goOlder}
                    onNewer={search.goNewer}
                    onLoadMore={onLoadMore}
                    onClose={search.close}
                />
            )}
            <PinnedBar
                key={conversation.id}
                pinnedMessages={pinnedMessages}
                onSelect={handleSelectPinned}
                onUnpin={onTogglePin}
            />
            <MessageList
                messages={messages}
                avatar={conversation.image}
                senderName={conversation.name}
                onLoadMore={onLoadMore}
                isLoadingMore={isLoadingMore}
                hasMore={hasMore}
                pinnedIds={pinnedIds}
                canPinMore={canPinMore}
                onTogglePin={onTogglePin}
                onImageClick={message => setActiveImageUrl(message.imageUrl ?? null)}
                searchKeyword={search.highlightKeyword}
                activeMatchId={search.activeMatchId}
            />
            <MessageInput
                onSend={onSendMessage}
                onSendImage={onSendImage}
                isUploadingImage={isUploadingImage}
            />
            {activeImageIndex >= 0 && (
                <MediaLightbox
                    images={images}
                    index={activeImageIndex}
                    onClose={() => setActiveImageUrl(null)}
                    onIndexChange={index => setActiveImageUrl(images[index]?.imageUrl ?? null)}
                />
            )}
        </div>
    )
}
