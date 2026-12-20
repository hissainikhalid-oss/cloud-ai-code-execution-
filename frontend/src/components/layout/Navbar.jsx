import { NavLink, Link } from "react-router-dom";
import "../../styles/layout/navbar.css";

const links = [
    { to: "/", label: "Home", end: true },
    { to: "/workspace", label: "Workspace" },
    { to: "/ai-assistant", label: "AI Assistant" },
    { to: "/recommendations", label: "Recommendations" },
    { to: "/history", label: "History" },
    { to: "/documentation", label: "Documentation" },
];

function Navbar() {
    return (
        <header className="navbar">
            <Link className="logo" to="/">Cloud AI</Link>
            <nav aria-label="Main navigation">
                <ul className="nav-links">
                    {links.map(link => (
                        <li key={link.to}>
                            <NavLink to={link.to} end={link.end}>{link.label}</NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
        </header>
    );
}
export default Navbar;