import { useState } from 'react'
import StartChatForm from '../conversations/StartChatForm'
import JoinRoomForm from '../conversations/JoinRoomForm'
type HeaderConversationListProps = {
    onCreateRoom: () => void
    searchKeyword: string
    onSearchChange: (value: string) => void
    activeTab: 'priority' | 'other'
    onTabChange: (tab: 'priority' | 'other') => void
}
export default function HeaderConversationList({onCreateRoom, searchKeyword, onSearchChange,activeTab,onTabChange}:HeaderConversationListProps) {
    const [showStartChat, setShowStartChat] = useState(false)
    const [showJoinRoom, setShowJoinRoom] = useState(false)
    return (
        <>
            <header className="conversation-list-header">
                <div>
                    <input
                        type="text"
                        placeholder="Tìm kiếm"
                        className="search-conversation"
                        aria-label="Tìm kiếm hội thoại"
                        value={searchKeyword}
                        onChange={(e) => onSearchChange(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') onSearchChange('')
                        }}
                    />
                    <button
                        type="button"
                        className="add-friend"
                        aria-label="Nhắn tin mới"
                        title="Nhắn tin mới"
                        aria-expanded={showStartChat}
                        onClick={() => {
                            setShowJoinRoom(false)
                            setShowStartChat(true)
                        }}
                    >
                        <i className="bi bi-person-add" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className="group"
                        aria-label="Tạo phòng chat"
                        title="Tạo phòng chat"
                        onClick={onCreateRoom}
                    >
                        <i className="bi bi-people" aria-hidden="true"></i>
                    </button>
                    <button
                        type="button"
                        className="group"
                        aria-label="Vào phòng chat"
                        title="Vào phòng chat"
                        aria-expanded={showJoinRoom}
                        onClick={() => {
                            setShowStartChat(false)
                            setShowJoinRoom(true)
                        }}
                    >
                        <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i>
                    </button>
                </div>
                <div className="conversation-tabs">
                    <button type="button" className={activeTab === 'priority' ? 'is-active' : ''} onClick={() => onTabChange('priority')}>
                        Ưu tiên
                    </button>
                    <button type="button" className={activeTab === 'other' ? 'is-active' : ''} onClick={() => onTabChange('other')}>
                        Khác
                    </button>
                </div>
                {showStartChat && (
                    <StartChatForm onClose={() => setShowStartChat(false)} />
                )}
                {showJoinRoom && (
                    <JoinRoomForm onClose={() => setShowJoinRoom(false)} />
                )}
            </header>
        </>
    )
}