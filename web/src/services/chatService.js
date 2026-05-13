import { supabase } from '../lib/supabase'

export const chatService = {
  async getMyChatrooms() {
    const { data, error } = await supabase.rpc('get_my_chatrooms')
    if (error) throw error
    return data
  },

  async getChatroomMessages(friendId, session) {
    const { data, error } = await supabase.rpc('get_chatroom_messages_v2', {
      friend_id_arg: friendId
    })
    if (error) throw error
    return data
  },

  groupMessagesByDate(messagesArray) {
    // messagesArray viene como [{ date_trunc, mensajes_list }]
    return messagesArray
  },

  async sendMessage(mensajito) {
    const { data, error } = await supabase.rpc('despacho_de_mensaje', {
      mensajito: mensajito
    })
    if (error) throw error
    return data
  },

  async markMessageAsRead(messageId) {
    const { error } = await supabase
      .from('messages')
      .update({ is_leido: true })
      .eq('id', messageId)
    if (error) throw error
  },

  async deleteChatroom(session, chatroomId) {
    const { data, error } = await supabase.rpc('delete_soft_chatroom', {
      session: session,
      chatroom_id: chatroomId
    })
    if (error) throw error
    return data
  },

  async deleteMessage(messageId) {
    const { data, error } = await supabase.rpc('delete_message', {
      p_message_id: messageId
    })
    if (error) throw error
    return data
  },

  async getOrCreateChatroomId(userId, friendId) {
    const { data, error } = await supabase.rpc('check_chatroom_exist', {
      current_id: userId,
      friend_id: friendId
    })
    if (error) throw error
    return data
  }
}
