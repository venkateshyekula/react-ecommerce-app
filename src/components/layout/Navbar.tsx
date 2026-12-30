import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import HeaderSearchBar from "./HeaderSearchBar";
import NotificationCenter from "./NotificationCenter";

import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/useCart";
import { useWishlist } from "../../context/useWishlist";

import { HEADER_NAV_ITEMS } from "../../data/headernavdata";

import ShopEaseLogo from "../../assets/shopease.svg";
import ShoppingBagIcon from "../../assets/shopping_bag.svg";
import WishlistIcon from "../../assets/whishlist.svg";
import ProfileIcon from "../../assets/profile.svg";

import "./header.css";

const Navbar = () => {
  const { isAuthenticated, currentUser, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const navigate = useNavigate();
  const location = useLocation();

  const profileRef = useRef<HTMLDivElement | null>(null);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [openDesktopMenuId, setOpenDesktopMenuId] = useState<string | null>(
    null,
  );

  /* Close menus on route change */
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileOpen(false);
    setOpenDesktopMenuId(null);
  }, [location.pathname, location.search]);

  /* Close profile dropdown on outside click or Escape */
  useEffect(() => {
    if (!isProfileOpen) return;

    const handleOutsideClick = (event: globalThis.MouseEvent): void => {
      if (!profileRef.current?.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    const handleEscape = (event: globalThis.KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isProfileOpen]);

  /* Lock body scroll when mobile drawer is open */
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: globalThis.KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMobileMenuOpen]);

  const closeAllMenus = (): void => {
    setIsMobileMenuOpen(false);
    setIsProfileOpen(false);
    setOpenDesktopMenuId(null);
  };

  const handleLogout = (): void => {
    logout();
    closeAllMenus();
    navigate("/login");
  };

  const handleMobileBackdropClick = (
    event: MouseEvent<HTMLDivElement>,
  ): void => {
    if (event.target === event.currentTarget) {
      setIsMobileMenuOpen(false);
    }
  };

  const userRole = currentUser?.role;

  const isAdmin = userRole === "ADMIN";
  const isCustomer = userRole === "CUSTOMER";
  const isSeller = userRole === "SELLER";
  const isSupport = userRole === "SUPPORT";
  const isPickupAgent = userRole === "PICKUP_AGENT";
  const isDeliveryAgent = userRole === "DELIVERY_AGENT";
  const isLogisticsAgent = userRole === "LOGISTICS_AGENT";
  const isWarehouseAgent = userRole === "WAREHOUSE_AGENT";

  const canUseShoppingFeatures = !isAuthenticated || isCustomer || isAdmin;
  const canSeeWishlist = !isAuthenticated || isCustomer || isAdmin;
  const canSeeCustomerOrders = isCustomer || isAdmin;
  const canSeeAddressBook = isCustomer || isAdmin;

  const isLoginPage = location.pathname.toLowerCase() === "/login";
  const showActionBadges = isAuthenticated && !isLoginPage;

  const hasOperationalRole =
    isAdmin ||
    isSeller ||
    isSupport ||
    isPickupAgent ||
    isDeliveryAgent ||
    isLogisticsAgent ||
    isWarehouseAgent;

  const currentFullPath = location.pathname + location.search;

  return (
    <>
      <header className="desktop-container" id="desktop-header-cnt">
        <div className="desktop-bound">
          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            className="desktop-mobileToggle"
            aria-label="Open navigation menu"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M3 5H17M3 10H17M3 15H17"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Logo */}
          <div className="desktop-logoContainer">
            <Link
              to="/home"
              className="desktop-logo"
              onClick={closeAllMenus}
              aria-label="Go to ShopEase home"
            >
              <img src={ShopEaseLogo} alt="ShopEase Logo" />
            </Link>
          </div>

          {/* Primary Navigation with 5-Column Mega-Menus */}
          <nav className="desktop-navbar" aria-label="Main categories">
            <div className="desktop-navLinks">
              {HEADER_NAV_ITEMS.map((item) => {
                const isActive =
                  currentFullPath === item.path && openDesktopMenuId === null;
                const isOpen = openDesktopMenuId === item.id;
                const accentStyle = {
                  "--nav-accent": item.color,
                } as CSSProperties;

                return (
                  <div className="desktop-navContent" key={item.id}>
                    <div
                      className={`desktop-navLink ${
                        isOpen ? "desktop-navLink--open" : ""
                      }`.trim()}
                      style={accentStyle}
                      onMouseEnter={() => setOpenDesktopMenuId(item.id)}
                      onMouseLeave={() => setOpenDesktopMenuId(null)}
                    >
                      <Link
                        to={item.path}
                        className={`desktop-main ${
                          isActive ? "desktop-main--active" : ""
                        }`.trim()}
                        data-group={item.id}
                        data-color={item.color}
                        onClick={closeAllMenus}
                      >
                        <span>{item.label}</span>
                        {item.badge ? (
                          <span className="desktop-newNavLink">
                            <sup>{item.badge}</sup>
                          </span>
                        ) : null}
                      </Link>

                      {/* Mega-Menu / Studio Dropdown Backdrop */}
                      <div className="desktop-backdropStyle">
                        {item.isStudio ? (
                          <div className="desktop-newPaneContent">
                            <div className="desktop-studioBadgeRow">
                              <span className="desktop-studioTitle">
                                ShopEase Studio
                              </span>
                              <span className="desktop-studioTag">New</span>
                            </div>
                            <span className="desktop-YourDailyInspiration">
                              Your daily inspiration for everything fashion
                            </span>
                            <div className="desktop-studioNavBanner">
                              <div className="desktop-studioTile">
                                Trending Looks
                              </div>
                              <div className="desktop-studioTile">
                                Style Guides
                              </div>
                              <div className="desktop-studioTile">
                                Creator Picks
                              </div>
                            </div>
                            <Link
                              className="desktop-exploreStudioBtn"
                              to={item.path}
                              onClick={closeAllMenus}
                            >
                              <span>EXPLORE STUDIO</span>
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 12 12"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                aria-hidden="true"
                              >
                                <path
                                  d="M4.5 2.5L8 6L4.5 9.5"
                                  stroke="currentColor"
                                  strokeWidth="1.6"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </Link>
                          </div>
                        ) : (
                          <div className="desktop-paneContent">
                            <ul
                              className="desktop-categoryContainer"
                              data-group={item.id}
                            >
                              {(item.columns ?? []).map((column) => (
                                <li
                                  key={column.id}
                                  className={
                                    column.isEven
                                      ? "desktop-evenColumnContent"
                                      : "desktop-oddColumnContent"
                                  }
                                >
                                  <ul className="desktop-navBlock">
                                    {column.sections.map((section) => (
                                      <li key={section.title}>
                                        <Link
                                          to={section.titlePath}
                                          className="desktop-categoryName"
                                          onClick={closeAllMenus}
                                        >
                                          {section.title}
                                        </Link>

                                        {section.links?.map((link) => (
                                          <Link
                                            key={`${section.title}-${link.label}`}
                                            to={link.path}
                                            className="desktop-categoryLink"
                                            onClick={closeAllMenus}
                                          >
                                            {link.label}
                                          </Link>
                                        ))}

                                        {section.showDividerAfter ? (
                                          <div className="desktop-hrLine" />
                                        ) : null}
                                      </li>
                                    ))}
                                  </ul>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </nav>

          {/* Search Bar */}
          <div className="desktop-query">
            <HeaderSearchBar />
          </div>

          {/* Notification Center (Authenticated Users) */}
          {isAuthenticated ? (
            <div className="desktop-notificationSlot">
              <NotificationCenter />
            </div>
          ) : null}

          {/* Right User Actions (Profile, Wishlist, Bag) */}
          <div className="desktop-actions">
            {/* Profile Dropdown */}
            <div
              ref={profileRef}
              className={`desktop-user ${
                isProfileOpen ? "desktop-user--open" : ""
              }`.trim()}
              onMouseEnter={() => setIsProfileOpen(true)}
              onMouseLeave={() => setIsProfileOpen(false)}
            >
              <button
                type="button"
                className="desktop-userIconsContainer"
                aria-haspopup="menu"
                aria-expanded={isProfileOpen}
                aria-label="Profile"
                onClick={() => setIsProfileOpen((prev) => !prev)}
              >
                <img
                  src={ProfileIcon}
                  alt=""
                  width="20"
                  height="20"
                  className="desktop-actionIcon"
                />
                <span className="desktop-userTitle">Profile</span>
              </button>

              <div
                className={`desktop-userActions ${
                  canUseShoppingFeatures
                    ? ""
                    : "desktop-userActions--right-aligned"
                }`}
                role="menu"
              >
                <div className="desktop-userActionsArrow" />

                {isAuthenticated ? (
                  <>
                    <div className="desktop-contentInfo">
                      <div className="desktop-infoTitle">
                        Hello {currentUser?.name || "User"}
                      </div>
                      <div className="desktop-infoEmail">
                        {currentUser?.email}
                      </div>
                      {userRole ? (
                        <span className="desktop-roleBadge">{userRole}</span>
                      ) : null}
                    </div>

                    {hasOperationalRole ? (
                      <div className="desktop-getInLinks">
                        {isAdmin ? (
                          <Link
                            to="/admin/dashboard"
                            className="desktop-info"
                            onClick={closeAllMenus}
                          >
                            Admin Dashboard
                          </Link>
                        ) : null}
                        {isSeller ? (
                          <Link
                            to="/seller/dashboard"
                            className="desktop-info"
                            onClick={closeAllMenus}
                          >
                            Seller Dashboard
                          </Link>
                        ) : null}
                        {isSupport ? (
                          <Link
                            to="/support/dashboard"
                            className="desktop-info"
                            onClick={closeAllMenus}
                          >
                            Support Dashboard
                          </Link>
                        ) : null}
                        {isPickupAgent ? (
                          <>
                            <Link
                              to="/pickup-agent/dashboard"
                              className="desktop-info"
                              onClick={closeAllMenus}
                            >
                              Pickup Agent Dashboard
                            </Link>
                            <Link
                              to="/pickup-agent/returns"
                              className="desktop-info"
                              onClick={closeAllMenus}
                            >
                              My Return Pickups
                            </Link>
                          </>
                        ) : null}
                        {isDeliveryAgent || isLogisticsAgent ? (
                          <Link
                            to="/agent/dashboard"
                            className="desktop-info"
                            onClick={closeAllMenus}
                          >
                            Agent Dashboard
                          </Link>
                        ) : null}
                        {isWarehouseAgent ? (
                          <Link
                            to="/support/returns/qc"
                            className="desktop-info"
                            onClick={closeAllMenus}
                          >
                            Warehouse QC Dashboard
                          </Link>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="desktop-getInLinks">
                      <Link
                        to="/profile"
                        className="desktop-info"
                        onClick={closeAllMenus}
                      >
                        My Profile
                      </Link>
                      {canSeeAddressBook ? (
                        <Link
                          to="/addresses"
                          className="desktop-info"
                          onClick={closeAllMenus}
                        >
                          Saved Addresses
                        </Link>
                      ) : null}
                      {canSeeCustomerOrders ? (
                        <>
                          <Link
                            to="/orders"
                            className="desktop-info"
                            onClick={closeAllMenus}
                          >
                            Orders
                          </Link>
                          <Link
                            to="/wishlist"
                            className="desktop-info"
                            onClick={closeAllMenus}
                          >
                            Wishlist
                          </Link>
                          <Link
                            to="/my-returns"
                            className="desktop-info"
                            onClick={closeAllMenus}
                          >
                            Returns
                          </Link>
                          <Link
                            to="/support-tickets"
                            className="desktop-info"
                            onClick={closeAllMenus}
                          >
                            My Tickets
                          </Link>
                        </>
                      ) : null}
                    </div>

                    {canSeeCustomerOrders ? (
                      <div className="desktop-getInLinks">
                        <Link
                          to="/wallet"
                          className="desktop-info"
                          onClick={closeAllMenus}
                        >
                          My Wallet
                        </Link>
                        <Link
                          to="/coupon-history"
                          className="desktop-info"
                          onClick={closeAllMenus}
                        >
                          Coupons
                        </Link>
                        <Link
                          to="/rewards"
                          className="desktop-info"
                          onClick={closeAllMenus}
                        >
                          Rewards
                        </Link>
                        <Link
                          to="/savings"
                          className="desktop-info"
                          onClick={closeAllMenus}
                        >
                          Savings
                        </Link>
                        <Link
                          to="/recommended"
                          className="desktop-info"
                          onClick={closeAllMenus}
                        >
                          Recommended
                        </Link>
                      </div>
                    ) : null}

                    <div className="desktop-getInLinks">
                      <button
                        type="button"
                        className="desktop-info desktop-info--danger"
                        onClick={handleLogout}
                      >
                        Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="desktop-contentInfo">
                      <div className="desktop-infoTitle">Welcome</div>
                      <div className="desktop-infoEmail">
                        To access account and manage orders
                      </div>
                    </div>

                    <div className="desktop-getUserInLinks">
                      <Link
                        to="/login"
                        className="desktop-linkButton"
                        onClick={closeAllMenus}
                      >
                        LOGIN / SIGNUP
                      </Link>
                    </div>

                    <div className="desktop-getInLinks">
                      <Link
                        to="/orders"
                        className="desktop-info"
                        onClick={closeAllMenus}
                      >
                        Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        className="desktop-info"
                        onClick={closeAllMenus}
                      >
                        Wishlist
                      </Link>
                      <Link
                        to="/contact-support"
                        className="desktop-info"
                        onClick={closeAllMenus}
                      >
                        Contact Us
                      </Link>
                      <Link
                        to="/rewards"
                        className="desktop-info"
                        onClick={closeAllMenus}
                      >
                        <div className="desktop-infoSection">
                          <span>ShopEase Insider</span>
                          <span className="desktop-superscriptTag">New</span>
                        </div>
                      </Link>
                    </div>

                    <div className="desktop-getInLinks">
                      <Link
                        to="/coupon-history"
                        className="desktop-info"
                        onClick={closeAllMenus}
                      >
                        Coupons
                      </Link>
                      <Link
                        to="/addresses"
                        className="desktop-info"
                        onClick={closeAllMenus}
                      >
                        Saved Addresses
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Wishlist */}
            {canSeeWishlist ? (
              <NavLink
                to="/wishlist"
                className={({ isActive }) =>
                  `desktop-wishlist ${
                    isActive ? "desktop-action--active" : ""
                  }`.trim()
                }
                onClick={closeAllMenus}
                aria-label="Wishlist"
              >
                <img
                  src={WishlistIcon}
                  alt=""
                  width="20"
                  height="20"
                  className="desktop-actionIcon"
                />
                {showActionBadges && wishlistCount > 0 ? (
                  <span className="desktop-badge">{wishlistCount}</span>
                ) : null}
                <span className="desktop-userTitle">Wishlist</span>
              </NavLink>
            ) : null}

            {/* Shopping Bag */}
            {canUseShoppingFeatures ? (
              <NavLink
                to="/cart"
                className={({ isActive }) =>
                  `desktop-cart ${
                    isActive ? "desktop-action--active" : ""
                  }`.trim()
                }
                onClick={closeAllMenus}
                aria-label="Shopping bag"
              >
                <img
                  src={ShoppingBagIcon}
                  alt=""
                  width="20"
                  height="20"
                  className="desktop-actionIcon"
                />
                {showActionBadges && cartCount > 0 ? (
                  <span className="desktop-badge">{cartCount}</span>
                ) : null}
                <span className="desktop-userTitle">Bag</span>
              </NavLink>
            ) : null}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen ? (
        <div
          className="mobile-nav-overlay"
          role="presentation"
          onMouseDown={handleMobileBackdropClick}
        >
          <aside
            className="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className="mobile-nav-header">
              <Link to="/home" onClick={closeAllMenus}>
                <img src={ShopEaseLogo} alt="ShopEase Logo" height="28" />
              </Link>
              <button
                type="button"
                className="mobile-nav-close"
                aria-label="Close navigation menu"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="mobile-nav-search">
              <HeaderSearchBar />
            </div>

            <ul className="mobile-nav-list">
              {HEADER_NAV_ITEMS.map((item) => {
                const isExpanded = expandedMobileId === item.id;
                const hasColumns = Boolean(item.columns?.length);

                return (
                  <li key={item.id}>
                    <div className="mobile-nav-row">
                      <Link
                        to={item.path}
                        className="mobile-nav-link"
                        onClick={closeAllMenus}
                      >
                        <span>{item.label}</span>
                        {item.badge ? (
                          <span className="desktop-superscriptTag">
                            {item.badge}
                          </span>
                        ) : null}
                      </Link>

                      {hasColumns ? (
                        <button
                          type="button"
                          className="mobile-nav-expand"
                          aria-expanded={isExpanded}
                          aria-label={`Toggle ${item.label} categories`}
                          onClick={() =>
                            setExpandedMobileId((prev) =>
                              prev === item.id ? null : item.id,
                            )
                          }
                        >
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            style={{
                              transform: isExpanded
                                ? "rotate(180deg)"
                                : "rotate(0deg)",
                              transition: "transform 0.15s ease",
                            }}
                          >
                            <path
                              d="M2.5 4.5L6 8L9.5 4.5"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      ) : null}
                    </div>

                    {hasColumns && isExpanded ? (
                      <div className="mobile-nav-submenu">
                        {item.columns?.map((column) =>
                          column.sections.map((section) => (
                            <div key={section.title}>
                              <Link
                                to={section.titlePath}
                                className="mobile-nav-subTitle"
                                style={{ color: item.color }}
                                onClick={closeAllMenus}
                              >
                                {section.title}
                              </Link>
                              {section.links?.map((link) => (
                                <Link
                                  key={`${section.title}-${link.label}`}
                                  to={link.path}
                                  className="mobile-nav-subLink"
                                  onClick={closeAllMenus}
                                >
                                  {link.label}
                                </Link>
                              ))}
                            </div>
                          )),
                        )}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      ) : null}
    </>
  );
};

export default Navbar;