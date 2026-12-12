const express = require('express');
const { z, string, success } = require('zod');
const mongoose = require('mongoose');

async function connectDB(){
      await mongoose.connect("mongodb+srv://usman9889a:i2Zv8N8r7sbOWAUV@backend-uni.ulvk1.mongodb.net/");

      console.log("DB connected")
}

const TodoSchema = new mongoose.Schema({
      title: String,
      description: String,
});

const Todo = mongoose.model('Todo', TodoSchema);

const app = express();
const PORT = 3000;

app.use(express.json());
/*What does express.json() do?
`express.json()` is a built-in Express middleware.
It checks for requests with an appropriate JSON content type and parses their JSON body so it becomes available as `req.body`.
Without it, Express does not automatically parse JSON request bodies.*/
// Store todos in memory
// const Todos = [];

const createTodoSchema = z.object({
      title : string().min(1).max(30),
      description : string().min(1).max(100)
})
const updatedTodoSchema = createTodoSchema.partial()

app.get('/', (req, res)=>{
      res.json({
            message: "Welcome to Todo API"
      })
})

// POST — Creating Our First Todo
app.post('/todo', async(req, res)=>{
     try{
            const {data, success, error} = createTodoSchema.safeParse(req.body);

            if(!success){
                  return res.status(400).json({
                        message: "Input Error",
                        errors: error.issues.map((issue)=>({
                              field: issue.path[0],
                              message: issue.message
                        }))
                  })
            }
      
      const result = await Todo.create({
            title: data.title,
            description: data.description
      });

      return res.status(200).json({
            success: true,
            message: "Todo created successfully",
            todo: result
      })
     }catch(error){
      res.status(500).json({
            message: " Internal Server Error"
      })
     }
})

// GET — Fetching Todos
app.get('/todo', async(req, res)=>{
      let result = await Todo.find();

      res.status(200).json({
            success: true,
            Todo: result
      })
})

// Get a particular note using params
app.get('/todo/:id', async (req, res) => {
    try {
        const result = await Todo.findById(req.params.id);

        if (!result) {
            return res.status(404).json({
                message: "Todo not found"
            });
        }

        return res.status(200).json({
            success: true,
            todo: result
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
});

// PUT — Updating a Note
app.put('/todo/:id', async (req, res) => {
    try {
        const index = req.params.id;

        const { data, success, error } =
            updatedTodoSchema.safeParse(req.body);

        if (!success) {
            return res.status(400).json({
                message: "Validation error",
                errors: error.issues.map((issue) => ({
                    field: issue.path[0],
                    message: issue.message
                }))
            });
        }

        const result = await Todo.findByIdAndUpdate(
            index,
            { $set: data },
            { new: true, runValidators: true }
        );

        if (!result) {
            return res.status(404).json({
                message: "Todo not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Todo updated successfully",
            todo: result
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
});

// DELETE API
app.delete('/todo/:id', async (req, res) => {
    try {
        const result = await Todo.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({
                message: "Todo not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Todo deleted successfully",
            todo: result
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
});

// Delete all
app.delete("/todo", async (req, res) => {
    try {
        const result = await Todo.deleteMany({});

        res.status(200).json({
            message: "All Todos deleted successfully",
            deletedCount: result.deletedCount
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
connectDB();
app.listen(PORT, ()=>{
      console.log(`Server running at http://localhost:${PORT}`)
})