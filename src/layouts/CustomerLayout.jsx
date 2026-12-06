import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F0F8F3] text-[#183D30]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
