import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Pencil, Plus, Sprout, Trash2 } from 'lucide-react';
import {
  AppShell,
  Button,
  Card,
  Input,
  Modal,
  Spinner,
  StatusBadge,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import {
  FOOD_CATEGORIES,
  formatReadableDateTime,
  formatShortCountdown,
  sortListingsClient,
  toDateTimeLocalValue,
} from '../utils/listings.js';

export default function MyListings() {
  const { token, user } = useAuth();
  const toast = useToast();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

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

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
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
    <AppShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4C9A57]">
            Donor Workspace
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1B1B18] sm:text-4xl">
            My Listings
          </h1>
          <p className="mt-1 text-sm text-[#57564E]">
            Post surplus food, update pickup windows, and confirm collections.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openAddModal}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          Add Listing
        </Button>
      </div>

      {loading ? (
        <Card className="flex flex-col items-center justify-center gap-3 py-20">
          <Spinner size="lg" label="Loading your listings" />
          <p className="text-sm text-[#57564E]">Loading your surplus listings...</p>
        </Card>
      ) : listings.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-[#F3EBDA] text-[#1F3D2B] ring-8 ring-[#FAF5EA]">
            <Sprout aria-hidden="true" className="h-7 w-7 text-[#4C9A57]" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#1B1B18]">
            No food listings yet
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#57564E]">
            Share extra portions, baked goods, or fresh produce so nearby
            shelters and community kitchens can claim them before expiry.
          </p>
          <Button variant="primary" className="mt-6" onClick={openAddModal}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add Listing
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge
              status="available"
              label={`${listings.filter((l) => l.status === 'available').length} Available`}
            />
            <StatusBadge
              status="claimed"
              label={`${listings.filter((l) => l.status === 'claimed').length} Claimed`}
            />
            <StatusBadge
              status="collected"
              label={`${listings.filter((l) => l.status === 'collected').length} Collected`}
            />
          </div>

          {/* Mobile Stacked Cards */}
          <div className="space-y-4 md:hidden">
            {listings.map((item) => {
              const countdown = formatShortCountdown(item.expiry_time, nowMs);
              return (
                <Card key={item.id} className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#4C9A57]">
                        {item.category}
                      </p>
                      <h2 className="mt-0.5 font-display text-lg font-semibold text-[#1B1B18]">
                        {item.title}
                      </h2>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57564E]">
                    <span className="font-semibold text-[#1B1B18]">
                      {item.quantity} · {item.area}
                    </span>
                    <span
                      className={
                        item.urgency === 'urgent'
                          ? 'font-semibold text-[#E4572E]'
                          : 'font-medium text-[#57564E]'
                      }
                    >
                      {countdown}
                    </span>
                  </div>

                  {item.claimed_by_name ? (
                    <p className="text-xs font-medium text-[#8A5408]">
                      Claimed by {item.claimed_by_name}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DEC9] pt-3">
                    <div>
                      {item.status === 'claimed' ? (
                        <Button
                          size="sm"
                          variant="primary"
                          loading={collectingId === item.id}
                          onClick={() => handleMarkCollected(item)}
                        >
                          <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                          Mark as Collected
                        </Button>
                      ) : (
                        <StatusBadge status={item.urgency} />
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        aria-label={`Edit ${item.title}`}
                        title="Edit listing"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#D8D0BE] bg-[#FFFDF8] text-[#1B1B18] transition-all hover:border-[#1F3D2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
                      >
                        <Pencil aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.title}`}
                        title="Delete listing"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E4572E]/35 bg-[#E4572E]/10 text-[#B83B17] transition-all hover:bg-[#E4572E] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4572E]"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Desktop Table */}
          <Card padding="none" className="hidden overflow-hidden md:block">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E5DEC9] text-left text-sm">
              <caption className="visually-hidden">
                Your posted surplus food listings
              </caption>
              <thead className="bg-[#F3EBDA]/80 text-xs font-bold uppercase tracking-wider text-[#57564E]">
                <tr>
                  <th scope="col" className="px-5 py-4">
                    Food Item
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Quantity
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Area
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Expiry
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-4 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DEC9]/70 bg-[#FFFDF8]">
                {listings.map((item) => {
                  const countdown = formatShortCountdown(item.expiry_time, nowMs);
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-[#FAF5EA]/70">
                      <td className="px-5 py-4">
                        <p className="font-display font-semibold text-[#1B1B18]">
                          {item.title}
                        </p>
                        {item.claimed_by_name ? (
                          <p className="mt-0.5 text-xs font-medium text-[#8A5408]">
                            Claimed by {item.claimed_by_name}
                          </p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#57564E]">
                        {item.category}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-semibold text-[#1B1B18]">
                        {item.quantity}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#57564E]">
                        {item.area}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge status={item.urgency} />
                          <span
                            className={`text-xs ${
                              item.urgency === 'urgent'
                                ? 'font-semibold text-[#E4572E]'
                                : 'text-[#57564E]'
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
                              <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                              Mark as Collected
                            </Button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label={`Edit ${item.title}`}
                            title="Edit listing"
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#D8D0BE] bg-[#FFFDF8] text-[#1B1B18] transition-all hover:-translate-y-0.5 hover:border-[#1F3D2B] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
                          >
                            <Pencil aria-hidden="true" className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.title}`}
                            title="Delete listing"
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E4572E]/35 bg-[#E4572E]/10 text-[#B83B17] transition-all hover:-translate-y-0.5 hover:bg-[#E4572E] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4572E]"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingListing ? 'Edit Food Listing' : 'Add Surplus Listing'}
        description={
          editingListing
            ? 'Update pickup details or adjust the expiry window.'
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
        <p className="text-sm text-[#57564E]">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-[#1B1B18]">
            {deleteTarget?.title}
          </span>
          ? Receivers will no longer be able to view or claim it.
        </p>
      </Modal>
    </AppShell>
  );
}
