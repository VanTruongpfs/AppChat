import { useEffect, useRef, useState } from 'react'
import type { MessageData } from '../chat/types'
import { getOptimizedImageUrl } from '../../utils/messageMedia'

type MediaLightboxProps = {
    images: MessageData[]
    index: number
    onClose: () => void
    onIndexChange: (index: number) => void
}

function LightboxImage({ image }: { image: MessageData }) {
    const [hasError, setHasError] = useState(false)
    if (!image.imageUrl || hasError) {
        return (
            <div className="media-lightbox__fallback">
                <i className="bi bi-image" />
                <span>Không tải được ảnh</span>
            </div>
        )
    }
    return (
        <img
            className="media-lightbox__image"
            src={getOptimizedImageUrl(image.imageUrl, 1600)}
            alt={image.text || 'Hình ảnh'}
            onError={() => setHasError(true)}
        />
    )
}

export default function MediaLightbox({ images, index, onClose, onIndexChange }: MediaLightboxProps) {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const image = images[index]

    useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog) return
        dialog.showModal()
        return () => dialog.close()
    }, [])

    if (!image) return null

    const canNavigate = images.length > 1
    const goPrev = () => onIndexChange((index - 1 + images.length) % images.length)
    const goNext = () => onIndexChange((index + 1) % images.length)

    return (
        <dialog
            ref={dialogRef}
            className="media-lightbox"
            aria-label="Xem ảnh"
            onCancel={event => {
                event.preventDefault()
                onClose()
            }}
            onClick={event => {
                if (event.target === event.currentTarget) onClose()
            }}
            onKeyDown={event => {
                if (!canNavigate) return
                if (event.key === 'ArrowLeft') {
                    event.preventDefault()
                    goPrev()
                }
                if (event.key === 'ArrowRight') {
                    event.preventDefault()
                    goNext()
                }
            }}
        >
            <div className="media-lightbox__toolbar">
                <span className="media-lightbox__counter">{index + 1} / {images.length}</span>
                <button
                    type="button"
                    className="media-lightbox__close"
                    aria-label="Đóng"
                    title="Đóng"
                    onClick={onClose}
                >
                    <i className="bi bi-x-lg" />
                </button>
            </div>
            <div className="media-lightbox__stage">
                {canNavigate && (
                    <button
                        type="button"
                        className="media-lightbox__nav media-lightbox__nav--prev"
                        aria-label="Ảnh trước"
                        title="Ảnh trước"
                        onClick={goPrev}
                    >
                        <i className="bi bi-chevron-left" />
                    </button>
                )}
                <LightboxImage key={image.imageUrl} image={image} />
                {canNavigate && (
                    <button
                        type="button"
                        className="media-lightbox__nav media-lightbox__nav--next"
                        aria-label="Ảnh sau"
                        title="Ảnh sau"
                        onClick={goNext}
                    >
                        <i className="bi bi-chevron-right" />
                    </button>
                )}
            </div>
            {image.text && <p className="media-lightbox__caption">{image.text}</p>}
        </dialog>
    )
}
