interface Product {
    id: number
    name: string
    price: number
    available: boolean
    category?: string
}


function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object"
        && value !== null
        && !Array.isArray(value)
}

function isProduct(value: unknown): value is Product {
    if (!isRecord(value)) return false

    return typeof value.id === "number"
        && Number.isInteger(value.id)
        && value.id > 0
        && typeof value.name === "string"
        && value.name.trim().length > 0
        && typeof value.price === "number"
        && Number.isFinite(value.price)
        && value.price >= 0
        && typeof value.available === "boolean"
        && (!("category" in value) || typeof value.category === "string")
}

function isProductArray(value: unknown): value is Product[] {
    if (!Array.isArray(value)) return false

    const entries: unknown[] = value
    return entries.every(isProduct)
}


const jsonInput = document.querySelector<HTMLTextAreaElement>("#json-input")
const importButton = document.querySelector<HTMLButtonElement>("#import-button")
const saveButton = document.querySelector<HTMLButtonElement>("#save-button")
const statusOutput = document.querySelector<HTMLElement>("#status")
const list = document.querySelector<HTMLUListElement>("#product-list")

const STORAGE_KEY = "catalog-products"

function loadProducts(): Product[] {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored === null) return []

        const parsed: unknown = JSON.parse(stored)
        if (isProductArray(parsed)) {
            return parsed
        }
    } catch (error: unknown) {
        console.warn("Не удалось прочитать сохранённый каталог", error)
    }

    return []
}

function saveProducts(products: Product[]): boolean {
    try {
        const json = JSON.stringify(products)
        localStorage.setItem(STORAGE_KEY, json)
        return true
    } catch (error: unknown) {
        console.error("Не удалось сохранить каталог", error)
        return false
    }
}


function renderProducts(products: Product[]): void {
    if (!list) return

    list.textContent = ""

    for (const product of products) {
        const item = document.createElement("li")
        const categoryPart = product.category !== undefined
            ? `, категория: ${product.category}`
            : ""
        const availablePart = product.available ? "в наличии" : "нет в наличии"

        item.textContent =
            `${product.name} — ${product.price.toFixed(2)} (${availablePart}${categoryPart})`

        list.append(item)
    }
}

function setStatus(message: string): void {
    if (statusOutput) {
        statusOutput.textContent = message
    }
}

if (jsonInput && importButton && saveButton && statusOutput && list) {
    let products: Product[] = loadProducts()
    renderProducts(products)

    if (products.length > 0) {
        setStatus(`Загружено из хранилища: ${products.length}`)
    } else {
        setStatus("Каталог пуст. Вставьте JSON и нажмите «Импортировать».")
    }

    importButton.addEventListener("click", () => {
        const text = jsonInput.value.trim()

        let parsed: unknown
        try {
            parsed = JSON.parse(text)
        } catch (error: unknown) {
            const reason = error instanceof Error ? error.message : "неизвестная ошибка"
            setStatus(`Ошибка формата JSON: ${reason}`)
            return
        }

        if (!isProductArray(parsed)) {
            setStatus("Данные не соответствуют модели Product[]: проверьте поля и типы.")
            return
        }

        products = parsed
        renderProducts(products)
        setStatus(`Импортировано товаров: ${products.length}`)
    })

    saveButton.addEventListener("click", () => {
        if (saveProducts(products)) {
            setStatus(`Сохранено товаров: ${products.length}`)
        } else {
            setStatus("Не удалось сохранить каталог в localStorage")
        }
    })
}