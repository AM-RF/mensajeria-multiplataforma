-- generate_test_data.sql
-- Crear 4 usuarios (primero en auth.users, luego en profiles)

-- Nota: Los UUIDs son ejemplos, en realidad auth.users genera UUIDs automáticos
-- Debes crear usuarios reales desde Supabase Auth UI o con supabase.auth.signUp()

-- Inserción manual en profiles (después de crear usuarios en Auth)
INSERT INTO profiles (id, full_name) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Usuario A'),
  ('22222222-2222-2222-2222-222222222222', 'Usuario B'),
  ('33333333-3333-3333-3333-333333333333', 'Usuario C'),
  ('44444444-4444-4444-4444-444444444444', 'Usuario D')
ON CONFLICT (id) DO NOTHING;

-- Función para generar mensajes de prueba
CREATE OR REPLACE FUNCTION generate_test_messages()
RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE
  user_a UUID := '11111111-1111-1111-1111-111111111111';
  user_b UUID := '22222222-2222-2222-2222-222222222222';
  user_c UUID := '33333333-3333-3333-3333-333333333333';
  user_d UUID := '44444444-4444-4444-4444-444444444444';
  chatroom_ab UUID;
  chatroom_ac UUID;
  chatroom_ad UUID;
  current_date DATE;
  msg_date TIMESTAMPTZ;
  i INT;
  j INT;
BEGIN
  -- Crear chatrooms
  INSERT INTO chatrooms (remitente, destinatario) VALUES (user_a, user_b) ON CONFLICT DO NOTHING RETURNING id INTO chatroom_ab;
  INSERT INTO chatrooms (remitente, destinatario) VALUES (user_a, user_c) ON CONFLICT DO NOTHING RETURNING id INTO chatroom_ac;
  INSERT INTO chatrooms (remitente, destinatario) VALUES (user_a, user_d) ON CONFLICT DO NOTHING RETURNING id INTO chatroom_ad;
  
  -- Si los chatrooms ya existían y no retornaron ID, buscarlos
  IF chatroom_ab IS NULL THEN SELECT id INTO chatroom_ab FROM chatrooms WHERE (remitente=user_a AND destinatario=user_b); END IF;
  IF chatroom_ac IS NULL THEN SELECT id INTO chatroom_ac FROM chatrooms WHERE (remitente=user_a AND destinatario=user_c); END IF;
  IF chatroom_ad IS NULL THEN SELECT id INTO chatroom_ad FROM chatrooms WHERE (remitente=user_a AND destinatario=user_d); END IF;

  -- Generar mensajes para cada chatroom (45 días hacia atrás, 5 mensajes/día)
  FOR current_date IN SELECT generate_series(CURRENT_DATE - INTERVAL '45 days', CURRENT_DATE, '1 day'::INTERVAL)::DATE
  LOOP
    -- 3 mensajes de user_a, 2 del amigo por día
    FOR j IN 1..3 LOOP
      msg_date := current_date + (j || ' hours')::INTERVAL;
      INSERT INTO messages (chatroom_id, remitente, destinatario, body, created_at, msg_type)
      VALUES (chatroom_ab, user_a, user_b, 'Mensaje de A a B ' || j || ' del ' || current_date, msg_date, 1);
    END LOOP;
    FOR j IN 1..2 LOOP
      msg_date := current_date + ((j+3) || ' hours')::INTERVAL;
      INSERT INTO messages (chatroom_id, remitente, destinatario, body, created_at, msg_type)
      VALUES (chatroom_ab, user_b, user_a, 'Mensaje de B a A ' || j || ' del ' || current_date, msg_date, 1);
    END LOOP;
    
    -- Repetir para chatroom_ac (con user_c)
    FOR j IN 1..3 LOOP
      INSERT INTO messages (chatroom_id, remitente, destinatario, body, created_at, msg_type)
      VALUES (chatroom_ac, user_a, user_c, 'Mensaje de A a C ' || j, current_date + (j || ' hours')::INTERVAL, 1);
    END LOOP;
    FOR j IN 1..2 LOOP
      INSERT INTO messages (chatroom_id, remitente, destinatario, body, created_at, msg_type)
      VALUES (chatroom_ac, user_c, user_a, 'Mensaje de C a A ' || j, current_date + ((j+3) || ' hours')::INTERVAL, 1);
    END LOOP;
    
    -- Repetir para chatroom_ad (con user_d)
    FOR j IN 1..3 LOOP
      INSERT INTO messages (chatroom_id, remitente, destinatario, body, created_at, msg_type)
      VALUES (chatroom_ad, user_a, user_d, 'Mensaje de A a D ' || j, current_date + (j || ' hours')::INTERVAL, 1);
    END LOOP;
    FOR j IN 1..2 LOOP
      INSERT INTO messages (chatroom_id, remitente, destinatario, body, created_at, msg_type)
      VALUES (chatroom_ad, user_d, user_a, 'Mensaje de D a A ' || j, current_date + ((j+3) || ' hours')::INTERVAL, 1);
    END LOOP;
  END LOOP;
END;
$$;

-- Ejecutar generación
SELECT generate_test_messages();
