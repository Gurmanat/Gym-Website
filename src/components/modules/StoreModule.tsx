import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, Star, Plus, Minus, Trash2, CheckCircle2, ArrowRight, CreditCard } from 'lucide-react';
import { Product, OrderItem } from '../../types';
import { getProducts, createOrder, createPaymentRecord } from '../../services/firestore';
import { useAuth } from '../../contexts/AuthContext';
import confetti from 'canvas-confetti';

interface StoreModuleProps {
  cart: OrderItem[];
  setCart: React.Dispatch<React.SetStateAction<OrderItem[]>>;
  onOpenInvoice?: (payment: any) => void;
}

export const StoreModule: React.FC<StoreModuleProps> = ({ cart, setCart, onOpenInvoice }) => {
  const { userProfile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'UPI/Razorpay' | 'Credit Card' | 'Net Banking' | 'Wallet'>('UPI/Razorpay');
  const [shippingAddress, setShippingAddress] = useState('Jagraon, Punjab 142026, India');

  useEffect(() => {
    getProducts().then(setProducts).catch(console.error);
  }, []);

  const categories = ['All', 'Supplements', 'Apparel', 'Equipment', 'Accessories'];

  const filtered = products.filter((p) => {
    const matchesCat = category === 'All' || p.category === category;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image: product.image
        }
      ];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.productId === productId) {
            const newQty = i.quantity + delta;
            return newQty > 0 ? { ...i, quantity: newQty } : null;
          }
          return i;
        })
        .filter(Boolean) as OrderItem[]
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!userProfile || cart.length === 0) return;

    try {
      const newOrder = {
        userId: userProfile.uid,
        customerName: userProfile.displayName,
        customerEmail: userProfile.email,
        items: cart,
        totalAmount,
        paymentStatus: 'Paid' as const,
        orderStatus: 'Processing' as const,
        createdAt: new Date().toISOString(),
        shippingAddress
      };

      await createOrder(newOrder);

      // Record payment invoice with selected Razorpay / UPI / Card method
      const paymentData = {
        userId: userProfile.uid,
        memberName: userProfile.displayName,
        memberEmail: userProfile.email,
        amount: totalAmount,
        planName: 'Ozmo Store Order',
        paymentMethod: paymentMethod,
        paymentDate: new Date().toISOString().split('T')[0],
        invoiceNumber: `INV-STORE-${Date.now().toString().slice(-6)}`,
        status: 'Completed' as const,
        itemsSummary: cart.map(i => `${i.name} (x${i.quantity})`).join(', ')
      };

      await createPaymentRecord(paymentData);

      confetti({ particleCount: 80, spread: 70 });
      setCart([]);
      setIsCheckoutOpen(false);
      setCheckoutSuccess(true);

      if (onOpenInvoice) {
        onOpenInvoice(paymentData);
      }
    } catch (err) {
      console.error('Checkout error:', err);
    }
  };

  return (
    <div id="store" className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Official Apparel, Shakers & Nutrition
          </span>
          <h2 className="text-3xl font-extrabold text-white">Ozmo Gym & Spa Jagraon Store</h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 w-full sm:w-48"
            />
          </div>

          {/* Categories */}
          <div className="flex gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-medium overflow-x-auto">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
                  category === c
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {checkoutSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            <span>Order placed successfully! An invoice receipt has been generated.</span>
          </div>
          <button onClick={() => setCheckoutSuccess(false)} className="underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filtered.map((product) => (
          <div
            key={product.id}
            className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden flex flex-col justify-between group hover:border-slate-700 transition shadow-xl"
          >
            <div>
              <div className="relative h-52 overflow-hidden bg-slate-950">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                {product.badge && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-amber-500/90 text-slate-950 font-extrabold text-[10px] uppercase shadow">
                    {product.badge}
                  </span>
                )}
                <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-950/80 px-2 py-0.5 rounded-full text-[11px] font-bold text-amber-300 border border-amber-500/30">
                  <Star className="w-3 h-3 fill-amber-300" /> {product.rating}
                </div>
              </div>

              <div className="p-5 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{product.category}</span>
                <h3 className="text-sm font-bold text-white line-clamp-1">{product.name}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{product.description}</p>
              </div>
            </div>

            <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-800/80 mt-2">
              <div>
                <span className="text-lg font-black text-white font-mono">₹{product.price.toLocaleString()}</span>
                {product.originalPrice && (
                  <span className="text-xs text-slate-500 line-through font-mono ml-2">
                    ₹{product.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>

              <button
                onClick={() => addToCart(product)}
                className="py-2 px-3 rounded-xl font-bold text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 transition flex items-center gap-1.5 shadow-md shadow-amber-500/20"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Checkout Floating Bar */}
      {cart.length > 0 && !isCheckoutOpen && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 border border-amber-500/40 rounded-2xl p-4 shadow-2xl flex items-center gap-6 max-w-md w-full backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">{cart.length} Products in Cart</span>
              <span className="text-sm font-black text-amber-400 font-mono">₹{totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <button
            onClick={() => setIsCheckoutOpen(true)}
            className="ml-auto py-2.5 px-5 rounded-xl font-bold text-xs text-slate-950 bg-gradient-to-r from-amber-400 to-blue-500 hover:from-amber-300 hover:to-blue-400 transition shadow-lg shadow-amber-500/20 flex items-center gap-2"
          >
            Checkout Now <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 text-slate-100 shadow-2xl space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-400" /> Review & Complete Order
            </h3>

            <div className="max-h-60 overflow-y-auto space-y-3 pr-2 divide-y divide-slate-800">
              {cart.map((item) => (
                <div key={item.productId} className="pt-3 first:pt-0 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div>
                      <span className="font-bold text-white block truncate max-w-[180px]">{item.name}</span>
                      <span className="text-slate-400 font-mono">₹{item.price.toLocaleString()} each</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.productId, -1)}
                      className="p-1 rounded bg-slate-800 text-slate-300"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono font-bold text-white w-4 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, 1)}
                      className="p-1 rounded bg-slate-800 text-slate-300"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="p-1 rounded text-rose-400 hover:bg-rose-950/40 ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Delivery Address</label>
              <input
                type="text"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>

            {/* Razorpay Gateway Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Method (Razorpay Compatible)</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'UPI/Razorpay', label: 'UPI / GPay / PhonePe' },
                  { id: 'Credit Card', label: 'Credit / Debit Card' },
                  { id: 'Net Banking', label: 'Net Banking' },
                  { id: 'Wallet', label: 'Mobile Wallets' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`py-2 px-2.5 rounded-xl border text-left flex items-center justify-between transition ${
                      paymentMethod === m.id
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>{m.label}</span>
                    <CreditCard className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-sm font-bold text-white">
              <span>Total Amount:</span>
              <span className="text-amber-400 font-mono text-xl">₹{totalAmount.toLocaleString()}</span>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                onClick={handleCheckout}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-400 to-blue-500 text-slate-950 hover:from-amber-300 hover:to-blue-400 transition"
              >
                Pay ₹{totalAmount.toLocaleString()}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
