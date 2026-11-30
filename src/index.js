const express = require('express');
const app = express()
const port = 3000

app.get('/', (req, res) => {
  res.send('Hello World!')
})


app.get('/about', (req, res) => {
  res.send('About Page')
})

app.get('/contact', (req, res) => {
  res.send('Contact Page')
})

app.get('/services', (req, res) => {
  res.send('Services Page')
})
app.get('/login', (req, res) => {
  res.send('Login Page')
})
app.get('/register', (req, res) => {
  res.send('Register Page ')
})
app.get('/logout', (req, res) => {
  res.send('Logout Page')
})




app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})