const VioletStorage = (() => {
  const KEY_TASKS = 'violet_todo_tasks_v1';
  const KEY_NAME = 'violet_todo_name_v1';

  const SEED = [
    { id: 1, title: 'MEETING', subject: '07:30 AM', day: 11, icon: '📊', color: '#6342f5', done: true, highlight: false },
    { id: 2, title: 'ONAIR RADIO APP DESIGN', subject: '08:00 AM', day: 11, icon: '🎧', color: '#f59e0b', done: false, highlight: true },
    { id: 3, title: 'REPLY TO EMAILS', subject: '10:30 AM', day: 11, icon: '✉️', color: '#10b981', done: false, highlight: false },
    { id: 4, title: 'PAY BILLS', subject: '11:30 AM', day: 11, icon: '🧾', color: '#2563eb', done: false, highlight: false },
    { id: 5, title: 'DESIGN DAILY UI', subject: '01:00 PM', day: 12, icon: '✏️', color: '#eab308', done: false, highlight: false },
    { id: 6, title: 'SEND PROJECT FILES', subject: '03:00 PM', day: 12, icon: '📁', color: '#ec4899', done: false, highlight: false }
  ];

  function loadTasks() {
    try {
      const raw = localStorage.getItem(KEY_TASKS);
      if (raw === null) {
        saveTasks(SEED);
        return SEED;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveTasks(items) {
    localStorage.setItem(KEY_TASKS, JSON.stringify(items));
  }

  function loadName() {
    return localStorage.getItem(KEY_NAME) || 'Herti';
  }

  function saveName(name) {
    localStorage.setItem(KEY_NAME, name);
  }

  return { loadTasks, saveTasks, loadName, saveName };
})();
