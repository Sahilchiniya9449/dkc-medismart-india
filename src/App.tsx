import { useMemo, useState } from 'react'
import {
  Activity, BarChart3, Boxes, ClipboardList, CreditCard, FileText,
  LayoutDashboard, Menu, Package, Plus, Search, Settings, ShoppingCart,
  Truck, Users, X, IndianRupee, CalendarClock, AlertTriangle
} from 'lucide-react'

type Page =
  | 'Overview' | 'Billing' | 'Inventory' | 'Purchases' | 'Products'
  | 'Suppliers' | 'Customers' | 'Expenses' | 'Reports' | 'Settings'

const navigation: { label: Page; icon: typeof LayoutDashboard }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Billing', icon: ShoppingCart },
  { label: 'Inventory', icon: Boxes },
  { label: 'Purchases', icon: ClipboardList },
  { label: 'Products', icon: Package },
  { label: 'Suppliers', icon: Truck },
  { label: 'Customers', icon: Users },
  { label: 'Expenses', icon: CreditCard },
  { label: 'Reports', icon: BarChart3 },
  { label: 'Settings', icon: Settings },
]

const descriptions: Record<Page, string> = {
  Overview: 'Your store activity at a glance.',
  Billing: 'Create a customer bill and record payment.',
  Inventory: 'Monitor available stock and expiry dates.',
  Purchases: 'Record stock received from suppliers.',
  Products: 'Manage barcode and non-barcode medicines.',
  Suppliers: 'Keep supplier details in one place.',
  Customers: 'View and manage customer records.',
  Expenses: 'Record day-to-day store expenses.',
  Reports: 'Review sales, purchases and stock reports.',
  Settings: 'Store profile and application preferences.',
}

