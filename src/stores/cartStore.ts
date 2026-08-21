import { create } from "zustand";
import { CART_PRODUCTS_STORAGE_KEY, CART_STORAGE_KEY } from "@/constants/storage";
import type { CartMap } from "@/types/cart";
import type { MerchantCommodity } from "@/types/product";

const readCart = (): CartMap => {
  try {
    const cart = localStorage.getItem(CART_STORAGE_KEY);
    return cart ? (JSON.parse(cart) as CartMap) : {};
  } catch {
    return {};
  }
};

const saveCart = (cart: CartMap) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
};

const readCartProducts = (): MerchantCommodity[] => {
  try {
    const products = localStorage.getItem(CART_PRODUCTS_STORAGE_KEY);
    return products ? (JSON.parse(products) as MerchantCommodity[]) : [];
  } catch {
    return [];
  }
};

const saveCartProducts = (products: MerchantCommodity[]) => {
  localStorage.setItem(CART_PRODUCTS_STORAGE_KEY, JSON.stringify(products));
};

const calcTotals = (cart: CartMap) => {
  let cartAmount = 0;
  let total = 0;
  let totalToYn = 0;
  Object.keys(cart).forEach((key) => {
    const item = cart[key];
    cartAmount += item.count;
    total += item.count * item.price;
    if (
      item.home === "" ||
      item.home === null ||
      (item.home && !String(item.home).includes("3"))
    ) {
      totalToYn += item.count * item.price;
    }
  });
  return { cartAmount, total, totalToYn };
};

interface CartState {
  cart: CartMap;
  cartProducts: MerchantCommodity[];
  cartAmount: number;
  total: number;
  totalToYn: number;
  addCartState: boolean;
  hydrate: () => void;
  adjustQty: (product: MerchantCommodity, count: number) => void;
  addToCart: (product: MerchantCommodity, count: number) => void;
  removeFromCart: (product: MerchantCommodity) => void;
  clearCart: () => void;
}

const applyTotals = (cart: CartMap) => ({
  cart,
  ...calcTotals(cart),
});

export const useCartStore = create<CartState>((set, get) => ({
  cart: {},
  cartProducts: [],
  cartAmount: 0,
  total: 0,
  totalToYn: 0,
  addCartState: true,
  hydrate: () => {
    const cart = readCart();
    const cartProducts = readCartProducts();
    set({ ...applyTotals(cart), cartProducts });
  },
  adjustQty: (product, count) => {
    const { cart, cartProducts } = get();
    set({ addCartState: false });
    const key = `PID${product.id}`;
    const existing = cart[key];
    const nextCart: CartMap = { ...cart };
    const uniqueId = existing ? existing.id : Date.now().toString();
    nextCart[key] = {
      id: uniqueId,
      pid: product.id,
      pident: "",
      image: product.image,
      title: product.title,
      price: product.price,
      count,
      total: product.price * count,
      category: product.category,
      home: product.home,
    };
    saveCart(nextCart);

    let nextProducts = cartProducts;
    if (count === 0) {
      nextProducts = cartProducts.filter((item) => item.id !== product.id);
    } else if (!cartProducts.some((item) => item.id === product.id)) {
      nextProducts = [...cartProducts, product];
    }
    saveCartProducts(nextProducts);
    set({ ...applyTotals(nextCart), cartProducts: nextProducts, addCartState: true });
  },
  addToCart: (product, count) => {
    const { cart, cartProducts } = get();
    set({ addCartState: false });
    const key = `PID${product.id}`;
    const existing = cart[key];
    const nextCount = (existing?.count ?? 0) + count;
    const nextCart: CartMap = { ...cart };
    nextCart[key] = {
      id: existing?.id ?? Date.now().toString(),
      pid: product.id,
      pident: "",
      image: product.image,
      title: product.title,
      price: product.price,
      count: nextCount,
      total: product.price * nextCount,
      category: product.category,
      home: product.home,
    };
    saveCart(nextCart);
    const nextProducts = cartProducts.some((item) => item.id === product.id)
      ? cartProducts
      : [...cartProducts, product];
    saveCartProducts(nextProducts);
    set({ ...applyTotals(nextCart), cartProducts: nextProducts, addCartState: true });
  },
  removeFromCart: (product) => {
    const { cart, cartProducts } = get();
    const nextCart = { ...cart };
    delete nextCart[`PID${product.id}`];
    saveCart(nextCart);
    const nextProducts = cartProducts.filter((item) => item.id !== product.id);
    saveCartProducts(nextProducts);
    set({ ...applyTotals(nextCart), cartProducts: nextProducts });
  },
  clearCart: () => {
    saveCart({});
    saveCartProducts([]);
    set({
      cart: {},
      cartProducts: [],
      cartAmount: 0,
      total: 0,
      totalToYn: 0,
    });
  },
}));
