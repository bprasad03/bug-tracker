import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { GuestsOnly, RequireLogin, RequirePermission } from './components/RouteGuards.jsx';
import { BugDetails } from './pages/BugDetails.jsx';
import { BugList } from './pages/BugList.jsx';
import { CreateBug } from './pages/CreateBug.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { EditBug } from './pages/EditBug.jsx';
import { Login } from './pages/Login.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { Register } from './pages/Register.jsx';
import { Users } from './pages/Users.jsx';
import { canReportBugs, isAdmin } from './utils/permissions.js';

export function App() {
  return (
    <Routes>
      <Route element={<GuestsOnly />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
      </Route>
      <Route element={<RequireLogin />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="bugs" element={<BugList />} />
          <Route path="bugs/:id" element={<BugDetails />} />
          <Route element={<RequirePermission allow={canReportBugs} />}>
            <Route path="bugs/new" element={<CreateBug />} />
          </Route>
          <Route element={<RequirePermission allow={isAdmin} />}>
            <Route path="bugs/:id/edit" element={<EditBug />} />
            <Route path="users" element={<Users />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
