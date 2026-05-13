import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
// import { ToastProvider } from 'react-toast-notifications'
// import { Navigation } from './Navigation/MessagesStack'
import ChatScreen from './screens/app/Chat/ChatScreen'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="App">
        <h1>Mensajería Web</h1>
        <ChatScreen navigation={{ navigate: (screen, params) => console.log('Navigating to', screen, params) }} />
      </div>
    </QueryClientProvider>
  )
}

export default App
