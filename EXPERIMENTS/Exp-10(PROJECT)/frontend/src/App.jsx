import React,{useEffect,useMemo,useState,useRef} from 'react';
import {Wallet, LayoutDashboard, List, ChartNoAxesCombined, ChevronLeft, ChevronRight, Plus, Search, ArrowDownToLine, Mail, Utensils, Bus, ShoppingBasket, ShoppingBag, GraduationCap, House, Zap, HeartPulse, Clapperboard, Ellipsis, X, Receipt, CalendarDays, Pencil, Trash2, ArrowUpRight, CircleAlert, CheckCircle2, Menu, IndianRupee, Target, CreditCard, ChevronDown, TrendingUp, LoaderCircle, FileText, Filter, Database} from 'lucide-react';
import {CATEGORIES,METHODS,CATEGORY_COLORS,today,monthLabel,formatDate,rupee,sum,shiftMonth,api,downloadCSV} from './utils.js';

const categoryIcons=[Utensils,Bus,ShoppingBasket,ShoppingBag,GraduationCap,House,Zap,HeartPulse,Clapperboard,Ellipsis];
const categoryIcon=category=>categoryIcons[CATEGORIES.indexOf(category)]||Ellipsis;
const categoryColor=category=>CATEGORY_COLORS[CATEGORIES.indexOf(category)]||CATEGORY_COLORS[CATEGORIES.length-1];
const nav=[{id:'overview',name:'Overview',icon:LayoutDashboard},{id:'transactions',name:'Transactions',icon:List},{id:'reports',name:'Reports',icon:ChartNoAxesCombined}];

function CategoryIcon({category,size=19}){
  const Icon=categoryIcon(category),color=categoryColor(category);
  return <span className="category-icon" style={{color,background:color+'19'}}><Icon size={size} strokeWidth={2}/></span>;
}

function Dialog({title,subtitle,onClose,children,busy=false}){
  const ref=useRef(null);
  useEffect(()=>{
    const previous=document.activeElement;
    ref.current?.focus();
    function keys(e){
      if(e.key==='Escape'&&!busy)onClose();
      if(e.key==='Tab'){
        const controls=[...ref.current.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]')];
        const first=controls[0],last=controls[controls.length-1];
        if(!first)return;
        if(e.shiftKey&&(document.activeElement===first||document.activeElement===ref.current)){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===ref.current)){e.preventDefault();first.focus();}
      }
    }
    document.addEventListener('keydown',keys);
    const oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    return()=>{document.removeEventListener('keydown',keys);document.body.style.overflow=oldOverflow;previous?.focus();};
  },[busy,onClose]);
  return <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)onClose();}}>
    <section className="dialog" role="dialog" aria-modal="true" aria-label={title} ref={ref} tabIndex={-1}>
      <div className="dialog-head"><div><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-button" type="button" onClick={onClose} disabled={busy} aria-label="Close"><X size={22}/></button></div>
      {children}
    </section>
  </div>;
}

