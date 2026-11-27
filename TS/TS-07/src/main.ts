interface Product {
    readonly id: number
    name: string
    price: number
    stock: number
    category?: string
}

interface ProductCatalogContract {
    getAll(): Product[]
    getById(id: number): Product | undefined
    add(product: Product): boolean
    updatePrice(id: number, price: number): boolean
    remove(id: number): boolean
}

class ProductCatalog implements ProductCatalogContract {
    private products: Product[]

    constructor(initialProducts: Product[] = []) {
        this.products = initialProducts.map(product => ({ ...product }))
    }


    static isValidPrice(price: number): boolean {
        return Number.isFinite(price) && price >= 0
    }

    getAll(): Product[] {
        return this.products.map(product => ({ ...product }))
    }

    getById(id: number): Product | undefined {
        const found = this.products.find(product => product.id === id)
        if (found === undefined) {
            return undefined
        }
        return { ...found }
    }

    add(product: Product): boolean {
        if (!ProductCatalog.isValidPrice(product.price)) {
            return false
        }

        const exists = this.products.some(item => item.id === product.id)
        if (exists) {
            return false
        }

        this.products.push({ ...product })
        return true
    }

    updatePrice(id: number, price: number): boolean {
        if (!ProductCatalog.isValidPrice(price)) {
            return false
        }

        const target = this.products.find(product => product.id === id)
        if (target === undefined) {
            return false
        }

        target.price = price
        return true
    }

    remove(id: number): boolean {
        const index = this.products.findIndex(product => product.id === id)
        if (index === -1) {
            return false
        }

        this.products.splice(index, 1)
        return true
    }
}

const initialProducts: Product[] = [
    { id: 1, name: "Keyboard", price: 4500, stock: 10, category: "Accessories" },
    { id: 2, name: "Mouse", price: 1200, stock: 25 },
    { id: 3, name: "Monitor", price: 15000, stock: 5, category: "Displays" }
]

const catalog = new ProductCatalog(initialProducts)

// 1. Добавление товара с новым id и корректной ценой
console.log("add new:", catalog.add({ id: 4, name: "Webcam", price: 3000, stock: 8 }))
// true

// 2. Добавление товара с уже занятым id
console.log("add duplicate:", catalog.add({ id: 1, name: "Another", price: 100, stock: 1 }))
// false

// 3. Поиск существующей и отсутствующей записи
console.log("getById(2):", catalog.getById(2))
console.log("getById(99):", catalog.getById(99))
// объект Mouse, затем undefined

// 4. Изменение цены на отрицательное значение / NaN
console.log("updatePrice(-10):", catalog.updatePrice(2, -10))
console.log("updatePrice(NaN):", catalog.updatePrice(2, NaN))
// false, false — цена не изменилась

// 5. Изменение цены у отсутствующего товара
console.log("updatePrice(99):", catalog.updatePrice(99, 500))
// false

// 6. Корректное изменение цены
console.log("updatePrice(2):", catalog.updatePrice(2, 1100))
// true

// 7. Удаление существующего товара
console.log("remove(3):", catalog.remove(3))
// true
console.log("remove(3) again:", catalog.remove(3))
// false

// Итоговое состояние
console.log("all:", catalog.getAll())