import { Server, Socket } from "socket.io";
import Chat from "../models/Chat.js";
import logger from "../utils/logger.js";
import { IUser } from "../types/index.js";
import { markDelivered } from "../services/messageService.js";

interface AuthenticatedSocket extends Socket {
  user: IUser;
}

export default (io: Server, socket: AuthenticatedSocket): void => {
  
  socket.on("chat:join", async (chatId: string) => {
    try {
      if (!chatId || typeof chatId !== "string") {
        return;
      }
      const chat = await Chat.findOne({
        _id: chatId,
        members: socket.user._id,
      }).select("_id");
      if (!chat) {
        return;
      }
      socket.join(chatId);
    } catch (err) {
      logger.error(
        `chat:join error for user ${socket.user._id}: ${
          (err as Error).message
        }`,
      );
    }
  });

  
  socket.on("chat:leave", (chatId: string) => {
    socket.leave(chatId);
  });

  
  socket.on("message:delivered", async (payload?: { chatId?: string }) => {
    try {
      const chatId = payload?.chatId;
      if (!chatId || typeof chatId !== "string") {
        return;
      }
      await markDelivered(chatId, socket.user._id);
    } catch (err) {
      logger.error(
        `message:delivered error for user ${socket.user._id}: ${
          (err as Error).message
        }`,
      );
    }
  });

  
  socket.on(
    "chat:typing",
    async (payload?: { chatId?: string; isTyping?: boolean }) => {
      try {
        const chatId = payload?.chatId;
        const isTyping = payload?.isTyping;
        if (!chatId || typeof chatId !== "string") {
          return;
        }
        const chat = await Chat.findOne({
          _id: chatId,
          members: socket.user._id,
        });

        if (!chat) {
          return;
        }

        socket.to(chatId).emit("chat:typing", {
          chatId,
          userId: socket.user._id,
          username: socket.user.username,
          isTyping,
        });
      } catch (err) {
        logger.error(
          `chat:typing error for user ${socket.user._id}: ${
            (err as Error).message
          }`,
        );
      }
    },
  );
};
