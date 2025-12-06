import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile } from '../../reducers/authReducer';
import { userAPI } from '../../services/api';
import './Profile.css';

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });
  
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      });
      setPreview(user.avatar || '');
    }
  }, [user]);

  const { name, email, phone } = formData;

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleAvatarChange = e => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      // Update profile data
      const res = await userAPI.updateProfile({ name, email, phone });
      dispatch(updateProfile(res.data.data));
      
      // Update avatar if selected
      if (avatar) {
        const formData = new FormData();
        formData.append('avatar', avatar);
        await userAPI.updateAvatar(formData);
      }
      
      alert('Profile updated successfully');
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Profile update failed';
      setErrors({ general: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2>Profile</h2>
        
        <div className="profile-avatar">
          <img 
            src={preview || user.avatar || '/default-avatar.png'} 
            alt="Profile" 
          />
          <label htmlFor="avatar-upload" className="avatar-upload-btn">
            Change Avatar
          </label>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            style={{ display: 'none' }}
          />
        </div>
        
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={name}
              onChange={onChange}
              required
            />
            {errors.name && <span className="error">{errors.name}</span>}
          </div>
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={email}
              onChange={onChange}
              required
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>
          
          <div className="form-group">
            <label>Phone</label>
            <input
              type="text"
              name="phone"
              value={phone}
              onChange={onChange}
            />
            {errors.phone && <span className="error">{errors.phone}</span>}
          </div>
          
          <div className="form-group">
            <label>Role</label>
            <input
              type="text"
              value={user.role}
              readOnly
            />
          </div>
          
          <div className="form-group">
            <label>Status</label>
            <input
              type="text"
              value={user.status}
              readOnly
            />
          </div>
          
          {errors.general && <div className="error general-error">{errors.general}</div>}
          
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Updating...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;