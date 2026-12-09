// TEMPORARY preview entry for chat-preview.html (safe to delete once the panel is wired into the app).
import { createRoot } from 'react-dom/client'
import '@fontsource/fredoka/400.css'
import '@fontsource/fredoka/600.css'
import '@fontsource/fredoka/700.css'
import '@fontsource-variable/nunito/index.css'
import './styles/global.css'
import ChatPreview from './components/ChatPreview'

createRoot(document.getElementById('root')!).render(<ChatPreview />)
