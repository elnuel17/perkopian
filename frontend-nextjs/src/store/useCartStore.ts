import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, Menu } from '@/types';

interface CartState {
  items: CartItem[];
  addItem: (menu: Menu, quantity?: number, notes?: string) => void;
  updateQuantity: (menuId: number, quantity: number) => void;
  removeItem: (menuId: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (menu, quantity = 1, notes = '') => {
        set((state) => {
          const idx = state.items.findIndex((i) => i.menu.id === menu.id);
          if (idx > -1) {
            const updated = [...state.items];
            updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
            return { items: updated };
          }
          return { items: [...state.items, { menu, quantity, notes }] };
        });
      },
      updateQuantity: (menuId, quantity) => {
        set((state) => ({
          items: quantity <= 0
            ? state.items.filter((i) => i.menu.id !== menuId)
            : state.items.map((i) => (i.menu.id === menuId ? { ...i, quantity } : i)),
        }));
      },
      removeItem: (menuId) => set((state) => ({ items: state.items.filter((i) => i.menu.id !== menuId) })),
      clearCart: () => set({ items: [] }),
      getTotalPrice: () => get().items.reduce((sum, item) => sum + item.menu.price * item.quantity, 0),
    }),
    { name: 'perkopian-cart' }
  )
);