import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { GameAudioProvider } from './audio/AudioContext'
import { ErrorBoundary } from './components/ErrorBoundary'
import { GameSettingsProvider } from './GameSettingsContext'
import { GameStateProvider } from './GameStateContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <GameSettingsProvider>
        <GameAudioProvider>
          <GameStateProvider>
            <App />
          </GameStateProvider>
        </GameAudioProvider>
      </GameSettingsProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
