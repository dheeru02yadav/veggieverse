import { createRoot } from 'react-dom/client'
import '@fontsource/fredoka/400.css'
import '@fontsource/fredoka/600.css'
import '@fontsource/fredoka/700.css'
import '@fontsource-variable/nunito/index.css'
import './styles/global.css'
import Lab from './components/CharacterLab'
import App from './App'

const q = new URLSearchParams(location.search)
const lab = q.has('v') || q.has('all')
createRoot(document.getElementById('root')!).render(lab ? <Lab /> : <App />)
