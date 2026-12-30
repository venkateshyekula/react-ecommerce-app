import { useMemo, useState } from "react";
import LegalLanguageDropdown from "../components/legal/LegalLanguageDropdown";
import type { LegalLanguageCode } from "../types/legal";
import "../styles/legalFlat.css";

interface LegalSection {
  heading: string;
  body: string;
  points?: string[];
}

interface LegalPageContent {
  title: string;
  subtitle: string;
  tocHeading: string;
  disclaimerHeading: string;
  disclaimerBody: string;
  lastUpdated: string;
  sections: LegalSection[];
}

const termsContent: Record<LegalLanguageCode, LegalPageContent> = {
  en: {
    title: "ShopEase: Terms of Use",
    subtitle:
      "These terms govern your access to and use of the ShopEase marketplace application, including shopping, selling, fulfillment, support, and rewards workflows.",
    tocHeading: "Contents",
    disclaimerHeading: "Disclaimer",
    disclaimerBody:
      "Translations are provided for convenience. In case of any discrepancy or difference, the English version will take precedence.",
    lastUpdated: "Last updated: July 2026",
    sections: [
      {
        heading: "1. Acceptance of Terms & Eligibility",
        body:
          "By accessing, browsing, or creating an account on ShopEase, you agree to be bound by these Terms of Use and all related policies published within the application. If you do not agree to these terms, you should discontinue using the platform.",
        points: [
          "You must be capable of entering into a legally binding agreement under applicable laws to place orders or register as a seller.",
          "If you use ShopEase on behalf of a business or seller entity, you represent that you are authorized to accept these terms for that entity.",
        ],
      },
      {
        heading: "2. Account Registration, Security & Termination",
        body:
          "Certain features—such as checkout, saved addresses, wallet credits, reward points, returns, and order tracking—require an active account. You are responsible for keeping your credentials accurate and confidential.",
        points: [
          "Provide accurate and up-to-date name, email, mobile number, and delivery address details.",
          "You are solely responsible for all activity occurring under your account credentials.",
          "Log out after using shared or public devices and notify Support immediately if you suspect unauthorized access.",
          "ShopEase reserves the right to suspend or terminate accounts engaged in fraud, abuse, or repeated policy violations.",
        ],
      },
      {
        heading: "3. Role-Based Marketplace Access",
        body:
          "ShopEase supports multiple operational roles with distinct dashboards and permissions. Users may only access features assigned to their authorized role.",
        points: [
          "Customers can browse products, manage carts/wishlists, place orders, track deliveries, submit reviews, and raise return or support requests.",
          "Sellers manage assigned product catalogs, inventory counts, seller pricing, and order fulfillment steps.",
          "Support teams review tickets, resolve customer queries, and coordinate return or refund workflows.",
          "Administrators oversee platform configuration, user access, policies, catalogs, and operational monitoring.",
          "Delivery, pickup, logistics, and warehouse roles receive task-specific fulfillment views strictly for assigned shipments.",
        ],
      },
      {
        heading: "4. Product Listings, Pricing & Availability",
        body:
          "Product descriptions, images, size charts, seller details, offers, stock availability, and prices are displayed to support informed shopping decisions. While ShopEase strives for accuracy, minor display or pricing errors may occur.",
        points: [
          "All prices are shown in the configured store currency and may reflect applicable discounts or promotional offers.",
          "Size recommendations and size charts are provided as guidance only; actual fit may vary by brand and style.",
          "Stock availability can change rapidly between cart addition and checkout completion.",
          "ShopEase reserves the right to cancel or correct orders affected by manifest pricing or inventory errors.",
        ],
      },
      {
        heading: "5. Orders, Invoices & Cancellations",
        body:
          "Placing an order constitutes an offer to purchase the selected items subject to availability, seller confirmation, and payment verification. An order confirmation does not guarantee shipment until fulfillment allocation is complete.",
        points: [
          "Customers may cancel eligible orders before shipment through the Order History page, depending on fulfillment status.",
          "Orders already shipped or marked out for delivery cannot be cancelled and may instead follow the return workflow after delivery.",
          "Invoices and order summaries remain available in your account for reference and return eligibility verification.",
        ],
      },
      {
        heading: "6. Payments & Failed Transactions",
        body:
          "Customers can pay using supported payment methods shown at checkout. Where eligible, wallet credits, reward points, and promotional coupons may be combined according to active redemption rules.",
        points: [
          "Cash on Delivery (COD) availability depends on pincode serviceability, order value limits, and fulfillment zone rules.",
          "If a payment fails or is interrupted, any deducted amount is reconciled and refunded per standard payment reversal timelines.",
          "ShopEase does not store sensitive raw card PINs or UPI MPIN credentials.",
        ],
      },
      {
        heading: "7. Delivery, Pincode Serviceability & Fulfillment SLAs",
        body:
          "Estimated delivery dates are calculated dynamically using your delivery pincode, fulfillment zone, assigned warehouse, seller mapping, and applicable service-level agreements (SLAs).",
        points: [
          "Actual delivery timelines may vary due to weather events, courier capacity, holidays, or address accessibility issues.",
          "Customers must provide complete address details and a reachable phone number to avoid failed delivery attempts.",
          "Repeated unsuccessful delivery attempts may result in the shipment being returned to origin (RTO).",
        ],
      },
      {
        heading: "8. Returns, Replacements & Refunds",
        body:
          "Return and replacement eligibility depends on the product category, applicable return policy rules, delivery status, and the configured return window displayed on the order card.",
        points: [
          "Returned items should be unused, unwashed, with original tags, accessories, and packaging intact where required.",
          "Once a return passes quality checks, refunds are issued via the original payment method, ShopEase wallet credit, or coupon compensation according to the active workflow.",
          "Non-returnable or final-sale items are flagged under return policy information before checkout.",
        ],
      },
      {
        heading: "9. Wallet Credits, Reward Points & Coupons",
        body:
          "Wallet credits, reward points, and promotional coupons are promotional or transactional benefits governed by specific eligibility, minimum cart value, usage limits, and expiry dates.",
        points: [
          "Benefits are non-transferable and cannot be exchanged for cash unless explicitly required by applicable law.",
          "Expired credits, points, or single-use coupons cannot be reactivated or applied retroactively to completed orders.",
          "If an order using a coupon or reward is cancelled or returned, only eligible amounts are credited back per active redemption rules.",
        ],
      },
      {
        heading: "10. Reviews, Ratings & Product Questions",
        body:
          "Users may submit product reviews, star ratings, and questions to help fellow shoppers. By posting content, you grant ShopEase a non-exclusive right to display and moderate that content within the application.",
        points: [
          "Keep feedback honest, respectful, and directly relevant to the product or shopping experience.",
          "Do not include personal phone numbers, addresses, payment details, or external promotional spam in public posts.",
          "ShopEase reserves the right to remove duplicate, abusive, defamatory, or misleading submissions.",
        ],
      },
      {
        heading: "11. Intellectual Property Rights",
        body:
          "All original platform design, branding, logos, icons, code, copy, and layout elements within ShopEase are protected by applicable copyright, trademark, and intellectual property laws. Product brand names and trademarks belong to their respective owners.",
      },
      {
        heading: "12. Prohibited Conduct & Fraud Prevention",
        body:
          "Users must not misuse the marketplace, manipulate promotional systems, or interfere with platform security and reliability.",
        points: [
          "Do not attempt unauthorized access to restricted routes, admin dashboards, or other users' accounts.",
          "Do not submit fake orders, fabricated reviews, false return claims, or misleading account data.",
          "Do not abuse coupons, referral benefits, wallet credits, or reward point redemption logic.",
          "Do not upload malicious scripts, scrape platform data automatically, or disrupt service availability.",
          "Do not post harmful, harassing, hateful, illegal, or irrelevant content.",
        ],
      },
      {
        heading: "13. Personalization & Notifications",
        body:
          "ShopEase may display personalized product suggestions, recently viewed shelves, and size recommendations based on your browsing history, wishlist, cart, order history, and category/brand preferences. Transactional and role-relevant notifications appear inside the Notification Center.",
      },
      {
        heading: "14. Third-Party Services & Links",
        body:
          "The application may reference third-party logistics, payment, or mapping concepts and links. ShopEase is not responsible for the availability, accuracy, or privacy practices of external third-party websites.",
      },
      {
        heading: "15. Service Interruptions & Force Majeure",
        body:
          "ShopEase is not liable for delays or failures caused by events beyond reasonable control, including network outages, server maintenance, natural disasters, strikes, regulatory restrictions, or courier disruptions.",
      },
      {
        heading: "16. Limitation of Liability & Demo Notice",
        body:
          "ShopEase is a demonstration marketplace application built for showcasing full-stack e-commerce workflows. All sample data, pricing, fulfillment milestones, and payment flows should be independently validated and secured before any real-world production deployment.",
      },
      {
        heading: "17. Updates to These Terms",
        body:
          "ShopEase may revise these Terms of Use as features, policies, or legal requirements evolve. Updated terms take effect when published on this page, and continued use of the application constitutes acceptance of the revised terms.",
      },
      {
        heading: "18. Grievance Redressal & Contact",
        body:
          "If you have questions, feedback, or disputes regarding these terms, an order, or a return/refund decision, please raise a ticket through the Support Tickets page or visit the Help Center inside ShopEase.",
      },
    ],
  },

  te: {
    title: "షాప్‌ఈజ్: ఉపయోగ నిబంధనలు",
    subtitle:
      "షాపింగ్, అమ్మకాలు, డెలివరీ పూర్తి ప్రక్రియ, సహాయం మరియు రివార్డులతో సహా షాప్‌ఈజ్ మార్కెట్ వేదిక వినియోగానికి వర్తించే నిబంధనలు.",
    tocHeading: "విషయ సూచిక",
    disclaimerHeading: "నిరాకరణ",
    disclaimerBody:
      "ఈ అనువాదం సౌలభ్యం కోసం మాత్రమే అందించబడింది. ఏదైనా తేడా లేదా అస్పష్టత ఉంటే ఆంగ్ల రూపానికే ప్రాధాన్యం ఉంటుంది.",
    lastUpdated: "చివరిగా నవీకరించబడింది: జూలై 2026",
    sections: [
      {
        heading: "1. నిబంధనల అంగీకారం & అర్హత",
        body:
          "షాప్‌ఈజ్‌ను ఉపయోగించడం లేదా ఖాతా సృష్టించడం ద్వారా మీరు ఈ ఉపయోగ నిబంధనలు మరియు సంబంధిత విధానాలకు కట్టుబడి ఉండటానికి అంగీకరిస్తారు.",
        points: [
          "ఆర్డర్లు పెట్టడానికి లేదా అమ్మకందారుగా నమోదు కావడానికి వర్తించే చట్టాల ప్రకారం అర్హత ఉండాలి.",
          "వ్యాపార సంస్థ తరఫున ఉపయోగిస్తే, ఆ సంస్థ తరఫున ఈ నిబంధనలను అంగీకరించే అధికారం మీకు ఉండాలి.",
        ],
      },
      {
        heading: "2. ఖాతా నమోదు, భద్రత & రద్దు",
        body:
          "చెక్అవుట్, చిరునామాలు, వాలెట్ క్రెడిట్లు, రివార్డ్ పాయింట్లు మరియు ఆర్డర్ ట్రాకింగ్ కోసం ఖాతా అవసరం.",
        points: [
          "ఖచ్చితమైన పేరు, ఇమెయిల్, మొబైల్ నంబర్ మరియు డెలివరీ చిరునామాను అందించండి.",
          "ఖాతా ద్వారా జరిగే అన్ని కార్యకలాపాలకు మీరే పూర్తి బాధ్యత వహించాలి.",
          "భాగస్వామ్య పరికరాలలో ఉపయోగించిన తర్వాత తప్పనిసరిగా లాగ్‌అవుట్ చేయండి.",
          "మోసం లేదా నిబంధనల ఉల్లంఘన జరిగినట్లయితే ఖాతాను తాత్కాలికంగా లేదా శాశ్వతంగా రద్దు చేసే హక్కు షాప్‌ఈజ్‌కు ఉంది.",
        ],
      },
      {
        heading: "3. పాత్ర ఆధారిత ప్రవేశం",
        body:
          "కస్టమర్, అమ్మకందారు, నిర్వహణాధికారి, సహాయక బృందం మరియు డెలివరీ/గిడ్డంగి పాత్రలకు ప్రత్యేక డ్యాష్‌బోర్డులు కేటాయించబడ్డాయి.",
        points: [
          "కస్టమర్లు ఉత్పత్తులను బ్రౌజ్ చేయవచ్చు, ఆర్డర్లు పెట్టవచ్చు, సమీక్షలు ఇవ్వవచ్చు మరియు రిటర్న్స్ అడగవచ్చు.",
          "అమ్మకందారులు ఉత్పత్తి నిల్వ, ధర మరియు ఆర్డర్ పూర్తి ప్రక్రియను నిర్వహిస్తారు.",
          "నిర్వహణాధికారులు, సహాయక బృందం మరియు డెలివరీ ఏజెంట్లు తమ పాత్రకు కేటాయించిన పేజీలను మాత్రమే యాక్సెస్ చేయగలరు.",
        ],
      },
      {
        heading: "4. ఉత్పత్తి వివరాలు, ధరలు & లభ్యత",
        body:
          "ఉత్పత్తి చిత్రాలు, సైజ్ చార్టులు, అమ్మకందారు వివరాలు, ధరలు మరియు ఆఫర్లు సమాచారం కోసం చూపబడతాయి.",
        points: [
          "సైజ్ సిఫార్సులు మార్గదర్శకం కోసం మాత్రమే; బ్రాండ్ ఆధారంగా ఫిట్ మారవచ్చు.",
          "చెక్అవుట్ పూర్తి చేసేలోపు నిల్వ లభ్యత మారవచ్చు.",
          "స్పష్టమైన ధర లేదా నిల్వ లోపం ఉన్న ఆర్డర్లను సవరించే లేదా రద్దు చేసే హక్కు షాప్‌ఈజ్‌కు ఉంది.",
        ],
      },
      {
        heading: "5. ఆర్డర్లు, ఇన్‌వాయిస్‌లు & రద్దు",
        body:
          "ఆర్డర్ పెట్టడం కొనుగోలు ప్రతిపాదనగా పరిగణించబడుతుంది. షిప్‌మెంట్‌కు ముందు అర్హత ఉన్న ఆర్డర్లను రద్దు చేయవచ్చు.",
        points: [
          "షిప్ అయిన ఆర్డర్లను రద్దు చేయలేరు; డెలివరీ తర్వాత రిటర్న్ ప్రక్రియను అనుసరించాలి.",
          "ఇన్‌వాయిస్ మరియు ఆర్డర్ వివరాలు ఖాతాలో అందుబాటులో ఉంటాయి.",
        ],
      },
      {
        heading: "6. చెల్లింపులు & విఫల లావాదేవీలు",
        body:
          "అనుమతించబడిన చెల్లింపు పద్ధతులతో పాటు వాలెట్ నిల్వ, రివార్డ్ పాయింట్లు మరియు కూపన్లను అర్హత ఆధారంగా ఉపయోగించవచ్చు.",
        points: [
          "COD లభ్యత పిన్ కోడ్ మరియు ప్రాంతీయ నియమాలపై ఆధారపడి ఉంటుంది.",
          "చెల్లింపు విఫలమైతే, కోతపడిన మొత్తం సాధారణ రీఫండ్ సమయాల్లో తిరిగి జమ చేయబడుతుంది.",
        ],
      },
      {
        heading: "7. డెలివరీ & సేవా గడువులు",
        body:
          "డెలివరీ అంచనాలు పిన్ కోడ్, జోన్, గిడ్డంగి మరియు SLA నియమాల ఆధారంగా లెక్కించబడతాయి.",
        points: [
          "వాతావరణం, సెలవులు లేదా కొరియర్ పరిస్థితుల కారణంగా వాస్తవ డెలివరీ మారవచ్చు.",
          "వరుసగా విఫలమైన డెలివరీ ప్రయత్నాలు జరిగితే పార్సెల్ తిరిగి పంపబడవచ్చు (RTO).",
        ],
      },
      {
        heading: "8. రిటర్న్లు, మార్పిడి & రీఫండ్లు",
        body:
          "ఉత్పత్తి వర్గం, డెలివరీ స్థితి మరియు రిటర్న్ గడువు ఆధారంగా రిటర్న్ అర్హత నిర్ణయించబడుతుంది.",
        points: [
          "తిరిగి ఇచ్చే ఉత్పత్తులు ఉపయోగించని స్థితిలో, అసలు ట్యాగ్‌లు మరియు ప్యాకేజింగ్‌తో ఉండాలి.",
          "నాణ్యతా తనిఖీ పూర్తయిన తర్వాత రీఫండ్ అసలు చెల్లింపు, వాలెట్ క్రెడిట్ లేదా కూపన్ రూపంలో ప్రాసెస్ చేయబడుతుంది.",
        ],
      },
      {
        heading: "9. వాలెట్, రివార్డులు & కూపన్లు",
        body:
          "వాలెట్ క్రెడిట్లు, రివార్డ్ పాయింట్లు మరియు కూపన్లు గడువు తేదీలు మరియు వినియోగ పరిమితులకు లోబడి ఉంటాయి.",
        points: [
          "ఈ ప్రయోజనాలను ఇతరులకు బదిలీ చేయలేరు లేదా నగదుగా మార్చుకోలేరు.",
          "గడువు ముగిసిన కూపన్లు లేదా పాయింట్లు మళ్లీ సక్రియం చేయబడవు.",
        ],
      },
      {
        heading: "10. సమీక్షలు, రేటింగ్‌లు & ప్రశ్నలు",
        body:
          "సమీక్షలు ఖచ్చితంగా, గౌరవప్రదంగా మరియు ఉత్పత్తికి సంబంధించినవిగా ఉండాలి.",
        points: [
          "పబ్లిక్ పోస్టులలో ఫోన్ నంబర్లు, చిరునామాలు లేదా చెల్లింపు వివరాలు పంచుకోవద్దు.",
          "తప్పుదారి పట్టించే లేదా దుర్వినియోగమైన కంటెంట్‌ను తొలగించే హక్కు షాప్‌ఈజ్‌కు ఉంది.",
        ],
      },
      {
        heading: "11. మేధో సంపత్తి హక్కులు",
        body:
          "షాప్‌ఈజ్ డిజైన్, లోగోలు, కోడ్ మరియు కంటెంట్ కాపీరైట్ మరియు ట్రేడ్‌మార్క్ చట్టాల ద్వారా రక్షించబడతాయి.",
      },
      {
        heading: "12. నిషేధిత వినియోగం",
        body:
          "వేదికను దుర్వినియోగం చేయడం లేదా భద్రతకు ఆటంకం కలిగించడం పూర్తిగా నిషేధం.",
        points: [
          "పరిమిత పేజీలకు అనుమతి లేకుండా ప్రవేశించకూడదు.",
          "తప్పుడు ఆర్డర్లు, నకిలీ సమీక్షలు లేదా తప్పుడు రిటర్న్ క్లెయిమ్‌లు చేయకూడదు.",
          "కూపన్లు, వాలెట్ క్రెడిట్లు లేదా రివార్డ్ పాయింట్లను దుర్వినియోగం చేయకూడదు.",
          "హానికరమైన స్క్రిప్ట్‌లు లేదా ఆటోమేటెడ్ డేటా స్క్రేపింగ్ ఉపయోగించకూడదు.",
        ],
      },
      {
        heading: "13. వ్యక్తిగతీకరణ & నోటిఫికేషన్లు",
        body:
          "బ్రౌజింగ్, విష్‌లిస్ట్, కార్ట్ మరియు ఆర్డర్ చరిత్ర ఆధారంగా వ్యక్తిగత సిఫార్సులు చూపబడతాయి.",
      },
      {
        heading: "14. మూడవ పక్ష సేవలు & లింకులు",
        body:
          "బాహ్య వెబ్‌సైట్‌ల కంటెంట్ లేదా గోప్యతా విధానాలకు షాప్‌ఈజ్ బాధ్యత వహించదు.",
      },
      {
        heading: "15. సేవా అంతరాయాలు",
        body:
          "నెట్‌వర్క్ లోపాలు, నిర్వహణ పనులు లేదా ప్రకృతి వైపరీత్యాల వల్ల కలిగే ఆలస్యాలకు షాప్‌ఈజ్ బాధ్యత వహించదు.",
      },
      {
        heading: "16. బాధ్యత పరిమితి & డెమో గమనిక",
        body:
          "షాప్‌ఈజ్ ఒక ప్రదర్శన అప్లికేషన్. ఉత్పత్తి వాతావరణంలో ఉపయోగించే ముందు అన్ని వర్క్‌ఫ్లోలు మరియు భద్రతను ధృవీకరించాలి.",
      },
      {
        heading: "17. నిబంధనల మార్పులు",
        body:
          "ఫీచర్లు మారినప్పుడు ఈ నిబంధనలు నవీకరించబడతాయి. కొనసాగిస్తూ ఉపయోగించడం ద్వారా మీరు నవీకరించిన నిబంధనలను అంగీకరిస్తారు.",
      },
      {
        heading: "18. ఫిర్యాదులు & సంప్రదింపు",
        body:
          "ప్రశ్నలు లేదా వివాదాల కోసం సహాయ కేంద్రం లేదా Support Tickets పేజీని ఉపయోగించండి.",
      },
    ],
  },

  hi: {
    title: "शॉपईज़: उपयोग की शर्तें",
    subtitle:
      "खरीदारी, बिक्री, डिलीवरी पूर्ति, सहायता और रिवॉर्ड सहित शॉपईज़ बाज़ार अनुप्रयोग के उपयोग से जुड़ी विस्तृत शर्तें।",
    tocHeading: "विषय सूची",
    disclaimerHeading: "अस्वीकरण",
    disclaimerBody:
      "यह अनुवाद सुविधा के लिए दिया गया है। किसी भी अंतर या अस्पष्टता की स्थिति में अंग्रेज़ी रूप को प्राथमिकता मिलेगी।",
    lastUpdated: "अंतिम अद्यतन: जुलाई 2026",
    sections: [
      {
        heading: "1. शर्तों की स्वीकृति और पात्रता",
        body:
          "शॉपईज़ का उपयोग या खाता पंजीकरण करके आप इन शर्तों और संबद्ध नीतियों का पालन करने के लिए सहमत होते हैं।",
        points: [
          "ऑर्डर देने या विक्रेता बनने के लिए आप लागू कानून के अंतर्गत अनुबंध करने हेतु पात्र होने चाहिए।",
          "किसी व्यवसाय की ओर से उपयोग करने पर आपके पास उसकी सहमति का अधिकार होना चाहिए।",
        ],
      },
      {
        heading: "2. खाता पंजीकरण, सुरक्षा और समाप्ति",
        body:
          "चेकआउट, पते, वॉलेट, रिवॉर्ड और ऑर्डर ट्रैकिंग के लिए सक्रिय खाता आवश्यक है।",
        points: [
          "सही नाम, ईमेल, मोबाइल नंबर और डिलीवरी पता प्रदान करें।",
          "अपने खाते से की गई सभी गतिविधियों की जिम्मेदारी आपकी होगी।",
          "साझा उपकरणों से उपयोग के बाद लॉग आउट करें और संदिग्ध गतिविधि की सूचना तुरंत सहायता टीम को दें।",
          "धोखाधड़ी या नियमों के उल्लंघन पर खाता निलंबित या समाप्त किया जा सकता है।",
        ],
      },
      {
        heading: "3. भूमिका-आधारित पहुँच",
        body:
          "शॉपईज़ ग्राहक, विक्रेता, व्यवस्थापक, सहायता और डिलीवरी/गोदाम भूमिकाओं का समर्थन करता है।",
        points: [
          "ग्राहक खरीदारी, ऑर्डर ट्रैकिंग, समीक्षाएँ और वापसी अनुरोध कर सकते हैं।",
          "विक्रेता उत्पाद कैटलॉग, स्टॉक और पूर्ति प्रक्रियाओं का प्रबंधन करते हैं।",
          "सभी उपयोगकर्ता केवल अपनी अधिकृत भूमिका के डैशबोर्ड तक ही पहुँच सकते हैं।",
        ],
      },
      {
        heading: "4. उत्पाद विवरण, मूल्य और उपलब्धता",
        body:
          "उत्पाद विवरण, आकार चार्ट, विक्रेता जानकारी, ऑफ़र और मूल्य खरीदारी निर्णय में सहायता के लिए दिखाए जाते हैं।",
        points: [
          "आकार सुझाव केवल मार्गदर्शन के लिए हैं; ब्रांड के अनुसार फ़िट भिन्न हो सकता है।",
          "कार्ट में जोड़ने और चेकआउट पूरा करने के बीच स्टॉक बदल सकता है।",
          "स्पष्ट मूल्य या स्टॉक त्रुटि वाले ऑर्डर संशोधित या रद्द किए जा सकते हैं।",
        ],
      },
      {
        heading: "5. ऑर्डर, चालान और रद्दीकरण",
        body:
          "ऑर्डर करना खरीद का प्रस्ताव है, जो उपलब्धता और भुगतान सत्यापन पर निर्भर करता है।",
        points: [
          "शिपमेंट से पहले पात्र ऑर्डर ऑर्डर इतिहास पृष्ठ से रद्द किए जा सकते हैं।",
          "शिप हो चुके ऑर्डर रद्द नहीं होंगे और डिलीवरी के बाद वापसी प्रक्रिया का पालन करेंगे।",
        ],
      },
      {
        heading: "6. भुगतान और विफल लेनदेन",
        body:
          "चेकआउट पर समर्थित भुगतान माध्यमों के साथ पात्र वॉलेट क्रेडिट, रिवॉर्ड अंक और कूपन लागू हो सकते हैं।",
        points: [
          "COD उपलब्धता पिन कोड और क्षेत्र नियमों पर निर्भर करती है।",
          "विफल लेनदेन में कटी हुई राशि मानक समय सीमा में वापस कर दी जाती है।",
        ],
      },
      {
        heading: "7. डिलीवरी और पूर्ति समयसीमा",
        body:
          "अनुमानित डिलीवरी तिथियाँ पिन कोड, ज़ोन, गोदाम और SLA नियमों के आधार पर तय होती हैं।",
        points: [
          "मौसम, अवकाश या कूरियर स्थिति के कारण वास्तविक डिलीवरी में बदलाव संभव है।",
          "बार-बार विफल डिलीवरी प्रयासों के बाद शिपमेंट वापस भेजा जा सकता है (RTO)।",
        ],
      },
      {
        heading: "8. वापसी, प्रतिस्थापन और धनवापसी",
        body:
          "वापसी पात्रता उत्पाद श्रेणी, वापसी नीति, डिलीवरी स्थिति और वापसी अवधि पर निर्भर करती है।",
        points: [
          "वापस किए गए उत्पाद अप्रयुक्त और मूल टैग/पैकेजिंग के साथ होने चाहिए।",
          "गुणवत्ता जाँच के बाद धनवापसी मूल भुगतान माध्यम, वॉलेट क्रेडिट या कूपन के रूप में की जाती है।",
        ],
      },
      {
        heading: "9. वॉलेट क्रेडिट, रिवॉर्ड अंक और कूपन",
        body:
          "ये लाभ पात्रता, न्यूनतम कार्ट मूल्य, उपयोग सीमा और समाप्ति तिथि के अधीन होते हैं।",
        points: [
          "इन्हें हस्तांतरित नहीं किया जा सकता और न ही नकद में बदला जा सकता है।",
          "समाप्त हो चुके कूपन या अंक पुनः सक्रिय नहीं किए जाएँगे।",
        ],
      },
      {
        heading: "10. समीक्षाएँ, रेटिंग और उत्पाद प्रश्न",
        body:
          "सार्वजनिक सामग्री सटीक, सम्मानजनक और उत्पाद से संबंधित होनी चाहिए।",
        points: [
          "सार्वजनिक पोस्ट में फ़ोन नंबर, पता या भुगतान विवरण साझा न करें।",
          "भ्रामक या आपत्तिजनक सामग्री को हटाया जा सकता है।",
        ],
      },
      {
        heading: "11. बौद्धिक संपदा अधिकार",
        body:
          "शॉपईज़ के डिज़ाइन, लोगो, कोड और सामग्री लागू कॉपीराइट और ट्रेडमार्क कानूनों द्वारा सुरक्षित हैं।",
      },
      {
        heading: "12. निषिद्ध उपयोग और धोखाधड़ी रोकथाम",
        body:
          "मंच का दुरुपयोग या सुरक्षा में हस्तक्षेप करना सख्त मना है।",
        points: [
          "प्रतिबंधित पृष्ठों या अन्य खातों तक अनधिकृत पहुँच का प्रयास न करें।",
          "नकली ऑर्डर, झूठी समीक्षाएँ या गलत वापसी दावे प्रस्तुत न करें।",
          "कूपन, वॉलेट क्रेडिट या रिवॉर्ड अंकों का दुरुपयोग न करें।",
          "हानिकारक स्क्रिप्ट या स्वचालित डेटा स्क्रैपिंग न करें।",
        ],
      },
      {
        heading: "13. वैयक्तिकरण और सूचनाएँ",
        body:
          "ब्राउज़िंग, इच्छा सूची, कार्ट और ऑर्डर इतिहास के आधार पर व्यक्तिगत सुझाव और सूचनाएँ दिखाई जा सकती हैं।",
      },
      {
        heading: "14. तृतीय-पक्ष सेवाएँ और लिंक",
        body:
          "बाहरी वेबसाइटों की उपलब्धता या गोपनीयता नीतियों के लिए शॉपईज़ जिम्मेदार नहीं है।",
      },
      {
        heading: "15. सेवा व्यवधान",
        body:
          "नेटवर्क समस्या, रखरखाव या प्राकृतिक आपदाओं के कारण होने वाली देरी के लिए शॉपईज़ उत्तरदायी नहीं है।",
      },
      {
        heading: "16. उत्तरदायित्व की सीमा और डेमो सूचना",
        body:
          "शॉपईज़ एक प्रदर्शन अनुप्रयोग है। उत्पादन उपयोग से पहले सभी डेटा, भुगतान और सुरक्षा प्रक्रियाओं की स्वतंत्र जाँच आवश्यक है।",
      },
      {
        heading: "17. शर्तों में परिवर्तन",
        body:
          "सुविधाओं में बदलाव के साथ ये शर्तें अपडेट हो सकती हैं। निरंतर उपयोग नई शर्तों की स्वीकृति माना जाएगा।",
      },
      {
        heading: "18. शिकायत निवारण और संपर्क",
        body:
          "प्रश्नों या विवादों के लिए सहायता केंद्र या Support Tickets पृष्ठ का उपयोग करें।",
      },
    ],
  },

  ta: {
    title: "ஷாப்ஈஸ்: பயன்பாட்டு விதிமுறைகள்",
    subtitle:
      "வாங்குதல், விற்பனை, விநியோகம், ஆதரவு மற்றும் வெகுமதிகள் உள்ளிட்ட ஷாப்ஈஸ் சந்தை பயன்பாட்டிற்கான விரிவான விதிமுறைகள்.",
    tocHeading: "உள்ளடக்கம்",
    disclaimerHeading: "பொறுப்புத்துறப்பு",
    disclaimerBody:
      "இந்த மொழிபெயர்ப்பு வசதிக்காக வழங்கப்படுகிறது. ஏதேனும் வேறுபாடு அல்லது முரண்பாடு இருந்தால் ஆங்கில வடிவமே முன்னுரிமை பெறும்.",
    lastUpdated: "கடைசியாக புதுப்பிக்கப்பட்டது: ஜூலை 2026",
    sections: [
      {
        heading: "1. விதிமுறைகளை ஏற்றுக்கொள்வதும் தகுதியும்",
        body:
          "ஷாப்ஈஸ் பயன்படுத்துவதன் மூலம் இந்த விதிமுறைகளுக்கும் தொடர்புடைய கொள்கைகளுக்கும் ஒப்புக்கொள்கிறீர்கள்.",
        points: [
          "ஆர்டர் இட அல்லது விற்பனையாளராக பதிவு செய்ய சட்டப்படி தகுதி பெற்றிருக்க வேண்டும்.",
          "ஒரு நிறுவனத்திற்காக பயன்படுத்தினால் அந்த நிறுவனத்தின் சார்பாக ஒப்புதல் அளிக்க அதிகாரம் இருக்க வேண்டும்.",
        ],
      },
      {
        heading: "2. கணக்கு பதிவு, பாதுகாப்பு மற்றும் நிறுத்தம்",
        body:
          "கட்டண நிறைவு, முகவரிகள், வாலெட், வெகுமதிகள் மற்றும் ஆர்டர் கண்காணிப்பிற்கு கணக்கு தேவை.",
        points: [
          "துல்லியமான பெயர், மின்னஞ்சல், கைபேசி எண் மற்றும் முகவரியை வழங்கவும்.",
          "உங்கள் கணக்கின் மூலம் நடக்கும் அனைத்து செயல்பாடுகளுக்கும் நீங்களே பொறுப்பு.",
          "பொது சாதனங்களில் பயன்படுத்திய பின் வெளியேறவும்.",
          "மோசடி அல்லது விதிமீறல் நடந்தால் கணக்கு இடைநீக்கம் அல்லது நிறுத்தப்படலாம்.",
        ],
      },
      {
        heading: "3. பங்கு அடிப்படையிலான அணுகல்",
        body:
          "வாடிக்கையாளர், விற்பனையாளர், நிர்வாகி, ஆதரவு மற்றும் விநியோக பங்குகளுக்கு தனித்தனி அணுகல் வழங்கப்படுகிறது.",
      },
      {
        heading: "4. தயாரிப்பு விவரங்கள், விலை மற்றும் இருப்பு",
        body:
          "தயாரிப்பு தகவல், அளவு வழிகாட்டி, விலை மற்றும் சலுகைகள் துல்லியமாக காட்ட முயற்சி செய்யப்படுகிறது.",
        points: [
          "அளவு பரிந்துரைகள் வழிகாட்டுதலுக்கு மட்டுமே.",
          "செக்அவுட் முடிவதற்கு முன் இருப்பு மாறலாம்.",
        ],
      },
      {
        heading: "5. ஆர்டர்கள், ரசீதுகள் மற்றும் ரத்து",
        body:
          "அனுப்பப்படுவதற்கு முன் தகுதியான ஆர்டர்களை ரத்து செய்யலாம்; அனுப்பிய பின் திரும்பப்பெறும் நடைமுறையைப் பின்பற்ற வேண்டும்.",
      },
      {
        heading: "6. பணப்பரிவர்த்தனைகள் மற்றும் தோல்வியுற்ற பரிவர்த்தனைகள்",
        body:
          "ஆதரிக்கப்படும் கட்டண முறைகளுடன் தகுதியான வாலெட், புள்ளிகள் மற்றும் கூப்பன்களைப் பயன்படுத்தலாம்.",
      },
      {
        heading: "7. விநியோகம் மற்றும் நிறைவேற்ற காலக்கெடு",
        body:
          "மதிப்பிடப்பட்ட விநியோக தேதிகள் அஞ்சல் குறியீடு, கிடங்கு மற்றும் SLA விதிகளின் அடிப்படையில் கணக்கிடப்படுகின்றன.",
      },
      {
        heading: "8. திரும்பப்பெறுதல், மாற்றீடு மற்றும் பணமீட்பு",
        body:
          "திரும்பப் பெறும் தகுதி தயாரிப்பு வகை மற்றும் கால அளவைப் பொறுத்தது. தரச் சோதனைக்குப் பின் பணமீட்பு செயலாக்கப்படும்.",
      },
      {
        heading: "9. வாலெட், வெகுமதி புள்ளிகள் மற்றும் கூப்பன்கள்",
        body:
          "இவை தகுதி, காலாவதி மற்றும் பயன்பாட்டு வரம்புகளுக்கு உட்பட்டவை; பணமாக மாற்றவோ மாற்றவோ முடியாது.",
      },
      {
        heading: "10. மதிப்புரைகள் மற்றும் கேள்விகள்",
        body:
          "பொது உள்ளடக்கங்களில் தனிப்பட்ட தொலைபேசி எண் அல்லது கட்டண விவரங்களைப் பகிர வேண்டாம்.",
      },
      {
        heading: "11. அறிவுசார் சொத்துரிமை",
        body:
          "ஷாப்ஈஸ் வடிவமைப்பு, சின்னங்கள் மற்றும் குறியீடு பதிப்புரிமை சட்டங்களால் பாதுகாக்கப்படுகின்றன.",
      },
      {
        heading: "12. தடைசெய்யப்பட்ட பயன்பாடு",
        body:
          "அனுமதியற்ற அணுகல், போலி ஆர்டர்கள், கூப்பன் தவறான பயன்பாடு மற்றும் தீங்கு விளைவிக்கும் ஸ்கிரிப்ட்கள் தடைசெய்யப்பட்டுள்ளன.",
      },
      {
        heading: "13. தனிப்பயனாக்கம் மற்றும் அறிவிப்புகள்",
        body:
          "உலாவல் மற்றும் ஆர்டர் வரலாற்றின் அடிப்படையில் பரிந்துரைகள் காட்டப்படலாம்.",
      },
      {
        heading: "14. மூன்றாம் தரப்பு சேவைகள்",
        body:
          "வெளிப்புற இணையதளங்களின் உள்ளடக்கம் அல்லது தனியுரிமை நடைமுறைகளுக்கு ஷாப்ஈஸ் பொறுப்பல்ல.",
      },
      {
        heading: "15. சேவை தடைகள்",
        body:
          "நெட்வொர்க் பராமரிப்பு அல்லது இயற்கை பேரிடர்களால் ஏற்படும் தாமதங்களுக்கு ஷாப்ஈஸ் பொறுப்பல்ல.",
      },
      {
        heading: "16. பொறுப்பு வரம்பு மற்றும் விளக்க அறிவிப்பு",
        body:
          "ஷாப்ஈஸ் ஒரு விளக்க பயன்பாடு; உற்பத்தி பயன்பாட்டிற்கு முன் பாதுகாப்பு மற்றும் தரவு சரிபார்க்கப்பட வேண்டும்.",
      },
      {
        heading: "17. விதிமுறை புதுப்பிப்புகள்",
        body:
          "தொடர்ந்து பயன்படுத்துவது புதுப்பிக்கப்பட்ட விதிமுறைகளை ஏற்றுக்கொள்வதாகக் கருதப்படும்.",
      },
      {
        heading: "18. குறை தீர்ப்பு மற்றும் தொடர்பு",
        body:
          "கேள்விகளுக்கு உதவி மையம் அல்லது Support Tickets பக்கத்தைப் பயன்படுத்தவும்.",
      },
    ],
  },

  ml: {
    title: "ഷോപ്പ്‌ഈസ്: ഉപയോഗ നിബന്ധനകൾ",
    subtitle:
      "ഷോപ്പിംഗ്, വിൽപ്പന, ഡെലിവറി, പിന്തുണ, പ്രതിഫലങ്ങൾ എന്നിവ ഉൾപ്പെടുന്ന ഷോപ്പ്‌ഈസ് വിപണി ആപ്ലിക്കേഷനുള്ള വിശദമായ നിബന്ധനകൾ.",
    tocHeading: "ഉള്ളടക്കം",
    disclaimerHeading: "നിരാകരണം",
    disclaimerBody:
      "ഈ വിവർത്തനം സൗകര്യാർത്ഥം മാത്രം നൽകിയതാണ്. ഏതെങ്കിലും വ്യത്യാസമോ അസ്പഷ്ടതയോ ഉണ്ടായാൽ ഇംഗ്ലീഷ് രൂപത്തിനായിരിക്കും മുൻഗണന.",
    lastUpdated: "അവസാനം പുതുക്കിയത്: ജൂലൈ 2026",
    sections: [
      {
        heading: "1. നിബന്ധനകളുടെ അംഗീകാരവും യോഗ്യതയും",
        body:
          "ഷോപ്പ്‌ഈസ് ഉപയോഗിക്കുന്നതിലൂടെ നിങ്ങൾ ഈ നിബന്ധനകളും അനുബന്ധ നയങ്ങളും പാലിക്കാൻ സമ്മതിക്കുന്നു.",
      },
      {
        heading: "2. അക്കൗണ്ട് രജിസ്ട്രേഷനും സുരക്ഷയും",
        body:
          "ചെക്ക്ഔട്ട്, വിലാസങ്ങൾ, വാലറ്റ്, പ്രതിഫലങ്ങൾ, ഓർഡർ ട്രാക്കിംഗ് എന്നിവയ്ക്ക് സജീവ അക്കൗണ്ട് ആവശ്യമാണ്.",
        points: [
          "കൃത്യമായ പേര്, ഇമെയിൽ, മൊബൈൽ നമ്പർ, വിലാസം എന്നിവ നൽകുക.",
          "അക്കൗണ്ടിലൂടെയുള്ള പ്രവർത്തനങ്ങൾക്ക് ഉപയോക്താവാണ് ഉത്തരവാദി.",
          "പൊതു ഉപകരണങ്ങളിൽ നിന്ന് ലോഗ്ഔട്ട് ചെയ്യുക.",
        ],
      },
      {
        heading: "3. പങ്ക് അടിസ്ഥാനത്തിലുള്ള പ്രവേശനം",
        body:
          "ഉപഭോക്താവ്, വിൽപ്പനക്കാരൻ, ഭരണാധികാരി, പിന്തുണ, ഡെലിവറി എന്നീ പങ്കുകൾക്ക് അനുവദിച്ച ഡാഷ്‌ബോർഡുകൾ മാത്രമേ പ്രവേശിക്കാൻ കഴിയൂ.",
      },
      {
        heading: "4. ഉൽപ്പന്ന വിവരങ്ങളും വിലയും",
        body:
          "വിലകളും സ്റ്റോക്കും ചെക്ക്ഔട്ട് പൂർത്തിയാക്കുന്നതിന് മുമ്പ് മാറാൻ സാധ്യതയുണ്ട്; സൈസ് ശുപാർശകൾ മാർഗ്ഗനിർദ്ദേശത്തിന് മാത്രമാണ്.",
      },
      {
        heading: "5. ഓർഡറുകളും റദ്ദാക്കലും",
        body:
          "ഷിപ്പ് ചെയ്യുന്നതിന് മുമ്പ് അർഹമായ ഓർഡറുകൾ റദ്ദാക്കാം; അതിനുശേഷം മടക്ക നടപടിക്രമം പിന്തുടരണം.",
      },
      {
        heading: "6. പണമടയ്ക്കലുകളും പരാജയപ്പെട്ട ഇടപാടുകളും",
        body:
          "പിന്തുണയ്ക്കുന്ന പേയ്‌മെന്റ് രീതികൾക്കൊപ്പം വാലറ്റ്, പോയിന്റുകൾ, കൂപ്പണുകൾ എന്നിവ ഉപയോഗിക്കാം.",
      },
      {
        heading: "7. ഡെലിവറിയും സമയപരിധിയും",
        body:
          "പിന്‍കോഡ്, മേഖല, ഗോഡൗൺ, SLA നിയമങ്ങൾ എന്നിവ അടിസ്ഥാനമാക്കിയാണ് ഡെലിവറി തീയതി കണക്കാക്കുന്നത്.",
      },
      {
        heading: "8. മടക്കവും റീഫണ്ടും",
        body:
          "ഗുണനിലവാര പരിശോധനയ്ക്ക് ശേഷം യഥാർത്ഥ പേയ്‌മെന്റ് രീതി, വാലറ്റ് ക്രെഡിറ്റ് അല്ലെങ്കിൽ കൂപ്പൺ ആയി റീഫണ്ട് നൽകും.",
      },
      {
        heading: "9. വാലറ്റ്, പ്രതിഫലങ്ങൾ, കൂപ്പണുകൾ",
        body:
          "കാലാവധി കഴിഞ്ഞ ആനുകൂല്യങ്ങൾ പുനഃസജീവമാക്കാനോ പണമായി മാറ്റാനോ കഴിയില്ല.",
      },
      {
        heading: "10. അവലോകനങ്ങളും ചോദ്യങ്ങളും",
        body:
          "പൊതു പോസ്റ്റുകളിൽ വ്യക്തിഗത ഫോൺ നമ്പറുകളോ പേയ്‌മെന്റ് വിവരങ്ങളോ ഉൾപ്പെടുത്തരുത്.",
      },
      {
        heading: "11. ബൗദ്ധിക സ്വത്തവകാശം",
        body:
          "ഷോപ്പ്‌ഈസ് ഡിസൈൻ, ലോഗോ, കോഡ് എന്നിവ പകർപ്പവകാശ നിയമങ്ങളാൽ സംരക്ഷിക്കപ്പെട്ടിരിക്കുന്നു.",
      },
      {
        heading: "12. നിരോധിത ഉപയോഗം",
        body:
          "അനധികൃത പ്രവേശനം, വ്യാജ ഓർഡറുകൾ, കൂപ്പൺ ദുരുപയോഗം, ദോഷകരമായ സ്ക്രിപ്റ്റുകൾ എന്നിവ നിരോധിച്ചിരിക്കുന്നു.",
      },
      {
        heading: "13. വ്യക്തിഗതീകരണവും അറിയിപ്പുകളും",
        body:
          "ബ്രൗസിംഗ്, ഓർഡർ ചരിത്രം എന്നിവയെ അടിസ്ഥാനമാക്കി വ്യക്തിഗത നിർദ്ദേശങ്ങൾ കാണിക്കും.",
      },
      {
        heading: "14. മൂന്നാം കക്ഷി സേവനങ്ങൾ",
        body:
          "ബാഹ്യ വെബ്‌സൈറ്റുകളുടെ ഉള്ളടക്കത്തിനോ സ്വകാര്യതാ നയത്തിനോ ഷോപ്പ്‌ഈസ് ഉത്തരവാദിയല്ല.",
      },
      {
        heading: "15. സേവന തടസ്സങ്ങൾ",
        body:
          "നെറ്റ്‌വർക്ക് പ്രശ്നങ്ങൾ അല്ലെങ്കിൽ പ്രകൃതി ദുരന്തങ്ങൾ മൂലമുള്ള കാലതാമസത്തിന് ഷോപ്പ്‌ഈസ് ഉത്തരവാദിയല്ല.",
      },
      {
        heading: "16. ഉത്തരവാദിത്വ പരിധിയും ഡെമോ അറിയിപ്പും",
        body:
          "ഷോപ്പ്‌ഈസ് ഒരു പ്രദർശന ആപ്ലിക്കേഷനാണ്; ഉൽപ്പാദന ഉപയോഗത്തിന് മുമ്പ് സുരക്ഷ പരിശോധിക്കണം.",
      },
      {
        heading: "17. നിബന്ധനകളിലെ മാറ്റങ്ങൾ",
        body:
          "തുടർച്ചയായ ഉപയോഗം പുതുക്കിയ നിബന്ധനകളുടെ അംഗീകാരമായി കണക്കാക്കും.",
      },
      {
        heading: "18. പരാതി പരിഹാരവും ബന്ധപ്പെടലും",
        body:
          "സംശയങ്ങൾക്ക് സഹായ കേന്ദ്രമോ Support Tickets പേജോ ഉപയോഗിക്കുക.",
      },
    ],
  },

  kn: {
    title: "ಶಾಪ್‌ಈಸ್: ಬಳಕೆಯ ನಿಯಮಗಳು",
    subtitle:
      "ಖರೀದಿ, ಮಾರಾಟ, ವಿತರಣೆ, ಬೆಂಬಲ ಮತ್ತು ಬಹುಮಾನಗಳನ್ನು ಒಳಗೊಂಡ ಶಾಪ್‌ಈಸ್ ಮಾರುಕಟ್ಟೆ ಅನ್ವಯದ ವಿವರವಾದ ನಿಯಮಗಳು.",
    tocHeading: "ವಿಷಯಗಳು",
    disclaimerHeading: "ಹಕ್ಕುತ್ಯಾಗ",
    disclaimerBody:
      "ಈ ಅನುವಾದವನ್ನು ಅನುಕೂಲಕ್ಕಾಗಿ ಮಾತ್ರ ನೀಡಲಾಗಿದೆ. ಯಾವುದೇ ವ್ಯತ್ಯಾಸ ಅಥವಾ ಅಸ್ಪಷ್ಟತೆ ಇದ್ದಲ್ಲಿ ಇಂಗ್ಲಿಷ್ ರೂಪಕ್ಕೆ ಆದ್ಯತೆ ನೀಡಲಾಗುತ್ತದೆ.",
    lastUpdated: "ಕೊನೆಯದಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ: ಜುಲೈ 2026",
    sections: [
      {
        heading: "1. ನಿಯಮಗಳ ಅಂಗೀಕಾರ ಮತ್ತು ಅರ್ಹತೆ",
        body:
          "ಶಾಪ್‌ಈಸ್ ಬಳಸುವ ಮೂಲಕ ನೀವು ಈ ನಿಯಮಗಳು ಮತ್ತು ಸಂಬಂಧಿತ ನೀತಿಗಳನ್ನು ಒಪ್ಪುತ್ತೀರಿ.",
      },
      {
        heading: "2. ಖಾತೆ ನೋಂದಣಿ, ಭದ್ರತೆ ಮತ್ತು ರದ್ದತಿ",
        body:
          "ಚೆಕ್‌ಔಟ್, ವಿಳಾಸಗಳು, ವಾಲೆಟ್, ಬಹುಮಾನಗಳು ಮತ್ತು ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್‌ಗಾಗಿ ಖಾತೆ ಅಗತ್ಯವಿದೆ.",
        points: [
          "ನಿಖರವಾದ ಹೆಸರು, ಇಮೇಲ್, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ವಿಳಾಸ ನೀಡಿ.",
          "ಖಾತೆಯ ಚಟುವಟಿಕೆಗಳಿಗೆ ಬಳಕೆದಾರರೇ ಜವಾಬ್ದಾರರು.",
          "ಹಂಚಿದ ಸಾಧನಗಳಲ್ಲಿ ಬಳಸಿದ ನಂತರ ಲಾಗ್‌ಔಟ್ ಮಾಡಿ.",
        ],
      },
      {
        heading: "3. ಪಾತ್ರ ಆಧಾರಿತ ಪ್ರವೇಶ",
        body:
          "ಗ್ರಾಹಕ, ಮಾರಾಟಗಾರ, ನಿರ್ವಾಹಕ, ಬೆಂಬಲ ಮತ್ತು ವಿತರಣಾ ಪಾತ್ರಗಳಿಗೆ ತಮ್ಮ ಅಧಿಕೃತ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗಳು ಮಾತ್ರ ಲಭ್ಯ.",
      },
      {
        heading: "4. ಉತ್ಪನ್ನ ವಿವರಗಳು, ಬೆಲೆ ಮತ್ತು ಲಭ್ಯತೆ",
        body:
          "ಬೆಲೆಗಳು ಮತ್ತು ಸ್ಟಾಕ್ ಚೆಕ್‌ಔಟ್ ಪೂರ್ಣಗೊಳ್ಳುವ ಮೊದಲು ಬದಲಾಗಬಹುದು; ಗಾತ್ರದ ಶಿಫಾರಸುಗಳು ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ಮಾತ್ರ.",
      },
      {
        heading: "5. ಆರ್ಡರ್‌ಗಳು ಮತ್ತು ರದ್ದತಿ",
        body:
          "ಶಿಪ್ ಮಾಡುವ ಮೊದಲು ಅರ್ಹ ಆರ್ಡರ್‌ಗಳನ್ನು ರದ್ದುಗೊಳಿಸಬಹುದು; ನಂತರ ಮರಳಿ ನೀಡುವ ಪ್ರಕ್ರಿಯೆ ಅನ್ವಯಿಸುತ್ತದೆ.",
      },
      {
        heading: "6. ಪಾವತಿಗಳು ಮತ್ತು ವಿಫಲ ವಹಿವಾಟುಗಳು",
        body:
          "ಬೆಂಬಲಿತ ಪಾವತಿ ವಿಧಾನಗಳೊಂದಿಗೆ ವಾಲೆಟ್, ಪಾಯಿಂಟ್‌ಗಳು ಮತ್ತು ಕೂಪನ್‌ಗಳನ್ನು ಬಳಸಬಹುದು.",
      },
      {
        heading: "7. ವಿತರಣೆ ಮತ್ತು ಸಮಯ ಮಿತಿ",
        body:
          "ಪಿನ್ ಕೋಡ್, ವಲಯ, ಗೋದಾಮು ಮತ್ತು SLA ನಿಯಮಗಳ ಆಧಾರದ ಮೇಲೆ ವಿತರಣಾ ದಿನಾಂಕ ಅಂದಾಜಿಸಲಾಗುತ್ತದೆ.",
      },
      {
        heading: "8. ಮರಳಿ ನೀಡಿಕೆ ಮತ್ತು ಮರುಪಾವತಿ",
        body:
          "ಗುಣಮಟ್ಟ ಪರಿಶೀಲನೆಯ ನಂತರ ಮೂಲ ಪಾವತಿ ವಿಧಾನ, ವಾಲೆಟ್ ಕ್ರೆಡಿಟ್ ಅಥವಾ ಕೂಪನ್ ಮೂಲಕ ಮರುಪಾವತಿ ಮಾಡಲಾಗುತ್ತದೆ.",
      },
      {
        heading: "9. ವಾಲೆಟ್, ಬಹುಮಾನಗಳು ಮತ್ತು ಕೂಪನ್‌ಗಳು",
        body:
          "ಅವಧಿ ಮೀರಿದ ಕೂಪನ್‌ಗಳು ಅಥವಾ ಪಾಯಿಂಟ್‌ಗಳನ್ನು ಮರುಸಕ್ರಿಯಗೊಳಿಸಲು ಅಥವಾ ನಗದಾಗಿ ಬದಲಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.",
      },
      {
        heading: "10. ವಿಮರ್ಶೆಗಳು ಮತ್ತು ಪ್ರಶ್ನೆಗಳು",
        body:
          "ಸಾರ್ವಜನಿಕ ಪೋಸ್ಟ್‌ಗಳಲ್ಲಿ ಫೋನ್ ಸಂಖ್ಯೆಗಳು ಅಥವಾ ಪಾವತಿ ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.",
      },
      {
        heading: "11. ಬೌದ್ಧಿಕ ಆಸ್ತಿ ಹಕ್ಕುಗಳು",
        body:
          "ಶಾಪ್‌ಈಸ್ ವಿನ್ಯಾಸ, ಲೋಗೋಗಳು ಮತ್ತು ಕೋಡ್ ಹಕ್ಕುಸ್ವಾಮ್ಯ ಕಾನೂನುಗಳಿಂದ ರಕ್ಷಿಸಲ್ಪಟ್ಟಿವೆ.",
      },
      {
        heading: "12. ನಿಷೇಧಿತ ಬಳಕೆ",
        body:
          "ಅನಧಿಕೃತ ಪ್ರವೇಶ, ನಕಲಿ ಆರ್ಡರ್‌ಗಳು, ಕೂಪನ್ ದುರುಪಯೋಗ ಮತ್ತು ಹಾನಿಕಾರಕ ಸ್ಕ್ರಿಪ್ಟ್‌ಗಳನ್ನು ನಿಷೇಧಿಸಲಾಗಿದೆ.",
      },
      {
        heading: "13. ವೈಯಕ್ತೀಕರಣ ಮತ್ತು ಸೂಚನೆಗಳು",
        body:
          "ಬ್ರೌಸಿಂಗ್ ಮತ್ತು ಆರ್ಡರ್ ಇತಿಹಾಸದ ಆಧಾರದ ಮೇಲೆ ವೈಯಕ್ತಿಕ ಶಿಫಾರಸುಗಳನ್ನು ತೋರಿಸಬಹುದು.",
      },
      {
        heading: "14. ಮೂರನೇ ವ್ಯಕ್ತಿಯ ಸೇವೆಗಳು",
        body:
          "ಬಾಹ್ಯ ವೆಬ್‌ಸೈಟ್‌ಗಳ ವಿಷಯ ಅಥವಾ ಗೌಪ್ಯತಾ ನೀತಿಗಳಿಗೆ ಶಾಪ್‌ಈಸ್ ಜವಾಬ್ದಾರನಲ್ಲ.",
      },
      {
        heading: "15. ಸೇವಾ ಅಡಚಣೆಗಳು",
        body:
          "ನೆಟ್‌ವರ್ಕ್ ಸಮಸ್ಯೆಗಳು ಅಥವಾ ನೈಸರ್ಗಿಕ ವಿಕೋಪಗಳಿಂದಾಗುವ ವಿಳಂಬಗಳಿಗೆ ಶಾಪ್‌ಈಸ್ ಹೊಣೆಯಲ್ಲ.",
      },
      {
        heading: "16. ಹೊಣೆಗಾರಿಕೆ ಮಿತಿ ಮತ್ತು ಡೆಮೊ ಸೂಚನೆ",
        body:
          "ಶಾಪ್‌ಈಸ್ ಒಂದು ಪ್ರದರ್ಶನ ಅನ್ವಯವಾಗಿದೆ; ಉತ್ಪಾದನಾ ಬಳಕೆಗೆ ಮೊದಲು ಭದ್ರತೆಯನ್ನು ಪರಿಶೀಲಿಸಬೇಕು.",
      },
      {
        heading: "17. ನಿಯಮಗಳ ನವೀಕರಣಗಳು",
        body:
          "ನಿರಂತರ ಬಳಕೆಯನ್ನು ನವೀಕರಿಸಿದ ನಿಯಮಗಳ ಅಂಗೀಕಾರವಾಗಿ ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ.",
      },
      {
        heading: "18. ದೂರು ಪರಿಹಾರ ಮತ್ತು ಸಂಪರ್ಕ",
        body:
          "ಪ್ರಶ್ನೆಗಳಿಗೆ ಸಹಾಯ ಕೇಂದ್ರ ಅಥವಾ Support Tickets ಪುಟವನ್ನು ಬಳಸಿ.",
      },
    ],
  },
};

