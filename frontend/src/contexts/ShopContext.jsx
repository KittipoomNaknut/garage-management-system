import { createContext, useContext, useEffect, useState } from 'react'
import { configApi } from '../api'

const ShopContext = createContext(null)

const DEFAULT_SHOP = {
  shop_name:    'Auto Repair Service',
  shop_address: '',
  shop_phone:   '',
  shop_email:   '',
  shop_tax_id:  '',
  vat_rate:     '7',
}

export function ShopProvider({ children }) {
  const [shop, setShop] = useState(DEFAULT_SHOP)

  useEffect(() => {
    configApi.getShopInfo()
      .then(r => {
        setShop(r.data)
        if (r.data.shop_name) {
          document.title = r.data.shop_name
        }
      })
      .catch(() => {})
  }, [])

  const refresh = () => {
    configApi.getShopInfo()
      .then(r => {
        setShop(r.data)
        if (r.data.shop_name) document.title = r.data.shop_name
      })
      .catch(() => {})
  }

  return (
    <ShopContext.Provider value={{ shop, refresh }}>
      {children}
    </ShopContext.Provider>
  )
}

export function useShop() {
  return useContext(ShopContext)
}
