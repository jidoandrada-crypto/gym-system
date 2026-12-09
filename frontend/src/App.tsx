import { useEffect, useState, type FormEvent } from 'react'

type Screen = 'home' | 'plans' | 'camera' | 'maintenance' | 'records' | 'accounts'
type MaintenanceView = 'schedule' | 'equipment' | 'fault'
type RecordView = 'members' | 'checkins' | 'payments' | 'expenses'
type AccountRole = 'ADMIN' | 'MANAGER' | 'MAINTENANCE'
type StaffRole = Exclude<AccountRole, 'ADMIN'>

interface Account {
  username: string
  role: AccountRole
  salt: string
  passwordHash: string
}

interface Session {
  username: string
  role: AccountRole
}

interface MembershipPlan {
  id: string
  name: string
  price: number
  durationMonths: number
  type: string
  benefits: string[]
}

interface Member {
  id: string
  fullName: string
  role: string
  membershipPlanId: string
  membershipPlanName: string
}

interface Payment {
  id: string
  memberId: string
  memberName: string
  planName: string
  paymentMethod: string
  amount: number
  status: string
  createdAt: string
}

interface DemoData {
  planPrices: Record<string, number>
  addedMembers: Member[]
  addedPayments: Payment[]
  cancelledMemberIds: string[]
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'
const ACCOUNT_STORAGE_KEY = 'gym-system-demo-accounts'
const DEMO_DATA_STORAGE_KEY = 'gym-system-demo-data'
const EMPTY_DEMO_DATA: DemoData = { planPrices: {}, addedMembers: [], addedPayments: [], cancelledMemberIds: [] }

const DEMO_PLANS: MembershipPlan[] = [
  { id: 'monthly', name: 'Monthly Plan', price: 1500, durationMonths: 1, type: 'MONTHLY', benefits: ['Full gym access', 'Valid for one month'] },
  { id: 'quarterly', name: 'Quarterly Plan', price: 4500, durationMonths: 3, type: 'QUARTERLY', benefits: ['Full gym access', 'Valid for three months'] },
  { id: 'annual', name: 'Annual Plan', price: 12000, durationMonths: 12, type: 'ANNUAL', benefits: ['Full gym access', 'Valid for twelve months'] },
]

const DEMO_MEMBERS: Member[] = [
  { id: 'M1001', fullName: 'Gia Perez', role: 'MEMBER', membershipPlanId: 'monthly', membershipPlanName: 'Monthly Plan' },
  { id: 'M1002', fullName: 'Martin Santos', role: 'MEMBER', membershipPlanId: 'annual', membershipPlanName: 'Annual Plan' },
  { id: 'M1003', fullName: 'Dennis Gannulo', role: 'MEMBER', membershipPlanId: 'monthly', membershipPlanName: 'Monthly Plan' },
  { id: 'M1004', fullName: 'Ray Santos', role: 'MEMBER', membershipPlanId: 'quarterly', membershipPlanName: 'Quarterly Plan' },
  { id: 'M1005', fullName: 'Jean Dexter', role: 'MEMBER', membershipPlanId: 'monthly', membershipPlanName: 'Monthly Plan' },
  { id: 'M1006', fullName: 'Julius Bellisario', role: 'MEMBER', membershipPlanId: 'monthly', membershipPlanName: 'Monthly Plan' },
]

const DEMO_PAYMENTS: Payment[] = [
  { id: 'DEMO-M1001', memberId: 'M1001', memberName: 'Gia Perez', planName: 'Monthly Plan', paymentMethod: 'CASH', amount: 1500, status: 'PAID', createdAt: '2026-11-01T00:00:00Z' },
  { id: 'DEMO-M1002', memberId: 'M1002', memberName: 'Martin Santos', planName: 'Annual Plan', paymentMethod: 'GCASH', amount: 12000, status: 'PAID', createdAt: '2026-11-02T00:00:00Z' },
  { id: 'DEMO-M1003', memberId: 'M1003', memberName: 'Dennis Gannulo', planName: 'Monthly Plan', paymentMethod: 'GCASH', amount: 1500, status: 'PAID', createdAt: '2026-11-03T00:00:00Z' },
  { id: 'DEMO-M1004', memberId: 'M1004', memberName: 'Ray Santos', planName: 'Quarterly Plan', paymentMethod: 'CARD', amount: 4500, status: 'PENDING', createdAt: '2026-11-04T00:00:00Z' },
  { id: 'DEMO-M1005', memberId: 'M1005', memberName: 'Jean Dexter', planName: 'Monthly Plan', paymentMethod: 'CASH', amount: 1500, status: 'PAID', createdAt: '2026-11-05T00:00:00Z' },
  { id: 'DEMO-M1006', memberId: 'M1006', memberName: 'Julius Bellisario', planName: 'Monthly Plan', paymentMethod: 'CASH', amount: 1500, status: 'PAID', createdAt: '2026-11-06T00:00:00Z' },
]

function isStoredAccount(value: unknown): value is Account {
  if (typeof value !== 'object' || value === null) return false
  const account = value as Record<string, unknown>
  const isAdmin = account.role === 'ADMIN' && account.username === 'admin'
  const isStaff = (account.role === 'MANAGER' || account.role === 'MAINTENANCE')
    && typeof account.username === 'string'
    && account.username.toLowerCase() !== 'admin'
  return typeof account.username === 'string'
    && /^[a-zA-Z0-9._-]{3,30}$/.test(account.username)
    && (isAdmin || isStaff)
    && typeof account.salt === 'string'
    && typeof account.passwordHash === 'string'
}

function readStoredAccounts(): Account[] {
  const stored = localStorage.getItem(ACCOUNT_STORAGE_KEY)
  if (stored === null) return []
  const parsed: unknown = JSON.parse(stored)
  if (!Array.isArray(parsed) || !parsed.every(isStoredAccount)
    || new Set(parsed.map(account => account.username.toLowerCase())).size !== parsed.length) {
    throw new Error('Saved demo accounts are invalid. Clear this site’s local storage to continue.')
  }
  return parsed
}

function isMember(value: unknown): value is Member {
  if (typeof value !== 'object' || value === null) return false
  const member = value as Record<string, unknown>
  return typeof member.id === 'string'
    && typeof member.fullName === 'string'
    && typeof member.role === 'string'
    && typeof member.membershipPlanId === 'string'
    && typeof member.membershipPlanName === 'string'
}

function isPayment(value: unknown): value is Payment {
  if (typeof value !== 'object' || value === null) return false
  const payment = value as Record<string, unknown>
  return typeof payment.id === 'string'
    && typeof payment.memberId === 'string'
    && typeof payment.memberName === 'string'
    && typeof payment.planName === 'string'
    && typeof payment.paymentMethod === 'string'
    && typeof payment.amount === 'number'
    && typeof payment.status === 'string'
    && typeof payment.createdAt === 'string'
}

function hasValidDemoDataFields(value: unknown): value is Omit<DemoData, 'cancelledMemberIds'> {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Record<string, unknown>
  const prices = data.planPrices
  return typeof prices === 'object'
    && prices !== null
    && !Array.isArray(prices)
    && Object.values(prices).every(price => typeof price === 'number' && Number.isFinite(price) && price > 0)
    && Array.isArray(data.addedMembers)
    && data.addedMembers.every(isMember)
    && Array.isArray(data.addedPayments)
    && data.addedPayments.every(isPayment)
}

function isDemoData(value: unknown): value is DemoData {
  if (!hasValidDemoDataFields(value)) return false
  const cancelledMemberIds = (value as Record<string, unknown>).cancelledMemberIds
  return Array.isArray(cancelledMemberIds) && cancelledMemberIds.every(id => typeof id === 'string')
}

function isLegacyDemoData(value: unknown): value is Omit<DemoData, 'cancelledMemberIds'> {
  return hasValidDemoDataFields(value)
    && !Object.prototype.hasOwnProperty.call(value, 'cancelledMemberIds')
}

function readStoredDemoData(): DemoData {
  const stored = localStorage.getItem(DEMO_DATA_STORAGE_KEY)
  if (stored === null) return EMPTY_DEMO_DATA
  const parsed: unknown = JSON.parse(stored)
  if (isDemoData(parsed)) {
    return parsed
  }
  if (isLegacyDemoData(parsed)) {
    return { ...parsed, cancelledMemberIds: [] }
  }
  throw new Error('Saved demo plans or records are invalid. Clear this site’s local storage to continue.')
}

function mergeById<T extends { id: string }>(records: T[], localRecords: T[]): T[] {
  const ids = new Set(records.map(record => record.id))
  return [...records, ...localRecords.filter(record => !ids.has(record.id))]
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 120_000, hash: 'SHA-256' },
    key,
    256,
  )
  return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('')
}

