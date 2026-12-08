import React, { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  Bell, Building2, Bus, CalendarDays, ChevronDown, ChevronLeft, ChevronRight,
  CircleDollarSign, LayoutDashboard, LogOut, Menu, Megaphone, Search,
  Settings, Users, GraduationCap, BriefcaseBusiness, UserCog, Plus, X
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell
} from "recharts";
import api from "./api";

const palette = ["#1d3557", "#4f6b91", "#6e9fba", "#91b7c9", "#b5ccd7"];

function getSession() {
  try { return JSON.parse(localStorage.getItem("sdbce_session")); } catch { return null; }
}

function currentAcademicSession() {
  const now = new Date();
  const startYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return `${startYear}–${String(startYear + 1).slice(-2)}`;
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("sdbce_session", JSON.stringify(data.data));
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="college-mark">S</div>
        <div>
          <p className="brand-eyebrow">College Management System</p>
          <h1>Sushila Devi Bansal College of Engineering</h1>
          <p>Academic operations and student services portal</p>
        </div>
      </section>
      <section className="login-panel">
        <form className="login-card" onSubmit={submit}>
          <div className="login-heading">
            <p>Authorized access</p>
            <h2>Sign in to your account</h2>
          </div>
          {location.state?.registered && <div className="alert success">Your account is ready. Sign in with your new credentials.</div>}
          {error && <div className="alert error">{error}</div>}
          <label>Email or username
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="name@sdbce.edu" required />
          </label>
          <label>Password
            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" required />
          </label>
          <button className="primary-button" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
          <button type="button" className="text-button" onClick={() => alert("Please contact the college administrator to reset your password.")}>Forgot password?</button>
          <p className="auth-switch">New student? <Link to="/signup">Create an account</Link></p>
        </form>
      </section>
    </main>
  );
}

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ enrollmentNumber: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/register", {
        enrollmentNumber: form.enrollmentNumber,
        email: form.email,
        password: form.password
      });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(err.message || "Unable to create your account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="college-mark">S</div>
        <div>
          <p className="brand-eyebrow">Student access</p>
          <h1>Sushila Devi Bansal College of Engineering</h1>
          <p>Create a secure account for the college portal</p>
        </div>
      </section>
      <section className="login-panel">
        <form className="login-card signup-card" onSubmit={submit}>
          <div className="login-heading">
            <p>Student registration</p>
            <h2>Create your account</h2>
          </div>
          <p className="signup-help">Use the enrollment number and email address already registered with the college.</p>
          {error && <div className="alert error" role="alert">{error}</div>}
          <label>Enrollment number
            <input autoComplete="off" value={form.enrollmentNumber} onChange={e => setForm({ ...form, enrollmentNumber: e.target.value })} placeholder="e.g. SDBCE-2026-CSE-001" required />
          </label>
          <label>College-registered email
            <input type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="name@sdbce.edu" required />
          </label>
          <label>Password
            <input type="password" autoComplete="new-password" minLength="8" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" required />
          </label>
          <label>Confirm password
            <input type="password" autoComplete="new-password" minLength="8" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Re-enter your password" required />
          </label>
          <button className="primary-button" type="submit" disabled={loading}>{loading ? "Creating account..." : "Create student account"}</button>
          <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
        </form>
      </section>
    </main>
  );
}

function Protected({ children }) {
  const session = getSession();
  return session?.token ? children : <Navigate to="/login" replace />;
}

