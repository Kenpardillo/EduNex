import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <div className="navbar bg-primary text-primary-content sticky top-0 z-50">
      <div className="flex-1">
        <Link to="/" className="btn btn-ghost text-xl">
          EduStore Connect AI
        </Link>
      </div>
      <div className="flex-none">
        <ul className="menu menu-horizontal px-1">
          <li><NavLink to="/">Home</NavLink></li>
          <li><NavLink to="/stores">Stores</NavLink></li>
          <li><NavLink to="/products">Products</NavLink></li>
        </ul>
      </div>
    </div>
  );
}