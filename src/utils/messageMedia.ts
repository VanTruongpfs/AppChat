import { decodeEmoji } from './emojiCode'
import type { MessageData } from '../components/chat/types'

export const IMAGE_MESSAGE_PREFIX = '[img]'

export type ParsedMessageContent =
    | {
          type: 'text'
          text: string
      }
    | {
          type: 'image'
          text: string
          imageUrl: string
      }

const CLOUDINARY_IMAGE_PATH_RE = /^\/[^/]+\/image\/upload\/.+$/

export function isValidCloudinaryImageUrl(rawUrl: string): boolean {
    const trimmed = rawUrl.trim()
    if (!trimmed || /\s/.test(trimmed)) return false

    try {
        const parsed = new URL(trimmed)
        return (
            parsed.protocol === 'https:' &&
            parsed.hostname === 'res.cloudinary.com' &&
            CLOUDINARY_IMAGE_PATH_RE.test(parsed.pathname)
        )
    } catch {
        return false
    }
}

export function encodeImageMessage(imageUrl: string): string {
    const trimmed = imageUrl.trim()
    if (!isValidCloudinaryImageUrl(trimmed)) {
        throw new Error('Đường dẫn ảnh Cloudinary không hợp lệ.')
    }
    return `${IMAGE_MESSAGE_PREFIX}${trimmed}`
}

export function parseMessageContent(rawMes: string): ParsedMessageContent {
    if (rawMes.startsWith(IMAGE_MESSAGE_PREFIX)) {
        const rest = rawMes.slice(IMAGE_MESSAGE_PREFIX.length).trim()
        const [firstLine = '', ...captionLines] = rest.split('\n')
        const candidateUrl = firstLine.trim()

        if (isValidCloudinaryImageUrl(candidateUrl)) {
            const caption = decodeEmoji(captionLines.join('\n').trim())
            return {
                type: 'image',
                imageUrl: candidateUrl,
                text: caption,
            }
        }
    }

    return {
        type: 'text',
        text: decodeEmoji(rawMes),
    }
}

export function getOptimizedImageUrl(imageUrl: string, maxWidth = 800): string {
    if (!isValidCloudinaryImageUrl(imageUrl)) return imageUrl

    const marker = '/image/upload/'
    const idx = imageUrl.indexOf(marker)
    if (idx === -1) return imageUrl

    const prefix = imageUrl.slice(0, idx + marker.length)
    const suffix = imageUrl.slice(idx + marker.length)

    if (!/^v\d+\//.test(suffix)) {
        return imageUrl
    }

    return `${prefix}f_auto,q_auto,w_${maxWidth}/${suffix}`
}

export function collectImageMessages(messages: MessageData[]): MessageData[] {
    const seen = new Set<string>()
    const result: MessageData[] = []
    for (const message of messages) {
        if (message.type !== 'image' || !message.imageUrl || seen.has(message.imageUrl)) continue
        seen.add(message.imageUrl)
        result.push(message)
    }
    return result.sort((a, b) => b.id - a.id)
}
