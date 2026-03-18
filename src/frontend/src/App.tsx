import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  ChevronDown,
  Clock,
  Facebook,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  ShoppingCart,
  Star,
  Trash2,
  Twitter,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { useMakeReservation } from "./hooks/useQueries";

const queryClient = new QueryClient();

// ─── Cart Context ────────────────────────────────────────────────────────────
type CartItem = { dish: (typeof dishes)[number]; quantity: number };
type CartCtx = {
  items: CartItem[];
  addItem: (dish: (typeof dishes)[number]) => void;
  removeItem: (name: string) => void;
  updateQty: (name: string, delta: number) => void;
  clearCart: () => void;
  total: number;
};

const CartContext = createContext<CartCtx | null>(null);
function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = (dish: (typeof dishes)[number]) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.dish.name === dish.name);
      if (existing)
        return prev.map((i) =>
          i.dish.name === dish.name ? { ...i, quantity: i.quantity + 1 } : i,
        );
      return [...prev, { dish, quantity: 1 }];
    });
    toast.success(`${dish.name} added to cart!`);
  };

  const removeItem = (name: string) =>
    setItems((prev) => prev.filter((i) => i.dish.name !== name));

  const updateQty = (name: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.dish.name === name ? { ...i, quantity: i.quantity + delta } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, i) => sum + i.dish.priceNum * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQty, clearCart, total }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ─── Modals Context ──────────────────────────────────────────────────────────
type ModalCtx = {
  openTerms: () => void;
  openRefund: () => void;
  openCart: () => void;
};
const ModalContext = createContext<ModalCtx | null>(null);
function useModals() {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error("useModals outside provider");
  return ctx;
}

// ─── Data ────────────────────────────────────────────────────────────────────
const dishes = [
  {
    name: "Butter Chicken",
    price: "₹549",
    priceNum: 549,
    description:
      "Tender chicken in a rich, creamy tomato sauce with aromatic spices",
    img: "/assets/generated/dish-butter-chicken.dim_600x500.jpg",
    tag: "Chef's Special",
  },
  {
    name: "Dal Makhani",
    price: "₹399",
    priceNum: 399,
    description:
      "Slow-cooked black lentils with butter and cream, a timeless classic",
    img: "/assets/generated/dish-dal-makhani.dim_600x500.jpg",
    tag: "Vegetarian",
  },
  {
    name: "Samosa Platter",
    price: "₹249",
    priceNum: 249,
    description:
      "Crispy pastry filled with spiced potatoes, served with chutneys",
    img: "/assets/generated/dish-samosa.dim_600x500.jpg",
    tag: "Appetizer",
  },
  {
    name: "Tandoori Chicken",
    price: "₹649",
    priceNum: 649,
    description:
      "Marinated chicken slow-roasted in traditional clay tandoor oven",
    img: "/assets/generated/dish-tandoori.dim_600x500.jpg",
    tag: "Signature",
  },
  {
    name: "Gulab Jamun",
    price: "₹199",
    priceNum: 199,
    description: "Soft milk dumplings soaked in rose-flavored sugar syrup",
    img: "/assets/generated/dish-gulab-jamun.dim_600x500.jpg",
    tag: "Dessert",
  },
];

