// Sound Effects using Web Audio API
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playPopSound() {
    try {
        initAudio();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) { console.log("Audio play failed", e); }
}

function playDingSound() {
    try {
        initAudio();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (e) { console.log("Audio play failed", e); }
}

// Mind Map Data
let nodes = null;
let edges = null;
let network = null;

document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const descInput = document.getElementById('descInput');
    const deadlineInput = document.getElementById('deadlineInput');
    const priorityInput = document.getElementById('priorityInput');
    const tagInput = document.getElementById('tagInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const searchInput = document.getElementById('searchInput');
    const showKanban = document.getElementById('showKanban');
    const showSticky = document.getElementById('showSticky');
    const showMindMap = document.getElementById('showMindMap');
    const kanbanView = document.getElementById('kanbanView');
    const stickyView = document.getElementById('stickyView');
    const mindMapView = document.getElementById('mindMapView');
    const addStickyBtn = document.getElementById('addStickyBtn');
    const clearNotesBtn = document.getElementById('clearNotesBtn');
    const stickyBoard = document.getElementById('stickyBoard');
    const shapeSelect = document.getElementById('shapeSelect');
    const connectBtn = document.getElementById('connectBtn');
    const zoomFitBtn = document.getElementById('zoomFitBtn');
    const downloadImgBtn = document.getElementById('downloadImgBtn');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const addIdeaBtn = document.getElementById('addIdeaBtn');
    const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
    const clearMindMapBtn = document.getElementById('clearMindMapBtn');
    const clearDoneBtn = document.getElementById('clearDoneBtn');
    const editModal = document.getElementById('editModal');
    const saveEditBtn = document.getElementById('saveEditBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const themeToggle = document.getElementById('themeToggle');
    const subtaskInput = document.getElementById('subtaskInput');
    const addSubtaskBtn = document.getElementById('addSubtaskBtn');
    const subtaskListPreview = document.getElementById('subtaskListPreview');

    const sidebarCollapse = document.getElementById('sidebarCollapse');
    const sidebar = document.querySelector('.sidebar');
    const appWrapper = document.querySelector('.app-wrapper');

    const resetAppBtn = document.getElementById('resetAppBtn');
    const exportJsonBtn = document.getElementById('exportJsonBtn');
    const importJsonBtn = document.getElementById('importJsonBtn');
    const importFile = document.getElementById('importFile');

    // Request Notification Permission
    if ("Notification" in window) {
        if (Notification.permission !== "granted" && Notification.permission !== "denied") {
            Notification.requestPermission();
        }
    }

    function checkDeadlines() {
        const tasks = JSON.parse(localStorage.getItem('playfulTasksV4') || '{}');
        const today = new Date().toISOString().split('T')[0];
        Object.values(tasks).forEach(list => {
            list.forEach(task => {
                if (task.deadline === today && !task.recorded) {
                    notifyUser(`Reminder: "${task.text}" is due today! 📅`);
                    if (Notification.permission === "granted") {
                        new Notification("Playful Tasks", {
                            body: `Task "${task.text}" is due today!`,
                            icon: "manifest.json"
                        });
                    }
                }
            });
        });
    }
    setInterval(checkDeadlines, 3600000); // Check every hour
    checkDeadlines();

    // Pomodoro Timer Logic
    let timerInterval = null;
    let timeLeft = 25 * 60;
    const timerMinutes = document.getElementById('timerMinutes');
    const timerSeconds = document.getElementById('timerSeconds');
    const startTimerBtn = document.getElementById('startTimer');
    const resetTimerBtn = document.getElementById('resetTimer');
    const timerPlant = document.getElementById('timerPlant');

    function updateTimerDisplay() {
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        timerMinutes.innerText = String(mins).padStart(2, '0');
        timerSeconds.innerText = String(secs).padStart(2, '0');
        
        // Visual growth
        const progress = (25 * 60 - timeLeft) / (25 * 60);
        if (progress < 0.3) timerPlant.innerText = '🌱';
        else if (progress < 0.6) timerPlant.innerText = '🌿';
        else if (progress < 0.9) timerPlant.innerText = '🪴';
        else timerPlant.innerText = '🌳';
        timerPlant.style.transform = `scale(${1 + progress})`;
    }

    startTimerBtn.addEventListener('click', () => {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
            startTimerBtn.innerText = 'Start';
        } else {
            startTimerBtn.innerText = 'Pause';
            timerInterval = setInterval(() => {
                timeLeft--;
                updateTimerDisplay();
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    timerInterval = null;
                    startTimerBtn.innerText = 'Start';
                    playDingSound();
                    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
                    notifyUser("Focus session complete! Take a break. ☕");
                    window.updateXP(50);
                    timeLeft = 25 * 60;
                    updateTimerDisplay();
                }
            }, 1000);
        }
        playPopSound();
    });

    resetTimerBtn.addEventListener('click', () => {
        clearInterval(timerInterval);
        timerInterval = null;
        timeLeft = 25 * 60;
        startTimerBtn.innerText = 'Start';
        updateTimerDisplay();
        playPopSound();
    });

    // Data Management
    exportJsonBtn.addEventListener('click', () => {
        const data = {
            tasks: JSON.parse(localStorage.getItem('playfulTasksV4') || '{}'),
            notes: JSON.parse(localStorage.getItem('playfulNotesV2') || '[]'),
            mindmap: {
                nodes: JSON.parse(localStorage.getItem('playfulMindMapNodes') || '[]'),
                edges: JSON.parse(localStorage.getItem('playfulMindMapEdges') || '[]')
            },
            history: JSON.parse(localStorage.getItem('playfulHistory') || '{}'),
            xp: localStorage.getItem('userXP'),
            level: localStorage.getItem('userLevel')
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `playful_tasks_backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        playDingSound();
    });

    importJsonBtn.addEventListener('click', () => importFile.click());

    importFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    if (confirm("This will overwrite your current data. Continue?")) {
                        if (data.tasks) localStorage.setItem('playfulTasksV4', JSON.stringify(data.tasks));
                        if (data.notes) localStorage.setItem('playfulNotesV2', JSON.stringify(data.notes));
                        if (data.mindmap) {
                            localStorage.setItem('playfulMindMapNodes', JSON.stringify(data.mindmap.nodes));
                            localStorage.setItem('playfulMindMapEdges', JSON.stringify(data.mindmap.edges));
                        }
                        if (data.history) localStorage.setItem('playfulHistory', JSON.stringify(data.history));
                        if (data.xp) localStorage.setItem('userXP', data.xp);
                        if (data.level) localStorage.setItem('userLevel', data.level);
                        location.reload();
                    }
                } catch (err) {
                    alert("Invalid JSON file!");
                }
            };
            reader.readAsText(file);
        }
    });

    const addTagBtn = document.getElementById('addTagBtn');
    const newTagInput = document.getElementById('newTagInput');

    addTagBtn.addEventListener('click', () => {
        const tag = newTagInput.value.trim().toLowerCase();
        if (tag) {
            const option = document.createElement('option');
            option.value = tag;
            option.innerText = tag.charAt(0).toUpperCase() + tag.slice(1);
            filterTag.appendChild(option);
            
            const tagInputOption = document.createElement('option');
            tagInputOption.value = tag;
            tagInputOption.innerText = tag.charAt(0).toUpperCase() + tag.slice(1);
            tagInput.appendChild(tagInputOption);

            const editTagOption = document.createElement('option');
            editTagOption.value = tag;
            editTagOption.innerText = tag.charAt(0).toUpperCase() + tag.slice(1);
            document.getElementById('editTaskTag').appendChild(editTagOption);

            newTagInput.value = '';
            playPopSound();
            notifyUser(`Tag "${tag}" added! 🏷️`);
        }
    });

    sidebarCollapse.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        appWrapper.classList.toggle('collapsed');
        sidebarCollapse.classList.toggle('collapsed');
        sidebarCollapse.innerText = sidebar.classList.contains('collapsed') ? '▶' : '◀';
        playPopSound();
    });

    resetAppBtn.addEventListener('click', () => {
        if (confirm("⚠️ WARNING: This will delete ALL your tasks, notes, and mind maps forever! Are you sure?")) {
            localStorage.clear();
            location.reload();
        }
    });

    let currentSubtasks = [];

    addSubtaskBtn.addEventListener('click', () => {
        const text = subtaskInput.value.trim();
        if (text) {
            currentSubtasks.push({ text, completed: false });
            const li = document.createElement('li');
            li.innerHTML = `<span>• ${text}</span> <button class="delete-subtask" style="background:none; border:none; color:red; cursor:pointer;">×</button>`;
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            li.style.alignItems = 'center';
            li.querySelector('.delete-subtask').addEventListener('click', () => {
                currentSubtasks = currentSubtasks.filter(s => s.text !== text);
                li.remove();
            });
            subtaskListPreview.appendChild(li);
            subtaskInput.value = '';
            playPopSound();
        }
    });

    // Theme Toggle Logic
    const currentTheme = localStorage.getItem('theme') || 'light';
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.innerText = 'Switch to Light';
    }

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        themeToggle.innerText = isDark ? 'Switch to Light' : 'Switch to Dark';
        playPopSound();
    });

    const clearTodoBtn = document.getElementById('clearTodoBtn');
    const clearInprogressBtn = document.getElementById('clearInprogressBtn');

    clearTodoBtn.addEventListener('click', () => {
        if (confirm("Clear all tasks in To Do?")) {
            document.getElementById('todo-list').innerHTML = '';
            saveTasks();
            updateProgressBar();
        }
    });

    clearInprogressBtn.addEventListener('click', () => {
        if (confirm("Clear all tasks in Doing?")) {
            document.getElementById('inprogress-list').innerHTML = '';
            saveTasks();
            updateProgressBar();
        }
    });

    clearDoneBtn.addEventListener('click', () => {
        if (confirm("Clear all completed tasks?")) {
            document.getElementById('done-list').innerHTML = '';
            saveTasks();
            updateProgressBar();
        }
    });

    cancelEditBtn.addEventListener('click', () => {
        editModal.style.display = 'none';
    });

    saveEditBtn.addEventListener('click', () => {
        const id = document.getElementById('editTaskId').value;
        const title = document.getElementById('editTaskTitle').value;
        const desc = document.getElementById('editTaskDesc').value;
        const deadline = document.getElementById('editTaskDeadline').value;
        const priority = document.getElementById('editTaskPriority').value;
        const tag = document.getElementById('editTaskTag').value;

        const card = document.getElementById(id);
        if (card) {
            const listId = card.parentElement.id;
            // Preserve subtasks
            const subtasks = [];
            card.querySelectorAll('.subtask-item').forEach(item => {
                subtasks.push({
                    text: item.querySelector('span').innerText,
                    completed: item.querySelector('input').checked
                });
            });

            card.remove();
            createTask(title, listId, deadline, desc, priority, tag, subtasks);
            editModal.style.display = 'none';
            saveTasks();
        }
    });

    // Mind Map Data
    if (typeof vis !== 'undefined') {
        nodes = new vis.DataSet([]);
        edges = new vis.DataSet([]);
    } else {
        console.error("Vis.js not loaded!");
    }

    downloadPdfBtn.addEventListener('click', () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(74, 78, 105);
        doc.text("🚀 Playful Tasks Report", 20, 20);
        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 30);
        let y = 45;
        const sections = [
            { id: 'todo-list', title: '📝 To Do' },
            { id: 'inprogress-list', title: '⚡ Doing' },
            { id: 'done-list', title: '🎉 Done' }
        ];
        sections.forEach(section => {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(16);
            doc.setTextColor(100, 100, 100);
            doc.text(section.title, 20, y);
            y += 10;
            const tasks = document.querySelectorAll(`#${section.id} .task-card`);
            if (tasks.length === 0) {
                doc.setFont("helvetica", "italic");
                doc.setFontSize(12);
                doc.setTextColor(150, 150, 150);
                doc.text("No tasks in this section.", 25, y);
                y += 10;
            } else {
                tasks.forEach(task => {
                    const title = task.querySelector('.task-title').innerText;
                    const priority = task.querySelector('.priority-badge').innerText;
                    const deadlineBadge = task.querySelector('.deadline-badge');
                    const deadline = deadlineBadge ? deadlineBadge.innerText : 'No deadline';
                    doc.setFont("helvetica", "bold");
                    doc.setFontSize(12);
                    doc.setTextColor(0, 0, 0);
                    doc.text(`• ${title}`, 25, y);
                    doc.setFont("helvetica", "normal");
                    doc.setFontSize(10);
                    doc.setTextColor(100, 100, 100);
                    doc.text(`  Priority: ${priority} | ${deadline}`, 30, y + 5);
                    y += 15;
                    if (y > 270) { doc.addPage(); y = 20; }
                });
            }
            y += 10;
        });
        doc.save("Playful_Tasks_Report.pdf");
        playDingSound();
    });

    loadTasks();
    loadNotes();
    loadMindMap();
    updateProgressBar();

    showKanban.addEventListener('click', () => {
        showKanban.classList.add('active');
        showSticky.classList.remove('active');
        showMindMap.classList.remove('active');
        showCalendar.classList.remove('active');
        kanbanView.style.display = 'flex';
        stickyView.style.display = 'none';
        mindMapView.style.display = 'none';
        calendarView.style.display = 'none';
    });

    showSticky.addEventListener('click', () => {
        showSticky.classList.add('active');
        showKanban.classList.remove('active');
        showMindMap.classList.remove('active');
        showCalendar.classList.remove('active');
        stickyView.style.display = 'flex';
        kanbanView.style.display = 'none';
        mindMapView.style.display = 'none';
        calendarView.style.display = 'none';
    });

    showMindMap.addEventListener('click', () => {
        showMindMap.classList.add('active');
        showKanban.classList.remove('active');
        showSticky.classList.remove('active');
        showCalendar.classList.remove('active');
        mindMapView.style.display = 'flex';
        kanbanView.style.display = 'none';
        stickyView.style.display = 'none';
        calendarView.style.display = 'none';
        setTimeout(() => {
            renderMindMap();
            if (network) {
                network.setSize('100%', '100%');
                network.redraw();
                network.fit();
            }
        }, 100);
    });

    const showCalendar = document.getElementById('showCalendar');
    const calendarView = document.getElementById('calendarView');
    const calendarGrid = document.getElementById('calendarGrid');
    const calendarMonth = document.getElementById('calendarMonth');
    const prevMonth = document.getElementById('prevMonth');
    const nextMonth = document.getElementById('nextMonth');
    let currentCalendarDate = new Date();

    showCalendar.addEventListener('click', () => {
        showCalendar.classList.add('active');
        showKanban.classList.remove('active');
        showSticky.classList.remove('active');
        showMindMap.classList.remove('active');
        calendarView.style.display = 'flex';
        kanbanView.style.display = 'none';
        stickyView.style.display = 'none';
        mindMapView.style.display = 'none';
        renderCalendar();
    });

    function renderCalendar() {
        calendarGrid.innerHTML = '';
        const year = currentCalendarDate.getFullYear();
        const month = currentCalendarDate.getMonth();
        calendarMonth.innerText = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(currentCalendarDate);

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const prevDaysInMonth = new Date(year, month, 0).getDate();

        // Previous month days
        for (let i = firstDay - 1; i >= 0; i--) {
            const day = document.createElement('div');
            day.className = 'calendar-day other-month';
            day.innerHTML = `<span class="day-number">${prevDaysInMonth - i}</span>`;
            calendarGrid.appendChild(day);
        }

        // Current month days
        const tasks = JSON.parse(localStorage.getItem('playfulTasksV4') || '{}');
        const allTasks = [];
        Object.values(tasks).forEach(list => allTasks.push(...list));

        for (let i = 1; i <= daysInMonth; i++) {
            const day = document.createElement('div');
            day.className = 'calendar-day';
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            if (dateStr === new Date().toISOString().split('T')[0]) day.classList.add('today');
            
            day.innerHTML = `<span class="day-number">${i}</span>`;
            
            const dayTasks = allTasks.filter(t => t.deadline === dateStr);
            dayTasks.forEach(t => {
                const tDiv = document.createElement('div');
                tDiv.className = `calendar-task priority-${t.priority}`;
                tDiv.innerText = t.text;
                tDiv.onclick = () => {
                    showKanban.click();
                    searchInput.value = t.text;
                    applyFilters();
                };
                day.appendChild(tDiv);
            });

            calendarGrid.appendChild(day);
        }
    }

    prevMonth.addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonth.addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
        renderCalendar();
    });

    addStickyBtn.addEventListener('click', () => {
        createStickyNote('');
        playPopSound();
    });

    clearNotesBtn.addEventListener('click', () => {
        if (confirm("Clear all notes?")) {
            stickyBoard.innerHTML = '';
            saveNotes();
        }
    });

    addIdeaBtn.addEventListener('click', () => addMindMapNode());
    connectBtn.addEventListener('click', () => network && network.addEdgeMode());
    zoomFitBtn.addEventListener('click', () => network && network.fit({ animation: true }));
    downloadImgBtn.addEventListener('click', () => {
        const canvas = document.querySelector('#mindMapContainer canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.download = 'mindmap.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        }
    });

    deleteSelectedBtn.addEventListener('click', () => {
        if (network) {
            const selectedNodes = network.getSelectedNodes();
            const selectedEdges = network.getSelectedEdges();
            if (selectedNodes.length > 0 || selectedEdges.length > 0) {
                nodes.remove(selectedNodes);
                edges.remove(selectedEdges);
                saveMindMap();
            }
        }
    });

    clearMindMapBtn.addEventListener('click', () => {
        if (confirm("Clear the entire mind map?")) {
            nodes.clear();
            edges.clear();
            saveMindMap();
        }
    });

    addTaskBtn.addEventListener('click', () => {
        const taskText = taskInput.value.trim();
        const descText = descInput.value.trim();
        const deadline = deadlineInput.value;
        const priority = priorityInput.value;
        const tag = tagInput.value;

        if (taskText) {
            createTask(taskText, 'todo-list', deadline, descText, priority, tag, currentSubtasks);
            playPopSound();
            taskInput.value = '';
            descInput.value = '';
            deadlineInput.value = '';
            priorityInput.value = 'medium';
            tagInput.value = 'none';
            currentSubtasks = [];
            subtaskListPreview.innerHTML = '';
            saveTasks();
            updateProgressBar();
        }
    });

    const filterPriority = document.getElementById('filterPriority');
    const filterTag = document.getElementById('filterTag');

    function applyFilters() {
        const term = searchInput.value.toLowerCase();
        const priority = filterPriority.value;
        const tag = filterTag.value;

        document.querySelectorAll('.task-card').forEach(card => {
            const text = card.innerText.toLowerCase();
            const cardPriority = card.querySelector('.priority-badge').innerText.toLowerCase();
            const cardTagElem = card.querySelector('.task-tag');
            const cardTag = cardTagElem ? cardTagElem.innerText.toLowerCase() : 'none';

            const matchesSearch = text.includes(term);
            const matchesPriority = priority === 'all' || cardPriority === priority;
            const matchesTag = tag === 'all' || cardTag === tag;

            card.style.display = (matchesSearch && matchesPriority && matchesTag) ? 'block' : 'none';
        });
    }

    searchInput.addEventListener('input', applyFilters);
    filterPriority.addEventListener('change', applyFilters);
    filterTag.addEventListener('change', applyFilters);

    window.addEventListener('resize', () => network && network.redraw());

    // Register Service Worker for PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(e => console.log("SW registration failed", e));
    }

    // --- NEW FEATURES ---

    // Zen Mode Logic
    const zenModeToggle = document.getElementById('zenModeToggle');
    const zenExitBtn = document.getElementById('zenExitBtn');

    window.updateXP = function(amount) {
        let xp = parseInt(localStorage.getItem('userXP') || '0');
        let level = parseInt(localStorage.getItem('userLevel') || '1');
        
        xp += amount;
        const xpNeeded = level * 100;
        
        if (xp >= xpNeeded) {
            xp -= xpNeeded;
            level++;
            playDingSound();
            confetti({
                particleCount: 150,
                spread: 100,
                origin: { y: 0.6 },
                colors: ['#ffd93d', '#ff6b6b', '#9bf6ff']
            });
            notifyUser(`LEVEL UP! You are now Level ${level} 🏆`);
        }
        
        localStorage.setItem('userXP', xp);
        localStorage.setItem('userLevel', level);
        
        document.getElementById('userLevel').innerText = level;
        document.getElementById('userXPText').innerText = `${xp} / ${xpNeeded} XP`;
        document.getElementById('xpBar').style.width = `${(xp / xpNeeded) * 100}%`;
    }

    // Initialize XP
    window.updateXP(0);

    function toggleZenMode() {
        document.body.classList.toggle('zen-mode');
        const isZen = document.body.classList.contains('zen-mode');
        zenModeToggle.innerText = isZen ? 'Exit Zen' : 'Enter Zen';
        playPopSound();
        if (isZen) {
            notifyUser("Zen Mode Active 🧘. Focus on your work.");
        }
    }

    zenModeToggle.addEventListener('click', toggleZenMode);
    zenExitBtn.addEventListener('click', toggleZenMode);

    // Command Palette Logic
    const commandPalette = document.getElementById('commandPalette');
    const commandInput = document.getElementById('commandInput');
    const commandResults = document.getElementById('commandResults');
    let selectedCommandIndex = -1;

    const commands = [
        { name: 'Go to Kanban', action: () => showKanban.click(), shortcut: 'G K' },
        { name: 'Go to Notes', action: () => showSticky.click(), shortcut: 'G N' },
        { name: 'Go to Mind Map', action: () => showMindMap.click(), shortcut: 'G M' },
        { name: 'New Task', action: () => taskInput.focus(), shortcut: 'N' },
        { name: 'Toggle Theme', action: () => themeToggle.click(), shortcut: 'T' },
        { name: 'Toggle Zen Mode', action: () => toggleZenMode(), shortcut: 'Z' },
        { name: 'Download PDF', action: () => downloadPdfBtn.click(), shortcut: 'D' },
        { name: 'Clear Done Tasks', action: () => clearDoneBtn.click(), shortcut: 'C' }
    ];

    function openCommandPalette() {
        commandPalette.style.display = 'flex';
        commandInput.value = '';
        renderCommandResults('');
        commandInput.focus();
    }

    function closeCommandPalette() {
        commandPalette.style.display = 'none';
    }

    function renderCommandResults(query) {
        const filtered = commands.filter(c => c.name.toLowerCase().includes(query.toLowerCase()));
        commandResults.innerHTML = filtered.map((c, i) => `
            <div class="command-item ${i === selectedCommandIndex ? 'selected' : ''}" onclick="executeCommand(${commands.indexOf(c)})">
                <span>${c.name}</span>
                <span class="shortcut">${c.shortcut}</span>
            </div>
        `).join('');
    }

    window.executeCommand = (index) => {
        commands[index].action();
        closeCommandPalette();
    };

    commandInput.addEventListener('input', (e) => {
        selectedCommandIndex = 0;
        renderCommandResults(e.target.value);
    });

    commandInput.addEventListener('keydown', (e) => {
        const items = commandResults.querySelectorAll('.command-item');
        if (e.key === 'ArrowDown') {
            selectedCommandIndex = (selectedCommandIndex + 1) % items.length;
            renderCommandResults(commandInput.value);
        } else if (e.key === 'ArrowUp') {
            selectedCommandIndex = (selectedCommandIndex - 1 + items.length) % items.length;
            renderCommandResults(commandInput.value);
        } else if (e.key === 'Enter' && selectedCommandIndex > -1) {
            items[selectedCommandIndex].click();
        } else if (e.key === 'Escape') {
            closeCommandPalette();
        }
    });

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'k') {
            e.preventDefault();
            openCommandPalette();
        }
        if (e.key === 'Escape') {
            closeCommandPalette();
            editModal.style.display = 'none';
        }
        // Don't trigger shortcuts if typing in an input
        if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;

        if (e.key === 'n') { e.preventDefault(); taskInput.focus(); }
        if (e.key === 'z') { e.preventDefault(); toggleZenMode(); }
    });

    // Analytics Logic
    const analyticsModal = document.getElementById('analyticsModal');
    const closeAnalyticsBtn = document.getElementById('closeAnalyticsBtn');

    function renderAchievements() {
        const list = document.getElementById('achievementsList');
        list.innerHTML = '';
        const history = JSON.parse(localStorage.getItem('playfulHistory') || '{}');
        const total = Object.values(history).reduce((a, b) => a + b, 0);
        
        const achievements = [
            { name: 'First Step 👣', desc: 'Complete your first task', check: total >= 1 },
            { name: 'Productive Day ⚡', desc: 'Complete 5 tasks in one day', check: Math.max(...Object.values(history), 0) >= 5 },
            { name: 'Task Master 🏆', desc: 'Complete 50 tasks total', check: total >= 50 },
            { name: 'Zen Master 🧘', desc: 'Use Zen Mode', check: localStorage.getItem('zenUsed') === 'true' }
        ];

        achievements.forEach(a => {
            const li = document.createElement('li');
            li.style.padding = '10px';
            li.style.marginBottom = '10px';
            li.style.borderRadius = '10px';
            li.style.background = a.check ? '#dcfce7' : '#f1f5f9';
            li.style.color = a.check ? '#166534' : '#94a3b8';
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            li.innerHTML = `<span><b>${a.name}</b>: ${a.desc}</span> <span>${a.check ? '✅' : '🔒'}</span>`;
            list.appendChild(li);
        });
    }

    function showAnalytics() {
        analyticsModal.style.display = 'flex';
        renderHeatmap();
        renderVelocity();
        renderAchievements();
        renderWeeklyWrapup();
    }

    function renderWeeklyWrapup() {
        const history = JSON.parse(localStorage.getItem('playfulHistory') || '{}');
        const today = new Date();
        let weeklyTasks = 0;
        let peakCount = 0;
        let peakDate = '-';

        for (let i = 0; i < 7; i++) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const count = history[dateStr] || 0;
            weeklyTasks += count;
            if (count > peakCount) {
                peakCount = count;
                peakDate = d.toLocaleDateString('en-US', { weekday: 'short' });
            }
        }

        document.getElementById('weeklyTasksDone').innerText = weeklyTasks;
        document.getElementById('weeklyXPEarned').innerText = weeklyTasks * 20;
        document.getElementById('peakDay').innerText = peakDate;
    }

    closeAnalyticsBtn.addEventListener('click', () => analyticsModal.style.display = 'none');

    function renderHeatmap() {
        const container = document.getElementById('heatmapContainer');
        container.innerHTML = '';
        const history = JSON.parse(localStorage.getItem('playfulHistory') || '{}');
        const today = new Date();
        for (let i = 0; i < 28; i++) {
            const d = new Date();
            d.setDate(today.getDate() - (27 - i));
            const dateStr = d.toISOString().split('T')[0];
            const count = history[dateStr] || 0;
            const cell = document.createElement('div');
            cell.className = 'heatmap-cell';
            cell.style.opacity = count > 0 ? Math.min(0.3 + (count * 0.2), 1) : 0.1;
            cell.title = `${dateStr}: ${count} tasks`;
            container.appendChild(cell);
        }
    }

    function renderVelocity() {
        const chart = document.getElementById('velocityChart');
        chart.innerHTML = '';
        const history = JSON.parse(localStorage.getItem('playfulHistory') || '{}');
        const today = new Date();
        const max = Math.max(...Object.values(history), 1);
        for (let i = 0; i < 7; i++) {
            const d = new Date();
            d.setDate(today.getDate() - (6 - i));
            const dateStr = d.toISOString().split('T')[0];
            const count = history[dateStr] || 0;
            const bar = document.createElement('div');
            bar.className = 'velocity-bar';
            bar.style.height = `${(count / max) * 100}%`;
            bar.setAttribute('data-value', count);
            chart.appendChild(bar);
        }
    }

    function notifyUser(msg) {
        const toast = document.createElement('div');
        toast.innerText = msg;
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%)';
        toast.style.background = 'rgba(0,0,0,0.8)';
        toast.style.color = 'white';
        toast.style.padding = '10px 20px';
        toast.style.borderRadius = '50px';
        toast.style.zIndex = '5000';
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    // Add Analytics button to sidebar
    const sidebarSections = document.querySelectorAll('.sidebar-section');
    let statsSection = null;
    sidebarSections.forEach(s => {
        if (s.querySelector('h3')?.innerText.includes('Stats')) statsSection = s;
    });

    if (statsSection) {
        const btn = document.createElement('button');
        btn.className = 'secondary-btn';
        btn.style.width = '100%';
        btn.style.marginTop = '10px';
        btn.innerText = 'View Detailed Insights 📈';
        btn.onclick = showAnalytics;
        statsSection.appendChild(btn);
    }
});

