import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import CheckoutDeliveryPromise from "../components/checkout/CheckoutDeliveryPromise";
import CheckoutRewardRedemption from "../components/checkout/CheckoutRewardRedemption";
import CheckoutWalletRedemption from "../components/checkout/CheckoutWalletRedemption";
import AddressFormModal from "../components/profile/AddressFormModal";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { useWishlist } from "../context/useWishlist";
import { useCustomToast } from "../context/useCustomToast";
import { addressService } from "../services/addressService";
import { checkoutOrderCreationService } from "../services/checkoutOrderCreationService";
import { checkoutPaymentSessionService } from "../services/checkoutPaymentSessionService";
import { couponRedemptionService } from "../services/couponRedemptionService";
import { couponService } from "../services/couponService";
import { deliveryService } from "../services/deliveryService";
import { deliverySlaService } from "../services/deliverySlaService";
import { paymentGatewayService } from "../services/paymentGatewayService";
import { productService } from "../services/productService";
import { rewardService } from "../services/rewardService";
import { sellerFulfillmentService } from "../services/sellerFulfillmentService";
import { walletService } from "../services/walletService";
import { warehouseService } from "../services/warehouseService";
import type { CreateAddressPayload, SavedAddress } from "../types/address";
import type { CheckoutPaymentSnapshot } from "../types/checkoutPayment";
import type { AppliedCoupon, Coupon } from "../types/coupon";
import type {
  DeliveryPromiseSnapshot,
  DeliverySlaRule,
  DeliveryZone,
  SellerFulfillmentMapping,
  Warehouse,
} from "../types/delivery";
import type {
  CreateOrderPayload,
  PaymentMethod,
  RewardRedemptionSnapshot,
  WalletRedemptionSnapshot,
} from "../types/order";
import type { Product } from "../types/product";
import type { RewardRule, RewardTransaction } from "../types/rewards";
import type { WalletTransaction } from "../types/wallet";
import {
  calculateCouponDiscount,
  validateCouponForCart,
} from "../utils/couponUtils";
import { validateCouponRedemptionLimits } from "../utils/couponRedemptionUtils";
import { formatCurrency, getDiscountedPrice } from "../utils/currencyFormatter";
import { buildDeliveryPromiseSnapshot } from "../utils/deliveryEstimate";
import { generateCheckoutReferenceId } from "../utils/checkoutPaymentSessionUtils";
import {
  generateOrderId,
  getInitialTrackingEvents,
  getInitialTrackingSteps,
} from "../utils/orderUtils";
import { calculateRewardRedemption } from "../utils/rewardRedemption";
import { getRewardBalance } from "../utils/rewardUtils";
import { calculateWalletRedemption } from "../utils/walletRedemption";
import { calculatePlatformFee } from "../utils/platformFee";
import ShopEaseLogo from "../assets/shopease.svg";
import paymentMethodsImg from "../assets/payment-method.svg";
import "./CheckOutPage.css";

type CheckoutStep = "BAG" | "ADDRESS" | "PAYMENT";

interface OfferSlide {
  id: string;
  heading: string;
  message: string;
  badgeText?: string;
}

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const ShieldCheckIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12 2L4 5v6.1c0 5 3.4 9.7 8 10.9 4.6-1.2 8-5.9 8-10.9V5l-8-3zm-1.2 13.6l-3.2-3.2 1.4-1.4 1.8 1.8 4.4-4.4 1.4 1.4-5.8 5.8z" />
  </svg>
);

const BadgeCheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <polyline points="8.5 12.2 11 14.7 15.8 9.6" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const CheckIcon = ({ size = 11 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const CloseIcon = ({ size = 14 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ReturnIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="9 14 4 9 9 4" />
    <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
  </svg>
);

const BookmarkIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
  </svg>
);

const TagIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
    <circle cx="8" cy="8" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

const DONATION_OPTIONS = [10, 20, 50, 100];

const DEFAULT_OFFERS: OfferSlide[] = [
  {
    id: "offer-0",
    heading: "7.5% Assured Cashback*",
    message: "On a minimum spend of ₹100 with co-branded credit cards. T&C",
    badgeText: "CB",
  },
  {
    id: "offer-1",
    heading: "10% Instant Discount",
    message: "On IDFC FIRST SWYP Credit Card on min spend of ₹850.",
    badgeText: "10%",
  },
  {
    id: "offer-2",
    heading: "Upto ₹300 Cashback",
    message: "On Paytm Payments App on a minimum spend of ₹300.",
    badgeText: "UPI",
  },
  {
    id: "offer-3",
    heading: "Flat ₹50 Cashback",
    message: "On BHIM Payments App on a minimum spend of ₹300.",
    badgeText: "BHIM",
  },
  {
    id: "offer-4",
    heading: "Up to ₹500 Cashback",
    message: "On Mobikwik Wallet transaction on a min spend of ₹1,500.",
    badgeText: "MBK",
  },
  {
    id: "offer-5",
    heading: "10% Instant Discount",
    message: "On Federal Bank Credit / Debit Cards & EMI on min spend of ₹3,500.",
    badgeText: "FB",
  },
  {
    id: "offer-6",
    heading: "10% Instant Discount",
    message: "On Canara Bank Credit Card on min spend of ₹3,500.",
    badgeText: "CB",
  },
];

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    cartItems,
    addToCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  } = useCart();
  const { addToWishlist } = useWishlist();
  const { showToast } = useCustomToast();
  const showPersistentToast = showToast;

  const offersScrollRef = useRef<HTMLDivElement | null>(null);

  const [activeStep, setActiveStep] = useState<CheckoutStep>("BAG");

  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(
    () => new Set(cartItems.map((item) => item.cartItemId)),
  );

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [products, setProducts] = useState<Product[]>([]);
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [slaRules, setSlaRules] = useState<DeliverySlaRule[]>([]);
  const [sellerMappings, setSellerMappings] = useState<
    SellerFulfillmentMapping[]
  >([]);

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [walletTransactions, setWalletTransactions] = useState<
    WalletTransaction[]
  >([]);
  const [rewardTransactions, setRewardTransactions] = useState<
    RewardTransaction[]
  >([]);
  const [activeRewardRule, setActiveRewardRule] = useState<
    RewardRule | undefined
  >(undefined);

  const [showAddressPicker, setShowAddressPicker] = useState<boolean>(false);
  const [showAddAddressModal, setShowAddAddressModal] =
    useState<boolean>(false);
  const [showCouponModal, setShowCouponModal] = useState<boolean>(false);
  const [showDonationInfo, setShowDonationInfo] = useState<boolean>(false);
  const [activeOfferIndex, setActiveOfferIndex] = useState<number>(0);

  const [couponInput, setCouponInput] = useState<string>("");
  const [couponError, setCouponError] = useState<string>("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
    null,
  );
  const [donationEnabled, setDonationEnabled] = useState<boolean>(false);
  const [donationAmount, setDonationAmount] = useState<number>(0);
  const [appliedRewardPoints, setAppliedRewardPoints] = useState<number>(0);
  const [appliedWalletAmount, setAppliedWalletAmount] = useState<number>(0);

  const [selectedFillerCategory, setSelectedFillerCategory] =
    useState<string>("All");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [upiId, setUpiId] = useState<string>("");
  const [cardNumber, setCardNumber] = useState<string>("");
  const [cardHolderName, setCardHolderName] = useState<string>("");
  const [cardExpiry, setCardExpiry] = useState<string>("");
  const [cardCvv, setCardCvv] = useState<string>("");
  const [paymentError, setPaymentError] = useState<string>("");
  const [isPlacingOrder, setIsPlacingOrder] = useState<boolean>(false);

  // Close address picker / coupon modal on Escape
  useEffect(() => {
    if (!showAddressPicker && !showCouponModal) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowAddressPicker(false);
        setShowCouponModal(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showAddressPicker, showCouponModal]);

  useEffect(() => {
    setSelectedItemIds((prev) => {
      const next = new Set<string>();
      cartItems.forEach((item) => {
        if (prev.size === 0 || prev.has(item.cartItemId)) {
          next.add(item.cartItemId);
        }
      });
      if (next.size === 0 && cartItems.length > 0 && prev.size === 0) {
        cartItems.forEach((item) => next.add(item.cartItemId));
      }
      return next;
    });
  }, [cartItems]);

  const loadCheckoutData = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      const [
        productList,
        zoneList,
        warehouseList,
        slaRuleList,
        mappingList,
        couponList,
        rewardRuleList,
        addressList,
        walletList,
        rewardList,
      ] = await Promise.all([
        productService.getProducts().catch(() => [] as Product[]),
        deliveryService.getZones().catch(() => [] as DeliveryZone[]),
        warehouseService.getWarehouses().catch(() => [] as Warehouse[]),
        deliverySlaService.getRules().catch(() => [] as DeliverySlaRule[]),
        sellerFulfillmentService
          .getMappings()
          .catch(() => [] as SellerFulfillmentMapping[]),
        couponService.getCoupons().catch(() => [] as Coupon[]),
        rewardService.getRules().catch(() => [] as RewardRule[]),
        currentUser
          ? addressService
              .getAddressesByUserId(currentUser.id)
              .catch(() => [] as SavedAddress[])
          : Promise.resolve([] as SavedAddress[]),
        currentUser
          ? walletService
              .getTransactionsByUserId(currentUser.id)
              .catch(() => [] as WalletTransaction[])
          : Promise.resolve([] as WalletTransaction[]),
        currentUser
          ? rewardService
              .getTransactionsByUserId(currentUser.id)
              .catch(() => [] as RewardTransaction[])
          : Promise.resolve([] as RewardTransaction[]),
      ]);

      setProducts(productList);
      setZones(zoneList);
      setWarehouses(warehouseList);
      setSlaRules(slaRuleList);
      setSellerMappings(mappingList);
      setCoupons(couponList.filter((c) => c.isActive));
      setActiveRewardRule(rewardService.getActiveRule(rewardRuleList));
      setAddresses(addressList);
      setWalletTransactions(walletList);
      setRewardTransactions(rewardList);

      const defaultAddr =
        addressList.find((addr) => addr.isDefault) ?? addressList[0];
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr.id);
      }
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadCheckoutData();
  }, [loadCheckoutData]);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const selectedAddress = useMemo<SavedAddress | null>(() => {
    if (!addresses.length) return null;
    return (
      addresses.find((a) => a.id === selectedAddressId) ??
      addresses.find((a) => a.isDefault) ??
      addresses[0]
    );
  }, [addresses, selectedAddressId]);

  const selectedCartItems = useMemo(() => {
    return cartItems.filter((item) => selectedItemIds.has(item.cartItemId));
  }, [cartItems, selectedItemIds]);

  const allSelected =
    cartItems.length > 0 && selectedCartItems.length === cartItems.length;

  const deliveryPromise = useMemo<DeliveryPromiseSnapshot | null>(() => {
    const pincode = selectedAddress?.pincode?.trim() ?? "";
    const firstCartItem = selectedCartItems[0] ?? cartItems[0];

    if (
      !pincode ||
      !firstCartItem ||
      !firstCartItem.category ||
      zones.length === 0 ||
      warehouses.length === 0
    ) {
      return null;
    }

    return buildDeliveryPromiseSnapshot({
      pincode,
      product: {
        category: firstCartItem.category,
        sellerId: firstCartItem.sellerId,
        sellerName: firstCartItem.sellerName,
      },
      zones,
      warehouses,
      slaRules,
      sellerMappings,
    });
  }, [
    selectedAddress,
    selectedCartItems,
    cartItems,
    zones,
    warehouses,
    slaRules,
    sellerMappings,
  ]);

  const priceSummary = useMemo(() => {
    let totalMrp = 0;
    let discountOnMrp = 0;

    selectedCartItems.forEach((item) => {
      const product = productMap.get(item.productId);
      const mrp = product?.price ?? item.price;
      const discountPercent = product?.discount ?? 0;
      const sellingPrice =
        discountPercent > 0 ? getDiscountedPrice(mrp, discountPercent) : mrp;

      totalMrp += mrp * item.quantity;
      discountOnMrp += Math.max(0, mrp - sellingPrice) * item.quantity;
    });

    const afterMrpDiscount = Math.max(0, totalMrp - discountOnMrp);
    const couponDiscount = appliedCoupon
      ? Math.min(
          calculateCouponDiscount(appliedCoupon.coupon, afterMrpDiscount),
          afterMrpDiscount,
        )
      : 0;
    const afterCoupon = Math.max(0, afterMrpDiscount - couponDiscount);
    const itemCount = selectedCartItems.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );
    const platformFee = calculatePlatformFee({
      subtotal: afterCoupon,
      itemCount,
      paymentMethod,
      freeDelivery: deliveryPromise?.freeDelivery,
    });
    const donation =
      donationEnabled && donationAmount > 0 ? donationAmount : 0;

    const grossPayable = afterCoupon + platformFee + donation;
    const availableRewardPoints = getRewardBalance(rewardTransactions);
    const rewardCalc = calculateRewardRedemption(
      availableRewardPoints,
      grossPayable,
      appliedRewardPoints,
      activeRewardRule,
    );
    const rewardDiscount = rewardCalc.rewardDiscountAmount;
    const payableAfterRewards = rewardCalc.payableAmountAfterRewards;

    const walletBalance = walletTransactions.reduce((balance, tx) => {
      return tx.type === "CREDIT" ? balance + tx.amount : balance - tx.amount;
    }, 0);
    const walletCalc = calculateWalletRedemption(
      walletBalance,
      payableAfterRewards,
      appliedWalletAmount,
    );
    const walletUsed = walletCalc.walletAmountUsed;
    const totalAmount = walletCalc.payableAmount;

    return {
      totalMrp,
      discountOnMrp,
      afterMrpDiscount,
      couponDiscount,
      platformFee,
      donation,
      rewardDiscount,
      payableAfterRewards,
      walletUsed,
      totalAmount,
    };
  }, [
    selectedCartItems,
    productMap,
    appliedCoupon,
    donationEnabled,
    donationAmount,
    activeRewardRule,
    appliedRewardPoints,
    appliedWalletAmount,
    rewardTransactions,
    walletTransactions,
    paymentMethod,
    deliveryPromise,
  ]);

  const fillerCategories = useMemo(() => {
    const categories = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean)),
    );
    return ["All", ...categories];
  }, [products]);

  const fillerProducts = useMemo(() => {
    const inCartIds = new Set(cartItems.map((i) => i.productId));
    return products
      .filter((p) => p.stock > 0 && !inCartIds.has(p.id))
      .filter(
        (p) =>
          selectedFillerCategory === "All" ||
          p.category === selectedFillerCategory,
      )
      .slice(0, 12);
  }, [products, cartItems, selectedFillerCategory]);

  const toggleItemSelection = (cartItemId: string): void => {
    setSelectedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(cartItemId)) {
        next.delete(cartItemId);
      } else {
        next.add(cartItemId);
      }
      return next;
    });
  };

  const toggleSelectAll = (): void => {
    if (allSelected) {
      setSelectedItemIds(new Set());
    } else {
      setSelectedItemIds(new Set(cartItems.map((i) => i.cartItemId)));
    }
  };

  const handleBulkRemove = (): void => {
    if (selectedCartItems.length === 0) return;
    selectedCartItems.forEach((item) => removeFromCart(item.cartItemId));
    setSelectedItemIds(new Set());
    showToast("Items removed", "Selected items removed from bag.", "info");
  };

  const handleBulkMoveToWishlist = (): void => {
    if (selectedCartItems.length === 0) return;
    selectedCartItems.forEach((item) => {
      const fullProduct = productMap.get(item.productId);
      if (fullProduct) {
        addToWishlist(fullProduct);
      }
      removeFromCart(item.cartItemId);
    });
    setSelectedItemIds(new Set());
    showToast(
      "Moved to wishlist",
      "Selected items were moved to your wishlist.",
      "success",
    );
  };

  const scrollOffers = (direction: "left" | "right"): void => {
    const nextIndex =
      direction === "right"
        ? (activeOfferIndex + 1) % DEFAULT_OFFERS.length
        : (activeOfferIndex - 1 + DEFAULT_OFFERS.length) %
          DEFAULT_OFFERS.length;

    setActiveOfferIndex(nextIndex);
    if (offersScrollRef.current) {
      offersScrollRef.current.scrollBy({
        left: direction === "right" ? 300 : -300,
        behavior: "smooth",
      });
    }
  };

  const applyCouponCode = async (codeRaw: string): Promise<void> => {
    const code = codeRaw.trim().toUpperCase();
    setCouponError("");
    if (!code) {
      setCouponError("Please enter a coupon code.");
      return;
    }

    try {
      const found =
        (await couponService.getCouponByCode(code)) ??
        coupons.find((c) => c.code.toUpperCase() === code) ??
        null;

      const validationResult = validateCouponForCart(
        found,
        priceSummary.afterMrpDiscount,
      );
      if (!validationResult.isValid || !found) {
        setCouponError(validationResult.message);
        return;
      }

      if (!currentUser) {
        setCouponError("Please login to use coupons.");
        return;
      }

      const [couponRedemptions, userCouponRedemptions] = await Promise.all([
        couponRedemptionService.getRedemptionsByCouponCode(found.code),
        couponRedemptionService.getRedemptionsByCouponCodeAndUserId(
          found.code,
          currentUser.id,
        ),
      ]);

      const usageValidation = validateCouponRedemptionLimits({
        coupon: found,
        couponRedemptions,
        userCouponRedemptions,
      });

      if (!usageValidation.isValid) {
        setCouponError(usageValidation.message);
        return;
      }

      const discountAmount = calculateCouponDiscount(
        found,
        priceSummary.afterMrpDiscount,
      );

      setAppliedCoupon({ coupon: found, discountAmount });
      setCouponInput(found.code);
      setAppliedRewardPoints(0);
      setAppliedWalletAmount(0);
      setShowCouponModal(false);
      showToast(
        "Coupon applied",
        `${found.code} saved you ${formatCurrency(discountAmount)}.`,
        "success",
      );
    } catch {
      setCouponError(
        "Unable to apply coupon. Please make sure JSON Server is running.",
      );
    }
  };

  const handleRemoveCoupon = (): void => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  };

  const handleSelectDonation = (amount: number): void => {
    if (donationEnabled && donationAmount === amount) {
      setDonationEnabled(false);
      setDonationAmount(0);
      return;
    }
    setDonationEnabled(true);
    setDonationAmount(amount);
  };

  const handleCreateAddress = async (
    values: Omit<CreateAddressPayload, "userId">,
  ): Promise<void> => {
    if (!currentUser) return;
    if (values.isDefault) {
      await addressService.clearDefaultAddressForUser(currentUser.id);
    }
    const created = await addressService.createAddress({
      userId: currentUser.id,
      ...values,
    });
    setAddresses((prev) => [created, ...prev]);
    setSelectedAddressId(created.id);
    setShowAddAddressModal(false);
    setShowAddressPicker(false);
    showToast("Address saved", "Delivery address updated.", "success");
  };

  const handleAddFillerToBag = (product: Product): void => {
    const defaultSize =
      product.sizeOptions && product.sizeOptions.length > 0
        ? typeof product.sizeOptions[0] === "string"
          ? product.sizeOptions[0]
          : product.sizeOptions[0].size
        : undefined;
    addToCart(product, defaultSize);
    showToast("Added to bag", `${product.name} added to your bag.`, "success");
  };

  const handlePrimaryAction = (): void => {
    if (selectedCartItems.length === 0) {
      showToast(
        "No items selected",
        "Select at least one item in your bag to proceed.",
        "warning",
      );
      return;
    }

    if (activeStep === "BAG") {
      setActiveStep("ADDRESS");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (activeStep === "ADDRESS") {
      if (!selectedAddress) {
        setShowAddAddressModal(true);
        showToast(
          "Address required",
          "Please select or add a delivery address.",
          "warning",
        );
        return;
      }
      setActiveStep("PAYMENT");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    void handlePlaceOrder();
  };

  const handlePlaceOrder = async (event?: FormEvent): Promise<void> => {
    if (event) event.preventDefault();
    setPaymentError("");

    if (!currentUser) {
      navigate("/login");
      return;
    }

    if (!selectedAddress) {
      setActiveStep("ADDRESS");
      setShowAddAddressModal(true);
      return;
    }

    if (selectedCartItems.length === 0) {
      showToast("Bag empty", "Please select at least one item.", "warning");
      return;
    }

    const needsExternalPayment = priceSummary.totalAmount > 0;
    if (needsExternalPayment && paymentMethod === "UPI") {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        setPaymentError("Please enter a valid UPI ID (e.g., name@upi).");
        return;
      }
    }

    if (needsExternalPayment && paymentMethod === "Credit Card") {
      const digits = cardNumber.replace(/\D/g, "");
      if (digits.length < 16) {
        setPaymentError("Please enter a valid 16-digit card number.");
        return;
      }
      if (!cardHolderName.trim()) {
        setPaymentError("Card holder name is required.");
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setPaymentError("Use MM/YY format for expiry date.");
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        setPaymentError("Enter a valid 3 or 4 digit CVV.");
        return;
      }
    }

    try {
      setIsPlacingOrder(true);
      const orderId = generateOrderId();
      const checkoutReferenceId = generateCheckoutReferenceId();

      const rewardTransactionId =
        appliedRewardPoints > 0 ? `RWD-${Date.now()}` : undefined;
      const walletTransactionId =
        priceSummary.walletUsed > 0 ? `WAL-${Date.now()}` : undefined;

      const rewardRedemptionSnapshot: RewardRedemptionSnapshot | null =
        appliedRewardPoints > 0 && priceSummary.rewardDiscount > 0
          ? {
              rewardsApplied: true,
              pointsUsed: appliedRewardPoints,
              rewardDiscountAmount: priceSummary.rewardDiscount,
              payableAmountAfterRewards: priceSummary.payableAfterRewards,
              rewardTransactionId,
            }
          : null;

      const walletRedemptionSnapshot: WalletRedemptionSnapshot | null =
        priceSummary.walletUsed > 0
          ? {
              walletApplied: true,
              walletAmountUsed: priceSummary.walletUsed,
              payableAmount: priceSummary.totalAmount,
              walletTransactionId,
            }
          : null;

      const resolvedMethod: PaymentMethod =
        priceSummary.totalAmount === 0 ? "Wallet" : paymentMethod;

      const orderPayload: CreateOrderPayload = {
        userId: currentUser.id,
        orderId,
        orderDate: new Date().toISOString(),
        items: selectedCartItems.map((item) => {
          const product = productMap.get(item.productId);
          const unitPrice = product
            ? getDiscountedPrice(product.price, product.discount)
            : item.price;

          return {
            id: item.cartItemId,
            productId: item.productId,
            name: item.name,
            brand: item.brand,
            price: unitPrice,
            image: item.image,
            quantity: item.quantity,
            subtotal: unitPrice * item.quantity,
            selectedSize: item.selectedSize,
            category: item.category,
            sellerId: item.sellerId,
            sellerName: item.sellerName,
          };
        }),
        totalAmount: priceSummary.totalAmount,
        paymentMethod: resolvedMethod,
        deliveryAddress: {
          fullName: selectedAddress.fullName,
          mobile: selectedAddress.mobile,
          addressLine: selectedAddress.addressLine,
          city: selectedAddress.city,
          state: selectedAddress.state,
          pincode: selectedAddress.pincode,
        },
        deliveryPromise: deliveryPromise ?? undefined,
        rewardRedemption: rewardRedemptionSnapshot,
        walletRedemption: walletRedemptionSnapshot,
        orderStatus: "Order Placed",
        fulfillmentStatus: "PENDING",
        trackingSteps: getInitialTrackingSteps(),
        trackingEvents: getInitialTrackingEvents(),
        subtotalAmount: priceSummary.afterMrpDiscount,
        discountAmount: priceSummary.couponDiscount,
        deliveryFee: priceSummary.platformFee,
        couponCode: appliedCoupon?.coupon.code,
        couponId: appliedCoupon?.coupon.id,
      };

      const snapshot: CheckoutPaymentSnapshot = {
        user: {
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
        },
        orderPayload,
        subtotalAmount: priceSummary.afterMrpDiscount,
        couponDiscountAmount: priceSummary.couponDiscount,
        deliveryFee: priceSummary.platformFee,
        totalAmount: priceSummary.totalAmount,
        rewardRedemption: rewardRedemptionSnapshot,
        walletRedemption: walletRedemptionSnapshot,
        couponRedemption:
          appliedCoupon && priceSummary.couponDiscount > 0
            ? {
                couponId: appliedCoupon.coupon.id,
                couponCode: appliedCoupon.coupon.code,
                cartTotal: priceSummary.afterMrpDiscount,
                discountAmount: priceSummary.couponDiscount,
                finalOrderAmount: priceSummary.totalAmount,
              }
            : null,
        rewardTransaction:
          rewardRedemptionSnapshot && rewardTransactionId
            ? {
                transactionId: rewardTransactionId,
                pointsUsed: appliedRewardPoints,
              }
            : null,
        walletTransaction:
          walletRedemptionSnapshot && walletTransactionId
            ? {
                transactionId: walletTransactionId,
                walletAmountUsed: priceSummary.walletUsed,
              }
            : null,
      };

      if (
        resolvedMethod === "Cash on Delivery" ||
        resolvedMethod === "Wallet"
      ) {
        const result =
          await checkoutOrderCreationService.createOrderFromCheckoutSnapshot(
            snapshot,
          );
        clearCart();
        showPersistentToast(
          "Order placed",
          `Order ${result.order.orderId} confirmed!`,
          "success",
        );
        navigate(`/order-success/${result.order.orderId}`, { replace: true });
        return;
      }

      const paymentIntent = await paymentGatewayService.createPaymentIntent({
        userId: currentUser.id,
        amount: priceSummary.totalAmount,
        paymentMethod: resolvedMethod,
        checkoutReferenceId,
      });

      await checkoutPaymentSessionService.createSession({
        checkoutReferenceId,
        paymentId: paymentIntent.paymentId,
        userId: currentUser.id,
        checkoutSnapshot: snapshot,
      });

      navigate(`/payment-processing/${paymentIntent.paymentId}`, {
        replace: true,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to place order. Please try again.";
      setPaymentError(message);
      showToast("Order failed", message, "danger");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <div className="chk-layout">
        <div className="chk-loader-wrap">
          <Loader message="Loading your bag..." />
        </div>
      </div>
    );
  }

  const estimatedDeliveryLabel = deliveryPromise
    ? new Date(deliveryPromise.estimatedDeliveryDate).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        },
      )
    : "3–5 business days";

  return (
    <div className="chk-layout">
      {/* Minimal Checkout Header */}
      <header className="chk-header">
        <div className="chk-header-inner">
          <Link to="/home" className="chk-logo-link" aria-label="ShopEase Home">
            <img src={ShopEaseLogo} alt="" className="chk-brand-logo" />
          </Link>

          <ol className="chk-steps" aria-label="Checkout progress">
            <li>
              <button
                type="button"
                className={`chk-step ${activeStep === "BAG" ? "active" : "done"}`}
                onClick={() => setActiveStep("BAG")}
              >
                BAG
              </button>
            </li>
            <li className="chk-divider" aria-hidden="true" />
            <li>
              <button
                type="button"
                className={`chk-step ${
                  activeStep === "ADDRESS"
                    ? "active"
                    : activeStep === "PAYMENT"
                      ? "done"
                      : ""
                }`}
                onClick={() =>
                  selectedCartItems.length > 0 && setActiveStep("ADDRESS")
                }
              >
                ADDRESS
              </button>
            </li>
            <li className="chk-divider" aria-hidden="true" />
            <li>
              <button
                type="button"
                className={`chk-step ${activeStep === "PAYMENT" ? "active" : ""}`}
                onClick={() =>
                  selectedCartItems.length > 0 &&
                  selectedAddress &&
                  setActiveStep("PAYMENT")
                }
              >
                PAYMENT
              </button>
            </li>
          </ol>

          <div className="chk-secure">
            <ShieldCheckIcon />
            <span>100% SECURE</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="chk-main">
        {cartItems.length === 0 ? (
          <div className="chk-empty-wrap">
            <EmptyState
              iconClassName="bi bi-bag"
              title="Hey, it feels so light!"
              message="There is nothing in your bag. Let's add some items."
              action={
                <Link to="/wishlist" className="chk-outline-pink-btn">
                  ADD ITEMS FROM WISHLIST
                </Link>
              }
            />
          </div>
        ) : (
          <div className="chk-grid">
            {/* LEFT COLUMN */}
            <div className="chk-left">
              {activeStep === "BAG" ? (
                <>
                  {/* Address Strip */}
                  <div className="chk-address-strip">
                    <div>
                      {selectedAddress ? (
                        <>
                          <div className="chk-address-title">
                            Deliver to:{" "}
                            <span className="chk-highlight">
                              {selectedAddress.fullName}
                            </span>
                            <span className="chk-highlight">
                              , {selectedAddress.pincode}
                            </span>
                          </div>
                          <div className="chk-address-sub">
                            {selectedAddress.addressLine},{" "}
                            {selectedAddress.city}, {selectedAddress.state}
                          </div>
                        </>
                      ) : (
                        <div className="chk-address-title">
                          No delivery address selected
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="chk-change-btn"
                      onClick={() => setShowAddressPicker(true)}
                    >
                      {selectedAddress ? "CHANGE ADDRESS" : "ADD ADDRESS"}
                    </button>
                  </div>

                  {/* Available Offers Carousel */}
                  <section className="chk-offers-card">
                    <div className="chk-offers-head">
                      <span className="chk-icon-badge chk-icon-badge-sm">
                        <BadgeCheckIcon />
                      </span>
                      <span>Available Offers ({DEFAULT_OFFERS.length})</span>
                    </div>

                    <div className="chk-offers-carousel">
                      <button
                        type="button"
                        className="chk-carousel-arrow"
                        aria-label="Previous offer"
                        onClick={() => scrollOffers("left")}
                      >
                        <ChevronLeftIcon />
                      </button>

                      <div className="chk-offers-track" ref={offersScrollRef}>
                        {DEFAULT_OFFERS.map((offer) => (
                          <div className="chk-offer-slide" key={offer.id}>
                            <div className="chk-offer-badge">
                              {offer.badgeText}
                            </div>
                            <div className="chk-offer-copy">
                              <strong>{offer.heading}</strong>
                              <p>{offer.message}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="chk-carousel-arrow"
                        aria-label="Next offer"
                        onClick={() => scrollOffers("right")}
                      >
                        <ChevronRightIcon />
                      </button>
                    </div>

                    <div className="chk-offer-dots">
                      {DEFAULT_OFFERS.map((offer, idx) => (
                        <button
                          key={offer.id}
                          type="button"
                          className={`chk-dot ${
                            idx === activeOfferIndex ? "active" : ""
                          }`}
                          aria-label={`Go to offer ${idx + 1}`}
                          onClick={() => setActiveOfferIndex(idx)}
                        />
                      ))}
                    </div>
                  </section>

                  {/* Bulk Action Strip */}
                  <div className="chk-bulk-strip">
                    <button
                      type="button"
                      className="chk-check-btn"
                      onClick={toggleSelectAll}
                      aria-label="Select all items"
                    >
                      <span
                        className={`chk-checkbox ${
                          allSelected ? "checked" : ""
                        }`}
                      >
                        {allSelected ? <CheckIcon /> : null}
                      </span>
                      <span className="chk-bulk-text">
                        {selectedCartItems.length}/{cartItems.length} ITEMS
                        SELECTED
                      </span>
                    </button>

                    <div className="chk-bulk-actions">
                      <button
                        type="button"
                        className="chk-bulk-btn"
                        disabled={selectedCartItems.length === 0}
                        onClick={handleBulkRemove}
                      >
                        REMOVE
                      </button>
                      <span className="chk-bulk-sep" aria-hidden="true" />
                      <button
                        type="button"
                        className="chk-bulk-btn"
                        disabled={selectedCartItems.length === 0}
                        onClick={handleBulkMoveToWishlist}
                      >
                        MOVE TO WISHLIST
                      </button>
                    </div>
                  </div>

                  {/* Cart Item Cards */}
                  <div className="chk-items-list">
                    {cartItems.map((item) => {
                      const product = productMap.get(item.productId);
                      const mrp = product?.price ?? item.price;
                      const discountPercent = product?.discount ?? 0;
                      const sellingPrice =
                        discountPercent > 0
                          ? getDiscountedPrice(mrp, discountPercent)
                          : mrp;
                      const offAmount = Math.max(0, mrp - sellingPrice);
                      const isChecked = selectedItemIds.has(item.cartItemId);

                      return (
                        <article
                          className="chk-item-card"
                          key={item.cartItemId}
                        >
                          <div className="chk-item-left">
                            <button
                              type="button"
                              className="chk-item-check-wrap"
                              aria-label={`Select ${item.name}`}
                              onClick={() =>
                                toggleItemSelection(item.cartItemId)
                              }
                            >
                              <span
                                className={`chk-checkbox ${
                                  isChecked ? "checked" : ""
                                }`}
                              >
                                {isChecked ? <CheckIcon /> : null}
                              </span>
                            </button>

                            <Link
                              to={`/products/${item.productId}`}
                              className="chk-item-img-link"
                            >
                              <img
                                src={item.image}
                                alt={item.name}
                                className="chk-item-img"
                              />
                            </Link>
                          </div>

                          <div className="chk-item-right">
                            <div className="chk-item-brand">{item.brand}</div>
                            <Link
                              to={`/products/${item.productId}`}
                              className="chk-item-name"
                            >
                              {item.name}
                            </Link>
                            <div className="chk-item-seller">
                              Sold by: {item.sellerName || "ShopEase Retail"}
                            </div>

                            <div className="chk-item-controls">
                              {item.selectedSize ? (
                                <span className="chk-pill-control">
                                  Size: {item.selectedSize}
                                </span>
                              ) : null}

                              <div className="chk-qty-control">
                                <span>Qty:</span>
                                <button
                                  type="button"
                                  aria-label="Decrease quantity"
                                  disabled={item.quantity <= 1}
                                  onClick={() =>
                                    decreaseQuantity(item.cartItemId)
                                  }
                                >
                                  −
                                </button>
                                <strong>{item.quantity}</strong>
                                <button
                                  type="button"
                                  aria-label="Increase quantity"
                                  disabled={item.quantity >= item.stock}
                                  onClick={() =>
                                    increaseQuantity(item.cartItemId)
                                  }
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <div className="chk-item-price-row">
                              <span className="chk-item-selling">
                                {formatCurrency(sellingPrice * item.quantity)}
                              </span>
                              {offAmount > 0 ? (
                                <>
                                  <span className="chk-item-mrp">
                                    {formatCurrency(mrp * item.quantity)}
                                  </span>
                                  <span className="chk-item-off">
                                    {formatCurrency(offAmount * item.quantity)}{" "}
                                    OFF
                                  </span>
                                </>
                              ) : null}
                            </div>

                            <div className="chk-item-meta">
                              <span className="chk-return-info">
                                <span className="chk-icon-badge chk-icon-badge-sm">
                                  <ReturnIcon />
                                </span>
                                <strong>7 days</strong> return available
                              </span>
                              <span className="chk-delivery-info">
                                <span className="chk-icon-badge chk-icon-badge-sm chk-icon-badge-success">
                                  <CheckIcon size={12} />
                                </span>
                                Delivery by{" "}
                                <strong>{estimatedDeliveryLabel}</strong>
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="chk-item-remove"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => removeFromCart(item.cartItemId)}
                          >
                            <CloseIcon size={14} />
                          </button>
                        </article>
                      );
                    })}
                  </div>

                  {/* Add More From Wishlist */}
                  <Link to="/wishlist" className="chk-wishlist-strip">
                    <span className="chk-icon-badge chk-icon-badge-sm">
                      <BookmarkIcon />
                    </span>
                    <span>Add More From Wishlist</span>
                    <span className="chk-wishlist-arrow">
                      <ChevronRightIcon />
                    </span>
                  </Link>
                </>
              ) : null}

              {activeStep === "ADDRESS" ? (
                <section className="chk-step-panel">
                  <div className="chk-step-panel-head">
                    <h2>Select Delivery Address</h2>
                    <button
                      type="button"
                      className="chk-change-btn"
                      onClick={() => setShowAddAddressModal(true)}
                    >
                      + ADD NEW ADDRESS
                    </button>
                  </div>

                  {addresses.length === 0 ? (
                    <div>
                      <p className="chk-no-addr-text">
                        No saved addresses found. Add one to continue.
                      </p>
                      <button
                        type="button"
                        className="chk-place-order-btn chk-place-order-btn--inline"
                        onClick={() => setShowAddAddressModal(true)}
                      >
                        ADD ADDRESS
                      </button>
                    </div>
                  ) : (
                    <div className="chk-addr-list">
                      {addresses.map((addr) => {
                        const isSelected = selectedAddress?.id === addr.id;
                        return (
                          <label
                            key={addr.id}
                            className={`chk-addr-card ${
                              isSelected ? "selected" : ""
                            }`}
                          >
                            <input
                              type="radio"
                              className="chk-radio"
                              name="deliveryAddress"
                              checked={isSelected}
                              onChange={() => setSelectedAddressId(addr.id)}
                            />
                            <div className="chk-addr-body">
                              <div className="chk-addr-name-row">
                                <strong>{addr.fullName}</strong>
                                <span className="chk-addr-type">
                                  {addr.addressType}
                                </span>
                                {addr.isDefault ? (
                                  <span className="chk-addr-default">
                                    DEFAULT
                                  </span>
                                ) : null}
                              </div>
                              <p className="chk-addr-line">
                                {addr.addressLine}, {addr.city}, {addr.state} -{" "}
                                {addr.pincode}
                              </p>
                              <p className="chk-addr-mobile">
                                Mobile: <strong>{addr.mobile}</strong>
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  <div className="chk-promise-wrap">
                    <CheckoutDeliveryPromise
                      deliveryPromise={deliveryPromise}
                    />
                  </div>
                </section>
              ) : null}

              {activeStep === "PAYMENT" ? (
                <section className="chk-step-panel">
                  <div className="chk-step-panel-head">
                    <h2>Choose Payment Mode</h2>
                    <button
                      type="button"
                      className="chk-text-link-btn"
                      onClick={() => setActiveStep("ADDRESS")}
                    >
                      Edit Address
                    </button>
                  </div>

                  {paymentError ? (
                    <div className="chk-alert chk-alert--danger">
                      {paymentError}
                    </div>
                  ) : null}

                  {priceSummary.totalAmount === 0 ? (
                    <div className="chk-alert chk-alert--success">
                      Your order total is fully covered by Rewards / Wallet.
                      Click <strong>PLACE ORDER</strong> to complete checkout.
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => void handlePlaceOrder(e)}
                      className="chk-payment-methods"
                    >
                      {(
                        [
                          "UPI",
                          "Credit Card",
                          "Cash on Delivery",
                        ] as PaymentMethod[]
                      ).map((method) => (
                        <div
                          key={method}
                          className={`chk-payment-option ${
                            paymentMethod === method ? "selected" : ""
                          }`}
                        >
                          <label className="chk-payment-radio">
                            <input
                              type="radio"
                              className="chk-radio"
                              name="paymentMethod"
                              checked={paymentMethod === method}
                              onChange={() => {
                                setPaymentMethod(method);
                                setPaymentError("");
                              }}
                            />
                            <span>{method}</span>
                          </label>

                          {paymentMethod === "UPI" && method === "UPI" ? (
                            <div className="chk-payment-fields">
                              <input
                                type="text"
                                className="chk-input"
                                placeholder="Enter UPI ID (e.g., name@upi)"
                                value={upiId}
                                onChange={(e) => setUpiId(e.target.value)}
                              />
                            </div>
                          ) : null}

                          {paymentMethod === "Credit Card" &&
                          method === "Credit Card" ? (
                            <div className="chk-payment-fields">
                              <input
                                type="text"
                                className="chk-input"
                                placeholder="Card Number (16 digits)"
                                maxLength={19}
                                value={cardNumber}
                                onChange={(e) => setCardNumber(e.target.value)}
                              />
                              <input
                                type="text"
                                className="chk-input"
                                placeholder="Name on Card"
                                value={cardHolderName}
                                onChange={(e) =>
                                  setCardHolderName(e.target.value)
                                }
                              />
                              <div className="chk-card-row">
                                <input
                                  type="text"
                                  className="chk-input"
                                  placeholder="MM/YY"
                                  maxLength={5}
                                  value={cardExpiry}
                                  onChange={(e) =>
                                    setCardExpiry(e.target.value)
                                  }
                                />
                                <input
                                  type="password"
                                  className="chk-input"
                                  placeholder="CVV"
                                  maxLength={4}
                                  value={cardCvv}
                                  onChange={(e) => setCardCvv(e.target.value)}
                                />
                              </div>
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </form>
                  )}

                  <div className="chk-payment-benefits">
                    <h3 className="chk-payment-benefits-title">
                      Rewards &amp; Wallet
                    </h3>
                    <div className="chk-loyalty-stack">
                      <CheckoutRewardRedemption
                        transactions={rewardTransactions}
                        activeRule={activeRewardRule}
                        orderAmount={
                          priceSummary.afterMrpDiscount -
                          priceSummary.couponDiscount
                        }
                        appliedPoints={appliedRewardPoints}
                        onApplyRewards={setAppliedRewardPoints}
                        onRemoveRewards={() => setAppliedRewardPoints(0)}
                      />
                      <CheckoutWalletRedemption
                        transactions={walletTransactions}
                        orderAmount={priceSummary.payableAfterRewards}
                        appliedWalletAmount={appliedWalletAmount}
                        onApplyWallet={setAppliedWalletAmount}
                        onRemoveWallet={() => setAppliedWalletAmount(0)}
                      />
                    </div>
                  </div>
                </section>
              ) : null}
            </div>

            {/* RIGHT COLUMN */}
            <aside className="chk-right">
              {/* Coupons Block */}
              <div className="chk-side-section">
                <div className="chk-side-label">COUPONS</div>
                <div className="chk-coupon-row">
                  <span className="chk-icon-badge">
                    <TagIcon />
                  </span>
                  <div className="chk-coupon-text">
                    {appliedCoupon ? (
                      <>
                        <strong>{appliedCoupon.coupon.code}</strong>
                        <span className="chk-coupon-saved">
                          You saved{" "}
                          {formatCurrency(priceSummary.couponDiscount)}
                        </span>
                      </>
                    ) : (
                      <strong>Apply Coupons</strong>
                    )}
                  </div>
                  {appliedCoupon ? (
                    <button
                      type="button"
                      className="chk-apply-outline-btn"
                      onClick={handleRemoveCoupon}
                    >
                      REMOVE
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="chk-apply-outline-btn"
                      onClick={() => setShowCouponModal(true)}
                    >
                      APPLY
                    </button>
                  )}
                </div>
              </div>

              {/* Donation Block */}
              <div className="chk-side-section">
                <div className="chk-side-label">
                  SUPPORT TRANSFORMATIVE SOCIAL WORK IN INDIA
                </div>
                <label className="chk-donation-toggle">
                  <input
                    type="checkbox"
                    checked={donationEnabled}
                    onChange={(e) => {
                      setDonationEnabled(e.target.checked);
                      if (!e.target.checked) setDonationAmount(0);
                      else if (donationAmount === 0) setDonationAmount(20);
                    }}
                  />
                  <span>Donate and make a difference</span>
                </label>

                <div className="chk-donation-pills">
                  {DONATION_OPTIONS.map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      className={`chk-donation-pill ${
                        donationEnabled && donationAmount === amount
                          ? "active"
                          : ""
                      }`}
                      onClick={() => handleSelectDonation(amount)}
                    >
                      ₹{amount}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="chk-know-more-btn"
                  onClick={() => setShowDonationInfo((v) => !v)}
                >
                  Know More
                </button>
                {showDonationInfo ? (
                  <p className="chk-know-more-text">
                    100% of your optional donation goes directly to partner NGOs
                    supporting education and healthcare initiatives across India.
                  </p>
                ) : null}
              </div>

              {/* Price Details Block */}
              <div className="chk-price-block">
                <div className="chk-side-label">
                  PRICE DETAILS ({selectedCartItems.length}{" "}
                  {selectedCartItems.length === 1 ? "Item" : "Items"})
                </div>

                <div className="chk-price-row">
                  <span>Total MRP</span>
                  <span>{formatCurrency(priceSummary.totalMrp)}</span>
                </div>

                <div className="chk-price-row">
                  <span>Discount on MRP</span>
                  <span className="chk-discount">
                    − {formatCurrency(priceSummary.discountOnMrp)}
                  </span>
                </div>

                <div className="chk-price-row">
                  <span>Coupon Discount</span>
                  {appliedCoupon ? (
                    <span className="chk-discount">
                      − {formatCurrency(priceSummary.couponDiscount)}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="chk-price-action"
                      onClick={() => setShowCouponModal(true)}
                    >
                      Apply Coupon
                    </button>
                  )}
                </div>

                {priceSummary.rewardDiscount > 0 ? (
                  <div className="chk-price-row">
                    <span>Reward Points Discount</span>
                    <span className="chk-discount">
                      − {formatCurrency(priceSummary.rewardDiscount)}
                    </span>
                  </div>
                ) : null}

                {priceSummary.walletUsed > 0 ? (
                  <div className="chk-price-row">
                    <span>Wallet Used</span>
                    <span className="chk-discount">
                      − {formatCurrency(priceSummary.walletUsed)}
                    </span>
                  </div>
                ) : null}

                <div className="chk-price-row">
                  <span>Platform Fee</span>
                  <span
                    className={
                      priceSummary.platformFee === 0
                        ? "chk-discount"
                        : undefined
                    }
                  >
                    {priceSummary.platformFee === 0
                      ? "FREE"
                      : formatCurrency(priceSummary.platformFee)}
                  </span>
                </div>

                {priceSummary.donation > 0 ? (
                  <div className="chk-price-row">
                    <span>Social Work Donation</span>
                    <span>{formatCurrency(priceSummary.donation)}</span>
                  </div>
                ) : null}

                <div className="chk-price-total">
                  <span>Total Amount</span>
                  <span>{formatCurrency(priceSummary.totalAmount)}</span>
                </div>
              </div>

              {/* Terms Notice */}
              <p className="chk-terms">
                By placing the order, you agree to ShopEase&apos;s{" "}
                <Link to="/terms-and-conditions" target="_blank">
                  Terms of Use
                </Link>{" "}
                and{" "}
                <Link to="/privacy-policy" target="_blank">
                  Privacy Policy
                </Link>
              </p>

              {/* Primary CTA */}
              <button
                type="button"
                className="chk-place-order-btn"
                disabled={isPlacingOrder || selectedCartItems.length === 0}
                onClick={handlePrimaryAction}
              >
                {isPlacingOrder
                  ? "PROCESSING..."
                  : activeStep === "BAG"
                    ? "PLACE ORDER"
                    : activeStep === "ADDRESS"
                      ? "CONTINUE TO PAYMENT"
                      : "PAY & PLACE ORDER"}
              </button>
            </aside>
          </div>
        )}

        {/* You May Also Like Section */}
        {fillerProducts.length > 0 ? (
          <section className="chk-filler">
            <h3 className="chk-filler-heading">You may also like:</h3>

            <div className="chk-filler-pills">
              {fillerCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chk-filler-pill ${
                    selectedFillerCategory === cat ? "active" : ""
                  }`}
                  onClick={() => setSelectedFillerCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="chk-filler-grid">
              {fillerProducts.map((product) => {
                const discounted = getDiscountedPrice(
                  product.price,
                  product.discount,
                );
                return (
                  <article className="chk-filler-card" key={product.id}>
                    <Link
                      to={`/products/${product.id}`}
                      className="chk-filler-img-wrap"
                    >
                      <img src={product.image} alt={product.name} />
                    </Link>
                    <div className="chk-filler-info">
                      <div className="chk-filler-brand">{product.brand}</div>
                      <div className="chk-filler-desc">{product.name}</div>
                      <div className="chk-filler-price">
                        <strong>{formatCurrency(discounted)}</strong>
                        {product.discount > 0 ? (
                          <>
                            <span className="chk-item-mrp">
                              {formatCurrency(product.price)}
                            </span>
                            <span className="chk-filler-off">
                              ({product.discount}% OFF)
                            </span>
                          </>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        className="chk-filler-add-btn"
                        onClick={() => handleAddFillerToBag(product)}
                      >
                        Add To Bag
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>

      {/* Minimal Checkout Footer */}
      <footer className="chk-footer">
        <div className="chk-footer-inner">
          <div className="chk-footer-badges">
            <img
              src={paymentMethodsImg}
              alt="Accepted payment methods: Visa, Mastercard, Maestro, American Express, Diners Club, Discover, RuPay, Net Banking, Cash on Delivery, Easy EMI Options"
              className="chk-footer-payment-img"
            />
          </div>
          <Link to="/contact-support" className="chk-contact-link">
            Need Help ? Contact Us
          </Link>
        </div>
      </footer>

      {/* Address Picker Modal */}
      {showAddressPicker ? (
        <div
          className="chk-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Select Delivery Address"
          onClick={() => setShowAddressPicker(false)}
        >
          <div className="chk-modal" onClick={(e) => e.stopPropagation()}>
            <div className="chk-modal-head">
              <h5>Select Delivery Address</h5>
              <button
                type="button"
                className="chk-modal-close"
                aria-label="Close"
                onClick={() => setShowAddressPicker(false)}
              >
                <CloseIcon size={15} />
              </button>
            </div>
            <div className="chk-modal-body">
              <button
                type="button"
                className="chk-apply-outline-btn chk-apply-outline-btn--full"
                onClick={() => {
                  setShowAddressPicker(false);
                  setShowAddAddressModal(true);
                }}
              >
                + ADD NEW ADDRESS
              </button>

              {addresses.length === 0 ? (
                <p className="chk-no-addr-text">
                  No saved addresses yet. Add one above.
                </p>
              ) : (
                <div className="chk-addr-list">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`chk-addr-card ${
                        selectedAddress?.id === addr.id ? "selected" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        className="chk-radio"
                        name="modalAddress"
                        checked={selectedAddress?.id === addr.id}
                        onChange={() => {
                          setSelectedAddressId(addr.id);
                          setShowAddressPicker(false);
                        }}
                      />
                      <div className="chk-addr-body">
                        <div className="chk-addr-name-row">
                          <strong>{addr.fullName}</strong>
                          <span className="chk-addr-type">
                            {addr.addressType}
                          </span>
                        </div>
                        <p className="chk-addr-line">
                          {addr.addressLine}, {addr.city}, {addr.state} -{" "}
                          {addr.pincode}
                        </p>
                        <p className="chk-addr-mobile">Mobile: {addr.mobile}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Coupon Modal */}
      {showCouponModal ? (
        <div
          className="chk-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Apply Coupon"
          onClick={() => setShowCouponModal(false)}
        >
          <div className="chk-modal" onClick={(e) => e.stopPropagation()}>
            <div className="chk-modal-head">
              <h5>Apply Coupon</h5>
              <button
                type="button"
                className="chk-modal-close"
                aria-label="Close"
                onClick={() => setShowCouponModal(false)}
              >
                <CloseIcon size={15} />
              </button>
            </div>
            <div className="chk-modal-body">
              <div className="chk-coupon-input-row">
                <input
                  type="text"
                  className="chk-input chk-input--uppercase"
                  placeholder="Enter coupon code"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value);
                    setCouponError("");
                  }}
                />
                <button
                  type="button"
                  className="chk-apply-outline-btn"
                  onClick={() => void applyCouponCode(couponInput)}
                >
                  CHECK
                </button>
              </div>
              {couponError ? (
                <p className="chk-coupon-error">{couponError}</p>
              ) : null}

              <div className="chk-coupon-list">
                {coupons.map((coupon) => (
                  <div className="chk-coupon-item" key={coupon.id}>
                    <div className="chk-coupon-code-box">{coupon.code}</div>
                    <p className="chk-coupon-title">{coupon.title}</p>
                    <p className="chk-coupon-desc">{coupon.description}</p>
                    <button
                      type="button"
                      className="chk-text-link-btn"
                      onClick={() => void applyCouponCode(coupon.code)}
                    >
                      TAP TO APPLY
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Add Address Modal */}
      {showAddAddressModal ? (
        <AddressFormModal
          onClose={() => setShowAddAddressModal(false)}
          onSubmit={handleCreateAddress}
        />
      ) : null}
    </div>
  );
};

export default CheckoutPage;