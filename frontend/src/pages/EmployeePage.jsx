import {useEffect,useState} from "react";

//page for managing employees (add+list)
function EmployeePage() {
  const [employees,setEmployees]=useState([]);
  const [name,setName]=useState("");
  const [role,setRole]=useState("");
  const [department,setDepartment]=useState("");
  const [error,setError]=useState("");

  //simple list of departments for dropdown
  const departmentsList = ["Engineering","Product","Marketing"];

  // loads all employees
  useEffect(()=>{
    fetch("http://localhost:5000/api/employees")
      .then((res)=>res.json())
      .then((data)=>{
        setEmployees(data);
      })
      .catch(() => {
        setError("Couldn't load employees");
      });
  }, []);

  //handle the "add employee" form submit
  function handle(e) {
    e.preventDefault();
    if (!name||!department||!role) {
      setError("All fields are required");
      return;
    }
    const body = {
      name:name,
      role:role,
      department:department,
    };
    fetch("http://localhost:5000/api/employees",{
      method:"POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(body),
    })
      .then((res)=>res.json())
      .then((newEmp)=>{
        //add new employee to the local list
        setEmployees((prev) => [...prev, newEmp]);
        setName("");
        setRole("");
        setDepartment("");
        setError("");
      })
      .catch(() => {
        setError("Failed to add employee.");
      });
  }

  return (
    <div className="employees-page">
      <h2>Manage Employees</h2>
      <p className="page-description">
        Add new employees and view the current employee list
      </p>
      <form onSubmit={handle} className="employee-form">
        <h3>Add Employee</h3>
        <div className="form-row">
          <label>
            Name:&nbsp;
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter employee name"
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            Role:&nbsp;
            <input
              value={role}
              onChange={(e)=>setRole(e.target.value)}
              placeholder="Enter role"
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            Department:&nbsp;
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              <option value="">Select department</option>
              {departmentsList.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="submit">Add Employee</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3>Employee List</h3>
      {employees.length===0 && <p>No employees added yet</p>}
      <ul className="employee-list">
        {employees.map((emp) => (
          <li key={emp.id} className="employee-list-item">
            {emp.id}. {emp.name} – {emp.role} ({emp.department})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default EmployeePage;