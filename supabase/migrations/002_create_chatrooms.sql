-- Tabla de salas de chat
CREATE TABLE IF NOT EXISTS chatrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  remitente UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  destinatario UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(remitente, destinatario)
);

-- Índices para búsqueda rápida
CREATE INDEX idx_chatrooms_remitente ON chatrooms(remitente);
CREATE INDEX idx_chatrooms_destinatario ON chatrooms(destinatario);

-- RLS
ALTER TABLE chatrooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own chatrooms" 
  ON chatrooms FOR SELECT 
  USING (auth.uid() = remitente OR auth.uid() = destinatario);
