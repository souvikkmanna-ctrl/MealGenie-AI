import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  MessageCircle, X, Send, ChefHat, CheckCheck, Mic, Smile
} from 'lucide-react';

/* ─────────────────────────────────────────────
   AI BRAIN  — contextual reply engine
──────────────────────────────────────────────── */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function getAIReply(text) {
  const q = text.toLowerCase().trim();

  // ── Greetings ──
  if (/^(hi|hey|hello|hii+|helo|sup|yo|namaste|hola)\b/.test(q)) {
    return pick([
      "Hey there! 👋 Welcome to MealGenie Kitchen! I'm your AI food assistant. Ask me anything — menu, orders, recipes, nutrition, or delivery!",
      "Hii! 😊 So great to have you here! What can I help you with today? Food recs, order status, or something else?",
      "Hello! 🍽️ I'm MealGenie's AI chef assistant. Whether it's spice levels, dish suggestions, or your order — I've got you covered!",
      "Hey! 🌟 Welcome! I'm here to help with anything food-related. What's on your mind?",
    ]);
  }

  // ── How are you / what's up ──
  if (/how are you|whats up|what'?s up|how r u|kya haal|kaise ho/.test(q)) {
    return pick([
      "I'm doing great, thanks for asking! 😄 I'm always ready to help with your food queries. What would you like today?",
      "All good here! 🍛 Our kitchens are fired up and the chefs are in high spirits. What can I get started for you?",
      "Fantastic! Just finished reviewing today's menu. Want to hear our Chef Specials? 🌟",
    ]);
  }

  // ── Thank you ──
  if (/thank|thanks|thnx|thx|shukriya|dhanyawad/.test(q)) {
    return pick([
      "You're so welcome! 😊 Happy to help anytime. Enjoy your meal!",
      "Anytime! 🙏 That's what we're here for. Is there anything else I can help with?",
      "My pleasure! 🍽️ Don't hesitate to reach out whenever you need anything.",
    ]);
  }

  // ── Bye / Goodbye ──
  if (/bye|goodbye|see you|cya|alvida|ok bye/.test(q)) {
    return pick([
      "Goodbye! 👋 Come back hungry — we'll have something delicious ready for you!",
      "See you soon! 🍛 Your next meal is just a tap away. Take care!",
      "Bye bye! 😊 Don't forget to rate your order — it helps our chefs improve!",
    ]);
  }

  // ── Spice level ──
  if (/spice|spicy|chili|chilli|mirch|hot|mild|fiery|extra hot/.test(q)) {
    return pick([
      "Absolutely! 🌶️ You can choose from: Mild (no heat), Medium (Kashmiri chili), Hot (green chili), or Extra Fiery (ghost pepper blend). Add your preference in checkout notes!",
      "Yes! Our spice system is fully customizable. Just mention your level: 🟢 Mild | 🟡 Medium | 🔴 Hot | 💀 Ghost Pepper. We'll calibrate it perfectly.",
      "Of course! Our head chef personalizes heat levels for every order. Use the 'Special Instructions' box at checkout to mention your preference. 🌶️",
    ]);
  }

  // ── Gluten free / keto / diet ──
  if (/gluten|keto|diet|healthy|low.?carb|vegan|vegetarian|jain|diabetic/.test(q)) {
    return pick([
      "Great choice for health! 🥗 Our certified gluten-free options include: Grilled Chicken Bowl, Quinoa Salad, Masala Dosa, and our Keto Paneer Skewers. Want full nutrition info?",
      "We have a dedicated healthy menu! 💚 Keto-friendly: Grilled Chicken, Paneer Tikka, Egg Bhurji. Vegan: Dal Makhani, Chole, Aloo Gobi. Jain options available on request!",
      "Absolutely! Our kitchen team is trained for dietary restrictions. 🌿 We offer gluten-free, keto, vegan, and Jain meals. Just mention it in your order notes!",
    ]);
  }

  // ── Chef special / today's special ──
  if (/special|recommend|best dish|best food|chef pick|today.?s|signature/.test(q)) {
    return pick([
      "⭐ Today's Chef Special: Dum Pukht Chicken Biryani (slow-cooked in earthen pot) + Alphonso Mango Lassi. Limited portions — order now!",
      "🌟 Our head chef recommends: Butter Chicken Masala with Garlic Naan + Gulab Jamun for dessert. It's today's best combo!",
      "Hot picks right now: 🔥 Hyderabadi Biryani, Malai Chicken Tikka, and our new Loaded Cheese Biryani. Want to add one to cart?",
      "Chef's personal pick today: Slow-roasted Rogan Josh with Laccha Paratha and Kashmiri Kahwa tea. 🍵 Absolutely divine!",
    ]);
  }

  // ── Order status / where is my order ──
  if (/order|status|where is|track|delivery|when will|how long|late|delayed/.test(q)) {
    return pick([
      "📦 You can track your live order in the 'My Orders' section of the app. Real-time GPS tracking is active for all orders!",
      "🛵 Average delivery time is 25-35 minutes depending on your area. Your order is being freshly prepared right now! Check 'My Orders' for live updates.",
      "For order tracking, head to Menu → My Orders → Live Track. If you're facing delays, I can connect you to our delivery team right now!",
    ]);
  }

  // ── Delivery time ──
  if (/delivery time|how fast|fast delivery|quick|express/.test(q)) {
    return pick([
      "⚡ Express delivery in 20-25 min for orders within 3km. Standard is 30-40 min. We have 8 cloud kitchens to ensure quick service!",
      "🚀 Our fastest delivery is 18 minutes (record!). Average is 28 minutes. Order before 9 PM for the quickest slots.",
      "Delivery times: Within 3km = ~20 min | 3-7km = ~35 min | 7km+ = ~45 min. All orders are GPS-tracked! 🗺️",
    ]);
  }

  // ── Payment ──
  if (/payment|pay|upi|cash|card|cod|razorpay|wallet|gpay|phonepe/.test(q)) {
    return pick([
      "💳 We accept: UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, Net Banking, and Cash on Delivery. All payments are 100% secure!",
      "We support all major payment methods! UPI, Cards, Wallets, and COD. No hidden charges — what you see is what you pay. 🔒",
      "Payment options: UPI ✅ | Cards ✅ | COD ✅ | Wallets ✅. If a payment fails, your money is auto-refunded within 5-7 business days.",
    ]);
  }

  // ── Refund / cancel ──
  if (/refund|cancel|cancellation|money back|return/.test(q)) {
    return pick([
      "💰 Cancellation is free within 2 minutes of ordering. After that, we start cooking immediately! Refunds process in 5-7 business days.",
      "We have a hassle-free refund policy! If there's a quality issue, we offer either a re-delivery or full refund. Just share a photo via this chat.",
      "For cancellations: Go to My Orders → Cancel Order. Full refund if cancelled within 2 min. Partial refund after that. Quality issues = full refund! 🙏",
    ]);
  }

  // ── Price / cost / expensive ──
  if (/price|cost|expensive|cheap|affordable|how much|rate|value/.test(q)) {
    return pick([
      "💰 Our meals start from just ₹89! We believe in great food at honest prices. No premium for cloud kitchen quality.",
      "Budget-friendly options start at ₹89. Our bestsellers (Biryani, Butter Chicken) are ₹199-₹349. Combos available at great value! 🎉",
      "We have meals for every budget — ₹89 to ₹599. Use promo code MEAL50 for 50% off your first order! 🎊",
    ]);
  }

  // ── Offer / coupon / discount ──
  if (/offer|coupon|discount|promo|code|deal|free|cashback/.test(q)) {
    return pick([
      "🎁 Active deals: MEAL50 (50% off first order) | FREE (free delivery above ₹299) | CHEF20 (20% off Chef Specials). Use at checkout!",
      "Today's offers: 🔥 Buy 2 Biryanis get 1 Lassi free | 30% off on orders above ₹500 | Free dessert on weekends!",
      "Use promo code MEALGENIE for ₹100 off your order above ₹399. Also check our 'Offers' tab for daily flash deals! ⚡",
    ]);
  }

  // ── Hygiene / safety / kitchen ──
  if (/hygiene|sanitize|clean|safe|safety|covid|kitchen|iso/.test(q)) {
    return pick([
      "🛡️ All 8 cloud kitchens carry ISO 22000 food safety certification. We do daily UV sanitization, temperature logging, and glove+mask protocols.",
      "Safety is our #1 priority! 🧹 Daily kitchen audits, UV-sanitized packaging, FSSAI-licensed chefs, and contactless delivery available.",
      "Our kitchens are inspected weekly by a third-party food safety team. All packaging is tamper-proof and heat-sealed. You can trust MealGenie! ✅",
    ]);
  }

  // ── Ingredients / allergens ──
  if (/ingredient|allergen|nut|egg|dairy|lactose|peanut|contain|what is in/.test(q)) {
    return pick([
      "🥜 For full ingredient lists and allergen info, tap any dish in the menu → scroll to 'Ingredients'. Nut-free and dairy-free options available!",
      "Great question! All dishes have detailed ingredient labels in-app. If you have a specific allergy, mention it in order notes — our chef will ensure no cross-contamination.",
      "We label all major allergens: Nuts 🥜, Dairy 🥛, Gluten 🌾, Eggs 🥚. Just DM me the dish name and I'll confirm its allergen profile!",
    ]);
  }

  // ── Nutrition / calories ──
  if (/calorie|nutrition|protein|carb|fat|macro|healthy|weight|fitness/.test(q)) {
    return pick([
      "💪 Tap any dish → 'Nutrition Info' for full macros! High-protein picks: Grilled Chicken (42g protein), Paneer Tikka (28g protein), Egg Biryani (35g protein).",
      "Our nutrition labels show: Calories, Protein, Carbs, Fat & Fibre. Fitness-friendly meals under 400 kcal include our salads and grilled range!",
      "Want to hit your macros? 🎯 Try: Keto Chicken Bowl (38g protein, 8g carbs) or our Quinoa Bowl (22g protein, 340 kcal). Nutritionist-designed meals!",
    ]);
  }

  // ── Biryani ──
  if (/biryani|biriyani/.test(q)) {
    return pick([
      "🍚 We have 12 biryani varieties! Bestsellers: Hyderabadi Dum, Kolkata Style, Chicken Tikka Biryani, and our new Truffle Biryani. Which sounds amazing to you?",
      "Biryani lovers rejoice! 🎉 Our Dum Pukht Biryani is slow-cooked 6 hours in an earthen pot with saffron. It's our #1 seller every single day!",
      "Top biryanis right now: 🥇 Hyderabadi Chicken | 🥈 Mutton Dum | 🥉 Veg Handi Biryani. Want to add one to your cart?",
    ]);
  }

  // ── Pizza / burger / fast food ──
  if (/pizza|burger|wrap|sandwich|fries|fast food/.test(q)) {
    return pick([
      "🍕 Our gourmet pizzas are wood-fired! Try: Spicy BBQ Chicken, Peri-Peri Veggie, or Truffle Mushroom. All made fresh to order!",
      "Burger fans! 🍔 Check out our Smash Burger series: Double Smash Chicken, Crispy Katsu, or the classic Cheese Smash. Paired with truffle fries it's next level!",
      "Fast food done right! 🔥 Our wraps, burgers and pizzas use fresh bread baked daily. No frozen patties — ever!",
    ]);
  }

  // ── Dessert / sweet ──
  if (/dessert|sweet|mithai|gulab|rasmalai|brownie|cake|ice cream|halwa/.test(q)) {
    return pick([
      "🍮 Craving something sweet? Try: Baked Rasgulla, Mango Phirni, Dark Chocolate Lava Cake, or our classic Gulab Jamun. Perfect ender!",
      "Our desserts are legendary! 🍰 Chef's picks: Rasmalai Cheesecake, Choco Lava Kulfi, and Saffron Phirni. Want to add one to your order?",
      "Sweet tooth? 🍬 We have 15+ desserts! Bestseller: Warm Gulab Jamun with vanilla ice cream scoop. ₹119 only!",
    ]);
  }

  // ── South Indian ──
  if (/dosa|idli|vada|uttapam|sambar|south indian|tamil|kerala/.test(q)) {
    return pick([
      "🥞 Our South Indian menu is a hit! Must-try: Ghee Roast Mysore Masala Dosa, Set Dosa with sambar, or Paper Roast served crispy.",
      "South Indian done authentically! 🌴 Idli-Vada combo with coconut chutney + sambar is our breakfast staple. Available from 7 AM!",
      "Kerala specials today: Appam with Stew, Malabar Fish Curry, and Puttu-Kadala! 🐟 South Indian food hits different.",
    ]);
  }

  // ── Chinese ──
  if (/chinese|noodle|fried rice|manchurian|chilli|momos|dimsum|wok/.test(q)) {
    return pick([
      "🥡 Indo-Chinese is our specialty! Try: Wok-tossed Hakka Noodles, Chicken Manchurian Gravy, Chilli Paneer, and Steamed Momos.",
      "Momos or Noodles? 🥟 Both are chef's picks! Our Schezwan Fried Rice is fire. Literally — wok-tossed at high flame for that smoky flavour!",
      "Chinese menu highlights: Dim Sum Platter, Dragon Chicken, Veg Fried Rice, Honey Chilli Potato. All made fresh in our Chinese station! 🔥",
    ]);
  }

  // ── Complaint / issue ──
  if (/complaint|wrong|cold|missing|item missing|quality|bad|terrible|worst/.test(q)) {
    return pick([
      "I'm so sorry to hear that! 😔 Please share your Order ID and I'll escalate this to our head chef immediately. We'll make it right with a re-delivery or full refund.",
      "That's absolutely not acceptable and I sincerely apologize! 🙏 Can you share your order details? We have a same-day resolution guarantee for all quality complaints.",
      "Oh no! I'm really sorry about your experience. 💔 This will be flagged as urgent. Please share what happened and your order number — resolution within 30 minutes!",
    ]);
  }

  // ── Vegetarian ──
  if (/veg|vegetarian|no meat|no chicken|paneer|tofu|plant/.test(q)) {
    return pick([
      "🌿 We have an extensive vegetarian menu! Bestsellers: Dal Makhani, Paneer Butter Masala, Chole Bhature, Veg Biryani, and Masala Dosa.",
      "Vegetarian options are plentiful! 🥗 New additions: Jackfruit Biryani, Paneer Khurchan, and Mediterranean Veggie Bowl. Protein-packed plant meals!",
      "Our veg menu has 40+ dishes! From North Indian classics to South Indian specialties to healthy salads. What cuisine are you in the mood for? 😋",
    ]);
  }

  // ── Non-veg / meat ──
  if (/chicken|mutton|fish|prawn|egg|seafood|non.?veg|meat/.test(q)) {
    return pick([
      "🍗 Non-veg lovers! Today's picks: Butter Chicken (creamy), Tandoori Chicken (smoky), Mutton Rogan Josh (slow-cooked), and Prawn Masala (coastal style).",
      "Our meat is sourced fresh daily — no frozen, no preservatives! 🥩 Bestseller: Murgh Makhani. Halal-certified. Would you like to place an order?",
      "Top non-veg dishes: Chicken Biryani 🏆 | Mutton Seekh Kebab | Fish Curry | Butter Garlic Prawns. All cooked to perfection by our grill masters!",
    ]);
  }

  // ── Midnight / late night ──
  if (/midnight|late night|2 am|3 am|night|24 hours|always open/.test(q)) {
    return pick([
      "🌙 We're open till midnight! Last order: 11:45 PM. For late-night cravings, check our Night Menu — special combos designed for night owls!",
      "Night Owl specials are available from 10 PM–midnight! 🦉 Munchie Box, Loaded Fries, and Cheese Biryani are our top midnight orders.",
      "Kitchen hours: 7 AM – 12 AM daily. Late-night menu available after 10 PM with lighter but delicious options. Never go to bed hungry! 🌙",
    ]);
  }

  // ── Cloud kitchen / kitchen tour ──
  if (/cloud kitchen|kitchen tour|360|camera|live kitchen/.test(q)) {
    return pick([
      "🎥 Yes! Visit our '360° Kitchen Cam' feature to take a live tour of our cloud kitchens. Watch your food being prepared in real time!",
      "Our 8 cloud kitchens are fully transparent! 🔭 Use the 'Live Kitchen' feature in the app to see our chefs at work. Nothing to hide — only great food!",
      "Cloud Kitchen tours available 24/7 via our 360° cam! 🌐 All kitchens are ISO-certified and camera-monitored for your peace of mind.",
    ]);
  }

  // ── Rating / review ──
  if (/rating|review|feedback|rate|stars/.test(q)) {
    return pick([
      "⭐ We're rated 4.8/5 based on 12,000+ reviews! Share your feedback after every order — it directly helps our chefs improve.",
      "Your reviews matter! 🙏 After your delivery, you'll get a prompt to rate your meal (1-5 stars + comments). Top-rated dishes get featured on the homepage!",
      "We take every review seriously. 4.8 stars and counting! 🌟 If you had an issue, please rate honestly — it helps us serve you better.",
    ]);
  }

  // ── Bulk / party / catering ──
  if (/bulk|party|catering|event|corporate|office|wedding|large order/.test(q)) {
    return pick([
      "🎉 Planning a party? We offer bulk orders and catering packages! Minimum 10 persons. Contact our event team: catering@mealgenie.in for a custom menu.",
      "Corporate catering available! 🏢 We serve offices, events, and parties. Volume discounts from 20+ meals. Call 1800-MEALGENIE or email us!",
      "Big orders? We love them! 🎊 Party packs, office lunches, wedding catering — we do it all. Get a custom quote by tapping 'Catering' in the main menu.",
    ]);
  }

  // ── Repeat / I don't know what to order ──
  if (/suggest|what should|don't know|confused|can't decide|help me choose|what to order/.test(q)) {
    return pick([
      "Let me help! 🤔 Tell me: veg or non-veg? North/South/Chinese? Any health goals? I'll give you a perfect recommendation!",
      "Based on what's trending today: 🔥 #1 Hyderabadi Biryani | #2 Butter Chicken + Naan | #3 Masala Dosa. All are fan favourites — you can't go wrong!",
      "No worries, I'll decide for you! 😄 Today I suggest: Murgh Makhani with Garlic Naan + Gulab Jamun for dessert. Classic, comforting, and absolutely delicious!",
    ]);
  }

  // ── Address / location ──
  if (/address|location|where are you|area|city|deliver to|pincode|serviceable/.test(q)) {
    return pick([
      "📍 We currently serve: Bengaluru, Hyderabad, Mumbai, Delhi, Pune, Chennai, and Kolkata. Type your pincode in the app to check serviceability!",
      "MealGenie has 8 cloud kitchens across India! 🗺️ Check if we deliver to your area by entering your address in the 'Delivery' section.",
      "We're expanding fast! 🚀 Currently in 7 major cities. Enter your pincode on the home screen to check availability in your exact area.",
    ]);
  }

  // ── Gift / surprise ──
  if (/gift|surprise|birthday|anniversary|send food|gift card/.test(q)) {
    return pick([
      "🎁 Yes, you can gift food! Send a MealGenie Gift Card in any amount (₹200–₹5000). Also add a personal birthday/anniversary message with your order!",
      "Surprise someone special! 🎂 Our 'Gift a Meal' feature lets you order to any address with a surprise message. Perfect for birthdays, anniversaries, and get-well gifts!",
      "Food gifts are the best gifts! 🎉 You can schedule delivery for a specific date and time. Add a gift note — our packaging team will wrap it specially!",
    ]);
  }

  // ── Anything about food in general ──
  if (/food|eat|meal|dish|menu|cuisine|recipe|cook|flavour|taste/.test(q)) {
    return pick([
      "🍽️ Our menu has 200+ dishes across 15 cuisines! From street food to fine-dining classics. What cuisine are you craving right now?",
      "Great topic! 😋 Our top 3 rated dishes this week: Hyderabadi Biryani, Butter Chicken, and Masala Dosa. Want to try any?",
      "The MealGenie menu is a foodie's paradise! 🌍 Indian, Chinese, Thai, Mediterranean, and more — all cooked in our cloud kitchens. What's your mood?",
    ]);
  }

  // ── Fallback / default (multiple varied responses) ──
  return pick([
    "That's a great question! 🤔 Let me check with our chef team and get back to you in a moment. Meanwhile, can I help you with our menu, delivery times, or ongoing offers?",
    "Hmm, let me think! 💭 I'm still learning, but I can definitely help with: menu, orders, nutrition, spice levels, offers, and delivery. What do you need?",
    "I'm here to help! 😊 Could you rephrase your question? Or ask about: 🍛 Menu | 📦 Order Status | 💰 Pricing | 🎁 Offers | 🌶️ Customizations",
    "Interesting! I want to make sure I give you the right info. Are you asking about: your order, the menu, dietary preferences, or something else? 🙏",
    "Thanks for reaching out! 🍽️ I'm trained on food, orders, and kitchen queries. Try asking: 'What's the best biryani?' or 'Do you have keto options?'",
  ]);
}

