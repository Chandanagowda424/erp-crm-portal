import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { customerApi } from '../../api/customer.api';
import { useToast } from '../../context/ToastContext';

export default function CustomerForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    businessName: '',
    gstNumber: '',
    customerType: 'RETAIL' as 'RETAIL' | 'WHOLESALE' | 'DISTRIBUTOR',
    address: '',
    status: 'LEAD' as 'LEAD' | 'ACTIVE' | 'INACTIVE',
    followUpDate: '',
    notes: '',
  });

  useEffect(() => {
    if (isEdit && id) {
      loadCustomer(id);
    }
  }, [id]);

  const loadCustomer = async (customerId: string) => {
    setIsLoading(true);
    try {
      const response = await customerApi.getById(customerId);
      const c = response.data;
      setForm({
        name: c.name,
        mobile: c.mobile,
        email: c.email,
        businessName: c.businessName,
        gstNumber: c.gstNumber || '',
        customerType: c.customerType,
        address: c.address,
        status: c.status,
        followUpDate: c.followUpDate ? c.followUpDate.split('T')[0] : '',
        notes: c.notes || '',
      });
    } catch (error: any) {
      showToast('Failed to load customer', 'error');
      navigate('/customers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const data: any = {
        ...form,
        gstNumber: form.gstNumber || null,
        followUpDate: form.followUpDate ? new Date(form.followUpDate).toISOString() : null,
        notes: form.notes || null,
      };

      if (isEdit && id) {
        await customerApi.update(id, data);
        showToast('Customer updated successfully', 'success');
      } else {
        await customerApi.create(data);
        showToast('Customer created successfully', 'success');
      }
      navigate('/customers');
    } catch (error: any) {
      const msg = error.response?.data?.details?.map((d: any) => d.message).join(', ') 
        || error.response?.data?.error 
        || 'Failed to save customer';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="page-container"><div className="loading-spinner"><div className="spinner" /></div></div>;
  }

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <h1>{isEdit ? 'Edit Customer' : 'Add Customer'}</h1>
      </div>

      <div className="card" style={{ maxWidth: '800px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="name">Customer Name <span className="required">*</span></label>
              <input id="name" name="name" className="form-input" value={form.name} onChange={handleChange} required placeholder="Full name" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="businessName">Business Name <span className="required">*</span></label>
              <input id="businessName" name="businessName" className="form-input" value={form.businessName} onChange={handleChange} required placeholder="Company name" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email <span className="required">*</span></label>
              <input id="email" name="email" type="email" className="form-input" value={form.email} onChange={handleChange} required placeholder="email@example.com" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="mobile">Mobile Number <span className="required">*</span></label>
              <input id="mobile" name="mobile" className="form-input" value={form.mobile} onChange={handleChange} required placeholder="9876543210" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="customerType">Customer Type <span className="required">*</span></label>
              <select id="customerType" name="customerType" className="form-select" value={form.customerType} onChange={handleChange}>
                <option value="RETAIL">Retail</option>
                <option value="WHOLESALE">Wholesale</option>
                <option value="DISTRIBUTOR">Distributor</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="status">Status <span className="required">*</span></label>
              <select id="status" name="status" className="form-select" value={form.status} onChange={handleChange}>
                <option value="LEAD">Lead</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="gstNumber">GST Number</label>
              <input id="gstNumber" name="gstNumber" className="form-input" value={form.gstNumber} onChange={handleChange} placeholder="Optional" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="followUpDate">Follow-up Date</label>
              <input id="followUpDate" name="followUpDate" type="date" className="form-input" value={form.followUpDate} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="address">Address <span className="required">*</span></label>
            <textarea id="address" name="address" className="form-textarea" value={form.address} onChange={handleChange} required placeholder="Full address" />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="notes">Notes</label>
            <textarea id="notes" name="notes" className="form-textarea" value={form.notes} onChange={handleChange} placeholder="Optional notes about this customer" />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/customers')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? 'Saving...' : (isEdit ? 'Update Customer' : 'Create Customer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
