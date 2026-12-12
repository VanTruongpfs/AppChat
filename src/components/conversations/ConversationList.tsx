import { useState } from 'react'
import Conversation, {
    type ConversationData
} from './Conversation'
type ConversationListProps = {
    conversations: ConversationData[]
    selectedId: string | null
    onSelect: (conversation: ConversationData) => void
    onTogglePriority: (id: string) => void
}
export default function ConversationList({conversations, selectedId, onSelect,onTogglePriority}: ConversationListProps) {
    const [openMenuId, setOpenMenuId] = useState<string | null>(null)
    return (
        <div className="conversation-list">
            {conversations.map((conversation) => (
                <div className="conversation-row" key={conversation.id}>
                    <button
                        type="button"
                        className={`conversation ${
                            selectedId === conversation.id
                                ? 'is-active'
                                : ''
                        }`}
                        onClick={() => {
                            setOpenMenuId(null)
                            onSelect(conversation)
                        }}
                    >
                        <Conversation conversation={conversation} />
                    </button>
                    <div className="conversation-menu-wrapper">
                        <button
                            type="button"
                            className="conversation-menu-btn"
                            title="Tùy chọn hội thoại"
                            aria-label="Tùy chọn hội thoại"
                            onClick={() =>
                                setOpenMenuId(
                                    openMenuId === conversation.id
                                        ? null
                                        : conversation.id
                                )
                            }
                        >
                            <i className="bi bi-three-dots" />
                        </button>
                        {openMenuId === conversation.id && (
                            <div className="conversation-menu">
                                <button type="button" onClick={() => {
                                        onTogglePriority(conversation.id)
                                        setOpenMenuId(null)}}>
                                    <i className={`bi ${conversation.isPriority ? 'bi-inbox' : 'bi-star'}`} />
                                    {conversation.isPriority ? 'Chuyển sang Khác' : 'Chuyển sang Ưu tiên'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    )
}