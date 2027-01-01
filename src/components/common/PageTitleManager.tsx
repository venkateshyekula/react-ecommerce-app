import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const DEFAULT_TITLE = "ShopEase - Online Fashion & Lifestyle Shopping";

const STATIC_ROUTE_TITLES: Record<string, string> = {
  "/": "Online Shopping for Women, Men, Kids Fashion & Lifestyle - ShopEase",
  "/shop/men":
    "Men Shopping Online - Shop for Mens Clothing & Accessories | ShopEase",
  "/shop/women":
    "Women Shopping Online - Shop for Womens Clothing & Accessories | ShopEase",
  "/shop/kids":
    "Kids Clothing - Shop for Kids Fashion & Accessories Online | ShopEase",
  "/shop/home-living":
    "Home and Living - Buy Home Decor, Furnishings & Kitchen Online | ShopEase",
  "/shop/beauty": "Personal Care & Beauty Products Online | ShopEase",
  "/shop/personal-care": "Personal Care & Beauty Products Online | ShopEase",
  "/personal-care": "Personal Care & Beauty Products Online | ShopEase",
  "/products/beauty": "Personal Care & Beauty Products Online | ShopEase",
  "/products/personal-care": "Personal Care & Beauty Products Online | ShopEase",
  "/shop/genz": "GenZ Fashion Online - Trending Styles Under Budget | ShopEase",
  "/shop/fwd-women":
    "GenZ Fashion Online - Trending Styles Under Budget | ShopEase",
  "/cart": "Shopping Bag | ShopEase",
  "/wishlist": "Wishlist | ShopEase",
  "/checkout": "Checkout | ShopEase",
  "/orders": "My Orders | ShopEase",
  "/login": "Login | ShopEase",
  "/register": "Create Account | ShopEase",
  "/profile": "My Profile | ShopEase",
  "/account": "My Account | ShopEase",
  "/help-center": "Help Center | ShopEase",
  "/contact-support": "Contact Support | ShopEase",
  "/my-support-tickets": "My Support Tickets | ShopEase",
  "/my-returns": "My Returns | ShopEase",
  "/return-request": "Return Request | ShopEase",
  "/privacy-policy": "Privacy Policy | ShopEase",
  "/terms-and-conditions": "Terms & Conditions | ShopEase",
};

const toTitleCase = (value: string): string =>
  value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

const resolveRouteTitle = (pathname: string, search: string): string => {
  const normalizedPath =
    pathname.length > 1 ? pathname.replace(/\/+$/, "").toLowerCase() : "/";

  if (STATIC_ROUTE_TITLES[normalizedPath]) {
    return STATIC_ROUTE_TITLES[normalizedPath];
  }

  if (normalizedPath === "/products") {
    const params = new URLSearchParams(search);
    const searchText = params.get("search") || params.get("searchText") || "";
    const category = params.get("category") || "";
    const gender = params.get("gender") || "";
    const brand = params.get("brand") || params.get("brands") || "";

    if (searchText.trim()) {
      return `Buy ${toTitleCase(searchText)} Online | ShopEase`;
    }
    if (brand.trim()) {
      return `${toTitleCase(brand.split(",")[0])} Store Online | ShopEase`;
    }
    if (category.trim()) {
      return `${toTitleCase(category)} Products Online | ShopEase`;
    }
    if (gender.trim()) {
      return `${toTitleCase(gender)} Fashion Online | ShopEase`;
    }
    return "All Products - Online Shopping | ShopEase";
  }

  if (normalizedPath.startsWith("/products/")) {
    return "Product Details | ShopEase";
  }

  if (normalizedPath.startsWith("/orders/")) {
    return "Order Details | ShopEase";
  }

  if (normalizedPath.startsWith("/shop/men/")) {
    return STATIC_ROUTE_TITLES["/shop/men"];
  }
  if (normalizedPath.startsWith("/shop/women/")) {
    return STATIC_ROUTE_TITLES["/shop/women"];
  }
  if (normalizedPath.startsWith("/shop/kids/")) {
    return STATIC_ROUTE_TITLES["/shop/kids"];
  }
  if (normalizedPath.startsWith("/shop/home-living/")) {
    return STATIC_ROUTE_TITLES["/shop/home-living"];
  }
  if (
    normalizedPath.startsWith("/shop/beauty/") ||
    normalizedPath.startsWith("/shop/personal-care/") ||
    normalizedPath.startsWith("/personal-care/")
  ) {
    return STATIC_ROUTE_TITLES["/shop/beauty"];
  }
  if (
    normalizedPath.startsWith("/shop/genz/") ||
    normalizedPath.startsWith("/shop/fwd-women/")
  ) {
    return STATIC_ROUTE_TITLES["/shop/genz"];
  }

  return DEFAULT_TITLE;
};

const PageTitleManager = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    document.title = resolveRouteTitle(pathname, search);
  }, [pathname, search]);

  return null;
};

export default PageTitleManager;