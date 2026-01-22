import React, { useState, useEffect } from 'react';
import { Menu, X, Heart, ShoppingCart, LogOut, User, Home, Package, Tags, Info } from 'lucide-react';
import { authService } from './services/auth';
import { productService } from './services/products';
import type { User as UserType, Product } from './types';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<{ id: string; quantity: number }[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      setIsLoggedIn(true);
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn && currentPage === 'products') {
      fetchProducts();
    }
  }, [selectedCategory, isLoggedIn, currentPage]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await productService.getAllProducts(
        selectedCategory !== 'all' ? selectedCategory : undefined
      );
      setProducts(response.data);
    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError('Failed to load products. Make sure backend is running!');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setError('All fields are required');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const response = await authService.register(name, email, password);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      setCurrentUser(response.data.user);
      setIsLoggedIn(true);
      setEmail('');
      setPassword('');
      setName('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const response = await authService.login(email, password);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      setCurrentUser(response.data.user);
      setIsLoggedIn(true);
      setEmail('');
      setPassword('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentPage('home');
    setUserMenuOpen(false);
  };

  const toggleWishlist = (id: string) => {
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleCart = (id: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === id);
      if (existing) {
        return prev.map(item => 
          item.id === id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id, quantity: 1 }];
    });
  };

  // Login Page
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-300 flex items-center justify-center p-4">
        <div className="  bg-white rounded-lg shadow-2xl w-full max-w-md p-8">
          <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">BeautyHub</h1>
          
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
          
          {!isNewUser ? (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold text-center text-gray-700">Login</h2>
              <input
                type="email"
                placeholder="Gmail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full bg-purple-500 text-white py-2 rounded-lg font-semibold hover:bg-purple-600 transition disabled:opacity-50"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
              <button
                onClick={() => { setIsNewUser(true); setError(''); }}
                className="w-full text-purple-500 py-2 font-semibold hover:underline"
              >
                New user? Register here
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold text-center text-gray-700">Register</h2>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <input
                type="email"
                placeholder="Gmail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                onClick={handleRegister}
                disabled={loading}
                className="w-full bg-purple-500 text-white py-2 rounded-lg font-semibold hover:bg-purple-600 transition disabled:opacity-50"
              >
                {loading ? 'Registering...' : 'Register & Login'}
              </button>
              <button
                onClick={() => { setIsNewUser(false); setError(''); }}
                className="w-full text-purple-500 py-2 font-semibold hover:underline"
              >
                Already have an account? Login
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="flex h-screen bg-gradient-to-br from-pink-50 to-pink-300">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed left-0 top-0 h-full w-64 bg-white shadow-lg z-40 transition-transform lg:translate-x-0 lg:relative`}>
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-purple-600">BeautyHub</h1>
        </div>
        <nav className="p-6 space-y-4">
          <button
            onClick={() => { setCurrentPage('home'); setSidebarOpen(false); }}
            className={`flex items-center space-x-3 w-full p-3 rounded-lg transition ${currentPage === 'home' ? 'bg-purple-100 text-purple-600' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            <Home size={20} /> <span>Home</span>
          </button>
          <button
            onClick={() => { setCurrentPage('products'); setSidebarOpen(false); }}
            className={`flex items-center space-x-3 w-full p-3 rounded-lg transition ${currentPage === 'products' ? 'bg-purple-100 text-purple-600' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            <Package size={20} /> <span>Products</span>
          </button>
          <button
            onClick={() => { setCurrentPage('categories'); setSidebarOpen(false); }}
            className={`flex items-center space-x-3 w-full p-3 rounded-lg transition ${currentPage === 'categories' ? 'bg-purple-100 text-purple-600' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            <Tags size={20} /> <span>Categories</span>
          </button>
          <button
            onClick={() => { setCurrentPage('about'); setSidebarOpen(false); }}
            className={`flex items-center space-x-3 w-full p-3 rounded-lg transition ${currentPage === 'about' ? 'bg-purple-100 text-purple-600' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            <Info size={20} /> <span>About</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white shadow-sm flex items-center justify-between p-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden text-gray-700"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <h2 className="text-xl font-semibold text-gray-800 capitalize">{currentPage}</h2>
          <div className="flex items-center space-x-4">
            <button className="relative text-gray-700 hover:text-purple-600">
              <ShoppingCart size={24} />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center space-x-2 text-gray-700 hover:text-purple-600"
              >
                <User size={24} />
                <span className="hidden sm:inline text-sm">{currentUser?.name}</span>
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-50">
                  <button className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center space-x-2">
                    <User size={18} /> <span>Edit Profile</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600 flex items-center space-x-2 border-t border-gray-200"
                  >
                    <LogOut size={18} /> <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4 lg:p-6">
          {/* Home Page */}
          {currentPage === 'home' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg p-8">
                <h3 className="text-3xl font-bold mb-2">Welcome to BeautyHub!</h3>
                <p className="text-lg">Discover premium beauty and skincare products</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow text-center">
                  <div className="text-4xl mb-4">📦</div>
                  <h4 className="font-semibold text-gray-800 mb-2">Fast Delivery</h4>
                  <p className="text-gray-600">Get your orders delivered quickly</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow text-center">
                  <div className="text-4xl mb-4">🛡️</div>
                  <h4 className="font-semibold text-gray-800 mb-2">Secure Payment</h4>
                  <p className="text-gray-600">100% secure transactions</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow text-center">
                  <div className="text-4xl mb-4">⭐</div>
                  <h4 className="font-semibold text-gray-800 mb-2">Premium Quality</h4>
                  <p className="text-gray-600">Only the best beauty products</p>
                </div>
              </div>
            </div>
          )}

          {/* Products Page */}
          {currentPage === 'products' && (
            <div>
              <div className="mb-6 flex gap-3 flex-wrap">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 rounded-lg font-semibold transition ${selectedCategory === 'all' ? 'bg-purple-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                >
                  All
                </button>
                {['skin care', 'eyes', 'face', 'perfumes'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-lg font-semibold transition ${selectedCategory === cat ? 'bg-purple-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {loading ? (
                <div className="text-center py-10 text-gray-600">Loading products...</div>
              ) : error ? (
                <div className="text-center py-10 text-red-600">{error}</div>
              ) : products.length === 0 ? (
                <div className="text-center py-10 text-gray-600">No products found</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products.map(product => (
                    <div key={product._id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
                      <div className="text-6xl flex items-center justify-center h-40 bg-gray-100">
                        {product.image || '📦'}
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-800 mb-2">{product.name}</h3>
                        <p className="text-sm text-gray-500 capitalize mb-3">{product.category}</p>
                        <p className="text-2xl font-bold text-purple-600 mb-4">₹{product.price}</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => toggleWishlist(product._id)}
                            className={`flex-1 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${wishlist.includes(product._id) ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                          >
                            <Heart size={18} fill={wishlist.includes(product._id) ? 'currentColor' : 'none'} />
                            <span className="hidden sm:inline">Wishlist</span>
                          </button>
                          <button
                            onClick={() => toggleCart(product._id)}
                            className="flex-1 py-2 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600 transition flex items-center justify-center gap-2"
                          >
                            <ShoppingCart size={18} />
                            <span className="hidden sm:inline">Add Cart</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Categories Page */}
          {currentPage === 'categories' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {['skin care', 'eyes', 'face', 'perfumes'].map(cat => (
                <button
                  key={cat}
                  onClick={() => { setSelectedCategory(cat); setCurrentPage('products'); }}
                  className="bg-white p-8 rounded-lg shadow-lg hover:shadow-xl transition text-center cursor-pointer"
                >
                  <div className="text-6xl mb-4">
                    {cat === 'skin care' && '🧴'}
                    {cat === 'eyes' && '👁️'}
                    {cat === 'face' && '🎭'}
                    {cat === 'perfumes' && '💐'}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 capitalize">{cat}</h3>
                  <p className="text-gray-600 mt-2">Explore our collection</p>
                </button>
              ))}
            </div>
          )}

          {/* About Page */}
          {currentPage === 'about' && (
            <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">About BeautyHub</h3>
              <p className="text-gray-600 mb-4">
                BeautyHub is your ultimate destination for premium beauty and skincare products. We curate the finest collection of products from around the world to help you look and feel your best.
              </p>
              <p className="text-gray-600 mb-4">
                Our mission is to provide high-quality beauty products at affordable prices with excellent customer service and fast delivery.
              </p>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Why Choose Us?</h4>
              <ul className="space-y-2 text-gray-600">
                <li>✓ Premium quality products</li>
                <li>✓ Fast and secure delivery</li>
                <li>✓ Competitive pricing</li>
                <li>✓ 24/7 customer support</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default App;