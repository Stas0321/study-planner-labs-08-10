import { Link } from "react-router";
import "./Header.scss";
export function Header() {
  return (
    <header className="header">
      <Link className="header__brand" to="/tasks">
        <span className="header__logo">S</span> Study Planner
      </Link>
      <span className="header__label">НАВЧАЙСЯ У СВОЄМУ ТЕМПІ</span>
    </header>
  );
}
