import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  
  // ⚠️ Strict Mode OFF זמנית לדיאגנוסטיקה CPU
  // זה בודק אם Strict Mode מכפיל effects ומרימה CPU
  // בPROD זה חייב להיות true
  reactStrictMode: false,
  
  // הפחת turbopack watch overhead
  experimental: {
    // טען רק את מה שנצריך
    optimizePackageImports: [
      'react',
      'zustand',
      'next'
    ]
  }
};

export default nextConfig;
