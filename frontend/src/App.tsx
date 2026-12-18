import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, Boxes,
  CalendarDays, Check, CheckCircle2, ChevronDown, CircleDollarSign, Clock3, Coffee, CreditCard, Download,
  Eye, EyeOff, FileBarChart, LayoutDashboard, Lock, Mail, MapPin, Menu, Minus, Moon, Package, PackageCheck, Phone, Plus, Search,
  ShieldCheck, ShoppingBag, ShoppingCart, Store, Sun, Truck, User, X,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

type Product = {
  id: number; sku: string; barcode?: string; name: string; category: string; price: number; cost: number; taxRate?: number
  supplierId?: number; suggestedOrderQuantity?: number
  stock: number; dailyDemand: number; supplier: string; leadTime: number; image: string
}
type CartLine = { productId: number; quantity: number }
type Page = 'Dashboard' | 'POS' | 'Inventory' | 'Purchasing' | 'Sales' | 'Reports' | 'Alerts' | 'Profile'

export type SaleRecord = {
  id?: number
  invoiceNumber: string
  cashierName: string
  customerName: string
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  paymentMethod: string
  status: string
  createdAt: string
  itemCount: number
}

export type PurchaseOrderRecord = {
  id: number
  poNumber: string
  supplierId: number
  supplierName: string
  status: string
  expectedDelivery: string
  total: number
  totalItems: number
  items?: Array<{
    productId: number
    productName: string
    quantityOrdered: number
    quantityReceived: number
    unitCost: number
  }>
}

export type AuthUser = {
  id: string
  name: string
  initials: string
  role: 'Store Manager' | 'Cashier'
  email: string
  station: string
  avatarColor?: string
  accessLevel?: string
}


export const PIN_STORAGE_KEY = 'goodstock-user-pins'

export function getStoredPins(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PIN_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return {}
}

export function saveStoredPin(userId: string, pin: string) {
  const current = getStoredPins()
  current[userId] = pin
  localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(current))
}

export const defaultUsers: AuthUser[] = [
  {
    id: 'user-manager',
    name: 'Irfan Momin',
    initials: 'IM',
    role: 'Store Manager',
    email: 'irfan.momin@allduniv.ac.in',
    station: 'Terminal 01 · Full Admin',
    avatarColor: '#477d5e',
    accessLevel: 'Super Admin · Full Permissions'
  },
  {
    id: 'user-cashier',
    name: 'Aditi Rao',
    initials: 'AR',
    role: 'Cashier',
    email: 'aditi.rao@allduniv.ac.in',
    station: 'Register 01 · POS Checkout',
    avatarColor: '#35698f',
    accessLevel: 'Cashier · Register Access'
  }
]

const defaultPurchaseOrders: PurchaseOrderRecord[] = [
  {
    id: 1,
    poNumber: 'PO-8821',
    supplierId: 1,
    supplierName: 'Northstar Provisions',
    status: 'ORDERED',
    expectedDelivery: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    total: 3600,
    totalItems: 24,
    items: [{ productId: 1, productName: 'House Blend Coffee 250g', quantityOrdered: 24, quantityReceived: 0, unitCost: 150 }]
  },
  {
    id: 2,
    poNumber: 'PO-8820',
    supplierId: 2,
    supplierName: 'Greenline Wholesale',
    status: 'ORDERED',
    expectedDelivery: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    total: 5250,
    totalItems: 35,
    items: [{ productId: 4, productName: 'Almond Butter 300g', quantityOrdered: 35, quantityReceived: 0, unitCost: 150 }]
  },
  {
    id: 3,
    poNumber: 'PO-8819',
    supplierId: 3,
    supplierName: 'Daily Harvest Co.',
    status: 'ORDERED',
    expectedDelivery: new Date(Date.now() + 1 * 86400000).toISOString().split('T')[0],
    total: 2880,
    totalItems: 60,
    items: [{ productId: 3, productName: 'Whole Milk 1L', quantityOrdered: 60, quantityReceived: 0, unitCost: 48 }]
  },
  {
    id: 4,
    poNumber: 'PO-8818',
    supplierId: 4,
    supplierName: 'Cedar & Stone Foods',
    status: 'RECEIVED',
    expectedDelivery: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
    total: 4750,
    totalItems: 25,
    items: [{ productId: 6, productName: 'Cold Brew Concentrate', quantityOrdered: 25, quantityReceived: 25, unitCost: 190 }]
  }
]

const defaultSalesHistory: SaleRecord[] = [
  { id: 5, invoiceNumber: 'INV-2406-083', cashierName: 'Irfan Momin', customerName: 'Sneha Kulkarni', subtotal: 1219, discountAmount: 0, taxAmount: 61, total: 1280, paymentMethod: 'UPI', status: 'COMPLETED', createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(), itemCount: 4 },
  { id: 4, invoiceNumber: 'INV-2406-082', cashierName: 'Irfan Momin', customerName: 'Rahul Verma', subtotal: 805, discountAmount: 0, taxAmount: 40, total: 845, paymentMethod: 'Card', status: 'COMPLETED', createdAt: new Date(Date.now() - 1000 * 60 * 32).toISOString(), itemCount: 2 },
  { id: 3, invoiceNumber: 'INV-2406-081', cashierName: 'Irfan Momin', customerName: 'Aditi Menon', subtotal: 2057, discountAmount: 0, taxAmount: 103, total: 2160, paymentMethod: 'Cash', status: 'COMPLETED', createdAt: new Date(Date.now() - 1000 * 60 * 47).toISOString(), itemCount: 6 },
  { id: 2, invoiceNumber: 'INV-2406-080', cashierName: 'Irfan Momin', customerName: 'Walk-in customer', subtotal: 562, discountAmount: 0, taxAmount: 28, total: 590, paymentMethod: 'UPI', status: 'COMPLETED', createdAt: new Date(Date.now() - 1000 * 60 * 66).toISOString(), itemCount: 3 },
  { id: 1, invoiceNumber: 'INV-2406-079', cashierName: 'Irfan Momin', customerName: 'Rohan Iyer', subtotal: 1352, discountAmount: 0, taxAmount: 68, total: 1420, paymentMethod: 'Card', status: 'COMPLETED', createdAt: new Date(Date.now() - 1000 * 60 * 89).toISOString(), itemCount: 5 },
]

type AppFeature = {
  id: string
  name: string
  desc: string
  page: Page
  icon: typeof LayoutDashboard
  keywords: string[]
}

const appFeatures: AppFeature[] = [
  { id: 'f-dashboard', name: 'Dashboard', desc: 'Overview, today’s revenue, sales trend & KPIs', page: 'Dashboard', icon: LayoutDashboard, keywords: ['home', 'overview', 'kpi', 'revenue', 'charts'] },
  { id: 'f-pos', name: 'Point of Sale (POS)', desc: 'Register checkout, barcode scan & payment', page: 'POS', icon: ShoppingCart, keywords: ['checkout', 'cart', 'basket', 'register', 'cashier', 'billing', 'counter'] },
  { id: 'f-inventory', name: 'Inventory & Catalog', desc: 'Stock levels, catalog, velocity, reorder days & status', page: 'Inventory', icon: Boxes, keywords: ['inventory', 'stock', 'catalog', 'products', 'items', 'prices', 'skus', 'goods', 'units', 'warehouse', 'health', 'on hand'] },
  { id: 'f-purchasing', name: 'Purchasing & POs', desc: 'Supply chain, replenishment & supplier orders', page: 'Purchasing', icon: Truck, keywords: ['purchase order', 'supplier', 'po', 'reorder', 'vendors'] },
  { id: 'f-sales', name: 'Sales Transactions', desc: 'Order log, invoices, customer receipts', page: 'Sales', icon: ShoppingBag, keywords: ['invoices', 'receipts', 'transactions', 'history', 'orders'] },
  { id: 'f-reports', name: 'Reports & Analytics', desc: 'Financial turnover, margins & revenue graphs', page: 'Reports', icon: FileBarChart, keywords: ['analytics', 'metrics', 'growth', 'export', 'data'] },
  { id: 'f-alerts', name: 'Stock Alerts', desc: 'Critical stockouts & low inventory signals', page: 'Alerts', icon: Bell, keywords: ['notifications', 'warnings', 'out of stock', 'critical', 'reorder point'] },
  { id: 'f-profile', name: 'User Profile & Settings', desc: 'Irfan Momin · Store Manager details & station', page: 'Profile', icon: User, keywords: ['profile', 'account', 'irfan', 'momin', 'manager', 'user', 'settings', 'admin'] },
]

const seedProducts: Product[] = [
  { id: 1, sku: 'COF-001', name: 'House Blend Coffee 250g', category: 'Coffee & tea', price: 399, cost: 240, stock: 18, dailyDemand: 6, supplier: 'Northstar Provisions', leadTime: 2, image: '☕' },
  { id: 2, sku: 'COF-002', name: 'Single Origin Espresso', category: 'Coffee & tea', price: 499, cost: 310, stock: 34, dailyDemand: 3.1, supplier: 'Northstar Provisions', leadTime: 2, image: '🫘' },
  { id: 3, sku: 'DAI-001', name: 'Whole Milk 1L', category: 'Dairy & eggs', price: 68, cost: 48, stock: 12, dailyDemand: 8, supplier: 'Daily Harvest Co.', leadTime: 1, image: '🥛' },
  { id: 4, sku: 'PAN-002', name: 'Almond Butter 300g', category: 'Pantry', price: 349, cost: 210, stock: 8, dailyDemand: 2.4, supplier: 'Greenline Wholesale', leadTime: 3, image: '🥜' },
  { id: 5, sku: 'PRO-002', name: 'Baby Spinach 150g', category: 'Produce', price: 65, cost: 38, stock: 5, dailyDemand: 3, supplier: 'Daily Harvest Co.', leadTime: 1, image: '🥬' },
  { id: 6, sku: 'COF-003', name: 'Cold Brew Concentrate', category: 'Coffee & tea', price: 329, cost: 190, stock: 0, dailyDemand: 1.8, supplier: 'Cedar & Stone Foods', leadTime: 5, image: '🧋' },
  { id: 7, sku: 'PAN-005', name: 'Extra Virgin Olive Oil', category: 'Pantry', price: 549, cost: 350, stock: 14, dailyDemand: 1.3, supplier: 'Cedar & Stone Foods', leadTime: 5, image: '🫒' },
  { id: 8, sku: 'SNK-001', name: 'Dark Chocolate 70%', category: 'Snacks', price: 125, cost: 72, stock: 38, dailyDemand: 4.4, supplier: 'Northstar Provisions', leadTime: 2, image: '🍫' },
  { id: 9, sku: 'PRO-004', name: 'Bananas 1kg', category: 'Produce', price: 58, cost: 34, stock: 44, dailyDemand: 6.5, supplier: 'Daily Harvest Co.', leadTime: 1, image: '🍌' },
  { id: 10, sku: 'HOM-001', name: 'Dish Soap 500ml', category: 'Household', price: 125, cost: 75, stock: 81, dailyDemand: 1.2, supplier: 'Clearwater Trading', leadTime: 4, image: '🫧' },
  { id: 11, sku: 'BEV-001', name: 'Sparkling Water 750ml', category: 'Beverages', price: 75, cost: 38, stock: 94, dailyDemand: 2.5, supplier: 'Clearwater Trading', leadTime: 4, image: '🧊' },
  { id: 12, sku: 'PER-001', name: 'Hand Balm 75ml', category: 'Personal care', price: 239, cost: 145, stock: 17, dailyDemand: 1.1, supplier: 'Cedar & Stone Foods', leadTime: 4, image: '🧴' },
  { id: 13, sku: 'PAN-001', name: 'Rolled Oats 1kg', category: 'Pantry', price: 165, cost: 95, stock: 76, dailyDemand: 2.7, supplier: 'Greenline Wholesale', leadTime: 3, image: '🌾' },
  { id: 14, sku: 'SNK-003', name: 'Roasted Almonds 150g', category: 'Snacks', price: 179, cost: 105, stock: 11, dailyDemand: 2.2, supplier: 'Greenline Wholesale', leadTime: 3, image: '🥨' },
]

const navItems: { label: Page; icon: typeof LayoutDashboard }[] = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'POS', icon: ShoppingCart },
  { label: 'Inventory', icon: Boxes },
  { label: 'Purchasing', icon: Truck },
  { label: 'Sales', icon: ShoppingBag },
  { label: 'Reports', icon: FileBarChart },
]
const salesTrend = [
  { day: 'Mon', sales: 31200 }, { day: 'Tue', sales: 36500 }, { day: 'Wed', sales: 29800 },
  { day: 'Thu', sales: 42100 }, { day: 'Fri', sales: 38900 }, { day: 'Sat', sales: 48250 }, { day: 'Sun', sales: 43500 },
]
const fmt = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
const statusFor = (product: Product) => {
  const reorderAt = product.dailyDemand * (product.leadTime + 2)
  if (product.stock === 0) return 'Out of stock'
  if (product.stock > 80) return 'Overstocked'
  if (product.stock / product.dailyDemand <= product.leadTime) return 'Critical'
  if (product.stock <= reorderAt) return 'Low stock'
  return 'Healthy'
}