function sortColumn(listId) {
    const list = document.getElementById(listId);
    const cards = Array.from(list.querySelectorAll('.task-card'));
    
    cards.sort((a, b) => {
        const dateA = a.querySelector('.deadline-badge')?.innerText.replace('📅 ', '') || '9999-99-99';
        const dateB = b.querySelector('.deadline-badge')?.innerText.replace('📅 ', '') || '9999-99-99';
        return dateA.localeCompare(dateB);
    });
    
    cards.forEach(card => list.appendChild(card));
    saveTasks();
}

function openEditModal(taskId) {
    const card = document.getElementById(taskId);
    const title = card.querySelector('.task-title').innerText;
    const descElem = card.querySelector('.task-desc');
    const desc = descElem ? descElem.innerText : '';
    const deadlineBadge = card.querySelector('.deadline-badge');
    const deadline = deadlineBadge ? deadlineBadge.innerText.replace('📅 ', '') : '';
    const priorityBadge = card.querySelector('.priority-badge');
    const priority = priorityBadge ? priorityBadge.innerText.toLowerCase() : 'medium';
    const tagBadge = card.querySelector('.task-tag');
    const tag = tagBadge ? tagBadge.innerText.toLowerCase() : 'none';

    document.getElementById('editTaskId').value = taskId;
    document.getElementById('editTaskTitle').value = title;
    document.getElementById('editTaskDesc').value = desc;
    document.getElementById('editTaskDeadline').value = deadline;
    document.getElementById('editTaskPriority').value = priority;
    document.getElementById('editTaskTag').value = tag;

    document.getElementById('editModal').style.display = 'flex';
}

