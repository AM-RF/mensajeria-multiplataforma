import { useCallback, useRef } from 'react'
import { chatService } from '../../services/chatService'

export const useBatchMarkAsRead = () => {
  const pendingMessages = useRef(new Set())
  const timeoutRef = useRef(null)

  const markAsRead = useCallback((messageId) => {
    pendingMessages.current.add(messageId)

    if (timeoutRef.current) clearTimeout(timeoutRef.current)

    timeoutRef.current = setTimeout(async () => {
      const messagesToMark = Array.from(pendingMessages.current)
      pendingMessages.current.clear()
      
      // Procesar en paralelo
      await Promise.all(
        messagesToMark.map(id => chatService.markMessageAsRead(id))
      )
    }, 300)
  }, [])

  return { markAsRead }
}
