interface Product {
    id: number
    name: string
    price: number
    category: string
    description?: string
}

function first<T>(items: T[]): T | undefined {
    return items[0]
}

function getProperty<T, K extends keyof T>(object: T, key: K): T[K] {
    return object[key]
}

interface Page<T> {
    items: T[]
    total: number
    page: number
    pageSize: number
}


type ProductCard = Pick<Product, "id" | "name" | "price">


type ProductCreate = Omit<Product, "id">

type ProductPatch = Partial<Pick<Product, "name" | "price" | "description">>

type Category = "keyboard" | "mouse" | "monitor"

const categoryLabels: Record<Category, string> = {
    keyboard: "Клавиатуры",
    mouse: "Мыши",
    monitor: "Мониторы"
}

function makePage<T>(items: T[], page: number, pageSize: number): Page<T> {
    return {
        items,
        total: items.length,
        page,
        pageSize
    }
}


const products: Product[] = [
    { id: 1, name: "Keyboard", price: 3500, category: "keyboard" },
    { id: 2, name: "Mouse", price: 1200, category: "mouse", description: "Wireless" },
    { id: 3, name: "Monitor", price: 18000, category: "monitor" }
]


const firstProduct = first(products)
if (firstProduct) {
    const name = getProperty(firstProduct, "name")
    console.log("Первый товар:", name)
}


const cards: ProductCard[] = products.map(({ id, name, price }) => ({ id, name, price }))
const cardsPage: Page<ProductCard> = makePage(cards, 1, 20)
console.log("Страница карточек:", cardsPage)


cardsPage.items.forEach(card => {
    const product = products.find(p => p.id === card.id)!
    console.log(`${card.name} — ${card.price} ₽ (${categoryLabels[product.category as Category]})`)
})

const newProduct: ProductCreate = {
    name: "Webcam",
    price: 2500,
    category: "mouse",
    description: "HD"
}

const patch: ProductPatch = { price: 1300 }
console.log("Создание:", newProduct, "Патч:", patch)