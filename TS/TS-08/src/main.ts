interface Product {
    id: number
    name: string
    category: string
    price: number
    quantity: number
    featured: boolean
}

const form = document.querySelector<HTMLFormElement>("#product-form")
const nameInput = document.querySelector<HTMLInputElement>("#name")
const categorySelect = document.querySelector<HTMLSelectElement>("#category")
const priceInput = document.querySelector<HTMLInputElement>("#price")
const quantityInput = document.querySelector<HTMLInputElement>("#quantity")
const featuredInput = document.querySelector<HTMLInputElement>("#featured")
const list = document.querySelector<HTMLUListElement>("#product-list")
const totalOutput = document.querySelector<HTMLElement>("#total")

if (
    !form || !nameInput || !categorySelect || !priceInput ||
    !quantityInput || !featuredInput || !list || !totalOutput
) {
    throw new Error("Не найдены обязательные элементы формы")
}

// Дальше — без вложенного if, типы уже сужены.
const products: Product[] = []
let nextId = 1

function updateTotal(): void {
    const total = products.reduce(
        (sum, product) => sum + product.price * product.quantity,
        0
    )
    totalOutput.textContent = total.toFixed(2)
}

function renderList(): void {
    list.textContent = ""

    for (const product of products) {
        const item = document.createElement("li")

        item.textContent =
            `${product.name} — ${product.category}, ` +
            `цена: ${product.price}, количество: ${product.quantity}`

        if (product.featured) {
            item.textContent += " (рекомендуемый)"
        }

        const deleteButton = document.createElement("button")
        deleteButton.type = "button"
        deleteButton.textContent = "Удалить"

        deleteButton.addEventListener("click", () => {
            const index = products.findIndex(p => p.id === product.id)
            if (index !== -1) {
                products.splice(index, 1)
            }
            renderList()
            updateTotal()
        })

        item.append(deleteButton)
        list.append(item)
    }
}

form.addEventListener("submit", event => {
    event.preventDefault()

    const name = nameInput.value.trim()
    const category = categorySelect.value
    const price = priceInput.valueAsNumber
    const quantity = quantityInput.valueAsNumber
    const featured = featuredInput.checked

    if (name.length === 0) return
    if (!Number.isFinite(price) || price <= 0) return
    if (!Number.isInteger(quantity) || quantity <= 0) return

    const product: Product = {
        id: nextId,
        name,
        category,
        price,
        quantity,
        featured
    }
    nextId += 1

    products.push(product)
    renderList()
    updateTotal()
    form.reset()
})

renderList()
updateTotal()