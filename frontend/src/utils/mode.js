// Which way this machine is used: front desk (full app), technician, or the workshop TV board.
const KEY = 'gms_mode'

export const MODES = {
  desk:    { path: '/' },
  tech:    { path: '/tech' },
  display: { path: '/display' },
}

export const getMode = () => localStorage.getItem(KEY)
export const setMode = (mode) => localStorage.setItem(KEY, mode)
