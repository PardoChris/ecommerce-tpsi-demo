import express from "express"
import cors from "cors"
import fs from "fs"

const app = express()

app.use(cors())
app.use(express.json())

const PORT = 3000

function getUsers() {
    const data = fs.readFileSync("./data/users.json")
    return JSON.parse(data)
}

function getProducts() {
    const data = fs.readFileSync("./data/products.json")
    return JSON.parse(data)
}


function saveUsers(users) {
    fs.writeFileSync("./data/users.json", JSON.stringify(users, null, 2))
}

function saveProducts(products) {
    fs.writeFileSync("./data/products.json", JSON.stringify(products, null, 2))
}

app.get("/api/products", (req, res) => {

    const products = getProducts()
    res.json(products)

})


app.get("/api/user", (req, res) => {
    const users = getUsers()
    res.json(users[0])

})


app.post("/api/buy", (req, res) => {

    const productId = req.body.productId

    const users = getUsers()
    const products = getProducts()

    const user = users[0]
    const product = products.find(p => p.id === productId)

    if (!product) {
        return res.status(404).json({ error: "Prodotto non trovato" })
    }

    if (product.stock <= 0) {
        return res.status(400).json({ error: "Prodotto esaurito" })
    }

    if (user.credits < product.price) {
        return res.status(400).json({ error: "Crediti insufficienti" })
    }

    user.credits -= product.price
    product.stock -= 1

    saveUsers(users)
    saveProducts(products)

    res.json({ message: "Acquisto completato" })

})


app.post("/api/products", (req, res) => {

    const products = getProducts()

    const newProduct = {
        id: Date.now(),
        name: req.body.name,
        price: req.body.price,
        stock: req.body.stock
    }

    products.push(newProduct)

    saveProducts(products)

    res.json(newProduct)

})


app.post("/api/credits", (req, res) => {

    const users = getUsers()

    const amount = req.body.amount

    users[0].credits += amount

    saveUsers(users)

    res.json({ message: "Crediti aggiunti" })

})

app.listen(PORT, () => {
    console.log("Server avviato su porta " + PORT)
})
