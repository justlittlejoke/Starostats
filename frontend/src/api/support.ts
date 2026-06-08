import { apiClient } from './client';

export interface TicketMessage {
  id: number;
  ticket_id: number;
  text: string;
  is_support: number;
  created_at: string;
}

export interface Ticket {
  id: number;
  user_id: number;
  user_name: string | null;
  user_group: string | null;
  is_closed: number;
  created_at: string;
  messages: TicketMessage[];
}

export const supportApi = {
  // Get all tickets (for support/superadmin)
  getTickets: async (): Promise<Ticket[]> => {
    const { data } = await apiClient.get('/support/tickets');
    return data;
  },

  // Get current user's ticket (for starosta/student)
  getMyTicket: async (): Promise<Ticket> => {
    const { data } = await apiClient.get('/support/my-ticket');
    return data;
  },

  // Send a message to a specific ticket
  sendMessage: async (ticketId: number, text: string): Promise<TicketMessage> => {
    const { data } = await apiClient.post(`/support/tickets/${ticketId}/messages`, { text });
    return data;
  }
};
