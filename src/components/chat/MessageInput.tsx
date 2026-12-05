import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type ClipboardEvent,
    type KeyboardEvent,
} from 'react'
import EmojiPicker, { EmojiStyle, type EmojiClickData } from 'emoji-picker-react'
type MessageInputProps = {
    onSend: (text: string) => void
    onSendImage: (file: File) => void
    isUploadingImage?: boolean
}
export default function MessageInput({
    onSend,
    onSendImage,
    isUploadingImage = false,
}: MessageInputProps) {
    const [value, setValue] = useState('')
    const [showEmoji, setShowEmoji] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const emojiRef = useRef<HTMLDivElement>(null)
    const sendMessage = () => {
        const text = value.trim()
        if (!text) return
        onSend(text)
        setValue('')
        setShowEmoji(false)
    }
    const handleKeyDown = (
        event: KeyboardEvent<HTMLInputElement>
    ) => {
        if(event.nativeEvent.isComposing) return
        if (event.key === 'Enter') {
            event.preventDefault()
            sendMessage()
        }
    }
    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (!file || isUploadingImage) return
        onSendImage(file)
    }
    const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
        if (isUploadingImage) return
        const items = event.clipboardData?.items
        if (!items) return
        for (const item of items) {
            if (item.type.startsWith('image/')) {
                const file = item.getAsFile()
                if (file) {
                    event.preventDefault()
                    onSendImage(file)
                    break
                }
            }
        }
    }
    const insertEmoji = (emoiji: string) => {
        const input = inputRef.current
        const start = input?.selectionStart??value.length
        const end = input?.selectionEnd??value.length
        setValue(value.slice(0, start) + emoiji + value.slice(end))
        requestAnimationFrame(()=>{
            const pos =start + emoiji.length
            input?.focus()
            input?.setSelectionRange(pos,pos)
        });
    }
    useEffect(() => {
        if (!showEmoji) return
        const handleClickOutside = (e: MouseEvent) => {
            if (!emojiRef.current?.contains(e.target as Node)) setShowEmoji(false)
        }
        const handleEsc = (e: globalThis.KeyboardEvent) => {
            if (e.key === 'Escape') setShowEmoji(false)
        }
        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('keydown', handleEsc)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('keydown', handleEsc)
        }
    }, [showEmoji])
    return (
        <div className="message-input-area">
            <div className="message-input">
                <div className="emoji-wrapper" ref={emojiRef}>
                    <button
                        type="button"
                        className={`message-input__tool ${showEmoji ? 'is-active' : ''}`}
                        title="Emoji"
                        onClick={() => setShowEmoji((v) => !v)}
                    >
                        <i className="bi bi-emoji-smile" />
                    </button>
                    {showEmoji && (
                        <div className="emoji-picker" >
                            <EmojiPicker
                                onEmojiClick={(data: EmojiClickData) => insertEmoji(data.emoji)}
                                emojiStyle={EmojiStyle.NATIVE}
                                searchPlaceholder="Tìm emoji..."
                                previewConfig={{ showPreview: false }}
                                lazyLoadEmojis
                                width={340}
                                height={380}
                            />
                        </div>
                    )}
                </div>
                <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    onKeyDown={handleKeyDown}
                    onPaste={handlePaste}
                    placeholder="Nhập tin nhắn..."
                />
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    hidden
                    onChange={handleFileChange}
                />
                <button
                    type="button"
                    className="message-input__tool"
                    title={isUploadingImage ? 'Đang tải ảnh lên...' : 'Gửi ảnh'}
                    aria-label={isUploadingImage ? 'Đang tải ảnh lên...' : 'Gửi ảnh'}
                    disabled={isUploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <i className={`bi ${isUploadingImage ? 'bi-hourglass-split' : 'bi-image'}`} />
                </button>
                <button
                    type="button"
                    className="message-input__send"
                    onClick={sendMessage}
                    disabled={!value.trim()}
                    title="Gửi tin nhắn"
                >
                    <i className="bi bi-send-fill" />
                </button>
            </div>
            <span className="message-input__hint">
                {isUploadingImage
                    ? 'Đang tải ảnh lên...'
                    : 'Nhấn Enter để gửi tin nhắn hoặc dán ảnh trực tiếp'}
            </span>
        </div>
    )
}
