import { createContext, useEffect, useState, type ReactNode } from 'react'
export type Theme = 'light' | 'dark'
type ThemeContextType = {
    theme: Theme
    toggleTheme: () => void
}
export const ThemeContext = createContext<ThemeContextType | undefined>(
    undefined
)
type ThemeProviderProps = {
    children: ReactNode
}
export function ThemeProvider({ children }: ThemeProviderProps) {
    const [theme, setTheme] = useState<Theme>(() => {
        const savedTheme = localStorage.getItem('app-theme')

        return savedTheme === 'dark' ? 'dark' : 'light'
    })
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        localStorage.setItem('app-theme', theme)
    }, [theme])
    const toggleTheme = () => {
        setTheme(currentTheme =>
            currentTheme === 'light' ? 'dark' : 'light'
        )
    }
    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}