function updateColumnCounts() {
    ['todo-list', 'inprogress-list', 'done-list'].forEach(id => {
        const list = document.getElementById(id);
        const count = list.querySelectorAll('.task-card').length;
        const header = document.querySelector(`#${id.replace('-list', '')} h2`);
        if (header) {
            const baseText = header.innerText.split(' (')[0];
            header.innerText = `${baseText} (${count})`;
        }

        // Empty state
        const existingEmpty = list.querySelector('.empty-state');
        if (count === 0) {
            if (!existingEmpty) {
                const empty = document.createElement('div');
                empty.className = 'empty-state';
                let msg = "Nothing here yet!";
                if (id === 'todo-list') msg = "Ready for new tasks? 🚀";
                if (id === 'inprogress-list') msg = "Let's get moving! ⚡";
                if (id === 'done-list') msg = "Finish something great! 🎉";
                empty.innerHTML = `<i>✨</i><p>${msg}</p>`;
                list.appendChild(empty);
            }
        } else if (existingEmpty) {
            existingEmpty.remove();
        }
    });
}

function createTask(text, listId, deadline = '', desc = '', priority = 'medium', tag = 'none', subtasks = [], save = true, recorded = false) {
    const list = document.getElementById(listId);
    if (!list) {
        console.error(`List with ID ${listId} not found!`);
        return;
    }
    const taskId = 'task-' + Date.now() + Math.random().toString(36).substr(2, 9);
    
    const taskCard = document.createElement('div');
    taskCard.className = `task-card`;
    taskCard.id = taskId;
    taskCard.draggable = true;
    if (recorded) taskCard.dataset.recorded = "true";
    
    let deadlineHtml = '';
    if (deadline) {
        const today = new Date().toISOString().split('T')[0];
        let statusClass = 'deadline-safe';
        if (deadline < today) statusClass = 'deadline-overdue';
        else if (deadline === today) statusClass = 'deadline-upcoming';
        deadlineHtml = `<div class="deadline-badge ${statusClass}">📅 ${deadline}</div>`;
    }

    const priorityHtml = `<span class="priority-badge priority-${priority}">${priority}</span>`;
    const tagHtml = tag !== 'none' ? `<span class="task-tag tag-${tag}">${tag}</span>` : '';
    const descHtml = desc ? `<p class="task-desc" contenteditable="true">${desc}</p>` : `<p class="task-desc" contenteditable="true" style="display:none;"></p>`;

    let subtasksHtml = '';
    if (subtasks && subtasks.length > 0) {
        const completedCount = subtasks.filter(s => s.completed).length;
        const subProgress = Math.round((completedCount / subtasks.length) * 100);
        subtasksHtml = `
            <div class="subtask-progress-container">
                <div class="subtask-progress-bar" style="width: ${subProgress}%"></div>
            </div>
            <ul class="subtask-list">
                ${subtasks.map((s, i) => `
                    <li class="subtask-item ${s.completed ? 'completed' : ''}">
                        <input type="checkbox" ${s.completed ? 'checked' : ''} onchange="toggleSubtask('${taskId}', ${i})">
                        <span>${s.text}</span>
                    </li>
                `).join('')}
            </ul>`;
    }

    const icon = listId === 'done-list' ? '✅' : '❌';
    if (listId === 'done-list') taskCard.classList.add('is-done');

    taskCard.innerHTML = `
        <div class="task-header">
            <p class="task-title" contenteditable="true">${text}</p>
            <div class="task-meta">
                ${priorityHtml}
                ${tagHtml}
            </div>
        </div>
        ${descHtml}
        ${subtasksHtml}
        ${deadlineHtml}
        <div class="task-actions">
            <button class="status-btn" onclick="toggleTaskStatus('${taskId}')">${icon}</button>
            <button class="edit-btn" onclick="openEditModal('${taskId}')">✏️</button>
            <button class="delete-btn" onclick="deleteTask('${taskId}')">🗑️</button>
        </div>
    `;

    taskCard.addEventListener('dragstart', drag);
    
    const titleElem = taskCard.querySelector('.task-title');
    const descElem = taskCard.querySelector('.task-desc');
    
    titleElem.addEventListener('blur', () => saveTasks());
    descElem.addEventListener('blur', () => {
        if (descElem.innerText.trim() === '') descElem.style.display = 'none';
        saveTasks();
    });

    list.appendChild(taskCard);

    if (save) {
        saveTasks();
        updateProgressBar();
    }
}

