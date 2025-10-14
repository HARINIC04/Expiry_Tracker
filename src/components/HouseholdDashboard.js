// src/components/HouseholdDashboard.js
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './Dashboard.css';

const getExpiryInfo = (expiryDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { status: 'expired', days: diffDays, text: 'Expired' };
    if (diffDays <= 7) return { status: 'nearing-expiry', days: diffDays, text: 'Approaching Expiry' };
    return { status: 'safe', days: diffDays, text: 'Long Shelf Life' };
};

const apiKey = '1b3351e880724a529a3ee7d12cb2816e';

function HouseholdDashboard() {
    // --- STATE MANAGEMENT ---
    const [ingredients, setIngredients] = useState([]);
    const [newItemName, setNewItemName] = useState('');
    const [newItemExpiry, setNewItemExpiry] = useState('');
    const [newItemCategory, setNewItemCategory] = useState('Dairy');
    
    const [recipes, setRecipes] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedIngredients, setSelectedIngredients] = useState([]);
    
    const [editingItem, setEditingItem] = useState(null);
    const [editName, setEditName] = useState('');
    const [editExpiry, setEditExpiry] = useState('');

    const recipesRef = useRef(null);

    // --- DATA FETCHING ---
    useEffect(() => {
        const getIngredients = async () => {
            try {
                const res = await axios.get('http://localhost:8080/api/products');
                setIngredients(res.data);
            } catch (err) {
                console.error('Error fetching ingredients:', err);
            }
        };
        getIngredients();
    }, []);

    useEffect(() => {
        if (recipes.length > 0) {
            recipesRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [recipes]);
  
    // --- HANDLER FUNCTIONS ---
    const handleAddItem = async (e) => {
        e.preventDefault();
        if (!newItemName || !newItemExpiry || !newItemCategory) return;
        const newIngredient = { name: newItemName, category: newItemCategory, expiry: newItemExpiry };
        try {
            const res = await axios.post('http://localhost:8080/api/products', newIngredient);
            setIngredients([...ingredients, res.data]);
            setNewItemName('');
            setNewItemExpiry('');
            setNewItemCategory('Dairy');
        } catch (err) {
            console.error('Error adding ingredient:', err);
        }
    };

    const handleDeleteItem = async (idToDelete) => {
        try {
            await axios.delete(`http://localhost:8080/api/products/${idToDelete}`);
            setIngredients(ingredients.filter(i => i._id !== idToDelete));
        } catch (err) {
            console.error('Error deleting ingredient:', err);
        }
    };
  
    const handleUpdateItem = async (e) => {
        e.preventDefault();
        const updatedIngredient = { name: editName, expiry: editExpiry };
        try {
            const res = await axios.put(`http://localhost:8080/api/products/${editingItem._id}`, updatedIngredient);
            setIngredients(ingredients.map(i => (i._id === editingItem._id ? res.data : i)));
            setEditingItem(null);
        } catch (err) {
            console.error('Error updating ingredient:', err);
        }
    };

    const handleEditClick = (item) => {
        setEditingItem(item);
        setEditName(item.name);
        setEditExpiry(item.expiry.split('T')[0]);
    };
    
    const handleIngredientSelect = (ingredientName) => {
        setSelectedIngredients(prev =>
            prev.includes(ingredientName)
                ? prev.filter(name => name !== ingredientName)
                : [...prev, ingredientName]
        );
    };

    const findRecipes = async () => {
        if (selectedIngredients.length === 0) return;
        setIsLoading(true);
        setRecipes([]);
        const ingredientsString = selectedIngredients.join(',');
        const url = `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${ingredientsString}&number=5&apiKey=${apiKey}`;
        try {
            const response = await fetch(url);
            const data = await response.json();
            setRecipes(data);
        } catch (error) { console.error("Failed to fetch recipes:", error); }
        setIsLoading(false);
    };

    // --- DERIVED STATE & SORTING ---
    const sortedIngredients = [...ingredients].sort((a, b) => new Date(a.expiry) - new Date(b.expiry));
  
    const totalItems = ingredients.length;
    const approachingExpiryCount = ingredients.filter(i => getExpiryInfo(i.expiry).status === 'nearing-expiry').length;
    const expiredCount = ingredients.filter(i => getExpiryInfo(i.expiry).status === 'expired').length;

    // --- JSX RENDER ---
    return (
        <div className="dashboard-container">
            {editingItem && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Edit Ingredient</h2>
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
                <h1>Hello, User!</h1>
                <p>Your pantry at a glance.</p>
            </header>
      
            <div className="summary-cards">
        <div className="summary-card safe">
          <h4 className="card-title"><span role="img" aria-label="list">📋</span> Total Items</h4>
          <span className="count">{totalItems}</span>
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
                    <h3>Add New Ingredient</h3>
                    <form onSubmit={handleAddItem} className="item-form">
                        <input type="text" placeholder="Ingredient Name" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} required/>
                        <select value={newItemCategory} onChange={(e) => setNewItemCategory(e.target.value)} required>
                            <option value="Dairy">Dairy</option>
                            <option value="Produce">Produce</option>
                            <option value="Pantry">Pantry</option>
                            <option value="Bakery">Bakery</option>
                            <option value="Meat">Meat</option>
                        </select>
                        <input type="date" value={newItemExpiry} onChange={(e) => setNewItemExpiry(e.target.value)} required/>
                        <button type="submit">Add Ingredient</button>
                    </form>
                </div>
                <div className="item-list-container">
                    <h3>My Pantry Items</h3>
                    <table className="item-table">
                        <thead>
                            <tr>
                                <th>Ingredient Name</th>
                                <th>Category</th>
                                <th>Expiry Date</th>
                                <th>Days Left</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedIngredients.map(ingredient => {
                                const expiryInfo = getExpiryInfo(ingredient.expiry);
                                return (
                                    <tr key={ingredient._id}>
                                        <td>
                                            <label className="checkbox-label">
                                                <input type="checkbox" checked={selectedIngredients.includes(ingredient.name)} onChange={() => handleIngredientSelect(ingredient.name)} />
                                                <strong>{ingredient.name}</strong>
                                            </label>
                                        </td>
                                        <td>{ingredient.category}</td>
                                        <td>{new Date(ingredient.expiry).toLocaleDateString()}</td>
                                        <td>{expiryInfo.days}</td>
                                        <td><span className={`status-pill ${expiryInfo.status}`}>{expiryInfo.text}</span></td>
                                        <td className="item-actions">
                                            <button className="edit-btn" onClick={() => handleEditClick(ingredient)}>Edit</button>
                                            <button onClick={() => handleDeleteItem(ingredient._id)}>Delete</button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    <button className="find-recipes-btn" onClick={findRecipes} disabled={selectedIngredients.length === 0}>Find Recipes</button>
                </div>
            </div>
            <div className="recipes-container" ref={recipesRef}>
                {isLoading && <p>Finding recipes...</p>}
                {recipes.length > 0 && <h2>Recipe Suggestions</h2>}
                <div className="recipes-grid">
                    {recipes.map(recipe => (
                        <div key={recipe.id} className="recipe-card">
                            <img src={recipe.image} alt={recipe.title} />
                            <div className="recipe-card-content">
                                <h3>{recipe.title}</h3>
                                <a href={`https://spoonacular.com/recipes/${recipe.title.replace(/\s/g, '-')}-${recipe.id}`} target="_blank" rel="noopener noreferrer">View Recipe</a>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default HouseholdDashboard;