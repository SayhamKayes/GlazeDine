import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import type { OrderRecord } from '../../backend/core/types';
import { useRestaurant } from '../Context/RestaurantContext';
import { apiService } from '../services/api';
import { formatCurrency } from '../utils/restaurantLogic';

export function CartDrawer() {
  const {
    products,
    settings,
    cart,
    cartTotals,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    clearCart,
  } = useRestaurant();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const resolvedItems = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      return product ? { product, quantity: entry.quantity } : null;
    })
    .filter(
      (item): item is { product: NonNullable<typeof item>['product']; quantity: number } =>
        Boolean(item)
    );

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (resolvedItems.length === 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const order = await apiService.placeOrder({
        customerName,
        customerEmail,
        customerPhone,
        deliveryAddress,
        notes,
        items: resolvedItems.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
        })),
      });
      setConfirmedOrder(order);
      clearCart();
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setDeliveryAddress('');
      setNotes('');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to place your order.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const closeDrawer = () => {
    setIsCartOpen(false);
    setSubmitError(null);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Order bag and checkout"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/35 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/[0.08] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#141413]" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-[#141413]">
                  Your Order
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close order bag"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#686661] transition-colors hover:bg-black/5 hover:text-[#141413]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {confirmedOrder ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
                  <div className="flex items-center gap-2.5 text-emerald-800">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    <h3 className="font-display text-lg font-semibold">
                      Order confirmed
                    </h3>
                  </div>
                  <p className="mt-2 text-sm text-emerald-900/80">
                    Order{' '}
                    <span className="font-mono-tabular font-semibold">
                      {confirmedOrder.orderNumber}
                    </span>{' '}
                    is now in the kitchen queue for{' '}
                    <span className="font-medium">
                      {confirmedOrder.customerName}
                    </span>
                    .
                  </p>
                  <dl className="mt-4 space-y-1.5 border-t border-emerald-200 pt-4 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-emerald-900/70">Status</dt>
                      <dd className="font-semibold text-emerald-950">
                        {confirmedOrder.status}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-emerald-900/70">Total Paid</dt>
                      <dd className="font-mono-tabular font-semibold text-emerald-950">
                        {formatCurrency(confirmedOrder.total)}
                      </dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedOrder(null);
                      closeDrawer();
                    }}
                    className="mt-5 w-full rounded-full bg-[#141413] py-2.5 text-sm font-semibold text-white hover:bg-black"
                  >
                    Continue browsing
                  </button>
                </div>
              ) : resolvedItems.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-display text-base font-semibold text-[#141413]">
                    Your bag is empty
                  </p>
                  <p className="mt-1.5 text-sm text-[#686661]">
                    Select a dish from the orbit showcase or seasonal menu to start an order.
                  </p>
                </div>
              ) : (
                <>
                  {settings && (
                    <div className="mb-5 rounded-xl bg-[#f7f7f5] px-4 py-3 text-xs text-[#686661]">
                      {cartTotals.freeDeliveryRemaining > 0 ? (
                        <span>
                          Add{' '}
                          <strong className="font-mono-tabular text-[#141413]">
                            {formatCurrency(cartTotals.freeDeliveryRemaining)}
                          </strong>{' '}
                          more for complimentary delivery.
                        </span>
                      ) : (
                        <span className="font-medium text-emerald-700">
                          Complimentary delivery unlocked on this order.
                        </span>
                      )}
                    </div>
                  )}

                  <ul className="divide-y divide-black/[0.06]">
                    {resolvedItems.map(({ product, quantity }) => (
                      <li
                        key={product.id}
                        className="flex items-center gap-4 py-4"
                      >
                        <img
                          src={product.image}
                          alt={product.alt}
                          className="h-14 w-14 flex-none rounded-xl bg-[#f7f7f5] object-contain p-1.5"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm font-semibold text-[#141413]">
                            {product.title} {product.subtitle}
                          </p>
                          <p className="font-mono-tabular mt-0.5 text-xs text-[#686661]">
                            {formatCurrency(product.price)} each
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, -1)}
                            aria-label={`Decrease quantity of ${product.title} ${product.subtitle}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/10 text-[#141413] hover:bg-black/5"
                          >
                            {quantity === 1 ? (
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <span className="font-mono-tabular w-6 text-center text-sm font-medium text-[#141413]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, 1)}
                            aria-label={`Increase quantity of ${product.title} ${product.subtitle}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/10 text-[#141413] hover:bg-black/5"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-4 space-y-2 border-t border-black/[0.08] pt-4 text-sm">
                    <div className="flex justify-between text-[#686661]">
                      <dt>Subtotal</dt>
                      <dd className="font-mono-tabular text-[#141413]">
                        {formatCurrency(cartTotals.subtotal)}
                      </dd>
                    </div>
                    <div className="flex justify-between text-[#686661]">
                      <dt>Delivery</dt>
                      <dd className="font-mono-tabular text-[#141413]">
                        {cartTotals.deliveryFee === 0
                          ? 'Free'
                          : formatCurrency(cartTotals.deliveryFee)}
                      </dd>
                    </div>
                    <div className="flex justify-between text-[#686661]">
                      <dt>Estimated Tax</dt>
                      <dd className="font-mono-tabular text-[#141413]">
                        {formatCurrency(cartTotals.tax)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-black/[0.08] pt-2.5 text-base font-semibold text-[#141413]">
                      <dt>Total</dt>
                      <dd className="font-mono-tabular">
                        {formatCurrency(cartTotals.total)}
                      </dd>
                    </div>
                  </dl>

                  <form onSubmit={handleCheckout} className="mt-6 space-y-3.5">
                    <h3 className="font-display text-sm font-semibold text-[#141413]">
                      Delivery Details
                    </h3>

                    <div>
                      <label
                        htmlFor="checkout-name"
                        className="mb-1 block text-xs font-medium text-[#686661]"
                      >
                        Full name
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Arif Rahman"
                        className="h-10 w-full rounded-xl border border-black/10 px-3.5 text-sm text-[#141413] outline-none focus:border-[#141413]"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="checkout-email"
                          className="mb-1 block text-xs font-medium text-[#686661]"
                        >
                          Email
                        </label>
                        <input
                          id="checkout-email"
                          type="email"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="h-10 w-full rounded-xl border border-black/10 px-3.5 text-sm text-[#141413] outline-none focus:border-[#141413]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="checkout-phone"
                          className="mb-1 block text-xs font-medium text-[#686661]"
                        >
                          Phone
                        </label>
                        <input
                          id="checkout-phone"
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="+1 (415) 555-0190"
                          className="h-10 w-full rounded-xl border border-black/10 px-3.5 text-sm text-[#141413] outline-none focus:border-[#141413]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-address"
                        className="mb-1 block text-xs font-medium text-[#686661]"
                      >
                        Delivery address
                      </label>
                      <input
                        id="checkout-address"
                        type="text"
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Street, apartment, or office floor"
                        className="h-10 w-full rounded-xl border border-black/10 px-3.5 text-sm text-[#141413] outline-none focus:border-[#141413]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-notes"
                        className="mb-1 block text-xs font-medium text-[#686661]"
                      >
                        Kitchen notes (optional)
                      </label>
                      <input
                        id="checkout-notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Allergies, gate code, or sauce preference"
                        className="h-10 w-full rounded-xl border border-black/10 px-3.5 text-sm text-[#141413] outline-none focus:border-[#141413]"
                      />
                    </div>

                    {submitError && (
                      <p
                        role="alert"
                        className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                      >
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="mt-2 w-full rounded-full bg-[#141413] py-3 text-sm font-semibold text-white transition-colors hover:bg-black disabled:opacity-60"
                    >
                      {submitting
                        ? 'Sending to kitchen...'
                        : `Place order · ${formatCurrency(cartTotals.total)}`}
                    </button>
                  </form>
                </>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
