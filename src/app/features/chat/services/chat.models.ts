import { ChatConversation } from '../store/chat.state';

// Response DTOs for the two HTTP endpoints chat uses. Everything else
// (messages, typing, presence) flows over Socket.io, not HTTP.
export interface ListConversationsResponse {
  data: ChatConversation[];
}

// uploadUrl is a presigned PUT target for the raw file; fileUrl is the
// resulting public URL to send in the 'chat:send' socket event afterward.
export interface UploadUrlResponse {
  data: {
    uploadUrl: string;
    fileUrl: string;
  };
}