function deleteTask(taskId) {
    const task = document.getElementById(taskId);
    if (!task) return;
    task.style.transform = 'scale(0) rotate(20deg)';
    setTimeout(() => {
        task.remove();
        saveTasks();
        updateProgressBar();
    }, 300);
}

function allowDrop(ev) { 
    ev.preventDefault(); 
    let target = ev.target;
    while (target && !target.classList.contains('column')) target = target.parentElement;
    if (target) target.classList.add('drag-over');
}

function drag(ev) { 
    ev.dataTransfer.setData("text", ev.target.id); 
    ev.target.classList.add('dragging');
}

function drop(ev) {
    ev.preventDefault();
    document.querySelectorAll('.column').forEach(c => c.classList.remove('drag-over'));
    const data = ev.dataTransfer.getData("text");
    const taskCard = document.getElementById(data);
    taskCard.classList.remove('dragging');
    let target = ev.target;
    while (target && !target.classList.contains('column')) target = target.parentElement;
    
    if (target) {
        const list = target.querySelector('.task-list');
        list.appendChild(taskCard);
        updateCardAppearance(taskCard, list.id);
        saveTasks();
        updateProgressBar();
    }
}

// Add dragleave listener to remove highlight
document.addEventListener('dragleave', (ev) => {
    let target = ev.target;
    if (target.classList && target.classList.contains('column')) {
        target.classList.remove('drag-over');
    }
});

