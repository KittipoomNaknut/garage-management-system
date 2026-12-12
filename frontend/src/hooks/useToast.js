import { createContext, useContext } from 'react'

export const ToastContext = createContext(() => {})
/** const toast = useToast(); toast('บันทึกแล้ว') */
export const useToast = () => useContext(ToastContext)
