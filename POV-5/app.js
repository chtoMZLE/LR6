const API_BASE_URL = 'http://localhost:5000/api';
let currentNoteId = null;

const noteIdInput = document.getElementById('noteId');
const noteTitleInput = document.getElementById('noteTitle');
const noteContentInput = document.getElementById('noteContent');
const apiResponseDiv = document.getElementById('apiResponse');
const notesListDiv = document.getElementById('notesList');
const statusBar = document.getElementById('statusBar');
const searchInput = document.getElementById('searchInput');

function init() {
    document.getElementById('createBtn').addEventListener('click', createNote);
    document.getElementById('updateBtn').addEventListener('click', updateNote);
    document.getElementById('deleteBtn').addEventListener('click', deleteNote);
    document.getElementById('clearBtn').addEventListener('click', clearForm);
    document.getElementById('refreshBtn').addEventListener('click', loadNotes);
    document.getElementById('searchBtn').addEventListener('click', searchNotes);

    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchNotes();
        }
    });

    loadNotes();
}

function setStatus(message, type = 'info') {
    statusBar.textContent = message;
    statusBar.className = 'status-bar';

    if (type === 'success') {
        statusBar.classList.add('status-success');
    } else if (type === 'error') {
        statusBar.classList.add('status-error');
    } else if (type === 'loading') {
        statusBar.classList.add('status-loading');
    }
}

function showResponse(data) {
    apiResponseDiv.textContent = JSON.stringify(data, null, 2);
}

function clearForm() {
    currentNoteId = null;
    noteIdInput.value = '';
    noteTitleInput.value = '';
    noteContentInput.value = '';
    setStatus('Форма очищена', 'success');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function renderNotes(notes) {
    if (!notes || notes.length === 0) {
        notesListDiv.innerHTML = '<div class="empty-state"><p>Заметок не найдено</p></div>';
        return;
    }

    notesListDiv.innerHTML = notes.map(note => `
        <div class="note-item ${currentNoteId === note.id ? 'active' : ''}"
             data-id="${note.id}"
             onclick="selectNote(${note.id})">
            <div class="note-title">${note.title || 'Без заголовка'}</div>
            <div class="note-content">${note.content || ''}</div>
            <div class="note-meta">
                <span>ID: ${note.id}</span>
                <span>${formatDate(note.updated_at)}</span>
            </div>
            <div class="note-actions">
                <button class="btn-primary" onclick="event.stopPropagation(); selectNote(${note.id})">Выбрать</button>
                <button class="btn-danger" onclick="event.stopPropagation(); deleteNoteById(${note.id})">Удалить</button>
            </div>
        </div>
    `).join('');
}

function selectNote(noteId) {
    currentNoteId = noteId;
    const noteItem = document.querySelector(`.note-item[data-id="${noteId}"]`);

    document.querySelectorAll('.note-item').forEach(item => {
        item.classList.remove('active');
    });

    if (noteItem) {
        noteItem.classList.add('active');
    }

    // Загружаем данные заметки
    fetchNoteById(noteId);
}

async function loadNotes() {
    try {
        setStatus('Загрузка заметок...', 'loading');
        console.log('Запрос GET к:', API_BASE_URL + '/notes');

        const response = await fetch(`${API_BASE_URL}/notes`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            }
        });

        console.log('Ответ GET:', response.status, response.statusText);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const notes = await response.json();
        renderNotes(notes);
        setStatus(`Загружено ${notes.length} заметок`, 'success');
        showResponse(notes);
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        setStatus(`Ошибка загрузки: ${error.message}`, 'error');
        showResponse({ error: error.message });
    }
}

async function fetchNoteById(noteId) {
    try {
        setStatus('Загрузка заметки...', 'loading');
        const response = await fetch(`${API_BASE_URL}/notes/${noteId}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const note = await response.json();

        noteIdInput.value = note.id;
        noteTitleInput.value = note.title;
        noteContentInput.value = note.content;

        setStatus(`Заметка "${note.title}" загружена`, 'success');
        showResponse(note);
    } catch (error) {
        setStatus(`Ошибка загрузки заметки: ${error.message}`, 'error');
        showResponse({ error: error.message });
    }
}

async function createNote() {
    const title = noteTitleInput.value.trim();
    const content = noteContentInput.value.trim();

    if (!title) {
        setStatus('Заголовок обязателен для заполнения', 'error');
        return;
    }

    try {
        setStatus('Создание заметки...', 'loading');

        const data = {
            title: title,
            content: content
        };

        console.log('Отправка POST:', data);

        const response = await fetch(`${API_BASE_URL}/notes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(data)
        });

        console.log('Ответ POST:', response.status, response.statusText);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Текст ошибки:', errorText);
            throw new Error(`HTTP error! status: ${response.status}, text: ${errorText}`);
        }

        const newNote = await response.json();
        console.log('Создана заметка:', newNote);

        setStatus(`Заметка "${newNote.title}" создана`, 'success');
        showResponse(newNote);

        // Очищаем форму и обновляем список
        clearForm();
        loadNotes();
    } catch (error) {
        console.error('Полная ошибка создания:', error);
        setStatus(`Ошибка создания: ${error.message}`, 'error');
        showResponse({ error: error.message });
    }
}

async function updateNote() {
    if (!currentNoteId) {
        setStatus('Выберите заметку для обновления', 'error');
        return;
    }

    const title = noteTitleInput.value.trim();
    const content = noteContentInput.value.trim();

    if (!title) {
        setStatus('Заголовок обязателен для заполнения', 'error');
        return;
    }

    try {
        setStatus('Обновление заметки...', 'loading');
        const response = await fetch(`${API_BASE_URL}/notes/${currentNoteId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: title,
                content: content
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const updatedNote = await response.json();
        setStatus(`Заметка "${updatedNote.title}" обновлена`, 'success');
        showResponse(updatedNote);

        // Обновляем список
        loadNotes();
    } catch (error) {
        setStatus(`Ошибка обновления: ${error.message}`, 'error');
        showResponse({ error: error.message });
    }
}

async function deleteNote() {
    if (!currentNoteId) {
        setStatus('Выберите заметку для удаления', 'error');
        return;
    }

    if (!confirm(`Удалить заметку #${currentNoteId}?`)) {
        return;
    }

    await deleteNoteById(currentNoteId);
}

async function deleteNoteById(noteId) {
    try {
        setStatus('Удаление заметки...', 'loading');
        const response = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        setStatus(`Заметка #${noteId} удалена`, 'success');
        showResponse(result);

        // Очищаем форму и обновляем список
        clearForm();
        loadNotes();
    } catch (error) {
        setStatus(`Ошибка удаления: ${error.message}`, 'error');
        showResponse({ error: error.message });
    }
}

async function searchNotes() {
    const query = searchInput.value.trim();

    if (!query) {
        loadNotes();
        return;
    }

    try {
        setStatus('Поиск заметок...', 'loading');
        const response = await fetch(`${API_BASE_URL}/notes/search?q=${encodeURIComponent(query)}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const notes = await response.json();
        renderNotes(notes);
        setStatus(`Найдено ${notes.length} заметок по запросу "${query}"`, 'success');
        showResponse(notes);
    } catch (error) {
        setStatus(`Ошибка поиска: ${error.message}`, 'error');
        showResponse({ error: error.message });
    }
}

window.selectNote = selectNote;
window.deleteNoteById = deleteNoteById;

document.addEventListener('DOMContentLoaded', init);