const configs = {
  students: {
    title: "Student Records", endpoint: "/students",
    fields: [
      ["fullName", "Full name"], ["enrollmentNumber", "Enrollment number"], ["admissionNumber", "Admission number"],
      ["department", "Department"], ["course", "Course / branch"], ["semester", "Semester"],
      ["academicSession", "Academic session"], ["gender", "Gender"], ["mobile", "Mobile"],
      ["email", "Email"], ["fatherName", "Father's name"], ["motherName", "Mother's name"],
      ["status", "Status"]
    ],
    columns: ["fullName", "enrollmentNumber", "department", "semester", "status"]
  },
  staff: {
    title: "Faculty & Staff", endpoint: "/staff",
    fields: [
      ["employeeId", "Employee ID"], ["fullName", "Full name"], ["designation", "Designation"],
      ["department", "Department"], ["category", "Category"], ["qualification", "Qualification"],
      ["specialization", "Specialization"], ["email", "Email"], ["contactNumber", "Contact"],
      ["employmentType", "Employment type"], ["employmentStatus", "Status"]
    ],
    columns: ["employeeId", "fullName", "designation", "department", "employmentStatus"]
  },
  departments: {
    title: "Departments", endpoint: "/departments",
    fields: [["name", "Department name"], ["code", "Department code"], ["hod", "Head of department"], ["status", "Status"]],
    columns: ["code", "name", "hod", "status"]
  },
  fees: {
    title: "Student Fees", endpoint: "/fees",
    fields: [
      ["enrollmentNumber", "Enrollment number"], ["semester", "Semester"],
      ["academicSession", "Academic session"], ["tuitionFee", "Tuition fee"], ["examinationFee", "Examination fee"],
      ["developmentFee", "Development fee"], ["busFee", "Bus fee"], ["otherCharges", "Other charges"], ["scholarship", "Scholarship"]
    ],
    columns: ["enrollmentNumber", "department", "semester", "totalFee", "amountPaid", "remainingBalance", "status"]
  },
  buses: {
    title: "Buses", endpoint: "/buses",
    fields: [["busNumber", "Bus number"], ["registrationNumber", "Registration number"], ["capacity", "Capacity"], ["driverName", "Driver name"], ["driverContact", "Driver contact"], ["availabilityStatus", "Availability"]],
    columns: ["busNumber", "registrationNumber", "capacity", "driverName", "availabilityStatus"]
  },
  routes: {
    title: "Bus Routes", endpoint: "/routes",
    fields: [["routeName", "Route name"], ["pickupPoints", "Pickup points (comma separated)"], ["dropPoints", "Drop points (comma separated)"]],
    columns: ["routeName", "pickupPoints", "dropPoints"]
  },
  calendar: {
    title: "Academic Calendar", endpoint: "/calendar",
    fields: [["title", "Title"], ["type", "Category"], ["startDate", "Start date"], ["endDate", "End date"], ["academicSession", "Academic session"], ["department", "Department"], ["semester", "Semester"], ["description", "Description"]],
    columns: ["title", "type", "startDate", "endDate", "department"]
  },
  events: {
    title: "Events & Activities", endpoint: "/events",
    fields: [["title", "Event title"], ["description", "Description"], ["category", "Category"], ["eventDate", "Event date"], ["startTime", "Start time"], ["endTime", "End time"], ["venue", "Venue"], ["organizedBy", "Organized by"], ["status", "Status"]],
    columns: ["title", "category", "eventDate", "venue", "status"]
  },
  announcements: {
    title: "Announcements", endpoint: "/announcements",
    fields: [["title", "Title"], ["content", "Content"], ["audience", "Audience"], ["active", "Active"]],
    columns: ["title", "audience", "active", "createdAt"]
  }
};

