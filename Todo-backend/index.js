const express = require('express')

const app = express();
const PORT = 3000;

app.use(express.json());
/*What does express.json() do?
`express.json()` is a built-in Express middleware.
It checks for requests with an appropriate JSON content type and parses their JSON body so it becomes available as `req.body`.
Without it, Express does not automatically parse JSON request bodies.*/
// Store todos in memory
const Todos = [];

app.get('/', (req, res)=>{
      res.json({
            message: "Welcome to Todo API"
      })
})
// POST — Creating Our First Note
app.post('/todo', (req, res)=>{
      const title = req.body.title;
      const description = req.body.description;

      const newTodo = {
            title: title,
            description: description
      };

      Todos.push(newTodo);
      res.status(200).json({
            success: true,
            message: "Todo created successfully",
            todo: newTodo
      })
})

// GET — Fetching Todos
app.get('/todo', (req, res)=>{
      res.status(200).json({
            success: true,
            Todo: Todos
      })
})

// Get a particular note using params
app.get('/todo/:id',(req, res)=> {
      const index = Number(req.params.id);

      if(
            !Number.isInteger(index) ||
            index < 0 ||
            index >= Todos.length
      ){
            return res.status(404).json({
                  success: false,
                  message: "Todo not found"
            });
      }
      res.status(200).json({
            success: true,
            todo: Todos[index]
      });
});

app.listen(PORT, ()=>{
      console.log(`Server running at http://localhost:${PORT}`)
})