function createSalt(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('')
}

async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`)
  if (!response.ok) {
    const detail = await response.text()
    throw new Error(detail || `API request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred'
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount)
}

function BackButton({ onClick }: { onClick: () => void }) {
  return <button className="back-button" onClick={onClick}>← &nbsp; BACK TO SITE</button>
}

function Login({
  accounts,
  storageError,
  onSuccess,
}: {
  accounts: Account[]
  storageError: string
  onSuccess: (session: Session) => void
}) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      if (username.trim().toLowerCase() === 'admin') {
        const adminAccount = accounts.find(account => account.role === 'ADMIN')
        const passwordMatches = adminAccount
          ? await hashPassword(password, adminAccount.salt) === adminAccount.passwordHash
          : password === 'password'
        if (passwordMatches) {
          onSuccess({ username: 'admin', role: 'ADMIN' })
          return
        }
        setError('Incorrect username or password')
        return
      }
      const account = accounts.find(saved => saved.username.toLowerCase() === username.trim().toLowerCase())
      if (account && await hashPassword(password, account.salt) === account.passwordHash) {
        onSuccess({ username: account.username, role: account.role })
        return
      }
      setError('Incorrect username or password')
    } catch (reason: unknown) {
      setError(`Could not verify this account: ${getErrorMessage(reason)}`)
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="screen login-screen"><section className="panel login-panel">
    <h1>Welcome</h1>
    <p className="demo-notice">Demo access only. Accounts are saved in this browser and do not provide secure access control.</p>
    {storageError && <p className="login-error" role="alert">Could not load saved accounts: {storageError}</p>}
    <form onSubmit={handleSubmit}>
      <label htmlFor="username">USERNAME</label>
      <input id="username" aria-label="Username" placeholder="Enter username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
      <label htmlFor="password">PASSWORD</label>
      <input id="password" aria-label="Password" type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      {error && <p className="login-error" role="alert">{error}</p>}
      <button className="login-button" type="submit" disabled={submitting}>{submitting ? 'PLEASE WAIT…' : 'LOG IN'}</button>
    </form>
  </section></main>
}

