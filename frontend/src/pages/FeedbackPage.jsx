import {useEffect,useState} from "react";

function FeedbackPage() {
  const [employeeId,setEmployeeId] = useState("");
  const [reviews,setReviews] = useState([]);
  const [feedbackTexts,setFeedbackTexts] = useState({});
  const [error,setError] = useState("");
  const [loaded,setLoaded] = useState(false); // to know if load was clicked
  const [employees,setEmployees] = useState([]);

  //load employees once (to show names & departments)
  useEffect(() => {
    fetch("http://localhost:5000/api/employees")
      .then((res) => res.json())
      .then((data) => setEmployees(data))
      .catch(() => {
        //If this fails, we still allow feedback, but name/department may show as "Unknown"
      });
  }, []);

  // Load reviews assigned to this employee (that still need feedback)
  function handleLoadReviews() {
    setError("");
    setLoaded(false);
    setReviews([]);

    if (!employeeId) {
      setError("Please enter your employee id.");
      return;
    }

    const idNum = parseInt(employeeId, 10);
    if (isNaN(idNum)) {
      setError("Employee id should be a number.");
      return;
    }

    fetch(`http://localhost:5000/api/reviews/for/${employeeId}`)
      .then((res) => res.json())
      .then((data) => {
        // keep only reviews where this employee has NOT yet given feedback
        const pending = data.filter((r) => {
          if (!r.feedbacks || r.feedbacks.length === 0) return true;
          return !r.feedbacks.some((f) => f.reviewerId === idNum);
        });
        setReviews(pending);
        setLoaded(true);
      })
      .catch(() => setError("Could not load reviews."));
  }

  //Track text typed for each review's feedback
  function handleFeedbackChange(reviewId, text) {
    setFeedbackTexts((prev) => ({
      ...prev,
      [reviewId]: text,
    }));
  }


    // Submit feedback for a single review
  function handleSubmitFeedback(reviewId) {
    setError("");
    const text = feedbackTexts[reviewId];
    if (!text) {
      setError("Please write some feedback before submitting.");
      return;
    }
    const body = {
      reviewerId: parseInt(employeeId, 10),
      feedbackText: text,
    };
    fetch(`http://localhost:5000/api/reviews/${reviewId}/feedback`, {
      method:"POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(body),
    })
      .then((res) => res.json())
      .then(() => {
        // clears text and remove this review from pending list
        setFeedbackTexts((prev) => ({ ...prev, [reviewId]: "" }));
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      })
      .catch(() => setError("Failed to submit feedback."));
  }

  // helper functions to show employee name & department nicely
  function getEmployeeName(id) {
    const empIdNum = typeof id === "number" ? id : parseInt(id, 10);
    const emp = employees.find((e) => e.id === empIdNum);
    return emp ? emp.name : "Unknown Employee";
  }

  function getEmployeeDepartment(id) {
    const empIdNum = typeof id === "number" ? id : parseInt(id, 10);
    const emp = employees.find((e) => e.id === empIdNum);
    return emp ? emp.department : "Department not available";
  }

  return (
    <div className="feedback-page">
      <h2>My Reviews Requiring Feedback</h2>
      <p className="page-description">
        Enter your employee id to see the performance reviews assigned to you and
        submit your feedback.
      </p>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleLoadReviews();
        }}
        className="employee-form"
      >
        <h3>Find My Reviews</h3>
        <div className="form-row">
          <label>
            My employee id:&nbsp;
            <input
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder="e.g. 2"
            />
          </label>
        </div>
        <button type="submit">Load Pending Reviews</button>
      </form>
      <h3>Pending Reviews</h3>
      {loaded && reviews.length === 0 && (
        <p>
          No pending reviews. Either nothing is assigned to you or you have
          already given feedback for all assigned reviews.
        </p>
      )}
      {reviews.length > 0 && (
        <div className="feedback-list">
          {reviews.map((r) => (
            <div key={r.id} className="feedback-item">
              <div className="review-header">
                <strong>{getEmployeeName(r.employeeId)}</strong>
                <span style={{ marginLeft: "8px", color: "#555" }}>
                  ({getEmployeeDepartment(r.employeeId)})
                </span>
              </div>

              <div className="review-about" style={{ margin: "4px 0 8px" }}>
                <em>Review About:</em> {r.period}
              </div>

              <textarea
                rows="3"
                cols="50"
                value={feedbackTexts[r.id] || ""}
                onChange={(e) => handleFeedbackChange(r.id, e.target.value)}
                placeholder="Write your feedback here"
              />
              <div>
                <button onClick={() => handleSubmitFeedback(r.id)}>
                  Submit Feedback
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FeedbackPage;