function App() {
  const [page, setPage] = useState<Page>('Overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')

  const filteredNavigation = useMemo(
    () => navigation.filter(item => item.label.toLowerCase().includes(search.toLowerCase())),
    [search],
  )

  function openPage(nextPage: Page) {
    setPage(nextPage)
    setMenuOpen(false)
    setNotice('')
  }

  return (
    <div className="app-shell">
      {menuOpen && <button className="scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark">DKC</div>
          <div className="brand-name"><strong>MediSmart</strong><span>INDIA</span></div>
          <button className="icon-button mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19} /></button>
        </div>

        <div className="store-card">
          <span className="store-dot" />
          <div><strong>SAHIL MEDICOS</strong><small>Store Owner Panel</small></div>
        </div>

        <label className="nav-search">
          <Search size={16} />
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search menu" />
        </label>

        <p className="nav-heading">WORKSPACE</p>
        <nav className="nav-list">
          {filteredNavigation.map(item => {
            const Icon = item.icon
            return (
              <button key={item.label} className={`nav-item ${page === item.label ? 'active' : ''}`} onClick={() => openPage(item.label)}>
                <Icon size={18} /><span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="plan-card"><span className="plan-dot" /><div><strong>Starter workspace</strong><small>Interface preview</small></div></div>
          <small className="version">DKC.MediSmart India · v0.2</small>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div className="breadcrumb">SAHIL MEDICOS <span>/</span> {page}</div>
          <div className="topbar-right"><span className="status-dot" /> Preview mode</div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div><p className="eyebrow">MEDICAL RETAIL MANAGEMENT</p><h1>{page}</h1><p className="page-description">{descriptions[page]}</p></div>
            <button className="primary-button" onClick={() => setNotice(`${page}: this screen is a starter preview. Database actions will be connected after setup.`)}><Plus size={17} /> Quick action</button>
          </div>

          {notice && <div className="notice"><AlertTriangle size={17} /><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16} /></button></div>}

          {!import.meta.env.VITE_SUPABASE_URL && (
            <div className="setup-notice"><Activity size={18} /><div><strong>Setup pending</strong><span>This is the starter interface. Supabase connection and live store data are not configured yet.</span></div></div>
          )}

          {page === 'Overview' ? <Overview onNavigate={openPage} /> : <Workspace page={page} onNotice={setNotice} />}
          <footer>© 2026 DKC.MediSmart India <span>Starter interface · Not connected to live data</span></footer>
        </div>
      </main>
    </div>
  )
}

function Overview({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const stats = [
    { label: "Today's Sales", value: '₹0.00', note: 'No bills recorded yet', icon: IndianRupee },
    { label: 'Total Products', value: '0', note: 'Barcode and general medicines', icon: Package },
    { label: 'Low Stock', value: '0', note: 'Items need attention', icon: Activity },
    { label: 'Near Expiry', value: '0', note: 'Check batch dates', icon: CalendarClock },
  ]
  return (
    <>
      <section className="stats-grid">
        {stats.map(stat => {
          const Icon = stat.icon
          return <article className="stat-card" key={stat.label}><div className="stat-top"><span>{stat.label}</span><div className="stat-icon"><Icon size={18} /></div></div><strong>{stat.value}</strong><small>{stat.note}</small></article>
        })}
      </section>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading"><div><h2>Quick actions</h2><p>Common store tasks</p></div></div>
          <div className="quick-grid">
            <QuickAction icon={ShoppingCart} title="New Bill" detail="Create customer bill" onClick={() => onNavigate('Billing')} />
            <QuickAction icon={Package} title="Add Product" detail="Add medicine details" onClick={() => onNavigate('Products')} />
            <QuickAction icon={ClipboardList} title="New Purchase" detail="Record stock purchase" onClick={() => onNavigate('Purchases')} />
            <QuickAction icon={BarChart3} title="View Reports" detail="Check store summaries" onClick={() => onNavigate('Reports')} />
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading"><div><h2>Store status</h2><p>Initial setup checklist</p></div></div>
          <ul className="check-list">
            <li><span className="check-mark">1</span><div><strong>Store profile</strong><small>SAHIL MEDICOS · Rawala Mandi</small></div><em>Added</em></li>
            <li><span className="check-mark muted">2</span><div><strong>Connect database</strong><small>Supabase connection is pending</small></div><em className="pending">Pending</em></li>
            <li><span className="check-mark muted">3</span><div><strong>Test billing and stock</strong><small>Test after database connection</small></div><em className="pending">Pending</em></li>
          </ul>
        </section>
      </div>
      <section className="panel bottom-panel">
        <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest store transactions</p></div></div>
        <div className="empty-state"><FileText size={26} /><strong>No activity yet</strong><span>Live sales and purchase records will appear here after database setup.</span></div>
      </section>
    </>
  )
}

function QuickAction({ icon: Icon, title, detail, onClick }: { icon: typeof ShoppingCart; title: string; detail: string; onClick: () => void }) {
  return <button className="quick-action" onClick={onClick}><span className="quick-icon"><Icon size={19} /></span><span><strong>{title}</strong><small>{detail}</small></span><span className="quick-arrow">›</span></button>
}

function Workspace({ page, onNotice }: { page: Page; onNotice: (message: string) => void }) {
  const labels: Record<Page, string[]> = {
    Overview: [], Billing: ['Customer name', 'Mobile number', 'Medicine / barcode', 'Quantity'],
    Inventory: ['Medicine', 'Batch number', 'Available quantity', 'Expiry date'],
    Purchases: ['Supplier', 'Invoice number', 'Purchase date', 'Total amount'],
    Products: ['Medicine name', 'Company', 'Barcode (optional)', 'MRP'],
    Suppliers: ['Supplier name', 'Mobile number', 'Address', 'GSTIN (optional)'],
    Customers: ['Customer name', 'Mobile number', 'Address'],
    Expenses: ['Expense category', 'Description', 'Amount', 'Date'],
    Reports: ['Sales summary', 'Purchase summary', 'Stock summary', 'Expiry summary'],
    Settings: ['Store name', 'Owner name', 'Mobile number', 'City'],
  }
  return (
    <section className="panel workspace-panel">
      <div className="panel-heading"><div><h2>{page} workspace</h2><p>Starter layout for the next development step</p></div><span className="preview-tag">PREVIEW</span></div>
      <div className="field-preview-grid">
        {labels[page].map(label => <label className="field-preview" key={label}><span>{label}</span><input placeholder={`${label} will appear here`} disabled /></label>)}
      </div>
      <div className="workspace-footer"><span><AlertTriangle size={16} /> Live save is not connected yet.</span><button className="secondary-button" onClick={() => onNotice(`${page} module is a visual starter only. We will connect its database functions next.`)}>What comes next?</button></div>
    </section>
  )
}

export default App
