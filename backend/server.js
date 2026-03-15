const express = require("express")
const cors = require("cors")
const fs = require("fs")
const path = require("path")

const app = express()

app.use(cors())
app.use(express.json())

const productsFile = path.join(__dirname, "data", "products.json")
const userFile = path.join(__dirname, "data", "user.json")

function read(file) {
    return JSON.parse(fs.readFileSync(file))
}

function write(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2))
}

function error(res, message, code = 400) {
    return res.status(code).json({ error: message })
}


// api
app.get("/api/products", (req, res) => {
    res.json(read(productsFile))
})

app.get("/api/user", (req, res) => {
    res.json(read(userFile))
})



app.post("/api/buy", (req, res) => {
    const { productId } = req.body
    if (!productId)
        return error(res, "ProductId mancante")

    const products = read(productsFile)
    const user = read(userFile)

    const product = products.find(p => p.id === productId)

    if (!product)
        return error(res, "Prodotto non trovato", 404)

    if (product.stock <= 0)
        return error(res, "Prodotto esaurito")

    if (user.credits < product.price)
        return error(res, "Crediti insufficienti")

    product.stock--
    user.credits -= product.price

    write(productsFile, products)
    write(userFile, user)

    res.json({
        message: "Acquisto completato",
        credits: user.credits
    })
})

app.post("/api/admin/product", (req, res) => {

    let { name, price, stock } = req.body

    if (!name || !price || !stock)
        return error(res, "Campi mancanti")

    price = parseInt(price)
    stock = parseInt(stock)

    if (price <= 0 || stock < 0)
        return error(res, "Valori non validi")

    const products = read(productsFile)

    let newId = 1;

    if (products.length > 0) {
        const maxId = Math.max(...products.map(p => p.id))
        newId = maxId + 1
    }
    const newProduct = {
        id: newId,
        name,
        price,
        stock
    }

    products.push(newProduct)

    write(productsFile, products)

    res.json(newProduct)
})

app.post("/api/admin/stock", (req, res) => {

    let { productId, stock } = req.body

    stock = parseInt(stock)

    const products = read(productsFile)

    const product = products.find(p => p.id === productId)

    if (!product)
        return error(res, "Prodotto non trovato")

    product.stock = stock

    write(productsFile, products)

    res.json(product)
})

app.post("/api/admin/credits", (req, res) => {

    let { amount } = req.body

    amount = parseInt(amount)

    if (amount <= 0)
        return error(res, "Valore non valido")

    const user = read(userFile)

    user.credits += amount

    write(userFile, user)

    res.json(user)
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log("Server avviato sulla porta " + PORT)
})