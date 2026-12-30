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

const privacyPolicyContent: Record<LegalLanguageCode, LegalPageContent> = {
  en: {
    title: "ShopEase: Privacy Policy",
    subtitle:
      "This policy explains how ShopEase collects, uses, shares, retains, and safeguards your information across shopping, fulfillment, rewards, and support workflows.",
    tocHeading: "Contents",
    disclaimerHeading: "Disclaimer",
    disclaimerBody:
      "Translations are provided for convenience. In case of any discrepancy or difference, the English version will take precedence.",
    lastUpdated: "Last updated: July 2026",
    sections: [
      {
        heading: "1. Introduction & Scope",
        body:
          "ShopEase is an e-commerce marketplace application covering product browsing, ordering, saved addresses, delivery tracking, wallet credits, reward points, coupons, reviews, questions, returns, refunds, and customer support. This policy applies to all users accessing ShopEase across Customer, Seller, Admin, Support, and fulfillment roles.",
      },
      {
        heading: "2. Information We Collect",
        body:
          "We collect only the information necessary to deliver marketplace functionality, fulfill orders, personalize recommendations, and maintain platform security.",
        points: [
          "Account & identity details: name, email address, mobile number, assigned role, and login status.",
          "Saved addresses & delivery details: recipient name, phone number, street address, city, state, pincode, and default address preference.",
          "Shopping & behavioral activity: cart contents, wishlist items, recently viewed products, search queries, and product clicks.",
          "Order, payment & ledger history: placed orders, payment method selection, wallet transactions, reward point movements, coupon redemptions, returns, and refund records.",
          "User-generated content & support records: product reviews, star ratings, Q&A submissions, and support ticket messages.",
          "Device & browser preferences: locally stored UI preferences, language selection, and session tokens.",
        ],
      },
      {
        heading: "3. How We Use Your Information",
        body:
          "Information collected by ShopEase is used strictly to operate, improve, and secure the shopping experience.",
        points: [
          "To process orders, verify checkout totals, schedule fulfillment, and deliver tracking updates.",
          "To calculate delivery promises, COD eligibility, and return/replacement windows.",
          "To maintain accurate wallet balances, reward point ledgers, coupon eligibility, and expiry alerts.",
          "To personalize product recommendations, recently viewed shelves, and size suggestions.",
          "To respond to support tickets, return requests, refund disputes, and account notifications.",
          "To enforce role-based access control and detect fraudulent or abusive activity.",
        ],
      },
      {
        heading: "4. Legal Basis & User Consent",
        body:
          "By creating an account, placing an order, or adjusting preferences on ShopEase, you consent to the processing of your information as described in this policy. Where applicable, certain records are processed to fulfill transactional obligations, resolve disputes, or maintain operational audit logs.",
      },
      {
        heading: "5. Saved Addresses & Delivery Data",
        body:
          "Saved addresses are used to calculate pincode serviceability, estimate delivery dates, allocate warehouses, dispatch shipments, and schedule return pickups. You can add, edit, delete, or change your default address at any time from the Saved Addresses page.",
      },
      {
        heading: "6. Payments, Wallet, Rewards & Coupons",
        body:
          "Payment selections and benefit redemptions are recorded in order snapshots and transaction ledgers to provide clear receipts, refund reconciliation, and savings summaries. ShopEase does not intentionally store raw card CVVs, ATM PINs, or UPI MPINs.",
      },
      {
        heading: "7. Reviews, Questions & Public Content",
        body:
          "Product reviews, ratings, and product questions submitted on product detail pages may be visible to other shoppers and staff. Please avoid posting sensitive personal data—such as home addresses, phone numbers, IDs, or payment details—inside public comments.",
      },
      {
        heading: "8. Personalization & Size Recommendations",
        body:
          "ShopEase may analyze browsing history, cart/wishlist selections, past orders, preferred categories, brands, and saved measurements to display tailored product shelves and size recommendations. These suggestions are optional aids and never override your manual selection.",
      },
      {
        heading: "9. Cookies, Local Storage & Session Persistence",
        body:
          "ShopEase uses browser local storage and session mechanisms to remember your active login session, recently viewed items, recent search queries, and UI preferences.",
        points: [
          "Essential storage supports authentication state, cart persistence, and role routing.",
          "Preference storage remembers recent searches and selected display language.",
          "Clearing your browser storage or cookies will sign you out and remove locally cached history.",
        ],
      },
      {
        heading: "10. Data Sharing & Role-Based Access",
        body:
          "ShopEase does not sell your personal information. Access to account or order data is restricted on a need-to-know basis through role-based access controls.",
        points: [
          "Sellers see order, shipping, and SKU data strictly needed to fulfill their assigned orders.",
          "Delivery, pickup, logistics, and warehouse roles view shipment routing and contact details required for delivery completion.",
          "Support teams and administrators access relevant records to investigate tickets, returns, refunds, and platform health.",
        ],
      },
      {
        heading: "11. Data Security & Safeguards",
        body:
          "ShopEase applies role-based routing, session checks, scoped API queries, and confirmation prompts for destructive actions (such as deleting notifications or accounts). Because no web application can guarantee absolute security, always use a strong password and sign out from shared devices.",
      },
      {
        heading: "12. Data Retention & Account Deletion",
        body:
          "We retain order, payment, wallet, reward, refund, and support ticket records as needed for operational visibility, audit trails, and troubleshooting. You may request account deletion from the account settings page; certain anonymized or transactional records may be retained where required for accounting or dispute resolution.",
      },
      {
        heading: "13. Your Privacy Rights & Choices",
        body:
          "Depending on your jurisdiction, you may have rights to access, correct, update, export, or request deletion of your personal data.",
        points: [
          "Update your name, contact details, and profile preferences directly in My Profile.",
          "Manage or delete delivery addresses in Saved Addresses.",
          "Review your order, wallet, reward, and coupon ledgers inside your account dashboards.",
          "Clear locally stored recent searches or recently viewed items directly from the interface.",
          "Reach out to Support for data correction or account removal assistance.",
        ],
      },
      {
        heading: "14. Children's Privacy",
        body:
          "ShopEase is not intended for unsupervised use by minors. We do not knowingly collect personal information from children without appropriate parental or guardian consent.",
      },
      {
        heading: "15. Policy Updates",
        body:
          "We may update this Privacy Policy periodically as new features, data flows, or compliance obligations are introduced. Any revisions will be posted on this page with an updated effective date.",
      },
      {
        heading: "16. Contact & Grievance Officer",
        body:
          "For privacy questions, data requests, or complaints regarding how your information is handled, please submit a request through the Support Tickets page or visit the Help Center inside ShopEase.",
      },
    ],
  },

  te: {
    title: "షాప్‌ఈజ్: గోప్యతా విధానం",
    subtitle:
      "షాపింగ్, డెలివరీ, రివార్డులు మరియు సపోర్ట్ వర్క్‌ఫ్లోలలో షాప్‌ఈజ్ మీ సమాచారాన్ని ఎలా సేకరిస్తుంది, ఉపయోగిస్తుంది, పంచుకుంటుంది మరియు రక్షిస్తుందో ఈ విధానం వివరిస్తుంది.",
    tocHeading: "విషయ సూచిక",
    disclaimerHeading: "నిరాకరణ",
    disclaimerBody:
      "ఈ అనువాదం సౌలభ్యం కోసం మాత్రమే అందించబడింది. ఏదైనా తేడా లేదా అస్పష్టత ఉంటే ఆంగ్ల రూపానికే ప్రాధాన్యం ఉంటుంది.",
    lastUpdated: "చివరిగా నవీకరించబడింది: జూలై 2026",
    sections: [
      {
        heading: "1. పరిచయం & పరిధి",
        body:
          "కస్టమర్, సెల్లర్, అడ్మిన్, సపోర్ట్ మరియు డెలివరీ పాత్రలతో కూడిన షాప్‌ఈజ్ వినియోగదారులందరికీ ఈ గోప్యతా విధానం వర్తిస్తుంది.",
      },
      {
        heading: "2. మేము సేకరించే సమాచారం",
        body:
          "మార్కెట్‌ప్లేస్ సేవలను అందించడానికి అవసరమైన సమాచారాన్ని మాత్రమే సేకరిస్తాము.",
        points: [
          "పేరు, ఇమెయిల్, మొబైల్ నంబర్ మరియు రోల్ వంటి ఖాతా వివరాలు.",
          "డెలివరీ మరియు రిటర్న్‌ల కోసం సేవ్ చేసిన చిరునామాలు.",
          "కార్ట్, విష్‌లిస్ట్, శోధన చరిత్ర మరియు ఇటీవల చూసిన ఉత్పత్తులు.",
          "ఆర్డర్లు, వాలెట్, రివార్డ్ పాయింట్లు, కూపన్ మరియు రీఫండ్ లావాదేవీలు.",
          "సమీక్షలు, రేటింగ్‌లు, ప్రశ్నలు మరియు సపోర్ట్ టికెట్లు.",
        ],
      },
      {
        heading: "3. సమాచారం వినియోగం",
        body:
          "ఆర్డర్ ప్రాసెసింగ్, డెలివరీ అంచనాలు, వాలెట్/రివార్డ్ నిర్వహణ, వ్యక్తిగత సిఫార్సులు మరియు భద్రత కోసం సమాచారం ఉపయోగించబడుతుంది.",
      },
      {
        heading: "4. చట్టపరమైన ఆధారం & సమ్మతి",
        body:
          "ఖాతా సృష్టించడం లేదా ఆర్డర్ పెట్టడం ద్వారా ఈ విధానం ప్రకారం మీ సమాచారాన్ని ప్రాసెస్ చేయడానికి మీరు సమ్మతిస్తారు.",
      },
      {
        heading: "5. సేవ్ చేసిన చిరునామాలు & డెలివరీ డేటా",
        body:
          "పిన్ కోడ్ సేవా లభ్యత, డెలివరీ తేదీ అంచనా మరియు పికప్/షిప్‌మెంట్ కోసం చిరునామాలు ఉపయోగించబడతాయి.",
      },
      {
        heading: "6. చెల్లింపులు, వాలెట్, రివార్డులు & కూపన్లు",
        body:
          "రసీదులు మరియు రీఫండ్ పరిశీలన కోసం లావాదేవీల వివరాలు నిల్వ చేయబడతాయి. కార్డ్ CVV లేదా UPI MPIN వంటివి నిల్వ చేయము.",
      },
      {
        heading: "7. సమీక్షలు & పబ్లిక్ కంటెంట్",
        body:
          "సమీక్షలు మరియు ప్రశ్నలు ఇతర వినియోగదారులకు కనిపించవచ్చు. సున్నితమైన వ్యక్తిగత వివరాలను పబ్లిక్‌గా పోస్ట్ చేయవద్దు.",
      },
      {
        heading: "8. వ్యక్తిగతీకరణ & సైజ్ సిఫార్సులు",
        body:
          "బ్రౌజింగ్ చరిత్ర మరియు గత ఆర్డర్ల ఆధారంగా వ్యక్తిగత సిఫార్సులు మరియు సైజ్ సూచనలు చూపించబడతాయి.",
      },
      {
        heading: "9. కుకీలు & లోకల్ స్టోరేజ్",
        body:
          "సెషన్లు, ఇటీవల చూసిన ఉత్పత్తులు, శోధన చరిత్ర మరియు భాషా ఎంపికల కోసం బ్రౌజర్ స్టోరేజ్ ఉపయోగించబడుతుంది.",
      },
      {
        heading: "10. డేటా భాగస్వామ్యం & పాత్ర ఆధారిత ప్రవేశం",
        body:
          "మేము వ్యక్తిగత డేటాను విక్రయించము. ఆర్డర్ పూర్తి చేయడానికి అవసరమైన పాత్రలకు మాత్రమే పరిమిత ప్రవేశం ఉంటుంది.",
      },
      {
        heading: "11. డేటా భద్రత",
        body:
          "రోల్-బేస్డ్ రూటింగ్, సెషన్ తనిఖీలు మరియు కన్ఫర్మేషన్ ప్రాంప్ట్‌లు భద్రత కోసం అమలు చేయబడతాయి.",
      },
      {
        heading: "12. డేటా నిల్వ & ఖాతా తొలగింపు",
        body:
          "అవసరమైన ఆడిట్ మరియు ఆర్డర్ రికార్డులు నిల్వ చేయబడతాయి. మీరు ఖాతా సెట్టింగ్‌ల నుండి తొలగింపు అభ్యర్థించవచ్చు.",
      },
      {
        heading: "13. మీ గోప్యతా హక్కులు",
        body:
          "మీ ప్రొఫైల్, చిరునామాలు మరియు స్థానిక శోధన చరిత్రను ఎప్పుడైనా సవరించవచ్చు లేదా తొలగించవచ్చు.",
      },
      {
        heading: "14. పిల్లల గోప్యత",
        body:
          "తల్లిదండ్రుల పర్యవేక్షణ లేకుండా మైనర్ల ఉపయోగం కోసం ఈ వేదిక ఉద్దేశించబడలేదు.",
      },
      {
        heading: "15. విధాన నవీకరణలు",
        body:
          "కొత్త ఫీచర్లకు అనుగుణంగా ఈ విధానం ఈ పేజీలో నవీకరించబడవచ్చు.",
      },
      {
        heading: "16. సంప్రదింపు & ఫిర్యాదుల అధికారి",
        body:
          "గోప్యతా ప్రశ్నలు లేదా డేటా అభ్యర్థనల కోసం Help Center లేదా Support Tickets పేజీని ఉపయోగించండి.",
      },
    ],
  },

  hi: {
    title: "शॉपईज़: गोपनीयता नीति",
    subtitle:
      "यह नीति बताती है कि शॉपईज़ खरीदारी, पूर्ति, रिवॉर्ड और सहायता प्रक्रियाओं में आपकी जानकारी कैसे एकत्र, उपयोग, साझा और सुरक्षित करता है।",
    tocHeading: "विषय सूची",
    disclaimerHeading: "अस्वीकरण",
    disclaimerBody:
      "यह अनुवाद सुविधा के लिए दिया गया है। किसी भी अंतर या अस्पष्टता की स्थिति में अंग्रेज़ी रूप को प्राथमिकता मिलेगी।",
    lastUpdated: "अंतिम अद्यतन: जुलाई 2026",
    sections: [
      {
        heading: "1. परिचय और दायरा",
        body:
          "यह नीति ग्राहक, विक्रेता, व्यवस्थापक, सहायता और डिलीवरी भूमिकाओं सहित सभी शॉपईज़ उपयोगकर्ताओं पर लागू होती है।",
      },
      {
        heading: "2. हम कौन-सी जानकारी एकत्र करते हैं",
        body:
          "बाज़ार सेवाएँ प्रदान करने के लिए आवश्यक जानकारी ही एकत्र की जाती है।",
        points: [
          "खाता विवरण: नाम, ईमेल, मोबाइल नंबर और भूमिका।",
          "सहेजे गए पते और डिलीवरी संपर्क जानकारी।",
          "कार्ट, इच्छा सूची, खोज इतिहास और हाल ही में देखे गए उत्पाद।",
          "ऑर्डर, वॉलेट, रिवॉर्ड अंक, कूपन और धनवापसी रिकॉर्ड।",
          "समीक्षाएँ, रेटिंग, प्रश्न और सहायता टिकट संदेश।",
        ],
      },
      {
        heading: "3. जानकारी का उपयोग",
        body:
          "ऑर्डर प्रक्रिया, डिलीवरी अनुमान, वॉलेट/रिवॉर्ड प्रबंधन, वैयक्तिक सुझाव और सुरक्षा सुनिश्चित करने हेतु जानकारी का उपयोग किया जाता है।",
      },
      {
        heading: "4. कानूनी आधार और सहमति",
        body:
          "खाता बनाने या ऑर्डर देने पर आप इस नीति के अनुसार अपनी जानकारी के प्रसंस्करण हेतु सहमति देते हैं।",
      },
      {
        heading: "5. सहेजे गए पते और डिलीवरी डेटा",
        body:
          "पिन कोड सेवा, डिलीवरी अनुमान और पिकअप/शिपमेंट हेतु सहेजे गए पतों का उपयोग होता है।",
      },
      {
        heading: "6. भुगतान, वॉलेट, रिवॉर्ड और कूपन",
        body:
          "रसीद और धनवापसी मिलान के लिए लेनदेन विवरण सहेजे जाते हैं। हम कार्ड CVV या UPI MPIN संग्रहीत नहीं करते।",
      },
      {
        heading: "7. समीक्षाएँ और सार्वजनिक सामग्री",
        body:
          "उत्पाद समीक्षाएँ और प्रश्न अन्य उपयोगकर्ताओं को दिख सकते हैं; सार्वजनिक रूप से संवेदनशील जानकारी साझा न करें।",
      },
      {
        heading: "8. वैयक्तिकरण और आकार सुझाव",
        body:
          "ब्राउज़िंग इतिहास और पिछले ऑर्डर के आधार पर सुझाव और आकार सिफ़ारिशें प्रदर्शित की जा सकती हैं।",
      },
      {
        heading: "9. कुकीज़ और स्थानीय स्टोरेज",
        body:
          "सत्र, हाल ही में देखे गए उत्पाद, खोज इतिहास और भाषा प्राथमिकता के लिए ब्राउज़र स्टोरेज उपयोग होता है।",
      },
      {
        heading: "10. डेटा साझाकरण और भूमिका-आधारित पहुँच",
        body:
          "हम व्यक्तिगत जानकारी नहीं बेचते। केवल ऑर्डर पूर्ति और सहायता के लिए अधिकृत भूमिकाओं को सीमित पहुँच दी जाती है।",
      },
      {
        heading: "11. डेटा सुरक्षा",
        body:
          "भूमिका-आधारित रूटिंग, सत्र सत्यापन और संवेदनशील क्रियाओं हेतु पुष्टि प्रॉम्प्ट लागू किए जाते हैं।",
      },
      {
        heading: "12. डेटा प्रतिधारण और खाता हटाना",
        body:
          "ऑर्डर और ऑडिट रिकॉर्ड आवश्यक अवधि तक रखे जा सकते हैं। आप खाता सेटिंग से खाता हटाने का अनुरोध कर सकते हैं।",
      },
      {
        heading: "13. आपके गोपनीयता अधिकार",
        body:
          "आप अपना प्रोफ़ाइल विवरण, पते और स्थानीय खोज इतिहास कभी भी अपडेट या साफ़ कर सकते हैं।",
      },
      {
        heading: "14. बच्चों की गोपनीयता",
        body:
          "यह मंच माता-पिता की देखरेख के बिना नाबालिगों के उपयोग के लिए नहीं है।",
      },
      {
        heading: "15. नीति में बदलाव",
        body:
          "नई सुविधाओं के साथ यह नीति समय-समय पर इस पृष्ठ पर अद्यतन की जाएगी।",
      },
      {
        heading: "16. संपर्क और शिकायत अधिकारी",
        body:
          "गोपनीयता से जुड़े प्रश्नों या डेटा अनुरोधों के लिए सहायता केंद्र या Support Tickets पृष्ठ का उपयोग करें।",
      },
    ],
  },

  ta: {
    title: "ஷாப்ஈஸ்: தனியுரிமைக் கொள்கை",
    subtitle:
      "வாங்குதல், விநியோகம், வெகுமதிகள் மற்றும் ஆதரவு செயல்முறைகளில் ஷாப்ஈஸ் உங்கள் தகவலை எவ்வாறு சேகரிக்கிறது, பயன்படுத்துகிறது மற்றும் பாதுகாக்கிறது என்பதை இது விளக்குகிறது.",
    tocHeading: "உள்ளடக்கம்",
    disclaimerHeading: "பொறுப்புத்துறப்பு",
    disclaimerBody:
      "இந்த மொழிபெயர்ப்பு வசதிக்காக வழங்கப்படுகிறது. ஏதேனும் வேறுபாடு அல்லது முரண்பாடு இருந்தால் ஆங்கில வடிவமே முன்னுரிமை பெறும்.",
    lastUpdated: "கடைசியாக புதுப்பிக்கப்பட்டது: ஜூலை 2026",
    sections: [
      {
        heading: "1. அறிமுகம் மற்றும் வரம்பு",
        body:
          "வாடிக்கையாளர், விற்பனையாளர், நிர்வாகி, ஆதரவு மற்றும் விநியோக பங்குகளைப் பயன்படுத்தும் அனைவருக்கும் இந்த கொள்கை பொருந்தும்.",
      },
      {
        heading: "2. சேகரிக்கப்படும் தகவல்",
        body:
          "சந்தை சேவைகளை வழங்க தேவையான தகவல்கள் மட்டுமே சேகரிக்கப்படுகின்றன.",
        points: [
          "பெயர், மின்னஞ்சல், கைபேசி எண் மற்றும் பங்கு போன்ற கணக்கு விவரங்கள்.",
          "சேமிக்கப்பட்ட முகவரிகள் மற்றும் விநியோக விவரங்கள்.",
          "கார்ட், விருப்பப் பட்டியல், தேடல் வரலாறு மற்றும் பார்த்த தயாரிப்புகள்.",
          "ஆர்டர்கள், வாலெட், வெகுமதிகள், கூப்பன்கள் மற்றும் பணமீட்பு பதிவுகள்.",
          "மதிப்புரைகள், கேள்விகள் மற்றும் ஆதரவு டிக்கெட்டுகள்.",
        ],
      },
      {
        heading: "3. தகவலின் பயன்பாடு",
        body:
          "ஆர்டர் செயலாக்கம், விநியோக மதிப்பீடு, வாலெட் மேலாண்மை, பரிந்துரைகள் மற்றும் பாதுகாப்பிற்காக தகவல் பயன்படுத்தப்படுகிறது.",
      },
      {
        heading: "4. சட்ட அடிப்படை மற்றும் ஒப்புதல்",
        body:
          "கணக்கு உருவாக்குவது அல்லது ஆர்டர் இடுவது இந்த கொள்கையின்படி தகவல் செயலாக்கத்திற்கு ஒப்புதலாகும்.",
      },
      {
        heading: "5. சேமிக்கப்பட்ட முகவரிகள்",
        body:
          "அஞ்சல் குறியீடு சேவை மற்றும் விநியோகத்திற்காக முகவரிகள் பயன்படுத்தப்படுகின்றன.",
      },
      {
        heading: "6. கட்டணங்கள், வாலெட் மற்றும் கூப்பன்கள்",
        body:
          "ரசீதுகளுக்காக பரிவர்த்தனை வரலாறு சேமிக்கப்படுகிறது; அட்டை CVV அல்லது UPI MPIN சேமிக்கப்படுவதில்லை.",
      },
      {
        heading: "7. மதிப்புரைகள் மற்றும் பொது உள்ளடக்கம்",
        body:
          "பொது கருத்துகளில் தனிப்பட்ட முகவரி அல்லது தொலைபேசி எண்களைப் பகிர வேண்டாம்.",
      },
      {
        heading: "8. தனிப்பயனாக்கம் மற்றும் அளவு பரிந்துரைகள்",
        body:
          "உலாவல் மற்றும் ஆர்டர் வரலாற்றின் அடிப்படையில் பரிந்துரைகள் காட்டப்படலாம்.",
      },
      {
        heading: "9. குக்கீகள் மற்றும் உள்ளூர் சேமிப்பகம்",
        body:
          "அமர்வு நிலை, தேடல் வரலாறு மற்றும் மொழித் தேர்விற்கு உலாவி சேமிப்பகம் பயன்படுத்தப்படுகிறது.",
      },
      {
        heading: "10. தரவு பகிர்வு மற்றும் பங்கு அணுகல்",
        body:
          "தனிப்பட்ட தகவல் விற்கப்படுவதில்லை; அங்கீகரிக்கப்பட்ட பங்குகளுக்கு மட்டுமே அணுகல் வழங்கப்படும்.",
      },
      {
        heading: "11. தரவு பாதுகாப்பு",
        body:
          "பங்கு அடிப்படையிலான பாதுகாப்பு மற்றும் உறுதிப்படுத்தல் எச்சரிக்கைகள் பயன்படுத்தப்படுகின்றன.",
      },
      {
        heading: "12. தரவு சேமிப்பு மற்றும் கணக்கு நீக்கம்",
        body:
          "கணக்கு அமைப்புகளிலிருந்து கணக்கு நீக்கம் கோரலாம்; தேவையான கணக்கியல் பதிவுகள் பாதுகாக்கப்படலாம்.",
      },
      {
        heading: "13. உங்கள் தனியுரிமை உரிமைகள்",
        body:
          "சுயவிவரம், முகவரிகள் மற்றும் தேடல் வரலாற்றை எப்போது வேண்டுமானாலும் திருத்தவோ நீக்கவோ முடியும்.",
      },
      {
        heading: "14. குழந்தைகள் தனியுரிமை",
        body:
          "பெற்றோர் மேற்பார்வையின்றி சிறுவர்கள் பயன்படுத்துவதற்காக இந்த தளம் உருவாக்கப்படவில்லை.",
      },
      {
        heading: "15. கொள்கை புதுப்பிப்புகள்",
        body:
          "புதிய அம்சங்களுக்கு ஏற்ப இந்த கொள்கை புதுப்பிக்கப்படலாம்.",
      },
      {
        heading: "16. தொடர்பு மற்றும் குறை தீர்ப்பு அதிகாரி",
        body:
          "தனியுரிமை கேள்விகளுக்கு உதவி மையம் அல்லது Support Tickets பக்கத்தைப் பயன்படுத்தவும்.",
      },
    ],
  },

  ml: {
    title: "ഷോപ്പ്‌ഈസ്: സ്വകാര്യതാ നയം",
    subtitle:
      "ഷോപ്പിംഗ്, ഡെലിവറി, പ്രതിഫലങ്ങൾ, പിന്തുണ എന്നിവയിലുടനീളം ഷോപ്പ്‌ഈസ് നിങ്ങളുടെ വിവരങ്ങൾ എങ്ങനെ ശേഖരിക്കുന്നു, ഉപയോഗിക്കുന്നു, സംരക്ഷിക്കുന്നു എന്ന് ഈ നയം വിശദീകരിക്കുന്നു.",
    tocHeading: "ഉള്ളടക്കം",
    disclaimerHeading: "നിരാകരണം",
    disclaimerBody:
      "ഈ വിവർത്തനം സൗകര്യാർത്ഥം മാത്രം നൽകിയതാണ്. ഏതെങ്കിലും വ്യത്യാസമോ അസ്പഷ്ടതയോ ഉണ്ടായാൽ ഇംഗ്ലീഷ് രൂപത്തിനായിരിക്കും മുൻഗണന.",
    lastUpdated: "അവസാനം പുതുക്കിയത്: ജൂലൈ 2026",
    sections: [
      {
        heading: "1. പരിചയവും പരിധിയും",
        body:
          "ഉപഭോക്താവ്, വിൽപ്പനക്കാരൻ, ഭരണാധികാരി, പിന്തുണ, ഡെലിവറി പങ്കുകൾ ഉപയോഗിക്കുന്ന എല്ലാവർക്കും ഈ നയം ബാധകമാണ്.",
      },
      {
        heading: "2. ഞങ്ങൾ ശേഖരിക്കുന്ന വിവരങ്ങൾ",
        body:
          "സേവനങ്ങൾ നൽകുന്നതിന് ആവശ്യമായ വിവരങ്ങൾ മാത്രമാണ് ശേഖരിക്കുന്നത്.",
        points: [
          "പേര്, ഇമെയിൽ, മൊബൈൽ നമ്പർ, പങ്ക് പോലുള്ള അക്കൗണ്ട് വിവരങ്ങൾ.",
          "സൂക്ഷിച്ച വിലാസങ്ങളും ഡെലിവറി വിവരങ്ങളും.",
          "കാർട്ട്, വിഷ്‌ലിസ്റ്റ്, തിരയൽ ചരിത്രം, കണ്ട ഉൽപ്പന്നങ്ങൾ.",
          "ഓർഡറുകൾ, വാലറ്റ്, പ്രതിഫലങ്ങൾ, കൂപ്പണുകൾ, റീഫണ്ട് വിവരങ്ങൾ.",
          "അവലോകനങ്ങൾ, ചോദ്യങ്ങൾ, പിന്തുണാ ടിക്കറ്റുകൾ.",
        ],
      },
      {
        heading: "3. വിവരങ്ങളുടെ ഉപയോഗം",
        body:
          "ഓർഡറുകൾ, ഡെലിവറി, വാലറ്റ് നിയന്ത്രണം, വ്യക്തിഗത നിർദ്ദേശങ്ങൾ, സുരക്ഷ എന്നിവയ്ക്കായി വിവരങ്ങൾ ഉപയോഗിക്കുന്നു.",
      },
      {
        heading: "4. നിയമപരമായ അടിസ്ഥാനവും സമ്മതവും",
        body:
          "അക്കൗണ്ട് സൃഷ്ടിക്കുകയോ ഓർഡർ നൽകുകയോ ചെയ്യുന്നത് ഈ നയപ്രകാരമുള്ള വിവര സംസ്കരണത്തിനുള്ള സമ്മതമാണ്.",
      },
      {
        heading: "5. സൂക്ഷിച്ച വിലാസങ്ങൾ",
        body:
          "പിന്‍കോഡ് സേവനവും ഡെലിവറിയും നിർണ്ണയിക്കാൻ വിലാസങ്ങൾ ഉപയോഗിക്കുന്നു.",
      },
      {
        heading: "6. പേയ്‌മെന്റുകൾ, വാലറ്റ്, കൂപ്പണുകൾ",
        body:
          "രസീതുകൾക്കായി ഇടപാട് ചരിത്രം സൂക്ഷിക്കുന്നു; കാർഡ് CVV അല്ലെങ്കിൽ UPI MPIN സൂക്ഷിക്കുന്നില്ല.",
      },
      {
        heading: "7. അവലോകനങ്ങളും പൊതു ഉള്ളടക്കവും",
        body:
          "പൊതു പോസ്റ്റുകളിൽ സ്വകാര്യ വിലാസമോ ഫോൺ നമ്പറോ പങ്കിടരുത്.",
      },
      {
        heading: "8. വ്യക്തിഗതീകരണവും സൈസ് ശുപാർശകളും",
        body:
          "ബ്രൗസിംഗ്, ഓർഡർ ചരിത്രം അടിസ്ഥാനമാക്കി നിർദ്ദേശങ്ങൾ കാണിക്കും.",
      },
      {
        heading: "9. കുക്കികളും ലോക്കൽ സ്റ്റോറേജും",
        body:
          "സെഷൻ, തിരയൽ ചരിത്രം, ഭാഷാ മുൻഗണനകൾ എന്നിവയ്ക്കായി ബ്രൗസർ സ്റ്റോറേജ് ഉപയോഗിക്കുന്നു.",
      },
      {
        heading: "10. ഡാറ്റ പങ്കിടലും പങ്ക് നിയന്ത്രണവും",
        body:
          "സ്വകാര്യ വിവരങ്ങൾ വിൽക്കുന്നില്ല; അംഗീകൃത പങ്കുകൾക്ക് മാത്രമാണ് പ്രവേശനം.",
      },
      {
        heading: "11. ഡാറ്റ സുരക്ഷ",
        body:
          "പങ്ക് അടിസ്ഥാനത്തിലുള്ള നിയന്ത്രണങ്ങളും സ്ഥിരീകരണ സന്ദേശങ്ങളും നടപ്പാക്കിയിട്ടുണ്ട്.",
      },
      {
        heading: "12. ഡാറ്റ സൂക്ഷിക്കലും അക്കൗണ്ട് നീക്കലും",
        body:
          "അക്കൗണ്ട് ക്രമീകരണങ്ങളിൽ നിന്ന് അക്കൗണ്ട് നീക്കാൻ അഭ്യർത്ഥിക്കാം.",
      },
      {
        heading: "13. നിങ്ങളുടെ സ്വകാര്യതാ അവകാശങ്ങൾ",
        body:
          "പ്രൊഫൈൽ, വിലാസങ്ങൾ, തിരയൽ ചരിത്രം എന്നിവ എപ്പോൾ വേണമെങ്കിലും മാറ്റാനോ മായ്ക്കാനോ കഴിയും.",
      },
      {
        heading: "14. കുട്ടികളുടെ സ്വകാര്യത",
        body:
          "രക്ഷിതാക്കളുടെ മേൽനോട്ടമില്ലാതെ കുട്ടികൾ ഉപയോഗിക്കുന്നതിനല്ല ഈ വേദി.",
      },
      {
        heading: "15. നയ പുതുക്കലുകൾ",
        body:
          "പുതിയ സവിശേഷതകൾക്കനുസരിച്ച് ഈ നയം പുതുക്കാം.",
      },
      {
        heading: "16. ബന്ധപ്പെടലും പരാതി പരിഹാരവും",
        body:
          "സ്വകാര്യതാ ചോദ്യങ്ങൾക്ക് സഹായ കേന്ദ്രമോ Support Tickets പേജോ ഉപയോഗിക്കുക.",
      },
    ],
  },

  kn: {
    title: "ಶಾಪ್‌ಈಸ್: ಗೌಪ್ಯತಾ ನೀತಿ",
    subtitle:
      "ಖರೀದಿ, ವಿತರಣೆ, ಬಹುಮಾನಗಳು ಮತ್ತು ಬೆಂಬಲ ಪ್ರಕ್ರಿಯೆಗಳಲ್ಲಿ ಶಾಪ್‌ಈಸ್ ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ಹೇಗೆ ಸಂಗ್ರಹಿಸುತ್ತದೆ, ಬಳಸುತ್ತದೆ ಮತ್ತು ರಕ್ಷಿಸುತ್ತದೆ ಎಂಬುದನ್ನು ಈ ನೀತಿ ವಿವರಿಸುತ್ತದೆ.",
    tocHeading: "ವಿಷಯಗಳು",
    disclaimerHeading: "ಹಕ್ಕುತ್ಯಾಗ",
    disclaimerBody:
      "ಈ ಅನುವಾದವನ್ನು ಅನುಕೂಲಕ್ಕಾಗಿ ಮಾತ್ರ ನೀಡಲಾಗಿದೆ. ಯಾವುದೇ ವ್ಯತ್ಯಾಸ ಅಥವಾ ಅಸ್ಪಷ್ಟತೆ ಇದ್ದಲ್ಲಿ ಇಂಗ್ಲಿಷ್ ರೂಪಕ್ಕೆ ಆದ್ಯತೆ ನೀಡಲಾಗುತ್ತದೆ.",
    lastUpdated: "ಕೊನೆಯದಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ: ಜುಲೈ 2026",
    sections: [
      {
        heading: "1. ಪರಿಚಯ ಮತ್ತು ವ್ಯಾಪ್ತಿ",
        body:
          "ಗ್ರಾಹಕ, ಮಾರಾಟಗಾರ, ನಿರ್ವಾಹಕ, ಬೆಂಬಲ ಮತ್ತು ವಿತರಣಾ ಪಾತ್ರಗಳ ಎಲ್ಲಾ ಶಾಪ್‌ಈಸ್ ಬಳಕೆದಾರರಿಗೆ ಈ ನೀತಿ ಅನ್ವಯಿಸುತ್ತದೆ.",
      },
      {
        heading: "2. ನಾವು ಸಂಗ್ರಹಿಸುವ ಮಾಹಿತಿ",
        body:
          "ಸೇವೆಗಳನ್ನು ಒದಗಿಸಲು ಅಗತ್ಯವಾದ ಮಾಹಿತಿಯನ್ನು ಮಾತ್ರ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ.",
        points: [
          "ಹೆಸರು, ಇಮೇಲ್, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಪಾತ್ರದಂತಹ ಖಾತೆ ವಿವರಗಳು.",
          "ಉಳಿಸಿದ ವಿಳಾಸಗಳು ಮತ್ತು ವಿತರಣಾ ವಿವರಗಳು.",
          "ಕಾರ್ಟ್, ಇಚ್ಛಾಪಟ್ಟಿ, ಹುಡುಕಾಟ ಇತಿಹಾಸ ಮತ್ತು ವೀಕ್ಷಿಸಿದ ಉತ್ಪನ್ನಗಳು.",
          "ಆರ್ಡರ್‌ಗಳು, ವಾಲೆಟ್, ಬಹುಮಾನಗಳು, ಕೂಪನ್‌ಗಳು ಮತ್ತು ಮರುಪಾವತಿ ದಾಖಲೆಗಳು.",
          "ವಿಮರ್ಶೆಗಳು, ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಬೆಂಬಲ ಟಿಕೆಟ್‌ಗಳು.",
        ],
      },
      {
        heading: "3. ಮಾಹಿತಿ ಬಳಕೆ",
        body:
          "ಆರ್ಡರ್ ಪ್ರಕ್ರಿಯೆ, ವಿತರಣೆ, ವಾಲೆಟ್ ನಿರ್ವಹಣೆ, ವೈಯಕ್ತಿಕ ಶಿಫಾರಸುಗಳು ಮತ್ತು ಭದ್ರತೆಗಾಗಿ ಮಾಹಿತಿಯನ್ನು ಬಳಸಲಾಗುತ್ತದೆ.",
      },
      {
        heading: "4. ಕಾನೂನು ಆಧಾರ ಮತ್ತು ಒಪ್ಪಿಗೆ",
        body:
          "ಖಾತೆ ರಚಿಸುವುದು ಅಥವಾ ಆರ್ಡರ್ ಮಾಡುವುದು ಈ ನೀತಿಯಂತೆ ಮಾಹಿತಿ ಪ್ರಕ್ರಿಯೆಗೆ ಒಪ್ಪಿಗೆಯಾಗಿದೆ.",
      },
      {
        heading: "5. ಉಳಿಸಿದ ವಿಳಾಸಗಳು",
        body:
          "ಪಿನ್ ಕೋಡ್ ಸೇವೆ ಮತ್ತು ವಿತರಣೆಗೆ ವಿಳಾಸಗಳನ್ನು ಬಳಸಲಾಗುತ್ತದೆ.",
      },
      {
        heading: "6. ಪಾವತಿಗಳು, ವಾಲೆಟ್ ಮತ್ತು ಕೂಪನ್‌ಗಳು",
        body:
          "ರಶೀದಿಗಳಿಗಾಗಿ ವಹಿವಾಟು ಇತಿಹಾಸವನ್ನು ಉಳಿಸಲಾಗುತ್ತದೆ; ಕಾರ್ಡ್ CVV ಅಥವಾ UPI MPIN ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.",
      },
      {
        heading: "7. ವಿಮರ್ಶೆಗಳು ಮತ್ತು ಸಾರ್ವಜನಿಕ ವಿಷಯ",
        body:
          "ಸಾರ್ವಜನಿಕ ಪೋಸ್ಟ್‌ಗಳಲ್ಲಿ ಮನೆಯ ವಿಳಾಸ ಅಥವಾ ಫೋನ್ ಸಂಖ್ಯೆಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.",
      },
      {
        heading: "8. ವೈಯಕ್ತೀಕರಣ ಮತ್ತು ಗಾತ್ರದ ಶಿಫಾರಸುಗಳು",
        body:
          "ಬ್ರೌಸಿಂಗ್ ಮತ್ತು ಆರ್ಡರ್ ಇತಿಹಾಸದ ಆಧಾರದ ಮೇಲೆ ಶಿಫಾರಸುಗಳನ್ನು ತೋರಿಸಬಹುದು.",
      },
      {
        heading: "9. ಕುಕೀಸ್ ಮತ್ತು ಸ್ಥಳೀಯ ಸ್ಟೋರೇಜ್",
        body:
          "ಸೆಶನ್, ಹುಡುಕಾಟ ಇತಿಹಾಸ ಮತ್ತು ಭಾಷಾ ಆಯ್ಕೆಗಾಗಿ ಬ್ರೌಸರ್ ಸ್ಟೋರೇಜ್ ಬಳಸಲಾಗುತ್ತದೆ. ಬಳಕೆದಾರರು ತಮ್ಮ ಲಾಗಿನ್ ವಿವರಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಇಟ್ಟುಕೊಳ್ಳಬೇಕು.",
      },
      {
        heading: "10. ಡೇಟಾ ಹಂಚಿಕೆ ಮತ್ತು ಪಾತ್ರ ಪ್ರವೇಶ",
        body:
          "ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಮಾರಾಟ ಮಾಡುವುದಿಲ್ಲ; ಅಧಿಕೃತ ಪಾತ್ರಗಳಿಗೆ ಮಾತ್ರ ಪ್ರವೇಶ ನೀಡಲಾಗುತ್ತದೆ.",
      },
      {
        heading: "11. ಡೇಟಾ ಭದ್ರತೆ",
        body:
          "ಪಾತ್ರ ಆಧಾರಿತ ನಿಯಂತ್ರಣಗಳು ಮತ್ತು ದೃಢೀಕರಣ ಸಂದೇಶಗಳನ್ನು ಅಳವಡಿಸಲಾಗಿದೆ.",
      },
      {
        heading: "12. ಡೇಟಾ ಸಂಗ್ರಹಣೆ ಮತ್ತು ಖಾತೆ ಅಳಿಸುವಿಕೆ",
        body:
          "ಖಾತೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳಿಂದ ಖಾತೆ ಅಳಿಸಲು ವಿನಂತಿಸಬಹುದು.",
      },
      {
        heading: "13. ನಿಮ್ಮ ಗೌಪ್ಯತಾ ಹಕ್ಕುಗಳು",
        body:
          "ಪ್ರೊಫೈಲ್, ವಿಳಾಸಗಳು ಮತ್ತು ಹುಡುಕಾಟ ಇತಿಹಾಸವನ್ನು ಯಾವಾಗ ಬೇಕಾದರೂ ನವೀಕರಿಸಬಹುದು ಅಥವಾ ಅಳಿಸಬಹುದು.",
      },
      {
        heading: "14. ಮಕ್ಕಳ ಗೌಪ್ಯತೆ",
        body:
          "ಪೋಷಕರ ಮೇಲ್ವಿಚಾರಣೆಯಿಲ್ಲದೆ ಮಕ್ಕಳು ಬಳಸಲು ಈ ವೇದಿಕೆಯನ್ನು ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿಲ್ಲ.",
      },
      {
        heading: "15. ನೀತಿ ನವೀಕರಣಗಳು",
        body:
          "ಹೊಸ ವೈಶಿಷ್ಟ್ಯಗಳಿಗೆ ತಕ್ಕಂತೆ ಈ ನೀತಿಯನ್ನು ನವೀಕರಿಸಲಾಗುತ್ತದೆ.",
      },
      {
        heading: "16. ಸಂಪರ್ಕ ಮತ್ತು ದೂರು ಪರಿಹಾರ ಅಧಿಕಾರಿ",
        body:
          "ಗೌಪ್ಯತಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಸಹಾಯ ಕೇಂದ್ರ ಅಥವಾ Support Tickets ಪುಟವನ್ನು ಬಳಸಿ.",
      },
    ],
  },
};

const PrivacyPolicyPage = () => {
  const [selectedLanguage, setSelectedLanguage] =
    useState<LegalLanguageCode>("en");

  const content = useMemo(() => {
    return privacyPolicyContent[selectedLanguage];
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
        <nav className="mleg-toc" aria-label="Privacy Policy sections">
          <h2 className="mleg-toc-title">{content.tocHeading}</h2>
          <ul className="mleg-toc-list">
            {content.sections.map((section, index) => (
              <li key={`toc-${index}`}>
                <a className="mleg-toc-link" href={`#privacy-section-${index}`}>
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
              id={`privacy-section-${index}`}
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

export default PrivacyPolicyPage;