// Uses in-memory arrays for employees and reviews (no database).
//Checked the API using the Postman

//console.log("Starting backend server");


const express=require("express");
const path=require("path");
const app=express();
const PORT=5000;

app.use(express.json());

//allow frontend dev server
app.use(function (req, res, next) {
  res.setHeader("Access-Control-Allow-Origin","http://localhost:5173");
  res.setHeader("Access-Control-Allow-Methods","GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  if (req.method==="OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

//In-memory database
let employees=[];
let reviews=[];
let empId=1;
let reviewId=1;

//Employees

//adds employee
app.post("/api/employees",function(req,res){
    const bd = req.body;
    if(!bd.name||!bd.role||!bd.department){
        return res.status(400).json({message: "name, role, department are required"});
    }
    const newEmp={
        id : empId++,
        name : bd.name,
        role : bd.role,
        department : bd.department,
    };
    employees.push(newEmp);
    res.status(201).json(newEmp);
});

//gets all employees list
app.get("/api/employees",function(req, res){
  res.json(employees);
});

//Reviews
//create review for employee
app.post("/api/reviews",function(req,res){
    const bd = req.body;
    if(!bd.period||!bd.employeeId){
        return res.status(400).json({message: "employeeId and period are required"});
    }
    const empIdNum = parseInt(bd.employeeId, 10);
    const e=employees.find(function(emp){
        return emp.id===empIdNum;
    });
    if(!e){
        return res.status(404).json({message : "Employee not found"});
    }
    const newReview = {
        id: reviewId++,
        employeeId: bd.employeeId,
        period: bd.period,
        assignedReviewerIds:[],
        feedbacks:[],
    };
    reviews.push(newReview)
    res.status(201).json(newReview);
});

//gets all reviews(admin)
app.get("/api/reviews",function(req,res){
  res.json(reviews);
})

//assigns reviewers to review
app.post("/api/reviews/:id/assign",function(req,res){
    const reviewIdParam = parseInt(req.params.id,10);
    const bd = req.body;
    const review = reviews.find(function(r){
        return r.id===reviewIdParam;
    });
    if (!review) {
        return res.status(404).json({message:"review not found"});
    }
    review.assignedReviewerIds = bd.reviewerIds;
    res.json(review);
})

//lists reviews assigned to reviewer
app.get("/api/reviews/for/:reviewerId",function(req, res){
  const reviewerId = parseInt(req.params.reviewerId, 10);
  const result = reviews.filter(function (r) {
    return r.assignedReviewerIds.includes(reviewerId);
  });
  res.json(result);
});

//submits the feedback
app.post("/api/reviews/:id/feedback", function (req, res) {
  const reviewIdParam = parseInt(req.params.id, 10);
  const bd = req.body; 
  const review = reviews.find(function (r) {
    return r.id === reviewIdParam;
  });
  if (!review) {
    return res.status(404).json({ message: "review not found" });
  }
  if (!bd.reviewerId||!bd.feedbackText) {
    return res.status(400).json({message: "reviewerId and feedbackText are required"});
  }
  if (!review.assignedReviewerIds.includes(bd.reviewerId)) {
    return res.status(400).json({ message: "this reviewer is not assigned to this review" });
  }
  const feedback = {
    reviewerId: bd.reviewerId,
    feedbackText: bd.feedbackText,
  };
  review.feedbacks.push(feedback);
  res.json({ message: "Feedback Added", review: review });
});


//starting of server
app.listen(PORT, function () {
  console.log("Server is running on http://localhost:" + PORT);
});