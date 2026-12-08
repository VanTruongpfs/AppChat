import { Fragment } from 'react'
import { findMatchRanges } from '../../utils/normalizeText'

type HighlightTextProps = {
    text: string
    keyword: string
}

type Segment = {
    start: number
    text: string
    isMatch: boolean
}

export default function HighlightText({ text, keyword }: HighlightTextProps) {
    const ranges = findMatchRanges(text, keyword)
    if (ranges.length === 0) return <>{text}</>
    const segments: Segment[] = []
    let cursor = 0
    for (const [start, end] of ranges) {
        if (start > cursor) {
            segments.push({ start: cursor, text: text.slice(cursor, start), isMatch: false })
        }
        segments.push({ start, text: text.slice(start, end), isMatch: true })
        cursor = end
    }
    if (cursor < text.length) {
        segments.push({ start: cursor, text: text.slice(cursor), isMatch: false })
    }
    return (
        <>
            {segments.map(segment =>
                segment.isMatch ? (
                    <mark key={segment.start} className="message-highlight">
                        {segment.text}
                    </mark>
                ) : (
                    <Fragment key={segment.start}>{segment.text}</Fragment>
                )
            )}
        </>
    )
}
