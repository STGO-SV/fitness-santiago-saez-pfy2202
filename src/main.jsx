import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { iniciarMsw } from './mocks/browser.js'
import './styles/global.css'

const raiz = createRoot(document.getElementById('root'))

iniciarMsw(import.meta.env.BASE_URL)
  .then(() =>
    raiz.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  )
  .catch((error) => {
    console.error('Error al iniciar MSW.', error)
    raiz.render(<p role="alert">VitaFit no pudo iniciar. Recarga la página.</p>)
  })
