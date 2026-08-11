import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { customerApi, Customer, FollowUpNote } from '../../api/customer.api';
import { useToast } from '../../context/ToastContext';

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [customer, setCustomer] = useState<(Customer & { followUpNotes: FollowUpNote[] }) | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  useEffect(() => {
    if (id) loadCustomer(id);
  }, [id]);

  const loadCustomer = async (customerId: string) => {
    try {
      const response = await customerApi.getById(customerId);
      setCustomer(response.data as any);
    } catch (error) {
      showToast('Failed to load customer', 'error');
      navigate('/customers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim() || !id) return;
    setIsAddingNote(true);
    try {
      await customerApi.addNote(id, newNote);
      showToast('Note added successfully', 'success');
      setNewNote('');
      loadCustomer(id);
    } catch (error: any) {
      showToast('Failed to add note', 'error');
    } finally {
      setIsAddingNote(false);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  if (isLoading) {
    return <div className="page-container"><div className="loading-spinner"><div className="spinner" /></div></div>;
  }

  if (!customer) return null;

  const statusClass: Record<string, string> = { ACTIVE: 'badge-success', LEAD: 'badge-warning', INACTIVE: 'badge-danger' };
  const typeClass: Record<string, string> = { WHOLESALE: 'badge-accent', RETAIL: 'badge-info', DISTRIBUTOR: 'badge-neutral' };

  return (
    <div className="page-container page-enter">
      <div className="page-header">
        <div>
          <h1>{customer.name}</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginTop: '4px' }}>{customer.businessName}</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/customers')}>← Back</button>
          <button className="btn btn-primary" onClick={() => navigate(`/customers/${id}/edit`)}>Edit Customer</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Customer Info */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Customer Information</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span className={`badge ${statusClass[customer.status]}`}>{customer.status}</span>
              <span className={`badge ${typeClass[customer.customerType]}`}>{customer.customerType}</span>
            </div>
          </div>
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Email</div>
              <div className="detail-value">{customer.email}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Mobile</div>
              <div className="detail-value">{customer.mobile}</div>
            </div>
            <div className="detail-item detail-full">
              <div className="detail-label">Address</div>
              <div className="detail-value">{customer.address}</div>
            </div>
            {customer.gstNumber && (
              <div className="detail-item">
                <div className="detail-label">GST Number</div>
                <div className="detail-value" style={{ fontFamily: 'monospace' }}>{customer.gstNumber}</div>
              </div>
            )}
            {customer.followUpDate && (
              <div className="detail-item">
                <div className="detail-label">Follow-up Date</div>
                <div className="detail-value">{new Date(customer.followUpDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
              </div>
            )}
            {customer.notes && (
              <div className="detail-item detail-full">
                <div className="detail-label">Notes</div>
                <div className="detail-value">{customer.notes}</div>
              </div>
            )}
            <div className="detail-item">
              <div className="detail-label">Created By</div>
              <div className="detail-value">{customer.createdBy?.name}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Created</div>
              <div className="detail-value">{formatDate(customer.createdAt)}</div>
            </div>
          </div>
        </div>

        {/* Follow-up Notes */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Follow-up Notes</h3>
            <span className="badge badge-neutral">{customer.followUpNotes?.length || 0} notes</span>
          </div>

          {/* Add Note Form */}
          <div style={{ marginBottom: '20px' }}>
            <textarea
              className="form-textarea"
              placeholder="Add a follow-up note..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              style={{ minHeight: '60px', marginBottom: '8px' }}
            />
            <button className="btn btn-primary btn-sm" onClick={handleAddNote} disabled={!newNote.trim() || isAddingNote}>
              {isAddingNote ? 'Adding...' : '+ Add Note'}
            </button>
          </div>

          {/* Notes Timeline */}
          {customer.followUpNotes && customer.followUpNotes.length > 0 ? (
            <div className="timeline">
              {customer.followUpNotes.map((note) => (
                <div key={note.id} className="timeline-item">
                  <div className="timeline-date">{formatDate(note.createdAt)}</div>
                  <div className="timeline-author">{note.createdBy?.name}</div>
                  <div className="timeline-content">{note.note}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '24px' }}>
              <p>No follow-up notes yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