function Home({
  session,
  navigate,
  onLogout,
}: {
  session: Session
  navigate: (screen: Screen) => void
  onLogout: () => void
}) {
  const items: { screen: Screen; label: string }[] = session.role === 'ADMIN'
    ? [
      { screen: 'plans', label: 'PLAN MANAGEMENT' },
      { screen: 'camera', label: 'CAMERA' },
      { screen: 'maintenance', label: 'MAINTENANCE GUIDE' },
      { screen: 'records', label: 'RECORDS' },
      { screen: 'accounts', label: 'MANAGE ACCOUNTS' },
    ]
    : session.role === 'MANAGER'
      ? [
        { screen: 'plans', label: 'PLAN MANAGEMENT' },
        { screen: 'camera', label: 'CAMERA' },
        { screen: 'maintenance', label: 'MAINTENANCE GUIDE' },
        { screen: 'records', label: 'RECORDS' },
      ]
      : [
        { screen: 'plans', label: 'PLAN MANAGEMENT' },
        { screen: 'maintenance', label: 'MAINTENANCE GUIDE' },
        { screen: 'records', label: 'RECORDS' },
      ]

  return <main className="screen home-screen"><section className="panel home-panel">
    <h1>GYM<br />MANAGEMENT</h1>
    <p className="signed-in-as">Signed in as {session.username} · {session.role}</p>
    <div className="home-grid">
      {items.map(item => <button key={item.screen} onClick={() => navigate(item.screen)}>{item.label}</button>)}
    </div>
    <button className="logout-button" onClick={onLogout}>LOG OUT</button>
  </section></main>
}

