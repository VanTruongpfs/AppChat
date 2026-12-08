import { isValidCloudinaryImageUrl } from '../utils/messageMedia'

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
])

type CloudinaryUploadResponse = {
    secure_url?: string
    error?: {
        message?: string
    }
}

export function validateImageFile(file: File): void {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        throw new Error('Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF.')
    }
    if (file.size <= 0) {
        throw new Error('File ảnh không hợp lệ.')
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
        throw new Error('Dung lượng ảnh tối đa là 5MB.')
    }
}

export async function uploadImageToCloudinary(file: File): Promise<string> {
    validateImageFile(file)

    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim()
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim()

    if (!cloudName || !uploadPreset) {
        throw new Error('Chưa cấu hình Cloudinary trong .env.local.')
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', uploadPreset)

    let response: Response
    try {
        response = await fetch(
            `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
            {
                method: 'POST',
                body: formData,
            }
        )
    } catch {
        throw new Error('Không thể kết nối tới Cloudinary để tải ảnh lên.')
    }

    let payload: CloudinaryUploadResponse | null = null
    try {
        payload = (await response.json()) as CloudinaryUploadResponse
    } catch {
        payload = null
    }

    if (!response.ok) {
        throw new Error(payload?.error?.message || 'Tải ảnh lên Cloudinary thất bại.')
    }

    if (
        typeof payload?.secure_url !== 'string' ||
        !isValidCloudinaryImageUrl(payload.secure_url)
    ) {
        throw new Error('Phản hồi từ Cloudinary không chứa đường dẫn ảnh hợp lệ.')
    }

    return payload.secure_url
}
