import { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';

type Staff = { id:string; staff_code:string|null; full_name:string; designation:string; staff_type:string; mobile:string|null; alternate_mobile:string|null; joining_date:string; monthly_salary:number; address:string|null; is_active:boolean };
type Salary = { id:string; staff_id:string; salary_month:string; basic_salary:number; allowances:number; deductions:number; notes:string|null };
type Payment = { id:string; salary_id:string; amount:number; payment_date:string; payment_method:string; notes:string|null };
type Leave = { id:string; staff_id:string; leave_type:string; start_date:string; end_date:string; total_days:number; reason:string|null; status:string };
const today=()=>new Date().toLocaleDateString('en-CA');
const month=()=>today().slice(0,7)+'-01';
const money=(v:number)=>'₹'+(Number(v)||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const input:React.CSSProperties={padding:10,border:'1px solid #cbdadd',borderRadius:8,font:'inherit',minWidth:0,width:'100%',boxSizing:'border-box'};
const label:React.CSSProperties={display:'grid',gap:5,fontSize:13,fontWeight:600};
const btn:React.CSSProperties={border:0,borderRadius:8,padding:'10px 14px',background:'#176b75',color:'#fff',fontWeight:700,cursor:'pointer'};
export default function HospitalStaff({onBack}:{onBack:()=>void}){
 const [staff,setStaff]=useState<Staff[]>([]),[salaries,setSalaries]=useState<Salary[]>([]),[payments,setPayments]=useState<Payment[]>([]),[leaves,setLeaves]=useState<Leave[]>([]);
 const [tab,setTab]=useState<'staff'|'salary'|'leave'>('staff'),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [id,setId]=useState(''),[name,setName]=useState(''),[code,setCode]=useState(''),[designation,setDesignation]=useState(''),[kind,setKind]=useState('employee'),[mobile,setMobile]=useState(''),[alt,setAlt]=useState(''),[joining,setJoining]=useState(today()),[salary,setSalary]=useState(''),[address,setAddress]=useState('');
 const [staffId,setStaffId]=useState(''),[salaryMonth,setSalaryMonth]=useState(month()),[allowances,setAllowances]=useState('0'),[deductions,setDeductions]=useState('0'),[payAmount,setPayAmount]=useState(''),[payMethod,setPayMethod]=useState('cash'),[payDate,setPayDate]=useState(today());
 const [leaveType,setLeaveType]=useState('normal'),[leaveStart,setLeaveStart]=useState(today()),[leaveEnd,setLeaveEnd]=useState(today()),[leaveReason,setLeaveReason]=useState('');
 const [search,setSearch]=useState('');
 useEffect(()=>{refresh()},[]);
 async function refresh(){
  setBusy(true);setError('');
  const [a,b,c,d]=await Promise.all([
   supabase.from('hospital_staff').select('*').order('full_name'),
   supabase.from('hospital_staff_salary').select('*').order('salary_month',{ascending:false}),
   supabase.from('hospital_salary_payments').select('*').order('payment_date',{ascending:false}),
   supabase.from('hospital_staff_leaves').select('*').order('start_date',{ascending:false})
  ]);
  const e=a.error||b.error||c.error||d.error;if(e)setError(e.message);
  setStaff(a.data||[]);setSalaries(b.data||[]);setPayments(c.data||[]);setLeaves(d.data||[]);setBusy(false);
 }
 function resetStaff(){setId('');setName('');setCode('');setDesignation('');setKind('employee');setMobile('');setAlt('');setJoining(today());setSalary('');setAddress('')}
 async function saveStaff(e:React.FormEvent){
  e.preventDefault();setBusy(true);setError('');
  const payload={staff_code:code.trim()||null,full_name:name.trim(),designation:designation.trim(),staff_type:kind,mobile:mobile.trim()||null,alternate_mobile:alt.trim()||null,joining_date:joining,monthly_salary:Number(salary)||0,address:address.trim()||null};
  const result=id?await supabase.from('hospital_staff').update(payload).eq('id',id):await supabase.from('hospital_staff').insert(payload);
  if(result.error)setError(result.error.message);else{resetStaff();await refresh()}setBusy(false);
 }
 function editStaff(s:Staff){setId(s.id);setName(s.full_name);setCode(s.staff_code||'');setDesignation(s.designation);setKind(s.staff_type);setMobile(s.mobile||'');setAlt(s.alternate_mobile||'');setJoining(s.joining_date);setSalary(String(s.monthly_salary));setAddress(s.address||'');setTab('staff')}
 async function toggleStaff(s:Staff){const {error}=await supabase.from('hospital_staff').update({is_active:!s.is_active}).eq('id',s.id);if(error)setError(error.message);else refresh()}
 async function makeSalary(e:React.FormEvent){
  e.preventDefault();if(!staffId){setError('कर्मचारी चुनें।');return}setBusy(true);
  const s=staff.find(x=>x.id===staffId);const {error}=await supabase.from('hospital_staff_salary').upsert({staff_id:staffId,salary_month:salaryMonth,basic_salary:Number(s?.monthly_salary)||0,allowances:Number(allowances)||0,deductions:Number(deductions)||0},{onConflict:'staff_id,salary_month'});
  if(error)setError(error.message);else await refresh();setBusy(false);
 }
 async function addPayment(e:React.FormEvent){
  e.preventDefault();const amount=Number(payAmount);if(!amount||amount<=0){setError('भुगतान राशि सही भरें।');return}
  setBusy(true);const {error}=await supabase.from('hospital_salary_payments').insert({salary_id:staffId,amount,payment_date:payDate,payment_method:payMethod});
  if(error)setError(error.message);else{setPayAmount('');await refresh()}setBusy(false);
 }
 async function addLeave(e:React.FormEvent){
  e.preventDefault();if(!staffId){setError('कर्मचारी चुनें।');return}
  const days=Math.max(1,Math.floor((new Date(leaveEnd).getTime()-new Date(leaveStart).getTime())/86400000)+1);
  setBusy(true);const {error}=await supabase.from('hospital_staff_leaves').insert({staff_id:staffId,leave_type:leaveType,start_date:leaveStart,end_date:leaveEnd,total_days:days,reason:leaveReason});
  if(error)setError(error.message);else{setLeaveReason('');await refresh()}setBusy(false);
 }
 const staffMap=useMemo(()=>new Map(staff.map(s=>[s.id,s])),[staff]);
 const salaryRows=useMemo(()=>salaries.map(s=>{const paid=payments.filter(p=>p.salary_id===s.id).reduce((n,p)=>n+Number(p.amount),0);const net=Number(s.basic_salary)+Number(s.allowances)-Number(s.deductions);return {...s,person:staffMap.get(s.staff_id),paid,net,balance:Math.max(0,net-paid)}}),[salaries,payments,staffMap]);
 const filtered=staff.filter(s=>(s.full_name+' '+s.designation+' '+(s.mobile||'')).toLowerCase().includes(search.toLowerCase()));
 return <div style={{background:'#f3f7f8',padding:16,minHeight:'100vh',fontFamily:'Arial,sans-serif',color:'#18323b'}}>
  <header style={{background:'#123b46',color:'#fff',padding:18,borderRadius:12,marginBottom:14}}><h1 style={{margin:'0 0 5px'}}>कर्मचारी और वेतन प्रबंधन</h1><div>Joining · छुट्टी · Salary · भुगतान · बकाया</div></header>
  <nav style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>{([['staff','कर्मचारी'],['salary','सैलरी / भुगतान'],['leave','छुट्टी रिकॉर्ड']] as const).map(([v,t])=><button key={v} onClick={()=>setTab(v)} style={{...btn,background:tab===v?'#176b75':'#dce8ea',color:tab===v?'white':'#18323b'}}>{t}</button>)}</nav>
  {tab==='staff'&&<><form onSubmit={saveStaff} style={{background:'#fff',padding:16,borderRadius:12,marginBottom:14,display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12}}><h2 style={{gridColumn:'1/-1',margin:0}}>{id?'कर्मचारी सुधारें':'नया कर्मचारी जोड़ें'}</h2>
   {([[name,setName,'पूरा नाम','text'],[code,setCode,'स्टाफ कोड','text'],[designation,setDesignation,'पद / काम','text'],[mobile,setMobile,'मोबाइल नंबर','tel'],[alt,setAlt,'दूसरा मोबाइल नंबर','tel'],[salary,setSalary,'मासिक वेतन (₹)','number'],[joining,setJoining,'Joining Date','date'],[address,setAddress,'पता','text']] as any[]).map(([v,set,l,t])=><label key={l} style={label}>{l}<input style={input} type={t} value={v} onChange={e=>set(e.target.value)} required={['पूरा नाम','पद / काम','Joining Date'].includes(l)}/></label>)}
   <label style={label}>कर्मचारी प्रकार<select style={input} value={kind} onChange={e=>setKind(e.target.value)}><option value="employee">कर्मचारी</option><option value="doctor">डॉक्टर</option><option value="nurse">नर्स</option><option value="receptionist">रिसेप्शनिस्ट</option><option value="sweeper">स्वीपर</option><option value="other">अन्य</option></select></label>
   <div style={{display:'flex',gap:8,alignItems:'end'}}><button style={btn} disabled={busy}>सेव करें</button><button type="button" style={{...btn,background:'#60777b'}} onClick={resetStaff}>साफ करें</button></div>
  </form><section style={{background:'#fff',padding:16,borderRadius:12}}><h2>कर्मचारी सूची ({staff.length})</h2><input style={{...input,marginBottom:10}} placeholder="नाम / पद / मोबाइल खोजें" value={search} onChange={e=>setSearch(e.target.value)}/><div style={{overflowX:'auto'}}><table style={{width:'100%',minWidth:700,borderCollapse:'collapse'}}><thead><tr>{['नाम','पद','मोबाइल','Joining','मासिक वेतन','स्थिति','कार्य'].map(x=><th key={x} style={{textAlign:'left',padding:8,borderBottom:'1px solid #ddd'}}>{x}</th>)}</tr></thead><tbody>{filtered.map(s=><tr key={s.id}><td>{s.full_name}</td><td>{s.designation} {s.staff_type==='sweeper'?'(स्वीपर)':''}</td><td>{s.mobile||'—'}{s.alternate_mobile&&<div>{s.alternate_mobile}</div>}</td><td>{s.joining_date}</td><td>{money(s.monthly_salary)}</td><td>{s.is_active?'सक्रिय':'बंद'}</td><td><button style={{...btn,padding:7}} onClick={()=>editStaff(s)}>Edit</button> <button style={{...btn,padding:7,background:'#60777b'}} onClick={()=>toggleStaff(s)}>{s.is_active?'बंद करें':'चालू करें'}</button></td></tr>)}</tbody></table></div></section></>}
  {tab==='salary'&&<><form onSubmit={makeSalary} style={{background:'#fff',padding:16,borderRadius:12,marginBottom:14,display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:12}}><h2 style={{gridColumn:'1/-1',margin:0}}>महीने की सैलरी तैयार करें</h2><label style={label}>कर्मचारी<select style={input} value={staffId} onChange={e=>setStaffId(e.target.value)} required><option value="">चुनें</option>{staff.map(s=><option key={s.id} value={s.id}>{s.full_name} — {s.designation}</option>)}</select></label><label style={label}>महीना<input style={input} type="date" value={salaryMonth} onChange={e=>setSalaryMonth(e.target.value)}/></label><label style={label}>अतिरिक्त भत्ता ₹<input style={input} type="number" value={allowances} onChange={e=>setAllowances(e.target.value)}/></label><label style={label}>कटौती ₹<input style={input} type="number" value={deductions} onChange={e=>setDeductions(e.target.value)}/></label><button style={btn} disabled={busy}>सैलरी रिकॉर्ड बनाएँ</button></form>
   <form onSubmit={addPayment} style={{background:'#fff',padding:16,borderRadius:12,marginBottom:14,display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12}}><h2 style={{gridColumn:'1/-1',margin:0}}>सैलरी भुगतान दर्ज करें</h2><label style={label}>सैलरी रिकॉर्ड<select style={input} value={staffId} onChange={e=>setStaffId(e.target.value)} required><option value="">कर्मचारी / महीना चुनें</option>{salaryRows.map(s=><option key={s.id} value={s.id}>{s.person?.full_name} — {s.salary_month}</option>)}</select></label><label style={label}>रकम ₹<input style={input} type="number" min="1" value={payAmount} onChange={e=>setPayAmount(e.target.value)} required/></label><label style={label}>तारीख<input style={input} type="date" value={payDate} onChange={e=>setPayDate(e.target.value)}/></label><label style={label}>तरीका<select style={input} value={payMethod} onChange={e=>setPayMethod(e.target.value)}><option value="cash">Cash</option><option value="upi">UPI</option><option value="bank">Bank</option><option value="cheque">Cheque</option></select></label><button style={btn} disabled={busy}>भुगतान सेव करें</button></form>
   <section style={{background:'#fff',padding:16,borderRadius:12}}><h2>मासिक वेतन रिपोर्ट</h2><div style={{overflowX:'auto'}}><table style={{width:'100%',minWidth:650,borderCollapse:'collapse'}}><thead><tr>{['कर्मचारी','महीना','कुल वेतन','दिया','बाकी','स्थिति'].map(x=><th key={x} style={{textAlign:'left',padding:8,borderBottom:'1px solid #ddd'}}>{x}</th>)}</tr></thead><tbody>{salaryRows.map(s=><tr key={s.id}><td>{s.person?.full_name||'—'}</td><td>{s.salary_month}</td><td>{money(s.net)}</td><td>{money(s.paid)}</td><td>{money(s.balance)}</td><td>{s.balance===0?'पूरा भुगतान':s.paid>0?'कुछ भुगतान':'बाकी'}</td></tr>)}</tbody></table></div></section></>}
  {tab==='leave'&&<><form onSubmit={addLeave} style={{background:'#fff',padding:16,borderRadius:12,marginBottom:14,display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12}}><h2 style={{gridColumn:'1/-1',margin:0}}>छुट्टी दर्ज करें</h2><label style={label}>कर्मचारी<select style={input} value={staffId} onChange={e=>setStaffId(e.target.value)} required><option value="">चुनें</option>{staff.map(s=><option key={s.id} value={s.id}>{s.full_name}</option>)}</select></label><label style={label}>छुट्टी प्रकार<select style={input} value={leaveType} onChange={e=>setLeaveType(e.target.value)}><option value="normal">सामान्य</option><option value="sick">बीमारी</option><option value="other">अन्य</option></select></label><label style={label}>शुरू तारीख<input style={input} type="date" value={leaveStart} onChange={e=>setLeaveStart(e.target.value)}/></label><label style={label}>अंत तारीख<input style={input} type="date" value={leaveEnd} onChange={e=>setLeaveEnd(e.target.value)}/></label><label style={label}>कारण<input style={input} value={leaveReason} onChange={e=>setLeaveReason(e.target.value)}/></label><button style={btn} disabled={busy}>छुट्टी सेव करें</button></form><section style={{background:'#fff',padding:16,borderRadius:12}}><h2>छुट्टी रिकॉर्ड</h2>{leaves.map(l=><div key={l.id} style={{padding:10,borderBottom:'1px solid #e2e8e9'}}><b>{staffMap.get(l.staff_id)?.full_name||'कर्मचारी'}</b> · {l.start_date} से {l.end_date} · {l.total_days} दिन · {l.reason||'—'}</div>)}</section></>}
  {error&&<p role="alert" style={{background:'#fff0f0',padding:12,borderRadius:8}}>{error}</p>}<button style={{...btn,marginTop:12}} onClick={refresh} disabled={busy}>रीफ्रेश करें</button>
 </div>;
}
