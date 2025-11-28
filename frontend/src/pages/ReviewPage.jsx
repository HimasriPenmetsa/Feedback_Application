import {useEffect,useState } from "react";

//Page for admins to create reviews and see all reviews+feedback
function ReviewPage() {
  const [employees,setEmployees] = useState([]);
  const [reviews,setReviews] = useState([]);
  const [employeeId,setEmployeeId] = useState("");
  const [period,setPeriod] = useState("");
  const [selectedReviewerIds,setSelectedReviewerIds] = useState([]); // for new review
  const [error,setError] = useState("");

  // load employees and reviews on mount
  useEffect(() => {
    fetch("http://localhost:5000/api/employees")
      .then((res) => res.json())
      .then((data) => setEmployees(data))
      .catch(() => setError("Could not load employees"));
    fetch("http://localhost:5000/api/reviews")
      .then((res) => res.json())
      .then((data) => setReviews(data))
      .catch(() => setError("Could not load reviews"));
  }, []);

  // helper to get employee name
  function getEmployeeName(empId) {
    const emp=employees.find((e) => e.id === empId);
    return emp ? emp.name : `Employee ${empId}`;
  }

  // limit reviewer choices to same department as person being reviewed
  let reviewerOptions=employees;
  if (employeeId) {
    const reviewedEmp=employees.find(
      (e)=>e.id === parseInt(employeeId, 10)
    );
    if (reviewedEmp) {
      reviewerOptions=employees.filter(
        (e) =>
          e.department === reviewedEmp.department && e.id !== reviewedEmp.id
      );
    }
  }

  //creates a review and assign reviewers in one step
  async function handleCreateReview(e) {
    e.preventDefault();
    setError("");
    if (!employeeId || !period) {
      setError("Please select employee and enter review details.");
      return;
    }
    try {
      const body = {
        employeeId: parseInt(employeeId, 10),
        period: period,
      };
      // 1) Creates the review
      const res = await fetch("http://localhost:5000/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const newReview = await res.json();

      // update local reviews list with newly created review
      setReviews((prev) => [...prev, newReview]);

      // 2) If reviewers were selected, assign them
      if (selectedReviewerIds.length > 0) {
        const assignRes = await fetch(
          `http://localhost:5000/api/reviews/${newReview.id}/assign`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reviewerIds: selectedReviewerIds }),
          }
        );
        const updated = await assignRes.json();

        // update that review with assigned reviewers
        setReviews((prev) =>
          prev.map((r) => (r.id === updated.id ? updated : r))
        );
      }

      // clear form
      setEmployeeId("");
      setPeriod("");
      setSelectedReviewerIds([]);
    } catch (err) {
      setError("Failed to create review or assign reviewers.");
    }
  }

  return (
    <div className="review-page">
      <h2>Manage Reviews</h2>
      <p className="page-description">
        Create performance reviews for employees and assign other employees as reviewers in one step.
      </p>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Create Review + Assign Reviewers */}
      <form onSubmit={handleCreateReview} className="employee-form">
        <h3>Create Review</h3>

        <div className="form-row">
          <label>
            Employee to review:&nbsp;
            <select
              value={employeeId}
              onChange={(e) => {
                setEmployeeId(e.target.value);
                setSelectedReviewerIds([]); // reset reviewers when employee changes
              }}
            >
              <option value="">Select employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.department})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-row">
          <label>
            Review about / period:&nbsp;
            <input
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="e.g. Q1 Performance"
            />
          </label>
        </div>

        <div className="form-row">
          <p style={{ marginBottom: "4px" }}>Select reviewers:</p>
          <p style={{ fontSize: "12px", marginTop: 0 }}>
            Only employees from the same department are shown as possible reviewers.
          </p>
          <div className="reviewer-checkboxes">
            {employeeId && reviewerOptions.length === 0 && (
              <p style={{ fontSize: "12px" }}>
                No other employees available in this department to assign as reviewers.
              </p>
            )}

            {!employeeId && (
              <p style={{ fontSize: "12px" }}>
                Please choose an employee above to see reviewer options
              </p>
            )}

            {employeeId &&
              reviewerOptions.map((emp) => (
                <label
                  key={emp.id}
                  style={{
                    display: "block",
                    fontSize: "14px",
                    marginBottom: "4px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedReviewerIds.includes(emp.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedReviewerIds((prev) => [...prev, emp.id]);
                      } else {
                        setSelectedReviewerIds((prev) =>
                          prev.filter((id) => id !== emp.id)
                        );
                      }
                    }}
                  />{" "}
                  {emp.name} ({emp.department})
                </label>
              ))}
          </div>
        </div>

        <button type="submit">Create Review & Assign Reviewers</button>
      </form>

      {/* Review list */}
      <h3>All Reviews</h3>
      {reviews.length === 0 && <p>No reviews yet.</p>}
      <ul className="employee-list">
        {reviews.map((r) => (
            <li key={r.id} className="employee-list-item">
                <div>
                    <strong>
                        Review for {getEmployeeName(parseInt(r.employeeId, 10))}
                    </strong>{" "}
                    – {r.period}
                </div>
                
                <div style={{ fontSize: "14px", marginTop: "4px" }}>
                    <em>Assigned reviewers:</em>{" "}
                    {r.assignedReviewerIds && r.assignedReviewerIds.length > 0? r.assignedReviewerIds.map((id) => getEmployeeName(id))
                        .join(", ")
                        : "none"}
                </div>
                <div style={{ marginTop: "6px" }}>
                    <em>Feedback:</em>
                </div>

                {/* Show each feedback with reviewer name + text */}
                {r.feedbacks && r.feedbacks.length > 0 ? (
                    <div style={{ marginTop: "4px" }}>
                        {r.feedbacks.map((f, idx) => (
                            <div key={idx} style={{fontSize: "14px",marginBottom: "4px",paddingLeft: "8px",}}>
                            <strong>{getEmployeeName(f.reviewerId)}:</strong>{" "}
                            {f.feedbackText}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p style={{ fontSize: "14px", marginTop: "4px" }}>
                    No feedback submitted yet.
                    </p>
                )}
            </li>
        ))}
        </ul>
    </div>
  );
}
export default ReviewPage;