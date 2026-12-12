const express = require("express");

const route = express.Router();

const collegecontroller = require("../controller/collegecontroller");

// Filter
route.get("/filter", collegecontroller.filterStudents);

// Create table
route.post("/createtable", collegecontroller.createTable);


// Student
route.post("/insert", collegecontroller.insertStudents);
route.post("/update/:id", collegecontroller.UpdateStudent);
route.post("/delete/:id", collegecontroller.delStudent);


// Get all students
route.get("/", collegecontroller.getStudents);

// IMPORTANT: keep this LAST
route.get("/:id", collegecontroller.getStudentByID);

module.exports = route;