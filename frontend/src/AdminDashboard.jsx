import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminDashboard = ({ onBack, appUser }) => {
  const [activeTab, setActiveTab] = useState('products'); // 'products' or 'orders'
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_URL}/api/products`);
      setProducts(data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${appUser.token}` },
      };
      const { data } = await axios.get(`${API_URL}/api/orders`, config);
      setOrders(data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (activeTab === 'products') {
      fetchProducts();
    } else {
      fetchOrders();
    }
  }, [activeTab]);

  const handleCreateProduct = async () => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${appUser.token}` },
      };
      await axios.post(`${API_URL}/api/products`, {}, config);
      fetchProducts(); // Refresh
      if (window.showToast) window.showToast('Sample product created', 'success');
    } catch (error) {
      if (window.showToast) window.showToast('Failed to create product', 'error');
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', background: '#fff', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Admin Dashboard</h1>
        <button className="btn btn-outline" onClick={onBack}>Back to Shop</button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          className={`btn ${activeTab === 'products' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('products')}
        >
          Manage Products
        </button>
        <button 
          className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('orders')}
        >
          View Orders
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : activeTab === 'products' ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2>Products List</h2>
            <button className="btn btn-primary" onClick={handleCreateProduct}>+ Create Product</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee' }}>
                <th style={{ padding: '1rem 0' }}>ID</th>
                <th>NAME</th>
                <th>PRICE</th>
                <th>CATEGORY</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id || p.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '1rem 0', color: 'gray' }}>{p._id || p.id}</td>
                  <td>{p.name}</td>
                  <td>₹{p.price}</td>
                  <td>{p.category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>Orders List</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee' }}>
                <th style={{ padding: '1rem 0' }}>ID</th>
                <th>USER</th>
                <th>DATE</th>
                <th>TOTAL</th>
                <th>PAID</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '1rem 0', textAlign: 'center' }}>No orders yet.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '1rem 0', color: 'gray' }}>{o._id}</td>
                    <td>{o.user && o.user.name}</td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>₹{o.totalPrice}</td>
                    <td>{o.isPaid ? 'Yes' : 'No'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
