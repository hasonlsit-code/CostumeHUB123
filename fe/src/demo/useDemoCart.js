import { useEffect, useState } from 'react';
import { products } from './catalog';
import { getRentalDays, getRentalPriceFactor } from '../utils/formatters';

const key = 'CostumeHUB123:demo-cart:v1';

function line({ id, size, quantity, start, end }) {
  const product = products.find(p => p._id === id);
  const variant = product?.variants.find(v => v.size === size);
  const days = getRentalDays(start, end);
  if (!variant || !Number.isInteger(quantity) || quantity < 1 ||
      quantity > variant.availableStock || !start || !end || end < start ||
      !Number.isFinite(Date.parse(start)) || !Number.isFinite(Date.parse(end)) ||
      days > product.maxRentalDays) return null;
  return {
    id, size, quantity, start, end, product, days,
    key: [id, size, start, end].join('/'),
    rent: Math.round(product.pricePerDay * quantity * getRentalPriceFactor(days)),
    deposit: product.deposit * quantity,
  };
}

function readCart() {
  try {
    return JSON.parse(sessionStorage.getItem(key) || '[]').map(line).filter(Boolean);
  } catch {
    return [];
  }
}

export default function useDemoCart() {
  const [cartItems, setItems] = useState(readCart);
  useEffect(() => {
    try {
      const rows = cartItems.map(({ id, size, quantity, start, end }) => ({ id, size, quantity, start, end }));
      sessionStorage.setItem(key, JSON.stringify(rows));
    } catch {
      // Private browsing may only allow an in-memory cart.
    }
  }, [cartItems]);

  function addToCart(product, variant, quantity, start, end) {
    const id = product._id;
    const size = variant?.size;
    const next = line({ id, size, quantity, start, end });
    if (!next) return { success: false, message: 'Hãy kiểm tra lại ngày thuê, kích cỡ và số lượng.' };
    const reserved = cartItems.filter(item => item.id === id && item.size === size &&
      item.start <= end && item.end >= start);
    const daysToCheck = [start, ...reserved.map(item => item.start).filter(date => date >= start)];
    const peak = Math.max(...daysToCheck.map(day => reserved.reduce((sum, item) =>
      sum + (item.start <= day && item.end >= day ? item.quantity : 0), 0)));
    if (peak + quantity > variant.availableStock) {
      return { success: false, message: 'Số lượng trong giỏ đã đạt giới hạn cho ngày và cỡ này.' };
    }
    const same = cartItems.find(item => item.key === next.key);
    const entry = same ? line({ ...next, quantity: same.quantity + quantity }) : next;
    setItems([...cartItems.filter(item => item.key !== next.key), entry]);
    return { success: true };
  }

  return {
    cartItems, addToCart,
    cartCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
    removeFromCart: key => setItems(items => items.filter(item => item.key !== key)),
    clearCart: () => setItems([]),
  };
}
