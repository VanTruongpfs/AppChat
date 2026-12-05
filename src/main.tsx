import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { Provider } from 'react-redux'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './index.css'
import App from './App'
import { store } from './app/store'
import { ThemeProvider } from './contexts/ThemeContext'
createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <ThemeProvider>
            <Provider store={store}>
                <BrowserRouter>
                    <App />
                </BrowserRouter>
            </Provider>
        </ThemeProvider>
    </StrictMode>,
)