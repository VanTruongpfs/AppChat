type MessageSearchBarProps = {
    keyword: string
    matchCount: number
    activeIndex: number
    hasMore?: boolean
    isLoadingMore?: boolean
    onKeywordChange: (value: string) => void
    onOlder: () => void
    onNewer: () => void
    onLoadMore?: () => void
    onClose: () => void
}

export default function MessageSearchBar({
    keyword,
    matchCount,
    activeIndex,
    hasMore,
    isLoadingMore,
    onKeywordChange,
    onOlder,
    onNewer,
    onLoadMore,
    onClose,
}: MessageSearchBarProps) {
    const hasKeyword = keyword.trim().length > 0
    const statusText = matchCount === 0 ? 'Không có kết quả' : `${activeIndex + 1}/${matchCount}`
    const canGoOlder = activeIndex > 0
    const canGoNewer = activeIndex >= 0 && activeIndex < matchCount - 1

    return (
        <div className="message-search">
            <i className="bi bi-search message-search__icon" aria-hidden="true" />
            <input
                type="text"
                className="message-search__input"
                placeholder="Tìm tin nhắn"
                aria-label="Tìm tin nhắn trong cuộc trò chuyện"
                autoFocus
                value={keyword}
                onChange={(e) => onKeywordChange(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                        onClose()
                    } else if (e.key === 'Enter') {
                        e.preventDefault()
                        if (e.shiftKey) onNewer()
                        else onOlder()
                    }
                }}
            />
            {hasKeyword && (
                <span className="message-search__status" aria-live="polite">
                    {statusText}
                </span>
            )}
            {hasKeyword && hasMore && onLoadMore && (
                <button
                    type="button"
                    className="message-search__more"
                    onClick={onLoadMore}
                    disabled={isLoadingMore}
                    title="Tải thêm tin nhắn cũ để tìm tiếp"
                >
                    {isLoadingMore ? 'Đang tải...' : 'Tìm tin cũ hơn'}
                </button>
            )}
            <button
                type="button"
                className="message-search__nav"
                title="Kết quả cũ hơn (Enter)"
                aria-label="Kết quả cũ hơn"
                onClick={onOlder}
                disabled={!canGoOlder}
            >
                <i className="bi bi-chevron-up" />
            </button>
            <button
                type="button"
                className="message-search__nav"
                title="Kết quả mới hơn (Shift + Enter)"
                aria-label="Kết quả mới hơn"
                onClick={onNewer}
                disabled={!canGoNewer}
            >
                <i className="bi bi-chevron-down" />
            </button>
            <button
                type="button"
                className="message-search__close"
                title="Đóng tìm kiếm (Esc)"
                aria-label="Đóng tìm kiếm"
                onClick={onClose}
            >
                <i className="bi bi-x-lg" />
            </button>
        </div>
    )
}
