'use client';

import React, { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SignupForm from '@/components/authentations/SignupForm';

function RegisterContent() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#f8fafc',
      }}
    >
      <Header />

      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '120px 20px 60px',
          backgroundColor: '#f8fafc',
          backgroundImage: `
            radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.16) 0%, rgba(99, 102, 241, 0.08) 35%, transparent 70%),
            radial-gradient(circle at 85% 30%, rgba(255, 119, 0, 0.05) 0%, transparent 45%),
            radial-gradient(circle at 15% 65%, rgba(59, 130, 246, 0.06) 0%, transparent 45%)
          `,
          backgroundSize: '100% 100%, 100% 100%, 100% 100%',
        }}
      >
        <SignupForm />
      </main>

      <Footer />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f8fafc', color: '#0f172a' }}>
          Loading...
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
