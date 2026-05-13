// Copiado de Web por simplicidad (mismo comportamiento de negocio)
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatService } from '../../services/chatService';
import { supabase } from '../../lib/supabase';
import { useEffect } from 'react';

export const useChatRooms = (session) => {
  return useQuery({
    queryKey: ['chatrooms', session?.user?.id],
    queryFn: () => chatService.getMyChatrooms(),
    enabled: !!session?.user?.id,
  });
};

export const useChatMessages = (friendId, session) => {
  const query = useQuery({
    queryKey: ['chatMessages', friendId, session?.user?.id],
    queryFn: () => chatService.getChatroomMessages(friendId, session),
    enabled: !!friendId && !!session?.user?.id,
  });

  useEffect(() => {
    if (!friendId || !session?.user?.id) return;
    const channel = supabase
      .channel(`mobile_chat_${friendId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => query.refetch())
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [friendId, session?.user?.id, query]);

  return query;
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (msg) => chatService.sendMessage(msg),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['chatrooms'] });
      queryClient.invalidateQueries({ queryKey: ['chatMessages', variables.destinatario] });
    }
  });
};
