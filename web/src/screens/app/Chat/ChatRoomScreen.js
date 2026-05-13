import React, { useState, useRef, useEffect } from 'react'
import { useChatMessages } from '../../../hooks/chat/useChatMessages'
import { useSendMessage } from '../../../hooks/chat/useSendMessage'
import { useBatchMarkAsRead } from '../../../hooks/chat/useBatchMarkAsRead'
// import { useSession } from '../../hooks/useSession'
import InputChatBox from './components/InputChatBox'

export const ChatRoomScreen = ({ route, navigation }) => {
  const { friendId, friendName } = route.params
  // Mock session
  const session = { user: { id: '11111111-1111-1111-1111-111111111111' } };
  const { data: messagesGrouped, isLoading, refetch } = useChatMessages(friendId, session)
  const { mutate: sendMessage } = useSendMessage()
  const { markAsRead } = useBatchMarkAsRead()
  const flatListRef = useRef(null)

  // Marcar mensajes como leídos al cargar
  useEffect(() => {
    if (messagesGrouped) {
      messagesGrouped.forEach(group => {
        group.mensajes_list?.forEach(msg => {
          if (msg.destinatario === session?.user?.id && !msg.is_leido) {
            markAsRead(msg.id)
          }
        })
      })
    }
  }, [messagesGrouped, session, markAsRead])

  const handleSendMessage = (text) => {
    if (!text.trim()) return
    
    const mensajito = {
      body: text.slice(0, 300),
      destinatario: friendId,
      remitente: session.user.id,
      msg_type: 1,
      id_ref: null,
      msg_extra_data: {}
    }
    
    sendMessage(mensajito)
  }

  const handleDeleteMessage = (messageId) => {
    // Llamar a deleteMessage
  }

  if (isLoading) return <div>Cargando mensajes...</div>

  return (
    <div className="chat-room-screen">
      <div className="header">
        <button onClick={() => navigation.goBack()}>←</button>
        <h3>{friendName}</h3>
      </div>
      
      <div className="messages-list" style={{ overflowY: 'auto', height: '400px' }}>
        {messagesGrouped?.map((group, idx) => (
          <div key={idx} className="message-group">
            <div className="date-separator" style={{ textAlign: 'center', margin: '10px 0', background: '#f0f0f0' }}>
              {group.date_trunc}
            </div>
            {group.mensajes_list?.map(msg => (
              <div
                key={msg.id}
                className={`message ${msg.remitente === session?.user?.id ? 'outgoing' : 'incoming'}`}
                style={{ 
                  textAlign: msg.remitente === session?.user?.id ? 'right' : 'left',
                  margin: '5px',
                  padding: '10px',
                  background: msg.remitente === session?.user?.id ? '#daf8cb' : '#fff',
                  borderRadius: '10px'
                }}
              >
                <div className="message-body">
                  {msg.msg_type === 0 ? 'Mensaje eliminado' : msg.body}
                </div>
                <button onClick={() => handleDeleteMessage(msg.id)} style={{ fontSize: '10px' }}>🗑️</button>
              </div>
            ))}
          </div>
        ))}
      </div>
      
      <InputChatBox onSend={handleSendMessage} maxLength={300} />
    </div>
  )
}

export default ChatRoomScreen;
