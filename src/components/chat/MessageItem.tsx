import { useState } from 'react'
import { getOptimizedImageUrl } from '../../utils/messageMedia'
import type { MessageData } from './types'
import { MAX_PINNED } from '../../utils/pinStorage'
import HighlightText from './HighlightText'
type MessageItemProps = {
    message: MessageData
    avatar: string
    senderName: string
    isPinned?: boolean
    canPinMore?: boolean
    onTogglePin?: (message: MessageData) => void
    onImageClick?: (message: MessageData) => void
    searchKeyword?: string
    isActiveMatch?: boolean
}
export default function MessageItem({
                                        message,
                                        avatar,
                                        senderName,
                                        isPinned = false,
                                        canPinMore = true,
                                        onTogglePin,
                                        onImageClick,
                                        searchKeyword = '',
                                        isActiveMatch = false
                                    }: MessageItemProps) {
    const [imageError, setImageError] = useState(false)
    const displayName = message.senderName ?? senderName;
    const isImageMessage = message.type === 'image' && Boolean(message.imageUrl) && !imageError
    const canPin = Boolean(onTogglePin) && (isPinned || !message.isLocal)
    const isPinDisabled = !isPinned && !canPinMore
    const pinTitle = isPinned
        ? 'Bỏ ghim'
        : isPinDisabled
            ? `Đã đủ ${MAX_PINNED} tin ghim, hãy bỏ ghim 1 tin trước`
            : 'Ghim tin nhắn'
    return (
        <div id={`message-${message.id}`} className={`message-row ${
            message.isMine
                ? 'message-row--mine'
                : 'message-row--other'
        } ${isActiveMatch ? 'message-row--active-match' : ''}`}>
            {/* Avatar đối phương */}
            {!message.isMine && (
                <img
                    className="message-row__avatar"
                    src={avatar}
                    alt={displayName}
                />
            )}
            <div className="message-row__content">
                {!message.isMine && (
                    <span className="message-row__sender">
                        {displayName}
                    </span>
                )}
                <div className={`message-bubble ${
                    message.isMine
                        ? 'message-bubble--mine'
                        : 'message-bubble--other'
                } ${isImageMessage ? 'message-bubble--image' : ''}`}>
                    {message.type === 'image' ? (
                        message.imageUrl && !imageError ? (
                            <div className="message-image-wrap">
                                <button
                                    type="button"
                                    className="message-image-link"
                                    title="Xem ảnh"
                                    onClick={() => onImageClick?.(message)}
                                >
                                    <img
                                        key={message.imageUrl}
                                        className="message-image"
                                        src={getOptimizedImageUrl(message.imageUrl)}
                                        alt={message.text || 'Hình ảnh'}
                                        loading="lazy"
                                        onError={() => setImageError(true)}
                                    />
                                </button>
                                {message.text && (
                                    <p className="message-image-caption">
                                        <HighlightText text={message.text} keyword={searchKeyword} />
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="message-image-placeholder">
                                <i className="bi bi-image" />
                                <span>{imageError ? 'Không tải được ảnh' : (message.text || 'Hình ảnh')}</span>
                            </div>
                        )
                    ) : message.type === 'file' ? (

                        <div className="message-file-placeholder">
                            <i className="bi bi-file-earmark-text" />
                            <span>
                                {message.fileName || message.text}
                            </span>
                        </div>

                    ) : (
                        <p>
                            <HighlightText text={message.text} keyword={searchKeyword} />
                        </p>
                    )}
                </div>
                <span className="message-row__time">
                    {message.time}
                </span>
            </div>
            {canPin && (
                <button
                    type="button"
                    className={`message-row__pin ${isPinned ? 'is-pinned' : ''}`}
                    title={pinTitle}
                    aria-label={pinTitle}
                    disabled={isPinDisabled}
                    onClick={() => onTogglePin?.(message)}
                >
                    <i className={`bi ${isPinned ? 'bi-pin-fill' : 'bi-pin'}`} />
                </button>
            )}
        </div>
    )
}
