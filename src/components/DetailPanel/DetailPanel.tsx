import type { ConversationData } from '../conversations/Conversation'
import type { MessageData, RoomMember } from '../chat/types'
import { useEffect, useMemo, useState } from 'react'
import { getOptimizedImageUrl } from '../../utils/messageMedia'
import MediaLightbox from './MediaLightbox'
type DetailPanelProps = {
    conversation: ConversationData | null
    onLeaveRoom: () => void
    isLeavingRoom: boolean
    leaveRoomError: string
    members: RoomMember[]
    messages: MessageData[]
}
const MEMBER_LIMIT = 5
const MEDIA_LIMIT = 4

function MediaThumbnail({ message, onClick }: { message: MessageData; onClick: () => void }) {
    const [hasError, setHasError] = useState(false)
    if (!message.imageUrl || hasError) {
        return (
            <div className="details-media details-media--error" title="Không tải được ảnh">
                <i className="bi bi-image" />
            </div>
        )
    }
    return (
        <button type="button" className="details-media" title="Xem ảnh" onClick={onClick}>
            <img
                src={getOptimizedImageUrl(message.imageUrl, 300)}
                alt={message.text || 'Hình ảnh'}
                loading="lazy"
                onError={() => setHasError(true)}
            />
        </button>
    )
}

const DetailPanel = ({ conversation ,
                         onLeaveRoom,
                         isLeavingRoom,
                         leaveRoomError, members, messages}: DetailPanelProps) => {
    const [showAllMembers, setShowAllMembers] = useState(false)
    const [showAllMedia, setShowAllMedia] = useState(false)
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null)
    useEffect(() => {
        setShowAllMembers(false)
        setShowAllMedia(false)
        setActiveImageUrl(null)
    }, [conversation?.id])

    const images = useMemo(() => {
        const seen = new Set<string>()
        const result: MessageData[] = []
        for (const message of messages) {
            if (message.type !== 'image' || !message.imageUrl || seen.has(message.imageUrl)) continue
            seen.add(message.imageUrl)
            result.push(message)
        }
        return result.sort((a, b) => b.id - a.id)
    }, [messages])

    const visibleMembers = showAllMembers ? members : members.slice(0, MEMBER_LIMIT)
    const visibleImages = showAllMedia ? images : images.slice(0, MEDIA_LIMIT)
    const activeImageIndex = activeImageUrl
        ? images.findIndex(message => message.imageUrl === activeImageUrl)
        : -1
    if (!conversation) {

        return (
            <div className="details-panel">
                <div className="details-empty">Không có cuộc trò chuyện được chọn.</div>
            </div>
        )
    }

    return (
        <div className="details-panel">
            <header className="details-header">
                <h2 className="details-title">Thông tin nhóm</h2>
            </header>

            <div className="details-group">
                <div className="details-avatar">
                    <img src={conversation.image} alt="" />
                </div>
                <div className="details-name-row">
                    <span className="details-name">{conversation.name}</span>
                    <i className="bi bi-pencil details-edit" title="Chỉnh sửa tên nhóm" />
                </div>
            </div>

            <div className="details-actions">
                <button type="button" className="details-action" aria-label="Tắt thông báo" title="Tắt thông báo">
                    <i className="bi bi-bell-slash"></i>
                    <span>Tắt thông báo</span>
                </button>
                <button type="button" className="details-action" aria-label="Ghim nhóm" title="Ghim nhóm">
                    <i className="bi bi-star"></i>
                    <span>Ghim nhóm</span>
                </button>
                <button type="button" className="details-action" aria-label="Thành viên nhóm" title="Thành viên nhóm">
                    <i className="bi bi-people"></i>
                    <span>Thành viên nhóm</span>
                </button>
                <button type="button" className="details-action" aria-label="Quản lý nhóm" title="Quản lý nhóm">
                    <i className="bi bi-gear"></i>
                    <span>Quản lý nhóm</span>
                </button>
            </div>

            {conversation.isGroup && (
                <div className="details-section">
                    <div className="details-section-head">
                        <span className="details-section-title">Thành viên nhóm</span>
                        <span className="details-section-sub">{members.length} thành viên</span>
                    </div>
                        {visibleMembers.map(member => (
                            <div className="details-item" key={member.id}>
                                <i className="bi bi-person-circle"></i>
                                <span>{member.name}</span>
                            </div>
                        ))}
                        {members.length > MEMBER_LIMIT && (
                            <button
                                type="button"
                                className="details-view-all"
                                onClick={() => setShowAllMembers(prev => !prev)}
                            >
                                {showAllMembers ? "Thu gọn" : `Xem tất cả (${members.length})`}
                            </button>
                        )}
                </div>
            )}

            <div className="details-section">
                <div className="details-section-head">
                    <span className="details-section-title">Bản tin nhắn</span>
                    <i className="bi bi-chevron-right"></i>
                </div>
                <div className="details-item">
                    <i className="bi bi-clock"></i>
                    <span>Danh sách nhắn hạn</span>
                </div>
                <div className="details-item">
                    <i className="bi bi-mic"></i>
                    <span>Ghi chú, ghi âm, bản chồn</span>
                </div>
            </div>

            <div className="details-section">
                <div className="details-section-head">
                    <span className="details-section-title">Ảnh/Video</span>
                    <i className="bi bi-chevron-right"></i>
                </div>
                {images.length === 0 ? (
                    <p className="details-media-empty">Chưa có ảnh trong cuộc trò chuyện này.</p>
                ) : (
                    <>
                        <div className="details-media-grid">
                            {visibleImages.map(message => (
                                <MediaThumbnail
                                    key={message.id}
                                    message={message}
                                    onClick={() => setActiveImageUrl(message.imageUrl ?? null)}
                                />
                            ))}
                        </div>
                        {images.length > MEDIA_LIMIT && (
                            <button
                                type="button"
                                className="details-view-all"
                                onClick={() => setShowAllMedia(prev => !prev)}
                            >
                                {showAllMedia ? "Thu gọn" : `Xem tất cả (${images.length})`}
                            </button>
                        )}
                    </>
                )}
            </div>
            {conversation.isGroup && (
                <div className="details-section">
                    <button type="button" className="details-leave-room" onClick={onLeaveRoom} disabled={isLeavingRoom}>
                        <i className="bi bi-box-arrow-right"></i>
                        {isLeavingRoom
                            ? "Đang rời nhóm..."
                            : "Rời nhóm"}
                    </button>
                    {leaveRoomError && (
                        <p className="details-room-error">
                            {leaveRoomError}
                        </p>
                    )}
                </div>
            )}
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
export default DetailPanel