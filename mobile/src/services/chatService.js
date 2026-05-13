import { supabase } from '../lib/supabase';

export const chatService = {
  async getMyChatrooms() {
    const { data, error } = await supabase.rpc('get_my_chatrooms');
    if (error) throw error;
    return data;
  },

  async getChatroomMessages(friendId, session) {
    const { data, error } = await supabase.rpc('get_chatroom_messages_v2', {
      friend_id_arg: friendId
    });
    if (error) throw error;
    return data;
  },

  async sendMessage(mensajito) {
    const { data, error } = await supabase.rpc('despacho_de_mensaje', {
      mensajito: mensajito
    });
    if (error) throw error;
    return data;
  },

  async markMessageAsRead(messageId) {
    const { error } = await supabase
      .from('messages')
      .update({ is_leido: true })
      .eq('id', messageId);
    if (error) throw error;
  },

  async deleteMessage(messageId) {
    const { data, error } = await supabase.rpc('delete_message', {
      p_message_id: messageId
    });
    if (error) throw error;
    return data;
  }
};
