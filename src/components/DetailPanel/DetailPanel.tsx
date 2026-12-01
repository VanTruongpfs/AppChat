import type { ConversationData } from '../conversations/Conversation'
import type { RoomMember } from '../chat/types'
import { useEffect, useState } from 'react'
type DetailPanelProps = {
    conversation: ConversationData | null
    onLeaveRoom: () => void
    isLeavingRoom: boolean
    leaveRoomError: string
    members: RoomMember[]
}
const MEMBER_LIMIT = 5
const DetailPanel = ({ conversation ,
                         onLeaveRoom,
                         isLeavingRoom,
                         leaveRoomError, members}: DetailPanelProps) => {
    const [showAllMembers, setShowAllMembers] = useState(false)
    useEffect(() => {
        setShowAllMembers(false)
    }, [conversation?.id])

    const visibleMembers = showAllMembers ? members : members.slice(0, MEMBER_LIMIT)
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
                <div className="details-media-grid">
                    <div className="details-media"><i className="bi bi-image"></i></div>
                    <div className="details-media"><i className="bi bi-image"></i></div>
                    <div className="details-media"><i className="bi bi-image"></i></div>
                    <div className="details-media"><i className="bi bi-image"></i></div>
                    <div className="details-media details-media--video">
                        <i className="bi bi-file-earmark-media-fill"></i>
                    </div>
                </div>
                <button type="button" className="details-view-all">Xem tất cả</button>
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
        </div>
    )
}
export default DetailPanel