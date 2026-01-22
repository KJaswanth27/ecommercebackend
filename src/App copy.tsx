import React, { useState, useEffect } from 'react';
import { Heart, ShoppingCart, LogOut, User, Search, Menu, X, Trash2, Plus, Minus, Share2 } from 'lucide-react';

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
  const headers: any = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  
  const options: any = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const response = await fetch(`${API_URL}${endpoint}`, options);
  if (!response.ok) throw await response.json();
  return response.json();
};

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [editName, setEditName] = useState('');
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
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
    }
  }, []);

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
    } catch (err: any) {
      setError(err.error || 'Login failed');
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
    } catch (err: any) {
      setError(err.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setCurrentUser(null);
  };

  const toggleWishlist = (product: Product) => {
    const exists = wishlist.some(p => p.id === product.id);
    if (exists) {
      setWishlist(wishlist.filter(p => p.id !== product.id));
    } else {
      setWishlist([...wishlist, product]);
    }
  };

  const isInWishlist = (id: string) => wishlist.some(p => p.id === id);

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { id: product.id, name: product.name, price: product.price, quantity: 1, image: product.image || '' }]);
    }
  };

  const updateQuantity = (id: string, qty: number) => {
    if (qty <= 0) {
      setCart(cart.filter(item => item.id !== id));
    } else {
      setCart(cart.map(item => item.id === id ? { ...item, quantity: qty } : item));
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <h1 className="text-4xl font-bold text-rose-600 text-center mb-2">BeautyHub</h1>
          <p className="text-gray-500 text-center mb-8">Premium Beauty Products</p>

          {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}

          {!isNewUser ? (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">Login</h2>
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400" />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400" />
              <button onClick={handleLogin} disabled={loading} className="w-full bg-gradient-to-r from-rose-400 to-rose-600 text-white py-3 rounded-lg font-semibold hover:from-rose-500 hover:to-rose-700 transition disabled:opacity-50">{loading ? 'Logging in...' : 'Login'}</button>
              <button onClick={() => { setIsNewUser(true); setError(''); }} className="w-full text-rose-600 py-2 font-semibold hover:underline">New user? Register</button>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">Register</h2>
              <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400" />
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400" />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400" />
              <button onClick={handleRegister} disabled={loading} className="w-full bg-gradient-to-r from-rose-400 to-rose-600 text-white py-3 rounded-lg font-semibold hover:from-rose-500 hover:to-rose-700 transition disabled:opacity-50">{loading ? 'Registering...' : 'Register'}</button>
              <button onClick={() => { setIsNewUser(false); setError(''); }} className="w-full text-rose-600 py-2 font-semibold hover:underline">Have account? Login</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (selectedProduct) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <button onClick={() => setSelectedProduct(null)} className="text-2xl font-bold text-rose-600">← Back</button>
            <div className="flex items-center gap-4">
              <button className="text-gray-700 hover:text-rose-600"><Heart size={24} fill={isInWishlist(selectedProduct.id) ? 'currentColor' : 'none'} /></button>
              <button onClick={() => setShowCart(!showCart)} className="relative text-gray-700 hover:text-rose-600"><ShoppingCart size={24} />{cart.length > 0 && <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{cart.length}</span>}</button>
            </div>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl shadow-lg p-8 flex items-center justify-center h-96">
              {selectedProduct.image ? <img src={selectedProduct.image} alt={selectedProduct.name} className="max-w-full max-h-full object-contain" /> : <div className="text-8xl">{selectedProduct.category === 'skin care' ? '🧴' : selectedProduct.category === 'eyes' ? '👁️' : selectedProduct.category === 'face' ? '🎭' : '💐'}</div>}
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <h1 className="text-4xl font-bold text-gray-800 mb-2">{selectedProduct.name}</h1>
              <p className="text-gray-500 capitalize mb-4">{selectedProduct.category}</p>
              
              <div className="flex items-center gap-4 mb-6">
                <span className="text-4xl font-bold text-rose-600">₹{selectedProduct.price}</span>
                <button className="p-2 rounded-full bg-gray-100 hover:bg-gray-200"><Share2 size={20} /></button>
              </div>

              <p className="text-gray-600 mb-6">{selectedProduct.description || 'Premium quality product'}</p>

              <div className="space-y-3 mb-6 bg-pink-50 p-4 rounded-lg">
                <div className="flex items-center gap-2"><span className="text-2xl">✓</span><span>Made with Premium Materials</span></div>
                <div className="flex items-center gap-2"><span className="text-2xl">✓</span><span>Free Delivery</span></div>
                <div className="flex items-center gap-2"><span className="text-2xl">✓</span><span>15 Day Easy Returns</span></div>
              </div>

              <div className="space-y-3">
                <button onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }} className="w-full bg-gradient-to-r from-rose-400 to-rose-600 text-white py-4 rounded-lg font-bold text-lg hover:from-rose-500 hover:to-rose-700 transition">Add to Cart</button>
                <button onClick={() => toggleWishlist(selectedProduct)} className={`w-full py-4 rounded-lg font-bold text-lg transition border-2 ${isInWishlist(selectedProduct.id) ? 'border-rose-600 text-rose-600 bg-rose-50' : 'border-gray-300 text-gray-700 hover:border-rose-600'}`}>{isInWishlist(selectedProduct.id) ? '❤️ Added to Wishlist' : '♡ Add to Wishlist'}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-400 to-pink-600 bg-clip-text text-transparent">BeautyHub</h1>
            <div className="flex items-center gap-4">
              <button onClick={() => setShowWishlist(!showWishlist)} className="relative text-gray-700 hover:text-rose-600"><Heart size={24} />{wishlist.length > 0 && <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{wishlist.length}</span>}</button>
              <button onClick={() => setShowCart(!showCart)} className="relative text-gray-700 hover:text-rose-600"><ShoppingCart size={24} />{cart.length > 0 && <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{cart.length}</span>}</button>
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 text-gray-700 hover:text-rose-600"><User size={24} /><span className="hidden sm:inline text-sm font-semibold">{currentUser?.name}</span></button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-50 border border-gray-200">
                    <button onClick={() => { setShowEditProfile(true); setUserMenuOpen(false); }} className="w-full text-left px-4 py-3 hover:bg-rose-50 flex items-center gap-2 border-b"><User size={18} /> Edit Profile</button>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 flex items-center gap-2"><LogOut size={18} /> Logout</button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="relative"><input type="text" placeholder="Search 'Beauty Products'" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-rose-400 pl-12" /><Search size={20} className="absolute left-4 top-3.5 text-gray-400" /></div>
        </div>
        <div className="bg-gray-50 border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-4 flex gap-6 overflow-x-auto">
            <button onClick={() => setSelectedCategory('all')} className={`font-semibold whitespace-nowrap pb-2 border-b-2 transition ${selectedCategory === 'all' ? 'text-rose-600 border-rose-600' : 'text-gray-600 border-transparent hover:text-rose-600'}`}>All Products</button>
            {['skin care', 'eyes', 'face', 'perfumes'].map(cat => (
              <button key={cat} onClick={() => setSelectedCategory(cat)} className={`font-semibold whitespace-nowrap pb-2 border-b-2 transition capitalize ${selectedCategory === cat ? 'text-rose-600 border-rose-600' : 'text-gray-600 border-transparent hover:text-rose-600'}`}>{cat}</button>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? <div className="text-center py-12"><p className="text-gray-500">Loading products...</p></div> : filteredProducts.length === 0 ? <div className="text-center py-12"><p className="text-gray-500">No products found</p></div> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <div key={product.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden group">
                <div onClick={() => setSelectedProduct(product)} className="relative bg-gray-100 h-64 flex items-center justify-center overflow-hidden cursor-pointer">
                  {product.image ? <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" /> : <div className="text-6xl">{product.category === 'skin care' ? '🧴' : product.category === 'eyes' ? '👁️' : product.category === 'face' ? '🎭' : '💐'}</div>}
                  <button onClick={(e) => { e.stopPropagation(); toggleWishlist(product); }} className={`absolute top-4 right-4 p-2 rounded-full transition ${isInWishlist(product.id) ? 'bg-red-100' : 'bg-white hover:bg-gray-100'}`}><Heart size={20} className={isInWishlist(product.id) ? 'text-red-600 fill-red-600' : 'text-gray-600'} fill={isInWishlist(product.id) ? 'currentColor' : 'none'} /></button>
                </div>
                <div className="p-4">
                  <h3 onClick={() => setSelectedProduct(product)} className="font-semibold text-gray-800 text-sm mb-2 line-clamp-2 cursor-pointer hover:text-rose-600">{product.name}</h3>
                  <p className="text-xs text-gray-500 capitalize mb-3">{product.category}</p>
                  <p className="text-2xl font-bold text-rose-600 mb-4">₹{product.price}</p>
                  <button onClick={() => addToCart(product)} className="w-full bg-gradient-to-r from-rose-400 to-rose-600 text-white py-2 rounded-lg font-semibold hover:from-rose-500 hover:to-rose-700 transition flex items-center justify-center gap-2"><ShoppingCart size={18} /> Add to Cart</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showEditProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Edit Profile</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-semibold text-gray-700 mb-2">Name</label><input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400" /></div>
              <div><label className="block text-sm font-semibold text-gray-700 mb-2">Email</label><input type="email" value={currentUser?.email} disabled className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50" /></div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowEditProfile(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">Cancel</button>
              <button onClick={() => { if (currentUser) { const updated = { ...currentUser, name: editName }; setCurrentUser(updated); localStorage.setItem('user', JSON.stringify(updated)); setShowEditProfile(false); } }} className="flex-1 px-4 py-2 bg-gradient-to-r from-rose-400 to-rose-600 text-white rounded-lg hover:from-rose-500 hover:to-rose-700 transition">Update</button>
            </div>
          </div>
        </div>
      )}

      {showWishlist && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
          <div className="fixed left-0 top-0 h-full w-full max-w-md bg-white shadow-xl overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white"><h2 className="text-2xl font-bold">Wishlist ({wishlist.length})</h2><button onClick={() => setShowWishlist(false)} className="text-gray-500 hover:text-gray-700"><X size={24} /></button></div>
            {wishlist.length === 0 ? <div className="p-6 text-center text-gray-500">Your wishlist is empty</div> : <div className="p-6 space-y-4">{wishlist.map(item => (<div key={item.id} onClick={() => { setSelectedProduct(item); setShowWishlist(false); }} className="flex gap-4 border-b border-gray-200 pb-4 cursor-pointer hover:bg-gray-50 p-2 rounded-lg"><img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg bg-gray-100" /><div className="flex-1"><h4 className="font-semibold text-gray-800 text-sm">{item.name}</h4><p className="text-rose-600 font-bold">₹{item.price}</p><p className="text-gray-600 text-sm capitalize">{item.category}</p></div><button onClick={(e) => { e.stopPropagation(); toggleWishlist(item); }} className="text-red-600 hover:text-red-700"><X size={18} /></button></div>))}</div>}
          </div>
        </div>
      )}

      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
          <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white"><h2 className="text-2xl font-bold">Shopping Cart ({cart.length})</h2><button onClick={() => setShowCart(false)} className="text-gray-500 hover:text-gray-700"><X size={24} /></button></div>
            {cart.length === 0 ? <div className="p-6 text-center text-gray-500">Your cart is empty</div> : (
              <>
                <div className="p-6 space-y-4">
                  {cart.map(item => (
                    <div key={item.id} className="flex gap-4 border-b border-gray-200 pb-4">
                      <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg bg-gray-100" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800 text-sm">{item.name}</h4>
                        <p className="text-rose-600 font-bold">₹{item.price}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 hover:bg-gray-200 rounded"><Minus size={16} /></button>
                          <span className="font-semibold">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 hover:bg-gray-200 rounded"><Plus size={16} /></button>
                          <button onClick={() => updateQuantity(item.id, 0)} className="ml-auto text-red-600 hover:text-red-700"><Trash2 size={18} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-6 border-t border-gray-200 bg-gray-50 space-y-4 sticky bottom-0">
                  <div className="flex justify-between items-center text-lg font-bold"><span>Total:</span><span className="text-rose-600">₹{cartTotal}</span></div>
                  <button className="w-full bg-gradient-to-r from-rose-400 to-rose-600 text-white py-3 rounded-lg font-semibold hover:from-rose-500 hover:to-rose-700 transition">Checkout</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;