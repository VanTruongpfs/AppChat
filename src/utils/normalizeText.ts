function foldText(text: string): string {
    return text
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/đ/g, 'd')
}

export function normalizeText(text: string): string {
    return foldText(text).trim()
}

export function findMatchRanges(text: string, keyword: string): Array<[number, number]> {
    const target = normalizeText(keyword)
    if (!target) return []
    let folded = ''
    const starts: number[] = []
    const ends: number[] = []
    let offset = 0
    for (const char of text) {
        const piece = foldText(char)
        for (const unit of piece.split('')) {
            folded += unit
            starts.push(offset)
            ends.push(offset + char.length)
        }
        offset += char.length
    }
    const ranges: Array<[number, number]> = []
    let from = folded.indexOf(target)
    while (from !== -1) {
        const to = from + target.length
        ranges.push([starts[from], ends[to - 1]])
        from = folded.indexOf(target, to)
    }
    return ranges
}
