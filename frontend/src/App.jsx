// import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
// import Login from "./pages/Login";
// import Register from "./pages/Register";
// import Dashboard from "./pages/Dashboard";
// import Transactions from "./pages/Transactions";
// import Budgets from "./pages/Budgets";
// import Profile from "./pages/Profile";
// import ProtectedRoute from "./components/common/ProtectedRoute";

// function App() {
//   const token = localStorage.getItem("access_token");

//   return (
//     <BrowserRouter>
//       <Routes>
//         {/* public routes */}
//         <Route path="/login" element={<Login />} />
//         <Route path="/register" element={<Register />} />

//         {/* protected routes */}
//         <Route element={<ProtectedRoute />}>
//           <Route path="/dashboard" element={<Dashboard />} />
//           <Route path="/transactions" element={<Transactions />} />
//           <Route path="/budgets" element={<Budgets />} />
//           <Route path="/profile" element={<Profile />} />
//         </Route>

//         {/* default redirect */}
//         <Route
//           path="/"
//           element={
//             token ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
//           }
//         />
//       </Routes>
//     </BrowserRouter>
//   );
// }

// export default App;

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Budgets from "./pages/Budgets";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/common/ProtectedRoute";

function App() {
  const token = localStorage.getItem("access_token");

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/budgets" element={<Budgets />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<Admin />} />
        </Route>

        <Route
          path="/"
          element={
            token ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
