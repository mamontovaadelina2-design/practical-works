const STORAGE_KEY = "notes-list"
const ALLOWED_PRIORITIES = ["low", "normal", "high"]
const MAX_TITLE_LENGTH = 80
const MAX_TEXT_LENGTH = 500


const form = document.querySelector("#note-form")
const titleInput = document.querySelector("#note-title")
const textInput = document.querySelector("#note-text")
const prioritySelect = document.querySelector("#note-priority")
const statusOutput = document.querySelector("#status")
const list = document.querySelector("#note-list")

function normalizeText(value) {
    return value.trim()
}

function validateTitle(rawTitle) {
    const title = normalizeText(rawTitle)

    if (title.length === 0) {
        return { ok: false, message: "Введите заголовок заметки" }
    }

    if (title.length > MAX_TITLE_LENGTH) {
        return { ok: false, message: "Заголовок должен быть не длиннее 80 символов" }
    }

    return { ok: true, value: title }
}

function validateText(rawText) {
    const text = normalizeText(rawText)

    if (text.length === 0) {
        return { ok: false, message: "Введите текст заметки" }
    }

    if (text.length > MAX_TEXT_LENGTH) {
        return { ok: false, message: "Текст должен быть не длиннее 500 символов" }
    }

    return { ok: true, value: text }
}

function validatePriority(rawPriority) {
    if (!ALLOWED_PRIORITIES.includes(rawPriority)) {
        return { ok: false, message: "Недопустимый приоритет" }
    }
    return { ok: true, value: rawPriority }
}

function isValidNote(value) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false
    }

    return typeof value.id === "string"
        && value.id.length > 0
        && typeof value.title === "string"
        && value.title.trim().length > 0
        && typeof value.text === "string"
        && value.text.trim().length > 0
        && ALLOWED_PRIORITIES.includes(value.priority)
}

function isValidNoteArray(value) {
    if (!Array.isArray(value)) return false
    return value.every(isValidNote)
}

function loadNotes() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored === null) return []

        const parsed = JSON.parse(stored)
        if (isValidNoteArray(parsed)) {
            return parsed
        }
    } catch (error) {
        console.warn("Не удалось прочитать сохранённые заметки", error)
    }
    return []
}

function saveNotes(notes) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
        return true
    } catch (error) {
        console.error("Не удалось сохранить заметки", error)
        return false
    }
}


function setStatus(message) {
    if (statusOutput) {
        statusOutput.textContent = message
    }
}

function renderNotes(notes) {
    if (!list) return

    list.textContent = ""

    for (const note of notes) {
        const item = document.createElement("li")
        const titleEl = document.createElement("strong")
        const textEl = document.createElement("span")
        const metaEl = document.createElement("small")
        const removeBtn = document.createElement("button")

        titleEl.textContent = note.title
        textEl.textContent = " — " + note.text
        metaEl.textContent = " (приоритет: " + note.priority + ")"

        removeBtn.type = "button"
        removeBtn.textContent = "Удалить"
        removeBtn.addEventListener("click", () => {
            const index = notes.findIndex(n => n.id === note.id)
            if (index === -1) return

            notes.splice(index, 1)
            if (saveNotes(notes)) {
                renderNotes(notes)
                setStatus("Заметка удалена")
            } else {
                setStatus("Не удалось сохранить изменения после удаления")
            }
        })

        item.append(titleEl, textEl, metaEl, " ", removeBtn)
        list.append(item)
    }
}

function createId() {
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8)
}

if (form && titleInput && textInput && prioritySelect && statusOutput && list) {
    let notes = loadNotes()
    renderNotes(notes)

    if (notes.length > 0) {
        setStatus("Загружено заметок: " + notes.length)
    } else {
        setStatus("Заметок пока нет. Добавьте первую.")
    }

    form.addEventListener("submit", event => {
        event.preventDefault()

        const titleCheck = validateTitle(titleInput.value)
        if (!titleCheck.ok) {
            setStatus(titleCheck.message)
            return
        }

        const textCheck = validateText(textInput.value)
        if (!textCheck.ok) {
            setStatus(textCheck.message)
            return
        }

        const priorityCheck = validatePriority(prioritySelect.value)
        if (!priorityCheck.ok) {
            setStatus(priorityCheck.message)
            return
        }

        const note = {
            id: createId(),
            title: titleCheck.value,
            text: textCheck.value,
            priority: priorityCheck.value
        }

        const nextNotes = notes.concat(note)
        if (!saveNotes(nextNotes)) {
            setStatus("Не удалось сохранить заметку")
            return
        }

        notes = nextNotes
        renderNotes(notes)
        setStatus("Заметка добавлена")
        form.reset()
    })
}