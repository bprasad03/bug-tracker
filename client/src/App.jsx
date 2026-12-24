import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { GuestsOnly, RequireLogin, RequirePermission } from './components/RouteGuards.jsx';
import { BugDetails } from './pages/BugDetails.jsx';
import { BugList } from './pages/BugList.jsx';
import { CreateBug } from './pages/CreateBug.jsx';
import { CreateProject } from './pages/CreateProject.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { EditBug } from './pages/EditBug.jsx';
import { EditProject } from './pages/EditProject.jsx';
import { Login } from './pages/Login.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { ProjectDetails } from './pages/ProjectDetails.jsx';
import { Projects } from './pages/Projects.jsx';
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
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectDetails />} />
          <Route element={<RequirePermission allow={canReportBugs} />}>
            <Route path="bugs/new" element={<CreateBug />} />
          </Route>
          <Route element={<RequirePermission allow={isAdmin} />}>
            <Route path="bugs/:id/edit" element={<EditBug />} />
            <Route path="projects/new" element={<CreateProject />} />
            <Route path="projects/:id/edit" element={<EditProject />} />
            <Route path="users" element={<Users />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
