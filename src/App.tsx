import React, { useState, useEffect } from 'react';
import { Heart, ShoppingCart, LogOut, User, Search, X, Trash2, Plus, Minus, Share2, ArrowLeft } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description?: string;
  image?: string;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface UserType {
  id: string;
  name: string;
  email: string;
}

const API_URL = 'http://localhost:5000/api';

const apiFetch = async (endpoint: string, method: string = 'GET', body?: any) => {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const options = { method, headers, body: body ? JSON.stringify(body) : null };
  const response = await fetch(`${API_URL}${endpoint}`, options);
  if (!response.ok) throw await response.json();
  return response.json();
};

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [editName, setEditName] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      setIsLoggedIn(true);
      const userData = JSON.parse(user);
      setCurrentUser(userData);
      setEditName(userData.name);
      loadUserData(userData.id);
    }
  }, []);

  const loadUserData = async (userId: string) => {
    try {
      const savedCart = localStorage.getItem(`cart_${userId}`);
      const savedWishlist = localStorage.getItem(`wishlist_${userId}`);
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch (err) {
      console.error('Error loading user data:', err);
    }
  };

  const saveUserCart = (cartData: CartItem[]) => {
    if (currentUser) {
      localStorage.setItem(`cart_${currentUser.id}`, JSON.stringify(cartData));
    }
  };

  const saveUserWishlist = (wishlistData: Product[]) => {
    if (currentUser) {
      localStorage.setItem(`wishlist_${currentUser.id}`, JSON.stringify(wishlistData));
    }
  };

  useEffect(() => {
    if (isLoggedIn) fetchProducts();
  }, [selectedCategory, isLoggedIn]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      let endpoint = '/products';
      if (selectedCategory !== 'all') endpoint += `?category=${selectedCategory}`;
      const data = await apiFetch(endpoint);
      setProducts(data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Email and password required');
      return;
    }
    try {
      setLoading(true);
      const response = await apiFetch('/auth/login', 'POST', { email, password });
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setCurrentUser(response.user);
      setIsLoggedIn(true);
      setEmail('');
      setPassword('');
    } catch (err) {
      setError('Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setError('All fields required');
      return;
    }
    try {
      setLoading(true);
      const response = await apiFetch('/auth/register', 'POST', { name, email, password });
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setCurrentUser(response.user);
      setIsLoggedIn(true);
      setName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setCurrentUser(null);
    setUserMenuOpen(false);
    setCart([]);
    setWishlist([]);
  };

  const toggleWishlist = (product) => {
    const exists = wishlist.some(p => p.id === product.id);
    let updatedWishlist;
    if (exists) {
      updatedWishlist = wishlist.filter(p => p.id !== product.id);
    } else {
      updatedWishlist = [...wishlist, product];
    }
    setWishlist(updatedWishlist);
    saveUserWishlist(updatedWishlist);
  };

  const isInWishlist = (id) => wishlist.some(p => p.id === id);

  const addToCart = (product) => {
    let updatedCart;
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      updatedCart = cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
    } else {
      updatedCart = [...cart, { id: product.id, name: product.name, price: product.price, quantity: 1, image: product.image || '' }];
    }
    setCart(updatedCart);
    saveUserCart(updatedCart);
  };

  const updateQuantity = (id, qty) => {
    let updatedCart;
    if (qty <= 0) {
      updatedCart = cart.filter(item => item.id !== id);
    } else {
      updatedCart = cart.map(item => item.id === id ? { ...item, quantity: qty } : item);
    }
    setCart(updatedCart);
    saveUserCart(updatedCart);
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-100 via-rose-100 to-pink-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 border-4 border-amber-200">
          <h1 className="text-5xl font-bold text-transparent bg-gradient-to-r from-amber-700 via-rose-600 to-pink-600 bg-clip-text text-center mb-2">✨ BeautyHub</h1>
          <p className="text-amber-700 text-center mb-8 text-lg font-semibold">Luxury Beauty Products</p>

          {error && <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-xl text-sm font-semibold">{error}</div>}

          {!isNewUser ? (
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-center text-amber-900 mb-6">Welcome Back</h2>
              <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-rose-500 transition bg-amber-50" />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-rose-500 transition bg-amber-50" />
              <button onClick={handleLogin} disabled={loading} className="w-full bg-gradient-to-r from-amber-600 via-rose-500 to-pink-600 text-white py-3 rounded-xl font-bold hover:shadow-lg transition disabled:opacity-50">{loading ? 'Logging in...' : 'Login'}</button>
              <button onClick={() => { setIsNewUser(true); setError(''); }} className="w-full text-amber-700 py-2 font-semibold hover:text-rose-600">New user? Create Account</button>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-center text-amber-900 mb-6">Create Account</h2>
              <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-rose-500 transition bg-amber-50" />
              <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-rose-500 transition bg-amber-50" />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-rose-500 transition bg-amber-50" />
              <button onClick={handleRegister} disabled={loading} className="w-full bg-gradient-to-r from-amber-600 via-rose-500 to-pink-600 text-white py-3 rounded-xl font-bold hover:shadow-lg transition disabled:opacity-50">{loading ? 'Registering...' : 'Create Account'}</button>
              <button onClick={() => { setIsNewUser(false); setError(''); }} className="w-full text-amber-700 py-2 font-semibold hover:text-rose-600">Already have account? Login</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (showCart) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <header className="bg-white shadow-sm sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
            <button onClick={() => setShowCart(false)} className="flex items-center gap-2 text-purple-600 hover:text-indigo-600 font-bold"><ArrowLeft size={24} /> Back</button>
            <h1 className="flex-1 text-2xl font-bold text-gray-900">Shopping Cart</h1>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-8">
          {cart.length === 0 ? (
            <div className="text-center py-20"><ShoppingCart size={64} className="mx-auto text-gray-300 mb-4" /><p className="text-gray-500 text-xl">Your cart is empty</p></div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2"><div className="space-y-4">{cart.map(item => (
                <div key={item.id} className="bg-white rounded-2xl shadow-sm p-6 flex gap-6">
                  <img src={item.image} alt={item.name} className="w-32 h-32 object-cover rounded-xl" />
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-900">{item.name}</h3>
                    <p className="text-purple-600 font-bold text-2xl mt-2">₹{item.price}</p>
                    <div className="flex items-center gap-4 mt-4">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2 hover:bg-gray-200 rounded-lg transition"><Minus size={20} /></button>
                      <span className="font-bold text-lg w-8 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2 hover:bg-gray-200 rounded-lg transition"><Plus size={20} /></button>
                      <button onClick={() => updateQuantity(item.id, 0)} className="ml-auto text-red-600 hover:text-red-700"><Trash2 size={20} /></button>
                    </div>
                  </div>
                </div>
              ))}</div></div>

              <div className="lg:col-span-1"><div className="bg-white rounded-2xl shadow-sm p-8 sticky top-20 space-y-6">
                <h2 className="text-2xl font-bold text-gray-900">Order Summary</h2>
                <div className="space-y-3 border-t-2 border-gray-200 pt-4">
                  <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{cartTotal}</span></div>
                  <div className="flex justify-between text-gray-600"><span>Delivery</span><span className="text-green-600 font-semibold">FREE</span></div>
                  <div className="flex justify-between text-gray-600"><span>Tax</span><span>₹{Math.round(cartTotal * 0.18)}</span></div>
                </div>
                <div className="border-t-2 border-gray-200 pt-4 flex justify-between text-2xl font-bold text-gray-900">
                  <span>Total</span>
                  <span className="text-transparent bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text">₹{cartTotal + Math.round(cartTotal * 0.18)}</span>
                </div>
                <button className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition">Checkout</button>
              </div></div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (showWishlist) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <header className="bg-white shadow-sm sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
            <button onClick={() => setShowWishlist(false)} className="flex items-center gap-2 text-purple-600 hover:text-indigo-600 font-bold"><ArrowLeft size={24} /> Back</button>
            <h1 className="flex-1 text-2xl font-bold text-gray-900">My Wishlist ({wishlist.length})</h1>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-8">
          {wishlist.length === 0 ? (
            <div className="text-center py-20"><Heart size={64} className="mx-auto text-gray-300 mb-4" /><p className="text-gray-500 text-xl">Your wishlist is empty</p></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlist.map(item => (
                <div key={item.id} onClick={() => { setSelectedProduct(item); setShowWishlist(false); }} className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-lg transition cursor-pointer group">
                  <div className="relative bg-gray-100 h-64 flex items-center justify-center overflow-hidden">
                    {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" /> : <div className="text-6xl">{item.category === 'skin care' ? '🧴' : '👁️'}</div>}
                    <button onClick={(e) => { e.stopPropagation(); toggleWishlist(item); }} className="absolute top-4 right-4 p-3 bg-red-100 rounded-full"><Heart size={20} className="text-red-600 fill-red-600" /></button>
                  </div>
                  <div className="p-6">
                    <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{item.name}</h3>
                    <p className="text-purple-600 font-semibold capitalize mb-3">{item.category}</p>
                    <p className="text-3xl font-bold text-transparent bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text mb-4">₹{item.price}</p>
                    <button onClick={(e) => { e.stopPropagation(); addToCart(item); }} className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-2 rounded-xl font-semibold hover:shadow-lg transition">Add to Cart</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (selectedProduct) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <header className="bg-white shadow-sm sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-6 py-4"><button onClick={() => setSelectedProduct(null)} className="flex items-center gap-2 text-purple-600 hover:text-indigo-600 font-bold"><ArrowLeft size={24} /> Back to Shopping</button></div>
        </header>

        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="bg-white rounded-2xl shadow-lg p-12 flex items-center justify-center h-96">
              {selectedProduct.image ? <img src={selectedProduct.image} alt={selectedProduct.name} className="max-w-full max-h-full object-contain" /> : <div className="text-8xl">🧴</div>}
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-purple-600 font-semibold capitalize mb-2">{selectedProduct.category}</p>
                <h1 className="text-5xl font-bold text-gray-900 mb-4">{selectedProduct.name}</h1>
                <p className="text-5xl font-bold text-transparent bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text">₹{selectedProduct.price}</p>
              </div>

              <p className="text-gray-600 text-lg">{selectedProduct.description || 'Premium quality beauty product'}</p>

              <div className="space-y-3 bg-gradient-to-br from-purple-50 to-indigo-50 p-6 rounded-2xl">
                <div className="flex items-center gap-3"><span className="text-2xl">✨</span><span className="text-gray-700 font-medium">Premium Quality</span></div>
                <div className="flex items-center gap-3"><span className="text-2xl">🚚</span><span className="text-gray-700 font-medium">Free Delivery</span></div>
                <div className="flex items-center gap-3"><span className="text-2xl">↩️</span><span className="text-gray-700 font-medium">15 Day Returns</span></div>
              </div>

              <div className="space-y-3 pt-4">
                <button onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }} className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition">Add to Cart</button>
                <button onClick={() => toggleWishlist(selectedProduct)} className={`w-full py-4 rounded-xl font-bold text-lg transition border-2 ${isInWishlist(selectedProduct.id) ? 'border-purple-600 text-purple-600 bg-purple-50' : 'border-gray-300 text-gray-700'}`}>{isInWishlist(selectedProduct.id) ? '❤️ In Wishlist' : '🤍 Add to Wishlist'}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-sm sticky top-0 z-40 h-20 flex items-center">
        <div className="w-full px-8 py-4 flex items-center justify-between gap-8">
          <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text whitespace-nowrap">BeautyHub</h1>
          
          <div className="flex-1">
            <div className="relative"><input type="text" placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition" />{searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-12 top-3.5 text-gray-400 hover:text-gray-600"><X size={20} /></button>}<Search size={20} className="absolute right-4 top-3.5 text-gray-400" /></div>
          </div>

          <div className="flex items-center gap-6 whitespace-nowrap">
            <button onClick={() => setShowWishlist(true)} className="relative text-gray-600 hover:text-purple-600 transition">
              <Heart size={28} />
              {wishlist.length > 0 && <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">{wishlist.length}</span>}
            </button>

            <button onClick={() => setShowCart(true)} className="relative text-gray-600 hover:text-purple-600 transition">
              <ShoppingCart size={28} />
              {cart.length > 0 && <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">{cart.length}</span>}
            </button>

            <div className="relative">
              <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition">
                <User size={28} />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-lg z-50 border-2 border-gray-200 overflow-hidden">
                  <button onClick={() => { setShowEditProfile(true); setUserMenuOpen(false); }} className="w-full text-left px-6 py-4 hover:bg-purple-50 flex items-center gap-3 border-b border-gray-200 transition"><User size={20} className="text-purple-600" /> <span className="font-semibold">Edit Profile</span></button>
                  <button onClick={handleLogout} className="w-full text-left px-6 py-4 hover:bg-red-50 text-red-600 flex items-center gap-3 transition"><LogOut size={20} /> <span className="font-semibold">Logout</span></button>
                </div>
              )}
            </div>
          </div>
        </div>

      </header>

      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-b-2 border-purple-200 sticky top-20 z-30">
        <div className="w-full px-8 py-4 flex gap-8 overflow-x-auto">
          <button onClick={() => setSelectedCategory('all')} className={`font-bold whitespace-nowrap pb-2 border-b-3 transition ${selectedCategory === 'all' ? 'text-purple-600 border-purple-600' : 'text-gray-600 hover:text-purple-600'}`}>All Products</button>
          {['skin care', 'eyes', 'face', 'perfumes'].map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`font-bold whitespace-nowrap pb-2 border-b-3 transition capitalize ${selectedCategory === cat ? 'text-purple-600 border-purple-600' : 'text-gray-600 hover:text-purple-600'}`}>{cat}</button>
          ))}
        </div>
      </div>

      <div className="w-full px-8 py-12">
        {loading ? <p className="text-center text-gray-500">Loading...</p> : filteredProducts.length === 0 ? <p className="text-center text-gray-500">No products found</p> : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {filteredProducts.map(product => (
              <div key={product.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition group border-2 border-amber-100 hover:border-rose-300">
                <div onClick={() => setSelectedProduct(product)} className="relative bg-gradient-to-br from-amber-50 to-rose-50 h-72 flex items-center justify-center overflow-hidden cursor-pointer">
                  {product.image ? <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" /> : <div className="text-6xl">🧴</div>}
                  <button onClick={(e) => { e.stopPropagation(); toggleWishlist(product); }} className={`absolute top-4 right-4 p-3 rounded-full transition shadow-lg ${isInWishlist(product.id) ? 'bg-rose-100' : 'bg-white hover:bg-amber-100'}`}><Heart size={22} className={isInWishlist(product.id) ? 'text-rose-600 fill-rose-600' : 'text-amber-600'} fill={isInWishlist(product.id) ? 'currentColor' : 'none'} /></button>
                </div>
                <div className="p-6">
                  <h3 onClick={() => setSelectedProduct(product)} className="font-bold text-gray-900 text-lg mb-2 line-clamp-2 cursor-pointer hover:text-rose-600 transition">{product.name}</h3>
                  <p className="text-amber-700 font-semibold capitalize mb-4 text-sm">{product.category}</p>
                  <p className="text-3xl font-bold text-transparent bg-gradient-to-r from-amber-600 via-rose-500 to-pink-600 bg-clip-text mb-4">₹{product.price}</p>
                  <button onClick={() => addToCart(product)} className="w-full bg-gradient-to-r from-amber-500 via-rose-500 to-pink-500 text-white py-3 rounded-xl font-bold hover:shadow-lg transition flex items-center justify-center gap-2 hover:scale-105"><ShoppingCart size={20} /> Add to Cart</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showEditProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
            <h2 className="text-3xl font-bold mb-6 text-gray-900">Edit Profile</h2>
            <div className="space-y-4">
              <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition" placeholder="Name" />
              <input type="email" value={currentUser?.email} disabled className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50" placeholder="Email" />
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowEditProfile(false)} className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition font-bold">Cancel</button>
              <button onClick={() => { if (currentUser) { const updated = { ...currentUser, name: editName }; setCurrentUser(updated); localStorage.setItem('user', JSON.stringify(updated)); setShowEditProfile(false); } }} className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:shadow-lg transition font-bold">Update</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;