function GenericModule({ moduleKey }) {
  const config = configs[moduleKey];
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [paymentFor, setPaymentFor] = useState(null);
  const [payments, setPayments] = useState([]);
  const [paymentForm, setPaymentForm] = useState({ amount: "", paymentMode: "Cash", remarks: "" });
  const role = getSession()?.user?.role;
  const admin = ["Super Admin", "College Admin"].includes(role);
  const canManage = admin ||
    (moduleKey === "fees" && role === "Accounts Department") ||
    (["buses", "routes"].includes(moduleKey) && role === "Transport Department");

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get(config.endpoint, { params: { search, limit: 100 } });
      setItems(data.data || []);
    } catch (err) { setToast(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [moduleKey]);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [search]);

  function showForm(item = null) {
    setEditing(item);
    setForm(item ? { ...item } : Object.fromEntries(config.fields.map(([key]) => [key, key === "status" ? "Active" : ""])));
    setOpen(true);
  }
  async function save(e) {
    e.preventDefault();
    const payload = { ...form };
    ["pickupPoints", "dropPoints"].forEach(key => {
      if (typeof payload[key] === "string") payload[key] = payload[key].split(",").map(v => v.trim()).filter(Boolean);
    });
    ["tuitionFee", "examinationFee", "developmentFee", "busFee", "otherCharges", "scholarship", "capacity"].forEach(key => {
      if (payload[key] !== undefined && payload[key] !== "") payload[key] = Number(payload[key]);
    });
    try {
      if (editing?._id) await api.put(`${config.endpoint}/${editing._id}`, payload);
      else await api.post(config.endpoint, payload);
      setOpen(false);
      setToast(editing ? "Record updated successfully" : "Record created successfully");
      await load();
    } catch (err) { setToast(err.message); }
  }
  async function remove(item) {
    if (!window.confirm("Delete this record? This action cannot be undone.")) return;
    try {
      await api.delete(`${config.endpoint}/${item._id}`);
      setToast("Record deleted successfully");
      await load();
    } catch (err) { setToast(err.message); }
  }
  async function openPayments(item) {
    setPaymentFor(item);
    setPaymentForm({ amount: "", paymentMode: "Cash", remarks: "" });
    try {
      const { data } = await api.get(`/fees/payment-records/${item._id}`);
      setPayments(data.data || []);
    } catch (err) {
      setToast(err.message);
      setPayments([]);
    }
  }
  async function recordPayment(e) {
    e.preventDefault();
    try {
      await api.post("/fees/payments", { studentFeeId: paymentFor._id, ...paymentForm });
      setToast("Payment recorded and receipt generated");
      await load();
      const [feeResponse, paymentResponse] = await Promise.all([
        api.get(`${config.endpoint}/${paymentFor._id}`),
        api.get(`/fees/payment-records/${paymentFor._id}`)
      ]);
      setPaymentFor(feeResponse.data.data);
      setPayments(paymentResponse.data.data || []);
      setPaymentForm({ amount: "", paymentMode: "Cash", remarks: "" });
    } catch (err) { setToast(err.message); }
  }
  async function registerEvent(item) {
    try {
      const { data } = await api.post(`/events/${item._id}/register`);
      setToast(data.message || "Event registration completed");
    } catch (err) { setToast(err.message); }
  }

  function display(column, value) {
    if (Array.isArray(value)) return value.join(", ");
    if (column === "active") return value ? "Active" : "Inactive";
    if (column === "totalFee" || column === "amountPaid" || column === "remainingBalance") return `₹${Number(value || 0).toLocaleString("en-IN")}`;
    if (column.toLowerCase().includes("date") || (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value))) {
      const date = new Date(value);
      if (!isNaN(date)) return date.toLocaleDateString("en-IN");
    }
    if (value === undefined || value === null || value === "") return "—";
    return String(value);
  }

  return (
    <div className="page">
      {toast && <div className="toast" onClick={() => setToast("")}>{toast}<X size={16} /></div>}
      <div className="page-heading">
        <div><p className="breadcrumb">Academic Administration / {config.title}</p><h1>{config.title}</h1></div>
        {canManage && <button className="primary-button compact" onClick={() => showForm()}><Plus size={17} /> Add record</button>}
      </div>
      <div className="table-toolbar">
        <div className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${config.title.toLowerCase()}...`} /></div>
        <span>{items.length} records</span>
      </div>
      <div className="table-card">
        {loading ? <div className="empty-state">Loading records...</div> : items.length === 0 ? <div className="empty-state">No records found</div> : (
          <div className="table-scroll"><table>
            <thead><tr>{config.columns.map(column => <th key={column}>{column.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase())}</th>)}<th>Actions</th></tr></thead>
            <tbody>{items.map(item => (
              <tr key={item._id}>
                {config.columns.map(column => <td key={column}>{display(column, item[column])}</td>)}
                <td><div className="row-actions">
                  {canManage && <><button onClick={() => showForm(item)}>Edit</button><button className="danger" onClick={() => remove(item)}>Delete</button></>}
                  {moduleKey === "fees" && canManage && <button onClick={() => openPayments(item)}>Payments</button>}
                  {moduleKey === "events" && role === "Student" && <button onClick={() => registerEvent(item)}>Register</button>}
                </div></td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </div>
      {open && (
        <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setOpen(false)}>
          <form className="modal" onSubmit={save}>
            <div className="modal-header"><div><p>{editing ? "Update" : "Create"} record</p><h2>{config.title}</h2></div><button type="button" onClick={() => setOpen(false)}><X size={20} /></button></div>
            <div className="form-grid">
              {config.fields.map(([key, label]) => (
                <label key={key}>{label}
                  {key.toLowerCase().includes("description") || key === "content" ? <textarea value={form[key] ?? ""} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                  : key === "status" || key === "employmentStatus" || key === "availabilityStatus" ? (
                    <select value={form[key] ?? "Active"} onChange={e => setForm({ ...form, [key]: e.target.value })}>
                      {(key === "status" ? ["Active", "Graduated", "Suspended", "Inactive"] : ["Active", "Available", "Maintenance", "Unavailable"]).map(v => <option key={v}>{v}</option>)}
                    </select>
                  ) : key === "active" ? <select value={String(form[key] ?? true)} onChange={e => setForm({ ...form, [key]: e.target.value === "true" })}><option value="true">Active</option><option value="false">Inactive</option></select>
                  : <input type={key.toLowerCase().includes("date") ? "date" : /Fee|Charges|scholarship|Paid|capacity/i.test(key) ? "number" : key === "email" ? "email" : "text"} required={moduleKey === "students" && ["fullName", "enrollmentNumber", "department", "email"].includes(key)} value={Array.isArray(form[key]) ? form[key].join(", ") : (form[key] ?? "")} onChange={e => setForm({ ...form, [key]: e.target.value })} />}
                </label>
              ))}
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button" type="submit">{editing ? "Save changes" : "Create record"}</button></div>
          </form>
        </div>
      )}
      {paymentFor && (
        <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setPaymentFor(null)}>
          <div className="modal payment-modal">
            <div className="modal-header"><div><p>{paymentFor.enrollmentNumber}</p><h2>Payment history</h2></div><button type="button" onClick={() => setPaymentFor(null)}><X size={20} /></button></div>
            <div className="payment-history">
              {payments.length ? <table><thead><tr><th>Receipt</th><th>Amount</th><th>Mode</th><th>Date</th></tr></thead><tbody>
                {payments.map(payment => <tr key={payment._id}><td>{payment.receiptNumber}</td><td>{display("amountPaid", payment.amount)}</td><td>{payment.paymentMode}</td><td>{display("createdAt", payment.createdAt)}</td></tr>)}
              </tbody></table> : <p className="muted">No payments have been recorded for this fee account.</p>}
            </div>
            {paymentFor.remainingBalance > 0 && <form className="payment-form" onSubmit={recordPayment}>
              <h3>Record a payment <span>Balance ₹{Number(paymentFor.remainingBalance).toLocaleString("en-IN")}</span></h3>
              <div className="form-grid">
                <label>Amount<input type="number" min="1" max={paymentFor.remainingBalance} step="0.01" value={paymentForm.amount} onChange={e => setPaymentForm({ ...paymentForm, amount: e.target.value })} required /></label>
                <label>Payment method<select value={paymentForm.paymentMode} onChange={e => setPaymentForm({ ...paymentForm, paymentMode: e.target.value })}><option>Cash</option><option>Cheque</option><option>UPI</option><option>Bank Transfer</option></select></label>
                <label>Remarks<input value={paymentForm.remarks} onChange={e => setPaymentForm({ ...paymentForm, remarks: e.target.value })} /></label>
              </div>
              <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setPaymentFor(null)}>Close</button><button className="primary-button" type="submit">Save payment</button></div>
            </form>}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={21} /></div><div><p>{label}</p><strong>{value}</strong></div></div>;
}

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get("/dashboard").then(r => setData(r.data.data)).catch(e => setError(e.message)); }, []);
  if (error) return <div className="page"><div className="alert error">{error}</div></div>;
  if (!data) return <div className="page"><div className="empty-state">Loading dashboard...</div></div>;
  const s = data.stats;
  const departmentData = data.departmentDistribution;
  const feeData = [
    { name: "Collected", value: data.feeDistribution.collected },
    { name: "Pending", value: data.feeDistribution.pending }
  ];
  return (
    <div className="page">
      <div className="page-heading"><div><p className="breadcrumb">Administration / Overview</p><h1>College Overview</h1></div><span className="session-chip">Academic Session {currentAcademicSession()}</span></div>
      <div className="stats-grid">
        <StatCard label="Active students" value={s.students} icon={GraduationCap} tone="blue" />
        <StatCard label="Teaching staff" value={s.faculty} icon={Users} tone="green" />
        <StatCard label="Departments" value={s.departments} icon={Building2} tone="violet" />
        <StatCard label="Fees collected" value={`₹${Number(s.collectedFees).toLocaleString("en-IN")}`} icon={CircleDollarSign} tone="amber" />
        <StatCard label="Pending fee accounts" value={`${s.pendingFees} (${`₹${Number(s.pendingFeeAmount).toLocaleString("en-IN")}`})`} icon={CircleDollarSign} tone="red" />
        <StatCard label="Buses & routes" value={`${s.buses} / ${s.routes}`} icon={Bus} tone="cyan" />
      </div>
      <div className="dashboard-grid">
        <section className="panel"><div className="panel-heading"><div><p>Enrollment</p><h2>Department distribution</h2></div></div><div className="chart">{departmentData.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={departmentData}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="students" fill="#1d3557" radius={[3,3,0,0]} /></BarChart></ResponsiveContainer> : <div className="chart-empty">No active student records yet</div>}</div></section>
        <section className="panel"><div className="panel-heading"><div><p>Fee collection</p><h2>Collection overview</h2></div></div><div className="chart pie-chart">{feeData.some(item => item.value > 0) ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={feeData} dataKey="value" innerRadius={58} outerRadius={82} paddingAngle={2}>{feeData.map((_, i) => <Cell key={i} fill={palette[i]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer> : <div className="chart-empty">No fee records yet</div>}</div></section>
        <section className="panel wide"><div className="panel-heading"><div><p>Admissions</p><h2>Recent student registrations</h2></div></div>
          <div className="compact-table"><table><thead><tr><th>Student</th><th>Enrollment</th><th>Department</th><th>Status</th></tr></thead><tbody>{data.recentStudents.map(s => <tr key={s._id}><td>{s.fullName}</td><td>{s.enrollmentNumber}</td><td>{s.department}</td><td><span className="status-chip">{s.status}</span></td></tr>)}</tbody></table></div>
        </section>
        <section className="panel"><div className="panel-heading"><div><p>Schedule</p><h2>Upcoming activities</h2></div></div><div className="activity-list">{data.upcomingEvents.map(e => <div className="activity" key={e._id}><div className="date-box"><strong>{new Date(e.eventDate).getDate()}</strong><span>{new Date(e.eventDate).toLocaleString("en-IN", { month: "short" })}</span></div><div><strong>{e.title}</strong><p>{e.venue || "College campus"}</p></div></div>)}</div></section>
      </div>
    </div>
  );
}

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({ name: "", email: "", role: "Student", password: "", active: true });
  const role = getSession()?.user?.role;
  const isSuperAdmin = role === "Super Admin";
  const roles = ["College Admin", "Student", "Faculty", "College Staff", "Accounts Department", "Transport Department", ...(isSuperAdmin ? ["Super Admin"] : [])];

  async function load() {
    try {
      const { data } = await api.get("/users");
      setUsers(data.data || []);
    } catch (err) { setToast(err.message); }
  }
  useEffect(() => { load(); }, []);
  function showForm(user = null) {
    setEditing(user);
    setForm(user
      ? { name: user.name, email: user.email, role: user.role, active: user.active, password: "" }
      : { name: "", email: "", role: "Student", password: "", active: true });
    setOpen(true);
  }
  async function save(e) {
    e.preventDefault();
    const payload = { name: form.name, email: form.email, role: form.role, active: form.active };
    if (!editing) payload.password = form.password;
    try {
      if (editing) await api.put(`/users/${editing._id || editing.id}`, payload);
      else await api.post("/users", payload);
      setOpen(false);
      setToast(editing ? "Account updated" : "Account created");
      await load();
    } catch (err) { setToast(err.message); }
  }
  const visibleUsers = users.filter(user => `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="page">
      {toast && <div className="toast" onClick={() => setToast("")}>{toast}<X size={16} /></div>}
      <div className="page-heading"><div><p className="breadcrumb">Administration / Access Control</p><h1>User Accounts</h1></div><button className="primary-button compact" onClick={() => showForm()}><Plus size={17} /> Add account</button></div>
      <div className="table-toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search accounts..." /></div><span>{visibleUsers.length} accounts</span></div>
      <div className="table-card"><div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody>
        {visibleUsers.map(user => <tr key={user._id || user.id}><td>{user.name}</td><td>{user.email}</td><td>{user.role}</td><td><span className={`status-chip ${user.active ? "" : "inactive"}`}>{user.active ? "Active" : "Inactive"}</span></td><td>{new Date(user.createdAt).toLocaleDateString("en-IN")}</td><td><div className="row-actions">{(isSuperAdmin || user.role !== "Super Admin") && <button onClick={() => showForm(user)}>Edit</button>}</div></td></tr>)}
      </tbody></table>{visibleUsers.length === 0 && <div className="empty-state">No accounts found</div>}</div></div>
      {open && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setOpen(false)}><form className="modal account-modal" onSubmit={save}>
        <div className="modal-header"><div><p>{editing ? "Update" : "Create"} access</p><h2>{editing ? "Edit user account" : "Create user account"}</h2></div><button type="button" onClick={() => setOpen(false)}><X size={20} /></button></div>
        <div className="form-grid">
          <label>Full name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Email address<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Assigned role<select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>{roles.map(item => <option key={item}>{item}</option>)}</select></label>
          {!editing && <label>Temporary password<input type="password" minLength="8" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></label>}
          {editing && <label>Account status<select value={String(form.active)} onChange={e => setForm({ ...form, active: e.target.value === "true" })}><option value="true">Active</option><option value="false">Inactive</option></select></label>}
        </div>
        {!editing && <p className="form-note">Passwords are stored as bcrypt hashes. Share the temporary password securely and ask the user to change it after signing in.</p>}
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button" type="submit">{editing ? "Save changes" : "Create account"}</button></div>
      </form></div>}
    </div>
  );
}

function StudentDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get("/dashboard/student").then(r => setData(r.data.data)).catch(e => setError(e.message)); }, []);
  if (error) return <div className="page"><div className="alert error">{error}</div></div>;
  if (!data) return <div className="page"><div className="empty-state">Loading student dashboard...</div></div>;
  const s = data.student || {};
  const fee = data.fee || {};
  return (
    <div className="page">
      <div className="page-heading"><div><p className="breadcrumb">Student Portal / Overview</p><h1>Welcome, {s.fullName || "Student"}</h1></div><span className="session-chip">{s.academicSession || "2025–26"}</span></div>
      <div className="profile-banner"><div className="avatar">{(s.fullName || "ST").split(" ").map(v => v[0]).join("").slice(0,2)}</div><div><h2>{s.fullName}</h2><p>{s.enrollmentNumber} · {s.department}</p></div><div className="profile-meta"><span>Semester <strong>{s.semester}</strong></span><span>Course <strong>{s.course}</strong></span></div></div>
      <div className="stats-grid student-stats">
        <StatCard label="Fee status" value={fee.status || "No record"} icon={CircleDollarSign} tone="amber" />
        <StatCard label="Amount paid" value={`₹${Number(fee.amountPaid || 0).toLocaleString("en-IN")}`} icon={CircleDollarSign} tone="green" />
        <StatCard label="Balance" value={`₹${Number(fee.remainingBalance || 0).toLocaleString("en-IN")}`} icon={CircleDollarSign} tone="red" />
        <StatCard label="Upcoming events" value={data.events?.length || 0} icon={CalendarDays} tone="blue" />
      </div>
      <div className="dashboard-grid">
        <section className="panel wide"><div className="panel-heading"><div><p>Schedule</p><h2>Academic calendar</h2></div></div><div className="activity-list">{data.calendar.map(c => <div className="activity" key={c._id}><div className="date-box"><strong>{new Date(c.startDate).getDate()}</strong><span>{new Date(c.startDate).toLocaleString("en-IN", { month: "short" })}</span></div><div><strong>{c.title}</strong><p>{c.type} · {c.academicSession}</p></div></div>)}</div></section>
        <section className="panel"><div className="panel-heading"><div><p>Notice board</p><h2>Announcements</h2></div></div><div className="activity-list">{data.announcements.map(a => <div className="notice" key={a._id}><strong>{a.title}</strong><p>{a.content}</p></div>)}</div></section>
      </div>
    </div>
  );
}

function EmployeeDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get("/dashboard/employee").then(r => setData(r.data.data)).catch(e => setError(e.message)); }, []);
  if (error) return <div className="page"><div className="alert error">{error}</div></div>;
  if (!data) return <div className="page"><div className="empty-state">Loading your dashboard...</div></div>;
  const staff = data.staff;
  return (
    <div className="page">
      <div className="page-heading"><div><p className="breadcrumb">Staff Portal / Overview</p><h1>Welcome, {staff?.fullName || getSession()?.user?.name}</h1></div></div>
      <div className="profile-banner"><div className="avatar">{(staff?.fullName || "ST").split(" ").map(v => v[0]).join("").slice(0, 2)}</div><div><h2>{staff?.designation || getSession()?.user?.role}</h2><p>{staff?.employeeId || "Staff profile"} · {staff?.department || "College-wide"}</p></div></div>
      <div className="dashboard-grid">
        <section className="panel"><div className="panel-heading"><div><p>Schedule</p><h2>Upcoming academic activities</h2></div></div><div className="activity-list">{data.calendar.map(item => <div className="activity" key={item._id}><div className="date-box"><strong>{new Date(item.startDate).getDate()}</strong><span>{new Date(item.startDate).toLocaleString("en-IN", { month: "short" })}</span></div><div><strong>{item.title}</strong><p>{item.type} · {item.academicSession}</p></div></div>)}</div></section>
        <section className="panel"><div className="panel-heading"><div><p>Notice board</p><h2>Announcements</h2></div></div><div className="activity-list">{data.announcements.map(item => <div className="notice" key={item._id}><strong>{item.title}</strong><p>{item.content}</p></div>)}</div></section>
        <section className="panel wide"><div className="panel-heading"><div><p>Campus</p><h2>Upcoming events</h2></div></div><div className="activity-list">{data.events.map(item => <div className="activity" key={item._id}><div className="date-box"><strong>{new Date(item.eventDate).getDate()}</strong><span>{new Date(item.eventDate).toLocaleString("en-IN", { month: "short" })}</span></div><div><strong>{item.title}</strong><p>{item.venue || item.category}</p></div></div>)}</div></section>
      </div>
    </div>
  );
}

