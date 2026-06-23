// TaskFlow — To-Do List with localStorage persistence

let tasks = JSON.parse(localStorage.getItem('taskflow-tasks')) || [];
let currentFilter = 'all';

// Show today's date
const dateDisplay = document.getElementById('dateDisplay');
dateDisplay.textContent = new Date().toLocaleDateString('en-US', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

function save() {
  localStorage.setItem('taskflow-tasks', JSON.stringify(tasks));
}

function getFiltered() {
  if (currentFilter === 'active') return tasks.filter(t => !t.done);
  if (currentFilter === 'done')   return tasks.filter(t => t.done);
  return tasks;
}

function render() {
  const list = document.getElementById('taskList');
  const empty = document.getElementById('empty');
  const footer = document.getElementById('footer');
  const remaining = document.getElementById('remaining');

  const filtered = getFiltered();
  list.innerHTML = '';

  if (filtered.length === 0) {
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    filtered.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item${task.done ? ' done' : ''}`;
      li.dataset.id = task.id;

      li.innerHTML = `
        <div class="checkbox${task.done ? ' checked' : ''}" data-id="${task.id}"></div>
        <span class="task-text">${escapeHtml(task.text)}</span>
        <button class="delete-btn" data-id="${task.id}" title="Delete">✕</button>
      `;

      list.appendChild(li);
    });
  }

  const activeCount = tasks.filter(t => !t.done).length;
  remaining.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} left`;
  footer.style.display = tasks.length > 0 ? 'flex' : 'none';
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(str));
  return d.innerHTML;
}

function addTask() {
  const input = document.getElementById('taskInput');
  const text = input.value.trim();
  if (!text) return;
  tasks.unshift({ id: Date.now(), text, done: false });
  save();
  render();
  input.value = '';
  input.focus();
}

// Event delegation
document.getElementById('taskList').addEventListener('click', (e) => {
  const id = Number(e.target.dataset.id);
  if (!id) return;

  if (e.target.classList.contains('checkbox')) {
    const task = tasks.find(t => t.id === id);
    if (task) { task.done = !task.done; save(); render(); }
  }

  if (e.target.classList.contains('delete-btn')) {
    tasks = tasks.filter(t => t.id !== id);
    save(); render();
  }
});

document.getElementById('addBtn').addEventListener('click', addTask);

document.getElementById('taskInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

document.getElementById('clearBtn').addEventListener('click', () => {
  tasks = tasks.filter(t => !t.done);
  save(); render();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

render();
