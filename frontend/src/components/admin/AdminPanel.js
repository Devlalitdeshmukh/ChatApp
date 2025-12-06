import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setUsers, addUser, updateUser, removeUser } from '../../reducers/userReducer';
import { userAPI } from '../../services/api';
import './AdminPanel.css';

const AdminPanel = () => {
  const dispatch = useDispatch();
  const { users, loading } = useSelector(state => state.user);
  
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'user',
    status: 'active',
    phone: ''
  });
  
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await userAPI.getAllUsers();
        dispatch(setUsers(res.data.data));
      } catch (err) {
        console.error('Error loading users:', err);
      }
    };
    
    loadUsers();
  }, [dispatch]);

  const handleInputChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      phone: user.phone || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await userAPI.deleteUser(id);
        dispatch(removeUser(id));
      } catch (err) {
        alert('Error deleting user');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    try {
      if (editingUser) {
        // Update existing user
        const res = await userAPI.updateUser(editingUser._id, formData);
        dispatch(updateUser(res.data.data));
        setEditingUser(null);
      } else {
        // Create new user
        const res = await userAPI.register(formData);
        dispatch(addUser(res.data.data));
      }
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        role: 'user',
        status: 'active',
        phone: ''
      });
      setShowForm(false);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Operation failed';
      setErrors({ general: errorMsg });
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      role: 'user',
      status: 'active',
      phone: ''
    });
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h2>User Management</h2>
        <button 
          className="btn btn-primary" 
          onClick={() => setShowForm(true)}
        >
          Add User
        </button>
      </div>

      {showForm && (
        <div className="admin-form-overlay">
          <div className="admin-form">
            <h3>{editingUser ? 'Edit User' : 'Add User'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
                {errors.name && <span className="error">{errors.name}</span>}
              </div>
              
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
                {errors.email && <span className="error">{errors.email}</span>}
              </div>
              
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
                {errors.phone && <span className="error">{errors.phone}</span>}
              </div>
              
              <div className="form-group">
                <label>Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              
              {errors.general && <div className="error general-error">{errors.general}</div>}
              
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingUser ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="users-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`badge badge-${user.role}`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span className={`badge badge-${user.status}`}>
                    {user.status}
                  </span>
                </td>
                <td>{user.phone || '-'}</td>
                <td>
                  <button 
                    className="btn btn-sm btn-warning"
                    onClick={() => handleEdit(user)}
                  >
                    Edit
                  </button>
                  <button 
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(user._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {loading && <div className="loading">Loading...</div>}
        {users.length === 0 && !loading && (
          <div className="no-users">No users found</div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;