function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const role = session?.user?.role;
  const admin = ["Super Admin", "College Admin"].includes(role);
  const links = [
    { label: "Overview", path: "/dashboard", icon: LayoutDashboard, roles: "*" },
    { label: "Students", path: "/students", icon: GraduationCap, roles: "admin" },
    { label: "Faculty & Staff", path: "/staff", icon: BriefcaseBusiness, roles: "admin" },
    { label: "Departments", path: "/departments", icon: Building2, roles: "admin" },
    { label: "User Accounts", path: "/accounts", icon: UserCog, roles: "admin" },
    { label: "Fees", path: "/fees", icon: CircleDollarSign, roles: "admin,accounts" },
    { label: "Transport", path: "/buses", icon: Bus, roles: "admin,transport" },
    { label: "Bus Routes", path: "/routes", icon: Bus, roles: "admin,transport" },
    { label: "Academic Calendar", path: "/calendar", icon: CalendarDays, roles: "*" },
    { label: "Events", path: "/events", icon: Megaphone, roles: "*" },
    { label: "Announcements", path: "/announcements", icon: Megaphone, roles: "*" }
  ].filter(link => {
    if (link.roles === "*") return admin || ["Faculty", "College Staff", "Student", "Accounts Department", "Transport Department"].includes(role);
    if (link.roles.includes("admin") && admin) return true;
    if (link.roles.includes("accounts") && role === "Accounts Department") return true;
    if (link.roles.includes("transport") && role === "Transport Department") return true;
    return false;
  });

  function logout() {
    api.post("/auth/logout").catch(() => {});
    localStorage.removeItem("sdbce_session");
    navigate("/login");
  }

  return (
    <div className={`app-shell ${collapsed ? "collapsed" : ""} ${mobileNavOpen ? "mobile-nav-open" : ""}`}>
      {mobileNavOpen && <button className="sidebar-backdrop" aria-label="Close navigation menu" onClick={() => setMobileNavOpen(false)} />}
      <aside className="sidebar">
        <div className="sidebar-brand"><div className="mini-mark">S</div><div><strong>SDBCE</strong><span>ERP Portal</span></div><button className="mobile-nav-close" aria-label="Close navigation menu" onClick={() => setMobileNavOpen(false)}><X size={20} /></button></div>
        <nav>
          <p className="nav-label">Main menu</p>
          {links.map(link => {
            const Icon = link.icon;
            return <button key={link.path} className={location.pathname === link.path ? "active" : ""} onClick={() => { navigate(link.path); setMobileNavOpen(false); }} title={collapsed ? link.label : ""}><Icon size={19} /><span>{link.label}</span></button>;
          })}
        </nav>
        <button className="collapse-button" onClick={() => setCollapsed(v => !v)}>{collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /><span>Collapse</span></>}</button>
      </aside>
      <section className="main-shell">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open navigation menu" aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen(v => !v)}><Menu size={20} /></button>
          <div className="institution-title"><strong>Sushila Devi Bansal College of Engineering</strong><span>College Management System</span></div>
          <div className="topbar-actions"><button className="icon-button notification" title="View announcements" onClick={() => navigate("/announcements")}><Bell size={18} /></button><div className="user-menu"><div className="avatar small">{(session?.user?.name || "User").split(" ").map(v => v[0]).join("").slice(0,2)}</div><div><strong>{session?.user?.name}</strong><span>{role}</span></div><ChevronDown size={15} /></div><button className="icon-button" title="Log out" onClick={logout}><LogOut size={18} /></button></div>
        </header>
        <Routes>
          <Route path="/dashboard" element={admin ? <AdminDashboard /> : role === "Student" ? <StudentDashboard /> : <EmployeeDashboard />} />
          {admin && <Route path="/students" element={<GenericModule moduleKey="students" />} />}
          {admin && <Route path="/staff" element={<GenericModule moduleKey="staff" />} />}
          {admin && <Route path="/departments" element={<GenericModule moduleKey="departments" />} />}
          {admin && <Route path="/accounts" element={<UserManagement />} />}
          {(admin || role === "Accounts Department") && <Route path="/fees" element={<GenericModule moduleKey="fees" />} />}
          {(admin || role === "Transport Department") && <><Route path="/buses" element={<GenericModule moduleKey="buses" />} /><Route path="/routes" element={<GenericModule moduleKey="routes" />} /></>}
          {["Super Admin", "College Admin", "Faculty", "College Staff", "Student", "Accounts Department", "Transport Department"].includes(role) && <><Route path="/calendar" element={<GenericModule moduleKey="calendar" />} /><Route path="/events" element={<GenericModule moduleKey="events" />} /><Route path="/announcements" element={<GenericModule moduleKey="announcements" />} /></>}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </section>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/*" element={<Protected><Layout /></Protected>} />
    </Routes>
  );
}
