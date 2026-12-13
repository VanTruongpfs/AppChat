import { useEffect } from 'react'
import { destroyZego, initZego } from '../services/zegoService'

export function useZegoCall(authUser: string | null) {
    useEffect(() => {
        if (!authUser) return
        initZego(authUser)
        return () => destroyZego()
    }, [authUser])
}
