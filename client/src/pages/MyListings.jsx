import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  Input,
  Modal,
  Navbar,
  Spinner,
  StatusBadge,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import {
  FOOD_CATEGORIES,
  formatCountdown,
  formatReadableDateTime,
  sortListingsClient,
  toDateTimeLocalValue,
} from '../utils/listings.js';

export default function MyListings() {
  const { token, user } = useAuth();
  const toast = useToast();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Add / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingListing, setEditingListing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: FOOD_CATEGORIES[0],
    quantity: '',
    area: user?.area || '',
    expiry_time: toDateTimeLocalValue(),
  });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Mark collected busy state
  const [collectingId, setCollectingId] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/my/listings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => []);
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load your listings.');
      }
      setListings(data);
    } catch (error) {
      toast.error(error.message || 'Could not load your listings.');
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const openAddModal = () => {
    setEditingListing(null);
    setForm({
      title: '',
      category: FOOD_CATEGORIES[0],
      quantity: '',
      area: user?.area || '',
      expiry_time: toDateTimeLocalValue(),
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (listing) => {
    setEditingListing(listing);
    setForm({
      title: listing.title,
      category: listing.category,
      quantity: listing.quantity,
      area: listing.area,
      expiry_time: toDateTimeLocalValue(listing.expiry_time),
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.title.trim()) errors.title = 'Food title is required.';
    if (!FOOD_CATEGORIES.includes(form.category)) {
      errors.category = 'Please choose a valid category.';
    }
    if (!form.quantity.trim()) errors.quantity = 'Quantity is required.';
    if (!form.area.trim()) errors.area = 'Pickup area is required.';
    if (!form.expiry_time || Number.isNaN(Date.parse(form.expiry_time))) {
      errors.expiry_time = 'Please select a valid expiry date and time.';
    }
    return errors;
  };

  const handleSaveListing = async (event) => {
    event.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      category: form.category,
      quantity: form.quantity.trim(),
      area: form.area.trim(),
      expiry_time: new Date(form.expiry_time).toISOString(),
    };

    try {
      const isEdit = Boolean(editingListing);
      const url = isEdit
        ? `/api/listings/${editingListing.id}`
        : '/api/listings';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Could not save listing.');
      }

      setListings((prev) => {
        const next = isEdit
          ? prev.map((item) => (item.id === data.id ? data : item))
          : [data, ...prev];
        return sortListingsClient(next);
      });

      setFormOpen(false);
      toast.success(
        isEdit
          ? `"${data.title}" has been updated.`
          : `"${data.title}" is now live for receivers.`,
        isEdit ? 'Listing Updated' : 'Listing Added'
      );
    } catch (error) {
      toast.error(error.message || 'Failed to save listing.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const response = await fetch(`/api/listings/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete listing.');
      }

      const deletedTitle = deleteTarget.title;
      setListings((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success(`"${deletedTitle}" was removed.`, 'Listing Deleted');
    } catch (error) {
      toast.error(error.message || 'Could not delete listing.');
    } finally {
      setDeleting(false);
    }
  };

  const handleMarkCollected = async (listing) => {
    setCollectingId(listing.id);
    try {
      const response = await fetch(`/api/listings/${listing.id}/collect`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Could not mark listing as collected.');
      }

      setListings((prev) =>
        sortListingsClient(prev.map((item) => (item.id === data.id ? data : item)))
      );
      toast.success(
        `"${data.title}" marked as collected.`,
        'Pickup Completed'
      );
    } catch (error) {
      toast.error(error.message || 'Failed to mark as collected.');
    } finally {
      setCollectingId(null);
    }
  };

  const updateFormField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (formErrors[key]) {
      setFormErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              My Listings
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Post surplus food, update pickup windows, and confirm collections.
            </p>
          </div>
          <Button variant="primary" size="md" onClick={openAddModal}>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            Add Listing
          </Button>
        </div>

        {loading ? (
          <Card className="flex flex-col items-center justify-center gap-3 py-20">
            <Spinner size="lg" label="Loading your listings" />
            <p className="text-sm text-slate-500">Loading your surplus listings...</p>
          </Card>
        ) : listings.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                className="h-6 w-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              No food listings yet
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-600">
              Share extra portions, baked goods, or fresh produce so nearby
              shelters and community kitchens can claim them before expiry.
            </p>
            <Button variant="primary" className="mt-6" onClick={openAddModal}>
              Add Listing
            </Button>
          </Card>
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <caption className="visually-hidden">
                  Your posted surplus food listings
                </caption>
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Food Item
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Category
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Quantity
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Area
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Expiry
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {listings.map((item) => {
                    const countdown = formatCountdown(item.expiry_time, nowMs);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-950">
                            {item.title}
                          </p>
                          {item.claimed_by_name ? (
                            <p className="mt-0.5 text-xs text-sky-700">
                              Claimed by {item.claimed_by_name}
                            </p>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                          {item.category}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-900">
                          {item.quantity}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                          {item.area}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <div className="flex flex-col items-start gap-1">
                            <StatusBadge status={item.urgency} />
                            <span
                              className={`text-xs ${
                                item.urgency === 'urgent'
                                  ? 'font-semibold text-red-700'
                                  : 'text-slate-500'
                              }`}
                            >
                              {countdown} · {formatReadableDateTime(item.expiry_time)}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            {item.status === 'claimed' ? (
                              <Button
                                size="sm"
                                variant="primary"
                                loading={collectingId === item.id}
                                onClick={() => handleMarkCollected(item)}
                              >
                                Mark as Collected
                              </Button>
                            ) : null}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditModal(item)}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => setDeleteTarget(item)}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </main>

      {/* Add / Edit Listing Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingListing ? 'Edit Food Listing' : 'Add Surplus Listing'}
        description={
          editingListing
            ? 'Update pickup details or extend the expiry window.'
            : 'Share surplus food so nearby receivers can claim it in time.'
        }
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setFormOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="listing-form"
              variant="primary"
              loading={saving}
            >
              {editingListing ? 'Save Changes' : 'Publish Listing'}
            </Button>
          </>
        }
      >
        <form
          id="listing-form"
          onSubmit={handleSaveListing}
          noValidate
          className="space-y-4"
        >
          <Input
            label="Food title"
            name="title"
            placeholder="e.g. Roasted Vegetable Pasta Trays"
            required
            value={form.title}
            error={formErrors.title}
            onChange={(e) => updateFormField('title', e.target.value)}
          />

          <Input
            as="select"
            label="Category"
            name="category"
            required
            value={form.category}
            error={formErrors.category}
            onChange={(e) => updateFormField('category', e.target.value)}
          >
            {FOOD_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Input>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Quantity"
              name="quantity"
              placeholder="e.g. 15 portions, 8 kg"
              required
              value={form.quantity}
              error={formErrors.quantity}
              onChange={(e) => updateFormField('quantity', e.target.value)}
            />

            <Input
              label="Pickup area"
              name="area"
              placeholder="e.g. Downtown, Midtown"
              required
              value={form.area}
              error={formErrors.area}
              onChange={(e) => updateFormField('area', e.target.value)}
            />
          </div>

          <Input
            label="Expiry date and time"
            name="expiry_time"
            type="datetime-local"
            required
            hint="Used to calculate urgency and countdown for nearby receivers."
            value={form.expiry_time}
            error={formErrors.expiry_time}
            onChange={(e) => updateFormField('expiry_time', e.target.value)}
          />
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete listing?"
        description="This action permanently removes the listing from FoodBridge."
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="outline"
              autoFocus
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deleting}
              onClick={handleConfirmDelete}
            >
              Delete Listing
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-slate-950">
            {deleteTarget?.title}
          </span>
          ? Receivers will no longer be able to view or claim it.
        </p>
      </Modal>
    </div>
  );
}