function AccountManagement({
  accounts,
  storageError,
  onBack,
  onCreate,
  onResetPassword,
}: {
  accounts: Account[]
  storageError: string
  onBack: () => void
  onCreate: (username: string, password: string, role: StaffRole) => Promise<void>
  onResetPassword: (username: string, password: string) => Promise<void>
}) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<StaffRole>('MANAGER')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [resettingUsername, setResettingUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetError, setResetError] = useState('')
  const [resetSuccess, setResetSuccess] = useState('')
  const [resetting, setResetting] = useState(false)
  const accountRows: Pick<Account, 'username' | 'role'>[] = [
    { username: 'admin', role: 'ADMIN' },
    ...accounts.filter(account => account.role !== 'ADMIN'),
  ]

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    const cleanUsername = username.trim()
    if (!/^[a-zA-Z0-9._-]{3,30}$/.test(cleanUsername)) {
      setError('Username must be 3–30 characters and use only letters, numbers, dots, underscores, or hyphens.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setSaving(true)
    try {
      await onCreate(cleanUsername, password, role)
      setUsername('')
      setPassword('')
      setSuccess(`Created ${role.toLowerCase()} account “${cleanUsername}”.`)
    } catch (reason: unknown) {
      setError(getErrorMessage(reason))
    } finally {
      setSaving(false)
    }
  }

  const handleResetPassword = async (event: FormEvent<HTMLFormElement>, accountUsername: string) => {
    event.preventDefault()
    setResetError('')
    setResetSuccess('')
    if (newPassword.length < 8) {
      setResetError('Password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setResetError('The passwords do not match.')
      return
    }
    setResetting(true)
    try {
      await onResetPassword(accountUsername, newPassword)
      setResettingUsername('')
      setNewPassword('')
      setConfirmPassword('')
      setResetSuccess(`Password reset for ${accountUsername}.`)
    } catch (reason: unknown) {
      setResetError(getErrorMessage(reason))
    } finally {
      setResetting(false)
    }
  }

  return <main className="screen"><section className="panel accounts-panel">
    <BackButton onClick={onBack} /><h2>MANAGE ACCOUNTS</h2>
    <p className="demo-notice">Demo accounts are stored in this browser only. Role restrictions apply to the interface, not the backend API.</p>
    {storageError && <p role="alert">Could not load or save accounts: {storageError}</p>}
    <form className="account-form" onSubmit={handleSubmit}>
      <label htmlFor="new-username">USERNAME</label>
      <input id="new-username" value={username} onChange={event => setUsername(event.target.value)} autoComplete="off" required />
      <label htmlFor="new-password">TEMPORARY PASSWORD</label>
      <input id="new-password" type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="new-password" required />
      <label htmlFor="new-role">ACCOUNT TYPE</label>
      <select id="new-role" value={role} onChange={event => setRole(event.target.value as StaffRole)}>
        <option value="MANAGER">Manager</option>
        <option value="MAINTENANCE">Maintenance</option>
      </select>
      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}
      <button type="submit" disabled={saving || Boolean(storageError)}>{saving ? 'CREATING…' : 'CREATE ACCOUNT'}</button>
    </form>
    <h3>Accounts in this browser</h3>
    {resetError && <p role="alert">{resetError}</p>}
    {resetSuccess && <p role="status">{resetSuccess}</p>}
    <ul className="account-list">{accountRows.map(account => <li key={account.username}>
      <div className="account-row-details"><span>{account.username}</span><strong>{account.role}</strong></div>
      {resettingUsername === account.username
        ? <form className="account-reset-form" onSubmit={event => handleResetPassword(event, account.username)}>
          <label htmlFor={`reset-password-${account.username}`}>NEW PASSWORD</label>
          <input id={`reset-password-${account.username}`} type="password" value={newPassword} onChange={event => setNewPassword(event.target.value)} autoComplete="new-password" required />
          <label htmlFor={`confirm-password-${account.username}`}>CONFIRM NEW PASSWORD</label>
          <input id={`confirm-password-${account.username}`} type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} autoComplete="new-password" required />
          <button type="submit" disabled={resetting || Boolean(storageError)}>{resetting ? 'RESETTING…' : 'SAVE NEW PASSWORD'}</button>
          <button type="button" onClick={() => setResettingUsername('')}>CANCEL</button>
        </form>
        : <button type="button" disabled={Boolean(storageError)} onClick={() => {
          setResettingUsername(account.username)
          setNewPassword('')
          setConfirmPassword('')
          setResetError('')
          setResetSuccess('')
        }}>RESET PASSWORD</button>}
    </li>)}</ul>
  </section></main>
}

