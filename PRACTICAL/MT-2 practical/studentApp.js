
const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

// Connect MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/mongo")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

// Student Schema
const studentSchema = new mongoose.Schema({
    name: String,
    age: Number
});

// Student Model
const Student = mongoose.model(
    "Student", studentSchema, "student"
);

// Insert 5 students
app.post("/insert", async (req, res) => {
    const data = await Student.insertMany([
        { name: "Shivam", age: 20 },
        { name: "Rahul", age: 22 },
        { name: "Aman", age: 21 },
        { name: "Rohit", age: 19 },
        { name: "Devansh", age: 23 }
    ]);
    res.json(data);
});

// Display all students
app.get("/students", async (req, res) => {
    const data = await Student.find();
    res.json(data);
});

// Find students older than 20
app.get("/older", async (req, res) => {
    const data = await Student.find({
        age: { $gt: 20 }
    });
    res.json(data);
});

// Update student's age
app.put("/update", async (req, res) => {
    const data = await Student.updateOne(
        { name: "Shivam" },
        { $set: { age: 21 } }
    );
    res.json(data);
});

// Delete one student
app.delete("/delete", async (req, res) => {
    const data = await Student.deleteOne({
        name: "Rohit"
    });
    res.json(data);
});

// Start Server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
