// hooks/useMockChat.ts
import { useMemo, useState } from "react";

export type Message = {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
};

const CURRENT_USER_ID = "yo";

function initialMessagesForChat(chatId: string): Message[] {
  if (chatId === "general") {
    return [
      {
        id: "1",
        chatId,
        senderId: "bodoque",
        text: "Bienvenido al grupo de TecApp",
        createdAt: "21:30",
      },
      {
        id: "2",
        chatId,
        senderId: CURRENT_USER_ID,
        text: "Estoy probando el sistema distribuido",
        createdAt: "21:32",
      },
    ];
  }

  if (chatId === "bodoque") {
    return [
      {
        id: "1",
        chatId,
        senderId: "bodoque",
        text: "Hay que avanzar el proyecto de mensajería",
        createdAt: "20:05",
      },
    ];
  }

  if (chatId === "alondra") {
    return [
      {
        id: "1",
        chatId,
        senderId: "alondra",
        text: "No olvides tu presentación",
        createdAt: "19:20",
      },
    ];
  }

  return [];
}

export function useMockChat(chatId: string) {
  const [messages, setMessages] = useState<Message[]>(
    () => initialMessagesForChat(chatId)
  );

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const newMessage: Message = {
      id: (messages.length + 1).toString(),
      chatId,
      senderId: CURRENT_USER_ID,
      text: trimmed,
      createdAt: new Date().toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, newMessage]);
  };

  const otherUserName = useMemo(() => {
    if (chatId === "general") return "Grupo TecApp";
    if (chatId === "bodoque") return "Bodoque";
    if (chatId === "alondra") return "Alondra";
    return "Chat";
  }, [chatId]);

  return { messages, sendMessage, otherUserName, currentUserId: CURRENT_USER_ID };
}