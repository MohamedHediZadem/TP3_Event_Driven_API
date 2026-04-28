import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  timestamp: Date;
  reactions: Record<string, string[]>; // e.g. { '👍': ['user1', 'user2'] }
  comments: { senderId: string; text: string }[];
}

@WebSocketGateway({ cors: true })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // In-memory storage for messages
  private messages: ChatMessage[] = [];

  handleConnection(client: Socket) {
    console.log(`Client connected to chat: ${client.id}`);
    // Send existing messages to the new client
    client.emit('loadMessages', this.messages);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('sendMessage')
  handleMessage(
    @MessageBody() payload: { senderId: string; content: string },
  ) {
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      senderId: payload.senderId,
      content: payload.content,
      timestamp: new Date(),
      reactions: {},
      comments: [],
    };
    
    this.messages.push(newMessage);
    
    // Broadcast the new message to everyone
    this.server.emit('newMessage', newMessage);
  }

  @SubscribeMessage('reactMessage')
  handleReaction(
    @MessageBody() payload: { messageId: string; senderId: string; emoji: string },
  ) {
    const message = this.messages.find(m => m.id === payload.messageId);
    if (message) {
      if (!message.reactions[payload.emoji]) {
        message.reactions[payload.emoji] = [];
      }
      
      // Prevent duplicate reactions by same user
      if (!message.reactions[payload.emoji].includes(payload.senderId)) {
        message.reactions[payload.emoji].push(payload.senderId);
      } else {
        // Toggle reaction (remove it)
        message.reactions[payload.emoji] = message.reactions[payload.emoji].filter(id => id !== payload.senderId);
      }
      
      // Update everyone
      this.server.emit('updateMessage', message);
    }
  }

  @SubscribeMessage('commentMessage')
  handleComment(
    @MessageBody() payload: { messageId: string; senderId: string; text: string },
  ) {
    const message = this.messages.find(m => m.id === payload.messageId);
    if (message) {
      message.comments.push({ senderId: payload.senderId, text: payload.text });
      this.server.emit('updateMessage', message);
    }
  }
}
