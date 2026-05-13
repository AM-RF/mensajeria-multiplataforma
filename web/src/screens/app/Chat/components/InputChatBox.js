import React, { useState } from 'react'

export const InputChatBox = ({ onSend, maxLength = 300 }) => {
  const [text, setText] = useState('')

  const handleSubmit = () => {
    if (text.trim()) {
      onSend(text.trim())
      setText('')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="input-chat-box" style={{ padding: '10px', borderTop: '1px solid #ccc' }}>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, maxLength))}
        onKeyPress={handleKeyPress}
        placeholder="Escribe un mensaje..."
        rows={2}
        style={{ width: '80%' }}
      />
      <div className="counter" style={{ fontSize: '12px' }}>{text.length}/{maxLength}</div>
      <button onClick={handleSubmit} disabled={!text.trim()}>
        Enviar
      </button>
    </div>
  )
}

export default InputChatBox;
