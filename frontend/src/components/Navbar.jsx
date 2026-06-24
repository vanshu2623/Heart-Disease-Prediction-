import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const links = [
    { to: "/predict", label: "New check" },
    { to: "/history", label: "History" },
  ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/predict" className="brand">
          <span className="brand-mark">♥</span>
          <span className="brand-name">CardioCheck</span>
        </Link>
        <nav className="nav-links">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={location.pathname === l.to ? "nav-link active" : "nav-link"}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="nav-user">
          <span className="nav-user-name">{user.name}</span>
          <button
            className="btn-ghost"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;