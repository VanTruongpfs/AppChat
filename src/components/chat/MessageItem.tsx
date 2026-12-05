import { useState } from 'react'
import { getOptimizedImageUrl } from '../../utils/messageMedia'
import type { MessageData } from './types'
type MessageItemProps = {
    message: MessageData
    avatar: string
    senderName: string
}
export default function MessageItem({
                                        message,
                                        avatar,
                                        senderName
                                    }: MessageItemProps) {
    const [imageError, setImageError] = useState(false)
    const displayName = message.senderName ?? senderName;
    const isImageMessage = message.type === 'image' && Boolean(message.imageUrl) && !imageError
    return (
        <div className={`message-row ${
            message.isMine
                ? 'message-row--mine'
                : 'message-row--other'
        }`}>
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
                                <a
                                    href={message.imageUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="message-image-link"
                                    title="Xem ảnh gốc"
                                >
                                    <img
                                        key={message.imageUrl}
                                        className="message-image"
                                        src={getOptimizedImageUrl(message.imageUrl)}
                                        alt={message.text || 'Hình ảnh'}
                                        loading="lazy"
                                        onError={() => setImageError(true)}
                                    />
                                </a>
                                {message.text && (
                                    <p className="message-image-caption">{message.text}</p>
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

                    ) : (<p>{message.text}</p>)}
                </div>
                <span className="message-row__time">
                    {message.time}
                </span>
            </div>
        </div>
    )
}
