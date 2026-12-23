const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const app = express()

app.use(express.json())
app.use(cors())
app.use(express.static('dist'))

morgan.token('post-body',(request) =>{
  return request.method === 'POST' ? JSON.stringify(request.body) : ''
})

app.use(morgan(':method :url :status :res[content-length] - :response-time ms :post-body'))

let persons = [
  {
    id: "1",
    name: "Arto Hellas",
    number: "040-123456"
  },
  {
    id: "2",
    name: "Ada Lovelace",
    number: "39-44-5323523"
  },
  {
    id: "3",
    name: "Dan Abramov",
    number: "12-43-234345"
  },
  {
    id: "4",
    name: "Mary Poppendieck",
    number: "39-23-6423122"
  }
]

app.get('/api/persons',(request,response) =>{
    response.json(persons)
})

app.get('/info',(request,response) =>{
    const date =  new Date()
    response.send(`<p>Phonebook has info for ${persons.length} people</p>
    <p>${date}</p>`)
})

app.get('/api/persons/:id', (request,response) =>{
    const id = request.params.id
    const person = persons.find(person => person.id === id)
    if(person){
      response.json(person)
    }else{
      response.status(404).end()
    }
})

app.put('/api/persons/:id', (request, response) => {
  const person = persons.find(p => p.id === request.params.id)
  if (!person) {
    return response.status(404).json({ error: '联系人不存在' })
  }

  const number = request.body?.number
  if (typeof number !== 'string' || !number.trim()) {
    return response.status(400).json({ error: '缺少有效号码' })
  }

  const updatedPerson = { ...person, number: number.trim() }
  persons = persons.map(p => p.id === person.id ? updatedPerson : p)
  response.json(updatedPerson)
})

app.delete('/api/persons/:id', (request,response) =>{
  const id = request.params.id
  persons = persons.filter(person => person.id !==id)
  response.status(204).end()
})

app.post('/api/persons', (request,response) =>{
  const body = request.body

  if(!body.name){
    return response.status(400).json({"error": "缺少姓名"})
  }
  if(!body.number){
    return response.status(400).json({"error": "缺少号码"})
  }

  const existname = persons.some(person => {
   return person.name.trim().toLowerCase() === body.name.trim().toLowerCase()
  })

  if(existname){
    return response.status(400).json({"error":"姓名已存在"})
  }


  const person = {
    id: String(Math.floor(Math.random() * 1_000_000_000)),
    name : body.name,
    number: body.number
  }

  persons = persons.concat(person)
  response.status(201).json(person)
})

const PORT = process.env.PORT || 3001
app.listen(PORT)
console.log(`服务端端口号是 ${PORT}`)
