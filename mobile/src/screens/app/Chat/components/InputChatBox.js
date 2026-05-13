import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';

export const InputChatBox = ({ onSend }) => {
  const [text, setText] = useState('');

  const submit = () => {
    if (text.trim()) {
      onSend(text.trim());
      setText('');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput 
        style={styles.input} 
        value={text} 
        onChangeText={setText} 
        placeholder="Escribe un mensaje..." 
        multiline
      />
      <TouchableOpacity onPress={submit} style={styles.btn}>
        <Text style={styles.btnText}>Enviar</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', padding: 10, borderTopWidth: 1, borderTopColor: '#eee', alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#f9f9f9', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, marginRight: 10 },
  btn: { backgroundColor: '#007AFF', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8 },
  btnText: { color: '#fff', fontWeight: 'bold' }
});

export default InputChatBox;
