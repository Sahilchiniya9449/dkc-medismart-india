import { useState } from 'react'
import { Activity, BadgeIndianRupee, BarChart3, Boxes, ClipboardList, CreditCard, FileText, LayoutDashboard, LogOut, Menu, Package, Plus, Search, Settings, ShoppingCart, Truck, Users, X } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const supabaseReady = Boolean(supabaseUrl && supabaseKey && !supabaseUrl.includes('YOUR-PROJECT') && !supabaseKey.includes('YOUR_'))
export const supabase = supabaseReady ? createClient(supabaseUrl!, supabaseKey!) : null

const nav = [
  { label: 'Overview', icon: LayoutDashboard }, { label: 'Billing', icon: ShoppingCart },
  { label: 'Inventory', icon: Boxes }, { label: 'Purchases', icon: ClipboardList },
  { label: 'Products', icon: Package }, { label: 'Suppliers', icon: Truck },
  { label: 'Customers', icon: Users }, { label: 'Expenses', icon: CreditCard },
  { label: 'Reports', icon: BarChart3 }, { label: 'Settings', icon: Settings }
]
const stats = [
  { label: "Today's Sales", value: '₹0.00', note: 'No bills recorded yet', icon: BadgeIndianRupee },
  { label: 'Total Products', value: '0', note: 'Barcode + general medicines', icon: Package },
  { label: 'Low Stock', value: '0', note: 'Items need attention', icon: Activity },
  { label: 'Near Expiry', value: '0', note: 'Check batch dates', icon: FileText }
]
export default function App() {
  const [page, setPage] = useState('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [showLogin, setShowLogin] = useState(false)

  async function signIn(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) { setMessage('Supabase connection details are not configured yet. Do not enter passwords until setup is complete.'); return }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setMessage(error ? error.message : 'Login request completed.')
  }
  const active = nav.find(n => n.label === page)
  return <div className="app">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark">DKC</div><div><b>MediSmart</b><small>INDIA</small></div><button className="close-menu" onClick={() => setMobileOpen(false)}><X size={19}/></button></div>
      <div className="store-switch"><span className="store-dot"/> <div><b>SAHIL MEDICOS</b><small>Store Owner Panel</small></div></div>
      <p className="nav-caption">WORKSPACE</p>
      <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.label} className={page === item.label ? 'nav-item active' : 'nav-item'} onClick={() => {setPage(item.label);setMobileOpen(false)}}><Icon size={18}/><span>{item.label}</span></button> })}</nav>
      <div className="sidebar-bottom"><div className="trial"><b>Starter workspace</b><small>Demo interface · Not connected</small></div><button className="nav-item" onClick={() => setShowLogin(true)}><LogOut size={18}/> <span>Login / Connect</span></button></div>
    </aside>
    {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu"/>}
    <main className="main">
      <header className="topbar"><button className="menu-btn" onClick={() => setMobileOpen(true)}><Menu/></button><div className="crumb">DKC.MediSmart India <span>/</span> {page}</div><div className="top-actions"><span className="status"><i/> Demo mode</span><button className="avatar" onClick={() => setShowLogin(true)}>S</button></div></header>
      <section className="content">
        <div className="welcome"><div><p className="eyebrow">MEDICAL RETAIL MANAGEMENT</p><h1>{page === 'Overview' ? 'Good day, Sahil' : page}</h1><p className="sub">Manage your medical store from one simple workspace.</p></div><button className="primary" onClick={() => setPage('Billing')}><Plus size={17}/> New Bill</button></div>
        {!supabaseReady && <div className="notice"><b>Setup pending:</b> This is the first interface preview. Supabase is not connected yet. No real store data is being read or saved.</div>}
        {page === 'Overview' ? <>
          <div className="stat-grid">{stats.map(s => {const Icon=s.icon;return <div className="stat-card" key={s.label}><div className="stat-top"><span>{s.label}</span><Icon size={19}/></div><strong>{s.value}</strong><small>{s.note}</small></div>})}</div>
          <div className="panel-grid"><section className="panel"><div className="panel-head"><div><h2>Quick actions</h2><p>Common store tasks</p></div></div><div className="quick-grid"><button onClick={()=>setPage('Billing')}><ShoppingCart/><b>Create bill</b><small>Start a customer sale</small></button><button onClick={()=>setPage('Inventory')}><Boxes/><b>View stock</b><small>Check medicine inventory</small></button><button onClick={()=>setPage('Purchases')}><ClipboardList/><b>Record purchase</b><small>Add incoming stock</small></button><button onClick={()=>setPage('Products')}><Package/><b>Add medicine</b><small>Barcode or general item</small></button></div></section>
          <section className="panel"><div className="panel-head"><div><h2>Store status</h2><p>Initial setup checklist</p></div></div><div className="check-row"><span className="check pending">1</span><div><b>Connect Supabase</b><small>Use your existing project securely</small></div><span className="tag pending-tag">Pending</span></div><div className="check-row"><span className="check pending">2</span><div><b>Verify store access</b><small>Confirm SAHIL MEDICOS owner login</small></div><span className="tag pending-tag">Pending</span></div><div className="check-row"><span className="check pending">3</span><div><b>Test billing and stock</b><small>Before using with real customers</small></div><span className="tag pending-tag">Pending</span></div></section></div>
        </> : <section className="panel page-panel"><div className="panel-head"><div><h2>{page} workspace</h2><p>This section is a starter screen; database operations will be added after schema verification.</p></div><div className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${page.toLowerCase()}...`}/></div></div><div className="empty"><div className="empty-icon"><Package size={26}/></div><b>{page} is not connected yet</b><p>We will connect this screen to your existing Supabase tables and test it before using real data.</p>{page==='Billing' && <div className="bill-fields"><input placeholder="Customer name" disabled/><input placeholder="Barcode / medicine name" disabled/><input placeholder="Quantity" disabled/><button disabled className="primary">Save bill (setup pending)</button></div>}</div></section>}
        <footer>DKC.MediSmart India <span>·</span> Version 0.1 starter preview <span>·</span> Demo only</footer>
      </section>
    </main>
    {showLogin && <div className="modal-backdrop" onClick={()=>setShowLogin(false)}><form className="modal" onSubmit={signIn} onClick={e=>e.stopPropagation()}><button type="button" className="modal-close" onClick={()=>setShowLogin(false)}><X/></button><h2>Connect store login</h2><p>Login will work only after Supabase URL and public anon key are configured.</p><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="primary full">Continue</button>{message && <small className="message">{message}</small>}</form></div>}
  </div>
}
