import {useRef, useState} from 'react';
import {shiftIsoDay} from './logic.mjs';

export type Task = {
  id: string;
  day: string;
  task_title: string | null;
  is_done: boolean;
  student_id?: string | null;
  subject?: string | null;
  notes?: string | null;
};
export type Change = {task_title: string; day: string} | {is_done: boolean};
type Props = {
  tasks: Task[];
  initialDay: string;
  translate: (key: string) => string;
  studentName: (id: string) => string;
  formatDate: (day: string) => string;
  busy: boolean;
  save: (id: string | null, change: Change | null) => Promise<boolean>;
  exportTasks: () => void;
};

export function Schedule({tasks, initialDay, translate: t, studentName, formatDate, busy, save, exportTasks}: Props) {
  const [day, setDay] = useState(initialDay);
  const [period, setPeriod] = useState('Daily');
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const month = day.slice(0, 7);
  const end = shiftIsoDay(day, 6);
  const visible = tasks.filter(task => period === 'Weekly' ? task.day >= day && task.day <= end :
    period === 'Monthly' ? task.day.startsWith(month) : task.day === day)
    .sort((a, b) => a.day.localeCompare(b.day));
  const complete = visible.filter(task => task.is_done).length;
  const days = new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)), 0)).getUTCDate();
  const label = (task: Task) => task.task_title || [
    task.student_id && studentName(task.student_id), task.subject && t(task.subject), task.notes
  ].filter(Boolean).join(' · ') || t('Task');

  function reset() {
    setEditing(null);
    setTitle('');
  }

  async function submit() {
    if (busy || !title.trim()) return;
    if (await save(editing, {task_title: title.trim(), day})) {
      reset();
      field.current?.focus();
    }
  }

  return <section className="todo">
    <header className="todo-heading">
      <h2>{t('To-do list')}</h2>
      <div className="todo-filters">
        <select aria-label={t('View tasks')} value={period} onChange={e => setPeriod(e.target.value)}>
          {['Daily','Weekly','Monthly'].map(value => <option key={value} value={value}>{t(value)}</option>)}
        </select>
        <button className="outline" disabled={busy || !tasks.length} onClick={exportTasks}>{t('Export CSV')}</button>
      </div>
    </header>
    <form className="todo-form" onSubmit={event => {event.preventDefault(); void submit()}}>
      <label>{t('Date')}
        <input type="date" required value={day} disabled={busy} onChange={e => setDay(e.target.value || day)}/>
      </label>
      <label>{t('Task')}
        <input ref={field} type="text" value={title} required readOnly={busy}
          placeholder={t('What needs to be done?')} onChange={e => setTitle(e.target.value)}/>
      </label>
      <div className="todo-actions">
        {editing && <button type="button" className="outline" onClick={reset} disabled={busy}>{t('Cancel')}</button>}
        <button disabled={busy || !title.trim()}>{t(editing ? 'Save' : 'Add task')}</button>
      </div>
    </form>
    {period === 'Monthly' && <div className="calendar">
      {Array.from({length:days},(_, i) => {
        const date = month + '-' + String(i+1).padStart(2,'0');
        return <button type="button" className="outline" key={date} disabled={busy}
          onClick={() => {setDay(date);setPeriod('Daily')}}>{i+1}<small>{visible.filter(task=>task.day===date).length}</small></button>
      })}
    </div>}
    <div className="todo-progress">
      <span>{period === 'Monthly' ? month : formatDate(day)}{period === 'Weekly' && ' – ' + formatDate(end)}</span>
      <span aria-live="polite">{t('Completed')} · {complete}/{visible.length}</span>
    </div>
    {visible.length ? <ul className="todo-list">
      {visible.map(task => <li key={task.id} className={task.is_done ? 'done' : ''}>
        <label className="todo-item">
          <input type="checkbox" checked={Boolean(task.is_done)} disabled={busy}
            onChange={e => void save(task.id, {is_done: e.target.checked})}/>
          <span>{period !== 'Daily' && <small>{formatDate(task.day)}</small>}<strong>{label(task)}</strong></span>
        </label>
        <div className="todo-actions">
          <button className="plain" disabled={busy} onClick={() => {
            setEditing(task.id);setDay(task.day);setTitle(label(task));field.current?.focus();
          }}>{t('Edit')}</button>
          <button className="plain danger-text" disabled={busy} onClick={async () => {
            if (confirm(t('Delete this task?')) && await save(task.id, null) && editing === task.id) reset();
          }}>{t('Delete')}</button>
        </div>
      </li>)}
    </ul> : <p className="todo-empty">{t('No tasks yet. Add one above.')}</p>}
  </section>;
}
