import { useRef, useState } from 'react'
import type { CreateRoomInput } from '../components/popupCreateGroup/CreateRoomModal'
import { createRoom } from '../services/roomService'
import { useAppDispatch } from '../app/hook'
import { openConversation } from '../components/conversations/conversationSlice'
import { getConversationId } from '../utils/conversationId'
import avatar from '../assets/Screenshot 2026-10-30 121448.png'

export function useCreateRoom() {
    const dispatch = useAppDispatch()
    const [isCreatingRoom, setIsCreatingRoom] = useState(false)
    const [createRoomError, setCreateRoomError] = useState('')
    const [showCreateRoom, setShowCreateRoom] = useState(false)
    const creatingRoomRef = useRef(false)
    const openCreateRoom = () => {
        setCreateRoomError('')
        setShowCreateRoom(true)
    }
    const closeCreateRoom = () => {
        if (creatingRoomRef.current) return
        setCreateRoomError('')
        setShowCreateRoom(false)
    }

    const handleCreateRoom = async (data: CreateRoomInput) => {
        if (creatingRoomRef.current) return
        creatingRoomRef.current = true
        setIsCreatingRoom(true)
        setCreateRoomError('')
        try {
            const room = await createRoom(data.name)
            dispatch(openConversation({
                id: getConversationId(room.name, true),
                name: room.name,
                image: avatar,
                lastMessage: '',
                time: '',
                unreadCount: 0,
                isPriority: false,
                isGroup: true,
            }))
            setShowCreateRoom(false)
        } catch (error) {
            setCreateRoomError(error instanceof Error ? error.message : 'Không tạo được phòng.')
        } finally {
            creatingRoomRef.current = false
            setIsCreatingRoom(false)
        }
    }

    return { showCreateRoom, openCreateRoom, closeCreateRoom, handleCreateRoom , isCreatingRoom, createRoomError }
}
