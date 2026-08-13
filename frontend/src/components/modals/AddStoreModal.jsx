import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { FormInput } from '../common/FormInput';
import { useToast } from '../../hooks/useToast';
import { storeService } from '../../services/storeService';
import { userService } from '../../services/userService';
import { validateStoreName, validateEmail, validateAddress } from '../../utils/validators';
import { Store, Mail, MapPin, User } from 'lucide-react';

export const AddStoreModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    ownerId: '',
  });

  const [errors, setErrors] = useState({});
  const [owners, setOwners] = useState([]);
  const [loadingOwners, setLoadingOwners] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { success, error: toastError } = useToast();

  useEffect(() => {
    if (isOpen) {
      setFormData({ name: '', email: '', address: '', ownerId: '' });
      setErrors({});
      fetchOwners();
    }
  }, [isOpen]);

  const fetchOwners = async () => {
    try {
      setLoadingOwners(true);
      const res = await userService.getStoreOwners();
      if (res.success) {
        setOwners(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load store owners:', err);
    } finally {
      setLoadingOwners(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const nameErr = validateStoreName(formData.name);
    if (nameErr) newErrors.name = nameErr;

    const emailErr = validateEmail(formData.email);
    if (emailErr) newErrors.email = emailErr;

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
      const res = await storeService.createStore({
        name: formData.name.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        ownerId: formData.ownerId ? parseInt(formData.ownerId, 10) : null,
      });

      success(res.message || 'Store created successfully!');
      if (onSuccess) onSuccess(res.data);
      onClose();
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
      }
      toastError(err.message || 'Failed to create store.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Store"
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-secondary" disabled={submitting}>
            Cancel
          </button>
          <button
            type="submit"
            form="add-store-form"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Creating Store...' : 'Create Store'}
          </button>
        </>
      }
    >
      <form id="add-store-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <FormInput
          label="Store Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g. Apex Gourmet Bistro"
          maxLength={60}
          minLength={3}
          required
          leftIcon={<Store size={18} />}
          error={errors.name}
        />

        <FormInput
          label="Store Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="contact@storename.com"
          required
          leftIcon={<Mail size={18} />}
          error={errors.email}
        />

        <FormInput
          label="Store Address"
          name="address"
          as="textarea"
          rows={3}
          value={formData.address}
          onChange={handleChange}
          placeholder="Complete street address, city, state, zip"
          maxLength={400}
          required
          error={errors.address}
        />

        <div className="form-group">
          <label htmlFor="ownerId" className="form-label">
            Assign Store Owner (Optional)
          </label>
          <div className="input-with-icon has-left-icon">
            <span className="input-icon-left">
              <User size={18} />
            </span>
            <select
              id="ownerId"
              name="ownerId"
              className="form-control"
              value={formData.ownerId}
              onChange={handleChange}
            >
              <option value="">-- No Owner Assigned (Unassigned) --</option>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} ({owner.email}) {owner.assigned_store_name ? `[Already owns: ${owner.assigned_store_name}]` : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="form-helper">
            Assign an existing user with the Store Owner role to manage this store.
          </div>
        </div>
      </form>
    </Modal>
  );
};