function Plans({
  role,
  demoData,
  demoDataError,
  onBack,
  onSaveDemoData,
  onAddMember,
}: {
  role: AccountRole
  demoData: DemoData
  demoDataError: string
  onBack: () => void
  onSaveDemoData: (data: DemoData) => void
  onAddMember: (plan: MembershipPlan, fullName: string, paymentMethod: string) => void
}) {
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [warning, setWarning] = useState('')
  const [editingPlanId, setEditingPlanId] = useState('')
  const [editedPrice, setEditedPrice] = useState('')
  const [addingMemberPlanId, setAddingMemberPlanId] = useState('')
  const [memberName, setMemberName] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  useEffect(() => {
    fetchApi<MembershipPlan[]>('/plans')
      .then(setPlans)
      .catch((reason: unknown) => {
        setPlans(DEMO_PLANS)
        setWarning(`${getErrorMessage(reason)}. Showing sample plans.`)
      })
      .finally(() => setLoading(false))
  }, [])

  const displayedPlans = plans.map(plan => ({
    ...plan,
    price: demoData.planPrices[plan.id] ?? plan.price,
  }))

  const savePrice = (event: FormEvent<HTMLFormElement>, plan: MembershipPlan) => {
    event.preventDefault()
    const price = Number(editedPrice)
    if (!Number.isFinite(price) || price <= 0) {
      setActionError('Enter a price greater than zero.')
      return
    }
    try {
      onSaveDemoData({
        ...demoData,
        planPrices: { ...demoData.planPrices, [plan.id]: price },
      })
      setEditingPlanId('')
      setActionError('')
      setActionMessage(`${plan.type} price updated to ${formatCurrency(price)} in this browser.`)
    } catch (reason: unknown) {
      setActionError(getErrorMessage(reason))
    }
  }

  const addMember = (event: FormEvent<HTMLFormElement>, plan: MembershipPlan) => {
    event.preventDefault()
    const fullName = memberName.trim()
    if (fullName.length < 2) {
      setActionError('Enter the member’s full name.')
      return
    }
    try {
      onAddMember(plan, fullName, paymentMethod)
      setMemberName('')
      setPaymentMethod('CASH')
      setAddingMemberPlanId('')
      setActionError('')
      setActionMessage(`${fullName} was added to ${plan.type} with a ${paymentMethod} payment.`)
    } catch (reason: unknown) {
      setActionError(getErrorMessage(reason))
    }
  }

  return <main className="screen"><section className="panel wide-panel">
    <BackButton onClick={onBack} /><h2>PLAN MANAGEMENT</h2>
    <p className="demo-notice">Plan price changes and new member/payment records are saved in this browser only; they are not sent to the backend.</p>
    {demoDataError && <p role="alert">Could not load or save local demo data: {demoDataError}</p>}
    {loading && <p>Loading plans…</p>}
    {warning && <p role="status">Could not reach the API ({warning})</p>}
    {actionError && <p role="alert">{actionError}</p>}
    {actionMessage && <p role="status">{actionMessage}</p>}
    {!loading && <div className="plan-grid">{displayedPlans.map(plan => <article className="plan-card" key={plan.id}>
      <h3>{plan.type}</h3><strong>{formatCurrency(plan.price)}</strong>
      <p>Full gym access • {plan.durationMonths} {plan.durationMonths === 1 ? 'month' : 'months'}</p>
      {editingPlanId === plan.id && <form className="plan-action-form" onSubmit={event => savePrice(event, plan)}>
        <label htmlFor={`price-${plan.id}`}>NEW PRICE</label>
        <input id={`price-${plan.id}`} type="number" min="0.01" step="0.01" value={editedPrice} onChange={event => setEditedPrice(event.target.value)} required />
        <button type="submit" disabled={Boolean(demoDataError)}>SAVE PRICE</button>
        <button type="button" onClick={() => setEditingPlanId('')}>CANCEL</button>
      </form>}
      {role === 'ADMIN' && editingPlanId !== plan.id && <button onClick={() => {
        setEditedPrice(String(plan.price))
        setEditingPlanId(plan.id)
        setActionError('')
        setActionMessage('')
      }}>EDIT PLAN</button>}
      {role !== 'MAINTENANCE' && <button onClick={() => {
        setAddingMemberPlanId(addingMemberPlanId === plan.id ? '' : plan.id)
        setActionError('')
        setActionMessage('')
      }}>ADD MEMBER</button>}
      {addingMemberPlanId === plan.id && <form className="plan-action-form" onSubmit={event => addMember(event, plan)}>
        <label htmlFor={`member-${plan.id}`}>MEMBER NAME</label>
        <input id={`member-${plan.id}`} value={memberName} onChange={event => setMemberName(event.target.value)} autoComplete="name" required />
        <label htmlFor={`method-${plan.id}`}>PAYMENT METHOD</label>
        <select id={`method-${plan.id}`} value={paymentMethod} onChange={event => setPaymentMethod(event.target.value)}>
          <option value="CASH">Cash</option>
          <option value="CARD">Card</option>
          <option value="GCASH">GCash</option>
        </select>
        <button type="submit" disabled={Boolean(demoDataError)}>ADD MEMBER</button>
      </form>}
    </article>)}</div>}
  </section></main>
}

function Camera({ onBack }: { onBack: () => void }) {
  const cameras = [
    ['CAM 1A','49','11'], ['CAM 1B','31','29'], ['CAM 1C','19','51'],
    ['CAM 2A','49','83'], ['CAM 2B','49','91'], ['CAM 3','12','70'],
    ['CAM 3A','12','89'], ['CAM 4A','68','70'], ['CAM 4B','62','49'],
    ['CAM 5','32','43'], ['CAM 6','76','64'],
  ]
  return <main className="screen"><section className="panel camera-panel">
    <BackButton onClick={onBack} />
    <h2>CAMERA</h2>
    <div className="camera-map" aria-label="Gym camera map">
      <svg className="floorplan-lines" viewBox="0 0 900 500" preserveAspectRatio="none" aria-hidden="true">
        <g fill="none" stroke="#8ea2bf" strokeWidth="2">
          <path d="M250 170H510V50M250 170V380M510 170V380M510 380H700M700 380V270M700 270H800M800 270V390M250 380H150M150 380V470M250 380V470" />
          <path d="M350 170V260M350 260H250M350 260H510M510 260V380M510 260H650M650 260V380M650 380V470M650 380H800" />
          <path d="M150 380V250M150 250H250M250 250V170M390 380V470M390 470H510M510 470V380M510 470H650" />
        </g>
      </svg>
      {cameras.map(([name, left, top]) => <button
        key={name}
        className="camera-marker"
        style={{left:`${left}%`, top:`${top}%`}}
        aria-label={`View ${name}`}
      >{name}</button>)}
    </div>
  </section></main>
}

