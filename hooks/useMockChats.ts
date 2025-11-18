// hooks/useMockChats.ts
import { useMemo } from "react";

export type ChatSummary = {
  id: string;
  name: string;
  lastMessage: string;
  lastTime: string;
};

export function useMockChats(): ChatSummary[] {
  // Por ahora datos fijos; luego esto puede venir del backend
  return useMemo(
    () => [
      {
        id: "general",
        name: "Grupo TecApp",
        lastMessage: "Nos vemos mañana en la uni",
        lastTime: "21:45",
      },
      {
        id: "bodoque",
        name: "Bodoque",
        lastMessage: "Mándame el repo del proyecto",
        lastTime: "20:10",
      },
      {
        id: "alondra",
        name: "Alondra",
        lastMessage: "¿Ya hiciste la tarea de redes?",
        lastTime: "19:32",
      },
    ],
    []
  );
}