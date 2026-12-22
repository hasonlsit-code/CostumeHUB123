import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';

const date = value => value.split('-').reverse().join('/');

export default function DemoCart() {
  const { cartItems, removeFromCart, clearCart } = useCart();
  const [confirmed, setConfirmed] = useState(false);
  const rent = cartItems.reduce((sum, item) => sum + item.rent, 0);
  const deposit = cartItems.reduce((sum, item) => sum + item.deposit, 0);
  return (
    <section className="mx-auto max-w-5xl px-5 py-12 min-h-[60vh]" data-demo="cart">
      <h1 className="font-serif text-4xl mb-7">{confirmed ? 'Đã hoàn tất đơn thử' : 'Giỏ hàng của bạn'}</h1>
      {cartItems.length === 0 ? (
        <p role="status" className="mb-6 text-stone-600">
          {confirmed ? 'Đơn mô phỏng đã hoàn tất. Không có giao dịch hoặc yêu cầu giữ trang phục nào được gửi đi.'
            : 'Giỏ hàng đang trống. Chọn một mẫu trang phục để thử đặt thuê.'}
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px] items-start mb-8">
          <div className="divide-y divide-stone-200 rounded-2xl bg-white px-5">
            {cartItems.map(item => (
              <article key={item.key} className="py-5 flex gap-4">
                <img src={item.product.images[0]} alt={item.product.name}
                  className="rounded-xl object-cover w-20 h-28 sm:w-24 sm:h-32"
                  style={{ objectPosition: item.product.imagePosition }} />
                <div className="flex-1 text-sm space-y-2">
                  <Link className="font-semibold text-base" to={'/product/' + item.id}>{item.product.name}</Link>
                  <p>Cỡ {item.size} · {item.quantity} bộ</p>
                  <p className="text-stone-600">{date(item.start)} – {date(item.end)}</p>
                  <p className="font-bold">{formatPrice(item.rent)}</p>
                  <button className="text-stone-600 underline" onClick={() => removeFromCart(item.key)}>Xóa khỏi giỏ</button>
                </div>
              </article>
            ))}
          </div>
          <aside className="rounded-2xl bg-white p-6 space-y-4 text-sm">
            <h2 className="text-xl font-semibold">Tóm tắt đơn thử</h2>
            <p className="flex justify-between">Tiền thuê <span>{formatPrice(rent)}</span></p>
            <p className="flex justify-between">Cọc hoàn trả <span>{formatPrice(deposit)}</span></p>
            <p className="flex justify-between font-semibold text-base border-t pt-4">Tạm tính <span>{formatPrice(rent + deposit)}</span></p>
            <button data-demo="confirm" className="w-full rounded-full py-3 bg-[#28211c] text-[#f9ecd1] font-semibold"
              onClick={() => { clearCart(); setConfirmed(true); }}>Xác nhận thuê thử</button>
            <p className="text-center text-xs text-stone-600">Không thu tiền hoặc giữ chỗ thật.</p>
          </aside>
        </div>
      )}
      <Link className="font-semibold underline underline-offset-4" to="/collections">Tiếp tục xem bộ sưu tập</Link>
    </section>
  );
}
