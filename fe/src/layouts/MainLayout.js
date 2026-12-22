import { previewOnly } from '../api/config';
import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

/**
 * MainLayout — Master layout wrapper.
 * Wraps pages with Header + Footer.
 * Use with react-router-dom <Route element={<MainLayout />}>
 */
export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] font-body text-[#1a1a1a]">
      <Header />

      <main className="flex-1 pt-[80px] bg-[#f9f5ed]">
        {previewOnly && (
          <div data-demo="catalog" className="bg-[#30271f] text-[#fff8e9] text-center px-4 py-2 text-xs leading-5">
            <strong className="tracking-widest text-[#efd197]">DEMO</strong>
            <span className="mx-2">·</span>Giá và lượt thuê là dữ liệu mẫu. Đặt thuê thử không tạo giao dịch thật.
          </div>
        )}
        <Outlet />
      </main>
      
      <Footer />
    </div>
  );
}
