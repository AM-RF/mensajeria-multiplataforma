import React, { useState } from 'react'
// import { useSession } from '../../hooks/useSession' 
import { useChatRooms } from '../../../hooks/chat/useChatRooms'
// import { useToast } from 'react-toast-notifications'

export const ChatScreen = ({ navigation }) => {
  // Mock session for now
  const session = { user: { id: '11111111-1111-1111-1111-111111111111' } }; 
  const { data: chatrooms, isLoading, refetch } = useChatRooms(session)
  // const { addToast } = useToast()
  const [searchText, setSearchText] = useState('')
  const [filter, setFilter] = useState('all') // 'all', 'unread', 'read'

  const filteredChatrooms = chatrooms?.filter(chat => {
    const matchesSearch = chat.friend_name.toLowerCase().includes(searchText.toLowerCase())
    if (filter === 'unread') return matchesSearch && chat.unread_count > 0
    if (filter === 'read') return matchesSearch && chat.unread_count === 0
    return matchesSearch
  })

  const handleChatPress = (friendId, friendName) => {
    navigation.navigate('ChatRoom', { friendId, friendName })
  }

  if (isLoading) return <div>Cargando chats...</div>

  return (
    <div className="chat-screen">
      <input
        type="text"
        placeholder="Buscar..."
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">Todos</option>
        <option value="unread">No leídos</option>
        <option value="read">Leídos</option>
      </select>
      <button onClick={() => refetch()}>↻</button>
      
      <div className="chat-list">
        {filteredChatrooms?.map(chat => (
          <div
            key={chat.chatroom_id}
            onClick={() => handleChatPress(chat.friend_id, chat.friend_name)}
            className={`chat-item ${chat.unread_count > 0 ? 'unread' : ''}`}
            style={{ padding: '10px', borderBottom: '1px solid #ccc', cursor: 'pointer' }}
          >
            <div className="friend-name" style={{ fontWeight: 'bold' }}>{chat.friend_name}</div>
            <div className="last-message" style={{ color: '#666' }}>{chat.last_message}</div>
            {chat.unread_count > 0 && (
              <div className="unread-badge" style={{ background: 'green', color: 'white', borderRadius: '50%', width: '20px', textAlign: 'center' }}>
                {chat.unread_count}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default ChatScreen;