// ─── NavBar ──────────────────────────────────────────────────────────────────
function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { items } = useCart();
  const { openCart } = useModals();
  const cartCount = items.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "MENU", href: "#menu" },
    { label: "ABOUT", href: "#about" },
    { label: "RESERVATIONS", href: "#reservations" },
    { label: "CONTACT", href: "#contact" },
  ];

  const handleNav = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "shadow-lg" : ""
      }`}
      style={{ backgroundColor: "oklch(var(--charcoal))" }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Brand */}
        <button
          type="button"
          className="font-serif text-xl md:text-2xl font-bold tracking-widest"
          style={{ color: "oklch(var(--gold))" }}
          data-ocid="nav.link"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          MIRCH MASALA
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              type="button"
              key={link.href}
              onClick={() => handleNav(link.href)}
              className="font-sans text-sm tracking-widest transition-colors duration-200 hover:text-gold"
              style={{ color: "oklch(var(--off-white))" }}
              data-ocid="nav.link"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* CTA + Cart */}
        <div className="hidden md:flex items-center gap-3">
          {/* Cart icon */}
          <button
            type="button"
            onClick={openCart}
            className="relative p-2 transition-opacity hover:opacity-80"
            style={{ color: "oklch(var(--gold))" }}
            aria-label="Open cart"
            data-ocid="nav.toggle"
          >
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full flex items-center justify-center font-sans text-[10px] font-bold leading-none px-1"
                style={{
                  backgroundColor: "oklch(var(--gold))",
                  color: "oklch(var(--charcoal))",
                }}
              >
                {cartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleNav("#reservations")}
            className="font-sans text-sm tracking-widest px-6 py-2 border transition-all duration-200 hover:opacity-90"
            style={{
              borderColor: "oklch(var(--gold))",
              color: "oklch(var(--charcoal))",
              backgroundColor: "oklch(var(--gold))",
            }}
            data-ocid="nav.primary_button"
          >
            BOOK NOW
          </button>
        </div>

        {/* Mobile: cart + hamburger */}
        <div className="md:hidden flex items-center gap-3">
          <button
            type="button"
            onClick={openCart}
            className="relative p-1"
            style={{ color: "oklch(var(--gold))" }}
            aria-label="Open cart"
            data-ocid="nav.toggle"
          >
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span
                className="absolute -top-1 -right-1 min-w-[16px] h-[16px] rounded-full flex items-center justify-center font-sans text-[9px] font-bold px-0.5"
                style={{
                  backgroundColor: "oklch(var(--gold))",
                  color: "oklch(var(--charcoal))",
                }}
              >
                {cartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            className="p-1"
            style={{ color: "oklch(var(--off-white))" }}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle mobile menu"
            data-ocid="nav.toggle"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden"
            style={{ backgroundColor: "oklch(var(--charcoal))" }}
          >
            <div
              className="px-6 py-4 flex flex-col gap-4 border-t"
              style={{ borderColor: "oklch(var(--gold) / 0.3)" }}
            >
              {navLinks.map((link) => (
                <button
                  type="button"
                  key={link.href}
                  onClick={() => handleNav(link.href)}
                  className="text-left font-sans text-sm tracking-widest py-2"
                  style={{ color: "oklch(var(--off-white))" }}
                  data-ocid="nav.link"
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNav("#reservations")}
                className="font-sans text-sm tracking-widest px-6 py-2 w-full"
                style={{
                  backgroundColor: "oklch(var(--gold))",
                  color: "oklch(var(--charcoal))",
                }}
                data-ocid="nav.primary_button"
              >
                BOOK NOW
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ─── Cart Sheet + Checkout Dialog ────────────────────────────────────────────
function CartSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { items, removeItem, updateQty, total, clearCart } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({
    name: "",
    phone: "",
    type: "pickup",
  });
  const [ordering, setOrdering] = useState(false);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderForm.name || !orderForm.phone) {
      toast.error("Please fill in name and phone.");
      return;
    }
    setOrdering(true);
    await new Promise((r) => setTimeout(r, 800));
    setOrdering(false);
    setCheckoutOpen(false);
    onClose();
    clearCart();
    toast.success(`Order placed! We'll have it ready for pickup soon.`);
    setOrderForm({ name: "", phone: "", type: "pickup" });
  };

  const inputStyle = {
    backgroundColor: "oklch(var(--off-white) / 0.06)",
    borderColor: "oklch(var(--gold) / 0.3)",
    color: "oklch(var(--off-white))",
  };

  return (
    <>
      <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
        <SheetContent
          side="right"
          className="w-full max-w-md flex flex-col p-0"
          style={{ backgroundColor: "oklch(var(--charcoal))", border: "none" }}
          data-ocid="cart.sheet"
        >
          <SheetHeader
            className="px-6 py-5 border-b"
            style={{ borderColor: "oklch(var(--gold) / 0.2)" }}
          >
            <SheetTitle
              className="font-serif text-xl tracking-wide flex items-center gap-2"
              style={{ color: "oklch(var(--gold))" }}
            >
              <ShoppingCart size={20} /> YOUR CART
            </SheetTitle>
          </SheetHeader>

          {items.length === 0 ? (
            <div
              className="flex-1 flex flex-col items-center justify-center gap-4"
              data-ocid="cart.empty_state"
            >
              <ShoppingCart
                size={48}
                style={{ color: "oklch(var(--gold) / 0.3)" }}
              />
              <p
                className="font-sans text-sm tracking-wide"
                style={{ color: "oklch(var(--off-white) / 0.5)" }}
              >
                Your cart is empty
              </p>
              <button
                type="button"
                onClick={onClose}
                className="font-sans text-xs tracking-widest px-6 py-2 border mt-2"
                style={{
                  borderColor: "oklch(var(--gold) / 0.4)",
                  color: "oklch(var(--gold))",
                }}
              >
                BROWSE MENU
              </button>
            </div>
          ) : (
            <>
              <ScrollArea className="flex-1 px-6 py-4">
                <div className="flex flex-col gap-4">
                  {items.map((item, idx) => (
                    <div
                      key={item.dish.name}
                      className="flex gap-4 py-3 border-b"
                      style={{ borderColor: "oklch(var(--gold) / 0.1)" }}
                      data-ocid={`cart.item.${idx + 1}`}
                    >
                      <img
                        src={item.dish.img}
                        alt={item.dish.name}
                        className="w-16 h-16 object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-serif text-sm font-semibold truncate"
                          style={{ color: "oklch(var(--off-white))" }}
                        >
                          {item.dish.name}
                        </p>
                        <p
                          className="font-sans text-sm mt-0.5"
                          style={{ color: "oklch(var(--gold))" }}
                        >
                          {item.dish.price}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.dish.name, -1)}
                            className="w-6 h-6 flex items-center justify-center border"
                            style={{
                              borderColor: "oklch(var(--gold) / 0.4)",
                              color: "oklch(var(--gold))",
                            }}
                            data-ocid={`cart.secondary_button.${idx + 1}`}
                          >
                            <Minus size={12} />
                          </button>
                          <span
                            className="font-sans text-sm w-5 text-center"
                            style={{ color: "oklch(var(--off-white))" }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.dish.name, 1)}
                            className="w-6 h-6 flex items-center justify-center border"
                            style={{
                              borderColor: "oklch(var(--gold) / 0.4)",
                              color: "oklch(var(--gold))",
                            }}
                            data-ocid={`cart.primary_button.${idx + 1}`}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <button
                          type="button"
                          onClick={() => removeItem(item.dish.name)}
                          className="transition-opacity hover:opacity-70"
                          style={{ color: "oklch(var(--off-white) / 0.4)" }}
                          aria-label="Remove item"
                          data-ocid={`cart.delete_button.${idx + 1}`}
                        >
                          <Trash2 size={14} />
                        </button>
                        <span
                          className="font-sans text-sm font-medium"
                          style={{ color: "oklch(var(--off-white))" }}
                        >
                          ₹{item.dish.priceNum * item.quantity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Bottom */}
              <div
                className="px-6 py-5 border-t"
                style={{ borderColor: "oklch(var(--gold) / 0.2)" }}
              >
                <div className="flex justify-between items-center mb-5">
                  <span
                    className="font-sans text-sm tracking-widest"
                    style={{ color: "oklch(var(--off-white) / 0.7)" }}
                  >
                    SUBTOTAL
                  </span>
                  <span
                    className="font-serif text-xl font-bold"
                    style={{ color: "oklch(var(--gold))" }}
                  >
                    ₹{total}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="w-full font-sans text-sm tracking-widest py-3 transition-all hover:opacity-90"
                  style={{
                    backgroundColor: "oklch(var(--gold))",
                    color: "oklch(var(--charcoal))",
                  }}
                  data-ocid="cart.primary_button"
                >
                  PROCEED TO CHECKOUT
                </button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Checkout Dialog */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent
          className="max-w-lg"
          style={{
            backgroundColor: "oklch(var(--charcoal))",
            borderColor: "oklch(var(--gold) / 0.2)",
          }}
          data-ocid="checkout.dialog"
        >
          <DialogHeader>
            <DialogTitle
              className="font-serif text-2xl tracking-wide"
              style={{ color: "oklch(var(--gold))" }}
            >
              CHECKOUT
            </DialogTitle>
          </DialogHeader>

          {/* Order Summary */}
          <div
            className="rounded-none border p-4 mb-2"
            style={{ borderColor: "oklch(var(--gold) / 0.2)" }}
          >
            <p
              className="font-sans text-xs tracking-widest mb-3"
              style={{ color: "oklch(var(--gold) / 0.8)" }}
            >
              ORDER SUMMARY
            </p>
            {items.map((item) => (
              <div
                key={item.dish.name}
                className="flex justify-between font-sans text-sm py-1"
                style={{ color: "oklch(var(--off-white) / 0.8)" }}
              >
                <span>
                  {item.dish.name} × {item.quantity}
                </span>
                <span>₹{item.dish.priceNum * item.quantity}</span>
              </div>
            ))}
            <div
              className="flex justify-between font-sans text-sm font-bold pt-2 mt-2 border-t"
              style={{
                borderColor: "oklch(var(--gold) / 0.2)",
                color: "oklch(var(--gold))",
              }}
            >
              <span>TOTAL</span>
              <span>₹{total}</span>
            </div>
          </div>

          <form onSubmit={handlePlaceOrder} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label
                className="font-sans text-xs tracking-wider"
                style={{ color: "oklch(var(--off-white) / 0.7)" }}
              >
                YOUR NAME *
              </Label>
              <Input
                value={orderForm.name}
                onChange={(e) =>
                  setOrderForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Full name"
                className="rounded-none border font-sans text-sm placeholder:opacity-40 bg-transparent"
                style={inputStyle}
                data-ocid="checkout.input"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label
                className="font-sans text-xs tracking-wider"
                style={{ color: "oklch(var(--off-white) / 0.7)" }}
              >
                PHONE *
              </Label>
              <Input
                type="tel"
                value={orderForm.phone}
                onChange={(e) =>
                  setOrderForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+91 98765 43210"
                className="rounded-none border font-sans text-sm placeholder:opacity-40 bg-transparent"
                style={inputStyle}
                data-ocid="checkout.input"
              />
            </div>

            <button
              type="submit"
              disabled={ordering}
              className="w-full font-sans text-sm tracking-widest py-3 mt-2 flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-60"
              style={{
                backgroundColor: "oklch(var(--gold))",
                color: "oklch(var(--charcoal))",
              }}
              data-ocid="checkout.submit_button"
            >
              {ordering ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> PLACING...
                </>
              ) : (
                "PLACE ORDER"
              )}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── Terms & Conditions Modal ─────────────────────────────────────────────────
function TermsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-2xl max-h-[85vh] flex flex-col"
        style={{
          backgroundColor: "oklch(var(--charcoal))",
          borderColor: "oklch(var(--gold) / 0.2)",
        }}
        data-ocid="terms.dialog"
      >
        <DialogHeader>
          <DialogTitle
            className="font-serif text-2xl tracking-wide"
            style={{ color: "oklch(var(--gold))" }}
          >
            TERMS &amp; CONDITIONS
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="flex-1 pr-2">
          <div
            className="font-sans text-sm leading-relaxed flex flex-col gap-5"
            style={{ color: "oklch(var(--off-white) / 0.8)" }}
          >
            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                1. Acceptance of Terms
              </h3>
              <p>
                By accessing or using the Mirch Masala Restaurant website and
                ordering services, you agree to be bound by these Terms and
                Conditions. If you do not agree to these terms, please refrain
                from using our services.
              </p>
            </section>
            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                2. Use of Website and Ordering Service
              </h3>
              <p>
                You agree to use this website only for lawful purposes and in a
                manner that does not infringe the rights of others. The ordering
                service is available to individuals aged 18 years and above.
                Mirch Masala reserves the right to refuse service at its
                discretion.
              </p>
            </section>
            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                3. Menu Availability
              </h3>
              <p>
                Menu items are subject to availability and may change without
                prior notice. We strive to maintain accurate descriptions of all
                dishes; however, presentation may vary slightly from images
                shown. Seasonal ingredients may cause minor variations in taste
                and composition.
              </p>
            </section>
            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                4. Pricing
              </h3>
              <p>
                All prices displayed on this website are in Indian Rupees (INR)
                and are inclusive of all applicable taxes unless stated
                otherwise. Mirch Masala reserves the right to modify prices at
                any time without prior notice. The price applicable to your
                order will be the price displayed at the time of placing the
                order.
              </p>
            </section>
            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                5. Reservations and Order Cancellations
              </h3>
              <p>
                Table reservations and food orders are subject to our
                Refund/Cancellation Policy (available separately). Mirch Masala
                reserves the right to cancel any reservation or order in case of
                unavoidable circumstances, with prompt communication to the
                customer.
              </p>
            </section>
            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                6. Governing Law
              </h3>
              <p>
                These Terms and Conditions shall be governed by and construed in
                accordance with the laws of the State of Uttarakhand, India. Any
                disputes arising under or in connection with these terms shall
                be subject to the exclusive jurisdiction of the courts located
                in Dehradun, Uttarakhand.
              </p>
            </section>
            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                7. Changes to Terms
              </h3>
              <p>
                Mirch Masala reserves the right to update these terms at any
                time. Continued use of our services after any changes
                constitutes your acceptance of the revised terms. We recommend
                reviewing this page periodically.
              </p>
            </section>
          </div>
        </ScrollArea>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full font-sans text-sm tracking-widest py-3 transition-all hover:opacity-90"
          style={{
            backgroundColor: "oklch(var(--gold))",
            color: "oklch(var(--charcoal))",
          }}
          data-ocid="terms.close_button"
        >
          I UNDERSTAND
        </button>
      </DialogContent>
    </Dialog>
  );
}

// ─── Refund & Cancellation Modal ──────────────────────────────────────────────
function RefundModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-2xl max-h-[85vh] flex flex-col"
        style={{
          backgroundColor: "oklch(var(--charcoal))",
          borderColor: "oklch(var(--gold) / 0.2)",
        }}
        data-ocid="refund.dialog"
      >
        <DialogHeader>
          <DialogTitle
            className="font-serif text-2xl tracking-wide"
            style={{ color: "oklch(var(--gold))" }}
          >
            REFUND &amp; CANCELLATION POLICY
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="flex-1 pr-2">
          <div
            className="font-sans text-sm leading-relaxed flex flex-col gap-5"
            style={{ color: "oklch(var(--off-white) / 0.8)" }}
          >
            <p
              className="text-xs tracking-wide"
              style={{ color: "oklch(var(--off-white) / 0.5)" }}
            >
              Last updated: March 2026
            </p>

            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                1. Cancellation Before Preparation
              </h3>
              <p>
                Orders cancelled at least <strong>30 minutes</strong> before the
                scheduled delivery/pickup time are eligible for a{" "}
                <strong>full refund</strong>. No cancellation charges will
                apply. To cancel, please contact us at the details provided
                below.
              </p>
            </section>

            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                2. Cancellation After Preparation Has Started
              </h3>
              <p>
                Once the kitchen has begun preparing your order, cancellations
                will <strong>not</strong> be accepted and{" "}
                <strong>no refund</strong> will be issued. This policy exists to
                respect the effort, ingredients, and time invested by our
                culinary team.
              </p>
            </section>

            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                3. Wrong or Damaged Delivery
              </h3>
              <p>
                If you receive an incorrect, damaged, or substandard item,
                please contact us within <strong>24 hours</strong> of delivery.
                We will arrange a replacement at no extra cost, or issue a full
                refund for the affected item(s) at our discretion, subject to
                verification.
              </p>
            </section>

            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                4. Refund Processing Time
              </h3>
              <p>
                Approved refunds will be processed within{" "}
                <strong>5–7 business days</strong> to the original payment
                method. Processing times may vary depending on your bank or
                payment provider. We appreciate your patience during this
                period.
              </p>
            </section>

            <section>
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                5. Table Reservation Cancellations
              </h3>
              <p>
                Table reservations may be cancelled without any charge up to{" "}
                <strong>2 hours</strong> before the reserved time. Late
                cancellations or no-shows may be noted and could affect future
                reservation priority during peak hours.
              </p>
            </section>

            <section
              className="p-4 border-l-4"
              style={{
                backgroundColor: "oklch(var(--gold) / 0.08)",
                borderColor: "oklch(var(--gold))",
              }}
            >
              <h3
                className="font-serif text-base font-semibold mb-2"
                style={{ color: "oklch(var(--gold))" }}
              >
                Contact Us for Refunds / Cancellations
              </h3>
              <p className="mb-1">
                📧{" "}
                <a
                  href="mailto:kunwarsingh82@gmail.com"
                  className="hover:underline"
                  style={{ color: "oklch(var(--gold))" }}
                >
                  kunwarsingh82@gmail.com
                </a>
              </p>
              <p>
                📞{" "}
                <a
                  href="tel:+918273693312"
                  className="hover:underline"
                  style={{ color: "oklch(var(--gold))" }}
                >
                  +91 82736 93312
                </a>
              </p>
            </section>
          </div>
        </ScrollArea>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full font-sans text-sm tracking-widest py-3 transition-all hover:opacity-90"
          style={{
            backgroundColor: "oklch(var(--gold))",
            color: "oklch(var(--charcoal))",
          }}
          data-ocid="refund.close_button"
        >
          CLOSE
        </button>
      </DialogContent>
    </Dialog>
  );
}