function ExpenseForm({expense,month,onClose,onSaved}){
  const defaultDate=month===today().slice(0,7)?today():month+'-01';
  const [form,setForm]=useState(()=>({title:expense?.title||'',amount:expense?.amount??'',category:expense?.category||CATEGORIES[0],date:expense?.date||defaultDate,paymentMethod:expense?.paymentMethod||'UPI',notes:expense?.notes||''}));
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  const update=(key,value)=>setForm(old=>({...old,[key]:value}));
  async function submit(e){
    e.preventDefault();setBusy(true);setError('');
    try{
      const saved=await api('/expenses'+(expense?'/'+expense._id:''),{method:expense?'PUT':'POST',body:form});
      onSaved(saved.date.slice(0,7),expense?'Expense updated.':'Expense added.');
    }catch(err){setError(err.message);}
    finally{setBusy(false);}
  }
  return <Dialog title={expense?'Edit expense':'Add an expense'} subtitle="Keep track of where your money goes." onClose={onClose} busy={busy}>
    <form onSubmit={submit} className="expense-form">
      <label>Expense name<input required maxLength={80} placeholder="e.g. Lunch at college canteen" value={form.title} onChange={e=>update('title',e.target.value)}/></label>
      <div className="form-grid"><label>Amount (₹)<div className="money-input"><IndianRupee size={16}/><input type="number" required min=".01" max="10000000" step=".01" placeholder="0.00" value={form.amount} onChange={e=>update('amount',e.target.value)}/></div></label>
      <label>Date<input type="date" required value={form.date} onChange={e=>update('date',e.target.value)}/></label></div>
      <div className="form-grid"><label>Category<select value={form.category} onChange={e=>update('category',e.target.value)}>{CATEGORIES.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Payment method<select value={form.paymentMethod} onChange={e=>update('paymentMethod',e.target.value)}>{METHODS.map(x=><option key={x}>{x}</option>)}</select></label></div>
      <label>Notes <span className="optional">(optional)</span><textarea rows="2" maxLength={300} placeholder="Add a little detail…" value={form.notes} onChange={e=>update('notes',e.target.value)}/></label>
      {error&&<div className="inline-error" role="alert">{error}</div>}
      <div className="dialog-actions"><button type="button" className="button secondary" onClick={onClose} disabled={busy}>Cancel</button><button type="submit" className="button primary" disabled={busy}>{busy?<LoaderCircle className="spin" size={17}/>:<CheckCircle2 size={17}/>} {expense?'Save changes':'Add expense'}</button></div>
    </form>
  </Dialog>;
}

function BudgetForm({month,budget,onClose,onSaved}){
  const [amount,setAmount]=useState(budget||''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{await api('/budgets/'+month,{method:'PUT',body:{amount}});onSaved(month,'Monthly budget saved.');}catch(err){setError(err.message);}finally{setBusy(false);}}
  return <Dialog title="Monthly budget" subtitle={'Set a spending limit for '+monthLabel(month)+'. Enter 0 to remove it.'} onClose={onClose} busy={busy}><form className="expense-form" onSubmit={submit}><label>Budget (₹)<div className="money-input"><IndianRupee size={17}/><input type="number" min="0" max="10000000" step=".01" required value={amount} onChange={e=>setAmount(e.target.value)} placeholder="e.g. 6000"/></div></label>{error&&<div className="inline-error" role="alert">{error}</div>}<div className="dialog-actions"><button type="button" className="button secondary" disabled={busy} onClick={onClose}>Cancel</button><button type="submit" className="button primary" disabled={busy}>{busy?'Saving…':'Save budget'}</button></div></form></Dialog>;
}

function SpendChart({rows,month}){
  const [year,mon]=month.split('-').map(Number),days=new Date(year,mon,0).getDate();
  const daily=Array.from({length:days},(_,i)=>sum(rows.filter(row=>Number(row.date.slice(-2))===i+1)));
  const max=Math.max(...daily,0);
  const ceiling=max?Math.ceil(max/Math.pow(10,Math.floor(Math.log10(max))))*Math.pow(10,Math.floor(Math.log10(max))):100;
  const ticks=[ceiling,ceiling*.75,ceiling*.5,ceiling*.25,0];
  const peak=max?daily.indexOf(max)+1:0;
  return <div className="chart-card panel">
    <div className="panel-head"><div><h2>Daily spending</h2><p>Your expenses throughout the month</p></div><span className="legend"><i/> Expenses</span></div>
    <div className="chart-body">
      <div className="chart-axis">{ticks.map((t,i)=><span key={i}>{rupee(t)}</span>)}</div>
      <div className="plot"><div className="gridlines">{ticks.map((_,i)=><div key={i}/>)}</div>
        <div className="bars">{daily.map((value,i)=><div className="bar-slot" key={i} title={formatDate(month+'-'+String(i+1).padStart(2,'0'))+': '+rupee(value)}><div className={'bar '+(i+1===peak?'peak':'')} style={{height:value?Math.max(2,value/ceiling*100)+'%':'2px',opacity:value?1:.26}}></div></div>)}</div>
        <div className="chart-labels"><span>1</span><span>5</span><span>10</span><span>15</span><span>20</span><span>25</span><span>{days}</span></div>
      </div>
    </div>
    <div className="chart-footer"><CalendarDays size={15}/> {monthLabel(month)} <span>{max?'Highest daily spend: '+rupee(max):'Add an expense to see your spending pattern.'}</span></div>
  </div>;
}

function Breakdown({rows,total}){
  const data=CATEGORIES.map(category=>({category,value:sum(rows.filter(row=>row.category===category)),color:categoryColor(category)})).filter(x=>x.value>0).sort((a,b)=>b.value-a.value);
  let progress=0;const segments=data.map(d=>{const start=progress;progress+=d.value/total*100;return d.color+' '+start+'% '+progress+'%';});
  return <div className="panel category-panel"><div className="panel-head"><div><h2>Spending by category</h2><p>Where your money goes</p></div></div>
    <div className="donut-area"><div className="donut" style={{background:total?'conic-gradient('+segments.join(',')+')':'#e7ebe7'}}><div><span>Total spent</span><strong>{rupee(total)}</strong></div></div></div>
    <div className="category-list">
      {data.length?data.map(d=><div className="category-line" key={d.category}><i style={{background:d.color}}/><span>{d.category}</span><b>{rupee(d.value)}</b><small>{Math.round(d.value/total*100)}%</small></div>):<p className="empty-small">No category spending recorded.</p>}
    </div>
  </div>;
}

function Transactions({rows,onEdit,onDelete,onAdd,filtered=false}){
  return rows.length?<div className="table-wrap"><table><thead><tr><th>Expense</th><th>Date</th><th>Category</th><th>Payment</th><th className="amount-col">Amount</th><th className="actions-col">Actions</th></tr></thead><tbody>{rows.map(row=><tr key={row._id}>
    <td><div className="transaction-name"><CategoryIcon category={row.category}/><div><strong>{row.title}</strong>{row.notes&&<small>{row.notes}</small>}</div></div></td>
    <td className="muted">{formatDate(row.date)}</td><td><span className="tag" style={{background:categoryColor(row.category)+'14',color:categoryColor(row.category)}}>{row.category}</span></td><td className="muted">{row.paymentMethod}</td><td className="amount-col"><strong>{rupee(row.amount)}</strong></td>
    <td><div className="table-actions"><button className="icon-button" title="Edit expense" aria-label={'Edit '+row.title} onClick={()=>onEdit(row)}><Pencil size={16}/></button><button className="icon-button danger-icon" title="Delete expense" aria-label={'Delete '+row.title} onClick={()=>onDelete(row)}><Trash2 size={16}/></button></div></td>
  </tr>)}</tbody></table></div>:<div className="empty-state"><div className="empty-icon">{filtered?<Search size={28}/>:<Receipt size={28}/>}</div><h3>{filtered?'No matching expenses':'No expenses yet'}</h3><p>{filtered?'Try a different search or filter.':'Add your first expense to start tracking.'}</p>{!filtered&&<button className="button primary" onClick={onAdd}><Plus size={17}/> Add expense</button>}</div>;
}

export default function App(){
  const [page,setPage]=useState('overview'),[month,setMonth]=useState(today().slice(0,7)),[rows,setRows]=useState([]),[budget,setBudget]=useState(0);
  const [loading,setLoading]=useState(true),[error,setError]=useState(''),[configured,setConfigured]=useState(false),[reload,setReload]=useState(0);
  const [search,setSearch]=useState(''),[category,setCategory]=useState('All'),[day,setDay]=useState(''),[method,setMethod]=useState('All');
  const [modal,setModal]=useState(null),[toast,setToast]=useState(null),[sending,setSending]=useState(false),[deleting,setDeleting]=useState(false),[deleteError,setDeleteError]=useState(''),[mobileNav,setMobileNav]=useState(false);
  const toastTimer=useRef(null);
  const [loadedMonth,setLoadedMonth]=useState('');
  const ready=!loading&&!error&&month===loadedMonth;
  const visibleRows=ready?rows:[];
  const visibleBudget=ready?budget:0;
  function notify(message,type='success'){clearTimeout(toastTimer.current);setToast({message,type});toastTimer.current=setTimeout(()=>setToast(null),4500);}
  useEffect(()=>()=>clearTimeout(toastTimer.current),[]);
  useEffect(()=>{
    const controller=new AbortController();
    setLoading(true);setError('');
    Promise.all([
      api('/expenses?month='+month,{signal:controller.signal}),
      api('/budgets/'+month,{signal:controller.signal}),
      api('/reports/status',{signal:controller.signal})
    ]).then(([data,budgetData,status])=>{
      if(controller.signal.aborted)return;
      setRows(data);setBudget(budgetData.amount);setConfigured(status.configured);setLoadedMonth(month);setLoading(false);
    }).catch(err=>{if(err.name!=='AbortError'){setError(err.message);setLoading(false);}});
    return()=>controller.abort();
  },[month,reload]);
  const displayed=useMemo(()=>visibleRows.filter(row=>(category==='All'||row.category===category)&&(method==='All'||row.paymentMethod===method)&&(!day||row.date===day)&&(!search||[row.title,row.notes,row.category].some(x=>String(x||'').toLowerCase().includes(search.toLowerCase().trim())))),[visibleRows,category,method,day,search]);
  const total=sum(visibleRows),todayTotal=sum(visibleRows.filter(row=>row.date===today())),remaining=visibleBudget-total,ratio=visibleBudget?total/visibleBudget*100:0;
  const isCurrent=month===today().slice(0,7);
  const filtered=search.trim()!==''||category!=='All'||method!=='All'||day!=='';
  const showPage=id=>{setPage(id);setMobileNav(false);};
  const changeMonth=newMonth=>{if(!newMonth)return;setMonth(newMonth);setDay('');};
  const close=React.useCallback(()=>{setModal(null);setDeleteError('');},[]);
  function saved(nextMonth,message){setModal(null);changeMonth(nextMonth);setReload(n=>n+1);notify(message);}
  function openDelete(row){setDeleteError('');setModal({type:'delete',expense:row});}
  async function deleteExpense(){
    setDeleting(true);setDeleteError('');
    try{await api('/expenses/'+modal.expense._id,{method:'DELETE'});saved(month,'Expense deleted.');}
    catch(err){setDeleteError(err.message);}
    finally{setDeleting(false);}
  }
  async function emailReport(){
    setSending(true);
    try{const result=await api('/reports/email',{method:'POST',body:{month}});notify(result.message);}
    catch(err){notify(err.message,'error');}
    finally{setSending(false);}
  }
  function exportRows(data){downloadCSV(data,month);notify('CSV report downloaded.');}
  const statCards=[
    {name:'Total spent',value:rupee(total),sub:'This month',icon:Wallet,tone:'green'},
    {name:isCurrent?'Spent today':'Daily average',value:rupee(isCurrent?todayTotal:Math.round(total/new Date(Number(month.slice(0,4)),Number(month.slice(5)),0).getDate()*100)/100),sub:isCurrent?formatDate(today()):'Across calendar days',icon:CalendarDays,tone:'orange'},
    {name:'Budget remaining',value:visibleBudget?rupee(remaining):'Not set',sub:visibleBudget?(remaining<0?'Over your budget':'of '+rupee(visibleBudget)):'Set your monthly limit',icon:Target,tone:remaining<0&&visibleBudget?'red':'blue'},
    {name:'Transactions',value:String(visibleRows.length),sub:'Recorded this month',icon:Receipt,tone:'purple'}
  ];
  const title=page==='overview'?'Overview':page==='transactions'?'Transactions':'Reports';
  return <div className="app-shell">
    {mobileNav&&<button className="nav-backdrop" onClick={()=>setMobileNav(false)} aria-label="Close navigation"/>}
    <aside className={'sidebar '+(mobileNav?'open':'')}>
      <div className="brand"><div className="brand-icon"><Wallet size={24} strokeWidth={2.3}/></div><div><strong>spendwise<span>.</span></strong><small>STUDENT FINANCE</small></div></div>
      <div className="sidebar-label">WORKSPACE</div>
      <nav>{nav.map(item=><button key={item.id} className={'nav-item '+(page===item.id?'active':'')} onClick={()=>showPage(item.id)}><item.icon size={20} strokeWidth={1.85}/><span>{item.name}</span>{page===item.id&&<span className="nav-mark"/>}</button>)}</nav>
      <div className="sidebar-label second">PREFERENCES</div>
      <button className="nav-item" onClick={()=>{setMobileNav(false);setModal({type:'budget'});}} disabled={!ready}><Target size={20} strokeWidth={1.85}/><span>Monthly budget</span></button>
      <div className="side-bottom">
        <div className="side-tip"><div className="tip-icon"><TrendingUp size={20}/></div><strong>Stay on track</strong><p>Use your monthly allowance as a budget and track college expenses.</p><button onClick={()=>setModal({type:'budget'})} disabled={!ready}>Manage budget <ArrowUpRight size={15}/></button></div>
        <div className="connection"><span className={'status-dot '+(ready?'connected':'')}/><div><strong>{ready?'Database connected':loading?'Connecting…':'Database unavailable'}</strong><small>MongoDB</small></div><Database size={17}/></div>
      </div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumbs"><button className="icon-button mobile-menu" onClick={()=>setMobileNav(true)} aria-label="Open navigation"><Menu size={22}/></button><span>Workspace</span><ChevronRight size={14}/><strong>{title}</strong></div><div className="top-actions"><button className="button secondary header-report" onClick={()=>showPage('reports')}><Mail size={17}/> Reports</button><button className="button primary" disabled={!ready} onClick={()=>setModal({type:'expense'})}><Plus size={20}/> Add expense</button></div></header>
      <div className="main-content">
        <div className="page-intro"><div><h1>{title}</h1><p>{page==='overview'?'Track your campus spending and stay within your monthly allowance.':page==='transactions'?'View, search and manage all your expenses.':'Understand your spending and export your records.'}</p></div><div className="month-control"><button className="icon-button" title="Previous month" aria-label="Previous month" onClick={()=>changeMonth(shiftMonth(month,-1))}><ChevronLeft size={18}/></button><label className="month-display"><CalendarDays size={17}/><span>{monthLabel(month)}</span><input type="month" aria-label="Choose month" value={month} onChange={e=>changeMonth(e.target.value)}/></label><button className="icon-button" title="Next month" aria-label="Next month" onClick={()=>changeMonth(shiftMonth(month,1))}><ChevronRight size={18}/></button></div></div>
        {error&&<div className="alert"><CircleAlert size={21}/><div><strong>Could not load your expenses</strong><p>{error} Start MongoDB and your Express backend, then retry.</p></div><button className="button secondary" onClick={()=>setReload(x=>x+1)}>Retry</button></div>}
        {!ready&&!error&&<div role="status" className="loading-panel"><LoaderCircle className="spin" size={23}/> Loading expenses…</div>}
        {ready&&(page==='overview'||page==='reports')&&<>
          <div className="stats-grid">{statCards.map(s=><div className="stat-card panel" key={s.name}><div className="stat-top"><span>{s.name}</span><span className={'stat-icon '+s.tone}><s.icon size={20}/></span></div><div className={'stat-value '+(s.tone==='red'?'negative':'')}>{s.value}</div><div className="stat-sub">{s.sub}</div></div>)}</div>
          <section className="budget-strip panel"><div className="budget-mark"><Target size={23}/></div><div className="budget-details"><div className="budget-heading"><h2>Monthly budget</h2><span>{visibleBudget?rupee(total)+' of '+rupee(visibleBudget):'No budget set'}</span></div><div className="progress-track" role="progressbar" aria-label="Monthly budget used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100,ratio)}><div className={ratio>100?'over':''} style={{width:Math.min(100,ratio)+'%'}}/></div><p>{visibleBudget?(ratio>100?'You are '+rupee(-remaining)+' over your budget.':Math.round(ratio)+'% of budget used · '+rupee(remaining)+' remaining'):'Set a limit to make it easier to manage your expenses.'}</p></div><button className="button secondary" onClick={()=>setModal({type:'budget'})}><Pencil size={15}/> {visibleBudget?'Edit budget':'Set budget'}</button></section>
          <div className="analytics-grid"><SpendChart rows={visibleRows} month={month}/><Breakdown rows={visibleRows} total={total}/></div>
        </>}
        {ready&&page==='overview'&&<section className="panel transaction-panel"><div className="panel-head"><div><h2>Recent transactions</h2><p>Your latest expenses for {monthLabel(month)}</p></div><button className="text-button" onClick={()=>showPage('transactions')}>View all <ChevronRight size={17}/></button></div><Transactions rows={visibleRows.slice(0,5)} onEdit={expense=>setModal({type:'expense',expense})} onDelete={openDelete} onAdd={()=>setModal({type:'expense'})}/></section>}
        {ready&&page==='transactions'&&<section className="panel transaction-panel full-table"><div className="panel-head"><div><h2>All transactions</h2><p>{displayed.length} expense{displayed.length===1?'':'s'} · {rupee(sum(displayed))}</p></div><button className="button secondary" onClick={()=>exportRows(displayed)}><ArrowDownToLine size={17}/> Export CSV</button></div><div className="filters"><div className="search-field"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search expenses…" aria-label="Search expenses"/></div><select aria-label="Filter category" value={category} onChange={e=>setCategory(e.target.value)}><option value="All">All categories</option>{CATEGORIES.map(x=><option key={x}>{x}</option>)}</select><select aria-label="Filter payment method" value={method} onChange={e=>setMethod(e.target.value)}><option value="All">All payments</option>{METHODS.map(x=><option key={x}>{x}</option>)}</select><input type="date" aria-label="Filter date" value={day} min={month+'-01'} max={month+'-'+new Date(Number(month.slice(0,4)),Number(month.slice(5)),0).getDate()} onChange={e=>setDay(e.target.value)}/>{filtered&&<button className="text-button" onClick={()=>{setSearch('');setCategory('All');setMethod('All');setDay('');}}>Clear</button>}</div><Transactions rows={displayed} onEdit={expense=>setModal({type:'expense',expense})} onDelete={openDelete} onAdd={()=>setModal({type:'expense'})} filtered={filtered}/></section>}
        {ready&&page==='reports'&&<section className="panel export-panel"><div className="panel-head"><div><h2>Export monthly report</h2><p>Save or email your financial summary for {monthLabel(month)}.</p></div></div><div className="report-options"><div className="report-option"><span className="stat-icon green"><FileText size={23}/></span><h3>CSV transactions</h3><p>Download all recorded expenses, dates, categories and payment methods for this month.</p><button className="button secondary" onClick={()=>exportRows(visibleRows)}><ArrowDownToLine size={17}/> Download CSV</button></div><div className="report-option"><span className="stat-icon blue"><Mail size={23}/></span><h3>Email summary</h3><p>Send your monthly total, budget status and category breakdown to the configured email address.</p>{!configured&&<small className="setup-note">Email setup required in backend/.env. See README.</small>}<button className="button primary" disabled={!configured||sending} onClick={emailReport}>{sending?<LoaderCircle size={17} className="spin"/>:<Mail size={17}/>} {sending?'Sending…':'Send report'}</button></div></div></section>}
        <footer>© {new Date().getFullYear()} Spendwise <span>Student expense tracker</span></footer>
      </div>
    </main>
    {modal?.type==='expense'&&<ExpenseForm expense={modal.expense} month={month} onClose={close} onSaved={saved}/>}
    {modal?.type==='budget'&&<BudgetForm month={month} budget={budget} onClose={close} onSaved={saved}/>}
    {modal?.type==='delete'&&<Dialog title="Delete expense?" subtitle={'“'+modal.expense.title+'” will be permanently removed.'} onClose={close} busy={deleting}>{deleteError&&<p className="inline-error">{deleteError}</p>}<div className="dialog-actions"><button className="button secondary" disabled={deleting} onClick={close}>Cancel</button><button className="button destructive" disabled={deleting} onClick={deleteExpense}>{deleting?'Deleting…':'Delete expense'}</button></div></Dialog>}
    {toast&&<div className={'toast '+toast.type} role={toast.type==='error'?'alert':'status'}>{toast.type==='error'?<CircleAlert size={20}/>:<CheckCircle2 size={20}/>}<span>{toast.message}</span><button className="icon-button" onClick={()=>setToast(null)} aria-label="Dismiss notification"><X size={17}/></button></div>}
  </div>;
}
