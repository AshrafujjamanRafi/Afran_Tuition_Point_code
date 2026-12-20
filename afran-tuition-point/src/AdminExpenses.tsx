import {useEffect, useRef, useState, type FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {shiftIsoDay} from './logic.mjs';
import './admin-expenses.css';

type Expense = {id:string; name:string; amount:number; day:string; created_at:string};
type Props = {
  db: SupabaseClient;
  today: () => string;
  lang: 'en'|'bn';
  t: (key:string) => string;
};
type Period = 'Daily'|'Weekly'|'Monthly';
const periods: Period[] = ['Daily','Weekly','Monthly'];
const fields = 'id,name,amount,day,created_at';
const missingTable = 'Run admin_expenses_migration.sql in Supabase first.';

function parseAmount(input:string) {
  const raw = input.trim().replace(/[০-৯]/g, d => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  if (!/^(?:\d+|\d{1,3}(?:,\d{2})*,\d{3})(?:\.\d{1,2})?$/.test(raw)) return null;
  const amount = Number(raw.replaceAll(',', ''));
  return amount > 0 && amount < 10_000_000_000 ? amount : null;
}

function periodRows(rows: Expense[], day: string) {
  // Calendar dates are stored as YYYY-MM-DD in Dhaka. Weeks start on Saturday.
  const weekday = new Date(day+'T00:00:00Z').getUTCDay();
  const first = shiftIsoDay(day, -((weekday+1)%7));
  const last = shiftIsoDay(first,6);
  return {
    first, last,
    Daily: rows.filter(row => row.day === day),
    Weekly: rows.filter(row => row.day >= first && row.day <= last),
    Monthly: rows.filter(row => row.day.slice(0,7) === day.slice(0,7))
  };
}

async function fetchExpenses(db:SupabaseClient, month:string, signal:AbortSignal) {
  // Include the edges of weeks that span two months. Query only when this tab is open.
  const [year, number] = month.split('-').map(Number);
  const monthEnd = new Date(Date.UTC(year,number,0)).toISOString().slice(0,10);
  const from = shiftIsoDay(month+'-01',-6);
  const to = shiftIsoDay(monthEnd,6);
  const expenses: Expense[] = [];
  const size = 500;
  for (let offset=0; ; offset+=size) {
    const {data,error} = await db.from('admin_expenses').select(fields)
      .gte('day',from).lte('day',to)
      .order('day',{ascending:false}).order('created_at',{ascending:false}).order('id')
      .range(offset,offset+size-1).abortSignal(signal);
    if (error) throw error;
    expenses.push(...data);
    if (data.length < size) return expenses;
  }
}

export function AdminExpenses({db,today,lang,t}:Props) {
  const [day,setDay] = useState(today);
  const [period,setPeriod] = useState<Period>('Daily');
  const [name,setName] = useState('');
  const [amount,setAmount] = useState('');
  const [rows,setRows] = useState<Expense[]>([]);
  const [loadedMonth,setLoadedMonth] = useState('');
  const [reload,setReload] = useState(0);
  const [loadError,setLoadError] = useState('');
  const [error,setError] = useState('');
  const [message,setMessage] = useState('');
  const [saving,setSaving] = useState(false);
  const nameField = useRef<HTMLInputElement>(null);
  const month = day.slice(0,7);
  const ready = loadedMonth === month && !loadError;

  useEffect(() => {
    const controller = new AbortController();
    setLoadError('');
    setLoadedMonth('');
    fetchExpenses(db,month,controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setRows(result);
      setLoadedMonth(month);
    }).catch(err => {
      if (!controller.signal.aborted) {
        setLoadError(['PGRST205','42P01'].includes(err?.code) ? missingTable : 'Could not load expenses.');
      }
    });
    return () => controller.abort();
  },[db,month,reload]);

  const locale = lang==='bn' ? 'bn-BD' : 'en-BD';
  const displayDate = (date:string, opts:Intl.DateTimeFormatOptions) =>
    new Date(date+'T00:00:00Z').toLocaleDateString(locale,{timeZone:'UTC',...opts});
  const shortDate = (date:string) => displayDate(date,{day:'numeric',month:'short'});
  const fullDate = (date:string) => displayDate(date,{day:'numeric',month:'short',year:'numeric'});
  const money = (paisa:number) => '৳'+(paisa/100).toLocaleString(locale,{
    minimumFractionDigits:paisa%100?2:0,maximumFractionDigits:2
  });
  const groups = periodRows(rows,day);
  const labels = {
    Daily: fullDate(day),
    Weekly: shortDate(groups.first)+' – '+shortDate(groups.last),
    Monthly: displayDate(day,{month:'long',year:'numeric'})
  };
  const visible = groups[period];

  function chooseDay(value:string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
    setMessage('');setError('');setDay(value);
  }

  async function addExpense(event:FormEvent) {
    event.preventDefault();
    if (!ready || saving) return;
    setMessage('');setError('');
    const value = parseAmount(amount);
    if (!name.trim()) {setError('Enter an expense name.');return}
    if (value===null) {setError('Enter a positive amount with up to two decimal places.');return}
    setSaving(true);
    try {
      const {data,error} = await db.from('admin_expenses')
        .insert({name:name.trim(),amount:value,day}).select(fields).single();
      if (error) throw error;
      setRows(prev => [data,...prev].sort((a,b)=>b.day.localeCompare(a.day)));
      setName('');setAmount('');setMessage('Expense added');
      nameField.current?.focus();
    } catch {
      setError('Could not add expense.');
    } finally {setSaving(false)}
  }

  async function removeExpense(row:Expense) {
    if (!ready || saving) return;
    if (!window.confirm([t('Delete this expense?'),row.name+' · '+money(Math.round(row.amount*100)),
      fullDate(row.day),t('This cannot be undone.')].join('\n'))) return;
    setMessage('');setError('');setSaving(true);
    try {
      const {error} = await db.from('admin_expenses').delete().eq('id',row.id).select('id').single();
      if (error) throw error;
      setRows(prev=>prev.filter(item=>item.id!==row.id));
      setMessage('Expense deleted');
    } catch {
      setError('Could not delete expense.');
    } finally {setSaving(false)}
  }

  return <section className="expenses">
    <form className="expense-form" onSubmit={addExpense}>
      <label>{t('Expense date')}
        <input type="date" value={day} onChange={e=>chooseDay(e.target.value)} required disabled={saving}/>
      </label>
      <label>{t('Expense name')}
        <input ref={nameField} type="text" value={name} onChange={e=>setName(e.target.value)}
          required maxLength={200} placeholder={lang==='bn'?'যেমন, বাস ভাড়া':'e.g. Bus fare'} readOnly={saving}/>
      </label>
      <label>{t('Amount (৳)')}
        <input type="text" inputMode="decimal" value={amount} placeholder="0.00"
          required onChange={e=>setAmount(e.target.value)} readOnly={saving}/>
      </label>
      <button type="submit" disabled={saving || !ready}>
        <span aria-hidden="true">＋</span>{t('Add expense')}
      </button>
    </form>
    <div className="expense-feedback">
      <span role="status">{t(saving?'Saving…':message)}</span>
      {error && <span role="alert">{t(error)}</span>}
      {day!==today() && <button className="plain" disabled={saving} onClick={()=>chooseDay(today())}>{t('Today')}</button>}
    </div>
    {loadError ? <div role="alert" className="expense-error">
      {t(loadError)} <button className="outline" onClick={()=>setReload(n=>n+1)}>{t('Retry')}</button>
    </div> : !ready ? <p role="status">{t('Loading…')}</p> : <>
      <div className="expense-totals" role="group" aria-label={t('Expense totals')}>
        {periods.map(key=>{
          // Sum whole paisa so fractional taka cannot accumulate rounding errors.
          const sum=groups[key].reduce((total,row)=>total+Math.round(row.amount*100),0);
          return <button type="button" className="expense-total" key={key} aria-pressed={period===key}
            onClick={()=>setPeriod(key)}>
            <span>{t(key+' expenses')}</span>
            <strong>{money(sum)}</strong>
            <small>{labels[key]}</small>
          </button>
        })}
      </div>
      <div className="expense-heading">
        <h2>{t(period+' expenses')}</h2>
        <span>{labels[period]}</span>
      </div>
      {visible.length ? <ul className="expense-list">
        {visible.map(row=><li key={row.id}>
          <div><strong>{row.name}</strong><time dateTime={row.day}>{fullDate(row.day)}</time></div>
          <b>{money(Math.round(row.amount*100))}</b>
          <button className="plain" disabled={saving} aria-label={t('Delete')+' '+row.name}
            onClick={()=>void removeExpense(row)}>{t('Delete')}</button>
        </li>)}
      </ul> : <p className="expense-empty">{t('No expenses for this period.')}</p>}
    </>}
  </section>;
}