function toggleTaskStatus(taskId) {
    const card = document.getElementById(taskId);
    const currentList = card.parentElement.id;
    let targetListId = 'todo-list';
    
    if (currentList === 'todo-list') targetListId = 'inprogress-list';
    else if (currentList === 'inprogress-list') targetListId = 'done-list';
    else targetListId = 'todo-list';
    
    const targetList = document.getElementById(targetListId);
    targetList.appendChild(card);
    
    updateCardAppearance(card, targetListId);
    saveTasks();
    updateProgressBar();
}

function updateCardAppearance(card, listId) {
    const statusBtn = card.querySelector('.status-btn');
    if (listId === 'done-list') {
        statusBtn.innerText = '✅';
        card.classList.add('is-done');
        if (!card.dataset.recorded) {
            playDingSound();
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff']
            });
            // Call updateXP from global scope or pass it
            if (window.updateXP) window.updateXP(20);
        }
    } else {
        statusBtn.innerText = '❌';
        card.classList.remove('is-done');
    }
}

function updateProgressBar() {
    const totalTasks = document.querySelectorAll('.task-card').length;
    const doneTasks = document.querySelectorAll('#done-list .task-card').length;
    
    // Calculate overdue
    const today = new Date().toISOString().split('T')[0];
    let overdueCount = 0;
    document.querySelectorAll('.deadline-badge').forEach(badge => {
        const date = badge.innerText.replace('📅 ', '');
        if (date < today && !badge.closest('.is-done')) {
            overdueCount++;
        }
    });

    const progress = totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);
    
    const bar = document.getElementById('progressBar');
    const text = document.getElementById('progressText');
    const totalStat = document.getElementById('totalStat');
    const doneStat = document.getElementById('doneStat');
    const overdueStat = document.getElementById('overdueStat');

    if (bar) bar.style.width = progress + '%';
    if (text) text.innerText = progress + '% Complete';
    if (totalStat) totalStat.innerText = totalTasks;
    if (doneStat) doneStat.innerText = doneTasks;
    if (overdueStat) overdueStat.innerText = overdueCount;
}

