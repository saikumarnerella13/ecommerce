import AuthUI from './AuthUI';
import AdminDashboard from './AdminDashboard';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingBag, Search, User, Menu } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import './index.css';

// Initialize Stripe (use a real publishable key in production)
const stripePromise = loadStripe('pk_test_12345');

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appUser, setAppUser] = useState(() => JSON.parse(localStorage.getItem('userInfo')));
  const [view, setView] = useState('shop'); // 'shop' or 'admin'
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
  
  // Shopping Cart State
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    const handleStorageChange = () => {
       setAppUser(JSON.parse(localStorage.getItem('userInfo')));
    };
    window.addEventListener('user-changed', handleStorageChange);
    return () => window.removeEventListener('user-changed', handleStorageChange);
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/products`);
        setProducts(data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching products:", error);
        setLoading(false);
      }
    };
    fetchProducts();

    // Check to see if this is a redirect back from Stripe Checkout
    const query = new URLSearchParams(window.location.search);
    if (query.get("success")) {
      if (window.showToast) window.showToast("Order placed successfully! You will receive an email confirmation.", "success");
      setCart([]); // Clear cart
      // Remove query string to prevent re-triggering
      window.history.replaceState({}, document.title, "/");
    }
    if (query.get("canceled")) {
      if (window.showToast) window.showToast("Order canceled -- continue shopping and checkout when ready.", "error");
      window.history.replaceState({}, document.title, "/");
    }
  }, []);

  const addToCart = (product) => {
    setCart([...cart, product]);
    if (window.showToast) {
      window.showToast(`${product.name} added to cart!`, 'success');
    } else {
      alert(`${product.name} added to cart!`);
    }
  };

  const removeFromCart = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsCartOpen(false); // Close modal during redirect

    try {
      const stripe = await stripePromise;
      
      const response = await fetch(`${API_URL}/api/stripe/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartItems: cart }),
      });
      
      const session = await response.json();

      if (session.error) {
        console.error("Stripe Checkout error:", session.error);
        if (window.showToast) window.showToast(session.error, 'error');
        return;
      }
      
      // Redirect to Stripe Checkout
      const result = await stripe.redirectToCheckout({
        sessionId: session.id,
      });

      if (result.error) {
        console.error(result.error.message);
        if (window.showToast) window.showToast(result.error.message, 'error');
      }
    } catch (err) {
      console.error(err);
      if (window.showToast) window.showToast('Failed to connect to checkout. Please try again.', 'error');
    }
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.price, 0).toFixed(2);

  if (!appUser) {
    return (
      <div className="app" style={{ minHeight: '100vh', background: '#f9fafb' }}>
        <AuthUI />
      </div>
    );
  }

  if (appUser.isAdmin && view === 'admin') {
    return <AdminDashboard appUser={appUser} onBack={() => setView('shop')} />;
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand">
          Luxe<span>.</span>
        </div>
        <div className="nav-links">
          <a href="#new">New Arrivals</a>
          <a href="#collections">Collections</a>
          <a href="#about">Our Story</a>
          <a href="#contact">Contact</a>
        </div>
        <div className="nav-icons">
          {appUser.isAdmin && (
            <button 
              onClick={() => setView('admin')} 
              className="btn btn-outline" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', marginRight: '1rem' }}>
              Admin Panel
            </button>
          )}
          <Search />
          <User />
          <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setIsCartOpen(true)}>
            <ShoppingBag />
            {cart.length > 0 && (
              <span style={{ position: 'absolute', top: -5, right: -5, background: '#ef4444', color: 'white', fontSize: '0.7rem', width: '16px', height: '16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {cart.length}
              </span>
            )}
          </div>
          <Menu className="mobile-menu" style={{ display: 'none' }} />
        </div>
      </nav>

      <section className="hero">
        <div className="hero-bg"></div>
        <div className="hero-content">
          <span className="hero-subtitle">The Summer Collection</span>
          <h1 className="hero-title">Redefining Modern Elegance</h1>
          <p className="hero-desc">
            Discover our curated collection of premium accessories designed for the modern individual who appreciates timeless aesthetics and uncompromising quality.
          </p>
          <div>
            <button className="btn btn-primary" onClick={() => document.getElementById('collections').scrollIntoView()}>Shop Now</button>
            <button className="btn btn-outline" onClick={() => document.getElementById('collections').scrollIntoView()}>Explore</button>
          </div>
        </div>
      </section>

      <section className="featured" id="collections">
        <div className="section-header">
          <h2>Featured Curations</h2>
          <p>Handpicked selections for the discerning eye</p>
        </div>
        <div className="product-grid">
          {products.map((product) => (
            <div className="product-card" key={product._id || product.id}>
              <div className="product-img-wrapper">
                <img src={product.image} alt={product.name} className="product-img" />
                <div className="product-overlay">
                  <button className="add-to-cart" onClick={() => addToCart(product)}>Add to Cart</button>
                </div>
              </div>
              <div className="product-info">
                <p className="product-category">{product.category}</p>
                <h3 className="product-title">{product.name}</h3>
                <p className="product-price">₹{product.price}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer>
        <div className="footer-content">
          <div className="footer-col">
            <h3>Shop</h3>
            <a href="#">Men's Watches</a>
            <a href="#">Women's Jewelry</a>
            <a href="#">Leather Goods</a>
            <a href="#">Gift Cards</a>
          </div>
          <div className="footer-col">
            <h3>Help</h3>
            <a href="#">Customer Service</a>
            <a href="#">Return Policy</a>
            <a href="#">Shipping Information</a>
            <a href="#">Track Order</a>
          </div>
          <div className="footer-col">
            <h3>About</h3>
            <a href="#">Our Story</a>
            <a href="#">Sustainability</a>
            <a href="#">Careers</a>
            <a href="#">Press</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 Luxe. All rights reserved. Created for premium portfolio showcase.</p>
        </div>
      </footer>

      {/* Shopping Cart Modal */}
      {isCartOpen && (
        <div className="auth-overlay" onClick={(e) => e.target.className === 'auth-overlay' && setIsCartOpen(false)}>
          <div className="auth-modal" style={{ width: '400px', padding: '2rem' }}>
            <div className="auth-close" onClick={() => setIsCartOpen(false)}>×</div>
            <h2 className="auth-title">Your Cart</h2>
            
            {cart.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'gray', margin: '2rem 0' }}>Your cart is empty.</p>
            ) : (
              <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '1.5rem' }}>
                {cart.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #eee' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <img src={item.image} alt={item.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name}</div>
                        <div style={{ color: 'gray', fontSize: '0.8rem' }}>₹{item.price}</div>
                      </div>
                    </div>
                    <button onClick={() => removeFromCart(idx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
                  </div>
                ))}
              </div>
            )}
            
            {cart.length > 0 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '1.2rem', marginBottom: '1.5rem' }}>
                  <span>Total:</span>
                  <span>₹{cartTotal}</span>
                </div>
                <button className="auth-btn" onClick={handleCheckout}>
                  Proceed to Checkout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    
      <AuthUI />
    </div>
  );
}

export default App;
