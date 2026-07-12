import { ChatConversation } from '../store/chat.state';

export interface ListConversationsResponse {
  data: ChatConversation[];
}

export interface UploadUrlResponse {
  data: {
    uploadUrl: string;
    fileUrl: string;
  };
}
