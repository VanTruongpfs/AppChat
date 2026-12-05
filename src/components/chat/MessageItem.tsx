import type { MessageData } from './types'
import { MAX_PINNED } from '../../utils/pinStorage'
type MessageItemProps = {
    message: MessageData
    avatar: string
    senderName: string
    isPinned?: boolean
    canPinMore?: boolean
    onTogglePin?: (message: MessageData) => void
}
export default function MessageItem({
                                        message,
                                        avatar,
                                        senderName,
                                        isPinned = false,
                                        canPinMore = true,
                                        onTogglePin
                                    }: MessageItemProps) {
    const  displayName = message.senderName ?? senderName;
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
                }`}>
                    {message.type === 'image' ? (

                        <div className="message-image-placeholder">
                            <i className="bi bi-image" />
                            <span>{message.text || 'Hình ảnh'}</span>
                        </div>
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
