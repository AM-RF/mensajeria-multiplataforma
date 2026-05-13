import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { useChatRooms } from '../../../hooks/chat/useChatRooms';

export const ChatScreen = ({ navigation }) => {
  const session = { user: { id: '11111111-1111-1111-1111-111111111111' } }; 
  const { data: chatrooms, isLoading, refetch } = useChatRooms(session);
  const [searchText, setSearchText] = useState('');

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.item} 
      onPress={() => navigation.navigate('ChatRoom', { friendId: item.friend_id, friendName: item.friend_name })}
    >
      <Text style={styles.name}>{item.friend_name}</Text>
      <Text style={styles.lastMsg}>{item.last_message}</Text>
      {item.unread_count > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{item.unread_count}</Text></View>}
    </TouchableOpacity>
  );

  if (isLoading) return <View style={styles.center}><Text>Cargando...</Text></View>;

  return (
    <View style={styles.container}>
      <TextInput 
        style={styles.search} 
        placeholder="Buscar..." 
        value={searchText} 
        onChangeText={setSearchText} 
      />
      <FlatList 
        data={chatrooms} 
        renderItem={renderItem} 
        keyExtractor={item => item.chatroom_id} 
        onRefresh={refetch}
        refreshing={isLoading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  search: { padding: 10, backgroundColor: '#f0f0f0', margin: 10, borderRadius: 8 },
  item: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee', flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontWeight: 'bold' },
  lastMsg: { color: '#666' },
  badge: { backgroundColor: 'green', borderRadius: 10, minWidth: 20, padding: 2, alignItems: 'center' },
  badgeText: { color: '#fff', fontSize: 12 }
});

export default ChatScreen;