// ─── Hero Section ─────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center text-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('/assets/generated/hero-restaurant.dim_1400x800.jpg')",
        }}
      />
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "oklch(var(--charcoal) / 0.72)" }}
      />

      <div className="relative z-10 max-w-4xl mx-auto px-6">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-sans text-xs md:text-sm tracking-[0.3em] mb-6"
          style={{ color: "oklch(var(--gold))" }}
        >
          AUTHENTIC INDIAN CUISINE
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold uppercase tracking-wider mb-6 leading-tight"
          style={{ color: "oklch(var(--gold))" }}
        >
          Experience the Art
          <br />
          of Indian Flavors
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="font-sans text-base md:text-lg max-w-2xl mx-auto mb-10"
          style={{ color: "oklch(var(--off-white) / 0.85)" }}
        >
          Where Every Dish Tells a Story of Spice, Tradition &amp; Passion
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <button
            type="button"
            onClick={() =>
              document
                .querySelector("#menu")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="font-sans text-sm tracking-widest px-10 py-4 transition-all duration-200 hover:opacity-90"
            style={{
              backgroundColor: "oklch(var(--gold))",
              color: "oklch(var(--charcoal))",
            }}
            data-ocid="hero.primary_button"
          >
            EXPLORE MENU
          </button>
          <button
            type="button"
            onClick={() =>
              document
                .querySelector("#reservations")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="font-sans text-sm tracking-widest px-10 py-4 border transition-all duration-200 hover:opacity-80"
            style={{
              borderColor: "oklch(var(--off-white))",
              color: "oklch(var(--off-white))",
            }}
            data-ocid="hero.secondary_button"
          >
            RESERVE A TABLE
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <ChevronDown
            size={28}
            className="animate-bounce"
            style={{ color: "oklch(var(--gold) / 0.7)" }}
          />
        </motion.div>
      </div>
    </section>
  );
}

