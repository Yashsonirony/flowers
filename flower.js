import React, { createContext, useContext, useReducer } from 'react';
import { ShoppingCart, Leaf, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';

// Redux-like Store Implementation
const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TO_CART':
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: 1 }]
      };
    case 'INCREASE_QUANTITY':
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      };
    case 'DECREASE_QUANTITY':
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload && item.quantity > 1
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
      };
    case 'REMOVE_FROM_CART':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload)
      };
    default:
      return state;
  }
};

const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  );
};

const useCart = () => useContext(CartContext);

// Plant Data
const plants = [
  { id: 1, name: 'Monstera Deliciosa', price: 45, category: 'Tropical', image: '🌿' },
  { id: 2, name: 'Snake Plant', price: 25, category: 'Low Light', image: '🪴' },
  { id: 3, name: 'Pothos', price: 20, category: 'Low Light', image: '🌱' },
  { id: 4, name: 'Jade Plant', price: 30, category: 'Succulent', image: '🌵' },
  { id: 5, name: 'Aloe Vera', price: 22, category: 'Succulent', image: '🪷' },
  { id: 6, name: 'Peace Lily', price: 35, category: 'Tropical', image: '🌺' }
];

// Header Component
const Header = ({ onNavigate, currentPage }) => {
  const { state } = useCart();
  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="bg-green-800 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Leaf size={32} />
            <h1 className="text-2xl font-bold">Paradise Plants</h1>
          </div>
          <nav className="flex items-center gap-6">
            <button
              onClick={() => onNavigate('landing')}
              className="hover:text-green-200 transition"
            >
              Home
            </button>
            <button
              onClick={() => onNavigate('products')}
              className="hover:text-green-200 transition"
            >
              Shop
            </button>
            <button
              onClick={() => onNavigate('cart')}
              className="relative hover:text-green-200 transition"
            >
              <ShoppingCart size={24} />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

// Landing Page
const LandingPage = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-green-500 to-green-600 flex items-center justify-center p-4">
      <div className="text-center text-white max-w-2xl">
        <h1 className="text-6xl font-bold mb-4">Paradise Plants</h1>
        <p className="text-xl mb-8 leading-relaxed">
          Welcome to Paradise Plants, your premier destination for beautiful houseplants. 
          We curate the finest selection of tropical plants, succulents, and low-light varieties 
          to transform your home into a green oasis. Each plant is carefully selected and comes 
          with care instructions to help you create your perfect indoor garden.
        </p>
        <button
          onClick={() => onNavigate('products')}
          className="bg-white text-green-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-green-50 transition flex items-center gap-2 mx-auto shadow-lg"
        >
          Get Started <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

// Product Listing Page
const ProductListingPage = () => {
  const { state, dispatch } = useCart();
  
  const isInCart = (plantId) => {
    return state.items.some(item => item.id === plantId);
  };

  const handleAddToCart = (plant) => {
    dispatch({ type: 'ADD_TO_CART', payload: plant });
  };

  const categories = ['Tropical', 'Low Light', 'Succulent'];

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-gray-800 mb-8">Our Plants</h2>
        {categories.map(category => (
          <div key={category} className="mb-12">
            <h3 className="text-2xl font-semibold text-green-700 mb-4">{category} Plants</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plants.filter(plant => plant.category === category).map(plant => (
                <div key={plant.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition">
                  <div className="bg-green-100 h-48 flex items-center justify-center text-8xl">
                    {plant.image}
                  </div>
                  <div className="p-4">
                    <h4 className="text-xl font-semibold text-gray-800 mb-2">{plant.name}</h4>
                    <p className="text-2xl font-bold text-green-600 mb-4">${plant.price}</p>
                    <button
                      onClick={() => handleAddToCart(plant)}
                      disabled={isInCart(plant.id)}
                      className={`w-full py-2 rounded-lg font-semibold transition ${
                        isInCart(plant.id)
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {isInCart(plant.id) ? 'Added to Cart' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Shopping Cart Page
const ShoppingCartPage = ({ onNavigate }) => {
  const { state, dispatch } = useCart();
  
  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalCost = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 className="text-4xl font-bold text-gray-800 mb-8">Shopping Cart</h2>
        
        {state.items.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingCart size={64} className="mx-auto text-gray-400 mb-4" />
            <p className="text-xl text-gray-600 mb-4">Your cart is empty</p>
            <button
              onClick={() => onNavigate('products')}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex justify-between text-lg mb-2">
                <span className="font-semibold">Total Items:</span>
                <span>{totalItems}</span>
              </div>
              <div className="flex justify-between text-2xl font-bold text-green-600">
                <span>Total Cost:</span>
                <span>${totalCost.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              {state.items.map(item => (
                <div key={item.id} className="bg-white rounded-lg shadow-md p-4 flex items-center gap-4">
                  <div className="bg-green-100 w-20 h-20 rounded-lg flex items-center justify-center text-4xl flex-shrink-0">
                    {item.image}
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-lg font-semibold text-gray-800">{item.name}</h4>
                    <p className="text-green-600 font-bold">${item.price}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => dispatch({ type: 'DECREASE_QUANTITY', payload: item.id })}
                      className="bg-gray-200 p-2 rounded-lg hover:bg-gray-300 transition"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="text-lg font-semibold w-8 text-center">{item.quantity}</span>
                    <button
                      onClick={() => dispatch({ type: 'INCREASE_QUANTITY', payload: item.id })}
                      className="bg-green-600 text-white p-2 rounded-lg hover:bg-green-700 transition"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <button
                    onClick={() => dispatch({ type: 'REMOVE_FROM_CART', payload: item.id })}
                    className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => onNavigate('products')}
                className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Continue Shopping
              </button>
              <button
                onClick={() => alert('Coming Soon')}
                className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition"
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Main App
export default function App() {
  const [currentPage, setCurrentPage] = React.useState('landing');

  return (
    <CartProvider>
      <div className="min-h-screen">
        {currentPage !== 'landing' && (
          <Header onNavigate={setCurrentPage} currentPage={currentPage} />
        )}
        {currentPage === 'landing' && <LandingPage onNavigate={setCurrentPage} />}
        {currentPage === 'products' && <ProductListingPage />}
        {currentPage === 'cart' && <ShoppingCartPage onNavigate={setCurrentPage} />}
      </div>
    </CartProvider>
  );
}