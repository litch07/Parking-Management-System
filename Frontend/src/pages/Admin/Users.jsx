import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../components/ui/Toast';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [editingUser, setEditingUser] = useState(null); // { user, type: 'role' | 'status' }
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addToast } = useToast();
  const { user: currentUser } = useAuth();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await adminService.getUsers(roleFilter);
      setUsers(data);
    } catch (error) {
      console.error(error);
      addToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleOpenRoleModal = (u) => {
    setEditingUser({ user: u, type: 'role' });
    setSelectedRole(u.role);
  };

  const handleOpenStatusModal = (u) => {
    setEditingUser({ user: u, type: 'status' });
    setSelectedStatus(u.status);
  };

  const handleUpdateRole = async () => {
    if (!editingUser) return;
    try {
      setIsSubmitting(true);
      await adminService.updateUserRole(editingUser.user.user_id, selectedRole);
      addToast('Role updated successfully', 'success');
      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to update role';
      addToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!editingUser) return;
    try {
      setIsSubmitting(true);
      await adminService.updateUserStatus(editingUser.user.user_id, selectedStatus);
      addToast('Status updated successfully', 'success');
      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      console.error(error);
      addToast('Failed to update status', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = users.filter(u => {
    if (statusFilter && u.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-ink">User Management</h1>
          <p className="text-brand-silver mt-1">Manage system users, roles, and access.</p>
        </div>
      </div>

      <div className="flex gap-4 items-center bg-white p-4 rounded-lg border border-brand-silver/20 shadow-sm">
        <div className="flex flex-col w-48">
          <label className="text-xs font-semibold text-brand-silver uppercase mb-1">Role Filter</label>
          <select 
            className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="staff">Staff</option>
            <option value="visitor">Visitor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="flex flex-col w-48">
          <label className="text-xs font-semibold text-brand-silver uppercase mb-1">Status Filter</label>
          <select 
            className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="banned">Banned</option>
            <option value="restricted">Restricted</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-brand-silver/20 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48">
             <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-brand-silver">
                    No users found matching filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((u) => (
                  <TableRow key={u.user_id}>
                    <TableCell>
                      <div className="font-medium text-brand-ink">{u.first_name} {u.last_name}</div>
                      <div className="text-xs text-brand-silver">ID: {u.user_id}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-brand-ink">{u.email}</div>
                      {u.phone && <div className="text-xs text-brand-silver">{u.phone}</div>}
                    </TableCell>
                    <TableCell>
                      <Badge variant="neutral" className="uppercase text-xs">{u.role}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.status === 'active' ? 'success' : 'danger'}>
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleOpenRoleModal(u)}
                        >
                          Change Role
                        </Button>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleOpenStatusModal(u)}
                        >
                          Change Status
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Role Modal */}
      <Modal
        isOpen={editingUser !== null && editingUser.type === 'role'}
        onClose={() => setEditingUser(null)}
        title={`Change Role: ${editingUser?.user?.first_name}`}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-brand-ink mb-1">Select Role</label>
            <select
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
              <option value="staff">Staff</option>
              <option value="visitor">Visitor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {editingUser?.user?.user_id === currentUser?.user_id && selectedRole !== 'admin' && (
            <div className="p-3 bg-status-danger/10 text-status-danger rounded-md text-sm border border-status-danger/20">
              Warning: You are about to demote yourself. If you are the only admin, this will be blocked.
            </div>
          )}
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setEditingUser(null)}>Cancel</Button>
            <Button onClick={handleUpdateRole} isLoading={isSubmitting}>Save Role</Button>
          </div>
        </div>
      </Modal>

      {/* Status Modal */}
      <Modal
        isOpen={editingUser !== null && editingUser.type === 'status'}
        onClose={() => setEditingUser(null)}
        title={`Change Status: ${editingUser?.user?.first_name}`}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-brand-ink mb-1">Select Status</label>
            <select
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="active">Active</option>
              <option value="banned">Banned (Cannot log in)</option>
              <option value="restricted">Restricted (Limited actions)</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setEditingUser(null)}>Cancel</Button>
            <Button onClick={handleUpdateStatus} isLoading={isSubmitting}>Save Status</Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default AdminUsers;
