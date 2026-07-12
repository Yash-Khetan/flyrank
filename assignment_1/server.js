import express from "express"

const app = express()

app.get("/home", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to the home page"
    })
})


app.get("/health", (req, res) => {
    res.json({
        status: "OK"
    })
})

app.listen(3000, () => {
    console.log("Server is running on port 3000");
})