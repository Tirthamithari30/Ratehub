import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/common/Sidebar';
import { AddStoreModal } from '../components/modals/AddStoreModal';
import { AddUserModal } from '../components/modals/AddUserModal';

export const DashboardLayout = () => {
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const navigate = useNavigate();

  const handleStoreCreated = (store) => {
    navigate('/admin/stores');
    window.dispatchEvent(new CustomEvent('ratehub:store_created', { detail: store }));
  };

  const handleUserCreated = (user) => {
    navigate('/admin/users');
    window.dispatchEvent(new CustomEvent('ratehub:user_created', { detail: user }));
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        onAddStoreClick={() => setIsAddStoreOpen(true)}
        onAddUserClick={() => setIsAddUserOpen(true)}
      />

      <main className="dashboard-main">
        <div className="dashboard-content">
          <Outlet />
        </div>
      </main>

      <AddStoreModal
        isOpen={isAddStoreOpen}
        onClose={() => setIsAddStoreOpen(false)}
        onSuccess={handleStoreCreated}
      />

      <AddUserModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onSuccess={handleUserCreated}
      />
    </div>
  );
};
