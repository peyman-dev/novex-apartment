import React from 'react';
import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="login-page">
      <span className="login-blob b1" />
      <span className="login-blob b2" />
      <Outlet />
    </div>
  );
}
