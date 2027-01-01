import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";

import ResponsiveDropdown, {
  type DropdownOption,
} from "../components/common/ResponsiveDropdown";
import { useAuth } from "../context/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

import "./CreditCardApplyPage.css";

interface FaqItem {
  id: string;
  question: string;
  answer: string[];
  hasReadMore?: boolean;
  readMoreText?: string;
}

type GenderOption = "MALE" | "FEMALE" | "OTHER" | "";
type EducationOption = "UNDERGRADUATE" | "GRADUATE" | "POSTGRADUATE" | "";
type MaritalStatusOption = "MARRIED" | "UNMARRIED" | "";
type OccupationType = "salaried" | "selfEmployed" | "";
type DeliveryPreference = "HOME" | "WORK";

interface AddressDraft {
  line1: string;
  line2: string;
  landmark: string;
  pincode: string;
  city: string;
  state: string;
}

interface SavedAddressRecord {
  id?: string;
  userId?: string;
  fullName?: string;
  addressType?: string;
  type?: string;
  label?: string;
  addressLine?: string;
  address?: string;
  street?: string;
  locality?: string;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  mobile?: string;
  isDefault?: boolean;
}

const formatSavedAddress = (addr: SavedAddressRecord): string => {
  const parts = [
    addr.addressLine ?? addr.address ?? addr.street,
    addr.locality,
    addr.city,
    addr.state,
  ].filter(Boolean);
  const base = parts.join(", ");
  return addr.pincode ? `${base} - ${addr.pincode}` : base;
};


interface CreditCardFormData {
  // Step 1: Personal Details
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  fatherFullName: string;
  motherFullName: string;
  gender: GenderOption;
  education: EducationOption;
  maritalStatus: MaritalStatusOption;

  // Step 2: Employment Details
  occupationType: OccupationType;
  companyName: string;
  totalWorkExperienceInYears: string;
  workExperienceInCurrentOrganization: string;
  industryType: string;
  employerSector: string;

  // Self-Employed fields (matching reference)
  businessName: string;
  yearsInCurrentBusiness: string;
  ownershipType: string;
  typeOfBusiness: string;
  sourceOfIncome: string;

  annualIncome: string;

  // Step 3: Delivery & Contact Details
  deliveryPreference: DeliveryPreference;
  email: string;
  mobileNo: string;
  currentHomeAddress: string;
  homeAddressDraft: AddressDraft;
  residenceType: string;
  workAddress: string;
  workAddressDraft: AddressDraft;
  workEmail: string;
  acceptedTerms: boolean;
}

type FormErrors = Partial<Record<string, string>>;

const EMPTY_ADDRESS: AddressDraft = {
  line1: "",
  line2: "",
  landmark: "",
  pincode: "",
  city: "",
  state: "",
};

const INITIAL_FORM_DATA: CreditCardFormData = {
  fullName: "",
  dateOfBirth: "",
  fatherFullName: "",
  motherFullName: "",
  gender: "",
  education: "",
  maritalStatus: "",

  occupationType: "",
  companyName: "",
  totalWorkExperienceInYears: "",
  workExperienceInCurrentOrganization: "",
  industryType: "",
  employerSector: "",

  businessName: "",
  yearsInCurrentBusiness: "",
  ownershipType: "",
  typeOfBusiness: "",
  sourceOfIncome: "",

  annualIncome: "",

  deliveryPreference: "HOME",
  email: "",
  mobileNo: "",
  currentHomeAddress: "",
  homeAddressDraft: { ...EMPTY_ADDRESS },
  residenceType: "",
  workAddress: "",
  workAddressDraft: { ...EMPTY_ADDRESS },
  workEmail: "",
  acceptedTerms: false,
};

const COMPANY_SUGGESTIONS: string[] = [
  "HCLTech",
  "Tata Consultancy Services (TCS)",
  "Infosys Limited",
  "Wipro Limited",
  "Tech Mahindra",
  "Accenture India",
  "Cognizant Technology Solutions",
  "Capgemini India",
  "Deloitte India",
  "Ernst & Young (EY)",
  "PricewaterhouseCoopers (PwC)",
  "KPMG India",
  "Amazon Development Centre India",
  "Google India",
  "Microsoft India",
  "Flipkart Internet Pvt Ltd",
  "Myntra Designs Pvt Ltd",
  "Reliance Industries",
  "HDFC Bank Ltd",
  "Axis Bank Ltd",
  "ICICI Bank Ltd",
  "State Bank of India (SBI)",
  "Kotak Mahindra Bank",
  "Bharti Airtel",
  "Larsen & Toubro (L&T)",
  "Zomato",
  "Swiggy",
  "Razorpay",
  "PhonePe",
  "ShopEase Retail Pvt Ltd",
];

const BUSINESS_SUGGESTIONS: string[] = [
  "Shree Lakshmi Enterprises",
  "Apex Consulting Services",
  "Nova Digital Studio",
  "Vardhan Textiles & Trading",
  "UrbanCraft Interiors",
  "Metro Diagnostics & Clinic",
  "BrightPath Financial Advisory",
  "Evergreen Foods & Catering",
  "Skyline Logistics & Transport",
  "Prism Software Solutions",
];

const INDUSTRY_OPTIONS: string[] = [
  "IT/ITES/BPO",
  "Banking, Financial Services & Insurance",
  "E-Commerce & Retail",
  "Consulting & Professional Services",
  "Healthcare & Pharmaceuticals",
  "Manufacturing & Engineering",
  "Telecommunications",
  "Education & EdTech",
  "Media, Advertising & Entertainment",
  "Real Estate & Construction",
  "Logistics & Transportation",
  "FMCG & Consumer Goods",
  "Hospitality & Travel",
  "Other",
];

const EMPLOYER_SECTOR_OPTIONS: string[] = [
  "Private Ltd. Company (India)",
  "Public Ltd. Company",
  "Multinational Corporation (MNC)",
  "Government / Public Sector (PSU)",
  "Partnership / LLP",
  "Startup / Early Stage",
  "Educational Institution",
  "Non-Profit / NGO",
];

const OWNERSHIP_TYPE_OPTIONS: string[] = [
  "Sole Proprietorship",
  "Partnership Firm",
  "Private Limited Company",
  "Limited Liability Partnership (LLP)",
  "One Person Company (OPC)",
  "Freelancer / Independent",
];

const TYPE_OF_BUSINESS_OPTIONS: string[] = [
  "Service Provider",
  "Trading",
  "Manufacturing",
  "Retail / Wholesale",
  "Professional Practice (Doctor / CA / Architect)",
  "Consulting & IT Services",
  "E-Commerce Seller",
];

const SOURCE_OF_INCOME_OPTIONS: string[] = [
  "Business Income",
  "Professional Fees",
  "Rental Income",
  "Investments & Dividends",
  "Mixed Sources",
];

const RESIDENCE_TYPE_OPTIONS: string[] = [
  "Owned",
  "Rented",
  "Parental / Family Owned",
  "Company Provided",
];

const CASHBACK_DETAILS = [
  {
    id: "eligibility",
    question: "Who can apply for the Card?",
    answer: [
      "Age: 18 yrs to 60 yrs",
      "Income: Easy approvals if your monthly income is ₹15,000+ (salaried) or ₹30,000+ (self-employed)",
    ],
  },
  {
    id: "credit-cycle",
    question: "When will I get my cashback?",
    answer: [
      "Cashback will be credited on a monthly basis.",
      "Cashback will be credited directly in the next billing cycle.",
    ],
  },
  {
    id: "other-network",
    question: "Can I opt for a card of another network?",
    answer: [
      "Yes, if you wish to opt for a card on another network, please visit the 'Credit Cards' section on www.axis.bank.in",
    ],
  },
];

const PRIMARY_FAQS: FaqItem[] = [
  {
    id: "faq-vouchers",
    question: "How does the customer get Rs 1,500 Gift Vouchers?",
    answer: [
      "Use your ShopEase Partner Axis Bank Credit Card for any purchase on ShopEase within 30 days of card approval and get ₹500 ShopEase Cash.",
      "Use your ShopEase Partner Axis Bank Credit Card for any purchase on ShopEase within 30 days of card approval and get ₹750 Cleartrip Voucher, which will be notified to you via WhatsApp.",
      "Use your ShopEase Partner Axis Bank Credit Card for any purchase on ShopEase within 30 days of card approval and get ₹250 Flipkart Gift Card, which will be notified to you via WhatsApp.",
    ],
  },
  {
    id: "faq-who-can-apply",
    question: "Who can apply for the Card?",
    answer: [
      "Age: 18 yrs to 60 yrs",
      "Income: Easy approvals if your monthly income is ₹15,000+ (salaried) or ₹30,000+ (self-employed)",
    ],
  },
  {
    id: "faq-other-network",
    question: "Can I opt for a card of another network?",
    answer: [
      "Yes, if you wish to opt for a card on another network, please visit the 'Credit Cards' section on www.axis.bank.in",
    ],
  },
  {
    id: "faq-mitc",
    question: "Terms & Conditions for Credit Cards (MITC)",
    answer: [
      "The Most Important Terms and Conditions and all the information herein is applicable to all credit card holders / applicants of credit cards / customers of the Bank / members of the general public evincing interest in the credit card product of the Bank with immediate effect. The MITC are subject to change. The said MITC are in addition to and are to be read along with the terms and conditions of the Cardholder Agreement of the Bank.",
    ],
    hasReadMore: true,
    readMoreText:
      "Key MITC highlights: Joining fee of ₹500 + taxes and renewal fee of ₹500 + taxes apply (waived off from 2nd year onwards on annual spends of ₹3.5 lakh). Finance charges, late payment charges, cash advance fees, and eligible Merchant Category Codes (MCC) are governed by Axis Bank's active schedule of charges published on www.axis.bank.in. Cashback caps apply per statement quarter across ShopEase, Flipkart, and Cleartrip. Disputes, billing errors, and card replacement requests are handled directly by Axis Bank customer care.",
  },
];

const EXTRA_FAQS: FaqItem[] = [
  {
    id: "faq-delivery",
    question: "When will I get the physical card?",
    answer: [
      "Physical Card will be delivered to your registered address with Axis Bank Ltd within 7 to 10 business days of application approval.",
    ],
  },
  {
    id: "faq-charges",
    question: "What are the joining/renewal charges applicable for this Card?",
    answer: [
      "Joining fee of Rs. 500 + taxes and annual fee of Rs. 500 + taxes is applicable. The annual fee (applicable 2nd year onwards) would be waived off if you spend Rs. 3.5 lakh with the Card within a year.",
    ],
  },
  {
    id: "faq-quarter",
    question: "What is a statement quarter?",
    answer: [
      "A customer can earn Rs. 4,000 cashback per statement quarter across each merchant - Flipkart, ShopEase and Cleartrip.",
      "Statement quarter is defined based on your statement date. For example, if your statement date is 15th of every month, then:",
      "1st Quarter: 16th March - 15th June",
      "2nd Quarter: 16th June - 15th September",
      "3rd Quarter: 16th September - 15th December",
      "4th Quarter: 16th December - 15th March",
    ],
  },
  {
    id: "faq-about",
    question: "What is ShopEase Partner Axis Bank Credit Card?",
    answer: [
      'A co-branded credit card issued by Axis Bank in association with ShopEase to you ("Customer"). You can use the Card for all your purchases, both on and outside ShopEase, and earn cashback that will be credited to your Credit Card account.',
    ],
  },
  {
    id: "faq-benefits",
    question: "What are the key benefits of this Credit Card?",
    answer: [
      "• 5% cashback on spends on Flipkart up to Rs. 4,000 per statement quarter",
      "• 7.5% cashback on spends on ShopEase up to Rs. 4,000 per statement quarter",
      "• 5% cashback on Cleartrip up to Rs. 4,000 per statement quarter",
      "• 4% unlimited cashback on spends on Swiggy, Uber, PVR and FITPASS",
      "• 1% unlimited cashback on all other spends",
      "• 1% fuel surcharge waiver up to Rs. 400 per month (valid on transactions between Rs. 400 & Rs. 4,000 only)",
      "Cashback will be valid on the websites, m-sites as well as mobile applications of Flipkart, ShopEase and Cleartrip excluding health verticals.",
      "Excluded transactions: gift card purchases, EMI transactions, post-facto EMI conversions, cash advances, outstanding balance payments, card fees/charges, and excluded MCC categories (Utility Services, Telecom, Fuel, Clock, Jewellery, Watch & Silverware Stores, Insurance Services, Financial Institutions, Rental Payments, Wallet load transactions, Educational transactions, Government transactions).",
      "Welcome Benefit: Customers new to Swiggy can avail 50% discount up to Rs. 100 on their first transaction using the code AXISFKNEW.",
    ],
  },
  {
    id: "faq-transfer",
    question: "Can I transfer ownership of my Credit Card?",
    answer: ["No, ownership of the credit card cannot be transferred."],
  },
  {
    id: "faq-pin",
    question: "How will I get the PIN (Personal Identification Number) on the card?",
    answer: [
      "There are multiple ways to generate your Credit Card PIN. Visit www.axis.bank.in under 'Important Links → Credit Card Authentication → Generate Credit Card PIN'.",
    ],
  },
  {
    id: "faq-cvv",
    question: "I want to know the CVV number on the card?",
    answer: [
      "Once the physical Card is delivered to you, the CVV number is available behind your Card. You can also see your card number, expiry and CVV on the Axis Mobile Banking app in the Credit Cards section once your card is approved.",
      "Disclaimer: Please do not disclose your PIN or CVV to anyone else. In case your card is misused, Bank or ShopEase won't be responsible for any unauthorized transactions that may have happened due to the disclosure.",
    ],
  },
  {
    id: "faq-when-cashback",
    question: "When will I get my cashback?",
    answer: [
      "Cashback will be credited on a monthly basis post previous month statement generation.",
    ],
  },
];

