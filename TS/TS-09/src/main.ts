interface ApiTask {
    userId: number
    id: number
    title: string
    completed: boolean
}

type LoadState<T> =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "success"; data: T }
    | { status: "error"; message: string }


const loadButton = document.querySelector<HTMLButtonElement>("#load-button")
const statusOutput = document.querySelector<HTMLElement>("#status")
const list = document.querySelector<HTMLUListElement>("#task-list")


function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object"
        && value !== null
        && !Array.isArray(value)
}

function isApiTask(value: unknown): value is ApiTask {
    if (!isRecord(value)) {
        return false
    }

    return Number.isInteger(value.userId)
        && Number.isInteger(value.id)
        && typeof value.title === "string"
        && typeof value.completed === "boolean"
}

function parseApiTasks(value: unknown): ApiTask[] {
    if (!Array.isArray(value)) {
        throw new Error("Ожидался массив задач")
    }

    const items: unknown[] = value
    const result: ApiTask[] = []

    for (const item of items) {
        if (!isApiTask(item)) {
            throw new Error("Получена задача неверного формата")
        }
        result.push(item)
    }

    return result
}


async function loadTasks(): Promise<ApiTask[]> {
    const response = await fetch(
        "https://jsonplaceholder.typicode.com/todos?_limit=10"
    )

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
    }

    const raw: unknown = await response.json()
    return parseApiTasks(raw)
}


function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message
    }
    return "Произошла неизвестная ошибка"
}


function renderState(state: LoadState<ApiTask[]>): void {
    if (!statusOutput || !list) return

    list.textContent = ""

    switch (state.status) {
        case "idle":
            statusOutput.textContent = "Нажмите «Загрузить задачи»"
            break

        case "loading":
            statusOutput.textContent = "Загрузка..."
            break

        case "error":
            statusOutput.textContent = `Ошибка: ${state.message}`
            break

        case "success": {
            if (state.data.length === 0) {
                statusOutput.textContent = "Список пуст"
                break
            }

            statusOutput.textContent = `Загружено задач: ${state.data.length}`

            for (const task of state.data) {
                const item = document.createElement("li")
                item.textContent =
                    `${task.title} — ${task.completed ? "выполнено" : "не выполнено"}`
                list.append(item)
            }
            break
        }
    }
}


if (loadButton && statusOutput && list) {
    let state: LoadState<ApiTask[]> = { status: "idle" }
    renderState(state)

    loadButton.addEventListener("click", async () => {
        state = { status: "loading" }
        renderState(state)

        try {
            const data = await loadTasks()
            state = { status: "success", data }
        } catch (error) {
            state = { status: "error", message: getErrorMessage(error) }
        }

        renderState(state)
    })
}