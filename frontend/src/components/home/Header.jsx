
import './Home.css';

function Header() {
  return (
    <header className="home-header">

      {/* Logo */}
      <div className="header-logo">
        OTAKUHUB
      </div>

      {/* Navigation */}
      <nav className="header-nav">
        <a href="/">HOME</a>
        <a href="/shop">SHOP</a>
      </nav>

      {/* Search */}
      <div className="header-search">
        <input
          type="text"
          placeholder="Search collections..."
        />
      </div>

      {/* Header Icons */}
      <div className="header-actions">
        <button aria-label="Wishlist">♡</button>
        <button aria-label="Cart">♧</button>
        <button aria-label="Account">♙</button>
      </div>

    </header>
  );
}

export default Header;