/* ─────────────────────────────────────────────
   COMPONENT
──────────────────────────────────────────────── */
export const CustomerLiveChat = () => {
  const { userProfile } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'chef',
      text: `Hey ${userProfile?.name ? userProfile.name.split(' ')[0] : 'there'}! 👋 I'm MealGenie's AI Food Assistant. Ask me anything — menu, orders, spice levels, nutrition, offers, delivery or anything food-related!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  const quickPrompts = [
    "What's today's special? ⭐",
    "Spice level options? 🌶️",
    "Keto/Gluten-free? 🥗",
    "Track my order 📦",
    "Any offers? 🎁",
    "Recommend something 😋",
  ];

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = (preset) => {
    const text = (preset || inputVal).trim();
    if (!text) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setIsTyping(true);

    // Variable delay to feel natural
    const delay = 800 + Math.random() * 1200;
    setTimeout(() => {
      const reply = getAIReply(text);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'chef',
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsTyping(false);
    }, delay);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed', bottom: '96px', right: '24px', zIndex: 1050,
          background: 'linear-gradient(135deg, #ff4d2e 0%, #8b5cf6 100%)',
          color: '#fff', width: '54px', height: '54px', borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 30px rgba(255, 77, 46, 0.45)',
          border: '2px solid rgba(255, 255, 255, 0.2)',
          cursor: 'pointer', transition: 'transform 0.2s ease'
        }}
        title="Chat with MealGenie AI"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={26} />}
        {!isOpen && (
          <span style={{
            position: 'absolute', top: '-2px', right: '-2px',
            width: '14px', height: '14px', borderRadius: '50%',
            background: '#10b981', border: '2px solid #0f1117',
            animation: 'ping-dot 2s ease-in-out infinite'
          }} />
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div style={{
          position: 'fixed', bottom: '160px', right: '24px',
          width: '380px', maxWidth: 'calc(100vw - 40px)', height: '540px',
          background: '#0f1117',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '20px', zIndex: 1049,
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 25px 60px rgba(0,0,0,0.9), 0 0 40px rgba(139,92,246,0.2)',
          overflow: 'hidden', animation: 'slideUpChat 0.25s ease'
        }}>

          {/* Header */}
          <div style={{
            padding: '14px 18px',
            background: 'linear-gradient(135deg, rgba(255,77,46,0.25), rgba(139,92,246,0.2))',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', alignItems: 'center', gap: '12px',
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #ff4d2e, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', flexShrink: 0, boxShadow: '0 4px 12px rgba(255,77,46,0.4)',
              position: 'relative'
            }}>
              <ChefHat size={20} />
              <span style={{
                position: 'absolute', bottom: 0, right: 0,
                width: '11px', height: '11px', borderRadius: '50%',
                background: '#10b981', border: '2px solid #0f1117'
              }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', lineHeight: 1.2 }}>
                MealGenie AI Chef
              </div>
              <div style={{ fontSize: '0.68rem', color: '#10b981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                AI Assistant • Always Online
              </div>
            </div>
            <button onClick={() => setIsOpen(false)}
              style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#fff', cursor: 'pointer', borderRadius: '8px', padding: '6px', display: 'flex' }}>
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, padding: '14px 14px 8px', overflowY: 'auto',
            display: 'flex', flexDirection: 'column', gap: '12px',
            background: 'linear-gradient(180deg, #0a0d14 0%, #0f1117 100%)',
            scrollbarWidth: 'thin', scrollbarColor: '#2a2d3a transparent'
          }}>
            {/* Date label */}
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.05)', padding: '3px 10px', borderRadius: '50px' }}>
                Today
              </span>
            </div>

            {messages.map(m => {
              const isMe = m.sender === 'user';
              return (
                <div key={m.id} style={{
                  display: 'flex', flexDirection: 'column',
                  alignItems: isMe ? 'flex-end' : 'flex-start',
                  gap: '3px'
                }}>
                  {/* Avatar row for chef */}
                  {!isMe && (
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                      <div style={{
                        width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                        background: 'linear-gradient(135deg, #ff4d2e, #8b5cf6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <ChefHat size={13} color="#fff" />
                      </div>
                      <div style={{
                        maxWidth: '75%',
                        padding: '10px 14px',
                        borderRadius: '18px', borderBottomLeftRadius: '4px',
                        background: 'rgba(255,255,255,0.07)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#f0f0f0',
                        fontSize: '0.85rem', lineHeight: 1.5,
                        wordBreak: 'break-word'
                      }}>
                        {m.text}
                      </div>
                    </div>
                  )}

                  {/* User bubble */}
                  {isMe && (
                    <div style={{
                      maxWidth: '78%',
                      padding: '10px 14px',
                      borderRadius: '18px', borderBottomRightRadius: '4px',
                      background: 'linear-gradient(135deg, #ff4d2e, #cc2200)',
                      color: '#fff', fontSize: '0.85rem', lineHeight: 1.5,
                      wordBreak: 'break-word',
                      boxShadow: '0 4px 12px rgba(255,77,46,0.3)'
                    }}>
                      {m.text}
                    </div>
                  )}

                  {/* Timestamp */}
                  <div style={{
                    fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)',
                    paddingLeft: isMe ? 0 : '36px',
                    display: 'flex', alignItems: 'center', gap: '4px'
                  }}>
                    {m.time}
                    {isMe && <CheckCheck size={11} color="#10b981" />}
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {isTyping && (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #ff4d2e, #8b5cf6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <ChefHat size={13} color="#fff" />
                </div>
                <div style={{
                  padding: '10px 16px', background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '18px', borderBottomLeftRadius: '4px',
                  display: 'flex', gap: '5px', alignItems: 'center'
                }}>
                  {[0, 1, 2].map(i => (
                    <span key={i} style={{
                      width: '7px', height: '7px', borderRadius: '50%',
                      background: 'rgba(255,255,255,0.5)',
                      display: 'inline-block',
                      animation: `typingBounce 1.2s ease-in-out ${i * 0.2}s infinite`
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompts */}
          <div style={{
            padding: '8px 12px',
            background: 'rgba(255,255,255,0.02)',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex', gap: '6px', overflowX: 'auto',
            scrollbarWidth: 'none'
          }}>
            {quickPrompts.map((q, idx) => (
              <button
                key={idx} type="button" onClick={() => handleSend(q)}
                style={{
                  fontSize: '0.68rem', fontWeight: 700, padding: '5px 10px',
                  borderRadius: '50px', whiteSpace: 'nowrap',
                  background: 'rgba(255,77,46,0.12)',
                  color: 'rgba(255,255,255,0.7)',
                  border: '1px solid rgba(255,77,46,0.3)',
                  cursor: 'pointer', flexShrink: 0,
                  transition: 'all 0.2s'
                }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div style={{
            padding: '10px 12px',
            background: '#0f1117',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', gap: '8px', alignItems: 'center'
          }}>
            <input
              type="text"
              placeholder="Ask anything about food..."
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                flex: 1, background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '50px', padding: '9px 16px',
                color: '#fff', fontSize: '0.85rem', outline: 'none',
              }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!inputVal.trim() || isTyping}
              style={{
                width: '38px', height: '38px', borderRadius: '50%', flexShrink: 0,
                background: inputVal.trim() && !isTyping
                  ? 'linear-gradient(135deg, #ff4d2e, #8b5cf6)'
                  : 'rgba(255,255,255,0.06)',
                color: '#fff', border: 'none', cursor: inputVal.trim() && !isTyping ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s',
                boxShadow: inputVal.trim() && !isTyping ? '0 4px 12px rgba(255,77,46,0.4)' : 'none'
              }}
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUpChat {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes typingBounce {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50%       { transform: translateY(-5px); opacity: 1; }
        }
        @keyframes ping-dot {
          0%, 100% { transform: scale(1); opacity: 1; }
          50%       { transform: scale(1.4); opacity: 0.6; }
        }
      `}</style>
    </>
  );
};
