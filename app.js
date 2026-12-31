(() => {
  const ICONS = [
    { glyph: '📊', color: '#6342f5' },
    { glyph: '🎧', color: '#f59e0b' },
    { glyph: '✉️', color: '#10b981' },
    { glyph: '🧾', color: '#2563eb' },
    { glyph: '📁', color: '#ec4899' },
    { glyph: '✏️', color: '#eab308' },
    { glyph: '🍎', color: '#f97316' }
  ];

  let selectedDay = new Date().getDate();
  let selectedIconIdx = 0;

  const els = {
    clockText: document.getElementById('clockText'),
    openBadge: document.getElementById('openBadge'),
    userName: document.getElementById('userName'),
    heroSub: document.getElementById('heroSub'),
    screenList: document.getElementById('screen-list'),
    screenCreate: document.getElementById('screen-create'),
    goCreateBtn: document.getElementById('goCreateBtn'),
    goListBtn: document.getElementById('goListBtn'),
    taskList: document.getElementById('taskList'),
    createForm: document.getElementById('createForm'),
    editId: document.getElementById('editId'),
    taskTitle: document.getElementById('taskTitle'),
    taskSubject: document.getElementById('taskSubject'),
    calMonthLabel: document.getElementById('calMonthLabel'),
    calendarGrid: document.getElementById('calendarGrid'),
    iconPicker: document.getElementById('iconPicker'),
    saveTaskBtn: document.getElementById('saveTaskBtn'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    clearDoneBtn: document.getElementById('clearDoneBtn'),
    toast: document.getElementById('toast')
  };

  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.toast.classList.remove('show'), 1700);
  }

  function showScreen(name) {
    els.screenList.classList.toggle('active', name === 'list');
    els.screenCreate.classList.toggle('active', name === 'create');
    if (name === 'create') {
      renderCalendar();
      renderIconPicker();
      setTimeout(() => els.taskTitle.focus(), 50);
    } else {
      renderList();
    }
  }

  function renderClockAndHeader() {
    const now = new Date();
    els.clockText.textContent = now.toTimeString().slice(0, 5);
    els.userName.textContent = VioletStorage.loadName();
    const dateStr = now.toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase();
    els.heroSub.textContent = `TODAY TASK TO DO · ${dateStr}`;
  }

  function renderCalendar() {
    const now = new Date();
    els.calMonthLabel.textContent = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const dows = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const totalCells = Math.min(28, daysInMonth);

    let html = dows.map((d) => `<div class="cal-dow">${d}</div>`).join('');
    for (let i = 1; i <= totalCells; i++) {
      const sel = i === selectedDay ? 'selected' : '';
      html += `<button type="button" class="cal-day ${sel}" data-day="${i}">${String(i).padStart(2, '0')}</button>`;
    }
    els.calendarGrid.innerHTML = html;
  }

  function renderIconPicker() {
    els.iconPicker.innerHTML = ICONS.map((ic, idx) =>
      `<button type="button" class="pick-btn ${idx === selectedIconIdx ? 'active' : ''}" data-idx="${idx}" style="background:${ic.color}">${ic.glyph}</button>`
    ).join('');
  }

  function renderList() {
    const tasks = VioletStorage.loadTasks();
    const open = tasks.filter((t) => !t.done).length;
    els.openBadge.textContent = `${open} left`;

    if (!tasks.length) {
      els.taskList.innerHTML = '<div class="empty-state">Belum ada tugas. Klik CREATE TO DO LIST.</div>';
      return;
    }

    els.taskList.innerHTML = tasks.map((t) => `
      <div class="task-row ${t.done ? 'done' : ''} ${t.highlight ? 'highlight' : ''}">
        <div class="task-ico" style="background:${esc(t.color || '#6342f5')}">${esc(t.icon || '📌')}</div>
        <div class="task-info">
          <div class="task-name">${esc(t.title)}</div>
          <div class="task-sub">${esc(t.subject || `Day ${t.day || ''}`)}</div>
        </div>
        <div class="task-actions-inline">
          <button type="button" class="edit-tiny" data-edit="${t.id}">Edit</button>
          <button type="button" class="radio-chk" data-toggle="${t.id}" aria-label="Selesai">${t.done ? '✓' : ''}</button>
        </div>
      </div>
    `).join('');
  }

  els.goCreateBtn.addEventListener('click', () => {
    els.editId.value = '';
    els.createForm.reset();
    els.saveTaskBtn.textContent = 'SAVE TASK';
    showScreen('create');
  });

  els.goListBtn.addEventListener('click', () => showScreen('list'));

  els.userName.addEventListener('click', () => {
    const next = prompt('Ganti nama di header:', VioletStorage.loadName());
    if (next && next.trim()) {
      VioletStorage.saveName(next.trim());
      renderClockAndHeader();
      showToast('Nama diperbarui');
    }
  });

  els.calendarGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.cal-day');
    if (!btn) return;
    selectedDay = Number(btn.dataset.day);
    renderCalendar();
  });

  els.iconPicker.addEventListener('click', (e) => {
    const btn = e.target.closest('.pick-btn');
    if (!btn) return;
    selectedIconIdx = Number(btn.dataset.idx);
    renderIconPicker();
  });

  els.createForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = els.taskTitle.value.trim();
    if (!title) return;

    const ic = ICONS[selectedIconIdx] || ICONS[0];
    const tasks = VioletStorage.loadTasks();
    const idVal = els.editId.value;

    if (idVal) {
      const id = Number(idVal);
      VioletStorage.saveTasks(tasks.map((t) => (t.id === id
        ? { ...t, title, subject: els.taskSubject.value.trim(), day: selectedDay, icon: ic.glyph, color: ic.color }
        : t
      )));
      showToast('Task diperbarui');
    } else {
      tasks.unshift({
        id: Date.now(),
        title,
        subject: els.taskSubject.value.trim() || `Day ${selectedDay}`,
        day: selectedDay,
        icon: ic.glyph,
        color: ic.color,
        done: false,
        highlight: false
      });
      VioletStorage.saveTasks(tasks);
      showToast('Task ditambahkan');
    }

    showScreen('list');
  });

  els.taskList.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-toggle]');
    if (tog) {
      const id = Number(tog.dataset.toggle);
      VioletStorage.saveTasks(VioletStorage.loadTasks().map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
      renderList();
      return;
    }

    const ed = e.target.closest('[data-edit]');
    if (ed) {
      const id = Number(ed.dataset.edit);
      const item = VioletStorage.loadTasks().find((t) => t.id === id);
      if (!item) return;
      els.editId.value = String(item.id);
      els.taskTitle.value = item.title;
      els.taskSubject.value = item.subject || '';
      selectedDay = item.day || selectedDay;
      const foundIdx = ICONS.findIndex((x) => x.glyph === item.icon);
      selectedIconIdx = foundIdx >= 0 ? foundIdx : 0;
      els.saveTaskBtn.textContent = 'UPDATE TASK';
      showScreen('create');
    }
  });

  els.clearDoneBtn.addEventListener('click', () => {
    VioletStorage.saveTasks(VioletStorage.loadTasks().filter((t) => !t.done));
    renderList();
    showToast('Task selesai dihapus');
  });

  els.exportCsvBtn.addEventListener('click', () => {
    const tasks = VioletStorage.loadTasks();
    const lines = ['Status,Task,Subject,Day', ...tasks.map((t) =>
      [t.done ? 'Done' : 'Open', t.title, t.subject, t.day].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
    )];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'violet_todo.csv';
    a.click();
    showToast('CSV diunduh');
  });

  renderClockAndHeader();
  setInterval(renderClockAndHeader, 30000);
  renderList();
})();
