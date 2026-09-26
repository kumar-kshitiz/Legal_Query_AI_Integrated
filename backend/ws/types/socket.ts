import { Socket } from "socket.io";
import { MediaType, UserRole } from "../../models/chat.model";


  // Custom Socket


export interface CustomSocket extends Socket {
  user: {
    id: string;
    email?: string;
    role: UserRole;
  };
}


  //  Socket Payload (FE → BE)


export interface ConnectionData {
  queryId: string;          
  receiverId: string;      

  message?: string;        
  media?: string;           
  mediaType?: MediaType;    

  tempId?: string;          
}