/* ==========================================================================
   Inline Flat SVG Icons
   ========================================================================== */

const BackArrowIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 25" fill="none" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M11.5303 19.8668C11.2374 20.1596 10.7626 20.1596 10.4697 19.8668L3.21967 12.6168C2.92678 12.3239 2.92678 11.849 3.21967 11.5561L10.4697 4.3061C10.7626 4.0132 11.2374 4.0132 11.5303 4.3061C11.8232 4.59899 11.8232 5.07386 11.5303 5.36676L4.81066 12.0864L11.5303 18.8061C11.8232 19.099 11.8232 19.5739 11.5303 19.8668Z"
      fill="currentColor"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M21 12.0864C21 12.5006 20.6642 12.8364 20.25 12.8364H3.75C3.33579 12.8364 3 12.5006 3 12.0864C3 11.6722 3.33579 11.3364 3.75 11.3364H20.25C20.6642 11.3364 21 11.6722 21 12.0864Z"
      fill="currentColor"
    />
  </svg>
);

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M15 5L5 15M5 5L15 15"
      stroke="#282C3F"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const RedTickIcon = () => (
  <svg width="18" height="18" viewBox="0 0 17 16" fill="none" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M15.333 8a6.67 6.67 0 01-6.666 6.667A6.67 6.67 0 012 8a6.67 6.67 0 016.667-6.667A6.67 6.67 0 0115.333 8zm-3.48-1.533a.5.5 0 10-.706-.708L7.72 9.18 6.187 7.647a.5.5 0 00-.707.708l1.886 1.886a.5.5 0 00.707 0l3.78-3.773z"
      fill="#FF3F6C"
    />
  </svg>
);

const ShieldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M6.00033 7.66666L7.33366 9L10.3337 6M13.3337 8C13.3337 11.2723 9.76435 13.6523 8.46565 14.4099C8.31806 14.496 8.24426 14.5391 8.14011 14.5614C8.05929 14.5787 7.94136 14.5787 7.86054 14.5614C7.75639 14.5391 7.68259 14.496 7.535 14.4099C6.2363 13.6523 2.66699 11.2723 2.66699 8V4.81173C2.66699 4.27872 2.66699 4.01222 2.75417 3.78313C2.83118 3.58076 2.95631 3.40018 3.11876 3.25702C3.30266 3.09495 3.55219 3.00138 4.05126 2.81423L7.62579 1.47378C7.76439 1.4218 7.83369 1.39582 7.90498 1.38552C7.96822 1.37638 8.03244 1.37638 8.09567 1.38552C8.16696 1.39582 8.23626 1.4218 8.37486 1.47378L11.9494 2.81423C12.4485 3.00138 12.698 3.09495 12.8819 3.25702C13.0443 3.40018 13.1695 3.58076 13.2465 3.78313C13.3337 4.01222 13.3337 4.27872 13.3337 4.81173V8Z"
      stroke="#12B76A"
      strokeWidth="1.33333"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" stroke="#7E818C" strokeWidth="1.6" />
    <path d="M3.5 7L12 13L20.5 7" stroke="#7E818C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const HomeOutlineIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 10.5L12 4l8 6.5V19a1 1 0 01-1 1h-5v-5h-4v5H5a1 1 0 01-1-1v-8.5z" stroke="#282C3F" strokeWidth="1.7" strokeLinejoin="round" />
  </svg>
);

const BuildingOutlineIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="4" width="10" height="16" rx="1" stroke="#282C3F" strokeWidth="1.7" />
    <path d="M14 9h5a1 1 0 011 1v10h-6M7.5 8h3M7.5 11.5h3M7.5 15h3" stroke="#282C3F" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const RadioCircleIcon = ({ selected }: { selected: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="9.5"
      fill="#FFFFFF"
      stroke={selected ? "#FF3F6C" : "#282C3F"}
      strokeWidth="1.8"
    />
    {selected && <circle cx="12" cy="12" r="5.5" fill="#FF3F6C" />}
  </svg>
);

const PillMiniIcon = ({ kind }: { kind: string }) => {
  switch (kind) {
    case "male":
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="8" cy="12" r="4.5" stroke="#535766" strokeWidth="1.5" />
          <path d="M11.5 8.5L16 4M16 4H12.5M16 4V7.5" stroke="#535766" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "female":
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="7.5" r="4.5" stroke="#535766" strokeWidth="1.5" />
          <path d="M10 12V17M7.5 14.5H12.5" stroke="#535766" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "other":
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="4.2" stroke="#535766" strokeWidth="1.5" />
          <path d="M13 7L16.5 3.5M10 14.2V17.5M8 16H12" stroke="#535766" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "backpack":
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect x="4" y="6" width="12" height="11" rx="2" stroke="#535766" strokeWidth="1.4" />
          <path d="M7.5 6V4.5A2.5 2.5 0 0112.5 4.5V6M4 10H16" stroke="#535766" strokeWidth="1.4" />
        </svg>
      );
    case "cap":
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M2.5 8.5L10 4.5L17.5 8.5L10 12.5L2.5 8.5Z" stroke="#535766" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M6 10.5V14C6 15.2 7.8 16 10 16C12.2 16 14 15.2 14 14V10.5" stroke="#535766" strokeWidth="1.4" />
        </svg>
      );
    case "ring":
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="8" cy="10.5" r="4.5" stroke="#535766" strokeWidth="1.4" />
          <circle cx="12.5" cy="10.5" r="4.5" stroke="#535766" strokeWidth="1.4" />
        </svg>
      );
    default:
      return null;
  }
};

