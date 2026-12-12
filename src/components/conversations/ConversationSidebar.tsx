import { useMemo, useState } from 'react'
import HeaderConversationList from '../header/HeaderConversationList'
import ConversationList from './ConversationList'
import { useTheme } from '../../hooks/useTheme'
import { normalizeText } from '../../utils/normalizeText'
import type { ConversationData } from './Conversation'
import { useAppDispatch } from '../../app/hook'
import { toggleConversationPriority } from './conversationSlice'
type ConversationSidebarProps = {
    conversations: ConversationData[]
    selectedConversationId: string | null
    isLoadingConversations: boolean
    conversationsError: string
    currentUser: string | null
    isLoggingOut: boolean
    onSelect: (conversation: ConversationData) => void
    onCreateRoom: () => void
    onLogout: () => void
}

export default function ConversationSidebar({
    conversations,
    selectedConversationId,
    isLoadingConversations,
    conversationsError,
    currentUser,
    isLoggingOut,
    onSelect,
    onCreateRoom,
    onLogout,

}: ConversationSidebarProps) {
    const { theme, toggleTheme } = useTheme()
    const dispatch = useAppDispatch()
    const [activeTab, setActiveTab] = useState<'priority' | 'other'>('other')
    const [searchKeyword, setSearchKeyword] = useState('')
    const filteredConversations = useMemo(() => {
        const keyword = normalizeText(searchKeyword)
        return conversations.filter(conversation => {
            const matchesTab =
                activeTab === 'priority'
                    ? conversation.isPriority
                    : !conversation.isPriority
            const matchesSearch =
                normalizeText(conversation.name).includes(keyword)
            return matchesTab && matchesSearch
        })
    }, [conversations, searchKeyword, activeTab])
    return (
        <section className="conversation-sidebar">
            <HeaderConversationList
                onCreateRoom={onCreateRoom}
                searchKeyword={searchKeyword}
                onSearchChange={setSearchKeyword}
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />
            <div className="conversation-croll">
                {isLoadingConversations && (
                    <p>Đang tải danh sách hội thoại...</p>
                )}
                {conversationsError && (
                    <p className="conversation-error">
                        {conversationsError}
                    </p>
                )}
                {!isLoadingConversations && !conversationsError && conversations.length === 0 && (
                    <p>Chưa có cuộc trò chuyện nào.</p>
                )}
                {!isLoadingConversations && !conversationsError && conversations.length > 0 && filteredConversations.length === 0 && (
                    <p>Không tìm thấy hội thoại nào khớp với "{searchKeyword}".</p>
                )}
                {!isLoadingConversations && !conversationsError && (
                    <ConversationList
                        conversations={filteredConversations}
                        selectedId={selectedConversationId}
                        onSelect={onSelect}
                        onTogglePriority={(id) => {
                            dispatch(toggleConversationPriority(id))
                        }}
                    />
                )}
            </div>
            <footer className="sidebar-user-footer">
                <div className="sidebar-user-info" title={currentUser ?? ''}>
                    <span className="sidebar-user-avatar" aria-hidden="true">
                        <i className="bi bi-person-fill" />
                    </span>
                    <span className="sidebar-user-name">
                        {currentUser ?? 'Người dùng'}
                    </span>
                </div>
                <div className="sidebar-footer-actions">
                    <button
                        type="button"
                        className="sidebar-theme-btn"
                        onClick={toggleTheme}
                        aria-label="Chuyển chế độ giao diện"
                        title={theme === 'light' ? 'Bật giao diện tối' : 'Bật giao diện sáng'}
                    >
                        <i className={`bi ${theme === 'light' ? 'bi-moon-stars' : 'bi-sun'}`} />
                    </button>
                <button
                    type="button"
                    className="sidebar-logout-btn"
                    onClick={onLogout}
                    disabled={isLoggingOut}
                    aria-label="Đăng xuất"
                    title="Đăng xuất"
                >
                    <i className="bi bi-box-arrow-right" aria-hidden="true" />
                    <span>{isLoggingOut ? 'Đang thoát...' : 'Đăng xuất'}</span>
                </button>
                </div>
            </footer>
        </section>
    )
}