function createStickyNote(content = '', save = true) {
    const colors = ['#feff9c', '#fff740', '#7afaff', '#ff7eb9', '#caffbf', '#9bf6ff'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const note = document.createElement('div');
    note.className = 'sticky-note';
    note.style.backgroundColor = randomColor;
    note.innerHTML = `
        <textarea placeholder="Write something...">${content}</textarea>
        <div class="note-controls">
            ${colors.map(c => `<span class="color-dot" style="background: ${c}"></span>`).join('')}
            <span class="md-toggle" style="cursor: pointer; font-size: 0.8rem; font-weight: bold; color: #64748b;">MD</span>
            <span class="delete-note" style="cursor: pointer; font-size: 1.2rem;">🗑️</span>
        </div>
    `;

    const textarea = note.querySelector('textarea');
    textarea.addEventListener('input', () => saveNotes());
    
    note.querySelector('.md-toggle').addEventListener('click', () => {
        note.classList.toggle('markdown-mode');
        playPopSound();
    });

    note.querySelector('.delete-note').addEventListener('click', () => {
        note.classList.add('poof');
        playPopSound();
        setTimeout(() => {
            note.remove();
            saveNotes();
        }, 400);
    });

    note.querySelectorAll('.color-dot').forEach((dot, i) => {
        dot.addEventListener('click', () => {
            note.style.backgroundColor = colors[i];
            saveNotes();
        });
    });

    document.getElementById('stickyBoard').appendChild(note);
    if (save) saveNotes();
}

function saveNotes() {
    const notes = [];
    document.querySelectorAll('.sticky-note').forEach(note => {
        notes.push({ content: note.querySelector('textarea').value, color: note.style.backgroundColor });
    });
    localStorage.setItem('playfulNotesV2', JSON.stringify(notes));
}

function loadNotes() {
    try {
        const saved = localStorage.getItem('playfulNotesV2');
        if (saved) {
            JSON.parse(saved).forEach(note => {
                createStickyNote(note.content, false);
                const lastNote = document.getElementById('stickyBoard').lastChild;
                if (lastNote) lastNote.style.backgroundColor = note.color;
            });
        }
    } catch (e) { console.error("Error loading notes:", e); }
}

function toggleSubtask(taskId, subtaskIndex) {
    const card = document.getElementById(taskId);
    const subtaskItems = card.querySelectorAll('.subtask-item');
    const item = subtaskItems[subtaskIndex];
    const checkbox = item.querySelector('input');
    
    if (checkbox.checked) {
        item.classList.add('completed');
    } else {
        item.classList.remove('completed');
    }
    
    // Update subtask progress bar
    const total = subtaskItems.length;
    const completed = card.querySelectorAll('.subtask-item input:checked').length;
    const progress = Math.round((completed / total) * 100);
    const bar = card.querySelector('.subtask-progress-bar');
    if (bar) bar.style.width = progress + '%';

    saveTasks();
}

function saveTasks() {
    const tasks = { 'todo-list': [], 'inprogress-list': [], 'done-list': [] };
    const history = JSON.parse(localStorage.getItem('playfulHistory') || '{}');
    const today = new Date().toISOString().split('T')[0];

    document.querySelectorAll('.task-list').forEach(list => {
        list.querySelectorAll('.task-card').forEach(card => {
            const text = card.querySelector('.task-title').innerText;
            const descElem = card.querySelector('.task-desc');
            const desc = descElem ? descElem.innerText : '';
            const deadlineBadge = card.querySelector('.deadline-badge');
            const deadline = deadlineBadge ? deadlineBadge.innerText.replace('📅 ', '') : '';
            const priorityBadge = card.querySelector('.priority-badge');
            const priority = priorityBadge ? priorityBadge.innerText.toLowerCase() : 'medium';
            const tagBadge = card.querySelector('.task-tag');
            const tag = tagBadge ? tagBadge.innerText.toLowerCase() : 'none';
            
            const subtasks = [];
            card.querySelectorAll('.subtask-item').forEach(item => {
                subtasks.push({
                    text: item.querySelector('span').innerText,
                    completed: item.querySelector('input').checked
                });
            });

            // Record completion history
            if (list.id === 'done-list' && !card.dataset.recorded) {
                history[today] = (history[today] || 0) + 1;
                card.dataset.recorded = "true";
            }

            tasks[list.id].push({ text, deadline, desc, priority, tag, subtasks, recorded: card.dataset.recorded });
        });
    });
    localStorage.setItem('playfulTasksV4', JSON.stringify(tasks));
    localStorage.setItem('playfulHistory', JSON.stringify(history));
    updateColumnCounts();
}

function loadTasks() {
    const saved = localStorage.getItem('playfulTasksV4') || localStorage.getItem('playfulTasksV3');
    if (saved) {
        try {
            const tasks = JSON.parse(saved);
            // Clear existing lists
            ['todo-list', 'inprogress-list', 'done-list'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.innerHTML = '';
            });

            if (Array.isArray(tasks)) {
                // Migrate old array format to new object format
                tasks.forEach(task => {
                    createTask(task.text, task.listId || 'todo-list', task.deadline, task.desc, task.priority, task.tag || 'none', task.subtasks || [], false, task.recorded);
                });
            } else {
                Object.keys(tasks).forEach(listId => {
                    if (Array.isArray(tasks[listId])) {
                        tasks[listId].forEach(task => {
                            createTask(task.text, listId, task.deadline, task.desc, task.priority, task.tag || 'none', task.subtasks || [], false, task.recorded);
                        });
                    }
                });
            }
            
            // Ensure icons are correct
            document.querySelectorAll('.task-card').forEach(card => {
                updateCardAppearance(card, card.parentElement.id);
            });
        } catch (e) {
            console.error("Error loading tasks:", e);
        }
    }
    updateColumnCounts();
}

