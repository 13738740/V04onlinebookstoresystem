import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ref, onValue, update } from "firebase/database";
import { useAuth0 } from '@auth0/auth0-react';
import { useSearch } from '../contexts/SearchContext';
import { db } from './firebase';
import './shop.css';

const Shop = () => {
    const { user, isAuthenticated, loginWithRedirect } = useAuth0();
    const { search } = useSearch();
    const [books, setBooks] = useState([]);
    const [cart, setCart] = useState([]);
    const [statusMessage, setStatusMessage] = useState("");

    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const linkedBookId = queryParams.get('id');

    useEffect(() => {
        const booksRef = ref(db, 'BookDetail'); 
        onValue(booksRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const bookList = Object.keys(data).map(key => ({ id: key, ...data[key] }));
                setBooks(bookList);
            }
        });
    }, []);

    const displayBooks = books.filter(book => {
        if (linkedBookId && book.id !== linkedBookId) return false;
        const searchTerm = (search || '').toLowerCase();
        return (
            book.Book?.toLowerCase().includes(searchTerm) ||
            book.Author?.toLowerCase().includes(searchTerm) ||
            book.ISBN?.toLowerCase().includes(searchTerm)
        );
    });

    const addToCart = (book) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.id === book.id);
            if (existingItem) {
                if (existingItem.quantity < book.Stock) {
                    return prevCart.map(item => 
                        item.id === book.id ? { ...item, quantity: item.quantity + 1 } : item
                    );
                } else {
                    alert("No more stock available!");
                    return prevCart;
                }
            }
            return [...prevCart, { ...book, quantity: 1 }];
        });
        setStatusMessage(`${book.Book} added!`);
        setTimeout(() => setStatusMessage(""), 2000);
    };

    const removeFromCart = (bookId) => {
        setCart(prevCart => prevCart.filter(item => item.id !== bookId));
    };

    const handleCheckout = async () => {
        if (!isAuthenticated) {
            alert("Please login to complete your purchase.");
            loginWithRedirect();
            return;
        }

        if (cart.length === 0) return;

        const confirmPurchase = window.confirm("Confirm your purchase?");
        if (!confirmPurchase) return;

        try {
            const updates = {};
            cart.forEach(item => {
                const newStock = Number(item.Stock) - item.quantity;
                updates[`/BookDetail/${item.id}/Stock`] = newStock;
            });
            
            await update(ref(db), updates);
            
            // 2. Success UI
            alert("Order Successful! Your books are on the way.");
            setStatusMessage(`Order confirmed! Thank you.`);
            setCart([]);
            
        } catch (error) {
            console.error("Firebase Update Error:", error);
            alert("Checkout failed. Please check your connection.");
        }
    };

    return (
        <div className="shop-page-layout">
            <div className="shop-main-content">
                <div className="content-header">
                    <h2>{search ? `Search results for "${search}"` : "Our Collection"}</h2>
                    {statusMessage && <div className="status-banner">{statusMessage}</div>}
                </div>
                <div className="shop-display-grid"> 
                    {displayBooks.map(book => (
                        <div key={book.id} className="shop-book-card">
                            <img src={book.Cover} alt={book.Book} className="shop-book-img" />
                            <div className="shop-book-info">
                                <h3>{book.Book}</h3>
                                <p className="price">${book.Price}</p>
                                <button className="shop-add-btn" onClick={() => addToCart(book)}>
                                    Add to Cart
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="cart-sidebar">
                <h3>Shopping Cart ({cart.reduce((a, b) => a + b.quantity, 0)})</h3>
                <div className="cart-items-container">
                    {cart.length === 0 ? (
                        <p className="empty-msg">Your cart is empty.</p>
                    ) : (
                        cart.map((item) => (
                            <div key={item.id} className="sidebar-cart-item">
                                <div className="item-info">
                                    <span className="cart-book-name">{item.Book} x{item.quantity}</span>
                                </div>
                                <button onClick={() => removeFromCart(item.id)} className="remove-item">×</button>
                            </div>
                        ))
                    )}
                </div>
                {cart.length > 0 && (
                    <div className="cart-footer">
                        <div className="total-row">
                            Total: ${cart.reduce((acc, curr) => acc + (parseFloat(curr.Price) * curr.quantity), 0).toFixed(2)}
                        </div>
                        <button className="checkout-btn" onClick={handleCheckout}>
                            Confirm Purchase
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Shop;