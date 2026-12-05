import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hook'
import { checkUserExist } from '../../services/userService'
import { getConversationId } from '../../utils/conversationId'
import { openConversation } from './conversationSlice'
import avatar from '../../assets/Screenshot 2026-10-30 121448.png'

export default function StartChatForm({ onClose }: { onClose: () => void }) {
    const dispatch = useAppDispatch()
    const authUser = useAppSelector(state => state.auth.user)
    const [username, setUsername] = useState('')
    const [error, setError] = useState('')
    const [checking, setChecking] = useState(false)
    const dialogRef = useRef<HTMLDialogElement>(null)
    useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog) return
        dialog.showModal()
        return () => dialog.close()
    }, [])

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const name = username.trim()
        if (!name || checking) return

        if (name === authUser) {
            setError('Hãy nhập username của người bạn muốn nhắn.')
            return
        }

        setError('')
        setChecking(true)
        try {
            if (!(await checkUserExist(name))) {
                setError('Không tìm thấy tài khoản này.')
                return
            }

            dispatch(openConversation({
                id: getConversationId(name, false),
                name,
                image: avatar,
                lastMessage: '',
                time: '',
                unreadCount: 0,
                isPriority: false,
                isGroup: false,
            }))
            onClose()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Không kiểm tra được tài khoản.')
        } finally {
            setChecking(false)
        }
    }
    return (
        <dialog
            ref={dialogRef}
            className="create-room-modal"
            aria-labelledby="start-chat-title"
            onCancel={event => {
                event.preventDefault()
                if (!checking) onClose()
            }}
        >
            <form className="create-room-form" onSubmit={handleSubmit}>
                <h2 id="start-chat-title">Nhắn tin mới</h2>
                <label>
                    Username người nhận
                    <input
                        type="text"
                        value={username}
                        onChange={event => setUsername(event.target.value)}
                        placeholder="Nhập username"
                        disabled={checking}
                        autoFocus
                        required
                    />
                </label>
                {error && <p role="alert">{error}</p>}
                <footer>
                    <button type="button" onClick={onClose} disabled={checking}>
                        Hủy
                    </button>
                    <button type="submit" disabled={checking || !username.trim()}>
                        {checking ? 'Đang kiểm tra…' : 'Mở hội thoại'}
                    </button>
                </footer>
            </form>
        </dialog>
    )
}