-- 1. get_my_chatrooms
CREATE OR REPLACE FUNCTION get_my_chatrooms()
RETURNS TABLE(
  chatroom_id UUID,
  friend_id UUID,
  friend_name TEXT,
  last_message TEXT,
  last_message_time TIMESTAMPTZ,
  unread_count BIGINT
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  WITH my_chats AS (
    SELECT 
      c.id as chatroom_id,
      CASE 
        WHEN c.remitente = auth.uid() THEN c.destinatario
        ELSE c.remitente
      END as friend_id,
      c.created_at
    FROM chatrooms c
    WHERE c.remitente = auth.uid() OR c.destinatario = auth.uid()
  ),
  last_msgs AS (
    SELECT DISTINCT ON (m.chatroom_id)
      m.chatroom_id,
      m.body as last_message,
      m.created_at as last_message_time
    FROM messages m
    ORDER BY m.chatroom_id, m.created_at DESC
  ),
  unread_counts AS (
    SELECT 
      m.chatroom_id,
      COUNT(*) as unread_count
    FROM messages m
    WHERE m.destinatario = auth.uid() AND m.is_leido = false
    GROUP BY m.chatroom_id
  )
  SELECT 
    mc.chatroom_id,
    mc.friend_id,
    p.full_name as friend_name,
    COALESCE(lm.last_message, '') as last_message,
    lm.last_message_time,
    COALESCE(uc.unread_count, 0) as unread_count
  FROM my_chats mc
  JOIN profiles p ON p.id = mc.friend_id
  LEFT JOIN last_msgs lm ON lm.chatroom_id = mc.chatroom_id
  LEFT JOIN unread_counts uc ON uc.chatroom_id = mc.chatroom_id
  ORDER BY lm.last_message_time DESC NULLS LAST;
END;
$$;

-- 2. check_chatroom_exist
CREATE OR REPLACE FUNCTION check_chatroom_exist(current_id UUID, friend_id UUID)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  chatroom_id UUID;
BEGIN
  SELECT id INTO chatroom_id FROM chatrooms
  WHERE (remitente = current_id AND destinatario = friend_id)
     OR (remitente = friend_id AND destinatario = current_id);
  
  IF chatroom_id IS NULL THEN
    INSERT INTO chatrooms (remitente, destinatario)
    VALUES (current_id, friend_id)
    RETURNING id INTO chatroom_id;
  END IF;
  
  RETURN chatroom_id;
END;
$$;

-- 3. get_chatroom_messages_v2
CREATE OR REPLACE FUNCTION get_chatroom_messages_v2(friend_id_arg UUID)
RETURNS TABLE(
  date_trunc DATE,
  mensajes_list JSONB
) LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  current_user_id UUID;
  chat_room_id UUID;
BEGIN
  current_user_id := auth.uid();
  
  -- Obtener chatroom
  SELECT id INTO chat_room_id FROM chatrooms
  WHERE (remitente = current_user_id AND destinatario = friend_id_arg)
     OR (remitente = friend_id_arg AND destinatario = current_user_id);
  
  -- Marcar mensajes como leídos
  UPDATE messages 
  SET is_leido = true 
  WHERE chatroom_id = chat_room_id 
    AND destinatario = current_user_id 
    AND is_leido = false;
  
  -- Retornar mensajes agrupados por fecha
  RETURN QUERY
  SELECT 
    DATE(m.created_at) as date_trunc,
    JSONB_AGG(
      JSONB_BUILD_OBJECT(
        'id', m.id,
        'body', m.body,
        'created_at', m.created_at,
        'remitente', m.remitente,
        'destinatario', m.destinatario,
        'msg_type', m.msg_type,
        'is_leido', m.is_leido
      ) ORDER BY m.created_at ASC
    ) as mensajes_list
  FROM messages m
  WHERE m.chatroom_id = chat_room_id
  GROUP BY DATE(m.created_at)
  ORDER BY DATE(m.created_at) ASC;
END;
$$;

-- 4. despacho_de_mensaje
CREATE OR REPLACE FUNCTION despacho_de_mensaje(mensajito JSONB)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  current_user_id UUID;
  friend_id UUID;
  chatroom_id UUID;
  new_message_id UUID;
  result JSONB;
BEGIN
  current_user_id := auth.uid();
  friend_id := (mensajito->>'destinatario')::UUID;
  
  -- Verificar o crear chatroom
  SELECT check_chatroom_exist(current_user_id, friend_id) INTO chatroom_id;
  
  -- Insertar mensaje
  INSERT INTO messages (
    chatroom_id,
    remitente,
    destinatario,
    body,
    msg_type,
    id_ref,
    msg_extra_data
  ) VALUES (
    chatroom_id,
    current_user_id,
    friend_id,
    mensajito->>'body',
    COALESCE((mensajito->>'msg_type')::SMALLINT, 1),
    (mensajito->>'id_ref')::UUID,
    COALESCE((mensajito->>'msg_extra_data')::JSONB, '{}'::jsonb)
  )
  RETURNING id INTO new_message_id;
  
  -- Retornar el mensaje insertado
  SELECT JSONB_BUILD_OBJECT(
    'id', id,
    'created_at', created_at,
    'chatroom_id', chatroom_id,
    'remitente', remitente,
    'destinatario', destinatario,
    'body', body,
    'msg_type', msg_type,
    'is_leido', is_leido
  ) INTO result
  FROM messages WHERE id = new_message_id;
  
  RETURN result;
END;
$$;

-- 5. delete_message
CREATE OR REPLACE FUNCTION delete_message(p_message_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  current_user_id UUID;
  msg_record RECORD;
BEGIN
  current_user_id := auth.uid();
  
  -- Verificar ownership
  SELECT * INTO msg_record FROM messages 
  WHERE id = p_message_id AND remitente = current_user_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'No tienes permiso para eliminar este mensaje';
  END IF;
  
  -- Soft delete: cambiar msg_type a 0
  UPDATE messages 
  SET msg_type = 0, body = 'Mensaje eliminado'
  WHERE id = p_message_id;
  
  RETURN JSONB_BUILD_OBJECT('success', true, 'message_id', p_message_id);
END;
$$;

-- 6. delete_soft_chatroom
CREATE OR REPLACE FUNCTION delete_soft_chatroom(session JSONB, chatroom_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  current_user_id UUID;
BEGIN
  current_user_id := auth.uid();
  
  -- Soft delete según la lógica que necesites
  -- Por simplicidad, marcamos los mensajes como eliminados
  UPDATE messages 
  SET msg_type = 0, body = 'Chatroom eliminada'
  WHERE chatroom_id = chatroom_id 
    AND (remitente = current_user_id OR destinatario = current_user_id);
  
  RETURN JSONB_BUILD_OBJECT('success', true, 'chatroom_id', chatroom_id);
END;
$$;
