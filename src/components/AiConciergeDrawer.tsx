import { Plus, Send, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { useRestaurant } from '../Context/RestaurantContext';
import { apiService } from '../services/api';
import { formatCurrency } from '../utils/restaurantLogic';

interface AiConciergeDrawerProps {
  open: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedDishIds?: string[];
  isError?: boolean;
}

const STARTER_PROMPTS = [
  'What is your signature dish tonight?',
  'Recommend a lighter seafood or salad pairing',
  'Which dishes are best for two people under $60?',
];

export function AiConciergeDrawer({ open, onClose }: AiConciergeDrawerProps) {
  const { products, addToCart } = useRestaurant();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Welcome to the kitchen concierge. Ask about seasonal pairings, ingredients, or recommendations from our live menu.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await apiService.askAiAssistant(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          recommendedDishIds: res.recommendedDishIds,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'Unable to reach the culinary assistant right now.',
          isError: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Culinary AI Concierge"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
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
                <Sparkles className="h-5 w-5 text-[#141413]" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-semibold text-[#141413]">
                    Culinary Concierge
                  </h2>
                  <p className="text-xs text-[#686661]">
                    Connected to tonight&apos;s live menu
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close culinary concierge"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#686661] hover:bg-black/5 hover:text-[#141413]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {messages.map((msg) => {
                const matchedDishes = (msg.recommendedDishIds || [])
                  .map((id) => products.find((p) => p.id === id))
                  .filter((p): p is NonNullable<typeof p> => Boolean(p));

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-[#141413] text-white'
                          : msg.isError
                            ? 'border border-red-200 bg-red-50 text-red-800'
                            : 'bg-[#f7f7f5] text-[#141413]'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {matchedDishes.length > 0 && (
                      <div className="mt-2.5 w-full space-y-2">
                        {matchedDishes.map((dish) => (
                          <div
                            key={dish.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-white p-2.5"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={dish.image}
                                alt={dish.alt}
                                className="h-11 w-11 flex-none object-contain"
                              />
                              <div className="min-w-0">
                                <p className="truncate font-display text-xs font-semibold text-[#141413]">
                                  {dish.title} {dish.subtitle}
                                </p>
                                <p className="font-mono-tabular text-xs text-[#686661]">
                                  {formatCurrency(dish.price)}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                addToCart(dish.id, true);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-[#141413] px-3 py-1.5 text-xs font-medium text-white hover:bg-black"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                              Add
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {sending && (
                <div className="inline-block rounded-2xl bg-[#f7f7f5] px-4 py-3 text-xs text-[#686661]">
                  Consulting the chef&apos;s notes...
                </div>
              )}

              {messages.length === 1 && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-medium text-[#686661]">
                    Suggested questions
                  </p>
                  {STARTER_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendPrompt(q)}
                      className="block w-full rounded-xl border border-black/[0.08] px-3.5 py-2.5 text-left text-xs font-medium text-[#141413] transition-colors hover:bg-[#f7f7f5]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-black/[0.08] p-4"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about dishes, flavors, or pairings..."
                aria-label="Ask the culinary concierge"
                className="h-10 flex-1 rounded-full border border-black/10 px-4 text-sm text-[#141413] outline-none focus:border-[#141413]"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send question"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#141413] text-white transition-colors hover:bg-black disabled:opacity-40"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
