import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Switch } from "./ui/switch";
import { useNotifications } from "./NotificationSystem";
import { tenantAPI, type TenantUser } from "../utils/tenant-api";
import {
  PlusIcon,
  EditIcon,
  TrashIcon,
  UserIcon,
  MailIcon,
  ShieldIcon,
  CheckCircleIcon,
  XCircleIcon,
  RefreshCwIcon,
  SearchIcon,
  FilterIcon,
  LoaderIcon
} from "lucide-react";

interface UserManagementProps {
  tenantId: string;
  currentUserId?: string;
}

export function UserManagement({ tenantId, currentUserId }: UserManagementProps) {
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<TenantUser | null>(null);
  
  const [newUser, setNewUser] = useState({
    userId: '',
    name: '',
    email: '',
    role: 'cashier' as 'owner' | 'admin' | 'manager' | 'cashier' | 'stock',
    permissions: [] as string[],
    isActive: true
  });

  const { addNotification } = useNotifications();

  // Load users from API
  const loadUsers = async () => {
    try {
      setIsLoading(true);
      console.log('Loading users for tenant:', tenantId);
      
      const response = await tenantAPI.getTenantUsers(tenantId);
      
      if (response.success && response.data) {
        setUsers(response.data);
        addNotification({
          type: 'success',
          title: 'Users Loaded',
          message: `${response.data.length} users synchronized`,
          duration: 3000
        });
      } else {
        throw new Error(response.error || 'Failed to load users');
      }
    } catch (error) {
      console.error('Error loading users:', error);
      addNotification({
        type: 'error',
        title: 'Loading Failed',
        message: 'Unable to load users. Please try again.',
        duration: 5000
      });
      // Set empty array instead of dummy data
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Create new user
  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.userId) {
      addNotification({
        type: 'error',
        title: 'Invalid Input',
        message: 'Please fill in all required fields',
        duration: 4000
      });
      return;
    }

    try {
      console.log('Creating user:', newUser);
      
      const response = await tenantAPI.createTenantUser(tenantId, {
        ...newUser,
        lastLogin: new Date().toISOString(),
        permissions: getDefaultPermissions(newUser.role)
      });
      
      if (response.success && response.data) {
        await loadUsers(); // Reload users from server
        setShowAddDialog(false);
        resetNewUser();
        
        addNotification({
          type: 'success',
          title: 'User Created',
          message: `${newUser.name} has been added successfully`,
          duration: 4000
        });
      } else {
        throw new Error(response.error || 'Failed to create user');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      addNotification({
        type: 'error',
        title: 'Creation Failed',
        message: 'Unable to create user. Please try again.',
        duration: 5000
      });
    }
  };

  // Update user
  const handleUpdateUser = async () => {
    if (!editingUser) return;

    try {
      console.log('Updating user:', editingUser.id);
      
      const response = await tenantAPI.updateTenantUser(tenantId, editingUser.id, {
        name: editingUser.name,
        email: editingUser.email,
        role: editingUser.role,
        permissions: editingUser.permissions,
        isActive: editingUser.isActive
      });
      
      if (response.success && response.data) {
        await loadUsers(); // Reload users from server
        setEditingUser(null);
        
        addNotification({
          type: 'success',
          title: 'User Updated',
          message: `Changes to ${editingUser.name} have been saved`,
          duration: 4000
        });
      } else {
        throw new Error(response.error || 'Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Unable to save changes. Please try again.',
        duration: 5000
      });
    }
  };

  // Delete user
  const handleDeleteUser = async (userId: string, userName: string) => {
    if (userId === currentUserId) {
      addNotification({
        type: 'error',
        title: 'Cannot Delete',
        message: 'You cannot delete your own account',
        duration: 4000
      });
      return;
    }

    if (!confirm(`Are you sure you want to delete ${userName}? This action cannot be undone.`)) {
      return;
    }

    try {
      console.log('Deleting user:', userId);
      
      const response = await tenantAPI.deleteTenantUser(tenantId, userId);
      
      if (response.success) {
        await loadUsers(); // Reload users from server
        
        addNotification({
          type: 'success',
          title: 'User Deleted',
          message: `${userName} has been removed`,
          duration: 4000
        });
      } else {
        throw new Error(response.error || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      addNotification({
        type: 'error',
        title: 'Deletion Failed',
        message: 'Unable to delete user. Please try again.',
        duration: 5000
      });
    }
  };

  // Toggle user status
  const handleToggleUserStatus = async (user: TenantUser) => {
    if (user.id === currentUserId) {
      addNotification({
        type: 'error',
        title: 'Cannot Modify',
        message: 'You cannot deactivate your own account',
        duration: 4000
      });
      return;
    }

    try {
      const response = await tenantAPI.updateTenantUser(tenantId, user.id, {
        isActive: !user.isActive
      });
      
      if (response.success) {
        await loadUsers(); // Reload users from server
        
        addNotification({
          type: 'success',
          title: 'Status Updated',
          message: `${user.name} is now ${!user.isActive ? 'active' : 'inactive'}`,
          duration: 3000
        });
      } else {
        throw new Error(response.error || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error toggling user status:', error);
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Unable to update user status',
        duration: 5000
      });
    }
  };

  // Get default permissions based on role
  const getDefaultPermissions = (role: string): string[] => {
    switch (role) {
      case 'owner':
        return ['full_access', 'tenant_management', 'user_management', 'reporting', 'analytics', 'inventory_management', 'pos_access'];
      case 'admin':
        return ['user_management', 'reporting', 'analytics', 'inventory_management', 'pos_access', 'system_configuration'];
      case 'manager':
        return ['user_management', 'reporting', 'inventory_management', 'pos_access', 'transaction_processing'];
      case 'cashier':
        return ['pos_access', 'transaction_processing'];
      case 'stock':
        return ['inventory_management', 'stock_control'];
      default:
        return [];
    }
  };

  // Reset new user form
  const resetNewUser = () => {
    setNewUser({
      userId: '',
      name: '',
      email: '',
      role: 'cashier',
      permissions: [],
      isActive: true
    });
  };

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchTerm || 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && user.isActive) ||
      (statusFilter === 'inactive' && !user.isActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Load users on mount
  useEffect(() => {
    if (tenantId) {
      loadUsers();
    }
  }, [tenantId]);

  if (isLoading && users.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoaderIcon className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="ml-3 text-gray-600">Loading users...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">User Management</h2>
          <p className="text-sm text-gray-600">Manage user accounts and permissions</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={loadUsers} variant="outline" size="sm">
            <RefreshCwIcon className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowAddDialog(true)} className="bg-blue-600 hover:bg-blue-700 text-white">
            <PlusIcon className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold">{users.length}</p>
              </div>
              <UserIcon className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {users.filter(u => u.isActive).length}
                </p>
              </div>
              <CheckCircleIcon className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Inactive</p>
                <p className="text-2xl font-bold text-gray-600">
                  {users.filter(u => !u.isActive).length}
                </p>
              </div>
              <XCircleIcon className="w-8 h-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Managers</p>
                <p className="text-2xl font-bold text-purple-600">
                  {users.filter(u => u.role === 'manager' || u.role === 'admin').length}
                </p>
              </div>
              <ShieldIcon className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="lg:w-48 h-10">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="owner">Owner</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
                <SelectItem value="cashier">Cashier</SelectItem>
                <SelectItem value="stock">Stock</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="lg:w-48 h-10">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="border shadow-sm">
        <CardHeader className="bg-gray-50 dark:bg-gray-800">
          <CardTitle>Users ({filteredUsers.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-gray-600">
              <UserIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p>No users found</p>
              {users.length === 0 && (
                <p className="text-sm mt-2">Click "Add User" to create your first user</p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50 dark:bg-gray-800">
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Sales This Month</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                            <UserIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">{user.name}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={user.isActive}
                            onCheckedChange={() => handleToggleUserStatus(user)}
                            disabled={user.id === currentUserId}
                          />
                          <span className={user.isActive ? 'text-green-600' : 'text-gray-600'}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {new Date(user.lastLogin).toLocaleDateString()} {new Date(user.lastLogin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                      <TableCell>
                        {user.salesThisMonth ? (
                          <span className="font-semibold text-green-600">
                            R{user.salesThisMonth.toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingUser(user)}
                            className="hover:bg-blue-50"
                          >
                            <EditIcon className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteUser(user.id, user.name)}
                            disabled={user.id === currentUserId}
                            className="text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add User Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new user account for your tenant
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="userId">User ID *</Label>
              <Input
                id="userId"
                placeholder="unique_user_id"
                value={newUser.userId}
                onChange={(e) => setNewUser({ ...newUser, userId: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                placeholder="John Doe"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="role">Role *</Label>
              <Select value={newUser.role} onValueChange={(value: any) => setNewUser({ ...newUser, role: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cashier">Cashier</SelectItem>
                  <SelectItem value="stock">Stock Manager</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="owner">Owner</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { setShowAddDialog(false); resetNewUser(); }}>
              Cancel
            </Button>
            <Button onClick={handleCreateUser} className="bg-blue-600 hover:bg-blue-700 text-white">
              Create User
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={editingUser !== null} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user information and permissions
            </DialogDescription>
          </DialogHeader>
          {editingUser && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Full Name</Label>
                <Input
                  id="edit-name"
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-role">Role</Label>
                <Select 
                  value={editingUser.role} 
                  onValueChange={(value: any) => setEditingUser({ 
                    ...editingUser, 
                    role: value,
                    permissions: getDefaultPermissions(value)
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cashier">Cashier</SelectItem>
                    <SelectItem value="stock">Stock Manager</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="owner">Owner</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <div className="flex items-center gap-2 pt-2">
                  <Switch
                    checked={editingUser.isActive}
                    onCheckedChange={(checked) => setEditingUser({ ...editingUser, isActive: checked })}
                  />
                  <span>{editingUser.isActive ? 'Active' : 'Inactive'}</span>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateUser} className="bg-blue-600 hover:bg-blue-700 text-white">
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
