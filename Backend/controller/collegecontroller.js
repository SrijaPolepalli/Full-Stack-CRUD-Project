const pool=require("../config/db");
// Create Table
function createTable(req, res) {
    try {
        const query=`
            CREATE TABLE Students(
                StudentID SERIAL PRIMARY KEY,
                StudentName VARCHAR(100) NOT NULL,
                Gender VARCHAR(10) NOT NULL,
                Is_Delete INT DEFAULT 0,

                Created_ID INT NOT NULL,
                Created_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                Updated_ID INT,
                Updated_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;

        pool.query(query, (err, result) => {
            if (err) {
                return res.status(500).json({
                    status: 0,
                    message: "Table creation failed",
                    data: null,
                    error: err.message
                });
            }

            res.status(200).json({
                status: 1,
                message: "Table Created Successfully",
                data: null
            });
        });

    } catch (error) {
        return res.status(500).json({
            status: 0,
            message: "Something went wrong",
            data: null,
            error: error.message
        });

    }
}

// Insert Students
function insertStudents(req, res) {
    try {

        const students = req.body;

        // Check body
        if (!Array.isArray(students) || students.length === 0) {
            return res.status(400).json({
                status: 0,
                message: "Please provide student data",
                data: null
            });
        }

        // Email pattern
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        // Validate every student
        for (const student of students) {

            // Student Name
            if (!student.StudentName || student.StudentName.trim() === "") {
                return res.status(400).json({
                    status: 0,
                    message: "Student Name is required",
                    data: null
                });
            }

            // Email
            if (!student.Email || student.Email.trim() === "") {
                return res.status(400).json({
                    status: 0,
                    message: "Email is required",
                    data: null
                });
            }

            if (!emailPattern.test(student.Email)) {
                return res.status(400).json({
                    status: 0,
                    message: "Please provide a valid Email",
                    data: null
                });
            }

            // Course
            if (!student.Course || student.Course.trim() === "") {
                return res.status(400).json({
                    status: 0,
                    message: "Course is required",
                    data: null
                });
            }

            // Gender
            if (!student.Gender || student.Gender.trim() === "") {
                return res.status(400).json({
                    status: 0,
                    message: "Gender is required",
                    data: null
                });
            }

            if (
                student.Gender !== "Male" && student.Gender !== "Female"
            ) {
                return res.status(400).json({
                    status: 0,
                    message: "Gender must be Male or Female",
                    data: null
                });
            }

            // Created_ID
            if (
                student.Created_ID === undefined ||
                student.Created_ID === null ||
                student.Created_ID === ""
            ) {
                return res.status(400).json({
                    status: 0,
                    message: "Created_ID is required",
                    data: null
                });
            }

            if (isNaN(Number(student.Created_ID))) {
                return res.status(400).json({
                    status: 0,
                    message: "Created_ID must be a number",
                    data: null
                });
            }
        }

        // Check duplicate students
        const checkQuery = `
            SELECT StudentID FROM Students WHERE StudentName = $1 AND Email = $2 AND Is_Delete = 0
        `;

        let checkedCount = 0;
        let duplicateFound = false;

        students.forEach((student) => {

            pool.query(
                checkQuery, [student.StudentName, student.Email],(err, result) => {
                    if (err) {
                        return res.status(500).json({
                            status: 0,
                            message: "Duplicate check failed",
                            data: null,
                            error: err.message
                        });
                    }
                    if (result.rows.length > 0) {

                        duplicateFound = true;

                        return res.status(409).json({
                            status: 0,
                            message: `${student.StudentName} already exists`,
                            data: null
                        });
                    }

                    checkedCount++;

                    if (
                        checkedCount === students.length && !duplicateFound
                    ) {

                        const values = [];
                        const placeholders = [];
                        students.forEach((student, index) => {
                            const position = index * 5;

                            values.push(
                                student.StudentName.trim(),
                                student.Email.trim(),
                                student.Course.trim(),
                                student.Gender,
                                Number(student.Created_ID)
                            );

                            placeholders.push(
                                `($${position + 1},
                                  $${position + 2},
                                  $${position + 3},
                                  $${position + 4},
                                  $${position + 5})`
                            );
                        });

                        const query = `
                            INSERT INTO Students
                            (
                                StudentName,Email,Course,Gender,Created_ID
                            )
                            VALUES ${placeholders.join(",")}
                        `;

                        pool.query(query,values,(err, result) => {

                                if (err) {
                                    return res.status(500).json({
                                        status: 0,
                                        message: "Student insertion failed",
                                        data: null,
                                        error: err.message
                                    });
                                }

                                res.status(201).json({
                                    status: 1,
                                    message: "Students Inserted Successfully",
                                    data: {
                                        insertedRecords: result.rowCount
                                    }
                                });
                            }
                        );
                    }
                }
            );
        });

    } 
    catch (error) {

        return res.status(500).json({
            status: 0,
            message: "Something went wrong",
            data: null,
            error: error.message
        });
    }
}

// Get All Students
function getStudents(req, res) {
    try {

        pool.query(
            "SELECT * FROM Students WHERE Is_Delete = 0",
            (err, result) => {

                if (err) {
                    return res.status(500).json({
                        status: 0,
                        message: "Failed to retrieve students",
                        data: null,
                        error: err.message
                    });
                }

                if (result.rows.length === 0) {
                    return res.status(404).json({
                        status: 0,
                        message: "No students found",
                        data: []
                    });
                }

                res.status(200).json({
                    status: 1,
                    message: "Students Retrieved Successfully",
                    data: result.rows
                });

            }
        );

    } catch (error) {

        return res.status(500).json({
            status: 0,
            message: "Something went wrong",
            data: null,
            error: error.message
        });

    }
}

// Get Student By ID
function getStudentByID(req, res) {
    try {

        const id = Number(req.params.id);

        pool.query(
            "SELECT * FROM Students WHERE StudentID = $1",[id],(err, result) => {

                if (err) {
                    return res.status(500).json({
                        status: 0,
                        message: "Failed to retrieve student",
                        data: null,
                        error: err.message
                    });
                }

                if (result.rows.length > 0) {

                    res.status(200).json({
                        status: 1,
                        message: "Student Found Successfully",
                        data: result.rows[0]
                    });

                } else {

                    res.status(404).json({
                        status: 0,
                        message: "Student Not Found",
                        data: null
                    });

                }
            }
        );

    } 
    catch (error) {

        return res.status(500).json({
            status: 0,
            message: "Something went wrong",
            data: null,
            error: error.message
        });

    }
}

// Update Student
function UpdateStudent(req, res) {
    try {

        const id = Number(req.params.id);

        const {StudentName,Email,Course,Gender,Updated_ID} = req.body;

        // Check StudentID
        if (!id || isNaN(id)) {
            return res.status(400).json({
                status: 0,
                message: "Invalid StudentID",
                data: null
            });
        }

        // Student Name validation
        if (!StudentName || StudentName.trim() === "") {
            return res.status(400).json({
                status: 0,
                message: "Student Name is required",
                data: null
            });
        }

        // Email validation
        if (!Email || Email.trim() === "") {
            return res.status(400).json({
                status: 0,
                message: "Email is required",
                data: null
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(Email)) {
            return res.status(400).json({
                status: 0,
                message: "Please provide a valid Email",
                data: null
            });
        }

        // Course validation
        if (!Course || Course.trim() === "") {
            return res.status(400).json({
                status: 0,
                message: "Course is required",
                data: null
            });
        }

        // Gender validation
        if (!Gender || Gender.trim() === "") {
            return res.status(400).json({
                status: 0,
                message: "Gender is required",
                data: null
            });
        }

        if (Gender !== "Male" && Gender !== "Female") {
            return res.status(400).json({
                status: 0,
                message: "Gender must be Male or Female",
                data: null
            });
        }

        // Updated_ID validation
        if (
            Updated_ID === undefined ||
            Updated_ID === null ||
            Updated_ID === ""
        ) {
            return res.status(400).json({
                status: 0,
                message: "Updated_ID is required",
                data: null
            });
        }

        if (isNaN(Number(Updated_ID))) {
            return res.status(400).json({
                status: 0,
                message: "Updated_ID must be a number",
                data: null
            });
        }

        // Check duplicate email
        const checkQuery = `
            SELECT StudentID
            FROM Students
            WHERE Email = $1
              AND StudentID <> $2
              AND Is_Delete = 0
        `;

        pool.query(
            checkQuery,
            [Email.trim(), id],
            (err, result) => {

                if (err) {
                    return res.status(500).json({
                        status: 0,
                        message: "Duplicate email check failed",
                        data: null,
                        error: err.message
                    });
                }

                // Email belongs to another student
                if (result.rows.length > 0) {
                    return res.status(409).json({
                        status: 0,
                        message: "Email already exists",
                        data: null
                    });
                }

                // Update student
                const query = `
                    UPDATE Students
                    SET
                        StudentName = $1,
                        Email = $2,
                        Course = $3,
                        Gender = $4,
                        Updated_ID = $5,
                        Updated_Date = CURRENT_TIMESTAMP
                    WHERE StudentID = $6
                      AND Is_Delete = 0
                `;

                pool.query(
                    query,
                    [
                        StudentName.trim(),
                        Email.trim(),
                        Course.trim(),
                        Gender,
                        Number(Updated_ID),
                        id
                    ],
                    (err, result) => {

                        if (err) {
                            return res.status(500).json({
                                status: 0,
                                message: "Student update failed",
                                data: null,
                                error: err.message
                            });
                        }

                        if (result.rowCount > 0) {
                            return res.status(200).json({
                                status: 1,
                                message: "Student Updated Successfully",
                                data: null
                            });
                        }

                        return res.status(404).json({
                            status: 0,
                            message: "Student Not Found",
                            data: null
                        });
                    }
                );
            }
        );

    } catch (error) {

        return res.status(500).json({
            status: 0,
            message: "Something went wrong",
            data: null,
            error: error.message
        });
    }
}


// Delete Student
function delStudent(req, res) {
    try {

        const id = Number(req.params.id);

        // Validate StudentID
        if (!id || isNaN(id)) {
            return res.status(400).json({
                status: 0,
                message: "Invalid StudentID",
                data: null
            });
        }
        pool.query(`UPDATE Students SET Is_Delete = $1 WHERE StudentID = $2 AND Is_Delete = 0`,[1, id],
            (err, result) => {

                if (err) {
                    return res.status(500).json({
                        status: 0,
                        message: "Student deletion failed",
                        data: null,
                        error: err.message
                    });
                }

                if (result.rowCount > 0) {
                    return res.status(200).json({
                        status: 1,
                        message: "Student Deleted Successfully",
                        data: null
                    });
                }

                return res.status(404).json({
                    status: 0,
                    message: "Student Not Found",
                    data: null
                });
            }
        );

    } catch (error) {

        return res.status(500).json({
            status: 0,
            message: "Something went wrong",
            data: null,
            error: error.message
        });
    }
}


// Filter Students
function filterStudents(req, res) {
    try {
        const { Gender, Created_ID } = req.query;
        const query = `SELECT * FROM Students WHERE Gender = $1 AND Created_ID = $2 AND Is_Delete = 0`;

        pool.query(query,[Gender, Number(Created_ID)],(err, result) => {

                if (err) {
                    return res.status(500).json({
                        status: 0,
                        message: "Filter failed",
                        data: null,
                        error: err.message
                    });
                }

                if (result.rows.length === 0) {
                    return res.status(404).json({
                        status: 0,
                        message: "No matching students found",
                        data: []
                    });
                }

                res.status(200).json({
                    status: 1,
                    message: "Filtered Students Retrieved Successfully",
                    data: result.rows
                });

            }
        );

    } catch (error) {

        return res.status(500).json({
            status: 0,
            message: "Something went wrong",
            data: null,
            error: error.message
        });

    }
}

module.exports = {
    createTable,
    insertStudents,
    getStudents,
    getStudentByID,
    UpdateStudent,
    delStudent,
    filterStudents
};