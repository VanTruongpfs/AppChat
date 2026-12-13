import { ZegoUIKitPrebuilt } from '@zegocloud/zego-uikit-prebuilt'
import { ZIM } from 'zego-zim-web'

const APP_ID = Number(import.meta.env.VITE_ZEGO_APP_ID)
const SERVER_SECRET = import.meta.env.VITE_ZEGO_SERVER_SECRET as string

let instance: ZegoUIKitPrebuilt | null = null

export function initZego(userID: string) {
    if (instance) return instance
    if (!APP_ID || !SERVER_SECRET) {
        console.error('Thiếu VITE_ZEGO_APP_ID hoặc VITE_ZEGO_SERVER_SECRET trong .env.local')
        return null
    }
    const token = ZegoUIKitPrebuilt.generateKitTokenForTest(
        APP_ID,
        SERVER_SECRET,
        `init_${userID}_${Date.now()}`,
        userID,
        userID,
    )
    instance = ZegoUIKitPrebuilt.create(token)
    instance.addPlugins({ ZIM })
    instance.setCallInvitationConfig({
        onCallInvitationEnded: reason => {
            if (reason === 'Declined') alert('Người nhận đã từ chối cuộc gọi')
            if (reason === 'Timeout') alert('Không có người nghe máy')
        },
    })
    return instance
}

export function destroyZego() {
    instance?.destroy()
    instance = null
}

export async function startCall(callees: string[], isVideo: boolean): Promise<string[]> {
    if (!instance) throw new Error('Chức năng gọi chưa sẵn sàng')
    if (callees.length === 0) throw new Error('Không có ai để gọi')
    const { errorInvitees } = await instance.sendCallInvitation({
        callees: callees.map(name => ({ userID: name, userName: name })),
        callType: isVideo
            ? ZegoUIKitPrebuilt.InvitationTypeVideoCall
            : ZegoUIKitPrebuilt.InvitationTypeVoiceCall,
        timeout: 60,
    })
    const offline = errorInvitees.map(user => user.userName ?? user.userID)
    if (offline.length === callees.length) {
        throw new Error(`${offline.join(', ')} hiện không online để nhận cuộc gọi`)
    }
    return offline
}