// ─── Menu Section ─────────────────────────────────────────────────────────────
function MenuSection() {
  const { addItem } = useCart();

  return (
    <section
      id="menu"
      className="py-24 px-6"
      style={{ backgroundColor: "oklch(var(--cream))" }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-sans text-xs tracking-[0.3em] mb-3"
            style={{ color: "oklch(var(--gold))" }}
          >
            TASTE THE TRADITION
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-serif text-4xl md:text-5xl font-bold uppercase tracking-wide"
            style={{ color: "oklch(var(--charcoal))" }}
          >
            Our Signature Dishes
          </motion.h2>
          <div className="flex items-center justify-center gap-3 mt-4">
            <div
              className="h-px w-16"
              style={{ backgroundColor: "oklch(var(--gold))" }}
            />
            <Star
              size={14}
              style={{ color: "oklch(var(--gold))" }}
              fill="oklch(var(--gold))"
            />
            <div
              className="h-px w-16"
              style={{ backgroundColor: "oklch(var(--gold))" }}
            />
          </div>
          <p
            className="font-sans text-base mt-4 max-w-xl mx-auto"
            style={{ color: "oklch(var(--muted-foreground))" }}
          >
            Each dish crafted with premium ingredients and generations of
            culinary wisdom
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {dishes.map((dish, i) => (
            <motion.div
              key={dish.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col"
              style={{ backgroundColor: "oklch(var(--off-white))" }}
              data-ocid={`menu.item.${i + 1}`}
            >
              <div className="relative overflow-hidden h-56">
                <img
                  src={dish.img}
                  alt={dish.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <span
                  className="absolute top-3 left-3 font-sans text-[10px] tracking-widest px-3 py-1"
                  style={{
                    backgroundColor: "oklch(var(--gold))",
                    color: "oklch(var(--charcoal))",
                  }}
                >
                  {dish.tag}
                </span>
              </div>

              <div className="p-5 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h3
                    className="font-serif text-xl font-semibold"
                    style={{ color: "oklch(var(--charcoal))" }}
                  >
                    {dish.name}
                  </h3>
                  <span
                    className="font-serif text-lg font-bold"
                    style={{ color: "oklch(var(--gold))" }}
                  >
                    {dish.price}
                  </span>
                </div>
                <p
                  className="font-sans text-sm leading-relaxed flex-1"
                  style={{ color: "oklch(var(--muted-foreground))" }}
                >
                  {dish.description}
                </p>
                <button
                  type="button"
                  onClick={() => addItem(dish)}
                  className="mt-4 w-full font-sans text-xs tracking-widest py-2.5 flex items-center justify-center gap-2 transition-all hover:opacity-90"
                  style={{
                    backgroundColor: "oklch(var(--gold))",
                    color: "oklch(var(--charcoal))",
                  }}
                  data-ocid={`menu.primary_button.${i + 1}`}
                >
                  <ShoppingCart size={13} />
                  ADD TO CART
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── About Section ────────────────────────────────────────────────────────────
function AboutSection() {
  return (
    <section
      id="about"
      className="py-24 px-6 overflow-hidden"
      style={{ backgroundColor: "oklch(var(--beige))" }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p
              className="font-sans text-xs tracking-[0.3em] mb-4"
              style={{ color: "oklch(var(--gold))" }}
            >
              OUR STORY
            </p>
            <h2
              className="font-serif text-4xl md:text-5xl font-bold uppercase tracking-wide mb-6 leading-tight"
              style={{ color: "oklch(var(--charcoal))" }}
            >
              A Journey of Flavors Since 1995
            </h2>
            <div className="flex items-center gap-3 mb-6">
              <div
                className="h-px w-12"
                style={{ backgroundColor: "oklch(var(--gold))" }}
              />
              <Star
                size={12}
                style={{ color: "oklch(var(--gold))" }}
                fill="oklch(var(--gold))"
              />
              <div
                className="h-px w-12"
                style={{ backgroundColor: "oklch(var(--gold))" }}
              />
            </div>
            <p
              className="font-sans text-base leading-relaxed mb-4"
              style={{ color: "oklch(var(--foreground))" }}
            >
              Founded by Chef Kunwar Singh Rawat in 1995, Mirch Masala was born
              from a dream to bring the authentic flavors of India's diverse
              culinary traditions to a single table.
            </p>
            <p
              className="font-sans text-base leading-relaxed mb-4"
              style={{ color: "oklch(var(--foreground))" }}
            >
              We source our spices directly from the spice markets of Kerala and
              Rajasthan — cardamom, saffron, Kashmiri chilli, and over 30
              hand-blended masalas.
            </p>
            <p
              className="font-sans text-base leading-relaxed mb-8"
              style={{ color: "oklch(var(--foreground))" }}
            >
              Our passionate team of chefs, many trained in the finest kitchens
              of Mumbai and Delhi, bring generations of culinary wisdom to every
              plate.
            </p>
            <div className="flex gap-8">
              {[
                ["30+", "Spice Blends"],
                ["28", "Years Legacy"],
                ["4.9", "Guest Rating"],
              ].map(([num, label]) => (
                <div key={label}>
                  <div
                    className="font-serif text-3xl font-bold"
                    style={{ color: "oklch(var(--gold))" }}
                  >
                    {num}
                  </div>
                  <div
                    className="font-sans text-xs tracking-wider"
                    style={{ color: "oklch(var(--muted-foreground))" }}
                  >
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div
              className="absolute -bottom-6 -right-6 w-4/5 h-4/5 z-0"
              style={{ backgroundColor: "oklch(var(--terracotta))" }}
            />
            <div className="relative z-10">
              <img
                src="/assets/generated/chef-portrait.dim_700x800.jpg"
                alt="Head Chef Kunwar Singh Rawat"
                className="w-full object-cover shadow-xl"
                style={{ maxHeight: "520px" }}
                loading="lazy"
              />
            </div>
            <div
              className="absolute -bottom-3 left-6 z-20 px-6 py-3 shadow-lg"
              style={{ backgroundColor: "oklch(var(--charcoal))" }}
            >
              <p
                className="font-serif text-sm font-semibold"
                style={{ color: "oklch(var(--gold))" }}
              >
                Chef Kunwar Singh Rawat
              </p>
              <p
                className="font-sans text-xs tracking-wider"
                style={{ color: "oklch(var(--off-white) / 0.7)" }}
              >
                Master Chef &amp; Founder
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ─── Reservation Section ──────────────────────────────────────────────────────
function ReservationSection() {
  const { mutateAsync, isPending } = useMakeReservation();
  const [form, setForm] = useState({
    guestName: "",
    phone: "",
    date: "",
    time: "",
    numberOfGuests: "2",
    specialRequests: "",
  });
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.guestName || !form.phone || !form.date || !form.time) {
      toast.error("Please fill in all required fields.");
      return;
    }
    try {
      await mutateAsync({
        ...form,
        numberOfGuests: Number.parseInt(form.numberOfGuests),
      });
      setSuccess(true);
      toast.success("Reservation confirmed! We look forward to welcoming you.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const inputStyle = {
    backgroundColor: "oklch(var(--off-white) / 0.08)",
    borderColor: "oklch(var(--gold) / 0.3)",
    color: "oklch(var(--off-white))",
  };

  return (
    <section
      id="reservations"
      className="py-24 px-6"
      style={{ backgroundColor: "oklch(var(--charcoal))" }}
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-sans text-xs tracking-[0.3em] mb-3"
            style={{ color: "oklch(var(--gold))" }}
          >
            DINE WITH US
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-serif text-4xl md:text-5xl font-bold uppercase tracking-wide"
            style={{ color: "oklch(var(--off-white))" }}
          >
            Reserve Your Table
          </motion.h2>
          <div className="flex items-center justify-center gap-3 mt-4">
            <div
              className="h-px w-16"
              style={{ backgroundColor: "oklch(var(--gold) / 0.5)" }}
            />
            <Star
              size={14}
              style={{ color: "oklch(var(--gold))" }}
              fill="oklch(var(--gold))"
            />
            <div
              className="h-px w-16"
              style={{ backgroundColor: "oklch(var(--gold) / 0.5)" }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
              data-ocid="reservation.success_state"
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ backgroundColor: "oklch(var(--gold) / 0.15)" }}
              >
                <Star
                  size={28}
                  style={{ color: "oklch(var(--gold))" }}
                  fill="oklch(var(--gold))"
                />
              </div>
              <h3
                className="font-serif text-3xl font-semibold mb-3"
                style={{ color: "oklch(var(--gold))" }}
              >
                Reservation Confirmed!
              </h3>
              <p
                className="font-sans text-base mb-8"
                style={{ color: "oklch(var(--off-white) / 0.75)" }}
              >
                Thank you, {form.guestName}. We look forward to welcoming you on{" "}
                {form.date} at {form.time}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSuccess(false);
                  setForm({
                    guestName: "",
                    phone: "",
                    date: "",
                    time: "",
                    numberOfGuests: "2",
                    specialRequests: "",
                  });
                }}
                className="font-sans text-sm tracking-widest px-8 py-3 border transition-all"
                style={{
                  borderColor: "oklch(var(--gold))",
                  color: "oklch(var(--gold))",
                }}
              >
                MAKE ANOTHER RESERVATION
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 gap-6"
              data-ocid="reservation.panel"
            >
              <div className="flex flex-col gap-2">
                <Label
                  className="font-sans text-xs tracking-wider"
                  style={{ color: "oklch(var(--off-white) / 0.7)" }}
                >
                  FULL NAME *
                </Label>
                <Input
                  value={form.guestName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, guestName: e.target.value }))
                  }
                  placeholder="Your full name"
                  className="rounded-none border font-sans text-sm placeholder:opacity-40 focus-visible:ring-1 bg-transparent"
                  style={inputStyle}
                  data-ocid="reservation.input"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  className="font-sans text-xs tracking-wider"
                  style={{ color: "oklch(var(--off-white) / 0.7)" }}
                >
                  PHONE *
                </Label>
                <Input
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="+91 98765 43210"
                  className="rounded-none border font-sans text-sm placeholder:opacity-40 focus-visible:ring-1 bg-transparent"
                  style={inputStyle}
                  data-ocid="reservation.input"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  className="font-sans text-xs tracking-wider"
                  style={{ color: "oklch(var(--off-white) / 0.7)" }}
                >
                  DATE *
                </Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, date: e.target.value }))
                  }
                  min={new Date().toISOString().split("T")[0]}
                  className="rounded-none border font-sans text-sm focus-visible:ring-1 bg-transparent"
                  style={inputStyle}
                  data-ocid="reservation.input"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  className="font-sans text-xs tracking-wider"
                  style={{ color: "oklch(var(--off-white) / 0.7)" }}
                >
                  TIME *
                </Label>
                <Select
                  value={form.time}
                  onValueChange={(v) => setForm((p) => ({ ...p, time: v }))}
                >
                  <SelectTrigger
                    className="rounded-none border font-sans text-sm focus:ring-1 bg-transparent"
                    style={inputStyle}
                    data-ocid="reservation.select"
                  >
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "12:00 PM",
                      "1:00 PM",
                      "6:00 PM",
                      "7:00 PM",
                      "8:00 PM",
                      "9:00 PM",
                    ].map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  className="font-sans text-xs tracking-wider"
                  style={{ color: "oklch(var(--off-white) / 0.7)" }}
                >
                  NUMBER OF GUESTS
                </Label>
                <Select
                  value={form.numberOfGuests}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, numberOfGuests: v }))
                  }
                >
                  <SelectTrigger
                    className="rounded-none border font-sans text-sm focus:ring-1 bg-transparent"
                    style={inputStyle}
                    data-ocid="reservation.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 10 }, (_, i) => String(i + 1)).map(
                      (n) => (
                        <SelectItem key={n} value={n}>
                          {n} {Number.parseInt(n) === 1 ? "Guest" : "Guests"}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label
                  className="font-sans text-xs tracking-wider"
                  style={{ color: "oklch(var(--off-white) / 0.7)" }}
                >
                  SPECIAL REQUESTS
                </Label>
                <Textarea
                  value={form.specialRequests}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, specialRequests: e.target.value }))
                  }
                  placeholder="Allergies, anniversary setup, high chair, etc."
                  rows={3}
                  className="rounded-none border font-sans text-sm placeholder:opacity-40 focus-visible:ring-1 bg-transparent resize-none"
                  style={inputStyle}
                  data-ocid="reservation.textarea"
                />
              </div>

              <div className="sm:col-span-2 flex justify-center mt-2">
                <Button
                  type="submit"
                  disabled={isPending}
                  className="font-sans text-sm tracking-widest px-12 py-6 rounded-none transition-all hover:opacity-90"
                  style={{
                    backgroundColor: "oklch(var(--gold))",
                    color: "oklch(var(--charcoal))",
                  }}
                  data-ocid="reservation.submit_button"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                      RESERVING...
                    </>
                  ) : (
                    "RESERVE NOW"
                  )}
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// ─── Contact Section ──────────────────────────────────────────────────────────
function ContactSection() {
  return (
    <section
      id="contact"
      className="py-24 px-6"
      style={{ backgroundColor: "oklch(var(--cream))" }}
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-sans text-xs tracking-[0.3em] mb-3"
            style={{ color: "oklch(var(--gold))" }}
          >
            WE'D LOVE TO HEAR FROM YOU
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-serif text-4xl md:text-5xl font-bold uppercase tracking-wide"
            style={{ color: "oklch(var(--charcoal))" }}
          >
            Find Us
          </motion.h2>
          <div className="flex items-center justify-center gap-3 mt-4">
            <div
              className="h-px w-16"
              style={{ backgroundColor: "oklch(var(--gold))" }}
            />
            <Star
              size={14}
              style={{ color: "oklch(var(--gold))" }}
              fill="oklch(var(--gold))"
            />
            <div
              className="h-px w-16"
              style={{ backgroundColor: "oklch(var(--gold))" }}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col gap-6"
          >
            <h3
              className="font-serif text-2xl font-semibold"
              style={{ color: "oklch(var(--charcoal))" }}
            >
              Contact Information
            </h3>

            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: "oklch(var(--gold) / 0.15)" }}
              >
                <MapPin size={18} style={{ color: "oklch(var(--gold))" }} />
              </div>
              <div>
                <p
                  className="font-sans text-sm font-medium"
                  style={{ color: "oklch(var(--charcoal))" }}
                >
                  Address
                </p>
                <p
                  className="font-sans text-sm"
                  style={{ color: "oklch(var(--muted-foreground))" }}
                >
                  Vill Post Shyampur, Rishikesh
                  <br />
                  Near Fatak Bypass, Rishikesh Road
                  <br />
                  Shyampur, Dehradun — 249201
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: "oklch(var(--gold) / 0.15)" }}
              >
                <Phone size={18} style={{ color: "oklch(var(--gold))" }} />
              </div>
              <div>
                <p
                  className="font-sans text-sm font-medium"
                  style={{ color: "oklch(var(--charcoal))" }}
                >
                  Phone
                </p>
                <a
                  href="tel:+918273693312"
                  className="font-sans text-sm hover:underline"
                  style={{ color: "oklch(var(--muted-foreground))" }}
                >
                  +91 82736 93312
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: "oklch(var(--gold) / 0.15)" }}
              >
                <Mail size={18} style={{ color: "oklch(var(--gold))" }} />
              </div>
              <div>
                <p
                  className="font-sans text-sm font-medium"
                  style={{ color: "oklch(var(--charcoal))" }}
                >
                  Email
                </p>
                <a
                  href="mailto:kunwarsingh82@gmail.com"
                  className="font-sans text-sm hover:underline"
                  style={{ color: "oklch(var(--muted-foreground))" }}
                >
                  kunwarsingh82@gmail.com
                </a>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Clock size={20} style={{ color: "oklch(var(--gold))" }} />
              <h3
                className="font-serif text-2xl font-semibold"
                style={{ color: "oklch(var(--charcoal))" }}
              >
                Opening Hours
              </h3>
            </div>

            <div className="flex flex-col gap-3">
              {[
                ["Monday — Thursday", "12:00 PM — 10:00 PM", false],
                ["Friday — Saturday", "12:00 PM — 11:00 PM", true],
                ["Sunday", "1:00 PM — 9:00 PM", false],
              ].map(([day, hours, highlight]) => (
                <div
                  key={String(day)}
                  className="flex justify-between items-center py-3 px-4"
                  style={{
                    backgroundColor: highlight
                      ? "oklch(var(--gold) / 0.12)"
                      : "oklch(var(--beige))",
                    borderLeft: highlight
                      ? "3px solid oklch(var(--gold))"
                      : "3px solid transparent",
                  }}
                >
                  <span
                    className="font-sans text-sm font-medium"
                    style={{ color: "oklch(var(--charcoal))" }}
                  >
                    {day}
                  </span>
                  <span
                    className="font-sans text-sm"
                    style={{ color: "oklch(var(--muted-foreground))" }}
                  >
                    {hours}
                  </span>
                </div>
              ))}
            </div>

            <div
              className="mt-6 p-4 border-l-4"
              style={{
                backgroundColor: "oklch(var(--terracotta) / 0.1)",
                borderColor: "oklch(var(--terracotta))",
              }}
            >
              <p
                className="font-sans text-sm"
                style={{ color: "oklch(var(--charcoal))" }}
              >
                <strong>Note:</strong> Last orders are 30 minutes before
                closing. For large groups (8+), please call us directly.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────────
