const API = "http://localhost:3000/api"

async function loadProducts() {

    const res = await fetch(API + "/products")
    const products = await res.json()

    const container = document.getElementById("products")
    container.innerHTML = ""

    products.forEach(p => {

        const div = document.createElement("div")
        div.className = "product"

        div.innerHTML = `
        <h3>${p.name}</h3>
        <p>Prezzo: ${p.price}</p>
        <p>Stock: ${p.stock}</p>
        <button onclick="buy(${p.id})">Compra</button>
        `

        container.appendChild(div)

    })

}

async function loadUser(){

    const res = await fetch(API + "/user")
    const user = await res.json()

    document.getElementById("credits").innerText = user.credits

}

async function buy(id){

    await fetch(API + "/buy",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({productId:id})
    })

    loadProducts()
    loadUser()

}

async function addProduct(){

    const name = document.getElementById("name").value
    const price = parseInt(document.getElementById("price").value)
    const stock = parseInt(document.getElementById("stock").value)

    await fetch(API+"/products",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({name,price,stock})
    })

}

async function addCredits(){

    const amount = parseInt(document.getElementById("amount").value)

    await fetch(API+"/credits",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({amount})
    })

}
