require("dotenv").config();
const cors=require("cors")
const express=require("express");
const pool = require("./config/db");
const app=express();
app.use(cors());
app.use(express.json());

const CollegeRoute=require("./Routes/CollegeRoute");

app.use("/College",CollegeRoute);


app.listen(3000,(req,res)=>{
    console.log("Port is 3000")
});