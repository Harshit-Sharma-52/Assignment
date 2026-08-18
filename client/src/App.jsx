import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { RequireAuth, RequireRole, RoleDashboardResolver } from "./components/RouteGuards.jsx";
import { Layout } from "./components/Layout.jsx";

import { Login } from "./pages/Login.jsx";
import { Register } from "./pages/Register.jsx";
import { AdminDashboard } from "./pages/AdminDashboard.jsx";
import { ManagerDashboard } from "./pages/ManagerDashboard.jsx";
import { EmployeeDashboard } from "./pages/EmployeeDashboard.jsx";
import { Employees } from "./pages/Employees.jsx";
import { LeaveRequests } from "./pages/LeaveRequests.jsx";
import { ApplyLeave } from "./pages/ApplyLeave.jsx";
import { Profile } from "./pages/Profile.jsx";

const AdminArea = () => (
  <RequireAuth>
    <RequireRole roles={["Admin"]}>
      <Layout />
    </RequireRole>
  </RequireAuth>
);
const ManagerArea = () => (
  <RequireAuth>
    <RequireRole roles={["Manager"]}>
      <Layout />
    </RequireRole>
  </RequireAuth>
);
const EmployeeArea = () => (
  <RequireAuth>
    <RequireRole roles={["Employee"]}>
      <Layout />
    </RequireRole>
  </RequireAuth>
);

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<RoleDashboardResolver />} />

        <Route path="/admin" element={<AdminArea />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="employees" element={<Employees />} />
          <Route path="leaves" element={<LeaveRequests mode="all" />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="/manager" element={<ManagerArea />}>
          <Route path="dashboard" element={<ManagerDashboard />} />
          <Route path="employees" element={<Employees />} />
          <Route path="leaves" element={<LeaveRequests mode="all" />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="/employee" element={<EmployeeArea />}>
          <Route path="dashboard" element={<EmployeeDashboard />} />
          <Route path="leaves" element={<LeaveRequests mode="own" />} />
          <Route path="leaves/new" element={<ApplyLeave />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<RoleDashboardResolver />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
