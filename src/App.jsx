import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import { Plus, Clock, CheckCircle2, Cpu } from 'lucide-react';

export default function App() {
  const [skills, setSkills] = useState([]);
  const [logs, setLogs] = useState([]);
  const [topic, setTopic] = useState('');
  const [hours, setHours] = useState('');

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
    }
    fetchData();
  }, []);

  async function fetchData() {
    const { data: skillsData } = await supabase.from('skills').select('*').order('id');
    const { data: logsData } = await supabase.from('study_logs').select('*').order('created_at', { ascending: false }).limit(5);
    if (skillsData) setSkills(skillsData);
    if (logsData) setLogs(logsData);
  }

  async function updateProgress(id, currentProgress) {
    const newProgress = Math.min(100, currentProgress + 5);
    await supabase.from('skills').update({ progress: newProgress }).eq('id', id);
    fetchData();
  }

  async function addLog(e) {
    e.preventDefault();
    if (!topic || !hours) return;
    await supabase.from('study_logs').insert([{ topic, hours: parseFloat(hours) }]);
    setTopic('');
    setHours('');
    fetchData();
  }

  const totalHours = logs.reduce((acc, item) => acc + Number(item.hours), 0);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 font-sans">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Cpu className="text-blue-400 w-7 h-7" />
          <h1 className="text-xl font-bold">АСУ ТП Dashboard</h1>
        </div>
        <div className="bg-slate-800 px-3 py-1 rounded-full text-sm text-blue-400 font-medium">
          Всего: {totalHours} ч.
        </div>
      </header>

      <section className="mb-6">
        <h2 className="text-sm uppercase tracking-wider text-slate-400 mb-3">Прогресс по модулям</h2>
        <div className="space-y-3">
          {skills.map((skill) => (
            <div key={skill.id} className="bg-slate-800 p-3 rounded-xl border border-slate-700">
              <div className="flex justify-between items-center mb-1">
                <span className="font-medium text-sm">{skill.title}</span>
                <span className="text-xs text-blue-400 font-bold">{skill.progress}%</span>
              </div>
              <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden mb-2">
                <div className="bg-blue-500 h-full transition-all" style={{ width: `${skill.progress}%` }} />
              </div>
              <button
                onClick={() => updateProgress(skill.id, skill.progress)}
                className="text-xs bg-slate-700 hover:bg-slate-600 px-2.5 py-1 rounded-lg flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> +5% к навыку
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-6">
        <h2 className="text-sm uppercase tracking-wider text-slate-400 mb-3">Записать занятие</h2>
        <form onSubmit={addLog} className="bg-slate-800 p-3 rounded-xl border border-slate-700 space-y-2">
          <input
            type="text"
            placeholder="Что изучал? (напр. Настройка Modbus)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          />
          <div className="flex gap-2">
            <input
              type="number"
              step="0.5"
              placeholder="Часы (напр. 1.5)"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="w-1/2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
            <button type="submit" className="w-1/2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium text-sm">
              Добавить
            </button>
          </div>
        </form>
      </section>

      <section>
        <h2 className="text-sm uppercase tracking-wider text-slate-400 mb-3">Последние сессии</h2>
        <div className="space-y-2">
          {logs.map((log) => (
            <div key={log.id} className="bg-slate-800/60 px-3 py-2 rounded-lg flex justify-between items-center text-sm">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {log.topic}
              </span>
              <span className="text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {log.hours} ч
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}