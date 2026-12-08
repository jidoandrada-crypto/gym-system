import { useEffect, useState, type FormEvent } from 'react'

type Screen = 'home' | 'login' | 'plans' | 'camera' | 'maintenance' | 'records'
type MaintenanceView = 'schedule' | 'equipment' | 'fault'
type RecordView = 'main' | 'members' | 'checkins' | 'payments' | 'expenses'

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

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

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

function Login({ onBack, onSuccess }: { onBack: () => void; onSuccess: () => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (username === 'admin' && password === 'password') {
      setError('')
      onSuccess()
      return
    }
    setError('Incorrect username or password')
  }

  return <main className="screen login-screen"><section className="panel login-panel">
    <BackButton onClick={onBack} />
    <h1>Welcome</h1>
    <form onSubmit={handleSubmit}>
      <label htmlFor="username">USERNAME</label>
      <input id="username" aria-label="Username" placeholder="Enter username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
      <label htmlFor="password">PASSWORD</label>
      <input id="password" aria-label="Password" type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      {error && <p className="login-error" role="alert">{error}</p>}
      <button className="login-button" type="submit">LOG IN</button>
    </form>
  </section></main>
}

function Home({ navigate }: { navigate: (screen: Screen) => void }) {
  return <main className="screen home-screen"><section className="panel home-panel">
    <h1>GYM<br />MANAGEMENT</h1>
    <div className="home-grid">
      <button onClick={() => navigate('plans')}>PLAN<br />MANAGEMENT</button>
      <button onClick={() => navigate('camera')}>CAMERA</button>
      <button onClick={() => navigate('maintenance')}>MAINTENANCE<br />GUIDE</button>
      <button onClick={() => navigate('records')}>RECORDS</button>
    </div>
  </section></main>
}

function Plans({ onBack }: { onBack: () => void }) {
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [warning, setWarning] = useState('')

  useEffect(() => {
    fetchApi<MembershipPlan[]>('/plans')
      .then(setPlans)
      .catch((reason: unknown) => {
        setPlans(DEMO_PLANS)
        setWarning(`${getErrorMessage(reason)}. Showing sample plans; changes are not saved.`)
      })
      .finally(() => setLoading(false))
  }, [])

  return <main className="screen"><section className="panel wide-panel">
    <BackButton onClick={onBack} /><h2>PLAN MANAGEMENT</h2>
    {loading && <p>Loading plans…</p>}
    {warning && <p role="status">Could not reach the API ({warning})</p>}
    {!loading && <div className="plan-grid">{plans.map(plan => <article className="plan-card" key={plan.id}>
      <h3>{plan.type}</h3><strong>{formatCurrency(plan.price)}</strong>
      <p>Full gym access • {plan.durationMonths} {plan.durationMonths === 1 ? 'month' : 'months'}</p><button>EDIT PLAN</button>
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

function Records({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<RecordView>('main')
  const [members, setMembers] = useState<Member[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [warning, setWarning] = useState('')
  const tabs: RecordView[] = ['members','checkins','payments','expenses']
  const labels: Record<string,string> = {main:'GYM RECORDS',members:'Members',checkins:'Check-ins',payments:'Payments',expenses:'Expenses'}
  const expenseRows = [['Nov 01, 2026','Staff Pay','Marisol Plaza Realty','₱24,000.00'],['Nov 03, 2026','Electricity','Staff (4)','₱9,500.00'],['Nov 05, 2026','Water','Power Utility','₱2,500.00'],['Nov 10, 2026','Internet','Fiber Provider','₱1,500.00']]

  useEffect(() => {
    Promise.allSettled([
      fetchApi<Member[]>('/members'),
      fetchApi<Payment[]>('/payments'),
    ])
      .then(([membersResult, paymentsResult]) => {
        const unavailable: string[] = []
        if (membersResult.status === 'fulfilled') {
          setMembers(membersResult.value)
        } else {
          setMembers(DEMO_MEMBERS)
          unavailable.push(`members (${getErrorMessage(membersResult.reason)})`)
        }
        if (paymentsResult.status === 'fulfilled') {
          setPayments(paymentsResult.value)
        } else {
          setPayments(DEMO_PAYMENTS)
          unavailable.push(`payments (${getErrorMessage(paymentsResult.reason)})`)
        }
        if (unavailable.length > 0) {
          setWarning(`Could not reach ${unavailable.join(' and ')} API. Showing sample records; this is not live data.`)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const paidTotal = payments
    .filter(payment => payment.status === 'PAID')
    .reduce((total, payment) => total + payment.amount, 0)

  return <main className="screen"><section className="panel records-panel">
    <BackButton onClick={onBack} /><h2>{labels[view]}</h2>
    {loading && <p>Loading records…</p>}
    {warning && <p role="status">{warning}</p>}
    {view==='main' ? <div className="record-grid">{tabs.map(t => <button key={t} onClick={() => setView(t)}>{labels[t].toUpperCase()}</button>)}</div> : <div className="record-layout">
      <nav className="record-tabs">{tabs.map(t => <button key={t} className={view===t?'active':''} onClick={() => setView(t)}>{labels[t]}</button>)}</nav>
      <div className="record-content">
        {view==='members' && <><div className="summary"><span><b>Members</b>{members.length}</span><span><b>Paid Revenue</b>{formatCurrency(paidTotal)}</span></div><div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Plan</th><th>Role</th></tr></thead><tbody>{members.map(member => <tr key={member.id}><td>{member.id}</td><td>{member.fullName}</td><td>{member.membershipPlanName}</td><td>{member.role}</td></tr>)}</tbody></table></div></>}
        {view==='checkins' && <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Time</th><th>Checked out</th></tr></thead><tbody>{members.map((member,i)=><tr key={member.id}><td>{member.id}</td><td>{member.fullName}</td><td>{['8:15 AM','8:30 AM','9:10 AM','7:45 PM','5:22 PM','5:00 PM'][i % 6]}</td><td>{i%2?'Nov 16, 2026':'—'}</td></tr>)}</tbody></table></div>}
        {view==='payments' && <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Plan</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead><tbody>{payments.map(payment => <tr key={payment.id}><td>{payment.memberId}</td><td>{payment.memberName}</td><td>{payment.planName}</td><td>{payment.paymentMethod}</td><td>{formatCurrency(payment.amount)}</td><td>{payment.status}</td></tr>)}</tbody></table></div>}
        {view==='expenses' && <div className="table-wrap"><table><thead><tr><th>Date</th><th>Category</th><th>Vendor</th><th>Amount</th></tr></thead><tbody>{expenseRows.map(r => <tr key={r[0]}>{r.map(c => <td key={c}>{c}</td>)}</tr>)}</tbody></table></div>}
      </div>
    </div>}
  </section></main>
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('login')
  if (screen==='login') return <Login onBack={() => setScreen('home')} onSuccess={() => setScreen('home')} />
  if (screen==='plans') return <Plans onBack={() => setScreen('home')} />
  if (screen==='camera') return <Camera onBack={() => setScreen('home')} />
  if (screen==='maintenance') return <Maintenance onBack={() => setScreen('home')} />
  if (screen==='records') return <Records onBack={() => setScreen('home')} />
  return <Home navigate={setScreen} />
}