const TermsAndConditionsPage = () => {
  const [selectedLanguage, setSelectedLanguage] =
    useState<LegalLanguageCode>("en");

  const content = useMemo(() => {
    return termsContent[selectedLanguage];
  }, [selectedLanguage]);

  return (
    <main className="mleg-page">
      <section className="mleg-header">
        <div className="mleg-header-inner">
          <div className="mleg-lang-bar">
            <LegalLanguageDropdown
              selectedLanguage={selectedLanguage}
              onLanguageChange={setSelectedLanguage}
            />
          </div>

          <span className="mleg-eyebrow">Legal Policy</span>
          <h1 className="mleg-title">{content.title}</h1>
          <p className="mleg-subtitle">{content.subtitle}</p>
          <div className="mleg-meta-row">
            <span>{content.lastUpdated}</span>
            <span>•</span>
            <span>{content.sections.length} Sections</span>
          </div>
        </div>
      </section>

      <div className="mleg-container">
        <nav className="mleg-toc" aria-label="Terms of Use sections">
          <h2 className="mleg-toc-title">{content.tocHeading}</h2>
          <ul className="mleg-toc-list">
            {content.sections.map((section, index) => (
              <li key={`toc-${index}`}>
                <a className="mleg-toc-link" href={`#terms-section-${index}`}>
                  {section.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="mleg-card">
          {selectedLanguage !== "en" ? (
            <div className="mleg-disclaimer" role="alert">
              <strong>{content.disclaimerHeading}</strong>
              {content.disclaimerBody}
            </div>
          ) : null}

          {content.sections.map((section, index) => (
            <section
              key={`sec-${index}`}
              id={`terms-section-${index}`}
              className="mleg-section"
            >
              <h2 className="mleg-section-heading">{section.heading}</h2>
              <p className="mleg-section-body">{section.body}</p>

              {section.points ? (
                <ul className="mleg-points">
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <p className="mleg-footer-note">{content.lastUpdated}</p>
        </article>
      </div>
    </main>
  );
};

export default TermsAndConditionsPage;