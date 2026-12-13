import { useAppDispatch, useAppSelector } from '../../app/hook'
import ChatPanel from '../../components/chat/ChatPanel'
import ConversationSidebar from '../../components/conversations/ConversationSidebar'
import { selectConversation } from '../../components/conversations/conversationSlice'
import DetailPanel from '../../components/DetailPanel/DetailPanel'
import CreateRoomModal from '../../components/popupCreateGroup/CreateRoomModal'
import { useChatMessages } from '../../hooks/useChatMessages'
import { useCreateRoom } from '../../hooks/useCreateRoom'
import { useLoadConversations } from '../../hooks/useLoadConversations'
import { useRealtimeChat } from '../../hooks/useRealtimeChat'
import { useUserOnlineStatus } from '../../hooks/useUserOnlineStatus'
import { useLeaveRoom } from '../../hooks/useLeaveRoom'
import '../../styles/css/HomePage.scss'
import { useLogout } from '../../hooks/useLogout'
import { useZegoCall } from '../../hooks/useZegoCall'


export default function HomePage() {
    const dispatch = useAppDispatch()
    const authUser = useAppSelector(state => state.auth.user)
    const {
        conversations,
        selectedConversationId,
        loading: isLoadingConversations,
        error: conversationsError,
    } = useAppSelector(state => state.conversation)
    const selectedConversation = conversations.find(
            conversation => conversation.id === selectedConversationId) ?? null
    const { showCreateRoom, openCreateRoom, closeCreateRoom, handleCreateRoom, isCreatingRoom, createRoomError } = useCreateRoom()

    useRealtimeChat(conversations,authUser);
    useZegoCall(authUser)
    useLoadConversations()
    const {
        currentMessages,
        currentError,
        currentLoading,
        currentHasMore,
        currentMembers,
        isUploadingImage,
        handleSendMessage,
        handleSendImage,
        handleLoadMore,
        currentPinned,
        handleTogglePin,
    } = useChatMessages(selectedConversation, authUser)
    const { handleLogout, isLoggingOut } = useLogout()
    const { onlineStatus, isCheckingOnline } = useUserOnlineStatus(selectedConversation)
    const {handleLeaveRoom, isLeavingRoom, leaveRoomError} = useLeaveRoom(selectedConversation)
    const callees = !selectedConversation
        ? []
        : selectedConversation.isGroup
            ? currentMembers.map(member => member.name).filter(name => name !== authUser)
            : [selectedConversation.name]

    return (
        <>
            <div className="home-page">
                <ConversationSidebar
                    conversations={conversations}
                    selectedConversationId={selectedConversationId}
                    isLoadingConversations={isLoadingConversations}
                    conversationsError={conversationsError}
                    onSelect={conversation => {
                        dispatch(selectConversation(conversation.id))
                    }}
                    onCreateRoom={openCreateRoom}
                    currentUser={authUser}
                    isLoggingOut={isLoggingOut}
                    onLogout={handleLogout}
                />
                <section className="chat-panel">
                    <ChatPanel
                        conversation={selectedConversation}
                        messages={currentMessages}
                        onSendMessage={handleSendMessage}
                        onSendImage={handleSendImage}
                        isUploadingImage={isUploadingImage}
                        onLoadMore={handleLoadMore}
                        isLoadingMore={currentLoading}
                        hasMore={currentHasMore}
                        error={currentError}
                        isOnline={onlineStatus}
                        isCheckingOnline={isCheckingOnline}
                        pinnedMessages={currentPinned}
                        onTogglePin={handleTogglePin}
                        callees={callees}
                    />
                </section>
                <section className="details-panel">
                    <DetailPanel
                        conversation={selectedConversation}
                        onLeaveRoom={handleLeaveRoom}
                        isLeavingRoom={isLeavingRoom}
                        leaveRoomError={leaveRoomError}
                        members={currentMembers}
                        messages={currentMessages}
                    />
                </section>
            </div>
            {showCreateRoom && (
                <CreateRoomModal
                    friends={conversations
                        .filter(item => !item.isGroup)
                        .map(item => ({
                            name: item.name,
                            image: item.image,
                        }))}
                    onClose={closeCreateRoom}
                    onConfirm={handleCreateRoom}
                    isCreating={isCreatingRoom}
                    error={createRoomError}
                />
            )}
        </>
    )
}
