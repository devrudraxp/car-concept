import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Pencil, Plus, Shield, Trash2 } from "lucide-react";
import { adminService } from "@/services/adminService";
import { carService } from "@/services/carService";
import { useGarage } from "@/components/GarageProvider";
import { useAuth } from "@/context/AuthContext";
import { formatLakh } from "@/utils/formatters";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const emptyCar = { brand_id: "", category_id: "", name: "", model: "", slug: "", body_type: "SUV", fuel: "Petrol", transmission: "Automatic", seats: 5, price_inr: 1000000, year: 2025, image_url: "", engine: "", power: "", torque: "", mileage: "", dimensions: "", boot_space: "", safety: "", highlights: "", description: "", status: "Available", featured: false };

export default function AdminPage() {
  useDocumentTitle("Admin Dashboard");
  const { user } = useAuth();
  const { notify, refreshCars } = useGarage();
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [cars, setCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [serviceEnquiries, setServiceEnquiries] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [carForm, setCarForm] = useState(emptyCar);
  const [editingCarId, setEditingCarId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [brandForm, setBrandForm] = useState({ name: "", slug: "" });
  const [categoryForm, setCategoryForm] = useState({ name: "", slug: "" });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    const settle = (p, fallback) => p.then((v) => v ?? fallback).catch(() => fallback);
    try {
      const [s, c, b, cat, u, en, ct, sv, t, sub] = await Promise.all([
        settle(adminService.getStats(), null),
        settle(carService.list({ limit: 100 }).then((r) => r.items || []), []),
        settle(carService.getBrands(), []),
        settle(carService.getCategories(), []),
        settle(adminService.getUsers(), []),
        settle(adminService.getEnquiries(), []),
        settle(adminService.getContactMessages(), []),
        settle(adminService.getServiceEnquiries(), []),
        settle(carService.getTestimonials(true), []),
        settle(adminService.getSubscribers(), []),
      ]);
      setStats(s); setCars(c); setBrands(b); setCategories(cat); setUsers(u);
      setEnquiries(en); setContacts(ct); setServiceEnquiries(sv); setTestimonials(t); setSubscribers(sub);
      if (!s && !c.length) setError("Could not load dashboard data. Ensure the PHP backend and PostgreSQL are running, then refresh.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  function startEditCar(car) {
    setEditingCarId(car.id);
    setCarForm({
      brand_id: car.brand_id ?? "", category_id: car.category_id ?? "", name: car.name ?? "", model: car.model ?? "", slug: car.slug ?? "",
      body_type: car.bodyType ?? car.body_type ?? "SUV", fuel: car.fuel ?? "Petrol", transmission: car.transmission ?? "", seats: car.seats ?? 5,
      price_inr: car.price ?? car.price_inr ?? 1000000, year: car.year ?? 2025, image_url: car.image ?? car.image_url ?? "",
      engine: car.engine ?? "", power: car.power ?? "", torque: car.torque ?? "", mileage: car.mileage ?? "", dimensions: car.dimensions ?? "",
      boot_space: car.bootSpace ?? car.boot_space ?? "", safety: Array.isArray(car.safety) ? car.safety.join(", ") : (car.safety ?? ""),
      highlights: Array.isArray(car.highlights) ? car.highlights.join(", ") : (car.highlights ?? ""), description: car.description ?? "",
      status: car.status ?? "Available", featured: Boolean(car.featured),
    });
    setImageFile(null);
    setTab("cars");
    window.scrollTo({ top: 0 });
  }

  async function submitCar(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...carForm,
        brand_id: carForm.brand_id ? Number(carForm.brand_id) : undefined,
        category_id: carForm.category_id ? Number(carForm.category_id) : undefined,
        seats: Number(carForm.seats), price_inr: Number(carForm.price_inr), year: Number(carForm.year), featured: Boolean(carForm.featured),
        safety: typeof carForm.safety === "string" ? carForm.safety.split(",").map((s) => s.trim()).filter(Boolean) : carForm.safety,
        highlights: typeof carForm.highlights === "string" ? carForm.highlights.split(",").map((s) => s.trim()).filter(Boolean) : carForm.highlights,
      };
      if (editingCarId) await adminService.updateCar(editingCarId, payload, imageFile);
      else await adminService.createCar(payload, imageFile);
      notify(editingCarId ? "Car updated in PostgreSQL." : "Car added to PostgreSQL.");
      setCarForm(emptyCar); setEditingCarId(null); setImageFile(null);
      await loadAll(); await refreshCars();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save car.", "error");
    } finally { setSaving(false); }
  }

  async function deleteCar(car) {
    if (!window.confirm(`Delete ${car.brand} ${car.model}? This removes the listing from PostgreSQL.`)) return;
    try { await adminService.deleteCar(car.id); notify("Car deleted."); await loadAll(); await refreshCars(); }
    catch (err) { notify(err instanceof Error ? err.message : "Delete failed.", "error"); }
  }

  async function submitBrand(event) {
    event.preventDefault();
    try { await adminService.createBrand(brandForm); notify("Brand created."); setBrandForm({ name: "", slug: "" }); await loadAll(); }
    catch (err) { notify(err instanceof Error ? err.message : "Failed to create brand.", "error"); }
  }
  async function submitCategory(event) {
    event.preventDefault();
    try { await adminService.createCategory(categoryForm); notify("Category created."); setCategoryForm({ name: "", slug: "" }); await loadAll(); }
    catch (err) { notify(err instanceof Error ? err.message : "Failed to create category.", "error"); }
  }

  const statCards = stats ? [
    ["Total users", stats.totalUsers], ["Total cars", stats.totalCars], ["Enquiries", stats.totalEnquiries],
    ["Contact messages", stats.totalContactMessages], ["Service enquiries", stats.totalServiceEnquiries],
    ["Subscribers", stats.totalSubscribers], ["Testimonials", stats.totalTestimonials],
  ] : [];

  const tabs = [["overview", "Overview"], ["cars", "Cars"], ["brands", "Brands & Categories"], ["enquiries", "Enquiries"], ["users", "Users"], ["content", "Testimonials & Subscribers"]];

  return (
    <main id="main-content" className="inner-page">
      <section className="section-space" style={{ paddingTop: 60 }}>
        <div className="container-xxl">
          <span className="eyebrow"><i /><Shield size={14} /> Administrator</span>
          <h1 style={{ fontSize: "clamp(2.4rem,5vw,3.8rem)" }}>Admin <em>dashboard</em></h1>
          <p className="text-secondary">Signed in as {user?.name} ({user?.email}). Every action below writes to the PHP + PostgreSQL backend.</p>

          <div className="d-flex flex-wrap gap-2 my-4">
            {tabs.map(([key, label]) => (
              <button key={key} type="button" className={tab === key ? "btn-gold" : "btn-outline-light"} onClick={() => setTab(key)}>{label}</button>
            ))}
          </div>

          {loading && <p><LoaderCircle className="spin" size={20} /> Loading dashboard…</p>}
          {error && <div className="alert alert-warning" role="alert">{error} <button type="button" className="btn btn-sm btn-outline-dark ms-2" onClick={loadAll}>Retry</button></div>}

          {!loading && tab === "overview" && (
            <div className="row g-3">
              {statCards.map(([label, value]) => (
                <div className="col-md-6 col-xl-3" key={label}>
                  <div className="glass-panel" style={{ padding: 22, borderRadius: 12, height: "100%" }}>
                    <span className="text-secondary">{label}</span>
                    <h2 style={{ fontSize: "2.4rem", margin: "8px 0 0" }}>{value ?? "—"}</h2>
                  </div>
                </div>
              ))}
              {statCards.length === 0 && <p className="text-secondary">No statistics returned yet. Run migrations/seeds and check <code>GET /api/health</code>.</p>}
            </div>
          )}

          {!loading && tab === "cars" && (
            <>
              <form onSubmit={submitCar} className="glass-panel mb-5" style={{ padding: 24, borderRadius: 12 }}>
                <h2 style={{ fontSize: "1.8rem" }}>{editingCarId ? "Edit car" : "Add new car"}</h2>
                <div className="row g-3 mt-1">
                  <div className="col-md-3"><label className="form-label">Brand</label>
                    <select className="form-select" value={carForm.brand_id} onChange={(e) => setCarForm({ ...carForm, brand_id: e.target.value })} required>
                      <option value="">Select brand</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select></div>
                  <div className="col-md-3"><label className="form-label">Category</label>
                    <select className="form-select" value={carForm.category_id} onChange={(e) => setCarForm({ ...carForm, category_id: e.target.value })}>
                      <option value="">Select category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select></div>
                  <div className="col-md-3"><label className="form-label">Model</label><input className="form-control" value={carForm.model} onChange={(e) => setCarForm({ ...carForm, model: e.target.value })} required /></div>
                  <div className="col-md-3"><label className="form-label">Slug</label><input className="form-control" value={carForm.slug} onChange={(e) => setCarForm({ ...carForm, slug: e.target.value })} placeholder="auto-generated if empty" /></div>
                  <div className="col-md-3"><label className="form-label">Body type</label><input className="form-control" value={carForm.body_type} onChange={(e) => setCarForm({ ...carForm, body_type: e.target.value })} required /></div>
                  <div className="col-md-3"><label className="form-label">Fuel</label><input className="form-control" value={carForm.fuel} onChange={(e) => setCarForm({ ...carForm, fuel: e.target.value })} /></div>
                  <div className="col-md-3"><label className="form-label">Transmission</label><input className="form-control" value={carForm.transmission} onChange={(e) => setCarForm({ ...carForm, transmission: e.target.value })} /></div>
                  <div className="col-md-3"><label className="form-label">Seats</label><input type="number" min="2" max="10" className="form-control" value={carForm.seats} onChange={(e) => setCarForm({ ...carForm, seats: e.target.value })} /></div>
                  <div className="col-md-3"><label className="form-label">Price INR (numeric)</label><input type="number" min="0" step="1" className="form-control" value={carForm.price_inr} onChange={(e) => setCarForm({ ...carForm, price_inr: e.target.value })} required /></div>
                  <div className="col-md-3"><label className="form-label">Year</label><input type="number" className="form-control" value={carForm.year} onChange={(e) => setCarForm({ ...carForm, year: e.target.value })} /></div>
                  <div className="col-md-3"><label className="form-label">Status</label><select className="form-select" value={carForm.status} onChange={(e) => setCarForm({ ...carForm, status: e.target.value })}><option>Available</option><option>New launch</option><option>Upcoming</option></select></div>
                  <div className="col-md-3 d-flex align-items-end"><label className="form-check"><input type="checkbox" className="form-check-input" checked={Boolean(carForm.featured)} onChange={(e) => setCarForm({ ...carForm, featured: e.target.checked })} /> Featured</label></div>
                  <div className="col-12"><label className="form-label">Image URL</label><input className="form-control" value={carForm.image_url} onChange={(e) => setCarForm({ ...carForm, image_url: e.target.value })} placeholder="https://… or leave blank and upload below" /></div>
                  <div className="col-md-6"><label className="form-label">Or upload image</label><input type="file" accept="image/jpeg,image/png,image/webp" className="form-control" onChange={(e) => setImageFile(e.target.files?.[0] || null)} /></div>
                  <div className="col-md-6"><label className="form-label">Engine</label><input className="form-control" value={carForm.engine} onChange={(e) => setCarForm({ ...carForm, engine: e.target.value })} /></div>
                  <div className="col-md-4"><label className="form-label">Power</label><input className="form-control" value={carForm.power} onChange={(e) => setCarForm({ ...carForm, power: e.target.value })} /></div>
                  <div className="col-md-4"><label className="form-label">Torque</label><input className="form-control" value={carForm.torque} onChange={(e) => setCarForm({ ...carForm, torque: e.target.value })} /></div>
                  <div className="col-md-4"><label className="form-label">Mileage / Range</label><input className="form-control" value={carForm.mileage} onChange={(e) => setCarForm({ ...carForm, mileage: e.target.value })} /></div>
                  <div className="col-md-6"><label className="form-label">Dimensions</label><input className="form-control" value={carForm.dimensions} onChange={(e) => setCarForm({ ...carForm, dimensions: e.target.value })} /></div>
                  <div className="col-md-6"><label className="form-label">Boot space</label><input className="form-control" value={carForm.boot_space} onChange={(e) => setCarForm({ ...carForm, boot_space: e.target.value })} /></div>
                  <div className="col-12"><label className="form-label">Safety (comma separated)</label><input className="form-control" value={carForm.safety} onChange={(e) => setCarForm({ ...carForm, safety: e.target.value })} /></div>
                  <div className="col-12"><label className="form-label">Highlights (comma separated)</label><input className="form-control" value={carForm.highlights} onChange={(e) => setCarForm({ ...carForm, highlights: e.target.value })} /></div>
                  <div className="col-12"><label className="form-label">Description</label><textarea rows="3" className="form-control" value={carForm.description} onChange={(e) => setCarForm({ ...carForm, description: e.target.value })} /></div>
                </div>
                <div className="d-flex gap-2 mt-3">
                  <button type="submit" className="btn-gold" disabled={saving}>{saving ? <LoaderCircle className="spin" size={16} /> : <Plus size={16} />} {editingCarId ? "Update car" : "Add car"}</button>
                  {editingCarId && <button type="button" className="btn-outline-light" onClick={() => { setEditingCarId(null); setCarForm(emptyCar); }}>Cancel edit</button>}
                </div>
              </form>

              <div className="table-responsive glass-panel" style={{ padding: 16, borderRadius: 12 }}>
                <table className="table table-dark table-hover align-middle mb-0">
                  <thead><tr><th>Car</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>{cars.map((car) => (
                    <tr key={car.id || car.slug}><td>{car.brand} {car.model}</td><td>{formatLakh(car.price)}</td><td>{car.status || "—"}</td>
                      <td><button type="button" className="btn btn-sm btn-outline-light me-2" onClick={() => startEditCar(car)}><Pencil size={14} /> Edit</button>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => deleteCar(car)}><Trash2 size={14} /> Delete</button></td></tr>
                  ))}{cars.length === 0 && <tr><td colSpan="4">No cars loaded. Seed the database or check the API.</td></tr>}</tbody>
                </table>
              </div>
            </>
          )}

          {!loading && tab === "brands" && (
            <div className="row g-4">
              <div className="col-lg-6">
                <form onSubmit={submitBrand} className="glass-panel" style={{ padding: 22, borderRadius: 12 }}>
                  <h3 style={{ fontSize: "1.6rem" }}>Add brand</h3>
                  <input className="form-control mb-2" placeholder="Brand name (e.g. Maruti Suzuki)" value={brandForm.name} onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })} required />
                  <input className="form-control mb-3" placeholder="Slug (optional)" value={brandForm.slug} onChange={(e) => setBrandForm({ ...brandForm, slug: e.target.value })} />
                  <button className="btn-gold" type="submit"><Plus size={16} /> Create brand</button>
                </form>
                <ul className="mt-3">{brands.map((b) => <li key={b.id}>{b.name} <span className="text-secondary">({b.slug})</span></li>)}</ul>
              </div>
              <div className="col-lg-6">
                <form onSubmit={submitCategory} className="glass-panel" style={{ padding: 22, borderRadius: 12 }}>
                  <h3 style={{ fontSize: "1.6rem" }}>Add category</h3>
                  <input className="form-control mb-2" placeholder="Category name (e.g. SUV)" value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} required />
                  <input className="form-control mb-3" placeholder="Slug (optional)" value={categoryForm.slug} onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })} />
                  <button className="btn-gold" type="submit"><Plus size={16} /> Create category</button>
                </form>
                <ul className="mt-3">{categories.map((c) => <li key={c.id}>{c.name} <span className="text-secondary">({c.slug})</span></li>)}</ul>
              </div>
            </div>
          )}

          {!loading && tab === "enquiries" && (
            <div className="row g-4">
              <div className="col-12"><h3 style={{ fontSize: "1.8rem" }}>Vehicle enquiries</h3>
                {enquiries.map((item) => (
                  <div key={item.id} className="glass-panel mb-3" style={{ padding: 16, borderRadius: 12 }}>
                    <strong>{item.name}</strong> · {item.email} · {item.phone} <span className="badge text-bg-secondary ms-2">{item.status}</span>
                    <p className="mb-1 mt-2">{item.message}</p><small className="text-secondary">Ref: {item.reference || item.id}</small>
                    <div className="mt-2 d-flex gap-2">
                      <button type="button" className="btn btn-sm btn-outline-light" onClick={async () => { await adminService.updateEnquiryStatus(item.id, "contacted"); notify("Enquiry marked contacted."); loadAll(); }}>Mark contacted</button>
                      <button type="button" className="btn btn-sm btn-outline-success" onClick={async () => { await adminService.updateEnquiryStatus(item.id, "closed"); notify("Enquiry closed."); loadAll(); }}>Close</button>
                    </div>
                  </div>))}
                {enquiries.length === 0 && <p className="text-secondary">No enquiries yet.</p>}
              </div>
              <div className="col-lg-6"><h3 style={{ fontSize: "1.8rem" }}>Contact messages</h3>
                {contacts.map((item) => <div key={item.id} className="glass-panel mb-3" style={{ padding: 16, borderRadius: 12 }}><strong>{item.name}</strong> · {item.email}<p className="mb-1 mt-1">{item.message}</p><span className="badge text-bg-secondary">{item.status}</span></div>)}
                {contacts.length === 0 && <p className="text-secondary">No contact messages.</p>}
              </div>
              <div className="col-lg-6"><h3 style={{ fontSize: "1.8rem" }}>Service enquiries</h3>
                {serviceEnquiries.map((item) => <div key={item.id} className="glass-panel mb-3" style={{ padding: 16, borderRadius: 12 }}><strong>{item.name}</strong> · {item.email} · {item.service_type || item.service || ""}<p className="mb-1 mt-1">{item.message}</p><span className="badge text-bg-secondary">{item.status}</span></div>)}
                {serviceEnquiries.length === 0 && <p className="text-secondary">No service enquiries.</p>}
              </div>
            </div>
          )}

          {!loading && tab === "users" && (
            <div className="table-responsive glass-panel" style={{ padding: 16, borderRadius: 12 }}>
              <table className="table table-dark table-hover align-middle mb-0">
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Action</th></tr></thead>
                <tbody>{users.map((u) => (
                  <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.phone || "—"}</td><td>{u.role}</td>
                    <td>{u.id !== user?.id && <button type="button" className="btn btn-sm btn-outline-light" onClick={async () => { await adminService.updateUserRole(u.id, u.role === "admin" ? "customer" : "admin"); notify("Role updated."); loadAll(); }}>Make {u.role === "admin" ? "customer" : "admin"}</button>}</td></tr>
                ))}{users.length === 0 && <tr><td colSpan="5">No users returned.</td></tr>}</tbody>
              </table>
            </div>
          )}

          {!loading && tab === "content" && (
            <div className="row g-4">
              <div className="col-lg-6"><h3 style={{ fontSize: "1.8rem" }}>Testimonials</h3>
                {testimonials.map((item) => (
                  <div key={item.id} className="glass-panel mb-3" style={{ padding: 16, borderRadius: 12 }}>
                    <strong>{item.name}</strong> — {item.city || ""} <span className="badge text-bg-secondary ms-2">{item.is_approved ? "Approved" : "Pending"}</span>
                    <p className="mb-2 mt-2">“{item.quote}”</p>
                    <div className="d-flex gap-2">
                      <button type="button" className="btn btn-sm btn-outline-success" onClick={async () => { await adminService.updateTestimonial(item.id, true); notify("Testimonial approved."); loadAll(); }}>Approve</button>
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={async () => { await adminService.deleteTestimonial(item.id); notify("Testimonial deleted."); loadAll(); }}>Delete</button>
                    </div>
                  </div>))}
                {testimonials.length === 0 && <p className="text-secondary">No testimonials.</p>}
              </div>
              <div className="col-lg-6"><h3 style={{ fontSize: "1.8rem" }}>Newsletter subscribers</h3>
                {subscribers.map((item) => (
                  <div key={item.id} className="d-flex justify-content-between align-items-center glass-panel mb-2" style={{ padding: "10px 14px", borderRadius: 8 }}>
                    <span>{item.email}</span>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={async () => { await adminService.deleteSubscriber(item.id); notify("Subscriber removed."); loadAll(); }}><Trash2 size={14} /></button>
                  </div>))}
                {subscribers.length === 0 && <p className="text-secondary">No subscribers yet.</p>}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
