import { useState } from "react";
import EmployeePage from "./pages/EmployeePage";
import ReviewPage from "./pages/ReviewPage";
import FeedbackPage from "./pages/FeedbackPage";
import "./styles/app.css";

//Main component to switch between Admin view and Employee view
function App() {

  const [mode, setMode] = useState("");
  const [adminView, setAdminView] = useState("employees"); // "employees" | "reviews"

  //Decides which admin section to show
  function renderAdminView() {
    if (adminView==="employees") {
      return <EmployeePage/>;
    }
    if (adminView==="reviews") {
      return <ReviewPage/>;
    }
    return <div>Select a section</div>;
  }

  // ---- landing screen: choose role ----
  if (mode==="") {
    return (
      <div className="app-root">
        <h1>Employee Review & Feedback System</h1>
        <p className="subtitle">Select your role to continue</p>

        <div className="nav-bar main-nav">
          <button onClick={()=>{
              setMode("admin");
              setAdminView("employees");
            }}
          >
            Admin
          </button>
          <button onClick={()=>setMode("employee")}>Employee</button>
        </div>
      </div>
    );
  }

  // ---- Admin view ----
  if (mode==="admin") {
    return(
      <div className="app-root">
        <h1>Employee Review & Feedback System</h1>
        <h2 className="section-title">Admin View</h2>
        <div className="nav-bar sub-nav">
          <button onClick={() => setAdminView("employees")}>
            Manage Employees
          </button>
          <button onClick={() => setAdminView("reviews")}>
            Manage Reviews
          </button>
        </div>
        <div className="page-content">{renderAdminView()}</div>
        <button
          className="back-button"
          onClick={() => setMode("")}
        >
          Back to role selection
        </button>
      </div>
    );
  }

  // ---- Employee view ----
  if (mode === "employee") {
    return (
      <div className="app-root">
        <h1>Employee Review & Feedback System</h1>
        <h2 className="section-title">Employee View</h2>

        <div className="page-content">
          <FeedbackPage/>
        </div>

        <button
          className="back-button"
          onClick={() => setMode("")}
        >
          Back to role selection
        </button>
      </div>
    );
  }

  return null;
}

export default App;