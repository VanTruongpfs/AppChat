export type MessageType = 'text' | 'image' | 'file'
export type MessageData = {
    id: number
    text: string
    time: string
    isMine: boolean
    type: MessageType
    imageUrl?: string
    fileName?: string
    senderName?: string
    isLocal?: boolean
}

export type ChatKind = 'personal' | 'group'

export interface ServerMessage {
    id: number
    name: string
    to: string
    mes: string
    createAt: string
    type: 0 | 1
}

export interface RoomMember {
    id: number
    name: string
}

export interface LoadMessagesResult {
    kind: ChatKind
    roomName: string
    members?: RoomMember[]
    messages: ServerMessage[]
    hasMore: boolean
}
export type IncomingChat = {
    id?: number
    name: string
    to: string
    mes: string
    type: 0 | 1
    createAt?: string
}

