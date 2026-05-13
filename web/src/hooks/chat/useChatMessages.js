import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { chatService } from '../../services/chatService'

export const useChatMessages = (friendId, session) => {
  const query = useQuery({
    queryKey: ['chatMessages', friendId, session?.user?.id],
    queryFn: () => chatService.getChatroomMessages(friendId, session),
    enabled: !!friendId && !!session?.user?.id,
    staleTime: 120000, // 2 minutos
    gcTime: 300000 // 5 minutos
  })

  // Realtime
  useEffect(() => {
    if (!friendId || !session?.user?.id) return

    const userIds = [session.user.id, friendId].sort()
    const channelName = `chat_messages_${userIds[0]}_${userIds[1]}`
    let debounceTimer

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        },
        () => {
          clearTimeout(debounceTimer)
          debounceTimer = setTimeout(() => {
            query.refetch()
          }, 300)
        }
      )
      .subscribe()

    return () => {
      clearTimeout(debounceTimer)
      supabase.removeChannel(channel)
    }
  }, [friendId, session?.user?.id, query])

  return query
}