const socialLinks = [
  { Icon: Instagram, label: "Instagram", href: "https://instagram.com" },
  { Icon: Facebook, label: "Facebook", href: "https://facebook.com" },
  { Icon: Twitter, label: "Twitter", href: "https://twitter.com" },
];

function Footer({
  onOpenTerms,
  onOpenRefund,
}: {
  onOpenTerms: () => void;
  onOpenRefund: () => void;
}) {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";

  return (
    <footer
      style={{ backgroundColor: "oklch(var(--charcoal))" }}
      className="py-14 px-6"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div>
            <h3
              className="font-serif text-2xl font-bold tracking-widest mb-3"
              style={{ color: "oklch(var(--gold))" }}
            >
              MIRCH MASALA
            </h3>
            <div
              className="h-px w-12 mb-4"
              style={{ backgroundColor: "oklch(var(--gold) / 0.4)" }}
            />
            <p
              className="font-sans text-sm leading-relaxed"
              style={{ color: "oklch(var(--off-white) / 0.6)" }}
            >
              Authentic Indian cuisine crafted with the finest spices and
              decades of culinary passion. Rishikesh's premier dining
              destination since 1995.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4
              className="font-sans text-xs tracking-[0.25em] mb-5"
              style={{ color: "oklch(var(--gold))" }}
            >
              QUICK LINKS
            </h4>
            <ul className="flex flex-col gap-3">
              {[
                ["Our Menu", "#menu"],
                ["Our Story", "#about"],
                ["Reservations", "#reservations"],
                ["Contact Us", "#contact"],
              ].map(([label, href]) => (
                <li key={href}>
                  <a
                    href={href}
                    className="font-sans text-sm transition-colors hover:text-gold"
                    style={{ color: "oklch(var(--off-white) / 0.6)" }}
                    data-ocid="footer.link"
                  >
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenTerms}
                  className="font-sans text-sm transition-colors hover:opacity-80 text-left"
                  style={{ color: "oklch(var(--off-white) / 0.6)" }}
                  data-ocid="footer.link"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenRefund}
                  className="font-sans text-sm transition-colors hover:opacity-80 text-left"
                  style={{ color: "oklch(var(--off-white) / 0.6)" }}
                  data-ocid="footer.link"
                >
                  Refund / Cancellation Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Social & Contact */}
          <div>
            <h4
              className="font-sans text-xs tracking-[0.25em] mb-5"
              style={{ color: "oklch(var(--gold))" }}
            >
              FOLLOW &amp; CONNECT
            </h4>
            <div className="flex gap-4 mb-6">
              {socialLinks.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 flex items-center justify-center border transition-all hover:opacity-80"
                  style={{
                    borderColor: "oklch(var(--gold) / 0.35)",
                    color: "oklch(var(--gold))",
                  }}
                  data-ocid="footer.link"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
            <p
              className="font-sans text-sm"
              style={{ color: "oklch(var(--off-white) / 0.5)" }}
            >
              Vill Post Shyampur, Rishikesh
              <br />
              Near Fatak Bypass, Rishikesh Road
              <br />
              Shyampur, Dehradun — 249201
            </p>
          </div>
        </div>

        <div
          className="pt-6 border-t flex flex-col sm:flex-row justify-between items-center gap-3 text-center"
          style={{ borderColor: "oklch(var(--gold) / 0.15)" }}
        >
          <p
            className="font-sans text-xs"
            style={{ color: "oklch(var(--off-white) / 0.4)" }}
          >
            © {year} Mirch Masala Restaurant. All rights reserved.
          </p>
          <p
            className="font-sans text-xs"
            style={{ color: "oklch(var(--off-white) / 0.4)" }}
          >
            Built with ♥ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              style={{ color: "oklch(var(--gold) / 0.7)" }}
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── Main App Shell ───────────────────────────────────────────────────────────
function RestaurantApp() {
  const [cartOpen, setCartOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);

  const modalCtx: ModalCtx = {
    openTerms: () => setTermsOpen(true),
    openRefund: () => setRefundOpen(true),
    openCart: () => setCartOpen(true),
  };

  return (
    <ModalContext.Provider value={modalCtx}>
      <div className="min-h-screen">
        <NavBar />
        <main>
          <HeroSection />
          <MenuSection />
          <AboutSection />
          <ReservationSection />
          <ContactSection />
        </main>
        <Footer
          onOpenTerms={() => setTermsOpen(true)}
          onOpenRefund={() => setRefundOpen(true)}
        />
        <Toaster richColors position="top-right" />

        {/* Cart Sheet */}
        <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />

        {/* Terms Modal */}
        <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />

        {/* Refund Modal */}
        <RefundModal open={refundOpen} onClose={() => setRefundOpen(false)} />
      </div>
    </ModalContext.Provider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <RestaurantApp />
      </CartProvider>
    </QueryClientProvider>
  );
}
