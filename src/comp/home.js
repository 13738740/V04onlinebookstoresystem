import { useState, useEffect } from "react";
import './home.css';
import { useSearch } from '../contexts/SearchContext';
import { Link } from 'react-router-dom';

const FIREBASE_INVENTORY_URL = 'https://inventory-aff70-default-rtdb.firebaseio.com/BookDetail.json'

const Home = () => {
    const [dataList2, setDataList] = useState([]);
    const [loading2, setLoading] = useState(true);
    const { search: search2 = "" } = useSearch() || {}; 
    const [error2, setError2] = useState(null);
    const [showPopup, setShowPopup] = useState(false);
    const [randomBook, setRandomBook] = useState(null);

    const fetchMessages2 = async () => {
        setLoading(true);
        try {
            const res2 = await fetch(FIREBASE_INVENTORY_URL);
            if (!res2.ok) throw new Error(`Fetch failed: ${res2.status}`);
            const data2 = await res2.json();
            
            let items = [];
            if (!data2) {
                setDataList([]);
            } else if (Array.isArray(data2)) {
                items = data2.map((d, i) => ({ id: i, ...d }));
                setDataList(items);
            } else {
                items = Object.keys(data2).map((key2) => ({ id: key2, ...data2[key2] }));
                items = items.reverse();
                setDataList(items);
            }

            if (items.length > 0 && !randomBook) {
                const randomIndex = Math.floor(Math.random() * items.length);
                setRandomBook(items[randomIndex]);
                setShowPopup(true); 
            }

        } catch (err2) {
            console.error('Error fetching books', err2);
            setError2('Unable to load book data.');
            setDataList([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages2();
    }, []);

    const q = (search2 || '').toLowerCase().trim();
    
    const filtered = dataList2.filter((item2) => {
        if (!q) return true; 
        const book = (item2.Book || '').toLowerCase();
        const author = (item2.Author || '').toLowerCase();
        const isbn = (item2.ISBN || '').toLowerCase();
        return book.includes(q) || author.includes(q) || isbn.includes(q);
    });

    return (
        <div className="home">
            {showPopup && randomBook && (
                <div className="popup-overlay">
                    <div className="popup-content">
                        <button className="close-btn" onClick={() => setShowPopup(false)}>&times;</button>
                        <h2>Featured Book!</h2>
                        <img 
                            src={randomBook.Cover || randomBook.ImageUrl} 
                            alt={randomBook.Book} 
                            className="popup-img"
                        />
                        <h3>{randomBook.Book}</h3>
                        <p>By: {randomBook.Author}</p>
                        <Link to={`/shop?id=${randomBook.id}`} className="popup-shop-btn" onClick={() => setShowPopup(false)}>
                            Shop This Book
                        </Link>
                    </div>
                </div>
            )}

            <div className="container">
                <h1>Welcome to the Bookstore</h1>
            </div>

            <div className="search-status" style={{ padding: '0 60px', color: '#4b3621', minHeight: '30px' }}>
                {loading2 && <p>Loading...</p>}
                {error2 && <p style={{ color: 'crimson' }}>{error2}</p>}
                
                {q && filtered.length === 0 && !loading2 && (
                    <p>No results found for "{search2}"</p>
                )}
            </div>

            <div className="display2">
                {filtered.map((item2) => (
                    <div key={item2.id} className="item2">
                        <img src={item2.Cover || item2.ImageUrl} alt={item2.Book} style={{ width: '85%' }} />
                        <div className="book-info">
                            <h3>{item2.Book}</h3>
                            <p className="author">By: {item2.Author}</p>
                            <div className="book-meta">
                                {item2.Price ? `$${Number(item2.Price).toFixed(2)}` : "Price N/A"}
                            </div>
                            <Link to={`/shop?id=${item2.id}`} className="link">Shop Now</Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Home;