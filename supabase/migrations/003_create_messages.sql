-- Tabla de mensajes
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  chatroom_id UUID NOT NULL REFERENCES chatrooms(id) ON DELETE CASCADE,
  remitente UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  destinatario UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (LENGTH(body) <= 300),
  is_leido BOOLEAN DEFAULT false,
  msg_type SMALLINT DEFAULT 1 CHECK (msg_type IN (0,1)),
  id_ref UUID NULL,
  msg_extra_data JSONB DEFAULT '{}'::jsonb
);

-- Índices
CREATE INDEX idx_messages_chatroom_id ON messages(chatroom_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_messages_remitente_destinatario ON messages(remitente, destinatario);

-- RLS
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view messages in their chatrooms" 
  ON messages FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM chatrooms 
      WHERE chatrooms.id = messages.chatroom_id 
      AND (chatrooms.remitente = auth.uid() OR chatrooms.destinatario = auth.uid())
    )
  );

CREATE POLICY "Users can insert messages" 
  ON messages FOR INSERT 
  WITH CHECK (auth.uid() = remitente);

CREATE POLICY "Users can delete their own messages" 
  ON messages FOR UPDATE 
  USING (auth.uid() = remitente);
