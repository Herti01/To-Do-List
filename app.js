(() => {
  const CATS = ['Semua', 'Kerja', 'Rumah', 'Pribadi', 'Belanja'];
  const TITLES = { tasks: 'TUGAS', schedule: 'JADWAL', data: 'DATA' };

  let statusFilter = 'all';
  let catFilter = 'Semua';
  let query = '';

  const els = {
    todayDate: document.getElementById('todayDate'),
    pageTitle: document.getElementById('pageTitle'),
    openCountBadge: document.getElementById('openCountBadge'),
    donePctText: document.getElementById('donePctText'),
    urgentCountText: document.getElementById('urgentCountText'),
    overdueCountText: document.getElementById('overdueCountText'),
    progressBar: document.getElementById('progressBar'),
    searchInput: document.getElementById('searchInput'),
    categoryStrip: document.getElementById('categoryStrip'),
    taskList: document.getElementById('taskList'),
    upcomingCount: document.getElementById('upcomingCount'),
    upcomingList: document.getElementById('upcomingList'),
    categoryStats: document.getElementById('categoryStats'),
    modalOverlay: document.getElementById('modalOverlay'),
    modalTitle: document.getElementById('modalTitle'),
    openModalBtn: document.getElementById('openModalBtn'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    taskForm: document.getElementById('taskForm'),
    editId: document.getElementById('editId'),
    titleInput: document.getElementById('titleInput'),
    catInput: document.getElementById('catInput'),
    prioInput: document.getElementById('prioInput'),
    dueInput: document.getElementById('dueInput'),
    noteInput: document.getElementById('noteInput'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    backupJsonBtn: document.getElementById('backupJsonBtn'),
    importJsonBtn: document.getElementById('importJsonBtn'),
    importFileInput: document.getElementById('importFileInput'),
    clearDoneBtn: document.getElementById('clearDoneBtn'),
    toast: document.getElementById('toast')
  };

  const todayISO = () => new Date().toISOString().slice(0, 10);
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.toast.classList.remove('show'), 1700);
  }

  function openModal(task) {
    if (task) {
      els.modalTitle.textContent = 'EDIT TUGAS';
      els.editId.value = String(task.id);
      els.titleInput.value = task.title;
      els.catInput.value = task.category;
      els.prioInput.value = task.priority;
      els.dueInput.value = task.due || '';
      els.noteInput.value = task.note || '';
    } else {
      els.modalTitle.textContent = 'TUGAS BARU';
      els.taskForm.reset();
      els.editId.value = '';
    }
    els.modalOverlay.classList.add('open');
    els.modalOverlay.setAttribute('aria-hidden', 'false');
    setTimeout(() => els.titleInput.focus(), 60);
  }

  function closeModal() {
    els.modalOverlay.classList.remove('open');
    els.modalOverlay.setAttribute('aria-hidden', 'true');
  }

  function switchTab(tab) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn[data-tab]').forEach((b) => b.classList.remove('active'));
    document.getElementById(`view-${tab}`)?.classList.add('active');
    document.querySelector(`.nav-btn[data-tab="${tab}"]`)?.classList.add('active');
    els.pageTitle.textContent = TITLES[tab] || 'TUGAS';
    render();
  }

  function isOverdue(t) {
    return !t.done && t.due && t.due < todayISO();
  }

  function render() {
    els.todayDate.textContent = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }).toUpperCase();

    const tasks = TaskStorage.load();
    const open = tasks.filter((t) => !t.done);
    const done = tasks.filter((t) => t.done);
    const urgent = open.filter((t) => t.priority === 'urgent');
    const overdue = tasks.filter(isOverdue);
    const pct = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;

    els.openCountBadge.textContent = String(open.length);
    els.donePctText.textContent = `${pct}%`;
    els.urgentCountText.textContent = String(urgent.length);
    els.overdueCountText.textContent = String(overdue.length);
    els.progressBar.style.width = `${pct}%`;

    els.categoryStrip.innerHTML = CATS.map((c) =>
      `<button type="button" class="cat-btn ${c === catFilter ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`
    ).join('');

    const q = query.trim().toLowerCase();
    const prioRank = { urgent: 0, normal: 1, low: 2 };
    const visible = tasks
      .filter((t) => {
        if (statusFilter === 'active') return !t.done;
        if (statusFilter === 'urgent') return !t.done && t.priority === 'urgent';
        if (statusFilter === 'done') return t.done;
        return true;
      })
      .filter((t) => catFilter === 'Semua' || t.category === catFilter)
      .filter((t) => !q || t.title.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q))
      .sort((a, b) => Number(a.done) - Number(b.done) || (prioRank[a.priority] ?? 1) - (prioRank[b.priority] ?? 1) || (a.due || '9999').localeCompare(b.due || '9999'));

    els.taskList.innerHTML = visible.length
      ? visible.map((t) => `
          <article class="task-card ${esc(t.priority)} ${t.done ? 'done' : ''}">
            <button type="button" class="chk-box" data-toggle="${t.id}" aria-label="Selesai">${t.done ? '✓' : ''}</button>
            <div class="task-body">
              <div class="task-title">${esc(t.title)}</div>
              <div class="task-meta">
                <span class="tag">${esc(t.category)}</span>
                ${t.due ? `<span class="tag ${isOverdue(t) ? 'overdue' : ''}">${isOverdue(t) ? 'LEWAT ' : ''}${esc(t.due)}</span>` : ''}
              </div>
              ${t.note ? `<div class="task-note">${esc(t.note)}</div>` : ''}
            </div>
            <div class="task-actions">
              <button type="button" class="mini-act" data-edit="${t.id}">EDIT</button>
              <button type="button" class="mini-act del" data-del="${t.id}">DEL</button>
            </div>
          </article>
        `).join('')
      : '<div class="empty-box">Tidak ada tugas yang cocok. Ketuk + untuk menambah.</div>';

    const upcoming = open.filter((t) => t.due).sort((a, b) => a.due.localeCompare(b.due));
    els.upcomingCount.textContent = String(upcoming.length);
    els.upcomingList.innerHTML = upcoming.length
      ? upcoming.map((t) => `<div class="mini-row"><span>${esc(t.title)}</span><strong class="${isOverdue(t) ? 'text-red' : ''}">${esc(t.due)}</strong></div>`).join('')
      : '<div class="info-copy">Belum ada tugas dengan tenggat waktu.</div>';

    els.categoryStats.innerHTML = CATS.slice(1).map((cat) => {
      const total = tasks.filter((t) => t.category === cat).length;
      const share = tasks.length ? Math.round((total / tasks.length) * 100) : 0;
      return `
        <div>
          <div class="bar-label"><span>${esc(cat)}</span><span>${total} tugas</span></div>
          <div class="progress-rail"><div class="progress-bar" style="width:${share}%"></div></div>
        </div>
      `;
    }).join('');
  }

  document.querySelectorAll('.nav-btn[data-tab]').forEach((b) => {
    b.addEventListener('click', () => switchTab(b.dataset.tab));
  });

  document.querySelectorAll('.ftab').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.ftab').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      statusFilter = b.dataset.filter;
      render();
    });
  });

  els.categoryStrip.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn');
    if (!btn) return;
    catFilter = btn.dataset.cat;
    render();
  });

  els.searchInput.addEventListener('input', (e) => {
    query = e.target.value;
    render();
  });

  els.openModalBtn.addEventListener('click', () => openModal(null));
  els.closeModalBtn.addEventListener('click', closeModal);
  els.modalOverlay.addEventListener('click', (e) => { if (e.target === els.modalOverlay) closeModal(); });

  els.taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = els.titleInput.value.trim();
    if (!title) return;

    const tasks = TaskStorage.load();
    const idVal = els.editId.value;
    const payload = {
      title,
      category: els.catInput.value,
      priority: els.prioInput.value,
      due: els.dueInput.value,
      note: els.noteInput.value.trim()
    };

    if (idVal) {
      const id = Number(idVal);
      TaskStorage.save(tasks.map((t) => (t.id === id ? { ...t, ...payload } : t)));
      showToast('Tugas diperbarui');
    } else {
      tasks.unshift({ id: Date.now(), ...payload, done: false });
      TaskStorage.save(tasks);
      showToast('Tugas ditambahkan');
    }

    closeModal();
    switchTab('tasks');
  });

  els.taskList.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-toggle]');
    if (tog) {
      const id = Number(tog.dataset.toggle);
      TaskStorage.save(TaskStorage.load().map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
      render();
      return;
    }
    const ed = e.target.closest('[data-edit]');
    if (ed) {
      const id = Number(ed.dataset.edit);
      const found = TaskStorage.load().find((t) => t.id === id);
      if (found) openModal(found);
      return;
    }
    const del = e.target.closest('[data-del]');
    if (del) {
      const id = Number(del.dataset.del);
      TaskStorage.save(TaskStorage.load().filter((t) => t.id !== id));
      render();
      showToast('Tugas dihapus');
    }
  });

  els.clearDoneBtn.addEventListener('click', () => {
    TaskStorage.save(TaskStorage.load().filter((t) => !t.done));
    render();
    showToast('Tugas selesai dibersihkan');
  });

  els.exportCsvBtn.addEventListener('click', () => {
    const tasks = TaskStorage.load();
    const lines = ['Status,Judul,Kategori,Prioritas,Tenggat,Catatan', ...tasks.map((t) =>
      [t.done ? 'Selesai' : 'Aktif', t.title, t.category, t.priority, t.due, t.note]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
    )];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'todo_list.csv';
    a.click();
    showToast('CSV diunduh');
  });

  els.backupJsonBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(TaskStorage.load(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'backup_todo.json';
    a.click();
    showToast('Backup JSON diunduh');
  });

  els.importJsonBtn.addEventListener('click', () => els.importFileInput.click());
  els.importFileInput.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text());
      if (!Array.isArray(parsed)) throw new Error();
      TaskStorage.save(parsed);
      render();
      showToast('Backup berhasil di-restore');
    } catch {
      showToast('File JSON tidak valid');
    } finally {
      e.target.value = '';
    }
  });

  render();
})();