function renderMindMap() {
    const container = document.getElementById('mindMapContainer');
    const data = { nodes: nodes, edges: edges };
    const options = {
        manipulation: {
            enabled: true,
            initiallyHidden: true,
            addEdge: (data, callback) => { callback(data); saveMindMap(); }
        },
        nodes: {
            shape: 'ellipse',
            size: 30,
            font: { size: 16, color: '#4a4e69', face: 'Quicksand' },
            borderWidth: 2,
            shadow: true,
            color: { background: '#9bf6ff', border: '#4dabf7', highlight: { background: '#ffd6a5', border: '#ffadad' } }
        },
        edges: { width: 2, shadow: true, color: { color: '#cbd5e0', highlight: '#ff6b6b' }, smooth: { type: 'continuous' } },
        physics: { enabled: true, stabilization: false, barnesHut: { gravitationalConstant: -2000, centralGravity: 0.3, springLength: 95 } }
    };

    if (!network) {
        network = new vis.Network(container, data, options);
        network.on("dragEnd", () => saveMindMap());
        network.on("doubleClick", (params) => {
            if (params.nodes.length > 0) editNodeLabelInline(params.nodes[0]);
            else {
                const id = 'node-' + Date.now();
                const color = MINDMAP_COLORS[Math.floor(Math.random() * MINDMAP_COLORS.length)];
                const shape = document.getElementById('shapeSelect').value;
                nodes.add({ id: id, label: "New Idea", x: params.pointer.canvas.x, y: params.pointer.canvas.y, color: color, shape: shape });
                saveMindMap();
                setTimeout(() => editNodeLabelInline(id), 100);
            }
        });
        network.on("oncontext", (params) => {
            params.event.preventDefault();
            const nodeId = network.getNodeAt(params.pointer.DOM);
            const contextMenu = document.getElementById('mindMapContextMenu');
            if (nodeId) {
                network.selectNodes([nodeId]);
                contextMenu.style.display = 'block';
                contextMenu.style.left = params.event.pageX + 'px';
                contextMenu.style.top = params.event.pageY + 'px';
                document.getElementById('menuEdit').onclick = () => { editNodeLabelInline(nodeId); contextMenu.style.display = 'none'; };
                document.getElementById('menuDelete').onclick = () => { nodes.remove(nodeId); saveMindMap(); contextMenu.style.display = 'none'; };
                document.getElementById('menuConnect').onclick = () => { network.addEdgeMode(); contextMenu.style.display = 'none'; };
            } else contextMenu.style.display = 'none';
        });
        document.addEventListener('click', () => document.getElementById('mindMapContextMenu').style.display = 'none');
    }
}

