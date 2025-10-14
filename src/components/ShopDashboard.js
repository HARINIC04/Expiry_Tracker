// src/components/ShopDashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ExpiryScanner from './ExpiryScanner';
import './Dashboard.css';

const getExpiryInfo = (expiryDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { status: 'expired', days: diffDays, text: 'Expired' };
    if (diffDays <= 60) return { status: 'nearing-expiry', days: diffDays, text: 'Approaching Expiry' };
    return { status: 'safe', days: diffDays, text: 'Long Shelf Life' };
};

function ShopDashboard() {
    const [products, setProducts] = useState([]);
    const [newItemName, setNewItemName] = useState('');
    const [newItemExpiry, setNewItemExpiry] = useState('');
    const [newItemCategory, setNewItemCategory] = useState('Dairy');
    const [editingItem, setEditingItem] = useState(null);
    const [editName, setEditName] = useState('');
    const [editExpiry, setEditExpiry] = useState('');
    const [showScanner, setShowScanner] = useState(false);

    useEffect(() => {
        const getProducts = async () => {
            try {
                const res = await axios.get('http://localhost:8080/api/products');
                setProducts(res.data);
            } catch (err) {
                console.error('Error fetching products:', err);
            }
        };
        getProducts();
    }, []);

    const handleAddItem = async (e) => {
        e.preventDefault();
        if (!newItemName || !newItemExpiry || !newItemCategory) return;
        const newProduct = { name: newItemName, category: newItemCategory, expiry: newItemExpiry };
        try {
            const res = await axios.post('http://localhost:8080/api/products', newProduct);
            setProducts([...products, res.data]);
            setNewItemName('');
            setNewItemExpiry('');
            setNewItemCategory('Dairy');
        } catch (err) {
            console.error('Error adding product:', err);
        }
    };

    const handleDeleteItem = async (idToDelete) => {
        try {
            await axios.delete(`http://localhost:8080/api/products/${idToDelete}`);
            setProducts(products.filter(p => p._id !== idToDelete));
        } catch (err) {
            console.error('Error deleting product:', err);
        }
    };
  
    const handleUpdateItem = async (e) => {
        e.preventDefault();
        const updatedProduct = { name: editName, expiry: editExpiry };
        try {
            const res = await axios.put(`http://localhost:8080/api/products/${editingItem._id}`, updatedProduct);
            setProducts(products.map(p => (p._id === editingItem._id ? res.data : p)));
            setEditingItem(null);
        } catch (err) {
            console.error('Error updating product:', err);
        }
    };

    const handleEditClick = (item) => {
        setEditingItem(item);
        setEditName(item.name);
        setEditExpiry(item.expiry.split('T')[0]);
    };

    const handleScanComplete = (scannedDate) => {
        setNewItemExpiry(scannedDate);
        setShowScanner(false);
    };

    const sortedProducts = [...products].sort((a, b) => new Date(a.expiry) - new Date(b.expiry));
  
    const totalProducts = products.length;
    const approachingExpiryCount = products.filter(p => getExpiryInfo(p.expiry).status === 'nearing-expiry').length;
    const expiredCount = products.filter(p => getExpiryInfo(p.expiry).status === 'expired').length;

    return (
        <div className="dashboard-container">
            {showScanner && (
                <ExpiryScanner onScanComplete={handleScanComplete} onClose={() => setShowScanner(false)} />
            )}

            {editingItem && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Edit Product</h2>
                        <form onSubmit={handleUpdateItem}>
                            <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} />
                            <input type="date" value={editExpiry} onChange={(e) => setEditExpiry(e.target.value)} />
                            <div className="modal-actions">
                                <button type="submit">Save Changes</button>
                                <button type="button" onClick={() => setEditingItem(null)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <header className="dashboard-header">
                <h1>Welcome, Shop Owner!</h1>
                <p>Your inventory at a glance.</p>
            </header>
      
           <div className="summary-cards">
        <div className="summary-card safe">
          <h4 className="card-title"><span role="img" aria-label="box">📦</span> Total Products</h4>
          <span className="count">{totalProducts}</span>
        </div>
        <div className="summary-card approaching">
          <h4 className="card-title"><span role="img" aria-label="timer">⏳</span> Approaching Expiry</h4>
          <span className="count">{approachingExpiryCount}</span>
        </div>
        <div className="summary-card expired">
          <h4 className="card-title"><span role="img" aria-label="warning">❌</span> Expired Items</h4>
          <span className="count">{expiredCount}</span>
        </div>
      </div>

            <div className="dashboard-content">
                <div className="item-form-container">
                    <h3>Add New Product</h3>
                    <form onSubmit={handleAddItem} className="item-form">
                        {/* This is the corrected input field */}
                        <input 
                            type="text" 
                            placeholder="Product Name" 
                            value={newItemName} 
                            onChange={(e) => setNewItemName(e.target.value)} 
                            required
                        />
                        <select value={newItemCategory} onChange={(e) => setNewItemCategory(e.target.value)} required>
                            <option value="Dairy">Dairy</option>
                            <option value="Bakery">Bakery</option>
                            <option value="Pantry">Pantry</option>
                            <option value="Produce">Produce</option>
                            <option value="Meat">Meat</option>
                        </select>
                        <input type="date" value={newItemExpiry} onChange={(e) => setNewItemExpiry(e.target.value)} required/>
                        <button type="button" className="scan-btn" onClick={() => setShowScanner(true)}>Scan Expiry</button>
                        <button type="submit">Add Product</button>
                    </form>
                </div>
        
                <div className="item-list-container">
                    <h3>Inventory Overview</h3>
                    <table className="item-table">
                        <thead>
                            <tr>
                                <th>Product Name</th>
                                <th>Category</th>
                                <th>Expiry Date</th>
                                <th>Days Left</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedProducts.map(product => {
                                const expiryInfo = getExpiryInfo(product.expiry);
                                return (
                                    <tr key={product._id}>
                                        <td>{product.name}</td>
                                        <td>{product.category}</td>
                                        <td>{new Date(product.expiry).toLocaleDateString()}</td>
                                        <td>{expiryInfo.days}</td>
                                        <td>
                                            <span className={`status-pill ${expiryInfo.status}`}>
                                                {expiryInfo.text}
                                            </span>
                                        </td>
                                        <td className="item-actions">
                                            <button className="edit-btn" onClick={() => handleEditClick(product)}>Edit</button>
                                            <button onClick={() => handleDeleteItem(product._id)}>Delete</button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default ShopDashboard;