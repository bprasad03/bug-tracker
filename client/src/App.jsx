import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { BugDetails } from './pages/BugDetails.jsx';
import { BugList } from './pages/BugList.jsx';
import { CreateBug } from './pages/CreateBug.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { EditBug } from './pages/EditBug.jsx';
import { NotFound } from './pages/NotFound.jsx';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="bugs" element={<BugList />} />
        <Route path="bugs/new" element={<CreateBug />} />
        <Route path="bugs/:id" element={<BugDetails />} />
        <Route path="bugs/:id/edit" element={<EditBug />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