const MINDMAP_COLORS = [
    { background: '#ffadad', border: '#ff8585' },
    { background: '#ffd6a5', border: '#ffc078' },
    { background: '#fdffb6', border: '#f9f871' },
    { background: '#caffbf', border: '#96f2a4' },
    { background: '#9bf6ff', border: '#4dabf7' },
    { background: '#a0c4ff', border: '#74a9ff' },
    { background: '#bdb2ff', border: '#9d8df1' },
    { background: '#ffc6ff', border: '#ff99ff' }
];

function addMindMapNode(label = "New Idea") {
    const id = 'node-' + Date.now();
    const color = MINDMAP_COLORS[Math.floor(Math.random() * MINDMAP_COLORS.length)];
    const shape = document.getElementById('shapeSelect').value;
    const newNode = { id: id, label: label, color: color, shape: shape };
    if (network) {
        const selectedNodes = network.getSelectedNodes();
        if (selectedNodes.length > 0) {
            const pos = network.getPositions([selectedNodes[0]])[selectedNodes[0]];
            newNode.x = pos.x + 100; newNode.y = pos.y + 100;
            nodes.add(newNode); edges.add({ from: selectedNodes[0], to: id });
        } else nodes.add(newNode);
        setTimeout(() => editNodeLabelInline(id), 100);
    } else nodes.add(newNode);
    saveMindMap();
}

function editNodeLabelInline(nodeId) {
    const node = nodes.get(nodeId);
    const container = document.getElementById('mindMapContainer');
    const pos = network.canvasToDOM(network.getPositions([nodeId])[nodeId]);
    const input = document.createElement('input');
    input.value = node.label || '';
    input.className = 'mindmap-inline-input';
    input.style.left = pos.x + 'px';
    input.style.top = pos.y + 'px';
    input.style.transform = 'translate(-50%, -50%)';
    container.appendChild(input);
    input.focus(); input.select();
    const finish = () => {
        if (input.value.trim()) { nodes.update({ id: nodeId, label: input.value.trim() }); saveMindMap(); }
        if (input.parentNode) container.removeChild(input);
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') finish(); });
    input.addEventListener('blur', finish);
}

function saveMindMap() {
    localStorage.setItem('playfulMindMapNodes', JSON.stringify(nodes.get()));
    localStorage.setItem('playfulMindMapEdges', JSON.stringify(edges.get()));
}

function loadMindMap() {
    try {
        const savedNodes = localStorage.getItem('playfulMindMapNodes');
        const savedEdges = localStorage.getItem('playfulMindMapEdges');
        if (savedNodes && nodes) nodes.add(JSON.parse(savedNodes));
        else if (nodes) nodes.add({ id: 'root', label: 'My Big Idea 💡', x: 0, y: 0, color: { background: '#ffadad', border: '#ff6b6b' }, shape: 'ellipse', size: 40, font: { size: 20, weight: 'bold' } });
        if (savedEdges && edges) edges.add(JSON.parse(savedEdges));
    } catch (e) { console.error("Error loading mind map:", e); }
}