const CheckCircleIcon = () => (
  <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <circle cx="24" cy="24" r="21" fill="#e8f7f1" stroke="#03a685" strokeWidth="2" />
    <path
      d="M15 24.5l6 6 12-13"
      stroke="#03a685"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const FuelIllustration = () => (
  <svg width="68" height="68" viewBox="0 0 72 72" fill="none" aria-hidden="true">
    <rect x="14" y="16" width="32" height="44" rx="4" fill="#d84315" stroke="#282c3f" strokeWidth="1.8" />
    <rect x="19" y="22" width="22" height="14" rx="2" fill="#fff3e0" stroke="#282c3f" strokeWidth="1.4" />
    <path d="M46 28h7a4 4 0 014 4v18a4 4 0 01-8 0V36" stroke="#3e4152" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M24 44h12M24 50h8" stroke="#ffccbc" strokeWidth="2" strokeLinecap="round" />
    <rect x="10" y="58" width="40" height="6" rx="2" fill="#282c3f" />
  </svg>
);

const CardHandIllustration = () => (
  <svg width="70" height="66" viewBox="0 0 72 68" fill="none" aria-hidden="true">
    <rect x="8" y="12" width="42" height="28" rx="4" transform="rotate(-8 8 12)" fill="#42a5f5" stroke="#282c3f" strokeWidth="1.5" />
    <rect x="16" y="20" width="44" height="28" rx="4" fill="#ffb74d" stroke="#282c3f" strokeWidth="1.5" />
    <rect x="21" y="28" width="9" height="7" rx="1.5" fill="#ffe0b2" stroke="#282c3f" strokeWidth="1.1" />
    <circle cx="45" cy="39" r="3.5" fill="#ff3f6c" />
    <circle cx="50" cy="39" r="3.5" fill="#ffd54f" fillOpacity="0.95" />
    <path d="M28 54h26a4 4 0 004-4v-6" stroke="#282c3f" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const PlaneIllustration = () => (
  <svg width="68" height="58" viewBox="0 0 76 62" fill="none" aria-hidden="true">
    <ellipse cx="42" cy="54" rx="24" ry="4" fill="#ffd6a5" />
    <path
      d="M12 36L58 18C63 16 68 18 66 23L58 30L30 40L20 44L14 40L12 36Z"
      fill="#ffffff"
      stroke="#282c3f"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M32 32L24 20L30 18L42 29" fill="#ff9f43" stroke="#282c3f" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M34 38L44 48L49 46L43 35" fill="#ff9f43" stroke="#282c3f" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="48" cy="26" r="2" fill="#282c3f" />
    <circle cx="42" cy="28" r="2" fill="#282c3f" />
    <circle cx="36" cy="30" r="2" fill="#282c3f" />
  </svg>
);

const HotelIllustration = () => (
  <svg width="66" height="60" viewBox="0 0 72 64" fill="none" aria-hidden="true">
    <ellipse cx="36" cy="56" rx="28" ry="6" fill="#66bb6a" />
    <rect x="18" y="24" width="36" height="30" rx="2" fill="#fff8e1" stroke="#282c3f" strokeWidth="1.5" />
    <path d="M14 25L36 10L58 25H14Z" fill="#546e7a" stroke="#282c3f" strokeWidth="1.5" strokeLinejoin="round" />
    <rect x="24" y="30" width="8" height="8" rx="1" fill="#81d4fa" stroke="#282c3f" strokeWidth="1.2" />
    <rect x="40" y="30" width="8" height="8" rx="1" fill="#81d4fa" stroke="#282c3f" strokeWidth="1.2" />
    <rect x="31" y="42" width="10" height="12" rx="1" fill="#8d6e63" stroke="#282c3f" strokeWidth="1.2" />
    <ellipse cx="36" cy="57" rx="12" ry="3.5" fill="#29b6f6" stroke="#282c3f" strokeWidth="1.1" />
  </svg>
);

const StepNoteIcon = () => (
  <svg width="40" height="40" viewBox="0 0 42 42" fill="none" aria-hidden="true">
    <rect x="8" y="6" width="24" height="30" rx="3" fill="#ffe082" stroke="#282c3f" strokeWidth="1.5" />
    <path d="M13 14h14M13 20h14M13 26h9" stroke="#5d4037" strokeWidth="2" strokeLinecap="round" />
    <path d="M26 29l9-9 3 3-9 9-4 1 1-4z" fill="#ff7043" stroke="#282c3f" strokeWidth="1.2" />
  </svg>
);

const StepBankIcon = () => (
  <svg width="40" height="40" viewBox="0 0 42 42" fill="none" aria-hidden="true">
    <path d="M5 16L21 6L37 16H5Z" fill="#ffd54f" stroke="#282c3f" strokeWidth="1.5" strokeLinejoin="round" />
    <rect x="8" y="16" width="26" height="16" fill="#fff8e1" stroke="#282c3f" strokeWidth="1.5" />
    <path d="M14 16v16M21 16v16M28 16v16" stroke="#282c3f" strokeWidth="2" />
    <rect x="5" y="32" width="32" height="4" rx="1" fill="#282c3f" />
  </svg>
);

const StepCardActivateIcon = () => (
  <svg width="40" height="40" viewBox="0 0 42 42" fill="none" aria-hidden="true">
    <rect x="4" y="10" width="30" height="20" rx="3" fill="#1e88e5" stroke="#282c3f" strokeWidth="1.5" />
    <rect x="4" y="15" width="30" height="4" fill="#1565c0" />
    <rect x="8" y="22" width="7" height="4" rx="1" fill="#ffd54f" />
    <path d="M31 23l8 11-11-3 3-8z" fill="#ffca28" stroke="#282c3f" strokeWidth="1.2" />
    <circle cx="33" cy="10" r="2" fill="#ff3f6c" />
    <circle cx="38" cy="14" r="1.5" fill="#03a685" />
  </svg>
);

/* ==========================================================================
   Helpers
   ========================================================================== */

const formatIndianNumber = (digitsOnly: string): string => {
  const clean = digitsOnly.replace(/\D/g, "");
  if (!clean) return "";
  return Number(clean).toLocaleString("en-IN");
};

const generateRefId = (): string => {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `SE-CC-${num}`;
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const formatDateDisplay = (isoDate: string): string => {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
};

const CalendarIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="2" stroke="#535766" strokeWidth="1.7" />
    <path d="M3 10h18M8 3v4M16 3v4" stroke="#535766" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

interface ResponsiveDateFieldProps {
  label: string;
  value: string; // YYYY-MM-DD
  helperText?: string;
  required?: boolean;
  error?: string;
  onChange: (isoDate: string) => void;
}

const ResponsiveDateField = ({
  label,
  value,
  helperText,
  required = false,
  error,
  onChange,
}: ResponsiveDateFieldProps) => {
  const initialDate = useMemo(() => {
    if (value) {
      const [y, m, d] = value.split("-").map(Number);
      if (y && m && d) return new Date(y, m - 1, d);
    }
    const fallback = new Date();
    fallback.setFullYear(fallback.getFullYear() - 25);
    return fallback;
  }, [value]);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setViewYear(initialDate.getFullYear());
    setViewMonth(initialDate.getMonth());
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open, initialDate]);

  const currentYear = new Date().getFullYear();
  const minYear = currentYear - 60;
  const maxYear = currentYear - 18;
  const years = useMemo(() => {
    const arr: number[] = [];
    for (let y = maxYear; y >= minYear; y -= 1) arr.push(y);
    return arr;
  }, [minYear, maxYear]);

  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array(firstDayOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const handleSelectDay = (day: number) => {
    const mm = String(viewMonth + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    onChange(`${viewYear}-${mm}-${dd}`);
    setOpen(false);
  };

  return (
    <div className="cc-rselect-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`cc-rselect-trigger ${open ? "is-open" : ""} ${
          error ? "has-error" : ""
        }`}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span
          className={`cc-notch-label ${value || open ? "is-floated" : ""}`}
        >
          {label}
          {required && <span className="cc-req">*</span>}
        </span>
        <span className="cc-rselect-value">
          {value ? formatDateDisplay(value) : open ? "DD/MM/YYYY" : ""}
        </span>
        <span className="cc-rselect-arrow">
          <CalendarIcon />
        </span>
      </button>

      {helperText && <span className="cc-field-helper">{helperText}</span>}
      {error && <p className="cc-field-error">{error}</p>}

      {open && (
        <>
          <div
            className="cc-responsive-overlay"
            onClick={() => setOpen(false)}
          />
          <div className="cc-rcal-popover" role="dialog" aria-label={label}>
            <div className="cc-rmenu-mobile-header">
              <span>Select {label}</span>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>

            <div className="cc-rcal-controls">
              <div className="cc-rcal-selects">
                <button
                  type="button"
                  className="cc-rcal-nav-btn"
                  aria-label="Previous month"
                  onClick={() => {
                    if (viewMonth === 0) {
                      setViewMonth(11);
                      setViewYear((y) => Math.max(minYear, y - 1));
                    } else {
                      setViewMonth((m) => m - 1);
                    }
                  }}
                >
                  ‹
                </button>
                <select
                  className="cc-rcal-select"
                  value={viewMonth}
                  aria-label="Month"
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                >
                  {MONTH_NAMES.map((m, i) => (
                    <option key={m} value={i}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  className="cc-rcal-select"
                  value={viewYear}
                  aria-label="Year"
                  onChange={(e) => setViewYear(Number(e.target.value))}
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="cc-rcal-nav-btn"
                  aria-label="Next month"
                  onClick={() => {
                    if (viewMonth === 11) {
                      setViewMonth(0);
                      setViewYear((y) => Math.min(maxYear, y + 1));
                    } else {
                      setViewMonth((m) => m + 1);
                    }
                  }}
                >
                  ›
                </button>
              </div>
            </div>

            <div className="cc-rcal-weekdays">
              {DAY_LABELS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>

            <div className="cc-rcal-days">
              {cells.map((day, idx) => {
                if (!day) return <span key={`empty-${idx}`} />;
                const iso = `${viewYear}-${String(viewMonth + 1).padStart(
                  2,
                  "0"
                )}-${String(day).padStart(2, "0")}`;
                const isSelected = iso === value;
                return (
                  <button
                    key={iso}
                    type="button"
                    className={`cc-rcal-day ${
                      isSelected ? "is-selected" : ""
                    }`}
                    onClick={() => handleSelectDay(day)}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const toDropdownOptions = (items: string[]): DropdownOption<string>[] => [
  { value: "", label: "\u00A0" },
  ...items.map((item) => ({ value: item, label: item })),
];

/* ==========================================================================
   Mini Burgundy Banner Card SVG (matches reference form banner)
   ========================================================================== */

const MiniBannerCard = () => (
  <div className="cc-banner-mini-card" aria-hidden="true">
    <svg className="cc-banner-mini-ribbon" viewBox="0 0 100 62" fill="none">
      <defs>
        <linearGradient id="miniRib" x1="0" y1="30" x2="100" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#26a0f5" />
          <stop offset="50%" stopColor="#8e2de2" />
          <stop offset="100%" stopColor="#ff3f7f" />
        </linearGradient>
      </defs>
      <path
        d="M-4 32 C16 56, 28 56, 40 24 C50 2, 62 50, 74 36 C84 24, 92 8, 108 32 L108 48 C92 28, 84 44, 72 52 C58 60, 48 18, 38 42 C26 64, 12 60, -4 44 Z"
        fill="url(#miniRib)"
      />
    </svg>
    <div className="cc-banner-mini-top">
      <span className="cc-bm-dot cc-bm-fk">f</span>
      <span className="cc-bm-dot cc-bm-se">S</span>
      <span className="cc-bm-dot cc-bm-ct">✓</span>
    </div>
    <div className="cc-banner-mini-chip" />
    <div className="cc-banner-mini-mc">
      <i className="cc-mc-red" />
      <i className="cc-mc-amber" />
    </div>
  </div>
);

/* ==========================================================================
   Main Component
   ========================================================================== */

const CreditCardApplyPage = () => {
  useDocumentTitle("ShopEase Partner Axis Bank Credit Card");
  const navigate = useNavigate();
  const location = useLocation();
  const isFaqView = location.pathname.replace(/\/+$/, "").endsWith("/bank-faq");

  const { user } = useAuth() as {
    user?: {
      id?: string;
      phone?: string;
      mobile?: string;
      email?: string;
      addresses?: SavedAddressRecord[];
    } | null;
  };

  const draftStorageKey = useMemo(() => {
    const uid = user?.id ?? user?.email ?? "guest";
    return `shopease_cc_apply_draft_${uid}`;
  }, [user?.id, user?.email]);

  const savedDraft = useMemo(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(draftStorageKey);
      if (!raw) return null;
      return JSON.parse(raw) as {
        formData?: Partial<CreditCardFormData>;
        currentStep?: 1 | 2 | 3;
        hasStartedForm?: boolean;
        submittedRef?: string | null;
      };
    } catch {
      return null;
    }
  }, [draftStorageKey]);

  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(
    savedDraft?.currentStep ?? 1
  );
  const [hasStartedForm, setHasStartedForm] = useState<boolean>(
    Boolean(savedDraft?.hasStartedForm)
  );
  const [submittedRef, setSubmittedRef] = useState<string | null>(
    savedDraft?.submittedRef ?? null
  );
  const [isMitcExpanded, setIsMitcExpanded] = useState<boolean>(false);
  const [showExitModal, setShowExitModal] = useState<boolean>(false);
  const [companyDropdownOpen, setCompanyDropdownOpen] =
    useState<boolean>(false);

  const [formData, setFormData] = useState<CreditCardFormData>(() => ({
    ...INITIAL_FORM_DATA,
    ...(savedDraft?.formData ?? {}),
    homeAddressDraft: {
      ...EMPTY_ADDRESS,
      ...(savedDraft?.formData?.homeAddressDraft ?? {}),
    },
    workAddressDraft: {
      ...EMPTY_ADDRESS,
      ...(savedDraft?.formData?.workAddressDraft ?? {}),
    },
  }));
  const [errors, setErrors] = useState<FormErrors>({});

  // Persist application draft whenever user edits data, advances step, or submits
  useEffect(() => {
    if (!hasStartedForm && !submittedRef) return;
    try {
      window.localStorage.setItem(
        draftStorageKey,
        JSON.stringify({
          formData,
          currentStep,
          hasStartedForm,
          submittedRef,
        })
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [draftStorageKey, formData, currentStep, hasStartedForm, submittedRef]);

  const savedAddressRecords = useMemo<SavedAddressRecord[]>(() => {
    return Array.isArray(user?.addresses) ? user.addresses : [];
  }, [user]);

  const savedHomeRecords = useMemo(() => {
    const filtered = savedAddressRecords.filter((a) => {
      const kind = (a.addressType ?? a.type ?? a.label ?? "").toLowerCase();
      return !kind || kind.includes("home") || kind.includes("residential");
    });
    return filtered.length > 0 ? filtered : savedAddressRecords;
  }, [savedAddressRecords]);

  const savedWorkRecords = useMemo(() => {
    const filtered = savedAddressRecords.filter((a) => {
      const kind = (a.addressType ?? a.type ?? a.label ?? "").toLowerCase();
      return kind.includes("work") || kind.includes("office");
    });
    return filtered.length > 0 ? filtered : savedAddressRecords;
  }, [savedAddressRecords]);

  const savedHomeOptions = useMemo<string[]>(() => {
    const formatted = savedHomeRecords.map(formatSavedAddress).filter(Boolean);
    const current = formData.currentHomeAddress.trim();
    if (
      current &&
      current !== "+ Add New Home Address" &&
      !formatted.includes(current)
    ) {
      formatted.unshift(current);
    }
    return [...formatted, "+ Add New Home Address"];
  }, [savedHomeRecords, formData.currentHomeAddress]);

  const savedWorkOptions = useMemo<string[]>(() => {
    const formatted = savedWorkRecords.map(formatSavedAddress).filter(Boolean);
    const current = formData.workAddress.trim();
    if (
      current &&
      current !== "+ Add New Work Address" &&
      !formatted.includes(current)
    ) {
      formatted.unshift(current);
    }
    return [...formatted, "+ Add New Work Address"];
  }, [savedWorkRecords, formData.workAddress]);

  const hasAutoPopulatedHomeRef = useRef(false);

  // Auto-populate currentHomeAddress once from the customer's default/first saved home address
  useEffect(() => {
    if (hasAutoPopulatedHomeRef.current || formData.currentHomeAddress) return;
    const defaultHome =
      savedHomeRecords.find((a) => a.isDefault) ?? savedHomeRecords[0];
    const formatted = defaultHome ? formatSavedAddress(defaultHome) : "";
    if (formatted) {
      hasAutoPopulatedHomeRef.current = true;
      setFormData((prev) =>
        prev.currentHomeAddress
          ? prev
          : { ...prev, currentHomeAddress: formatted }
      );
    }
  }, [savedHomeRecords, formData.currentHomeAddress]);

  const hasAutoPopulatedWorkRef = useRef(false);

  // Auto-populate workAddress once from the customer's default/first saved work address
  useEffect(() => {
    if (hasAutoPopulatedWorkRef.current || formData.workAddress) return;
    const defaultWork =
      savedWorkRecords.find((a) => a.isDefault) ?? savedWorkRecords[0];
    const formatted = defaultWork ? formatSavedAddress(defaultWork) : "";
    if (formatted) {
      hasAutoPopulatedWorkRef.current = true;
      setFormData((prev) =>
        prev.workAddress ? prev : { ...prev, workAddress: formatted }
      );
    }
  }, [savedWorkRecords, formData.workAddress]);

  // Sync mobileNo from the customer's saved address / profile details
  useEffect(() => {
    const selectedAddrStr =
      formData.deliveryPreference === "HOME"
        ? formData.currentHomeAddress
        : formData.workAddress;
    const matched = savedAddressRecords.find(
      (a) => formatSavedAddress(a) === selectedAddrStr
    );
    const defaultAddr =
      savedAddressRecords.find((a) => a.isDefault) ?? savedAddressRecords[0];
    const raw =
      matched?.phone ??
      matched?.mobile ??
      defaultAddr?.phone ??
      defaultAddr?.mobile ??
      user?.phone ??
      user?.mobile ??
      "";
    const digits = raw.replace(/\D/g, "").slice(-10);
    if (digits && digits !== formData.mobileNo) {
      setFormData((prev) => ({ ...prev, mobileNo: digits }));
      setErrors((prev) => {
        if (!prev.mobileNo) return prev;
        const next = { ...prev };
        delete next.mobileNo;
        return next;
      });
    }
  }, [
    savedAddressRecords,
    user,
    formData.deliveryPreference,
    formData.currentHomeAddress,
    formData.workAddress,
    formData.mobileNo,
  ]);

  const companyFieldRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isFaqView) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [isFaqView]);

  useEffect(() => {
    const handleScroll = (): void => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.add("cc-hide-scrollbar");
    document.body.classList.add("cc-hide-scrollbar");
    return () => {
      document.documentElement.classList.remove("cc-hide-scrollbar");
      document.body.classList.remove("cc-hide-scrollbar");
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (
        companyFieldRef.current &&
        !companyFieldRef.current.contains(event.target as Node)
      ) {
        setCompanyDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeNameQuery =
    formData.occupationType === "salaried"
      ? formData.companyName
      : formData.businessName;

  const filteredSuggestions = useMemo(() => {
    const q = activeNameQuery.trim().toLowerCase();
    const pool =
      formData.occupationType === "salaried"
        ? COMPANY_SUGGESTIONS
        : BUSINESS_SUGGESTIONS;
    if (!q) return pool.slice(0, 6);
    return pool.filter((item) => item.toLowerCase().includes(q)).slice(0, 7);
  }, [activeNameQuery, formData.occupationType]);

  const markDirty = (): void => {
    if (!hasStartedForm) setHasStartedForm(true);
  };

  const clearError = (key: string): void => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleBackClick = (): void => {
    if (isFormOpen) {
      if (submittedRef) {
        setIsFormOpen(false);
        return;
      }
      if (hasStartedForm) {
        setShowExitModal(true);
        return;
      }
      setIsFormOpen(false);
      return;
    }
    navigate(-1);
  };

  const handleConfirmExit = (): void => {
    setShowExitModal(false);
    setIsFormOpen(false);
  };

  const handleOpenApplication = (): void => {
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFieldChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = event.target;
    markDirty();

    let nextValue = value;
    if (
      name === "totalWorkExperienceInYears" ||
      name === "workExperienceInCurrentOrganization" ||
      name === "yearsInCurrentBusiness"
    ) {
      nextValue = value.replace(/\D/g, "").slice(0, 2);
    } else if (name === "annualIncome") {
      nextValue = value.replace(/\D/g, "").slice(0, 9);
    } else if (name === "mobileNo") {
      nextValue = value.replace(/\D/g, "").slice(0, 10);
    } else if (name === "businessName") {
      nextValue = value.replace(/[^a-zA-Z\s]/g, "");
    }

    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    clearError(name);
  };

  const handleAddressDraftChange = (
    scope: "homeAddressDraft" | "workAddressDraft",
    field: keyof AddressDraft,
    rawValue: string
  ): void => {
    markDirty();
    const val =
      field === "pincode" ? rawValue.replace(/\D/g, "").slice(0, 6) : rawValue;
    setFormData((prev) => ({
      ...prev,
      [scope]: { ...prev[scope], [field]: val },
    }));
    clearError(`${scope}.${field}`);
  };

  const handleOccupationChange = (nextType: OccupationType): void => {
    markDirty();
    setFormData((prev) => ({ ...prev, occupationType: nextType }));
    setCompanyDropdownOpen(false);
    setErrors({});
  };

  const isAddingNewHome = formData.currentHomeAddress === "+ Add New Home Address";
  const isAddingNewWork = formData.workAddress === "+ Add New Work Address";

  const isStep3Ready = useMemo(() => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());
    const homeOk = isAddingNewHome
      ? formData.homeAddressDraft.line1.trim().length >= 3 &&
        formData.homeAddressDraft.line2.trim().length >= 3 &&
        /^\d{6}$/.test(formData.homeAddressDraft.pincode) &&
        formData.homeAddressDraft.city.trim().length >= 2 &&
        formData.homeAddressDraft.state.trim().length >= 2
      : Boolean(formData.currentHomeAddress);

    const workOk = isAddingNewWork
      ? formData.workAddressDraft.line1.trim().length >= 3 &&
        formData.workAddressDraft.line2.trim().length >= 3 &&
        /^\d{6}$/.test(formData.workAddressDraft.pincode) &&
        formData.workAddressDraft.city.trim().length >= 2 &&
        formData.workAddressDraft.state.trim().length >= 2
      : Boolean(formData.workAddress);

    return emailOk && /^\d{10}$/.test(formData.mobileNo) && homeOk && Boolean(formData.residenceType) && workOk && formData.acceptedTerms;
  }, [formData, isAddingNewHome, isAddingNewWork]);

  const validateStep = (step: 1 | 2 | 3): boolean => {
    const nextErrors: FormErrors = {};

    if (step === 1) {
      if (formData.fullName.trim().length < 2) {
        nextErrors.fullName = "Enter your full name as per PAN card.";
      }
      if (!formData.dateOfBirth) {
        nextErrors.dateOfBirth = "Select your date of birth.";
      } else {
        const dob = new Date(formData.dateOfBirth);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const m = today.getMonth() - dob.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age -= 1;
        if (age < 18 || age > 60) {
          nextErrors.dateOfBirth =
            "Applicant age must be between 18 and 60 years.";
        }
      }
      if (formData.fatherFullName.trim().length < 2) {
        nextErrors.fatherFullName = "Enter your father’s first & last name.";
      }
      if (formData.motherFullName.trim().length < 2) {
        nextErrors.motherFullName = "Enter your mother’s first & last name.";
      }
      if (!formData.gender) {
        nextErrors.gender = "Select your gender.";
      }
      if (!formData.education) {
        nextErrors.education = "Select your education level.";
      }
      if (!formData.maritalStatus) {
        nextErrors.maritalStatus = "Select your marital status.";
      }
    }

    if (step === 2) {
      const income = Number(formData.annualIncome);
      if (!formData.occupationType) {
        nextErrors.occupationType = "Select your occupation type.";
      } else if (formData.occupationType === "salaried") {
        if (formData.companyName.trim().length < 2) {
          nextErrors.companyName = "Search and select your company name.";
        }
        const totalExp = Number(formData.totalWorkExperienceInYears);
        const currExp = Number(formData.workExperienceInCurrentOrganization);
        if (!formData.totalWorkExperienceInYears || Number.isNaN(totalExp)) {
          nextErrors.totalWorkExperienceInYears =
            "Enter total work experience in years.";
        }
        if (
          !formData.workExperienceInCurrentOrganization ||
          Number.isNaN(currExp)
        ) {
          nextErrors.workExperienceInCurrentOrganization =
            "Enter experience in current organisation.";
        } else if (currExp > totalExp) {
          nextErrors.workExperienceInCurrentOrganization =
            "Current experience cannot exceed total experience.";
        }
        if (!formData.industryType) {
          nextErrors.industryType = "Select your industry type.";
        }
        if (!formData.employerSector) {
          nextErrors.employerSector = "Select your employer sector.";
        }
        if (!income || income < 180000) {
          nextErrors.annualIncome =
            "Minimum annual income for salaried is ₹1,80,000 (₹15,000/month).";
        }
      } else {
        if (formData.businessName.trim().length < 2) {
          nextErrors.businessName = "Enter your business name (letters only).";
        }
        if (!formData.yearsInCurrentBusiness) {
          nextErrors.yearsInCurrentBusiness =
            "Enter work experience in current business.";
        }
        if (!formData.ownershipType) {
          nextErrors.ownershipType = "Select ownership type.";
        }
        if (!formData.typeOfBusiness) {
          nextErrors.typeOfBusiness = "Select type of business.";
        }
        if (!formData.sourceOfIncome) {
          nextErrors.sourceOfIncome = "Select source of income.";
        }
        if (!income || income < 360000) {
          nextErrors.annualIncome =
            "Minimum annual income for self-employed is ₹3,60,000 (₹30,000/month).";
        }
      }
    }

    if (step === 3) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        nextErrors.email = "Enter a valid email address.";
      }
      if (!/^\d{10}$/.test(formData.mobileNo)) {
        nextErrors.mobileNo = "Enter a valid 10-digit mobile number.";
      }
      if (!formData.currentHomeAddress) {
        nextErrors.currentHomeAddress = "Select or add your home address.";
      }
      if (isAddingNewHome) {
        if (formData.homeAddressDraft.line1.trim().length < 3) {
          nextErrors["homeAddressDraft.line1"] = "Enter house / flat details.";
        }
        if (formData.homeAddressDraft.line2.trim().length < 3) {
          nextErrors["homeAddressDraft.line2"] = "Enter street / area.";
        }
        if (!/^\d{6}$/.test(formData.homeAddressDraft.pincode)) {
          nextErrors["homeAddressDraft.pincode"] = "Enter valid 6-digit PIN.";
        }
        if (formData.homeAddressDraft.city.trim().length < 2) {
          nextErrors["homeAddressDraft.city"] = "Enter city.";
        }
        if (formData.homeAddressDraft.state.trim().length < 2) {
          nextErrors["homeAddressDraft.state"] = "Enter state.";
        }
      }
      if (!formData.residenceType) {
        nextErrors.residenceType = "Select residence type.";
      }
      if (!formData.workAddress) {
        nextErrors.workAddress = "Select or add your work address.";
      }
      if (isAddingNewWork) {
        if (formData.workAddressDraft.line1.trim().length < 3) {
          nextErrors["workAddressDraft.line1"] = "Enter office / building.";
        }
        if (formData.workAddressDraft.line2.trim().length < 3) {
          nextErrors["workAddressDraft.line2"] = "Enter area / locality.";
        }
        if (!/^\d{6}$/.test(formData.workAddressDraft.pincode)) {
          nextErrors["workAddressDraft.pincode"] = "Enter valid 6-digit PIN.";
        }
        if (formData.workAddressDraft.city.trim().length < 2) {
          nextErrors["workAddressDraft.city"] = "Enter city.";
        }
        if (formData.workAddressDraft.state.trim().length < 2) {
          nextErrors["workAddressDraft.state"] = "Enter state.";
        }
      }
      if (
        formData.workEmail.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.workEmail.trim())
      ) {
        nextErrors.workEmail = "Enter a valid work email address.";
      }
      if (!formData.acceptedTerms) {
        nextErrors.acceptedTerms =
          "Please accept the MITC and Terms & Conditions to proceed.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNextStep = (): void => {
    if (!validateStep(currentStep)) return;
    setCurrentStep((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : prev));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevStep = (): void => {
    setCurrentStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : prev));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (currentStep < 3) {
      handleNextStep();
      return;
    }
    if (!validateStep(3)) return;
    setSubmittedRef(generateRefId());
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const ctaLabel = submittedRef
    ? "View Application Status"
    : hasStartedForm
      ? "Resume Application"
      : "Apply Now";

  /* ------------------------------------------------------------------------
     RENDER: Full-page Bank FAQs & MITC (/credit-card/apply/bank-faq)
     ------------------------------------------------------------------------ */
  if (isFaqView) {
    return (
      <div className="cc-page">
        <div className="cc-shell cc-faq-page-shell">
          <header className="cc-form-header">
            <button
              type="button"
              className="cc-header-back-btn"
              onClick={() => navigate("/credit-card/apply")}
              aria-label="Back to Credit Card details"
            >
              <BackArrowIcon />
            </button>
            <h1 className="cc-form-header-title">FAQs &amp; Terms (MITC)</h1>
          </header>

          <main className="cc-faq-page-body">
            {[...PRIMARY_FAQS, ...EXTRA_FAQS].map((faq) => (
              <article key={faq.id} className="cc-qa-item">
                <h3>{faq.question}</h3>
                {faq.answer.map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
                {faq.readMoreText && (
                  <p className="cc-mitc-expanded">{faq.readMoreText}</p>
                )}
              </article>
            ))}
          </main>

        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
     RENDER: 3-Step Application Flow (matches reference screenshots)
     ------------------------------------------------------------------------ */
  if (isFormOpen) {
    return (
      <div className="cc-page">
        <div className="cc-shell cc-app-container">
          <header className="cc-form-header">
            <button
              type="button"
              className="cc-header-back-btn"
              onClick={handleBackClick}
              aria-label="Go back"
            >
              <BackArrowIcon />
            </button>
            <div className="cc-form-header-text">
              <h1 className="cc-form-header-title">
                ShopEase Partner Axis Bank Credit Card
              </h1>
              <span className="cc-form-header-subtitle">
                Complete Your Application
              </span>
            </div>
          </header>

          {submittedRef ? (
            <div className="cc-success-panel">
              <CheckCircleIcon />
              <h2 className="cc-success-title">Application Received</h2>
              <p className="cc-success-copy">
                Thank you, <strong>{formData.fullName}</strong>. Your ShopEase
                Partner Axis Bank Credit Card application has been submitted for
                review.
              </p>

              <div className="cc-ref-card">
                <div className="cc-ref-row">
                  <span>Application Reference</span>
                  <strong>{submittedRef}</strong>
                </div>
                <div className="cc-ref-row">
                  <span>Occupation</span>
                  <strong>
                    {formData.occupationType === "salaried"
                      ? "Salaried"
                      : "Self-Employed"}
                  </strong>
                </div>
                <div className="cc-ref-row">
                  <span>
                    {formData.occupationType === "salaried"
                      ? "Company"
                      : "Business"}
                  </span>
                  <strong>
                    {formData.occupationType === "salaried"
                      ? formData.companyName
                      : formData.businessName}
                  </strong>
                </div>
                <div className="cc-ref-row">
                  <span>Card Delivery To</span>
                  <strong>
                    {formData.deliveryPreference === "HOME"
                      ? "Home Address"
                      : "Work Address"}
                  </strong>
                </div>
                <div className="cc-ref-row">
                  <span>Next Step</span>
                  <strong>Video KYC Verification</strong>
                </div>
              </div>

              <p className="cc-success-note">
                Physical card will be dispatched within 7 to 10 business days
                after bank approval and Video KYC completion.
              </p>

              <button
                type="button"
                className="cc-primary-btn"
                onClick={() => setIsFormOpen(false)}
              >
                Back to Card Benefits
              </button>
            </div>
          ) : (
            <form
              className="cc-form-container"
              onSubmit={handleSubmit}
              noValidate
            >
              {/* Rounded Burgundy Banner + Gradient 3-Segment Progress Bar */}
              <div className="cc-step-banner-wrap">
                <div className="cc-step-banner">
                  <svg
                    className="cc-banner-swirl"
                    viewBox="0 0 440 96"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M240 120 C290 10, 360 110, 450 -10"
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M260 126 C310 18, 380 118, 460 -2"
                      stroke="rgba(255,255,255,0.11)"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M280 132 C330 26, 400 124, 470 8"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="1.2"
                    />
                  </svg>
                  <MiniBannerCard />
                  <div className="cc-step-banner-text">
                    <p className="cc-step-banner-title">
                      Get 7.5% cashback on every order
                    </p>
                    <p className="cc-step-banner-desc">
                      With ShopEase Partner Axis Bank Credit Card
                    </p>
                  </div>
                </div>

                <div
                  className="cc-progress-track"
                  role="progressbar"
                  aria-valuemin={1}
                  aria-valuemax={3}
                  aria-valuenow={currentStep}
                >
                  <span
                    className={`cc-progress-segment ${
                      currentStep >= 1 ? "is-active" : ""
                    }`}
                  />
                  <span
                    className={`cc-progress-segment ${
                      currentStep >= 2 ? "is-active" : ""
                    }`}
                  />
                  <span
                    className={`cc-progress-segment ${
                      currentStep >= 3 ? "is-active" : ""
                    }`}
                  />
                </div>
              </div>

              {/* ---------------- STEP 1: PERSONAL DETAILS ---------------- */}
              {currentStep === 1 && (
                <div className="cc-form-body">
                  <section className="cc-form-section">
                    <h2 className="cc-form-section-title">Personal Details</h2>

                    <div className="cc-float-field">
                      <input
                        id="cc-fullName"
                        type="text"
                        name="fullName"
                        maxLength={50}
                        placeholder=" "
                        value={formData.fullName}
                        onChange={handleFieldChange}
                        className={`cc-float-input ${
                          errors.fullName ? "has-error" : ""
                        }`}
                      />
                      <label htmlFor="cc-fullName" className="cc-notch-label">
                        Full Name<span className="cc-req">*</span>
                      </label>
                      {errors.fullName && (
                        <p className="cc-field-error">{errors.fullName}</p>
                      )}
                    </div>

                    <ResponsiveDateField
                      label="Date of Birth"
                      value={formData.dateOfBirth}
                      helperText="As per PAN card"
                      required
                      error={errors.dateOfBirth}
                      onChange={(iso) => {
                        markDirty();
                        setFormData((prev) => ({ ...prev, dateOfBirth: iso }));
                        clearError("dateOfBirth");
                      }}
                    />

                    <div className="cc-float-field">
                      <input
                        id="cc-fatherName"
                        type="text"
                        name="fatherFullName"
                        placeholder=" "
                        value={formData.fatherFullName}
                        onChange={handleFieldChange}
                        className={`cc-float-input ${
                          errors.fatherFullName ? "has-error" : ""
                        }`}
                      />
                      <label htmlFor="cc-fatherName" className="cc-notch-label">
                        Father’s First &amp; Last Name
                        <span className="cc-req">*</span>
                      </label>
                      {errors.fatherFullName && (
                        <p className="cc-field-error">
                          {errors.fatherFullName}
                        </p>
                      )}
                    </div>

                    <div className="cc-float-field">
                      <input
                        id="cc-motherName"
                        type="text"
                        name="motherFullName"
                        placeholder=" "
                        value={formData.motherFullName}
                        onChange={handleFieldChange}
                        className={`cc-float-input ${
                          errors.motherFullName ? "has-error" : ""
                        }`}
                      />
                      <label htmlFor="cc-motherName" className="cc-notch-label">
                        Mother’s First &amp; Last Name
                        <span className="cc-req">*</span>
                      </label>
                      {errors.motherFullName && (
                        <p className="cc-field-error">
                          {errors.motherFullName}
                        </p>
                      )}
                    </div>
                  </section>

                  <section className="cc-form-section">
                    <div className="cc-pills-block">
                      <span className="cc-pills-label">
                        Gender<span className="cc-req">*</span>
                      </span>
                      <div className="cc-pills-grid-3">
                        {(
                          [
                            { value: "MALE", label: "Male", icon: "male" },
                            {
                              value: "FEMALE",
                              label: "Female",
                              icon: "female",
                            },
                            { value: "OTHER", label: "Other", icon: "other" },
                          ] as const
                        ).map((opt) => {
                          const selected = formData.gender === opt.value;
                          return (
                            <label
                              key={opt.value}
                              className={`cc-pill-chip ${
                                selected ? "is-selected" : ""
                              }`}
                            >
                              <input
                                type="radio"
                                name="gender"
                                value={opt.value}
                                checked={selected}
                                onChange={() => {
                                  markDirty();
                                  setFormData((prev) => ({
                                    ...prev,
                                    gender: opt.value,
                                  }));
                                  clearError("gender");
                                }}
                                className="cc-sr-only"
                              />
                              {selected ? (
                                <RedTickIcon />
                              ) : (
                                <PillMiniIcon kind={opt.icon} />
                              )}
                              <span>{opt.label}</span>
                            </label>
                          );
                        })}
                      </div>
                      {errors.gender && (
                        <p className="cc-field-error">{errors.gender}</p>
                      )}
                    </div>

                    <div className="cc-pills-block">
                      <span className="cc-pills-label">
                        Education<span className="cc-req">*</span>
                      </span>
                      <div className="cc-pills-grid-3">
                        {(
                          [
                            {
                              value: "UNDERGRADUATE",
                              label: "12th Pass",
                              icon: "backpack",
                            },
                            {
                              value: "GRADUATE",
                              label: "Bachelors",
                              icon: "cap",
                            },
                            {
                              value: "POSTGRADUATE",
                              label: "Masters",
                              icon: "cap",
                            },
                          ] as const
                        ).map((opt) => {
                          const selected = formData.education === opt.value;
                          return (
                            <label
                              key={opt.value}
                              className={`cc-pill-chip ${
                                selected ? "is-selected" : ""
                              }`}
                            >
                              <input
                                type="radio"
                                name="education"
                                value={opt.value}
                                checked={selected}
                                onChange={() => {
                                  markDirty();
                                  setFormData((prev) => ({
                                    ...prev,
                                    education: opt.value,
                                  }));
                                  clearError("education");
                                }}
                                className="cc-sr-only"
                              />
                              {selected ? (
                                <RedTickIcon />
                              ) : (
                                <PillMiniIcon kind={opt.icon} />
                              )}
                              <span>{opt.label}</span>
                            </label>
                          );
                        })}
                      </div>
                      {errors.education && (
                        <p className="cc-field-error">{errors.education}</p>
                      )}
                    </div>

                    <div className="cc-pills-block">
                      <span className="cc-pills-label">
                        Marital Status<span className="cc-req">*</span>
                      </span>
                      <div className="cc-pills-grid-2">
                        {(
                          [
                            {
                              value: "MARRIED",
                              label: "Married",
                              icon: "ring",
                            },
                            {
                              value: "UNMARRIED",
                              label: "Unmarried",
                              icon: "ring",
                            },
                          ] as const
                        ).map((opt) => {
                          const selected = formData.maritalStatus === opt.value;
                          return (
                            <label
                              key={opt.value}
                              className={`cc-pill-chip ${
                                selected ? "is-selected" : ""
                              }`}
                            >
                              <input
                                type="radio"
                                name="maritalStatus"
                                value={opt.value}
                                checked={selected}
                                onChange={() => {
                                  markDirty();
                                  setFormData((prev) => ({
                                    ...prev,
                                    maritalStatus: opt.value,
                                  }));
                                  clearError("maritalStatus");
                                }}
                                className="cc-sr-only"
                              />
                              {selected ? (
                                <RedTickIcon />
                              ) : (
                                <PillMiniIcon kind={opt.icon} />
                              )}
                              <span>{opt.label}</span>
                            </label>
                          );
                        })}
                      </div>
                      {errors.maritalStatus && (
                        <p className="cc-field-error">{errors.maritalStatus}</p>
                      )}
                    </div>
                  </section>
                </div>
              )}

              {/* ---------------- STEP 2: EMPLOYMENT DETAILS ---------------- */}
              {currentStep === 2 && (
                <div className="cc-form-body">
                  <section className="cc-form-section">
                    <h2 className="cc-form-section-title">Occupation Type</h2>
                    <div className="cc-radio-inline-group">
                      <label
                        className={`cc-radio-inline ${
                          formData.occupationType === "salaried"
                            ? "is-selected"
                            : ""
                        }`}
                      >
                        <RadioCircleIcon
                          selected={formData.occupationType === "salaried"}
                        />
                        <input
                          type="radio"
                          name="occupationType"
                          value="salaried"
                          checked={formData.occupationType === "salaried"}
                          onChange={() => handleOccupationChange("salaried")}
                          className="cc-sr-only"
                        />
                        <span>Salaried</span>
                      </label>

                      <label
                        className={`cc-radio-inline ${
                          formData.occupationType === "selfEmployed"
                            ? "is-selected"
                            : ""
                        }`}
                      >
                        <RadioCircleIcon
                          selected={formData.occupationType === "selfEmployed"}
                        />
                        <input
                          type="radio"
                          name="occupationType"
                          value="selfEmployed"
                          checked={formData.occupationType === "selfEmployed"}
                          onChange={() =>
                            handleOccupationChange("selfEmployed")
                          }
                          className="cc-sr-only"
                        />
                        <span>Self-Employed</span>
                      </label>
                    </div>

                    {errors.occupationType && (
                      <p className="cc-field-error">{errors.occupationType}</p>
                    )}

                    {formData.occupationType === "" ? null : formData.occupationType === "salaried" ? (
                      <div className="cc-fields-stack">
                        {/* Fuzzy Search Company Name */}
                        <div className="cc-fuzzy-wrap" ref={companyFieldRef}>
                          <div className="cc-float-field">
                            <input
                              id="cc-companyName"
                              type="text"
                              name="companyName"
                              placeholder=" "
                              autoComplete="off"
                              value={formData.companyName}
                              onFocus={() => setCompanyDropdownOpen(true)}
                              onChange={(e) => {
                                handleFieldChange(e);
                                setCompanyDropdownOpen(true);
                              }}
                              className={`cc-float-input ${
                                errors.companyName ? "has-error" : ""
                              }`}
                            />
                            <label
                              htmlFor="cc-companyName"
                              className="cc-notch-label"
                            >
                              Company Name<span className="cc-req">*</span>
                            </label>
                          </div>

                          {companyDropdownOpen && (
                            <ul className="cc-fuzzy-dropdown" role="listbox">
                              {filteredSuggestions.map((company) => (
                                <li key={company}>
                                  <button
                                    type="button"
                                    className="cc-fuzzy-item"
                                    onClick={() => {
                                      markDirty();
                                      setFormData((prev) => ({
                                        ...prev,
                                        companyName: company,
                                      }));
                                      clearError("companyName");
                                      setCompanyDropdownOpen(false);
                                    }}
                                  >
                                    {company}
                                  </button>
                                </li>
                              ))}
                              {formData.companyName.trim().length >= 2 &&
                                !filteredSuggestions.some(
                                  (c) =>
                                    c.toLowerCase() ===
                                    formData.companyName.trim().toLowerCase()
                                ) && (
                                  <li>
                                    <button
                                      type="button"
                                      className="cc-fuzzy-item is-custom"
                                      onClick={() => {
                                        setCompanyDropdownOpen(false);
                                        clearError("companyName");
                                      }}
                                    >
                                      Use “{formData.companyName.trim()}”
                                    </button>
                                  </li>
                                )}
                            </ul>
                          )}
                          {errors.companyName && (
                            <p className="cc-field-error">
                              {errors.companyName}
                            </p>
                          )}
                        </div>

                        <div className="cc-float-field">
                          <input
                            id="cc-totalExp"
                            type="text"
                            name="totalWorkExperienceInYears"
                            inputMode="numeric"
                            maxLength={2}
                            placeholder=" "
                            value={formData.totalWorkExperienceInYears}
                            onChange={handleFieldChange}
                            className={`cc-float-input ${
                              errors.totalWorkExperienceInYears
                                ? "has-error"
                                : ""
                            }`}
                          />
                          <label
                            htmlFor="cc-totalExp"
                            className="cc-notch-label"
                          >
                            Total Work Experience in Years
                            <span className="cc-req">*</span>
                          </label>
                          {errors.totalWorkExperienceInYears && (
                            <p className="cc-field-error">
                              {errors.totalWorkExperienceInYears}
                            </p>
                          )}
                        </div>

                        <div className="cc-float-field">
                          <input
                            id="cc-currExp"
                            type="text"
                            name="workExperienceInCurrentOrganization"
                            inputMode="numeric"
                            maxLength={2}
                            placeholder=" "
                            value={formData.workExperienceInCurrentOrganization}
                            onChange={handleFieldChange}
                            className={`cc-float-input ${
                              errors.workExperienceInCurrentOrganization
                                ? "has-error"
                                : ""
                            }`}
                          />
                          <label htmlFor="cc-currExp" className="cc-notch-label">
                            Work Experience in Current Organisation in Years
                            <span className="cc-req">*</span>
                          </label>
                          {errors.workExperienceInCurrentOrganization && (
                            <p className="cc-field-error">
                              {errors.workExperienceInCurrentOrganization}
                            </p>
                          )}
                        </div>

                        <div
                          className={`cc-reusable-field ${
                            errors.industryType ? "has-error" : ""
                          }`}
                        >
                          <label
                            htmlFor="cc-industryType"
                            className={`cc-notch-label ${
                              formData.industryType ? "is-floated" : ""
                            }`}
                          >
                            Industry Type<span className="cc-req">*</span>
                          </label>
                          <ResponsiveDropdown
                            id="cc-industryType"
                            label="Industry Type"
                            value={formData.industryType}
                            options={toDropdownOptions(INDUSTRY_OPTIONS)}
                            placeholder=""
                            ariaLabel="Industry Type"
                            onChange={(val) => {
                              markDirty();
                              setFormData((prev) => ({
                                ...prev,
                                industryType: val,
                              }));
                              clearError("industryType");
                            }}
                          />
                          {errors.industryType && (
                            <p className="cc-field-error">{errors.industryType}</p>
                          )}
                        </div>

                        <div
                          className={`cc-reusable-field ${
                            errors.employerSector ? "has-error" : ""
                          }`}
                        >
                          <label
                            htmlFor="cc-employerSector"
                            className={`cc-notch-label ${
                              formData.employerSector ? "is-floated" : ""
                            }`}
                          >
                            Employer Sector<span className="cc-req">*</span>
                          </label>
                          <ResponsiveDropdown
                            id="cc-employerSector"
                            label="Employer Sector"
                            value={formData.employerSector}
                            options={toDropdownOptions(EMPLOYER_SECTOR_OPTIONS)}
                            placeholder=""
                            ariaLabel="Employer Sector"
                            onChange={(val) => {
                              markDirty();
                              setFormData((prev) => ({
                                ...prev,
                                employerSector: val,
                              }));
                              clearError("employerSector");
                            }}
                          />
                          {errors.employerSector && (
                            <p className="cc-field-error">{errors.employerSector}</p>
                          )}
                        </div>

                        <div className="cc-float-field">
                          <input
                            id="cc-annualIncome"
                            type="text"
                            name="annualIncome"
                            inputMode="numeric"
                            placeholder=" "
                            value={formatIndianNumber(formData.annualIncome)}
                            onChange={handleFieldChange}
                            className={`cc-float-input ${
                              errors.annualIncome ? "has-error" : ""
                            }`}
                          />
                          <label
                            htmlFor="cc-annualIncome"
                            className="cc-notch-label"
                          >
                            Annual Income<span className="cc-req">*</span>
                          </label>
                          {errors.annualIncome && (
                            <p className="cc-field-error">
                              {errors.annualIncome}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="cc-fields-stack">
                        {/* Self-Employed Fuzzy Business Name */}
                        <div className="cc-fuzzy-wrap" ref={companyFieldRef}>
                          <div className="cc-float-field">
                            <input
                              id="cc-businessName"
                              type="text"
                              name="businessName"
                              placeholder=" "
                              autoComplete="off"
                              value={formData.businessName}
                              onFocus={() => setCompanyDropdownOpen(true)}
                              onChange={(e) => {
                                handleFieldChange(e);
                                setCompanyDropdownOpen(true);
                              }}
                              className={`cc-float-input ${
                                errors.businessName ? "has-error" : ""
                              }`}
                            />
                            <label
                              htmlFor="cc-businessName"
                              className="cc-notch-label"
                            >
                              Name of Business<span className="cc-req">*</span>
                            </label>
                          </div>
                          <span className="cc-field-helper">
                            Enter alphabetic characters only
                          </span>

                          {companyDropdownOpen && (
                            <ul className="cc-fuzzy-dropdown" role="listbox">
                              {filteredSuggestions.map((biz) => (
                                <li key={biz}>
                                  <button
                                    type="button"
                                    className="cc-fuzzy-item"
                                    onClick={() => {
                                      markDirty();
                                      setFormData((prev) => ({
                                        ...prev,
                                        businessName: biz,
                                      }));
                                      clearError("businessName");
                                      setCompanyDropdownOpen(false);
                                    }}
                                  >
                                    {biz}
                                  </button>
                                </li>
                              ))}
                              {formData.businessName.trim().length >= 2 &&
                                !filteredSuggestions.some(
                                  (b) =>
                                    b.toLowerCase() ===
                                    formData.businessName.trim().toLowerCase()
                                ) && (
                                  <li>
                                    <button
                                      type="button"
                                      className="cc-fuzzy-item is-custom"
                                      onClick={() => {
                                        setCompanyDropdownOpen(false);
                                        clearError("businessName");
                                      }}
                                    >
                                      Use “{formData.businessName.trim()}”
                                    </button>
                                  </li>
                                )}
                            </ul>
                          )}
                          {errors.businessName && (
                            <p className="cc-field-error">
                              {errors.businessName}
                            </p>
                          )}
                        </div>

                        <div className="cc-float-field">
                          <input
                            id="cc-yearsInCurrentBusiness"
                            type="text"
                            name="yearsInCurrentBusiness"
                            inputMode="numeric"
                            maxLength={2}
                            placeholder=" "
                            value={formData.yearsInCurrentBusiness}
                            onChange={handleFieldChange}
                            className={`cc-float-input ${
                              errors.yearsInCurrentBusiness ? "has-error" : ""
                            }`}
                          />
                          <label
                            htmlFor="cc-yearsInCurrentBusiness"
                            className="cc-notch-label"
                          >
                            Work Experience in Current Business in Years
                            <span className="cc-req">*</span>
                          </label>
                          {errors.yearsInCurrentBusiness && (
                            <p className="cc-field-error">
                              {errors.yearsInCurrentBusiness}
                            </p>
                          )}
                        </div>

                        <div
                          className={`cc-reusable-field ${
                            errors.ownershipType ? "has-error" : ""
                          }`}
                        >
                          <label
                            htmlFor="cc-ownershipType"
                            className={`cc-notch-label ${
                              formData.ownershipType ? "is-floated" : ""
                            }`}
                          >
                            Ownership Type<span className="cc-req">*</span>
                          </label>
                          <ResponsiveDropdown
                            id="cc-ownershipType"
                            label="Ownership Type"
                            value={formData.ownershipType}
                            options={toDropdownOptions(OWNERSHIP_TYPE_OPTIONS)}
                            placeholder=""
                            ariaLabel="Ownership Type"
                            onChange={(val) => {
                              markDirty();
                              setFormData((prev) => ({
                                ...prev,
                                ownershipType: val,
                              }));
                              clearError("ownershipType");
                            }}
                          />
                          {errors.ownershipType && (
                            <p className="cc-field-error">{errors.ownershipType}</p>
                          )}
                        </div>

                        <div
                          className={`cc-reusable-field ${
                            errors.typeOfBusiness ? "has-error" : ""
                          }`}
                        >
                          <label
                            htmlFor="cc-typeOfBusiness"
                            className={`cc-notch-label ${
                              formData.typeOfBusiness ? "is-floated" : ""
                            }`}
                          >
                            Type of Business<span className="cc-req">*</span>
                          </label>
                          <ResponsiveDropdown
                            id="cc-typeOfBusiness"
                            label="Type of Business"
                            value={formData.typeOfBusiness}
                            options={toDropdownOptions(TYPE_OF_BUSINESS_OPTIONS)}
                            placeholder=""
                            ariaLabel="Type of Business"
                            onChange={(val) => {
                              markDirty();
                              setFormData((prev) => ({
                                ...prev,
                                typeOfBusiness: val,
                              }));
                              clearError("typeOfBusiness");
                            }}
                          />
                          {errors.typeOfBusiness && (
                            <p className="cc-field-error">{errors.typeOfBusiness}</p>
                          )}
                        </div>

                        <div
                          className={`cc-reusable-field ${
                            errors.sourceOfIncome ? "has-error" : ""
                          }`}
                        >
                          <label
                            htmlFor="cc-sourceOfIncome"
                            className={`cc-notch-label ${
                              formData.sourceOfIncome ? "is-floated" : ""
                            }`}
                          >
                            Source of Income<span className="cc-req">*</span>
                          </label>
                          <ResponsiveDropdown
                            id="cc-sourceOfIncome"
                            label="Source of Income"
                            value={formData.sourceOfIncome}
                            options={toDropdownOptions(SOURCE_OF_INCOME_OPTIONS)}
                            placeholder=""
                            ariaLabel="Source of Income"
                            onChange={(val) => {
                              markDirty();
                              setFormData((prev) => ({
                                ...prev,
                                sourceOfIncome: val,
                              }));
                              clearError("sourceOfIncome");
                            }}
                          />
                          {errors.sourceOfIncome && (
                            <p className="cc-field-error">{errors.sourceOfIncome}</p>
                          )}
                        </div>

                        <div className="cc-float-field">
                          <input
                            id="cc-annualIncome-se"
                            type="text"
                            name="annualIncome"
                            inputMode="numeric"
                            placeholder=" "
                            value={formatIndianNumber(formData.annualIncome)}
                            onChange={handleFieldChange}
                            className={`cc-float-input ${
                              errors.annualIncome ? "has-error" : ""
                            }`}
                          />
                          <label
                            htmlFor="cc-annualIncome-se"
                            className="cc-notch-label"
                          >
                            Annual Income<span className="cc-req">*</span>
                          </label>
                          {errors.annualIncome && (
                            <p className="cc-field-error">
                              {errors.annualIncome}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* ---------------- STEP 3: DELIVERY & CONTACT DETAILS ---------------- */}
              {currentStep === 3 && (
                <div className="cc-form-body">
                  <section className="cc-form-section">
                    <h2 className="cc-delivery-title">
                      Where do you want your card to be delivered?
                    </h2>
                    <div className="cc-pills-grid-2">
                      <label
                        className={`cc-pill-chip ${
                          formData.deliveryPreference === "HOME"
                            ? "is-selected"
                            : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryPreference"
                          value="HOME"
                          checked={formData.deliveryPreference === "HOME"}
                          onChange={() => {
                            markDirty();
                            setFormData((prev) => ({
                              ...prev,
                              deliveryPreference: "HOME",
                            }));
                          }}
                          className="cc-sr-only"
                        />
                        {formData.deliveryPreference === "HOME" ? (
                          <RedTickIcon />
                        ) : (
                          <HomeOutlineIcon />
                        )}
                        <span>Home Address</span>
                      </label>

                      <label
                        className={`cc-pill-chip ${
                          formData.deliveryPreference === "WORK"
                            ? "is-selected"
                            : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryPreference"
                          value="WORK"
                          checked={formData.deliveryPreference === "WORK"}
                          onChange={() => {
                            markDirty();
                            setFormData((prev) => ({
                              ...prev,
                              deliveryPreference: "WORK",
                            }));
                          }}
                          className="cc-sr-only"
                        />
                        {formData.deliveryPreference === "WORK" ? (
                          <RedTickIcon />
                        ) : (
                          <BuildingOutlineIcon />
                        )}
                        <span>Work Address</span>
                      </label>
                    </div>

                    <h3 className="cc-sub-section-title">
                      Primary Contact Details
                    </h3>

                    <div className="cc-float-field cc-with-leading-icon">
                      <span className="cc-leading-icon">
                        <MailIcon />
                      </span>
                      <input
                        id="cc-email"
                        type="email"
                        name="email"
                        placeholder=" "
                        value={formData.email}
                        onChange={handleFieldChange}
                        className={`cc-float-input ${
                          errors.email ? "has-error" : ""
                        }`}
                      />
                      <label htmlFor="cc-email" className="cc-notch-label">
                        Email<span className="cc-req">*</span>
                      </label>
                      <span className="cc-field-helper">
                        All communications will be sent to this Email ID
                      </span>
                      {errors.email && (
                        <p className="cc-field-error">{errors.email}</p>
                      )}
                    </div>

                    <div className="cc-float-field">
                      <input
                        id="cc-mobile"
                        type="text"
                        name="mobileNo"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder=" "
                        value={formData.mobileNo}
                        disabled
                        readOnly
                        className={`cc-float-input is-disabled ${
                          errors.mobileNo ? "has-error" : ""
                        }`}
                      />
                      <label htmlFor="cc-mobile" className={`cc-notch-label ${formData.mobileNo ? "is-floated" : ""}`}>
                        Mobile No.<span className="cc-req">*</span>
                      </label>
                      <span className="cc-field-helper">
                        An OTP will be sent to this mobile number
                      </span>
                      {errors.mobileNo && (
                        <p className="cc-field-error">{errors.mobileNo}</p>
                      )}
                    </div>

                    <div
                      className={`cc-reusable-field ${
                        errors.currentHomeAddress ? "has-error" : ""
                      }`}
                    >
                      <label
                        htmlFor="cc-currentHomeAddress"
                        className={`cc-notch-label ${
                          formData.currentHomeAddress ? "is-floated" : ""
                        }`}
                      >
                        Current Home Address<span className="cc-req">*</span>
                      </label>
                      <ResponsiveDropdown
                        id="cc-currentHomeAddress"
                        label="Current Home Address"
                        value={formData.currentHomeAddress}
                        options={toDropdownOptions(savedHomeOptions)}
                        placeholder=""
                        ariaLabel="Current Home Address"
                        onChange={(val) => {
                          markDirty();
                          setFormData((prev) => ({
                            ...prev,
                            currentHomeAddress: val,
                          }));
                          clearError("currentHomeAddress");
                        }}
                      />
                      {errors.currentHomeAddress && (
                        <p className="cc-field-error">{errors.currentHomeAddress}</p>
                      )}
                    </div>

                    {isAddingNewHome && (
                      <div className="cc-inline-addr-box">
                        <div className="cc-float-field">
                          <input
                            type="text"
                            placeholder=" "
                            value={formData.homeAddressDraft.line1}
                            onChange={(e) =>
                              handleAddressDraftChange(
                                "homeAddressDraft",
                                "line1",
                                e.target.value
                              )
                            }
                            className={`cc-float-input ${
                              errors["homeAddressDraft.line1"]
                                ? "has-error"
                                : ""
                            }`}
                          />
                          <label className="cc-notch-label">
                            House / Flat / Building
                            <span className="cc-req">*</span>
                          </label>
                          {errors["homeAddressDraft.line1"] && (
                            <p className="cc-field-error">
                              {errors["homeAddressDraft.line1"]}
                            </p>
                          )}
                        </div>
                        <div className="cc-float-field">
                          <input
                            type="text"
                            placeholder=" "
                            value={formData.homeAddressDraft.line2}
                            onChange={(e) =>
                              handleAddressDraftChange(
                                "homeAddressDraft",
                                "line2",
                                e.target.value
                              )
                            }
                            className={`cc-float-input ${
                              errors["homeAddressDraft.line2"]
                                ? "has-error"
                                : ""
                            }`}
                          />
                          <label className="cc-notch-label">
                            Street / Area / Locality
                            <span className="cc-req">*</span>
                          </label>
                          {errors["homeAddressDraft.line2"] && (
                            <p className="cc-field-error">
                              {errors["homeAddressDraft.line2"]}
                            </p>
                          )}
                        </div>
                        <div className="cc-field-grid-2">
                          <div className="cc-float-field">
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              placeholder=" "
                              value={formData.homeAddressDraft.pincode}
                              onChange={(e) =>
                                handleAddressDraftChange(
                                  "homeAddressDraft",
                                  "pincode",
                                  e.target.value
                                )
                              }
                              className={`cc-float-input ${
                                errors["homeAddressDraft.pincode"]
                                  ? "has-error"
                                  : ""
                              }`}
                            />
                            <label className="cc-notch-label">
                              PIN Code<span className="cc-req">*</span>
                            </label>
                          </div>
                          <div className="cc-float-field">
                            <input
                              type="text"
                              placeholder=" "
                              value={formData.homeAddressDraft.city}
                              onChange={(e) =>
                                handleAddressDraftChange(
                                  "homeAddressDraft",
                                  "city",
                                  e.target.value
                                )
                              }
                              className={`cc-float-input ${
                                errors["homeAddressDraft.city"]
                                  ? "has-error"
                                  : ""
                              }`}
                            />
                            <label className="cc-notch-label">
                              City<span className="cc-req">*</span>
                            </label>
                          </div>
                        </div>
                        <div className="cc-float-field">
                          <input
                            type="text"
                            placeholder=" "
                            value={formData.homeAddressDraft.state}
                            onChange={(e) =>
                              handleAddressDraftChange(
                                "homeAddressDraft",
                                "state",
                                e.target.value
                              )
                            }
                            className={`cc-float-input ${
                              errors["homeAddressDraft.state"]
                                ? "has-error"
                                : ""
                            }`}
                          />
                          <label className="cc-notch-label">
                            State<span className="cc-req">*</span>
                          </label>
                        </div>
                      </div>
                    )}

                    <div
                      className={`cc-reusable-field ${
                        errors.residenceType ? "has-error" : ""
                      }`}
                    >
                      <label
                        htmlFor="cc-residenceType"
                        className={`cc-notch-label ${
                          formData.residenceType ? "is-floated" : ""
                        }`}
                      >
                        Residence Type<span className="cc-req">*</span>
                      </label>
                      <ResponsiveDropdown
                        id="cc-residenceType"
                        label="Residence Type"
                        value={formData.residenceType}
                        options={toDropdownOptions(RESIDENCE_TYPE_OPTIONS)}
                        placeholder=""
                        ariaLabel="Residence Type"
                        onChange={(val) => {
                          markDirty();
                          setFormData((prev) => ({
                            ...prev,
                            residenceType: val,
                          }));
                          clearError("residenceType");
                        }}
                      />
                      {errors.residenceType && (
                        <p className="cc-field-error">{errors.residenceType}</p>
                      )}
                    </div>

                    <h3 className="cc-sub-section-title">Work Details</h3>

                    <div
                      className={`cc-reusable-field ${
                        errors.workAddress ? "has-error" : ""
                      }`}
                    >
                      <label
                        htmlFor="cc-workAddress"
                        className={`cc-notch-label ${
                          formData.workAddress ? "is-floated" : ""
                        }`}
                      >
                        Work Address<span className="cc-req">*</span>
                      </label>
                      <ResponsiveDropdown
                        id="cc-workAddress"
                        label="Work Address"
                        value={formData.workAddress}
                        options={toDropdownOptions(savedWorkOptions)}
                        placeholder=""
                        ariaLabel="Work Address"
                        onChange={(val) => {
                          markDirty();
                          setFormData((prev) => ({
                            ...prev,
                            workAddress: val,
                          }));
                          clearError("workAddress");
                        }}
                      />
                      {errors.workAddress && (
                        <p className="cc-field-error">{errors.workAddress}</p>
                      )}
                    </div>

                    {isAddingNewWork && (
                      <div className="cc-inline-addr-box">
                        <div className="cc-float-field">
                          <input
                            type="text"
                            placeholder=" "
                            value={formData.workAddressDraft.line1}
                            onChange={(e) =>
                              handleAddressDraftChange(
                                "workAddressDraft",
                                "line1",
                                e.target.value
                              )
                            }
                            className={`cc-float-input ${
                              errors["workAddressDraft.line1"]
                                ? "has-error"
                                : ""
                            }`}
                          />
                          <label className="cc-notch-label">
                            Office / Building Name
                            <span className="cc-req">*</span>
                          </label>
                        </div>
                        <div className="cc-float-field">
                          <input
                            type="text"
                            placeholder=" "
                            value={formData.workAddressDraft.line2}
                            onChange={(e) =>
                              handleAddressDraftChange(
                                "workAddressDraft",
                                "line2",
                                e.target.value
                              )
                            }
                            className={`cc-float-input ${
                              errors["workAddressDraft.line2"]
                                ? "has-error"
                                : ""
                            }`}
                          />
                          <label className="cc-notch-label">
                            Street / Area / Locality
                            <span className="cc-req">*</span>
                          </label>
                        </div>
                        <div className="cc-field-grid-2">
                          <div className="cc-float-field">
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              placeholder=" "
                              value={formData.workAddressDraft.pincode}
                              onChange={(e) =>
                                handleAddressDraftChange(
                                  "workAddressDraft",
                                  "pincode",
                                  e.target.value
                                )
                              }
                              className={`cc-float-input ${
                                errors["workAddressDraft.pincode"]
                                  ? "has-error"
                                  : ""
                              }`}
                            />
                            <label className="cc-notch-label">
                              PIN Code<span className="cc-req">*</span>
                            </label>
                          </div>
                          <div className="cc-float-field">
                            <input
                              type="text"
                              placeholder=" "
                              value={formData.workAddressDraft.city}
                              onChange={(e) =>
                                handleAddressDraftChange(
                                  "workAddressDraft",
                                  "city",
                                  e.target.value
                                )
                              }
                              className={`cc-float-input ${
                                errors["workAddressDraft.city"]
                                  ? "has-error"
                                  : ""
                              }`}
                            />
                            <label className="cc-notch-label">
                              City<span className="cc-req">*</span>
                            </label>
                          </div>
                        </div>
                        <div className="cc-float-field">
                          <input
                            type="text"
                            placeholder=" "
                            value={formData.workAddressDraft.state}
                            onChange={(e) =>
                              handleAddressDraftChange(
                                "workAddressDraft",
                                "state",
                                e.target.value
                              )
                            }
                            className={`cc-float-input ${
                              errors["workAddressDraft.state"]
                                ? "has-error"
                                : ""
                            }`}
                          />
                          <label className="cc-notch-label">
                            State<span className="cc-req">*</span>
                          </label>
                        </div>
                      </div>
                    )}

                    <div className="cc-float-field cc-with-leading-icon">
                      <span className="cc-leading-icon">
                        <MailIcon />
                      </span>
                      <input
                        id="cc-workEmail"
                        type="email"
                        name="workEmail"
                        placeholder=" "
                        value={formData.workEmail}
                        onChange={handleFieldChange}
                        className={`cc-float-input ${
                          errors.workEmail ? "has-error" : ""
                        }`}
                      />
                      <label htmlFor="cc-workEmail" className="cc-notch-label">
                        Work Email
                      </label>
                      <span className="cc-field-helper">
                        Will be used only for employment verification by the
                        bank and not for communication purposes
                      </span>
                      {errors.workEmail && (
                        <p className="cc-field-error">{errors.workEmail}</p>
                      )}
                    </div>

                    <div className="cc-consent-box">
                      <label className="cc-checkbox-row">
                        <input
                          type="checkbox"
                          checked={formData.acceptedTerms}
                          onChange={(e) => {
                            markDirty();
                            setFormData((prev) => ({
                              ...prev,
                              acceptedTerms: e.target.checked,
                            }));
                            clearError("acceptedTerms");
                          }}
                        />
                        <span>
                          I authorise Axis Bank &amp; ShopEase to verify my
                          details and accept the Most Important Terms &amp;
                          Conditions (MITC).
                        </span>
                      </label>
                      {errors.acceptedTerms && (
                        <p className="cc-field-error">{errors.acceptedTerms}</p>
                      )}
                    </div>
                  </section>
                </div>
              )}

              {/* Sticky Form Footer */}
              <div className="cc-sticky-footer">
                <div className="cc-security-note">
                  <ShieldIcon />
                  <span>Data will not be stored with ShopEase</span>
                </div>

                <div className="cc-footer-btn-row">
                  {currentStep > 1 && (
                    <button
                      type="button"
                      className="cc-secondary-btn"
                      onClick={handlePrevStep}
                    >
                      Previous
                    </button>
                  )}

                  {currentStep < 3 ? (
                    <button
                      type="button"
                      className="cc-primary-btn"
                      onClick={handleNextStep}
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className={`cc-primary-btn ${
                        !isStep3Ready ? "is-muted" : ""
                      }`}
                    >
                      Submit Application
                    </button>
                  )}
                </div>
              </div>
            </form>
          )}

          {/* Exit Nudge Halfcard Modal */}
          {showExitModal && (
            <div
              className="cc-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-label="Leaving so soon?"
            >
              <div className="cc-halfcard-modal">
                <div className="cc-modal-header">
                  <h2>Leaving so soon?</h2>
                  <button
                    type="button"
                    className="cc-modal-close"
                    aria-label="Close"
                    onClick={() => setShowExitModal(false)}
                  >
                    <CloseIcon />
                  </button>
                </div>
                <p className="cc-exit-body">
                  Your ShopEase Partner Axis Bank Credit Card application is in
                  progress. Going back now will pause your journey, and you may
                  need to enter some details again later.
                </p>
                <div className="cc-exit-actions">
                  <button
                    type="button"
                    className="cc-exit-btn"
                    onClick={handleConfirmExit}
                  >
                    Exit Application
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
     RENDER: Offer & Benefits Landing Page (matches Credit Cards PDFs)
     ------------------------------------------------------------------------ */
  return (
    <div className="cc-page">
      <div className="cc-shell">
        <header className={`cc-offer-header ${isScrolled ? "is-scrolled" : ""}`}>
          <button
            type="button"
            className="cc-header-back-btn cc-offer-back-circle"
            onClick={handleBackClick}
            aria-label="Go back"
          >
            <BackArrowIcon />
          </button>
          <span className="cc-offer-header-title">
            ShopEase Partner Axis Bank Credit Card
          </span>
        </header>

        {/* Burgundy Hero Showcase */}
        <section className="cc-hero-section">
          <svg
            className="cc-hero-swirl"
            viewBox="0 0 480 420"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M-40 160 C80 40, 200 280, 340 120 S520 20, 560 180"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1.2"
            />
            <path
              d="M-40 180 C90 60, 210 300, 350 140 S520 40, 560 200"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1.2"
            />
            <path
              d="M-40 200 C100 80, 220 320, 360 160 S520 60, 560 220"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1.2"
            />
            <path
              d="M-20 340 C120 220, 240 420, 400 260 S500 200, 540 310"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1.2"
            />
            <path
              d="M-20 360 C130 240, 250 440, 410 280 S500 220, 540 330"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1.2"
            />
          </svg>

          <div className="cc-hero-intro">
            <p className="cc-hero-kicker">
              Join India&apos;s favourite shopping card
            </p>
            <h1 className="cc-hero-headline">4 million and counting</h1>

            <div className="cc-hero-voucher-pill">
              Get joining vouchers worth <strong>₹1,500</strong>
            </div>

            <p className="cc-hero-sparkle-line">
              <span aria-hidden="true">✦</span>
              <span>1% unlimited cashback on all other spends</span>
              <span aria-hidden="true">✦</span>
            </p>
          </div>

          <div className="cc-hero-card-stage" aria-hidden="true">
            <div className="cc-hero-card-mockup">
              <svg
                className="cc-card-ribbon-svg"
                viewBox="0 0 360 220"
                fill="none"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient
                    id="ccRibbonGrad"
                    x1="0"
                    y1="110"
                    x2="360"
                    y2="100"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#26a0f5" />
                    <stop offset="40%" stopColor="#6c4df6" />
                    <stop offset="72%" stopColor="#c9368b" />
                    <stop offset="100%" stopColor="#ff3f7f" />
                  </linearGradient>
                  <linearGradient
                    id="ccRibbonHighlight"
                    x1="0"
                    y1="95"
                    x2="360"
                    y2="120"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#72d2ff" stopOpacity="0.85" />
                    <stop offset="48%" stopColor="#a475ff" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#ff85b3" stopOpacity="0.8" />
                  </linearGradient>
                </defs>
                <path
                  d="M-10 112 C45 190, 90 198, 130 92 C162 12, 200 185, 240 132 C268 95, 290 22, 370 115 L370 165 C295 82, 268 150, 232 182 C190 220, 158 72, 128 145 C90 232, 38 220, -10 162 Z"
                  fill="url(#ccRibbonGrad)"
                />
                <path
                  d="M-10 124 C45 202, 90 208, 130 104 C162 24, 200 196, 240 144 C268 106, 290 38, 370 128"
                  stroke="url(#ccRibbonHighlight)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M-10 138 C45 214, 90 218, 130 118 C162 38, 200 208, 240 156 C268 120, 290 56, 370 142"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>

              <div className="cc-card-top-row">
                <div className="cc-card-partner-marks">
                  <div className="cc-card-mark">
                    <span className="cc-mini-badge cc-mini-fk">f</span>
                    <small>Flipkart</small>
                  </div>
                  <div className="cc-card-mark">
                    <span className="cc-mini-badge cc-mini-se">S</span>
                    <small>ShopEase</small>
                  </div>
                  <div className="cc-card-mark">
                    <span className="cc-mini-badge cc-mini-ct">✓</span>
                    <small>cleartrip</small>
                  </div>
                </div>
                <div className="cc-card-bank-wordmark">
                  <span className="cc-axis-mark">A</span>
                  <span>AXIS BANK</span>
                </div>
              </div>

              <div className="cc-card-mid-row">
                <div className="cc-card-emv-chip">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <svg
                  className="cc-card-nfc"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M8.5 16.5a7 7 0 000-9"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 18.5a10 10 0 000-13"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M15.5 20.5a13 13 0 000-17"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="cc-card-bottom-row">
                <span className="cc-mc-circles">
                  <i className="cc-mc-red" />
                  <i className="cc-mc-amber" />
                </span>
              </div>
            </div>
          </div>

          <div className="cc-hero-tiers-card">
            <div className="cc-tier-row">
              <div className="cc-tier-text">
                <span className="cc-tier-pct">7.5%</span>
                <span className="cc-tier-label">Cashback on ShopEase</span>
              </div>
              <div className="cc-tier-badge cc-badge-se">S</div>
            </div>

            <div className="cc-tier-row">
              <div className="cc-tier-text">
                <span className="cc-tier-pct">5%</span>
                <span className="cc-tier-label">Cashback on Flipkart</span>
              </div>
              <div className="cc-tier-badge cc-badge-fk">f</div>
            </div>

            <div className="cc-tier-row">
              <div className="cc-tier-text">
                <span className="cc-tier-pct">12%</span>
                <span className="cc-tier-label">Off on Cleartrip</span>
              </div>
              <div className="cc-tier-badge cc-badge-ct">✓</div>
            </div>
          </div>

          <div className="cc-voucher-card">
            <div className="cc-voucher-left">
              <h2>Joining Vouchers</h2>
              <p>₹1,500 on ShopEase, Flipkart &amp; Cleartrip</p>
            </div>
            <div className="cc-voucher-stack" aria-hidden="true">
              <div className="cc-v-chip cc-v-pink">
                <strong>₹500</strong>
                <span>ShopEase</span>
              </div>
              <div className="cc-v-chip cc-v-blue">
                <strong>₹250</strong>
                <span>Flipkart</span>
              </div>
              <div className="cc-v-chip cc-v-orange">
                <strong>₹750</strong>
                <span>Cleartrip</span>
              </div>
            </div>
          </div>
        </section>

        <main className="cc-cards-stack">
          <section className="cc-benefit-card cc-bg-soft-mix">
            <div className="cc-benefit-copy">
              <h2>4% Assured Cashback</h2>
              <p>on preferred partners</p>
            </div>
            <div className="cc-partner-grid" aria-hidden="true">
              <span className="cc-partner-circle cc-pc-swiggy">S</span>
              <span className="cc-partner-circle cc-pc-fit">FIT</span>
              <span className="cc-partner-circle cc-pc-pvr">PVR</span>
              <span className="cc-partner-circle cc-pc-uber">Uber</span>
            </div>
          </section>

          <section className="cc-benefit-card cc-bg-soft-peach">
            <div className="cc-benefit-copy">
              <h2>1% Unlimited cashback</h2>
              <p>on all other spends</p>
            </div>
            <CardHandIllustration />
          </section>

          <section className="cc-benefit-card cc-bg-soft-lilac">
            <div className="cc-benefit-copy">
              <h2>1% Waiver on Fuel surcharge</h2>
              <p>Get up to ₹400 per month*</p>
            </div>
            <FuelIllustration />
          </section>

          <section className="cc-travel-card">
            <div className="cc-travel-pill">
              <span className="cc-travel-check">✓</span>
              <span>Cleartrip benefits</span>
            </div>

            <div className="cc-travel-row">
              <div className="cc-travel-copy">
                <h3>7% instant discount + 5% cashback</h3>
                <p>on Domestic Flights</p>
              </div>
              <PlaneIllustration />
            </div>

            <div className="cc-travel-divider" />

            <div className="cc-travel-row">
              <div className="cc-travel-copy">
                <h3>20% instant discount + 5% cashback</h3>
                <p>on Hotels</p>
              </div>
              <HotelIllustration />
            </div>
          </section>

          <section className="cc-activate-card">
            <h2 className="cc-card-center-title">Activate in 3 steps</h2>
            <div className="cc-title-accent-line" />
            <ul className="cc-steps-list">
              <li>
                <StepNoteIcon />
                <span>Fill in the application</span>
              </li>
              <li>
                <StepBankIcon />
                <span>Bank verification and approval</span>
              </li>
              <li>
                <StepCardActivateIcon />
                <span>Activation of the card</span>
              </li>
            </ul>
          </section>

          <section className="cc-info-card">
            <h2 className="cc-card-center-title">Cashback Details</h2>
            <div className="cc-title-accent-line" />
            <div className="cc-qa-list">
              {CASHBACK_DETAILS.map((item) => (
                <article key={item.id} className="cc-qa-item">
                  <h3>{item.question}</h3>
                  {item.answer.map((line, idx) => (
                    <p key={idx}>{line}</p>
                  ))}
                </article>
              ))}
            </div>
          </section>

          <section className="cc-info-card">
            <h2 className="cc-card-center-title">FAQs</h2>
            <div className="cc-title-accent-line" />
            <div className="cc-qa-list">
              {PRIMARY_FAQS.map((faq) => (
                <article key={faq.id} className="cc-qa-item">
                  <h3>{faq.question}</h3>
                  {faq.answer.map((line, idx) => (
                    <p key={idx}>
                      {line}
                      {faq.hasReadMore && idx === faq.answer.length - 1 && (
                        <>
                          {" "}
                          <button
                            type="button"
                            className="cc-read-more-link"
                            onClick={() => setIsMitcExpanded((prev) => !prev)}
                          >
                            {isMitcExpanded ? "Read Less" : "Read More"}
                          </button>
                        </>
                      )}
                    </p>
                  ))}
                  {faq.hasReadMore && isMitcExpanded && faq.readMoreText && (
                    <p className="cc-mitc-expanded">{faq.readMoreText}</p>
                  )}
                </article>
              ))}
            </div>

            <button
              type="button"
              className="cc-see-all-faqs-btn"
              onClick={() => navigate("/credit-card/apply/bank-faq")}
            >
              See all FAQs ›
            </button>
          </section>
        </main>

        <div className="cc-sticky-bar">
          <button
            type="button"
            className="cc-primary-btn"
            onClick={handleOpenApplication}
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreditCardApplyPage;