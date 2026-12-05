import { useState } from 'react'
import type { MessageData } from './types'
type PinnedBarProps = {
    pinnedMessages: MessageData[]
    onSelect: (message: MessageData) => void
    onUnpin: (message: MessageData) => void
}
export default function PinnedBar({ pinnedMessages, onSelect, onUnpin }: PinnedBarProps) {
    const [expanded, setExpanded] = useState(false)
    if (pinnedMessages.length === 0) return null
    const visibleMessages = expanded ? pinnedMessages : pinnedMessages.slice(0, 1)
    return (
        <div className="pinned-bar">
            <div className="pinned-bar__list">
                {visibleMessages.map(message => {
                    const sender = message.isMine ? 'Bạn' : message.senderName
                    return (
                        <div className="pinned-bar__item" key={message.id}>
                            <i className="bi bi-pin-angle-fill" />
                            <button
                                type="button"
                                className="pinned-bar__text"
                                title="Đi tới tin nhắn"
                                onClick={() => onSelect(message)}
                            >
                                {sender && <strong>{sender}: </strong>}
                                {message.text}
                            </button>
                            <button
                                type="button"
                                className="pinned-bar__unpin"
                                title="Bỏ ghim"
                                aria-label="Bỏ ghim"
                                onClick={() => onUnpin(message)}
                            >
                                <i className="bi bi-x" />
                            </button>
                        </div>
                    )
                })}
            </div>
            {pinnedMessages.length > 1 && (
                <button
                    type="button"
                    className="pinned-bar__toggle"
                    onClick={() => setExpanded(prev => !prev)}
                >
                    {expanded ? 'Thu gọn' : `+${pinnedMessages.length - 1} tin ghim`}
                </button>
            )}
        </div>
    )
}
