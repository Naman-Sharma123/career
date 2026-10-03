'use client';

import React from 'react';
import Image from 'next/image';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      style={{
        width: '100%',
        backgroundColor: '#ffffff',
        color: '#10121a',
        padding: '64px 0 0 0',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        userSelect: 'none',
        borderTop: '1px solid #e5e7eb',
      }}
    >
      {/* ── Main Footer Links & Branding Container ── */}
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 32px',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(240px, 300px) repeat(4, minmax(0, 1fr))',
            gap: '40px 32px',
            paddingBottom: '60px',
          }}
          className="engine-footer-grid"
        >
          {/* ── Left Column: Logo, Contact Support, Socials & App Badges ── */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Skye Careers Brand Wordmark */}
            <div style={{ marginBottom: '24px' }}>
              <a
                href="/"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  textDecoration: 'none',
                }}
                title="Skye Careers Home"
              >
                <div style={{ display: 'flex', alignItems: 'center', color: '#171A40' }}>
                  <svg
                    version="1.1"
                    viewBox="0 0 103 34.4"
                    style={{
                      height: '24px',
                      width: 'auto',
                      fill: '#171A40',
                      display: 'block',
                    }}
                    aria-label="Skye Logo"
                  >
                    <path d="M15,19.8h0s-4.9-.5-4.9-.5c-2.4-.3-3-1.2-3-2.3s1.2-2.5,4.2-2.5,4.4,1.3,4.6,3.2h6.5c-.4-5-4.7-7.4-11.1-7.4S.6,12.5.6,17.6s2.4,6.1,6.8,6.6l5.3.6c2.6.3,3.3,1.3,3.3,2.7s-1.1,2.6-4.2,2.6-5.2-1.7-5.4-3.9H0c.1,4.3,3.3,8.2,11.7,8.2s11-3.1,11-7.6-2.1-6.4-7.7-7.1Z" />
                    <path d="M61.5.9l-3.8,9.2-3.5-9.2h-18.7v5.8h12.9l4.3,7.8h4l-2.2,6.2h-8.5l4.4,5.3h2.4c5.2,0,7.3-2.9,9.2-8.4L68.1.9h-6.7Z" />
                    <path d="M92,12c0-6.4-3.3-12-12.2-12s-12.7,5.5-12.7,12.1,3.5,12.2,12.7,12.2,11.5-4,12.2-7.6h-6.7c-.7,1.7-2.3,3-5.3,3s-5.6-1.4-6-5.7h18c0-.5,0-1.1,0-1.8ZM74,9.7c.6-3.9,2.5-5.2,5.9-5.2s5.2,1.7,5.5,5.2h-11.4Z" />
                    <polygon points="47.5 14.5 45.4 11.3 41 11.3 32 20.2 32 .9 25 .9 25 33.7 32 33.7 32 28.2 36.1 24.5 42.9 33.6 49.1 33.7 49.1 30.9 41 20.6 47.5 14.5" />
                    <rect x="95.9" y=".9" width="7.1" height="6.9" />
                  </svg>
                </div>
                <span
                  style={{
                    fontSize: '1.45rem',
                    fontWeight: 350,
                    color: '#171A40',
                    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    letterSpacing: '-0.02em',
                    lineHeight: 1,
                  }}
                >
                  Careers
                </span>
              </a>
            </div>

            {/* Contact Member Support */}
            <div style={{ marginBottom: '22px' }}>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#10121a', marginBottom: '3px' }}>
                Contact Member Support:
              </div>
              <a
                href="tel:855-567-4683"
                style={{
                  fontSize: '0.9rem',
                  color: '#4b5563',
                  textDecoration: 'none',
                  transition: 'color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#10121a')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#4b5563')}
              >
                855-567-4683
              </a>
            </div>

            {/* Social Media Circular Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
              {/* Facebook */}
              <a
                href="https://www.facebook.com/GoWithEngine"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10121a',
                  textDecoration: 'none',
                  transition: 'background-color 0.15s ease, transform 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/company/engine"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10121a',
                  textDecoration: 'none',
                  transition: 'background-color 0.15s ease, transform 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>

              {/* X (Twitter) */}
              <a
                href="https://twitter.com/gowithengine"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (Twitter)"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10121a',
                  textDecoration: 'none',
                  transition: 'background-color 0.15s ease, transform 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/gowithengine"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10121a',
                  textDecoration: 'none',
                  transition: 'background-color 0.15s ease, transform 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
            </div>

            {/* App Store & Google Play Badges */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {/* App Store */}
              <a
                href="https://apps.apple.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '12px',
                  backgroundColor: '#000000',
                  color: '#ffffff',
                  borderRadius: '9px',
                  padding: '7px 16px',
                  textDecoration: 'none',
                  width: '172px',
                  boxSizing: 'border-box',
                  transition: 'opacity 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.88')}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
              >
                {/* Apple Icon */}
                <svg width="22" height="22" viewBox="0 0 170 170" fill="currentColor">
                  <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.04-7.6-7.85-11.72-14.43-6.42-10.33-11.37-21.72-14.86-34.17-3.48-12.44-5.23-23.77-5.23-33.99 0-14.57 3.63-26.4 10.89-35.48 7.26-9.08 16.48-13.74 27.67-13.98 5.43 0 11.13 1.35 17.11 4.05 5.98 2.7 9.83 4.1 11.55 4.22 1.34-.12 5.37-1.57 12.08-4.34 6.71-2.78 12.42-4.04 17.11-3.79 12.83.62 23.01 5.38 30.54 14.28-11.12 6.78-16.56 16.03-16.31 27.75.25 9.13 3.75 16.79 10.51 22.99 6.76 6.2 14.8 9.77 24.12 10.72-2.12 6.31-4.7 12.63-7.75 18.96zM119.22 31.84c0-7.39 2.66-14.25 7.97-20.59 5.31-6.34 11.96-10.42 19.95-12.25.13 1.25.19 2.37.19 3.37 0 7.25-2.81 14.19-8.42 20.81-5.61 6.63-12.18 10.63-19.69 12.02v-3.36z" />
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.62rem', lineHeight: 1, letterSpacing: '-0.01em', opacity: 0.85 }}>
                    Download on the
                  </span>
                  <span style={{ fontSize: '0.98rem', fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
                    App Store
                  </span>
                </div>
              </a>

              {/* Google Play */}
              <a
                href="https://play.google.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '12px',
                  backgroundColor: '#000000',
                  color: '#ffffff',
                  borderRadius: '9px',
                  padding: '7px 16px',
                  textDecoration: 'none',
                  width: '172px',
                  boxSizing: 'border-box',
                  transition: 'opacity 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.88')}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
              >
                {/* Google Play Icon */}
                <svg width="20" height="20" viewBox="0 0 512 512">
                  <path fill="#4285F4" d="M47.1 24.9c-3.1 3.5-5 8.7-5 15.3v431.6c0 6.6 1.9 11.8 5 15.3l1.8 1.6L272 265.5v-19L48.9 23.3l-1.8 1.6z" />
                  <path fill="#FBBC04" d="M346.5 340.1l-74.5-74.6v-19l74.5-74.6 1.7 1 88.5 50.3c25.3 14.4 25.3 37.9 0 52.3l-88.5 50.3-1.7 1.3z" />
                  <path fill="#EA4335" d="M348.2 338.8L272 262.5 47.1 487.1c8.3 8.8 22.1 9.9 37.7 1.1l263.4-149.4z" />
                  <path fill="#34A853" d="M348.2 173.2L84.8 23.8C69.2 15 55.4 16.1 47.1 24.9L272 249.5l76.2-76.3z" />
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.58rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', lineHeight: 1 }}>
                    GET IT ON
                  </span>
                  <span style={{ fontSize: '0.98rem', fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
                    Google Play
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* ── Column 1: Features & Group Bookings ── */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h4
              style={{
                fontSize: '0.94rem',
                fontWeight: 700,
                color: '#10121a',
                margin: '0 0 14px 0',
                letterSpacing: '-0.01em',
              }}
            >
              Features
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {[
                'Dashboard + Reporting',
                'Billing',
                'Flexibility',
                'Groups + Events',
                'Incidentals',
                'Rewards + Loyalty',
                '24/7 Support',
                'Our Hotels',
                'Book Corporate Travel',
                'Travel Policies',
              ].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    style={{
                      fontSize: '0.88rem',
                      color: '#4b5563',
                      textDecoration: 'none',
                      transition: 'color 0.15s ease',
                      display: 'inline-block',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#10121a')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#4b5563')}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>

            <h4
              style={{
                fontSize: '0.94rem',
                fontWeight: 700,
                color: '#10121a',
                margin: '28px 0 14px 0',
                letterSpacing: '-0.01em',
              }}
            >
              Group Bookings
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {['Groups Overview', 'Construction Crews', 'Conferences + Events', 'Sports Teams'].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    style={{
                      fontSize: '0.88rem',
                      color: '#4b5563',
                      textDecoration: 'none',
                      transition: 'color 0.15s ease',
                      display: 'inline-block',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#10121a')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#4b5563')}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Column 2: Who We're Made For & Partner Hub ── */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h4
              style={{
                fontSize: '0.94rem',
                fontWeight: 700,
                color: '#10121a',
                margin: '0 0 14px 0',
                letterSpacing: '-0.01em',
              }}
            >
              Who We&apos;re Made For
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {[
                'Travel Managers',
                'Operations Managers',
                'Finance Managers',
                'Travelers',
                'By Industry',
              ].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    style={{
                      fontSize: '0.88rem',
                      color: '#4b5563',
                      textDecoration: 'none',
                      transition: 'color 0.15s ease',
                      display: 'inline-block',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#10121a')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#4b5563')}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>

            <h4
              style={{
                fontSize: '0.94rem',
                fontWeight: 700,
                color: '#10121a',
                margin: '28px 0 14px 0',
                letterSpacing: '-0.01em',
              }}
            >
              Partner Hub
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {[
                'Platform Overview',
                'Increase Revenue',
                'Build Customer Loyalty',
                'Manage Reservations',
                'Team Communication',
                'Traveler Support',
                'Real-time Insights',
              ].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    style={{
                      fontSize: '0.88rem',
                      color: '#4b5563',
                      textDecoration: 'none',
                      transition: 'color 0.15s ease',
                      display: 'inline-block',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#10121a')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#4b5563')}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Column 3: Company ── */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h4
              style={{
                fontSize: '0.94rem',
                fontWeight: 700,
                color: '#10121a',
                margin: '0 0 14px 0',
                letterSpacing: '-0.01em',
              }}
            >
              Company
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {[
                'About Us',
                'Culture',
                'Careers',
                'Social Responsibility',
                'Hotel Partners',
                'Sign Up',
                'Member Login',
                'Contact Us',
                'Trust Center',
                'Partnerships',
                'Press',
              ].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    style={{
                      fontSize: '0.88rem',
                      color: '#4b5563',
                      textDecoration: 'none',
                      transition: 'color 0.15s ease',
                      display: 'inline-block',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#10121a')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#4b5563')}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Column 4: Resources ── */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h4
              style={{
                fontSize: '0.94rem',
                fontWeight: 700,
                color: '#10121a',
                margin: '0 0 14px 0',
                letterSpacing: '-0.01em',
              }}
            >
              Resources
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {[
                'Pricing',
                'All Resources',
                'Templates',
                'Case Studies',
                'Compare Skye Careers',
                'FAQs',
                'Hotels',
                'Sitemap',
                'Help Center',
                'Accessibility',
              ].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    style={{
                      fontSize: '0.88rem',
                      color: '#4b5563',
                      textDecoration: 'none',
                      transition: 'color 0.15s ease',
                      display: 'inline-block',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#10121a')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#4b5563')}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Second One (At The Bottom): Legal Bar & Giant Engine People Graphic ── */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#ffffff',
          overflow: 'hidden',
          borderTop: '1px solid #f1f3f5',
        }}
      >
        {/* Copyright & Legal Preferences Links Bar */}
        <div
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '24px 40px 12px 40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            fontSize: '0.82rem',
            color: '#64748b',
          }}
        >
          <div>
            © Skye Careers {currentYear}. All Rights Reserved
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '28px', flexWrap: 'wrap' }}>
            {['Privacy Preferences', 'Terms of Service', 'Privacy Policy'].map((item) => (
              <a
                key={item}
                href="#"
                onClick={(e) => e.preventDefault()}
                style={{
                  color: '#64748b',
                  textDecoration: 'none',
                  transition: 'color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#10121a')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#64748b')}
              >
                {item}
              </a>
            ))}
          </div>
        </div>

        {/* Giant Engine Wordmark with Diverse Workforce Lineup - Full bleed border to border & Ultra HD */}
        <div
          style={{
            width: '100%',
            margin: 0,
            padding: 0,
            lineHeight: 0,
            overflow: 'hidden',
          }}
        >
          <picture style={{ width: '100%', display: 'block', margin: 0, padding: 0 }}>
            <source srcSet="/images/footer-people-2550.avif" type="image/avif" />
            <source srcSet="/images/engine-footer-ultra.webp" type="image/webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/engine-footer-ultra.png"
              alt="Skye Careers - Made for Everyone"
              width={2550}
              height={616}
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                margin: 0,
                padding: 0,
              }}
            />
          </picture>
        </div>
      </div>
    </footer>
  );
}
