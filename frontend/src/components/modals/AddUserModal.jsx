import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { FormInput } from '../common/FormInput';
import { PasswordStrength } from '../common/PasswordStrength';
import { useToast } from '../../hooks/useToast';
import { userService } from '../../services/userService';
import { validateName, validateEmail, validatePassword, validateAddress } from '../../utils/validators';
import { User, Mail, Lock, Shield, Eye, EyeOff } from 'lucide-react';

export const AddUserModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'user',
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { success, error: toastError } = useToast();

  useEffect(() => {
    if (isOpen) {
      setFormData({ name: '', email: '', password: '', address: '', role: 'user' });
      setErrors({});
      setShowPassword(false);
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const nameErr = validateName(formData.name);
    if (nameErr) newErrors.name = nameErr;

    const emailErr = validateEmail(formData.email);
    if (emailErr) newErrors.email = emailErr;

    const passwordErr = validatePassword(formData.password);
    if (passwordErr) newErrors.password = passwordErr;

    const addressErr = validateAddress(formData.address);
    if (addressErr) newErrors.address = addressErr;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const res = await userService.createUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        address: formData.address.trim(),
        role: formData.role,
      });

      success(res.message || 'User created successfully!');
      if (onSuccess) onSuccess(res.data);
      onClose();
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
      }
      toastError(err.message || 'Failed to create user.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New User"
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-secondary" disabled={submitting}>
            Cancel
          </button>
          <button
            type="submit"
            form="add-user-form"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Creating User...' : 'Create User'}
          </button>
        </>
      }
    >
      <form id="add-user-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <FormInput
          label="Full Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g. Dr. Alexander Harrison Wright"
          maxLength={60}
          minLength={20}
          required
          leftIcon={<User size={18} />}
          error={errors.name}
          helperText="Must be between 20 and 60 characters long."
        />

        <FormInput
          label="Email Address"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="user@example.com"
          required
          leftIcon={<Mail size={18} />}
          error={errors.email}
        />

        <div className="form-group">
          <label htmlFor="role" className="form-label">
            User Role <span style={{ color: 'var(--rose-500)' }}>*</span>
          </label>
          <div className="input-with-icon has-left-icon">
            <span className="input-icon-left">
              <Shield size={18} />
            </span>
            <select
              id="role"
              name="role"
              className="form-control"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="user">Normal User (Rate and explore stores)</option>
              <option value="owner">Store Owner (Manage store and view rater analytics)</option>
              <option value="admin">System Administrator (Full access)</option>
            </select>
          </div>
        </div>

        <div>
          <FormInput
            label="Temporary Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleChange}
            placeholder="8–16 chars, uppercase & special character"
            maxLength={16}
            required
            leftIcon={<Lock size={18} />}
            rightIcon={showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            onRightIconClick={() => setShowPassword(!showPassword)}
            error={errors.password}
          />
          <PasswordStrength password={formData.password} />
        </div>

        <FormInput
          label="Physical Address"
          name="address"
          as="textarea"
          rows={3}
          value={formData.address}
          onChange={handleChange}
          placeholder="Street address, city, state, zip code"
          maxLength={400}
          required
          error={errors.address}
        />
      </form>
    </Modal>
  );
};
