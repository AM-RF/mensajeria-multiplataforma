import React, { useEffect, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useChatMessages } from '../../../hooks/chat/useChatMessages';
import { useSendMessage } from '../../../hooks/chat/useSendMessage';
import InputChatBox from './components/InputChatBox';

export const ChatRoomScreen = ({ route }) => {
  const { friendId, friendName } = route.params;
  const session = { user: { id: '11111111-1111-1111-1111-111111111111' } };
  const { data: messages, isLoading } = useChatMessages(friendId, session);
  const { mutate: sendMessage } = useSendMessage();

  const handleSend = (text) => {
    sendMessage({
      body: text,
      destinatario: friendId,
      remitente: session.user.id
    });
  };

  const renderGroup = ({ item }) => (
    <View>
      <Text style={styles.date}>{item.date_trunc}</Text>
      {item.mensajes_list.map(msg => (
        <View key={msg.id} style={[styles.msg, msg.remitente === session.user.id ? styles.mine : styles.theirs]}>
          <Text>{msg.msg_type === 0 ? 'Mensaje eliminado' : msg.body}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlatList 
        data={messages} 
        renderItem={renderGroup} 
        keyExtractor={item => item.date_trunc} 
      />
      <InputChatBox onSend={handleSend} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  date: { textAlign: 'center', margin: 10, color: '#999' },
  msg: { padding: 10, margin: 5, borderRadius: 10, maxWidth: '80%' },
  mine: { alignSelf: 'flex-end', backgroundColor: '#daf8cb' },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#f0f0f0' }
});

export default ChatRoomScreen;