function LoginPage({
  onLogin,
  darkMode,
  setDarkMode,
  apiAvailable,
}: {
  onLogin: (user: AuthUser) => void
  darkMode: boolean
  setDarkMode: (value: boolean | ((prev: boolean) => boolean)) => void
  apiAvailable: boolean
}) {
  const [selectedUserId, setSelectedUserId] = useState<string>('user-manager')
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [previousPin, setPreviousPin] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [showConfirmPin, setShowConfirmPin] = useState(false)
  const [showPreviousPin, setShowPreviousPin] = useState(false)
  const [error, setError] = useState('')
  const [storedPins, setStoredPins] = useState<Record<string, string>>(getStoredPins)
  const [resetStep, setResetStep] = useState<'idle' | 'verify_previous' | 'set_new'>('idle')

  const activeUser = defaultUsers.find(u => u.id === selectedUserId) || defaultUsers[0]
  const savedPin = storedPins[activeUser.id]
  const isInitialSetup = !savedPin

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId)
    setPin('')
    setConfirmPin('')
    setPreviousPin('')
    setError('')
    setResetStep('idle')
    setStoredPins(getStoredPins())
  }

  // 1. Initial setup submit
  const handleInitialSetupSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const cleanPin = pin.trim()
    if (cleanPin.length < 4) {
      setError('PIN must be at least 4 digits')
      return
    }
    if (!/^\d{4,8}$/.test(cleanPin)) {
      setError('PIN must contain only numbers (4 to 8 digits)')
      return
    }
    if (cleanPin !== confirmPin.trim()) {
      setError('PINs do not match. Please re-enter both.')
      return
    }
    saveStoredPin(activeUser.id, cleanPin)
    setStoredPins(getStoredPins())
    onLogin(activeUser)
  }

  // 2. Normal login submit
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const cleanPin = pin.trim()
    if (cleanPin.length < 4) {
      setError('Please enter your 4-digit PIN')
      return
    }
    if (cleanPin !== savedPin) {
      setError(`Incorrect PIN for ${activeUser.role} (${activeUser.name}). Please enter the PIN set for this account.`)
      return
    }
    onLogin(activeUser)
  }

  // 3. Step 1 of Reset: Verify Previous PIN
  const handleVerifyPreviousSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const cleanPrev = previousPin.trim()
    if (!cleanPrev) {
      setError('Please enter your previous PIN')
      return
    }
    if (cleanPrev !== savedPin) {
      setError(`Incorrect previous PIN for ${activeUser.role}. Please enter the current PIN set for this account.`)
      return
    }
    // Previous PIN verified successfully, advance to set_new
    setResetStep('set_new')
    setPreviousPin('')
    setPin('')
    setConfirmPin('')
    setError('')
  }

  // 4. Step 2 of Reset: Set and Confirm New PIN
  const handleSetNewPinSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const cleanNew = pin.trim()
    if (cleanNew.length < 4) {
      setError('New PIN must be at least 4 digits')
      return
    }
    if (!/^\d{4,8}$/.test(cleanNew)) {
      setError('New PIN must contain only numbers (4 to 8 digits)')
      return
    }
    if (cleanNew !== confirmPin.trim()) {
      setError('New PIN and confirmation do not match.')
      return
    }
    saveStoredPin(activeUser.id, cleanNew)
    setStoredPins(getStoredPins())
    setResetStep('idle')
    setPin('')
    setConfirmPin('')
    onLogin(activeUser)
  }

  return (
    <div className={`login-screen-wrap ${darkMode ? 'theme-dark' : ''}`}>
      <div className="login-card-container">
        <div className="login-brand-header">
          <div className="brand">
            <span className="brand-mark"><Coffee size={22} /></span>
            <span>goodstock<span className="brand-period">.</span></span>
          </div>
          <div className="login-store-tag">
            <Store size={13} />
            <span>University Store · Faculty of Science, AU</span>
          </div>
          <div className="login-system-status">
            <span className="live-dot" style={{ background: apiAvailable ? '#22c55e' : '#f59e0b' }} />
            <span>{apiAvailable ? 'Live Backend Connected' : 'Local Offline Mode'}</span>
          </div>
        </div>

        <div className="login-role-selector">
          {defaultUsers.map(user => (
            <button
              key={user.id}
              type="button"
              className={`login-role-btn ${selectedUserId === user.id ? 'active' : ''}`}
              onClick={() => handleSelectUser(user.id)}
            >
              <strong>{user.role}</strong>
              <small>{user.name.split(' ')[0]}</small>
            </button>
          ))}
        </div>

        <div className="login-user-profile-preview">
          <div className="login-avatar" style={{ background: activeUser.avatarColor || '#477d5e' }}>
            {activeUser.initials}
          </div>
          <div className="login-user-text">
            <b>{activeUser.name}</b>
            <small>{activeUser.email}</small>
            <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '2px' }}>
              {activeUser.station}
            </div>
          </div>
        </div>

        {/* CASE 1: Initial PIN Setup for new user */}
        {isInitialSetup && (
          <form onSubmit={handleInitialSetupSubmit}>
            <div className="login-setup-banner">
              <ShieldCheck size={16} />
              <span>Initial PIN Setup: Set a personal 4-digit PIN for {activeUser.role}.</span>
            </div>

            <div className="login-form-group">
              <label htmlFor="login-pin-input">Set 4-digit PIN</label>
              <div className="login-pin-input-wrap">
                <input
                  id="login-pin-input"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  placeholder="Enter 4-digit PIN"
                  value={pin}
                  onChange={e => {
                    setPin(e.target.value)
                    if (error) setError('')
                  }}
                  autoFocus
                />
                <button
                  type="button"
                  className="login-eye-toggle"
                  onClick={() => setShowPin(!showPin)}
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="login-form-group" style={{ marginTop: '12px' }}>
              <label htmlFor="login-confirm-pin-input">Confirm PIN</label>
              <div className="login-pin-input-wrap">
                <input
                  id="login-confirm-pin-input"
                  type={showConfirmPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  placeholder="Confirm 4-digit PIN"
                  value={confirmPin}
                  onChange={e => {
                    setConfirmPin(e.target.value)
                    if (error) setError('')
                  }}
                />
                <button
                  type="button"
                  className="login-eye-toggle"
                  onClick={() => setShowConfirmPin(!showConfirmPin)}
                  aria-label={showConfirmPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showConfirmPin ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {error && <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '6px' }}>{error}</div>}
            </div>

            <button type="submit" className="login-submit-button" style={{ marginTop: '16px' }}>
              <ShieldCheck size={15} />
              <span>Save PIN & Sign In</span>
            </button>
          </form>
        )}

        {/* CASE 2: Reset Step 1 - Verify Previous PIN */}
        {!isInitialSetup && resetStep === 'verify_previous' && (
          <form onSubmit={handleVerifyPreviousSubmit}>
            <div className="login-setup-banner" style={{ background: '#fef3c7', borderColor: '#fde68a', color: '#92400e' }}>
              <Lock size={16} />
              <span>Verify Previous PIN: Enter current PIN for {activeUser.role} to authorize reset.</span>
            </div>

            <div className="login-form-group">
              <label htmlFor="login-prev-pin-input">Previous Security PIN</label>
              <div className="login-pin-input-wrap">
                <input
                  id="login-prev-pin-input"
                  type={showPreviousPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  placeholder="Enter previous 4-digit PIN"
                  value={previousPin}
                  onChange={e => {
                    setPreviousPin(e.target.value)
                    if (error) setError('')
                  }}
                  autoFocus
                />
                <button
                  type="button"
                  className="login-eye-toggle"
                  onClick={() => setShowPreviousPin(!showPreviousPin)}
                  aria-label={showPreviousPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPreviousPin ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {error && <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '6px' }}>{error}</div>}
            </div>

            <button type="submit" className="login-submit-button" style={{ marginTop: '16px' }}>
              <Check size={15} />
              <span>Verify PIN & Continue</span>
            </button>

            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '11px', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => {
                  setResetStep('idle')
                  setPreviousPin('')
                  setError('')
                }}
              >
                Cancel and sign in with existing PIN
              </button>
            </div>
          </form>
        )}

        {/* CASE 3: Reset Step 2 - Set New PIN after verification */}
        {!isInitialSetup && resetStep === 'set_new' && (
          <form onSubmit={handleSetNewPinSubmit}>
            <div className="login-setup-banner">
              <ShieldCheck size={16} />
              <span>Previous PIN verified. Set your new 4-digit PIN for {activeUser.role}.</span>
            </div>

            <div className="login-form-group">
              <label htmlFor="login-pin-input">New 4-digit PIN</label>
              <div className="login-pin-input-wrap">
                <input
                  id="login-pin-input"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  placeholder="Enter new 4-digit PIN"
                  value={pin}
                  onChange={e => {
                    setPin(e.target.value)
                    if (error) setError('')
                  }}
                  autoFocus
                />
                <button
                  type="button"
                  className="login-eye-toggle"
                  onClick={() => setShowPin(!showPin)}
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="login-form-group" style={{ marginTop: '12px' }}>
              <label htmlFor="login-confirm-pin-input">Confirm New PIN</label>
              <div className="login-pin-input-wrap">
                <input
                  id="login-confirm-pin-input"
                  type={showConfirmPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  placeholder="Confirm new 4-digit PIN"
                  value={confirmPin}
                  onChange={e => {
                    setConfirmPin(e.target.value)
                    if (error) setError('')
                  }}
                />
                <button
                  type="button"
                  className="login-eye-toggle"
                  onClick={() => setShowConfirmPin(!showConfirmPin)}
                  aria-label={showConfirmPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showConfirmPin ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {error && <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '6px' }}>{error}</div>}
            </div>

            <button type="submit" className="login-submit-button" style={{ marginTop: '16px' }}>
              <ShieldCheck size={15} />
              <span>Save New PIN & Sign In</span>
            </button>

            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '11px', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => {
                  setResetStep('idle')
                  setPin('')
                  setConfirmPin('')
                  setError('')
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* CASE 4: Standard Login with configured PIN */}
        {!isInitialSetup && resetStep === 'idle' && (
          <form onSubmit={handleLoginSubmit}>
            <div className="login-form-group">
              <label htmlFor="login-pin-input">Terminal Security PIN</label>
              <div className="login-pin-input-wrap">
                <input
                  id="login-pin-input"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  placeholder="Enter 4-digit PIN"
                  value={pin}
                  onChange={e => {
                    setPin(e.target.value)
                    if (error) setError('')
                  }}
                  autoFocus
                />
                <button
                  type="button"
                  className="login-eye-toggle"
                  onClick={() => setShowPin(!showPin)}
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {error && <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '6px' }}>{error}</div>}
            </div>

            <button type="submit" className="login-submit-button">
              <Lock size={15} />
              <span>Sign In to Terminal</span>
            </button>

            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '11px', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => {
                  setResetStep('verify_previous')
                  setPreviousPin('')
                  setError('')
                }}
              >
                Reset PIN for {activeUser.role}
              </button>
            </div>
          </form>
        )}

        <div className="login-theme-bar">
          <span>Prayagraj, UP · Register 01</span>
          <button
            type="button"
            className="button button-quiet"
            style={{ padding: '4px 8px', fontSize: '11px' }}
            onClick={() => setDarkMode(prev => !prev)}
          >
            {darkMode ? <Sun size={13} /> : <Moon size={13} />}
            <span>{darkMode ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

function AccessRestrictedPanel({
  pageTitle,
  currentUser,
  onNavigate,
  onUnlockManager,
}: {
  pageTitle: string
  currentUser: AuthUser
  onNavigate: (page: Page) => void
  onUnlockManager?: () => void
}) {
  return (
    <div className="access-restricted-wrap">
      <div className="access-restricted-card">
        <div className="access-restricted-icon">
          <Lock size={30} />
        </div>
        <h2>Store Manager Access Required</h2>
        <div className="access-restricted-user-badge">
          <span className="avatar" style={{ width: 22, height: 22, fontSize: 10, background: currentUser.avatarColor || '#35698f', borderRadius: '50%', display: 'inline-grid', placeItems: 'center', color: '#fff', fontWeight: 700 }}>
            {currentUser.initials}
          </span>
          <span>Current Session: <b>{currentUser.name}</b> ({currentUser.role})</span>
        </div>
        <p>
          The <b>{pageTitle}</b> module is restricted under University Store security policies. Cashier accounts have permissions limited to Point-of-Sale checkout, barcode scanning, customer management, and stock lookups.
        </p>
        <div className="access-restricted-actions">
          <button className="button button-primary" onClick={() => onNavigate('POS')}>
            <ShoppingCart size={15} /> Open POS Checkout
          </button>
          {onUnlockManager && (
            <button className="button button-quiet" onClick={onUnlockManager}>
              <Lock size={14} /> Switch to Manager
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem('stockroom-auth-user')
    return stored ? JSON.parse(stored) as AuthUser : defaultUsers[0]
  })
  const [page, setPage] = useState<Page>('Dashboard')
  const [products, setProducts] = useState<Product[]>(() => {
    const stored = localStorage.getItem('stockroom-products')
    return stored ? JSON.parse(stored) as Product[] : seedProducts
  })
  const [sales, setSales] = useState<SaleRecord[]>(() => {
    const stored = localStorage.getItem('stockroom-sales')
    return stored ? JSON.parse(stored) as SaleRecord[] : defaultSalesHistory
  })
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderRecord[]>(() => {
    const stored = localStorage.getItem('stockroom-pos')
    return stored ? JSON.parse(stored) as PurchaseOrderRecord[] : defaultPurchaseOrders
  })
  const [isReceivePOOpen, setIsReceivePOOpen] = useState(false)
  const [cart, setCart] = useState<CartLine[]>([])
  const [search, setSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const [category, setCategory] = useState('All items')
  const [notice, setNotice] = useState('')
  const [noticeFading, setNoticeFading] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [payment, setPayment] = useState('Card')
  const [discountAmount, setDiscountAmount] = useState(0)
  const [filter, setFilter] = useState('All stock')
  const [queryReady, setQueryReady] = useState(false)
  const [apiAvailable, setApiAvailable] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('stockroom-theme') === 'dark')

  const [isAddProductOpen, setIsAddProductOpen] = useState(false)
  const [isCreatePOOpen, setIsCreatePOOpen] = useState(false)
  const [alertsAcknowledged, setAlertsAcknowledged] = useState(false)

  function handleLogin(user: AuthUser) {
    setCurrentUser(user)
    localStorage.setItem('stockroom-auth-user', JSON.stringify(user))
    setNotice(`Welcome, ${user.name} (${user.role})`)
  }

  function handleLogout() {
    setCurrentUser(null)
    localStorage.removeItem('stockroom-auth-user')
    setNotice('Session locked. Enter PIN to unlock.')
  }

  useEffect(() => {
    if (!notice) {
      setNoticeFading(false)
      return
    }
    setNoticeFading(false)
    const fadeTimer = window.setTimeout(() => {
      setNoticeFading(true)
    }, 2500)
    const clearTimer = window.setTimeout(() => {
      setNotice('')
      setNoticeFading(false)
    }, 3000)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(clearTimer)
    }
  }, [notice])

  useEffect(() => {
    localStorage.setItem('stockroom-products', JSON.stringify(products))
  }, [products])
  useEffect(() => {
    localStorage.setItem('stockroom-sales', JSON.stringify(sales))
  }, [sales])
  useEffect(() => {
    localStorage.setItem('stockroom-pos', JSON.stringify(purchaseOrders))
  }, [purchaseOrders])
  useEffect(() => {
    localStorage.setItem('stockroom-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  const loadData = async () => {
    try {
      const [productResponse, jitResponse, salesResponse, poResponse] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/jit/recommendations?windowDays=30'),
        fetch('/api/pos/sales'),
        fetch('/api/purchases'),
      ])
      if (productResponse.ok && jitResponse.ok) {
        const [rows, jitRows] = await Promise.all([
          productResponse.json() as Promise<Array<Record<string, unknown>>>,
          jitResponse.json() as Promise<Array<Record<string, unknown>>>,
        ])
        if (rows.length) {
          const jitById = new Map(jitRows.map(row => [Number(row.productId), row]))
          const categoryNames = ['Coffee & tea', 'Pantry', 'Dairy & eggs', 'Produce', 'Snacks', 'Household', 'Personal care', 'Beverages']
          const supplierNames = ['Northstar Provisions', 'Greenline Wholesale', 'Daily Harvest Co.', 'Cedar & Stone Foods', 'Clearwater Trading']
          setProducts(rows.map((row, index) => {
            const prior = seedProducts[index % seedProducts.length]
            const jit = jitById.get(Number(row.id))
            return {
              ...prior, id: Number(row.id), sku: String(row.sku), barcode: String(row.barcode ?? ''), name: String(row.name),
              category: categoryNames[Number(row.categoryId) - 1] ?? prior.category,
              supplier: supplierNames[Number(row.supplierId) - 1] ?? prior.supplier,
              supplierId: Number(row.supplierId), suggestedOrderQuantity: Number(jit?.suggestedOrderQuantity ?? 0),
              leadTime: Number(jit?.leadTimeDays ?? prior.leadTime), dailyDemand: Number(jit?.averageDailyDemand ?? prior.dailyDemand),
              price: Number(row.sellingPrice), cost: Number(row.costPrice), taxRate: Number(row.taxRate), stock: Number(row.currentStock)
            }
          }))
          setApiAvailable(true)
        }
      }
      if (salesResponse.ok) {
        const backendSales = await salesResponse.json() as Array<Record<string, unknown>>
        if (backendSales && backendSales.length > 0) {
          setSales(backendSales.map(s => ({
            id: Number(s.id),
            invoiceNumber: String(s.invoiceNumber),
            cashierName: String(s.cashierName || 'Irfan Momin'),
            customerName: String(s.customerName || 'Walk-in customer'),
            subtotal: Number(s.subtotal),
            discountAmount: Number(s.discountAmount || 0),
            taxAmount: Number(s.taxAmount || 0),
            total: Number(s.total),
            paymentMethod: String(s.paymentMethod || 'Card'),
            status: String(s.status || 'COMPLETED'),
            createdAt: String(s.createdAt || new Date().toISOString()),
            itemCount: Number(s.itemCount || 1)
          })))
        }
      }
      if (poResponse.ok) {
        const backendPOs = await poResponse.json() as Array<Record<string, unknown>>
        if (backendPOs && backendPOs.length > 0) {
          setPurchaseOrders(backendPOs.map(po => ({
            id: Number(po.id),
            poNumber: String(po.poNumber),
            supplierId: Number(po.supplierId),
            supplierName: String(po.supplierName || 'Northstar Provisions'),
            status: String(po.status || 'ORDERED'),
            expectedDelivery: String(po.expectedDelivery || new Date().toISOString().split('T')[0]),
            total: Number(po.total || 0),
            totalItems: Number(po.totalItems || 1),
            items: (po.items as any[]) || []
          })))
        }
      }
    } catch {
      setApiAvailable(false)
    } finally {
      setQueryReady(true)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    function handleKeyDown(e: globalThis.KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
        searchInputRef.current?.focus()
      }
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setProfileOpen(false)
        searchInputRef.current?.blur()
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const categories = useMemo(() => ['All items', ...new Set(products.map(product => product.category))], [products])
  const visibleProducts = useMemo(() => products.filter(product => {
    const term = search.toLowerCase()
    const matchesSearch = `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(term)
    const matchesCategory = category === 'All items' || product.category === category
    const matchesStatus = filter === 'All stock' || statusFor(product) === filter
    return matchesSearch && matchesCategory && matchesStatus
  }), [products, search, category, filter])
  const cartSubtotal = cart.reduce((sum, line) => {
    const product = products.find(item => item.id === line.productId)
    return sum + (product?.price ?? 0) * line.quantity
  }, 0)
  const cartTax = Math.round(cart.reduce((sum, line) => {
    const product = products.find(item => item.id === line.productId)
    return sum + (product?.price ?? 0) * line.quantity * ((product?.taxRate ?? 5) / 100)
  }, 0))
  useEffect(() => {
    setDiscountAmount(current => Math.min(current, cartSubtotal))
  }, [cartSubtotal])
  const recommendations = products.filter(product => ['Critical', 'Low stock', 'Out of stock'].includes(statusFor(product)))
  const stockValue = products.reduce((sum, product) => sum + product.cost * product.stock, 0)
  const lowCount = products.filter(product => ['Critical', 'Low stock'].includes(statusFor(product))).length
  const outCount = products.filter(product => product.stock === 0).length

  const searchTerm = search.trim().toLowerCase()
  const isManager = currentUser?.role === 'Store Manager'

  const matchedFeatures = useMemo(() => {
    const availableFeatures = isManager ? appFeatures : appFeatures.map(f => {
      if (f.page === 'Purchasing' || f.page === 'Reports') {
        return { ...f, desc: `${f.desc} · Manager Authorization Required` }
      }
      return f
    })
    if (!searchTerm) return availableFeatures.slice(0, 5)
    return availableFeatures.filter(f =>
      f.name.toLowerCase().includes(searchTerm) ||
      f.desc.toLowerCase().includes(searchTerm) ||
      f.page.toLowerCase().includes(searchTerm) ||
      f.keywords.some(k => k.toLowerCase().includes(searchTerm))
    )
  }, [searchTerm, isManager])

  const matchedActions = useMemo(() => {
    const activeUserName = currentUser?.name || 'Irfan Momin'
    const activeUserRole = currentUser?.role || 'Store Manager'
    const allActions = [
      { id: 'act-pos', name: 'Start New POS Sale', desc: 'Open register for instant checkout', icon: Plus, action: () => { setPage('POS'); setSearchOpen(false); } },
      ...(isManager ? [
        { id: 'act-po', name: 'Create Purchase Order', desc: 'Replenish low stock items with supplier PO', icon: Truck, action: () => { setIsCreatePOOpen(true); setSearchOpen(false); } },
        { id: 'act-receive', name: 'Receive Supplier Shipment', desc: 'Accept incoming vendor deliveries', icon: PackageCheck, action: () => { setIsReceivePOOpen(true); setSearchOpen(false); } },
        { id: 'act-add-prod', name: 'Add New Product', desc: 'Create new catalog item and set stock', icon: Package, action: () => { setIsAddProductOpen(true); setSearchOpen(false); } },
      ] : []),
      { id: 'act-alerts', name: 'Review Stock Alerts', desc: `${lowCount + outCount} items need attention`, icon: AlertTriangle, action: () => { setPage('Alerts'); setSearchOpen(false); } },
      { id: 'act-profile', name: `View ${activeUserRole} Profile`, desc: `${activeUserName} · Terminal station profile`, icon: User, action: () => { setPage('Profile'); setSearchOpen(false); } },
      { id: 'act-theme', name: darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode', desc: 'Toggle dashboard color theme', icon: darkMode ? Sun : Moon, action: () => { setDarkMode(!darkMode); } },
    ]
    if (!searchTerm) return allActions.slice(0, 3)
    return allActions.filter(a =>
      a.name.toLowerCase().includes(searchTerm) ||
      a.desc.toLowerCase().includes(searchTerm)
    )
  }, [searchTerm, lowCount, outCount, darkMode, currentUser, isManager])

  const matchedProducts = useMemo(() => {
    if (!searchTerm) {
      return products.filter(p => ['Critical', 'Low stock', 'Out of stock'].includes(statusFor(p))).slice(0, 4)
    }
    return products.filter(p =>
      `${p.name} ${p.sku} ${p.barcode ?? ''} ${p.category} ${p.supplier}`.toLowerCase().includes(searchTerm)
    ).slice(0, 6)
  }, [products, searchTerm])

  const hasSearchResults = matchedFeatures.length > 0 || matchedActions.length > 0 || matchedProducts.length > 0

  function addToCart(product: Product) {
    if (product.stock < 1) { setNotice('This item is out of stock'); return }
    setCart(current => {
      const found = current.find(line => line.productId === product.id)
      if (found) return current.map(line => line.productId === product.id ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) } : line)
      return [...current, { productId: product.id, quantity: 1 }]
    })
  }
  function changeQuantity(productId: number, delta: number) {
    setCart(current => current.flatMap(line => {
      if (line.productId !== productId) return [line]
      const product = products.find(item => item.id === productId)
      const quantity = Math.min(product?.stock ?? 99, line.quantity + delta)
      return quantity > 0 ? [{ ...line, quantity }] : []
    }))
  }
  async function completeSale(customerName: string = 'Walk-in customer', paymentMethod: string = 'Card') {
    if (!cart.length) return
    const lines = cart.map(line => ({ productId: line.productId, quantity: line.quantity }))
    const totalItems = cart.reduce((sum, line) => sum + line.quantity, 0)
    const subtotalVal = cartSubtotal
    const discountVal = discountAmount
    const taxVal = cartTax
    const totalVal = Math.max(0, subtotalVal - discountVal + taxVal)
    let finalInvoice = 'INV-2406-' + String(Math.floor(100 + Math.random() * 900))
    const operatorName = currentUser?.name || 'Irfan Momin'

    if (apiAvailable) {
      try {
        const response = await fetch('/api/pos/sales', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cashierName: operatorName,
            customerName: customerName || 'Walk-in customer',
            paymentMethod: paymentMethod.toUpperCase(),
            discountAmount: discountVal,
            items: lines
          })
        })
        if (!response.ok) {
          const body = await response.json().catch(() => null) as { message?: string } | null
          setNotice(body?.message ?? 'Sale was not completed. Inventory has not changed.')
          return
        }
        const receipt = await response.json() as { invoiceNumber: string }
        if (receipt?.invoiceNumber) {
          finalInvoice = receipt.invoiceNumber
        }
        // Refresh live inventory from DB
        loadData()
      } catch {
        setNotice('Could not confirm sale with the server. Inventory has not changed.')
        return
      }
    }

    const newSaleRecord: SaleRecord = {
      id: Date.now(),
      invoiceNumber: finalInvoice,
      cashierName: operatorName,
      customerName: customerName || 'Walk-in customer',
      subtotal: subtotalVal,
      discountAmount: discountVal,
      taxAmount: taxVal,
      total: totalVal,
      paymentMethod: paymentMethod,
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
      itemCount: totalItems
    }

    setSales(current => [newSaleRecord, ...current])
    setProducts(current => current.map(product => {
      const sold = cart.find(line => line.productId === product.id)?.quantity ?? 0
      return sold ? { ...product, stock: Math.max(0, product.stock - sold) } : product
    }))
    setCart([])
    setDiscountAmount(0)
    setNotice(`Sale completed · ${finalInvoice} (${fmt(totalVal)})`)
  }
  async function createPurchase(product: Product, customQty?: number) {
    if (currentUser?.role !== 'Store Manager') {
      setNotice('Access restricted: Only Store Managers can create purchase orders.')
      return
    }
    const supplierNames = ['Northstar Provisions', 'Greenline Wholesale', 'Daily Harvest Co.', 'Cedar & Stone Foods', 'Clearwater Trading']
    const supplierId = product.supplierId ?? supplierNames.indexOf(product.supplier) + 1
    const quantity = customQty ?? (product.suggestedOrderQuantity || Math.max(6, Math.ceil(product.dailyDemand * (product.leadTime + 2) - product.stock)))
    let finalPONumber = 'PO-' + String(Math.floor(1000 + Math.random() * 9000))
    let finalPOId = Date.now()
    let message = `Purchase order created · ${product.supplier} · ${quantity} units of ${product.name}`

    if (apiAvailable && supplierId > 0) {
      try {
        const response = await fetch('/api/purchases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ supplierId, items: [{ productId: product.id, quantity }] })
        })
        if (!response.ok) {
          const body = await response.json().catch(() => null) as { message?: string } | null
          setNotice(body?.message ?? 'Purchase order could not be created.')
          return
        }
        const body = await response.json() as { poNumber: string; id?: number }
        if (body?.poNumber) {
          finalPONumber = body.poNumber
        }
        if (body?.id) {
          finalPOId = body.id
        }
        message = `Purchase order ${finalPONumber} created for ${product.supplier}`
        loadData()
      } catch {
        setNotice('Could not confirm purchase order with the server.')
        return
      }
    }

    const newPO: PurchaseOrderRecord = {
      id: finalPOId,
      poNumber: finalPONumber,
      supplierId,
      supplierName: product.supplier,
      status: 'ORDERED',
      expectedDelivery: new Date(Date.now() + product.leadTime * 86400000).toISOString().split('T')[0],
      total: product.cost * quantity,
      totalItems: quantity,
      items: [{
        productId: product.id,
        productName: product.name,
        quantityOrdered: quantity,
        quantityReceived: 0,
        unitCost: product.cost
      }]
    }
    setPurchaseOrders(prev => [newPO, ...prev])
    setNotice(message)
    setPage('Purchasing')
  }

  async function handleReceivePO(poId: number) {
    if (currentUser?.role !== 'Store Manager') {
      setNotice('Access restricted: Only Store Managers can receive supplier shipments.')
      return
    }
    const target = purchaseOrders.find(p => p.id === poId)
    if (!target) return
    if (target.status === 'RECEIVED') {
      setNotice(`PO #${target.poNumber} has already been received.`)
      return
    }

    if (apiAvailable) {
      try {
        const res = await fetch(`/api/purchases/${poId}/receive`, { method: 'POST' })
        if (!res.ok) {
          const body = await res.json().catch(() => null) as { message?: string } | null
          setNotice(body?.message ?? 'Could not mark order as received.')
          return
        }
        await loadData()
      } catch {
        setNotice('Network error receiving shipment.')
        return
      }
    }

    // Local fallback update
    setPurchaseOrders(prev => prev.map(p => p.id === poId ? { ...p, status: 'RECEIVED' } : p))
    if (!apiAvailable && target.items) {
      setProducts(prev => prev.map(prod => {
        const it = target.items?.find(i => i.productId === prod.id)
        return it ? { ...prod, stock: prod.stock + it.quantityOrdered } : prod
      }))
    }
    setNotice(`Shipment received for PO #${target.poNumber} · Stock added to inventory.`)
    setIsReceivePOOpen(false)
  }

  function handleAddProduct(newProduct: Product) {
    if (currentUser?.role !== 'Store Manager') {
      setNotice('Access restricted: Only Store Managers can add new catalog products.')
      return
    }
    setProducts(prev => [newProduct, ...prev])
    setNotice(`Product "${newProduct.name}" added to catalog.`)
    setIsAddProductOpen(false)
  }

  if (!currentUser) {
    return (
      <LoginPage
        onLogin={handleLogin}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        apiAvailable={apiAvailable}
      />
    )
  }

  const title = page === 'POS' ? 'Point of sale' : page === 'Profile' ? `${currentUser.role} Profile` : page

  return <div className={`app-shell ${darkMode ? 'theme-dark' : ''}`}>
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><span className="brand-mark"><Coffee size={19} /></span><span>goodstock<span className="brand-period">.</span></span><button className="icon-button sidebar-close" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
      
      {/* Store Location */}
      <div className="store-switch" title="Faculty of Science, University of Allahabad · Prayagraj, UP - 211002">
        <span className="store-dot" />
        <span>
          <b>University Store</b>
          <small>Faculty of Science, AU · Prayagraj</small>
        </span>
      </div>

      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav">{navItems.map(item => {
        const Icon = item.icon
        const isRestrictedForCashier = !isManager && (item.label === 'Purchasing' || item.label === 'Reports')
        return (
          <button
            key={item.label}
            className={`nav-link ${page === item.label ? 'active' : ''} ${isRestrictedForCashier ? 'locked-nav' : ''}`}
            onClick={() => {
              setPage(item.label)
              setMobileOpen(false)
            }}
          >
            <Icon size={18} />
            <span>{item.label}</span>
            {isRestrictedForCashier && (
              <span className="nav-lock-badge"><Lock size={9} /> Manager</span>
            )}
          </button>
        )
      })}</nav>
      <div className="sidebar-bottom">
        <div className="help-card">
          <span className="help-icon"><Activity size={17} /></span>
          <strong>Inventory health</strong>
          <span>Looking good today</span>
          <div className="health-track">
            <i style={{ width: `${Math.max(16, 100 - lowCount * 9 - outCount * 12)}%` }} />
          </div>
          <small>{Math.max(0, products.length - lowCount - outCount)} of {products.length} products healthy</small>
        </div>
      </div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

    <main className="main-area">
      <header className="topbar">
        <button className="icon-button menu-toggle" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
        <div className="breadcrumbs">University Store <span>/</span> <b>{title}</b></div>
        <div className="top-actions">
          <div className="global-search-container" ref={searchRef}>
            <label className="global-search">
              <Search size={16} />
              <input
                ref={searchInputRef}
                value={search}
                onFocus={() => setSearchOpen(true)}
                onChange={event => { setSearch(event.target.value); setSearchOpen(true); }}
                placeholder="Search"
              />
              {search ? (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={(e) => { e.stopPropagation(); setSearch(''); }}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              ) : (
                <kbd>Ctrl K</kbd>
              )}
            </label>
            {searchOpen && (
              <div className="search-dropdown">
                {matchedFeatures.length > 0 && (
                  <div className="search-dropdown-section">
                    <div className="search-section-header">
                      <span>Features & Pages</span>
                      <small>{matchedFeatures.length}</small>
                    </div>
                    {matchedFeatures.map(item => {
                      const Icon = item.icon
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className="search-result-item"
                          onClick={() => {
                            setPage(item.page)
                            setSearchOpen(false)
                            setSearch('')
                          }}
                        >
                          <span className="search-result-icon"><Icon size={15} /></span>
                          <div className="search-result-info">
                            <b>{item.name}</b>
                            <small>{item.desc}</small>
                          </div>
                          <span className="search-action-btn">Open</span>
                        </button>
                      )
                    })}
                  </div>
                )}

                {matchedActions.length > 0 && (
                  <div className="search-dropdown-section">
                    <div className="search-section-header">
                      <span>Quick Actions</span>
                      <small>{matchedActions.length}</small>
                    </div>
                    {matchedActions.map(action => {
                      const Icon = action.icon
                      return (
                        <button
                          key={action.id}
                          type="button"
                          className="search-result-item"
                          onClick={() => {
                            action.action()
                            setSearchOpen(false)
                            setSearch('')
                          }}
                        >
                          <span className="search-result-icon"><Icon size={15} /></span>
                          <div className="search-result-info">
                            <b>{action.name}</b>
                            <small>{action.desc}</small>
                          </div>
                          <span className="search-action-btn">Run</span>
                        </button>
                      )
                    })}
                  </div>
                )}

                {matchedProducts.length > 0 && (
                  <div className="search-dropdown-section">
                    <div className="search-section-header">
                      <span>{search.trim() ? 'Products & Items' : 'Items Needing Attention'}</span>
                      <small>{matchedProducts.length}</small>
                    </div>
                    {matchedProducts.map(product => (
                      <div
                        key={product.id}
                        className="search-result-item"
                        onClick={() => {
                          setPage('Inventory')
                          setSearchOpen(false)
                        }}
                      >
                        <span className="search-result-icon">{product.image}</span>
                        <div className="search-result-info">
                          <b>{product.name}</b>
                          <small>{product.sku} · {product.category} · {product.supplier}</small>
                        </div>
                        <div className="search-result-meta" onClick={e => e.stopPropagation()}>
                          <span className="search-result-price">{fmt(product.price)}</span>
                          <StatusBadge status={statusFor(product)} />
                          <button
                            type="button"
                            className="search-action-btn"
                            title="Add directly to POS basket"
                            onClick={() => {
                              addToCart(product)
                              setNotice(`Added ${product.name} to POS cart`)
                              setSearchOpen(false)
                            }}
                          >
                            + Cart
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {!hasSearchResults && (
                  <div className="search-empty">
                    No results found for "<b>{search}</b>". Try searching for <i>coffee</i>, <i>oats</i>, <i>pos</i>, <i>alerts</i>, or <i>profile</i>.
                  </div>
                )}

                <div className="search-hint-bar">
                  <span><kbd>Esc</kbd> to close · Click item to view</span>
                  <span>Goodstock Instant Search</span>
                </div>
              </div>
            )}
          </div>
          <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setPage('Alerts')}><Bell size={18} />{!alertsAcknowledged && (lowCount + outCount > 0) && <i />}</button>
          <button className="icon-button theme-toggle" aria-label={darkMode ? 'Use light theme' : 'Use dark theme'} title={darkMode ? 'Use light theme' : 'Use dark theme'} onClick={() => setDarkMode(!darkMode)}>{darkMode ? <Sun size={17} /> : <Moon size={17} />}</button>
          
          <div className="top-profile-container" ref={profileRef}>
            <button
              type="button"
              className={`top-avatar-btn ${profileOpen ? 'active' : ''}`}
              style={{ background: currentUser.avatarColor || '#477d5e' }}
              onClick={() => setProfileOpen(!profileOpen)}
              title={`User Account & Details (${currentUser.name})`}
              aria-label="User profile menu"
            >
              {currentUser.initials}
            </button>
            {profileOpen && (
              <div className="profile-popover">
                <div className="popover-header">
                  <span className="popover-avatar" style={{ background: currentUser.avatarColor || '#477d5e' }}>{currentUser.initials}</span>
                  <div className="popover-user-info">
                    <div className="popover-name-row">
                      <b>{currentUser.name}</b>
                      <span className="popover-role-badge">{currentUser.role === 'Store Manager' ? 'Manager' : 'Cashier'}</span>
                    </div>
                    <span className="popover-email">{currentUser.email}</span>
                    <span className="popover-status">
                      <i /> Active Shift · {currentUser.station}
                    </span>
                  </div>
                </div>
                <div className="popover-stats">
                  <div className="popover-stat-item">
                    <small>Today's Shift</small>
                    <b>5h 32m</b>
                  </div>
                  <div className="popover-stat-item">
                    <small>Today's Sales</small>
                    <b>{fmt(sales.reduce((sum, s) => sum + s.total, 0))} ({sales.length})</b>
                  </div>
                </div>
                <div className="popover-menu">
                  <button
                    type="button"
                    className="popover-menu-item"
                    onClick={() => {
                      setPage('Profile')
                      setProfileOpen(false)
                    }}
                  >
                    <User size={15} />
                    <span>Full Profile & Account Settings</span>
                  </button>
                  <div className="popover-divider" />
                  <button
                    type="button"
                    className="popover-menu-item"
                    onClick={() => setDarkMode(!darkMode)}
                  >
                    {darkMode ? <Sun size={15} /> : <Moon size={15} />}
                    <span>Appearance: {darkMode ? 'Dark Mode' : 'Light Mode'}</span>
                  </button>
                  <div className="popover-divider" />
                  <button
                    type="button"
                    className="popover-menu-item danger"
                    onClick={() => {
                      setProfileOpen(false)
                      handleLogout()
                    }}
                  >
                    <Lock size={15} />
                    <span>Lock Register Session</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="page-content">
        {page === 'Dashboard' && (
          <Dashboard
            currentUser={currentUser}
            products={products}
            recommendations={recommendations}
            stockValue={stockValue}
            lowCount={lowCount}
            outCount={outCount}
            sales={sales}
            onNavigate={setPage}
            onOrder={createPurchase}
            onNotice={setNotice}
          />
        )}
        {page === 'POS' && (
          <Pos
            products={products}
            cart={cart}
            categories={categories}
            category={category}
            setCategory={setCategory}
            search={search}
            setSearch={setSearch}
            payment={payment}
            setPayment={setPayment}
            subtotal={cartSubtotal}
            tax={cartTax}
            discount={discountAmount}
            setDiscount={setDiscountAmount}
            onAdd={addToCart}
            onChange={changeQuantity}
            onComplete={completeSale}
            onNotice={setNotice}
          />
        )}
        {page === 'Inventory' && (
          <InventoryPage
            currentUser={currentUser}
            products={visibleProducts}
            filter={filter}
            setFilter={setFilter}
            onOrder={createPurchase}
            onOpenAddModal={() => setIsAddProductOpen(true)}
            onNotice={setNotice}
          />
        )}
        {page === 'Purchasing' && (
          isManager ? (
            <PurchasingPage
              recommendations={recommendations}
              purchaseOrders={purchaseOrders}
              onOrder={createPurchase}
              onOpenPOModal={() => setIsCreatePOOpen(true)}
              onReceivePO={handleReceivePO}
              onOpenReceiveModal={() => setIsReceivePOOpen(true)}
            />
          ) : (
            <AccessRestrictedPanel
              pageTitle="Purchasing & Supplier Orders"
              currentUser={currentUser}
              onNavigate={setPage}
              onUnlockManager={handleLogout}
            />
          )
        )}
        {page === 'Sales' && <SalesPage sales={sales} onNotice={setNotice} />}
        {page === 'Reports' && (
          isManager ? (
            <ReportsPage sales={sales} stockValue={stockValue} />
          ) : (
            <AccessRestrictedPanel
              pageTitle="Financial Reports & Analytics"
              currentUser={currentUser}
              onNavigate={setPage}
              onUnlockManager={handleLogout}
            />
          )
        )}
        {page === 'Alerts' && (
          <AlertsPage
            currentUser={currentUser}
            products={recommendations}
            onOrder={createPurchase}
            alertsAcknowledged={alertsAcknowledged}
            onMarkAllRead={() => {
              setAlertsAcknowledged(true)
              setNotice('All inventory alerts marked as reviewed.')
            }}
          />
        )}
        {page === 'Profile' && (
          <ProfilePage
            currentUser={currentUser}
            onLogout={handleLogout}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            onNavigate={setPage}
            onNotice={setNotice}
            apiAvailable={apiAvailable}
            productsCount={products.length}
            sales={sales}
          />
        )}
      </div>
      <footer className="page-footer"><span>Goodstock inventory · <span className="live-dot" /> {queryReady ? apiAvailable ? 'Live inventory connected' : 'Demo workspace · local data' : 'Loading workspace'}</span><span>Just enough, right on time.</span></footer>
    </main>

    {/* Add Product Modal */}
    {isAddProductOpen && (
      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onAdd={handleAddProduct}
        categories={categories.filter(c => c !== 'All items')}
      />
    )}

    {/* Create Purchase Order Modal */}
    {isCreatePOOpen && (
      <CreatePOModal
        isOpen={isCreatePOOpen}
        onClose={() => setIsCreatePOOpen(false)}
        products={products}
        onCreate={(product, qty) => {
          createPurchase(product, qty)
          setIsCreatePOOpen(false)
        }}
      />
    )}

    {/* Receive Shipment Modal */}
    {isReceivePOOpen && (
      <ReceiveShipmentModal
        isOpen={isReceivePOOpen}
        onClose={() => setIsReceivePOOpen(false)}
        purchaseOrders={purchaseOrders}
        onReceive={handleReceivePO}
      />
    )}

    {notice && <div className={`toast ${noticeFading ? 'toast-fading' : ''}`}><span><Check size={16} /></span>{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X size={15} /></button></div>}
  </div>
}


function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
  ].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function Dashboard({ currentUser, products, recommendations, stockValue, lowCount, outCount, sales, onNavigate, onOrder, onNotice }: {
  currentUser: AuthUser; products: Product[]; recommendations: Product[]; stockValue: number; lowCount: number; outCount: number; sales: SaleRecord[]
  onNavigate: (page: Page) => void; onOrder: (product: Product) => void; onNotice: (msg: string) => void
}) {
  const [timeframe, setTimeframe] = useState<'Today' | 'This week' | 'This month' | 'All time'>('Today')
  const [timeframeOpen, setTimeframeOpen] = useState(false)
  const [chartTimeframe, setChartTimeframe] = useState<'This week' | 'Last 30 days' | 'This year'>('This week')
  const [chartDropdownOpen, setChartDropdownOpen] = useState(false)

  const health = [
    { name: 'Healthy', value: Math.max(0, products.length - lowCount - outCount), color: '#477d5e' },
    { name: 'Low stock', value: lowCount, color: '#e5ad58' },
    { name: 'Out of stock', value: outCount, color: '#d87568' },
  ]

  const totalSalesVal = useMemo(() => sales.reduce((sum, s) => sum + s.total, 0), [sales])
  const totalOrdersCount = sales.length

  const recent = useMemo(() => {
    return sales.slice(0, 5).map(sale => {
      const parts = (sale.customerName || 'Walk-in customer').trim().split(/\s+/)
      const initials = parts.length > 1
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : (parts[0].slice(0, 2).toUpperCase() || 'WC')
      
      let timeStr = 'Just now'
      if (sale.createdAt) {
        try {
          const d = new Date(sale.createdAt)
          if (!isNaN(d.getTime())) {
            timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
          }
        } catch {}
      }

      return {
        initials,
        name: sale.customerName || 'Walk-in customer',
        ref: sale.invoiceNumber,
        time: timeStr,
        total: sale.total,
        method: sale.paymentMethod
      }
    })
  }, [sales])

  const chartData = useMemo(() => {
    if (chartTimeframe === 'Last 30 days') {
      return [
        { day: 'Week 1', sales: 245000 },
        { day: 'Week 2', sales: 289000 },
        { day: 'Week 3', sales: 312000 },
        { day: 'Week 4', sales: 270250 + totalSalesVal },
      ]
    }
    if (chartTimeframe === 'This year') {
      return [
        { day: 'Q1', sales: 840000 },
        { day: 'Q2', sales: 920000 },
        { day: 'Q3', sales: 1040000 },
        { day: 'Q4', sales: 1180000 + totalSalesVal },
      ]
    }
    return salesTrend.map((st, idx) => idx === salesTrend.length - 1 ? { ...st, sales: st.sales + totalSalesVal } : st)
  }, [chartTimeframe, totalSalesVal])

  return <>
    <div className="page-heading">
      <div>
        <div className="eyebrow"><span className="live-dot" /> {new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toUpperCase()}</div>
        <h1>Good morning, {currentUser.name.split(' ')[0]} <span className="wave">✳</span></h1>
        <p>{currentUser.role === 'Store Manager' ? 'Here’s what’s happening at University Store today.' : `${currentUser.station} · Point of Sale & Checkout Terminal active.`}</p>
      </div>
      <div className="heading-actions">
        <div className="interactive-dropdown-container">
          <button
            type="button"
            className="button button-quiet"
            onClick={() => setTimeframeOpen(!timeframeOpen)}
          >
            <CalendarDays size={16} /> {timeframe} <ChevronDown size={14} />
          </button>
          {timeframeOpen && (
            <div className="select-dropdown-menu">
              {(['Today', 'This week', 'This month', 'All time'] as const).map(tf => (
                <button
                  key={tf}
                  type="button"
                  className={timeframe === tf ? 'chosen' : ''}
                  onClick={() => {
                    setTimeframe(tf)
                    setTimeframeOpen(false)
                    onNotice(`Dashboard metrics adjusted for ${tf}.`)
                  }}
                >
                  <span>{tf}</span>
                  {timeframe === tf && <Check size={12} />}
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="button button-primary" onClick={() => onNavigate('POS')}><Plus size={17} /> New sale</button>
      </div>
    </div>

    <section className="kpi-grid">
      <Kpi icon={<CircleDollarSign size={18} />} label={timeframe === 'Today' ? "Today's sales" : `${timeframe} sales`} value={timeframe === 'Today' ? fmt(totalSalesVal) : timeframe === 'This week' ? fmt(totalSalesVal + 222000) : fmt(totalSalesVal + 1070000)} change="12.4%" direction="up" note="vs. prior period" tone="green" />
      <Kpi icon={<ShoppingBag size={18} />} label="Orders processed" value={timeframe === 'Today' ? `${totalOrdersCount}` : timeframe === 'This week' ? `${totalOrdersCount + 176}` : `${totalOrdersCount + 904}`} change="8.2%" direction="up" note="vs. prior period" tone="blue" />
      <Kpi icon={<Boxes size={18} />} label="Inventory value" value={fmt(stockValue)} change="3.1%" direction="down" note="live stock on hand" tone="amber" />
      <Kpi icon={<AlertTriangle size={18} />} label="Needs attention" value={`${lowCount + outCount}`} change={`${outCount} out`} direction="down" note="stock alerts" tone="coral" />
    </section>

    <section className="overview-grid">
      <article className="panel sales-panel">
        <div className="panel-heading">
          <div><span className="section-kicker">PERFORMANCE</span><h2>Sales overview</h2></div>
          <div className="interactive-dropdown-container">
            <button
              type="button"
              className="select-button"
              onClick={() => setChartDropdownOpen(!chartDropdownOpen)}
            >
              {chartTimeframe} <ChevronDown size={14} />
            </button>
            {chartDropdownOpen && (
              <div className="select-dropdown-menu">
                {(['This week', 'Last 30 days', 'This year'] as const).map(tf => (
                  <button
                    key={tf}
                    type="button"
                    className={chartTimeframe === tf ? 'chosen' : ''}
                    onClick={() => {
                      setChartTimeframe(tf)
                      setChartDropdownOpen(false)
                    }}
                  >
                    <span>{tf}</span>
                    {chartTimeframe === tf && <Check size={12} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="sales-summary">
          <strong>{chartTimeframe === 'This week' ? fmt(270250 + totalSalesVal) : chartTimeframe === 'Last 30 days' ? fmt(1116250 + totalSalesVal) : fmt(3980000 + totalSalesVal)}</strong>
          <span className="trend-pill"><ArrowUpRight size={14} /> 10.8%</span>
          <small>compared to last period</small>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4b7d5e" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#4b7d5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#edf0eb" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#929a91', fontSize: 11 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#929a91', fontSize: 10 }} tickFormatter={value => `${value / 1000}k`} />
              <Tooltip formatter={value => fmt(Number(value))} contentStyle={{ borderRadius: 10, border: '1px solid #e7ebe4', fontSize: 12 }} />
              <Area type="monotone" dataKey="sales" stroke="#477d5e" strokeWidth={2.5} fill="url(#salesFill)" activeDot={{ r: 5, fill: '#477d5e', stroke: '#fff', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="panel health-panel">
        <div className="panel-heading">
          <div><span className="section-kicker">RIGHT ON TIME</span><h2>Inventory health</h2></div>
          <button className="round-arrow" aria-label="View inventory" onClick={() => onNavigate('Inventory')}><ArrowRight size={17} /></button>
        </div>
        <div className="health-chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={health} dataKey="value" cx="50%" cy="50%" innerRadius={54} outerRadius={72} paddingAngle={4} stroke="none">
                {health.map(item => <Cell key={item.name} fill={item.color} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center">
            <strong>{Math.round((health[0].value / Math.max(products.length, 1)) * 100)}%</strong>
            <span>in good shape</span>
          </div>
        </div>
        <div className="health-legend">
          {health.map(item => (
            <div key={item.name}>
              <span><i style={{ backgroundColor: item.color }} />{item.name}</span>
              <b>{item.value}</b>
            </div>
          ))}
        </div>
        <button className="text-button" onClick={() => onNavigate('Inventory')}>View inventory <ArrowRight size={14} /></button>
      </article>
    </section>

    <section className="lower-grid">
      <article className="panel jit-panel">
        <div className="panel-heading">
          <div><span className="section-kicker">JIT INTELLIGENCE</span><h2>Worth a look</h2></div>
          <button className="text-button" onClick={() => onNavigate('Inventory')}>See all <ArrowRight size={14} /></button>
        </div>
        <div className="recommendation-list">
          {recommendations.slice(0, 4).map(product => (
            <div className="recommendation-row" key={product.id}>
              <span className={`product-emoji ${statusFor(product) === 'Out of stock' ? 'muted' : ''}`}>{product.image}</span>
              <div className="recommendation-info">
                <strong>{product.name}</strong>
                <small>{product.stock} left <span>·</span> {product.dailyDemand.toFixed(1)} sold / day <span>·</span> {product.leadTime}d lead</small>
              </div>
              <StatusBadge status={statusFor(product)} />
              {currentUser.role === 'Store Manager' ? (
                <button className="order-button" aria-label={`Create order for ${product.name}`} onClick={() => onOrder(product)}><Plus size={15} /></button>
              ) : (
                <span className="table-locked-note" title="Reorder PO creation restricted to Store Managers"><Lock size={10} /> Locked</span>
              )}
            </div>
          ))}
        </div>
      </article>

      <article className="panel recent-panel">
        <div className="panel-heading">
          <div><span className="section-kicker">THE COUNTER</span><h2>Recent sales</h2></div>
          <button className="text-button" onClick={() => onNavigate('Sales')}>All sales <ArrowRight size={14} /></button>
        </div>
        <div className="recent-list">
          {recent.map(sale => (
            <div className="recent-row" key={sale.ref}>
              <span className="customer-avatar">{sale.initials}</span>
              <div className="recent-info">
                <strong>{sale.name}</strong>
                <small>{sale.ref} <span>·</span> {sale.time}</small>
              </div>
              <div className="recent-amount">
                <b>{fmt(sale.total)}</b>
                <small>{sale.method}</small>
              </div>
            </div>
          ))}
          {!recent.length && <div className="empty-table">No sales recorded yet.</div>}
        </div>
        <div className="panel-foot">
          <span><Clock3 size={14} /> Last synced just now</span>
          <button
            type="button"
            className="icon-button small-icon"
            aria-label="Export sales"
            title="Download recent sales CSV"
            onClick={() => {
              exportToCsv('recent-sales-export', ['Invoice', 'Customer', 'Time', 'Method', 'Total (INR)'], recent.map(r => [r.ref, r.name, r.time, r.method, r.total]))
              onNotice('Recent sales exported to CSV file.')
            }}
          >
            <Download size={15} />
          </button>
        </div>
      </article>
    </section>
  </>
}

function Kpi({ icon, label, value, change, direction, note, tone }: { icon: ReactNode; label: string; value: string; change: string; direction: 'up' | 'down'; note: string; tone: string }) {
  return <article className="kpi-card"><div className="kpi-top"><span className={`kpi-icon ${tone}`}>{icon}</span><span className={`kpi-change ${direction === 'up' ? 'positive' : 'neutral'}`}>{direction === 'up' ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{change}</span></div><span className="kpi-label">{label}</span><strong className="kpi-value">{value}</strong><span className="kpi-note">{note}</span></article>
}

function StatusBadge({ status }: { status: string }) {
  const type = status.toLowerCase().replaceAll(' ', '-')
  return <span className={`status-badge ${type}`}><i />{status}</span>
}

function Pos({ products, cart, categories, category, setCategory, search, setSearch, payment, setPayment, subtotal, tax, discount, setDiscount, onAdd, onChange, onComplete, onNotice }: {
  products: Product[]; cart: CartLine[]; categories: string[]; category: string; setCategory: (value: string) => void
  search: string; setSearch: (value: string) => void; payment: string; setPayment: (value: string) => void
  subtotal: number; tax: number; discount: number; setDiscount: (value: number) => void
  onAdd: (product: Product) => void; onChange: (id: number, delta: number) => void; onComplete: (customerName: string, paymentMethod: string) => void; onNotice: (msg: string) => void
}) {
  const [term, setTerm] = useState(search)
  const [selectedCustomer, setSelectedCustomer] = useState('Walk-in customer')
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false)

  const customers = [
    { initials: 'WC', name: 'Walk-in customer', type: 'Guest checkout' },
    { initials: 'SK', name: 'Sneha Kulkarni', type: 'Loyalty Member · Tier 2' },
    { initials: 'RV', name: 'Rahul Verma', type: 'Regular Buyer · Tier 1' },
    { initials: 'AM', name: 'Aditi Menon', type: 'Corporate Account' },
    { initials: 'RI', name: 'Rohan Iyer', type: 'Loyalty Member · Tier 3' },
  ]

  const filtered = products.filter(product => (`${product.name} ${product.sku} ${product.barcode ?? ''}`).toLowerCase().includes(term.toLowerCase()) && (category === 'All items' || product.category === category))
  function handleBarcode(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return
    const match = products.find(product => product.sku.toLowerCase() === term.toLowerCase() || product.barcode === term)
    if (match) { onAdd(match); setTerm(''); setSearch('') }
  }

  const activeCustomerObj = customers.find(c => c.name === selectedCustomer) || customers[0]

  return <>
    <div className="page-heading compact-heading">
      <div>
        <div className="eyebrow">CHECKOUT · REGISTER 01</div>
        <h1>Point of sale</h1>
        <p>Scan a barcode or find something for the basket.</p>
      </div>
      <span className="register-status"><i /> Register open</span>
    </div>

    <div className="pos-layout">
      <section className="pos-catalog">
        <label className="pos-search">
          <Search size={18} />
          <input
            autoFocus
            value={term}
            onChange={event => { setTerm(event.target.value); setSearch(event.target.value) }}
            onKeyDown={handleBarcode}
            placeholder="Search name, SKU or scan barcode"
          />
          <kbd>Enter</kbd>
        </label>

        <div className="category-tabs">
          {categories.map(item => (
            <button
              className={category === item ? 'selected' : ''}
              key={item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="pos-product-grid">
          {filtered.map(product => (
            <button
              className={`pos-product ${product.stock === 0 ? 'unavailable' : ''}`}
              key={product.id}
              onClick={() => onAdd(product)}
              disabled={!product.stock}
            >
              <span className="pos-product-art">{product.image}</span>
              <span className="pos-product-stock">{product.stock ? `${product.stock} in stock` : 'Out of stock'}</span>
              <b>{product.name}</b>
              <small>{product.sku}</small>
              <strong>{fmt(product.price)}</strong>
              <span className="quick-add"><Plus size={16} /></span>
            </button>
          ))}
        </div>
      </section>

      <aside className="cart-panel">
        <div className="cart-heading">
          <div>
            <span className="section-kicker">CURRENT ORDER</span>
            <h2>Basket <span>{cart.reduce((sum, line) => sum + line.quantity, 0)}</span></h2>
          </div>
          <button
            className="icon-button"
            aria-label="Clear basket"
            title="Clear all basket items"
            onClick={() => {
              if (cart.length > 0) {
                cart.forEach(line => onChange(line.productId, -line.quantity))
                onNotice('Basket cleared.')
              }
            }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Interactive Customer Selector */}
        <div className="interactive-dropdown-container customer-dropdown-wrap">
          <button
            type="button"
            className="customer-select-btn"
            onClick={() => setCustomerDropdownOpen(!customerDropdownOpen)}
          >
            <span className="customer-avatar">{activeCustomerObj.initials}</span>
            <div className="customer-select-text">
              <b>{activeCustomerObj.name}</b>
              <small>{activeCustomerObj.type}</small>
            </div>
            <ChevronDown size={15} />
          </button>
          {customerDropdownOpen && (
            <div className="customer-dropdown-menu">
              {customers.map(c => (
                <button
                  key={c.name}
                  type="button"
                  className={`dropdown-option customer-option ${selectedCustomer === c.name ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedCustomer(c.name)
                    setCustomerDropdownOpen(false)
                    onNotice(`Assigned customer: ${c.name}`)
                  }}
                >
                  <div className="customer-option-wrap">
                    <span className="customer-avatar option-avatar">{c.initials}</span>
                    <div className="customer-option-text">
                      <strong>{c.name}</strong>
                      <small>{c.type}</small>
                    </div>
                  </div>
                  {selectedCustomer === c.name && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="cart-lines">
          {cart.length ? (
            cart.map(line => {
              const product = products.find(item => item.id === line.productId)!
              return (
                <div className="cart-line" key={line.productId}>
                  <span className="cart-emoji">{product.image}</span>
                  <div className="cart-item-info">
                    <b>{product.name}</b>
                    <small>{fmt(product.price)} / {product.category}</small>
                    <div className="quantity-control">
                      <button aria-label="Decrease quantity" onClick={() => onChange(product.id, -1)}><Minus size={12} /></button>
                      <span>{line.quantity}</span>
                      <button aria-label="Increase quantity" onClick={() => onChange(product.id, 1)}><Plus size={12} /></button>
                    </div>
                  </div>
                  <strong>{fmt(product.price * line.quantity)}</strong>
                </div>
              )
            })
          ) : (
            <div className="empty-cart">
              <span><ShoppingCart size={22} /></span>
              <b>Basket is taking a breather</b>
              <small>Add a product to get started.</small>
            </div>
          )}
        </div>

        <div className="cart-bottom">
          <label className="discount-row">
            <span>Discount</span>
            <span className="discount-input">
              <b>₹</b>
              <input
                type="number"
                min="0"
                max={subtotal}
                step="1"
                value={discount}
                onChange={event => setDiscount(Math.min(subtotal, Math.max(0, Number(event.target.value))))}
              />
            </span>
          </label>
          <div className="totals-row">
            <span>Subtotal</span>
            <b>{fmt(subtotal)}</b>
          </div>
          <div className="totals-row">
            <span>Tax · estimated</span>
            <b>{fmt(tax)}</b>
          </div>
          <div className="grand-total">
            <span>Total due</span>
            <strong>{fmt(Math.max(0, subtotal - discount + tax))}</strong>
          </div>
          <span className="payment-label">PAYMENT METHOD</span>
          <div className="payment-options">
            {['Cash', 'Card', 'UPI'].map(method => (
              <button
                key={method}
                className={payment === method ? 'chosen' : ''}
                onClick={() => setPayment(method)}
              >
                {method === 'Cash' ? <CircleDollarSign size={15} /> : method === 'Card' ? <CreditCard size={15} /> : <Activity size={15} />}
                {method}
              </button>
            ))}
          </div>
          <button className="button button-primary complete-sale" disabled={!cart.length} onClick={() => onComplete(selectedCustomer, payment)}>
            Complete sale <ArrowRight size={16} />
          </button>
          <p className="receipt-hint">Payment recorded for {selectedCustomer}</p>
        </div>
      </aside>
    </div>
  </>
}

function InventoryPage({ currentUser, products, filter, setFilter, onOrder, onOpenAddModal, onNotice }: {
  currentUser: AuthUser; products: Product[]; filter: string; setFilter: (value: string) => void; onOrder: (product: Product) => void; onOpenAddModal: () => void; onNotice: (msg: string) => void
}) {
  const isManager = currentUser.role === 'Store Manager'
  const filters = ['All stock', 'Healthy', 'Low stock', 'Critical', 'Out of stock', 'Overstocked']

  function handleExport() {
    const headers = ['ID', 'SKU', 'Product Name', 'Category', 'Stock Units', 'Daily Demand', 'Price (INR)', 'Cost (INR)', 'Supplier', 'Status']
    const rows = products.map(p => [
      p.id,
      p.sku,
      p.name,
      p.category,
      p.stock,
      p.dailyDemand.toFixed(1),
      p.price,
      p.cost,
      p.supplier,
      statusFor(p)
    ])
    exportToCsv('university-inventory-catalog', headers, rows)
    onNotice(`Exported ${products.length} catalog items to CSV.`)
  }

  return <>
    <div className="page-heading compact-heading">
      <div>
        <div className="eyebrow">CATALOG · {products.length} PRODUCTS · {isManager ? 'FULL ADMIN' : 'READ ONLY'}</div>
        <h1>Inventory & Catalog</h1>
        <p>Stock levels, velocity, catalog prices, and what needs attention.</p>
      </div>
      {isManager ? (
        <button className="button button-primary" onClick={onOpenAddModal}>
          <Plus size={16} /> Add product
        </button>
      ) : (
        <span className="status-badge" style={{ fontSize: '10px', padding: '6px 12px', background: '#f1f5f9', color: '#64748b' }} title="Catalog creation is restricted to Store Managers">
          <Eye size={13} /> Read-Only Mode
        </span>
      )}
    </div>

    <div className="inventory-toolbar">
      <div className="filter-tabs">
        {filters.map(item => (
          <button
            key={item}
            className={filter === item ? 'selected' : ''}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <button className="button button-quiet" onClick={handleExport}>
        <Download size={15} /> Export
      </button>
    </div>

    <div className="panel table-panel">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>PRODUCT</th>
              <th>SKU</th>
              <th>ON HAND</th>
              <th>DAILY SALES</th>
              <th>DAYS LEFT</th>
              <th>STATUS</th>
              <th>SUPPLIER</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id}>
                <td>
                  <div className="table-product">
                    <span className="table-emoji">{product.image}</span>
                    <span><b>{product.name}</b><small>{product.category}</small></span>
                  </div>
                </td>
                <td className="sku-cell">{product.sku}</td>
                <td><b>{product.stock}</b><small className="unit-note"> units</small></td>
                <td>{product.dailyDemand.toFixed(1)} <small className="unit-note">units</small></td>
                <td>{product.dailyDemand ? `${(product.stock / product.dailyDemand).toFixed(1)} days` : '—'}</td>
                <td><StatusBadge status={statusFor(product)} /></td>
                <td>{product.supplier}</td>
                <td>
                  {isManager ? (
                    <button className="order-text" onClick={() => onOrder(product)}>Order</button>
                  ) : (
                    <span className="table-locked-note" title="Reorder PO creation restricted to Store Managers">
                      <Lock size={10} /> Locked
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!products.length && <div className="empty-table">No products match these filters.</div>}
      </div>
    </div>
  </>
}

function PurchasingPage({
  recommendations,
  purchaseOrders,
  onOrder,
  onOpenPOModal,
  onReceivePO,
  onOpenReceiveModal,
}: {
  recommendations: Product[]
  purchaseOrders: PurchaseOrderRecord[]
  onOrder: (product: Product) => void
  onOpenPOModal: () => void
  onReceivePO: (poId: number) => void
  onOpenReceiveModal: () => void
}) {
  const [activeTab, setActiveTab] = useState<'orders' | 'replenishment'>('orders')
  const [filterStatus, setFilterStatus] = useState<'All' | 'ORDERED' | 'RECEIVED'>('All')

  const openOrders = useMemo(() => purchaseOrders.filter(p => p.status !== 'RECEIVED'), [purchaseOrders])
  const openOrderValue = useMemo(() => openOrders.reduce((sum, p) => sum + p.total, 0), [openOrders])

  const filteredOrders = useMemo(() => {
    if (filterStatus === 'All') return purchaseOrders
    return purchaseOrders.filter(p => p.status === filterStatus)
  }, [purchaseOrders, filterStatus])

  return <>
    <div className="page-heading compact-heading">
      <div>
        <div className="eyebrow">SUPPLY CHAIN & DELIVERIES</div>
        <h1>Purchasing</h1>
        <p>Replenish with confidence and receive inbound supplier shipments.</p>
      </div>
      <div className="heading-actions">
        <button className="button button-quiet" onClick={onOpenReceiveModal} title="Receive incoming supplier deliveries">
          <PackageCheck size={16} /> Receive Shipment {openOrders.length > 0 ? `(${openOrders.length})` : ''}
        </button>
        <button className="button button-primary" onClick={onOpenPOModal}>
          <Plus size={16} /> New purchase order
        </button>
      </div>
    </div>

    <div className="purchase-summary">
      <div className="purchase-stat">
        <span className="stat-symbol amber"><Clock3 size={17} /></span>
        <span><small>Open orders</small><b>{openOrders.length}</b></span>
      </div>
      <div className="purchase-stat">
        <span className="stat-symbol green"><Truck size={17} /></span>
        <span><small>Arriving soon</small><b>{openOrders.length} orders</b></span>
      </div>
      <div className="purchase-stat">
        <span className="stat-symbol blue"><CircleDollarSign size={17} /></span>
        <span><small>Open order value</small><b>{fmt(openOrderValue)}</b></span>
      </div>
    </div>

    <div className="inventory-toolbar">
      <div className="filter-tabs">
        <button
          className={activeTab === 'orders' ? 'selected' : ''}
          onClick={() => setActiveTab('orders')}
        >
          <Truck size={14} /> Active Orders & Deliveries ({purchaseOrders.length})
        </button>
        <button
          className={activeTab === 'replenishment' ? 'selected' : ''}
          onClick={() => setActiveTab('replenishment')}
        >
          <Boxes size={14} /> Suggested Replenishment ({recommendations.length})
        </button>
      </div>
      {activeTab === 'orders' && (
        <div className="filter-tabs">
          {(['All', 'ORDERED', 'RECEIVED'] as const).map(st => (
            <button
              key={st}
              className={filterStatus === st ? 'selected' : ''}
              onClick={() => setFilterStatus(st)}
            >
              {st === 'All' ? 'All Orders' : st === 'ORDERED' ? 'Pending' : 'Received'}
            </button>
          ))}
        </div>
      )}
    </div>

    {activeTab === 'orders' && (
      <div className="panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>PO NUMBER</th>
                <th>SUPPLIER</th>
                <th>ITEMS / UNITS</th>
                <th>EXPECTED DELIVERY</th>
                <th>TOTAL COST</th>
                <th>STATUS</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(po => {
                const isPending = po.status !== 'RECEIVED'
                return (
                  <tr key={po.id}>
                    <td className="sku-cell"><b>{po.poNumber}</b></td>
                    <td>{po.supplierName}</td>
                    <td>
                      <b>{po.totalItems} units</b>
                      {po.items && po.items.length > 0 && (
                        <small className="unit-note"> ({po.items.map(i => i.productName).join(', ')})</small>
                      )}
                    </td>
                    <td>{po.expectedDelivery || 'Within 2-3 days'}</td>
                    <td><b>{fmt(po.total)}</b></td>
                    <td>
                      <StatusBadge status={isPending ? 'Low stock' : 'Healthy'} />
                      <small style={{ marginLeft: 6, color: 'var(--muted)', fontSize: 11 }}>
                        {isPending ? 'Pending' : 'Received'}
                      </small>
                    </td>
                    <td>
                      {isPending ? (
                        <button
                          className="button button-primary"
                          style={{ padding: '4px 10px', fontSize: '12px', height: 'auto' }}
                          onClick={() => onReceivePO(po.id)}
                        >
                          <PackageCheck size={13} /> Receive
                        </button>
                      ) : (
                        <span style={{ color: '#477d5e', fontSize: '12px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <CheckCircle2 size={13} /> In Stock
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!filteredOrders.length && <div className="empty-table">No purchase orders under this filter.</div>}
        </div>
      </div>
    )}

    {activeTab === 'replenishment' && (
      <div className="panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>STOCK</th>
                <th>DAILY DEMAND</th>
                <th>LEAD TIME</th>
                <th>SUPPLIER</th>
                <th>RECOMMENDED</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {recommendations.map(product => {
                const suggested = Math.max(0, Math.ceil(product.dailyDemand * (product.leadTime + 2) - product.stock))
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="table-product">
                        <span className="table-emoji">{product.image}</span>
                        <span><b>{product.name}</b><small>{product.sku}</small></span>
                      </div>
                    </td>
                    <td>{product.stock} units</td>
                    <td>{product.dailyDemand.toFixed(1)} / day</td>
                    <td>{product.leadTime} days</td>
                    <td>{product.supplier}</td>
                    <td><b>{suggested || 6} units</b></td>
                    <td><button className="order-text" onClick={() => onOrder(product)}>Create PO</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!recommendations.length && <div className="empty-table">All product inventory levels are currently optimal.</div>}
        </div>
      </div>
    )}
  </>
}

function SalesPage({ sales, onNotice }: { sales: SaleRecord[]; onNotice: (msg: string) => void }) {
  const [salesFilter, setSalesFilter] = useState<'All' | 'Cash' | 'Card' | 'UPI'>('All')

  const filteredSales = useMemo(() => {
    if (salesFilter === 'All') return sales
    return sales.filter(s => s.paymentMethod.toUpperCase() === salesFilter.toUpperCase())
  }, [sales, salesFilter])

  const grossSales = useMemo(() => sales.reduce((sum, s) => sum + s.total, 0), [sales])
  const totalOrders = sales.length
  const avgOrder = totalOrders > 0 ? Math.round(grossSales / totalOrders) : 0
  const itemsSold = useMemo(() => sales.reduce((sum, s) => sum + s.itemCount, 0), [sales])

  function handleExportSales() {
    const rows = filteredSales.map(s => {
      let timeStr = s.createdAt
      try {
        const d = new Date(s.createdAt)
        if (!isNaN(d.getTime())) timeStr = d.toLocaleString('en-IN')
      } catch {}
      return [s.invoiceNumber, s.customerName, timeStr, s.itemCount, s.paymentMethod, s.total]
    })
    exportToCsv('university-sales-invoices', ['Invoice Ref', 'Customer Name', 'Date & Time', 'Items Sold', 'Payment Method', 'Total Amount (INR)'], rows)
    onNotice(`Exported ${filteredSales.length} transactions to sales CSV.`)
  }

  return <>
    <div className="page-heading compact-heading">
      <div>
        <div className="eyebrow">TRANSACTIONS · {sales.length} ORDERS RECORDED</div>
        <h1>Sales</h1>
        <p>A clear view of what’s moved across the counter with live database sync.</p>
      </div>
      <div className="heading-actions">
        <button className="button button-quiet" onClick={handleExportSales}>
          <Download size={15} /> Export sales
        </button>
      </div>
    </div>

    <div className="sales-stat-row">
      <div><small>Gross sales</small><b>{fmt(grossSales)}</b></div>
      <div><small>Orders</small><b>{totalOrders}</b></div>
      <div><small>Average order</small><b>{fmt(avgOrder)}</b></div>
      <div><small>Items sold</small><b>{itemsSold}</b></div>
    </div>

    <div className="inventory-toolbar">
      <div className="filter-tabs">
        {(['All', 'Cash', 'Card', 'UPI'] as const).map(tab => (
          <button
            key={tab}
            className={salesFilter === tab ? 'selected' : ''}
            onClick={() => setSalesFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>

    <div className="panel table-panel">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>INVOICE</th>
              <th>CUSTOMER</th>
              <th>TIME / DATE</th>
              <th>ITEMS</th>
              <th>PAYMENT</th>
              <th>TOTAL</th>
            </tr>
          </thead>
          <tbody>
            {filteredSales.map(sale => {
              let timeFormatted = 'Just now'
              if (sale.createdAt) {
                try {
                  const d = new Date(sale.createdAt)
                  if (!isNaN(d.getTime())) {
                    timeFormatted = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
                  }
                } catch {}
              }
              return (
                <tr key={sale.id}>
                  <td className="sku-cell">{sale.invoiceNumber}</td>
                  <td><b>{sale.customerName}</b></td>
                  <td>{timeFormatted}</td>
                  <td>{sale.itemCount} items</td>
                  <td>
                    <span className="payment-badge">{sale.paymentMethod}</span>
                  </td>
                  <td><b>{fmt(sale.total)}</b></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {!filteredSales.length && <div className="empty-table">No sales recorded under this filter.</div>}
      </div>
    </div>
  </>
}

function ReportsPage({ sales, stockValue }: { sales: SaleRecord[]; stockValue: number }) {
  const [reportTimeframe, setReportTimeframe] = useState<'Last 7 days' | 'Last 30 days' | 'Last 90 days' | 'Year to date'>('Last 30 days')
  const [reportDropdownOpen, setReportDropdownOpen] = useState(false)

  const totalSalesRevenue = useMemo(() => sales.reduce((sum, s) => sum + s.total, 0), [sales])
  const avgOrderValue = useMemo(() => sales.length > 0 ? Math.round(totalSalesRevenue / sales.length) : 1145, [sales, totalSalesRevenue])

  const reportData = useMemo(() => {
    if (reportTimeframe === 'Last 7 days') return salesTrend
    if (reportTimeframe === 'Last 90 days') {
      return [
        { day: 'Month 1', sales: 340000 },
        { day: 'Month 2', sales: 390000 },
        { day: 'Month 3', sales: 420000 + totalSalesRevenue },
      ]
    }
    if (reportTimeframe === 'Year to date') {
      return [
        { day: 'Jan', sales: 290000 },
        { day: 'Feb', sales: 320000 },
        { day: 'Mar', sales: 350000 },
        { day: 'Apr', sales: 410000 },
        { day: 'May', sales: 440000 },
        { day: 'Jun', sales: 480000 + totalSalesRevenue },
      ]
    }
    return [...salesTrend, ...salesTrend.slice(0, 2)]
  }, [reportTimeframe, totalSalesRevenue])

  return <>
    <div className="page-heading compact-heading">
      <div>
        <div className="eyebrow">YOUR BUSINESS, AT A GLANCE</div>
        <h1>Reports & analytics</h1>
        <p>See the patterns behind the day-to-day.</p>
      </div>
    </div>

    <section className="kpi-grid report-kpis">
      <Kpi icon={<CircleDollarSign size={18} />} label="Gross sales · 30 days" value={fmt(totalSalesRevenue + 1230000)} change="9.6%" direction="up" note="vs. prior period" tone="green" />
      <Kpi icon={<Activity size={18} />} label="Average order value" value={fmt(avgOrderValue)} change="4.2%" direction="up" note="vs. prior period" tone="blue" />
      <Kpi icon={<Boxes size={18} />} label="Stock on hand" value={fmt(stockValue)} change="2.1%" direction="down" note="vs. prior period" tone="amber" />
      <Kpi icon={<Package size={18} />} label="Inventory turnover" value="6.4×" change="0.8%" direction="up" note="annualized" tone="coral" />
    </section>

    <div className="panel report-chart">
      <div className="panel-heading">
        <div>
          <span className="section-kicker">REVENUE</span>
          <h2>Sales are trending up</h2>
        </div>
        <div className="interactive-dropdown-container">
          <button
            type="button"
            className="select-button"
            onClick={() => setReportDropdownOpen(!reportDropdownOpen)}
          >
            {reportTimeframe} <ChevronDown size={14} />
          </button>
          {reportDropdownOpen && (
            <div className="select-dropdown-menu">
              {(['Last 7 days', 'Last 30 days', 'Last 90 days', 'Year to date'] as const).map(tf => (
                <button
                  key={tf}
                  type="button"
                  className={reportTimeframe === tf ? 'chosen' : ''}
                  onClick={() => {
                    setReportTimeframe(tf)
                    setReportDropdownOpen(false)
                  }}
                >
                  <span>{tf}</span>
                  {reportTimeframe === tf && <Check size={12} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="chart-wrap tall-chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={reportData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="reportFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8a9e64" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#8a9e64" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#edf0eb" />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#929a91', fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#929a91', fontSize: 10 }} tickFormatter={value => `${value / 1000}k`} />
            <Area type="monotone" dataKey="sales" stroke="#718b53" strokeWidth={2.5} fill="url(#reportFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  </>
}

function AlertsPage({ currentUser, products, onOrder, alertsAcknowledged, onMarkAllRead }: {
  currentUser: AuthUser; products: Product[]; onOrder: (product: Product) => void; alertsAcknowledged: boolean; onMarkAllRead: () => void
}) {
  const isManager = currentUser.role === 'Store Manager'
  return <>
    <div className="page-heading compact-heading">
      <div>
        <div className="eyebrow">INVENTORY SIGNALS · {alertsAcknowledged ? '0 UNREAD' : `${products.length} OPEN`}</div>
        <h1>Alerts</h1>
        <p>A little heads-up, before it becomes a stockout.</p>
      </div>
      <button className="button button-quiet" onClick={onMarkAllRead}>
        <Check size={15} /> {alertsAcknowledged ? 'All Read' : 'Mark all read'}
      </button>
    </div>

    <div className="alert-list">
      {products.map((product, index) => (
        <article className="panel alert-card" key={product.id} style={{ opacity: alertsAcknowledged ? 0.75 : 1 }}>
          <span className={`alert-symbol ${statusFor(product) === 'Out of stock' ? 'red' : 'yellow'}`}>
            <AlertTriangle size={17} />
          </span>
          <div className="alert-copy">
            <div>
              <strong>{product.name} {product.stock === 0 ? 'is out of stock.' : 'is below its reorder point.'}</strong>
              <StatusBadge status={statusFor(product)} />
            </div>
            <p>{product.stock === 0 ? 'No units available to sell.' : `${product.stock} units on hand, moving at ${product.dailyDemand.toFixed(1)} per day. Supplier lead time is ${product.leadTime} days.`}</p>
            <small>{index < 2 ? 'A few minutes ago' : 'Today · 9:14 am'}</small>
          </div>
          {isManager ? (
            <button className="button button-quiet alert-cta" onClick={() => onOrder(product)}>
              Create order <ArrowRight size={14} />
            </button>
          ) : (
            <span className="table-locked-note alert-cta" style={{ marginLeft: 'auto' }} title="Reorder PO creation restricted to Store Managers">
              <Lock size={11} /> Manager Reorder Only
            </span>
          )}
        </article>
      ))}
    </div>
  </>
}

/* Modals */
function AddProductModal({ isOpen, onClose, onAdd, categories }: {
  isOpen: boolean; onClose: () => void; onAdd: (product: Product) => void; categories: string[]
}) {
  const [name, setName] = useState('')
  const [sku, setSku] = useState('')
  const [category, setCategory] = useState(categories[0] || 'Pantry')
  const [price, setPrice] = useState(199)
  const [cost, setCost] = useState(120)
  const [stock, setStock] = useState(24)
  const [supplier, setSupplier] = useState('Northstar Provisions')
  const [leadTime, setLeadTime] = useState(2)
  const [image, setImage] = useState('📦')
  const [barcode, setBarcode] = useState('')

  if (!isOpen) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !sku.trim()) return
    const newProduct: Product = {
      id: Date.now(),
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      category,
      price: Number(price),
      cost: Number(cost),
      stock: Number(stock),
      dailyDemand: 2.5,
      supplier,
      leadTime: Number(leadTime),
      image: image || '📦',
      barcode: barcode.trim() || String(Date.now()).slice(-12),
      taxRate: 5,
    }
    onAdd(newProduct)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Catalog Product</h2>
          <button className="icon-button" onClick={onClose}><X size={17} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Product Name</label>
                <input required autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Organic Chia Seeds 250g" />
              </div>
              <div className="form-group">
                <label>SKU Code</label>
                <input required value={sku} onChange={e => setSku(e.target.value)} placeholder="e.g. PAN-009" />
              </div>
              <div className="form-group">
                <label>Barcode / UPC</label>
                <input value={barcode} onChange={e => setBarcode(e.target.value)} placeholder="e.g. 890100000099" />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={category} onChange={e => setCategory(e.target.value)}>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Icon / Emoji</label>
                <input value={image} onChange={e => setImage(e.target.value)} placeholder="e.g. 🌾" />
              </div>
              <div className="form-group">
                <label>Selling Price (₹)</label>
                <input type="number" min="1" step="1" required value={price} onChange={e => setPrice(Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label>Cost Price (₹)</label>
                <input type="number" min="1" step="1" required value={cost} onChange={e => setCost(Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label>Initial Stock (Units)</label>
                <input type="number" min="0" step="1" required value={stock} onChange={e => setStock(Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label>Supplier Lead Time (Days)</label>
                <input type="number" min="1" max="30" step="1" required value={leadTime} onChange={e => setLeadTime(Number(e.target.value))} />
              </div>
              <div className="form-group full-width">
                <label>Supplier Vendor</label>
                <select value={supplier} onChange={e => setSupplier(e.target.value)}>
                  {['Northstar Provisions', 'Greenline Wholesale', 'Daily Harvest Co.', 'Cedar & Stone Foods', 'Clearwater Trading'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary"><Plus size={15} /> Add to Catalog</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function CreatePOModal({ isOpen, onClose, products, onCreate }: {
  isOpen: boolean; onClose: () => void; products: Product[]; onCreate: (product: Product, quantity: number) => void
}) {
  const [selectedProductId, setSelectedProductId] = useState<number>(products[0]?.id || 1)
  const [quantity, setQuantity] = useState<number>(20)

  if (!isOpen) return null

  const selectedProduct = products.find(p => p.id === selectedProductId) || products[0]
  const totalCost = (selectedProduct?.cost || 0) * quantity

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedProduct) return
    onCreate(selectedProduct, Number(quantity))
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create Supplier Purchase Order</h2>
          <button className="icon-button" onClick={onClose}><X size={17} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Select Product to Restock</label>
              <select value={selectedProductId} onChange={e => setSelectedProductId(Number(e.target.value))}>
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku}) · {p.stock} in stock · Supplier: {p.supplier}
                  </option>
                ))}
              </select>
            </div>

            {selectedProduct && (
              <div className="profile-shift-box" style={{ margin: '4px 0' }}>
                <div className="shift-row">
                  <span>Assigned Supplier:</span>
                  <strong>{selectedProduct.supplier}</strong>
                </div>
                <div className="shift-row">
                  <span>Current Stock Level:</span>
                  <strong>{selectedProduct.stock} units ({statusFor(selectedProduct)})</strong>
                </div>
                <div className="shift-row">
                  <span>Supplier Lead Time:</span>
                  <strong>{selectedProduct.leadTime} days delivery</strong>
                </div>
                <div className="shift-row">
                  <span>Unit Wholesale Cost:</span>
                  <strong>{fmt(selectedProduct.cost)} / unit</strong>
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Order Quantity (Units)</label>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={quantity}
                onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
              />
            </div>

            <div className="totals-row" style={{ padding: '10px 0', borderTop: '1px solid var(--line)' }}>
              <span>Total Estimated PO Cost:</span>
              <b style={{ fontSize: '14px', color: 'var(--ink)' }}>{fmt(totalCost)}</b>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary"><Truck size={15} /> Issue Purchase Order</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ReceiveShipmentModal({
  isOpen,
  onClose,
  purchaseOrders,
  onReceive,
}: {
  isOpen: boolean
  onClose: () => void
  purchaseOrders: PurchaseOrderRecord[]
  onReceive: (poId: number) => void
}) {
  if (!isOpen) return null

  const openOrders = purchaseOrders.filter(p => p.status !== 'RECEIVED')

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 640 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Receive Inbound Supplier Shipment</h2>
          <button className="icon-button" onClick={onClose}><X size={17} /></button>
        </div>
        <div className="modal-body">
          <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: 'var(--muted)' }}>
            Confirm arrival of supplier packages to automatically update on-hand store inventory.
          </p>

          {openOrders.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {openOrders.map(po => (
                <div
                  key={po.id}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: '8px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'var(--surface, #fafafa)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                      <b>{po.poNumber}</b>
                      <span className="status-badge low-stock" style={{ fontSize: '11px' }}>Pending</span>
                    </div>
                    <small style={{ color: 'var(--muted)', display: 'block' }}>
                      Supplier: <strong>{po.supplierName}</strong> · {po.totalItems} units · {fmt(po.total)}
                    </small>
                    {po.items && po.items.length > 0 && (
                      <small style={{ color: 'var(--ink)', marginTop: '2px', display: 'block' }}>
                        📦 {po.items.map(i => `${i.quantityOrdered}x ${i.productName}`).join(', ')}
                      </small>
                    )}
                  </div>
                  <button
                    className="button button-primary"
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                    onClick={() => onReceive(po.id)}
                  >
                    <PackageCheck size={14} /> Accept Delivery
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-cart" style={{ padding: '30px 0' }}>
              <span><CheckCircle2 size={28} style={{ color: '#477d5e' }} /></span>
              <b>All shipments received</b>
              <small>There are no pending supplier purchase orders waiting for delivery.</small>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button type="button" className="button button-quiet" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}

function ProfilePage({
  currentUser,
  onLogout,
  darkMode,
  setDarkMode,
  onNavigate,
  onNotice,
  apiAvailable,
  productsCount,
  sales,
}: {
  currentUser: AuthUser
  onLogout: () => void
  darkMode: boolean
  setDarkMode: (value: boolean | ((prev: boolean) => boolean)) => void
  onNavigate: (page: Page) => void
  onNotice: (msg: string) => void
  apiAvailable: boolean
  productsCount: number
  sales: SaleRecord[]
}) {
  const [activeTab, setActiveTab] = useState<'overview' | 'security' | 'preferences'>('overview')
  const [scannerAutoSubmit, setScannerAutoSubmit] = useState(true)
  const [soundFeedback, setSoundFeedback] = useState(true)
  const [stockToasts, setStockToasts] = useState(true)
  const [autoPrintReceipt, setAutoPrintReceipt] = useState(false)
  const [pinChangeOpen, setPinChangeOpen] = useState(false)
  const [currentPinAttempt, setCurrentPinAttempt] = useState('')
  const [newPinCandidate, setNewPinCandidate] = useState('')
  const [confirmPinCandidate, setConfirmPinCandidate] = useState('')
  const [pinUpdateError, setPinUpdateError] = useState('')
  const [showPinUpdate, setShowPinUpdate] = useState(false)

  const handleUpdatePin = (e: React.FormEvent) => {
    e.preventDefault()
    setPinUpdateError('')
    const stored = getStoredPins()
    const activeSaved = stored[currentUser.id]

    if (activeSaved && currentPinAttempt.trim() !== activeSaved) {
      setPinUpdateError('Current PIN is incorrect.')
      return
    }
    const cleanNew = newPinCandidate.trim()
    if (cleanNew.length < 4) {
      setPinUpdateError('New PIN must be at least 4 digits.')
      return
    }
    if (!/^\d{4,8}$/.test(cleanNew)) {
      setPinUpdateError('New PIN must contain numbers only (4 to 8 digits).')
      return
    }
    if (cleanNew !== confirmPinCandidate.trim()) {
      setPinUpdateError('New PIN and confirmation do not match.')
      return
    }

    saveStoredPin(currentUser.id, cleanNew)
    setCurrentPinAttempt('')
    setNewPinCandidate('')
    setConfirmPinCandidate('')
    setPinChangeOpen(false)
    onNotice(`Terminal security PIN for ${currentUser.name} updated successfully.`)
  }

  const totalTodaySales = useMemo(() => sales.reduce((sum, s) => sum + s.total, 0), [sales])
  const totalTodayOrders = sales.length
  const userStaffId = currentUser.id === 'user-manager' ? 'AU-8492' : 'AU-3104'

  return (
    <>
      <div className="page-heading compact-heading">
        <div>
          <div className="eyebrow"><span className="live-dot" /> STAFF & PROFILE · ID #{userStaffId}</div>
          <h1>{currentUser.role} Profile</h1>
          <p>Manage your store credentials, register station preferences, and session controls.</p>
        </div>
        <div className="heading-actions">
          <button
            className="button button-quiet"
            onClick={() => onNotice('Profile preferences saved successfully.')}
          >
            <Check size={15} /> Save Changes
          </button>
          <button
            className="button button-primary"
            onClick={() => onLogout()}
          >
            <Lock size={15} /> Lock Register
          </button>
        </div>
      </div>

      <div className="profile-page-grid">
        {/* Left Column: Profile Card */}
        <aside className="profile-sidebar">
          <div className="panel profile-hero-card">
            <div className="profile-hero-top">
              <div className="profile-hero-avatar-large" style={{ background: currentUser.avatarColor || '#477d5e' }}>
                {currentUser.initials}
              </div>
              <div className="profile-hero-info">
                <h2>{currentUser.name}</h2>
                <div className="profile-role-badge-row">
                  <span className="profile-role-pill">{currentUser.role}</span>
                  <span className="profile-badge-id">#{userStaffId}</span>
                </div>
                <p className="profile-meta-store">
                  <Store size={14} /> University Store · Faculty of Science, AU
                </p>
              </div>
            </div>

            <div className="profile-status-bar">
              <span className="live-dot" />
              <span>Active on {currentUser.station}</span>
            </div>

            <div className="profile-details-list">
              <div className="profile-detail-item">
                <span className="detail-icon"><Mail size={15} /></span>
                <div className="detail-content">
                  <span className="detail-label">Email Address</span>
                  <strong className="detail-value">{currentUser.email}</strong>
                </div>
              </div>
              <div className="profile-detail-item">
                <span className="detail-icon"><Phone size={15} /></span>
                <div className="detail-content">
                  <span className="detail-label">Phone Number</span>
                  <strong className="detail-value">+91 532 246 0107</strong>
                </div>
              </div>
              <div className="profile-detail-item">
                <span className="detail-icon"><MapPin size={15} /></span>
                <div className="detail-content">
                  <span className="detail-label">Campus & Location</span>
                  <strong className="detail-value">Faculty of Science, University of Allahabad, Prayagraj, UP - 211002</strong>
                </div>
              </div>
              <div className="profile-detail-item">
                <span className="detail-icon"><ShieldCheck size={15} /></span>
                <div className="detail-content">
                  <span className="detail-label">Access Level</span>
                  <strong className="detail-value">{currentUser.accessLevel || (currentUser.role === 'Store Manager' ? 'Super Admin · Full Permissions' : 'Cashier · Register Access')}</strong>
                </div>
              </div>
            </div>

            <div className="profile-shift-box">
              <div className="shift-row">
                <span>Shift Started</span>
                <strong>08:30 AM (5h 32m elapsed)</strong>
              </div>
              <div className="shift-row">
                <span>Register Assigned</span>
                <strong>{currentUser.station}</strong>
              </div>
              <div className="shift-row">
                <span>API Connection</span>
                <strong className={apiAvailable ? 'text-green' : 'text-amber'}>
                  {apiAvailable ? '● Connected (Spring Boot)' : '○ Local Offline Mode'}
                </strong>
              </div>
            </div>

            <div className="profile-action-box">
              <button
                className="button button-quiet full-width-btn"
                onClick={() => onLogout()}
              >
                <User size={15} /> Switch Cashier / Manager Session
              </button>
            </div>
          </div>
        </aside>

        {/* Right Column: Tabbed Content */}
        <section className="profile-main-content">
          <div className="profile-tab-header">
            <div className="filter-tabs">
              <button
                className={activeTab === 'overview' ? 'selected' : ''}
                onClick={() => setActiveTab('overview')}
              >
                <Activity size={14} /> Shift Overview & Activity
              </button>
              <button
                className={activeTab === 'security' ? 'selected' : ''}
                onClick={() => setActiveTab('security')}
              >
                <ShieldCheck size={14} /> Permissions & Security
              </button>
              <button
                className={activeTab === 'preferences' ? 'selected' : ''}
                onClick={() => setActiveTab('preferences')}
              >
                <Sun size={14} /> Display & Preferences
              </button>
            </div>
          </div>

          {activeTab === 'overview' && (
            <div className="profile-tab-pane">
              <div className="kpi-grid">
                <Kpi
                  icon={<CircleDollarSign size={18} />}
                  label="Sales Processed Today"
                  value={fmt(totalTodaySales)}
                  change="12.4%"
                  direction="up"
                  note="Register 01"
                  tone="green"
                />
                <Kpi
                  icon={<ShoppingBag size={18} />}
                  label="Orders Checked Out"
                  value={String(totalTodayOrders)}
                  change="8.2%"
                  direction="up"
                  note="vs. yesterday"
                  tone="blue"
                />
                <Kpi
                  icon={<Boxes size={18} />}
                  label="Catalog Managed"
                  value={`${productsCount} items`}
                  change="100%"
                  direction="up"
                  note="Active inventory"
                  tone="amber"
                />
                <Kpi
                  icon={<Clock3 size={18} />}
                  label="Avg. Checkout Time"
                  value="1m 18s"
                  change="14%"
                  direction="up"
                  note="Speed efficiency"
                  tone="coral"
                />
              </div>

              <div className="panel profile-section-panel">
                <div className="panel-heading">
                  <div>
                    <span className="section-kicker">AUDIT LOG · TODAY</span>
                    <h2>Recent Register & Stock Activity</h2>
                  </div>
                  <button className="button button-quiet" onClick={() => onNavigate('Sales')}>
                    View All Sales <ArrowRight size={14} />
                  </button>
                </div>
                <div className="recent-list">
                  {sales.slice(0, 4).map(sale => {
                    const parts = (sale.customerName || 'Walk-in customer').trim().split(/\s+/)
                    const initials = parts.length > 1
                      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
                      : (parts[0].slice(0, 2).toUpperCase() || 'WC')
                    let timeFormatted = 'Just now'
                    if (sale.createdAt) {
                      try {
                        const d = new Date(sale.createdAt)
                        if (!isNaN(d.getTime())) {
                          timeFormatted = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
                        }
                      } catch {}
                    }
                    return (
                      <div className="recent-row" key={sale.id}>
                        <span className="customer-avatar">{initials}</span>
                        <div className="recent-info">
                          <strong>Completed Sale #{sale.invoiceNumber}</strong>
                          <small>Customer: {sale.customerName} · {sale.itemCount} items · {sale.paymentMethod} Payment</small>
                        </div>
                        <div className="recent-amount">
                          <b>{fmt(sale.total)}</b>
                          <small>{timeFormatted} · Register 01</small>
                        </div>
                      </div>
                    )
                  })}
                  {!sales.length && <div className="empty-table">No sales recorded yet.</div>}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (() => {
            const isManager = currentUser.role === 'Store Manager'
            const rolePermissions = isManager
              ? [
                  {
                    title: 'Point of Sale Checkout',
                    tag: 'Full Access',
                    tagType: 'full',
                    state: 'active',
                    iconType: 'check',
                    desc: 'Create invoices, apply custom line discounts, scan barcodes, and tender Cash/Card/UPI.'
                  },
                  {
                    title: 'Inventory & Catalog Control',
                    tag: 'Full Access',
                    tagType: 'full',
                    state: 'active',
                    iconType: 'check',
                    desc: 'Add new items, adjust stock counts, modify safety reorder thresholds, and update lead times.'
                  },
                  {
                    title: 'Supplier Purchasing & POs',
                    tag: 'Full Access',
                    tagType: 'full',
                    state: 'active',
                    iconType: 'check',
                    desc: 'Generate purchase orders, approve JIT reorder suggestions, and confirm supplier shipments.'
                  },
                  {
                    title: 'Financial Reports & Analytics',
                    tag: 'Full Access',
                    tagType: 'full',
                    state: 'active',
                    iconType: 'check',
                    desc: 'Export sales reports, view margins, revenue velocity, and store turnover statistics.'
                  },
                  {
                    title: 'Price & Tax Overrides',
                    tag: 'Supervisor',
                    tagType: 'supervisor',
                    state: 'active',
                    iconType: 'check',
                    desc: 'Authority to override item selling prices, change GST rates, and approve manager discounts.'
                  },
                  {
                    title: 'Shift & Cash Reconciliation',
                    tag: 'Supervisor',
                    tagType: 'supervisor',
                    state: 'active',
                    iconType: 'check',
                    desc: 'Close register batches, reconcile cash drawers, audit cashier transactions, and lock terminal.'
                  }
                ]
              : [
                  {
                    title: 'Point of Sale Checkout',
                    tag: 'Standard Access',
                    tagType: 'standard',
                    state: 'active',
                    iconType: 'check',
                    desc: 'Scan barcodes, process customer cart checkouts, issue digital receipts, and tender payments.'
                  },
                  {
                    title: 'Stock & Inventory Lookup',
                    tag: 'Read Only',
                    tagType: 'limited',
                    state: 'limited',
                    iconType: 'eye',
                    desc: 'Search product catalog, check live on-hand quantities, and view product prices. Item edits restricted.'
                  },
                  {
                    title: 'Customer Selection & Profiles',
                    tag: 'Standard Access',
                    tagType: 'standard',
                    state: 'active',
                    iconType: 'check',
                    desc: 'Assign walk-in or university student/faculty customer profiles and apply eligible standard promotions.'
                  },
                  {
                    title: 'Supplier Purchasing & POs',
                    tag: 'Manager Restricted',
                    tagType: 'restricted',
                    state: 'restricted',
                    iconType: 'lock',
                    desc: 'Creating vendor purchase orders and receiving incoming vendor freight shipments are locked to Managers.'
                  },
                  {
                    title: 'Financial Reports & Margins',
                    tag: 'Manager Restricted',
                    tagType: 'restricted',
                    state: 'restricted',
                    iconType: 'lock',
                    desc: 'Access to unit cost prices, gross profit margins, revenue velocity, and accounting export tools is restricted.'
                  },
                  {
                    title: 'Price & Tax Overrides',
                    tag: 'Supervisor Override Required',
                    tagType: 'restricted',
                    state: 'restricted',
                    iconType: 'lock',
                    desc: 'Manual price adjustments, tax exemption overrides, and custom line discounts require Manager authorization PIN.'
                  }
                ]

            return (
              <div className="profile-tab-pane">
                <div className="panel profile-section-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="section-kicker">ROLE-BASED ACCESS CONTROL (RBAC)</span>
                      <h2>Active Role Permissions & Security Capabilities</h2>
                    </div>
                    <span className={`status-badge ${isManager ? 'healthy' : 'blue'}`}>
                      <CheckCircle2 size={12} /> {currentUser.role} Verified
                    </span>
                  </div>
                  <p className="section-desc">
                    {isManager
                      ? `${currentUser.name} holds Administrator and Store Manager privileges across the University Store instance with full catalog, purchasing, and supervisor overrides.`
                      : `${currentUser.name} holds Cashier permissions on ${currentUser.station}. Standard point-of-sale checkout and inventory lookup are enabled; administrative purchasing, pricing overrides, and financial reports require Manager authorization.`}
                  </p>

                  <div className="permission-grid">
                    {rolePermissions.map(perm => (
                      <div key={perm.title} className={`permission-card ${perm.state}`}>
                        <div className={`permission-icon-box ${perm.state}`}>
                          {perm.iconType === 'check' && <CheckCircle2 size={18} />}
                          {perm.iconType === 'eye' && <Eye size={18} />}
                          {perm.iconType === 'lock' && <Lock size={18} />}
                        </div>
                        <div className="permission-info">
                          <div className="permission-title-row">
                            <strong>{perm.title}</strong>
                            <span className={`perm-tag ${perm.tagType}`}>{perm.tag}</span>
                          </div>
                          <small>{perm.desc}</small>
                        </div>
                      </div>
                    ))}
                  </div>

                    <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--line)' }}>
                      <div className="panel-heading" style={{ marginBottom: '8px' }}>
                        <div>
                          <span className="section-kicker">CREDENTIAL ENFORCEMENT</span>
                          <h2 style={{ fontSize: '15px' }}>Terminal Security PIN</h2>
                        </div>
                        <span className="status-badge healthy">
                          <ShieldCheck size={12} /> PIN Enforced
                        </span>
                      </div>
                      <p className="section-desc" style={{ marginBottom: '12px' }}>
                        Your terminal PIN is required each time you enter or unlock the application. Only your configured PIN is accepted.
                      </p>

                      {!pinChangeOpen ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'var(--canvas)', border: '1px solid var(--line)', borderRadius: '8px' }}>
                          <div>
                            <strong style={{ fontSize: '12px', display: 'block' }}>Active PIN Protection</strong>
                            <small style={{ color: 'var(--muted)', fontSize: '11px' }}>Enforced for {currentUser.role} ({currentUser.name})</small>
                          </div>
                          <button
                            type="button"
                            className="button button-quiet"
                            onClick={() => {
                              setPinChangeOpen(true)
                              setPinUpdateError('')
                            }}
                          >
                            <Lock size={14} /> Change Security PIN
                          </button>
                        </div>
                      ) : (
                        <form onSubmit={handleUpdatePin} style={{ padding: '16px', background: 'var(--canvas)', border: '1px solid var(--line)', borderRadius: '8px' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                            <div className="login-form-group">
                              <label style={{ fontSize: '11px', fontWeight: 600 }}>Current PIN</label>
                              <input
                                type={showPinUpdate ? 'text' : 'password'}
                                inputMode="numeric"
                                maxLength={8}
                                placeholder="Enter current PIN"
                                value={currentPinAttempt}
                                onChange={e => setCurrentPinAttempt(e.target.value)}
                                style={{ width: '100%', padding: '8px 10px', fontSize: '12px', borderRadius: '6px', border: '1px solid var(--line)', background: 'var(--surface)', color: 'inherit' }}
                              />
                            </div>
                            <div className="login-form-group">
                              <label style={{ fontSize: '11px', fontWeight: 600 }}>New 4-digit PIN</label>
                              <input
                                type={showPinUpdate ? 'text' : 'password'}
                                inputMode="numeric"
                                maxLength={8}
                                placeholder="Enter new PIN"
                                value={newPinCandidate}
                                onChange={e => setNewPinCandidate(e.target.value)}
                                style={{ width: '100%', padding: '8px 10px', fontSize: '12px', borderRadius: '6px', border: '1px solid var(--line)', background: 'var(--surface)', color: 'inherit' }}
                              />
                            </div>
                            <div className="login-form-group">
                              <label style={{ fontSize: '11px', fontWeight: 600 }}>Confirm New PIN</label>
                              <input
                                type={showPinUpdate ? 'text' : 'password'}
                                inputMode="numeric"
                                maxLength={8}
                                placeholder="Confirm new PIN"
                                value={confirmPinCandidate}
                                onChange={e => setConfirmPinCandidate(e.target.value)}
                                style={{ width: '100%', padding: '8px 10px', fontSize: '12px', borderRadius: '6px', border: '1px solid var(--line)', background: 'var(--surface)', color: 'inherit' }}
                              />
                            </div>
                          </div>

                          {pinUpdateError && (
                            <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '10px' }}>
                              {pinUpdateError}
                            </div>
                          )}

                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '14px' }}>
                            <button type="submit" className="button button-primary">
                              <Check size={14} /> Update PIN
                            </button>
                            <button
                              type="button"
                              className="button button-quiet"
                              onClick={() => {
                                setPinChangeOpen(false)
                                setCurrentPinAttempt('')
                                setNewPinCandidate('')
                                setConfirmPinCandidate('')
                                setPinUpdateError('')
                              }}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              className="button button-quiet"
                              style={{ marginLeft: 'auto', fontSize: '11px' }}
                              onClick={() => setShowPinUpdate(!showPinUpdate)}
                            >
                              {showPinUpdate ? <EyeOff size={13} /> : <Eye size={13} />}
                              {showPinUpdate ? 'Hide' : 'Show'}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                </div>
              </div>
            )
          })()}

          {activeTab === 'preferences' && (
            <div className="profile-tab-pane">
              <div className="panel profile-section-panel">
                <div className="panel-heading">
                  <div>
                    <span className="section-kicker">TERMINAL SETTINGS</span>
                    <h2>Display, Sound & POS Preferences</h2>
                  </div>
                </div>
                <p className="section-desc">
                  Customize the look, feedback, and checkout automation for this station.
                </p>

                <div className="settings-options-list">
                  <div className="setting-row">
                    <div className="setting-info">
                      <strong>Dark Mode Appearance</strong>
                      <small>Toggle between Clean Slate Light and Modern Dark themes.</small>
                    </div>
                    <button
                      className={`button ${darkMode ? 'button-primary' : 'button-quiet'}`}
                      onClick={() => {
                        setDarkMode(prev => !prev)
                        onNotice(`Switched to ${darkMode ? 'Slate Light' : 'Slate Dark'} theme.`)
                      }}
                    >
                      {darkMode ? <Moon size={15} /> : <Sun size={15} />}
                      <span>{darkMode ? 'Dark Slate' : 'Light Slate'}</span>
                    </button>
                  </div>

                  <div className="setting-row">
                    <div className="setting-info">
                      <strong>Barcode Scanner Auto-Submit</strong>
                      <small>Automatically add item to basket when barcode or Enter is pressed.</small>
                    </div>
                    <button
                      className={`button ${scannerAutoSubmit ? 'button-primary' : 'button-quiet'}`}
                      onClick={() => {
                        setScannerAutoSubmit(!scannerAutoSubmit)
                        onNotice(`Barcode auto-submit ${!scannerAutoSubmit ? 'enabled' : 'disabled'}.`)
                      }}
                    >
                      <Check size={14} />
                      <span>{scannerAutoSubmit ? 'Enabled' : 'Disabled'}</span>
                    </button>
                  </div>

                  <div className="setting-row">
                    <div className="setting-info">
                      <strong>POS Audio & Beep Feedback</strong>
                      <small>Play subtle audio confirmation chime upon scanning product.</small>
                    </div>
                    <button
                      className={`button ${soundFeedback ? 'button-primary' : 'button-quiet'}`}
                      onClick={() => {
                        setSoundFeedback(!soundFeedback)
                        onNotice(`Sound feedback ${!soundFeedback ? 'enabled' : 'disabled'}.`)
                      }}
                    >
                      <Check size={14} />
                      <span>{soundFeedback ? 'Enabled' : 'Disabled'}</span>
                    </button>
                  </div>

                  <div className="setting-row">
                    <div className="setting-info">
                      <strong>Critical Stock Alert Notifications</strong>
                      <small>Display toast alerts when products drop below their safe reorder threshold.</small>
                    </div>
                    <button
                      className={`button ${stockToasts ? 'button-primary' : 'button-quiet'}`}
                      onClick={() => {
                        setStockToasts(!stockToasts)
                        onNotice(`Stock alert toasts ${!stockToasts ? 'enabled' : 'disabled'}.`)
                      }}
                    >
                      <Check size={14} />
                      <span>{stockToasts ? 'Enabled' : 'Disabled'}</span>
                    </button>
                  </div>

                  <div className="setting-row">
                    <div className="setting-info">
                      <strong>Auto-Print Thermal Receipt</strong>
                      <small>Send digital receipt command to printer immediately upon sale completion.</small>
                    </div>
                    <button
                      className={`button ${autoPrintReceipt ? 'button-primary' : 'button-quiet'}`}
                      onClick={() => {
                        setAutoPrintReceipt(!autoPrintReceipt)
                        onNotice(`Receipt auto-print ${!autoPrintReceipt ? 'enabled' : 'disabled'}.`)
                      }}
                    >
                      <Check size={14} />
                      <span>{autoPrintReceipt ? 'Enabled' : 'Disabled'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  )
}