function Maintenance({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<MaintenanceView>('schedule')
  const schedule = [
    ['Daily','Wipe down surfaces, check for loose parts','All equipment'],['Weekly','Lubricate belt and stack, vacuum motor cover','Treadmills'],['Weekly','Inspect cables for fraying, check pulleys','Cable machines'],['Monthly','Tighten bolts, check bench padding','Benches, racks'],['Quarterly','Calibrate treadmill, replace worn belts','Bikes, ellipticals'],['Yearly','Full safety audit, replace worn cables','All equipment'],
  ]
  return <main className="screen"><section className="panel maintenance-panel">
    <BackButton onClick={onBack} /><h2>MAINTENANCE GUIDE</h2>
    <nav className="tab-bar">{(['schedule','equipment','fault'] as MaintenanceView[]).map(v => <button key={v} className={view===v?'active':''} onClick={() => setView(v)}>{v==='schedule'?'SCHEDULE':v==='equipment'?'BY EQUIPMENT':'FAULT PROCEDURE'}</button>)}</nav>
    {view==='schedule' && <div className="table-wrap"><table><thead><tr><th>Frequency</th><th>Task</th><th>Applies to</th></tr></thead><tbody>{schedule.map(r => <tr key={r[0]+r[1]}>{r.map(c => <td key={c}>{c}</td>)}</tr>)}</tbody></table></div>}
    {view==='equipment' && <div className="equipment-grid">{[['TREADMILLS','Apply silicone lubricant under the belt, check belt alignment, and testbelt for motor noise.'],['FREE WEIGHTS','Inspect knurling, sleeve movement and plate edges. Remove cracked or bent items.'],['BENCHES AND RACKS','Check welds, safety arms and upholstery; level, tighten all bolts.'],['CABLE MACHINES','Look for fraying, knots and loose attachments. Replace pulleys at the first sign of wear.'],['STATIONARY BIKES','Tighten pedals and seat posts, check resistance and belt heart rate sensors.'],['CHANGING ROOMS','Test lockers, showers, drains and lighting. Deep clean and weekly disinfection.']].map(([title,text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div>}
    {view==='fault' && <ol className="fault-list">{[['Spot the fault','Start or stop? Report it. Tag the machine out of use right away if safety is risk.'],['Tag and log it','Attach a red tag, record the machine ID, the fault and the time in the system.'],['Assign a technician','Urgent faults are fixed within 24 hours. Minor faults within 3 days.'],['Test and return to service','The technician tests the machine, signs off and the manager removes the tag.']].map((r,i) => <li key={r[0]}><strong>{i+1}. {r[0]}</strong><span>{r[1]}</span></li>)}</ol>}
  </section></main>
}

function Records({
  role,
  demoData,
  onBack,
  onCancelMembership,
}: {
  role: AccountRole
  demoData: DemoData
  onBack: () => void
  onCancelMembership: (memberId: string) => void
}) {
  const [view, setView] = useState<RecordView>('members')
  const [members, setMembers] = useState<Member[]>([])
  const [checkInMembers, setCheckInMembers] = useState<Member[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [warning, setWarning] = useState('')
  const [memberToCancel, setMemberToCancel] = useState<Payment | null>(null)
  const [cancelError, setCancelError] = useState('')
  const tabs: RecordView[] = role === 'ADMIN'
    ? ['members','checkins','payments','expenses']
    : ['members','checkins']
  const labels: Record<RecordView,string> = {members:'Members',checkins:'Check-ins',payments:'Payments',expenses:'Expenses'}
  const expenseRows = [['Nov 01, 2026','Staff Pay','Marisol Plaza Realty','₱24,000.00'],['Nov 03, 2026','Electricity','Staff (4)','₱9,500.00'],['Nov 05, 2026','Water','Power Utility','₱2,500.00'],['Nov 10, 2026','Internet','Fiber Provider','₱1,500.00']]

  useEffect(() => {
    const cancelledIds = new Set(demoData.cancelledMemberIds)
    Promise.allSettled([
      fetchApi<Member[]>('/members'),
      role === 'ADMIN' ? fetchApi<Payment[]>('/payments') : Promise.resolve([]),
    ])
      .then(([membersResult, paymentsResult]) => {
        const unavailable: string[] = []
        let currentMembers: Member[]
        if (membersResult.status === 'fulfilled') {
          currentMembers = membersResult.value
        } else {
          currentMembers = DEMO_MEMBERS
          unavailable.push(`members (${getErrorMessage(membersResult.reason)})`)
        }
        setCheckInMembers(currentMembers.filter(member => !cancelledIds.has(member.id)))
        setMembers(mergeById(currentMembers, demoData.addedMembers).filter(member => !cancelledIds.has(member.id)))
        if (role !== 'ADMIN') {
          setPayments([])
        } else if (paymentsResult.status === 'fulfilled') {
          setPayments(mergeById(paymentsResult.value, demoData.addedPayments).map(payment => (
            cancelledIds.has(payment.memberId) ? { ...payment, status: 'CANCELLED' } : payment
          )))
        } else {
          setPayments(mergeById(DEMO_PAYMENTS, demoData.addedPayments).map(payment => (
            cancelledIds.has(payment.memberId) ? { ...payment, status: 'CANCELLED' } : payment
          )))
          unavailable.push(`payments (${getErrorMessage(paymentsResult.reason)})`)
        }
        if (unavailable.length > 0) {
          setWarning(`Could not reach ${unavailable.join(' and ')} API. Showing sample records; this is not live data.`)
        }
      })
      .finally(() => setLoading(false))
  }, [role, demoData.addedMembers, demoData.addedPayments, demoData.cancelledMemberIds])

  const paidTotal = payments
    .filter(payment => payment.status === 'PAID')
    .reduce((total, payment) => total + payment.amount, 0)

  const confirmCancellation = () => {
    if (!memberToCancel) return
    try {
      onCancelMembership(memberToCancel.memberId)
      setMembers(current => current.filter(member => member.id !== memberToCancel.memberId))
      setCheckInMembers(current => current.filter(member => member.id !== memberToCancel.memberId))
      setPayments(current => current.map(payment => (
        payment.memberId === memberToCancel.memberId ? { ...payment, status: 'CANCELLED' } : payment
      )))
      setMemberToCancel(null)
      setCancelError('')
    } catch (reason: unknown) {
      setCancelError(getErrorMessage(reason))
    }
  }

  return <main className="screen"><section className="panel records-panel">
    <BackButton onClick={onBack} /><h2>{labels[view]}</h2>
    {loading && <p>Loading records…</p>}
    {warning && <p role="status">{warning}</p>}
    <div className="record-layout">
      <nav className="record-tabs">{tabs.map(t => <button key={t} className={view===t?'active':''} onClick={() => setView(t)}>{labels[t]}</button>)}</nav>
      <div className="record-content">
        {view==='members' && <><div className="summary"><span><b>Members</b>{members.length}</span>{role === 'ADMIN' && <span><b>Paid Revenue</b>{formatCurrency(paidTotal)}</span>}</div><div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Plan</th><th>Role</th></tr></thead><tbody>{members.map(member => <tr key={member.id}><td>{member.id}</td><td>{member.fullName}</td><td>{member.membershipPlanName}</td><td>{member.role}</td></tr>)}</tbody></table></div></>}
        {view==='checkins' && <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Time</th><th>Checked out</th></tr></thead><tbody>{checkInMembers.map((member,i)=><tr key={member.id}><td>{member.id}</td><td>{member.fullName}</td><td>{['8:15 AM','8:30 AM','9:10 AM','7:45 PM','5:22 PM','5:00 PM'][i % 6]}</td><td>{i%2?'Nov 16, 2026':'—'}</td></tr>)}</tbody></table></div>}
        {view==='payments' && <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Plan</th><th>Method</th><th>Amount</th><th>Status</th><th>Membership</th></tr></thead><tbody>{payments.map(payment => {
          const cancelled = demoData.cancelledMemberIds.includes(payment.memberId)
          return <tr key={payment.id}><td>{payment.memberId}</td><td>{payment.memberName}</td><td>{payment.planName}</td><td>{payment.paymentMethod}</td><td>{formatCurrency(payment.amount)}</td><td>{payment.status}</td><td>{cancelled
            ? 'Cancelled'
            : <button className="cancel-membership-button" onClick={() => {
              setCancelError('')
              setMemberToCancel(payment)
            }}>CANCEL MEMBERSHIP</button>}</td></tr>
        })}</tbody></table></div>}
        {view==='expenses' && <div className="table-wrap"><table><thead><tr><th>Date</th><th>Category</th><th>Vendor</th><th>Amount</th></tr></thead><tbody>{expenseRows.map(r => <tr key={r[0]}>{r.map(c => <td key={c}>{c}</td>)}</tr>)}</tbody></table></div>}
      </div>
    </div>
  </section>
    {memberToCancel && <div className="dialog-backdrop">
      <section className="confirmation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="cancel-membership-title">
        <h2 id="cancel-membership-title">Cancel membership?</h2>
        <p>Cancel {memberToCancel.memberName}’s membership and remove them from Members and Check-ins?</p>
        <p>The payment record and {memberToCancel.paymentMethod} method will remain; its status will change to CANCELLED.</p>
        {cancelError && <p role="alert">{cancelError}</p>}
        <div className="confirmation-actions">
          <button onClick={() => setMemberToCancel(null)}>KEEP MEMBERSHIP</button>
          <button onClick={confirmCancellation}>CONFIRM CANCELLATION</button>
        </div>
      </section>
    </div>}
  </main>
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [session, setSession] = useState<Session | null>(null)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [accountStorageError, setAccountStorageError] = useState('')
  const [demoData, setDemoData] = useState<DemoData>(EMPTY_DEMO_DATA)
  const [demoDataError, setDemoDataError] = useState('')

  useEffect(() => {
    try {
      setAccounts(readStoredAccounts())
    } catch (reason: unknown) {
      setAccountStorageError(getErrorMessage(reason))
    }
  }, [])

  useEffect(() => {
    try {
      setDemoData(readStoredDemoData())
    } catch (reason: unknown) {
      setDemoDataError(getErrorMessage(reason))
    }
  }, [])

  const saveDemoData = (updatedData: DemoData) => {
    if (demoDataError) throw new Error(demoDataError)
    try {
      localStorage.setItem(DEMO_DATA_STORAGE_KEY, JSON.stringify(updatedData))
    } catch (reason: unknown) {
      const message = getErrorMessage(reason)
      setDemoDataError(message)
      throw new Error(`Could not save local demo data: ${message}`)
    }
    setDemoData(updatedData)
  }

  const addMember = (plan: MembershipPlan, fullName: string, paymentMethod: string) => {
    const highestMemberNumber = [...DEMO_MEMBERS, ...demoData.addedMembers].reduce((highest, member) => {
      const number = /^M(\d+)$/.exec(member.id)
      return number ? Math.max(highest, Number(number[1])) : highest
    }, 1000)
    const id = `M${highestMemberNumber + 1}`
    const member: Member = {
      id,
      fullName,
      role: 'MEMBER',
      membershipPlanId: plan.id,
      membershipPlanName: plan.name,
    }
    const payment: Payment = {
      id: `DEMO-${id}-${Date.now()}`,
      memberId: id,
      memberName: fullName,
      planName: plan.name,
      paymentMethod,
      amount: plan.price,
      status: 'PAID',
      createdAt: new Date().toISOString(),
    }
    saveDemoData({
      ...demoData,
      addedMembers: [...demoData.addedMembers, member],
      addedPayments: [...demoData.addedPayments, payment],
    })
  }

  const cancelMembership = (memberId: string) => {
    if (demoData.cancelledMemberIds.includes(memberId)) return
    saveDemoData({
      ...demoData,
      cancelledMemberIds: [...demoData.cancelledMemberIds, memberId],
      addedPayments: demoData.addedPayments.map(payment => (
        payment.memberId === memberId ? { ...payment, status: 'CANCELLED' } : payment
      )),
    })
  }

  const persistAccounts = (updatedAccounts: Account[]) => {
    try {
      localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(updatedAccounts))
    } catch (reason: unknown) {
      const message = getErrorMessage(reason)
      setAccountStorageError(message)
      throw new Error(`Could not save this account: ${message}`)
    }
    setAccounts(updatedAccounts)
  }

  const createAccount = async (username: string, password: string, role: StaffRole) => {
    if (accountStorageError) throw new Error(accountStorageError)
    if (username.toLowerCase() === 'admin' || accounts.some(account => account.username.toLowerCase() === username.toLowerCase())) {
      throw new Error('That username is already in use.')
    }
    const salt = createSalt()
    const account: Account = { username, role, salt, passwordHash: await hashPassword(password, salt) }
    persistAccounts([...accounts, account])
  }

  const resetAccountPassword = async (username: string, password: string) => {
    if (accountStorageError) throw new Error(accountStorageError)
    const existingAccount = accounts.find(account => account.username.toLowerCase() === username.toLowerCase())
    if (username.toLowerCase() !== 'admin' && !existingAccount) {
      throw new Error('Account not found.')
    }
    const accountUsername = existingAccount?.username ?? 'admin'
    const role = existingAccount?.role ?? 'ADMIN'
    const salt = createSalt()
    const updatedAccount: Account = {
      username: accountUsername,
      role,
      salt,
      passwordHash: await hashPassword(password, salt),
    }
    persistAccounts([
      ...accounts.filter(account => account.username.toLowerCase() !== accountUsername.toLowerCase()),
      updatedAccount,
    ])
  }

  const logout = () => {
    setSession(null)
    setScreen('home')
  }

  if (!session) {
    return <Login
      accounts={accounts}
      storageError={accountStorageError}
      onSuccess={signedIn => {
        setSession(signedIn)
        setScreen('home')
      }}
    />
  }
  if (screen === 'accounts' && session.role !== 'ADMIN') {
    return <Home session={session} navigate={setScreen} onLogout={logout} />
  }
  if (screen === 'plans') return <Plans
    role={session.role}
    demoData={demoData}
    demoDataError={demoDataError}
    onBack={() => setScreen('home')}
    onSaveDemoData={saveDemoData}
    onAddMember={addMember}
  />
  if (screen === 'camera') return <Camera onBack={() => setScreen('home')} />
  if (screen === 'maintenance') return <Maintenance onBack={() => setScreen('home')} />
  if (screen === 'records') return <Records
    role={session.role}
    demoData={demoData}
    onBack={() => setScreen('home')}
    onCancelMembership={cancelMembership}
  />
  if (screen === 'accounts') return <AccountManagement
    accounts={accounts}
    storageError={accountStorageError}
    onBack={() => setScreen('home')}
    onCreate={createAccount}
    onResetPassword={resetAccountPassword}
  />
  return <Home session={session} navigate={setScreen} onLogout={logout} />
}
