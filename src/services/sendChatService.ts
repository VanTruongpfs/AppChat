import { connectChatSocket } from "./connectSocket.ts";
import { encodeEmoji } from "../utils/emojiCode.ts";
import { encodeImageMessage } from "../utils/messageMedia.ts";

async function sendRawChat(to: string, mes: string, isGroup: boolean): Promise<void> {
    const ws = await connectChatSocket();
    const request = {
        action: "onchat",
        data: {
            event: "SEND_CHAT",
            data: {
                type: isGroup ? "room" : "people",
                to,
                mes,
            },
        },
    };
    ws.send(JSON.stringify(request));
}

export async function sendChatMessage(to: string, message: string, isGroup: boolean): Promise<void> {
    const mes = message.trim();
    if (!mes) return;
    await sendRawChat(to, encodeEmoji(mes), isGroup);
}

export async function sendImageMessage(to: string, imageUrl: string, isGroup: boolean): Promise<void> {
    const encodedMes = encodeImageMessage(imageUrl);
    await sendRawChat(to, encodedMes, isGroup);
}