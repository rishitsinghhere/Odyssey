import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// ── WEATHER DATA FOR ALL 50 LISTING CITIES ────────────────────
const DESTINATIONS = {
  coorg: {
    name: 'Coorg', region: 'Karnataka, India', emoji: '🌿', climate: 'Tropical Wet',
    image: 'https://images.pexels.com/photos/2132180/pexels-photo-2132180.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Misty coffee hills & forest retreats',
    bestTime: { label: 'October – February', reason: 'Post-monsoon greenery, cool weather, perfect for forest walks and coffee estate tours' },
    avoidTime: { label: 'June – August', reason: 'Very heavy monsoon, leeches on trails, road slips common' },
    months: [
      { m:'Jan', temp:18, rain:12,  sun:8, tag:'peak',  desc:'Cool & misty, ideal trekking weather' },
      { m:'Feb', temp:20, rain:18,  sun:7, tag:'peak',  desc:'Flowering coffee estates, beautiful' },
      { m:'Mar', temp:24, rain:35,  sun:7, tag:'good',  desc:'Warming up, pre-bloom coffee aroma' },
      { m:'Apr', temp:26, rain:90,  sun:6, tag:'good',  desc:'Pre-monsoon showers, lush green' },
      { m:'May', temp:25, rain:180, sun:4, tag:'avoid', desc:'Monsoon approaching, trails wet' },
      { m:'Jun', temp:22, rain:360, sun:2, tag:'avoid', desc:'Heavy monsoon, waterfalls full' },
      { m:'Jul', temp:21, rain:420, sun:1, tag:'avoid', desc:'Peak rain, forest tracks closed' },
      { m:'Aug', temp:21, rain:380, sun:2, tag:'avoid', desc:'Still heavy rain, not recommended' },
      { m:'Sep', temp:22, rain:220, sun:3, tag:'avoid', desc:'Monsoon tapering, slippery paths' },
      { m:'Oct', temp:22, rain:120, sun:5, tag:'peak',  desc:'Post-monsoon, waterfalls at peak beauty' },
      { m:'Nov', temp:20, rain:40,  sun:7, tag:'peak',  desc:'Coffee harvest season, magical mist' },
      { m:'Dec', temp:18, rain:15,  sun:8, tag:'peak',  desc:'Best weather, clear forest views' },
    ],
    tips: ['Rent a scooter only in dry season', 'Book homestays for authentic coffee estate experience', 'Carry leech socks if trekking Oct–May', 'Try Pandi curry and Coorg honey wine'],
    events: [{ month: 'Nov', name: 'Coorg Coffee Festival', desc: 'Estate tours, coffee tasting events' }, { month: 'Dec-Jan', name: 'Kail Poldu', desc: 'Traditional Kodava harvest festival' }],
  },
  jaisalmer: {
    name: 'Jaisalmer', region: 'Rajasthan, India', emoji: '🏰', climate: 'Hot Arid',
    image: 'https://images.pexels.com/photos/33672501/pexels-photo-33672501.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Golden fort city of the Thar Desert',
    bestTime: { label: 'November – February', reason: 'Cool desert nights and pleasant days, perfect for dune safaris and fort exploration' },
    avoidTime: { label: 'April – July', reason: 'Scorching heat up to 48°C, sandstorms, outdoor activity nearly impossible' },
    months: [
      { m:'Jan', temp:15, rain:4,  sun:9, tag:'peak',  desc:'Cool days, cold nights, ideal fort tours' },
      { m:'Feb', temp:19, rain:3,  sun:9, tag:'peak',  desc:'Desert Festival month, spectacular' },
      { m:'Mar', temp:27, rain:2,  sun:9, tag:'good',  desc:'Warming up, still pleasant' },
      { m:'Apr', temp:36, rain:1,  sun:10, tag:'avoid', desc:'Very hot, early morning only' },
      { m:'May', temp:42, rain:4,  sun:10, tag:'avoid', desc:'Extreme heat, sandstorms likely' },
      { m:'Jun', temp:41, rain:18, sun:8, tag:'avoid', desc:'Hot & dusty, monsoon approaching' },
      { m:'Jul', temp:35, rain:60, sun:5, tag:'avoid', desc:'Monsoon, desert blooms but hot' },
      { m:'Aug', temp:33, rain:70, sun:5, tag:'avoid', desc:'Rainy & hot, limited access' },
      { m:'Sep', temp:33, rain:20, sun:7, tag:'good',  desc:'Rain ending, pleasant evenings' },
      { m:'Oct', temp:28, rain:4,  sun:9, tag:'good',  desc:'Perfect weather returning' },
      { m:'Nov', temp:21, rain:2,  sun:9, tag:'peak',  desc:'Season opens, cool & clear' },
      { m:'Dec', temp:15, rain:3,  sun:9, tag:'peak',  desc:'Best month, stargazing perfect' },
    ],
    tips: ['Book Sam Sand Dunes camp 2 months ahead in Dec-Feb', 'Sunrise camel rides are worth the early wake-up', 'Carry sunscreen & lip balm — desert air is very dry', 'Try Dal Baati Churma at local dhabas'],
    events: [{ month: 'Feb', name: 'Jaisalmer Desert Festival', desc: 'Folk music, camel polo, turban tying competition' }, { month: 'Jan', name: 'Makar Sankranti', desc: 'Kite flying festival, spectacular colours' }],
  },
  alleppey: {
    name: 'Alleppey', region: 'Kerala, India', emoji: '🚣', climate: 'Tropical Wet',
    image: 'https://images.pexels.com/photos/15308719/pexels-photo-15308719.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Venice of the East — backwater bliss',
    bestTime: { label: 'November – February', reason: 'Calm backwaters, pleasant weather, best houseboat experience' },
    avoidTime: { label: 'June – August', reason: 'Heavy monsoon, rough waters, most houseboats don\'t operate' },
    months: [
      { m:'Jan', temp:28, rain:10, sun:8, tag:'peak',  desc:'Perfect backwater weather, blue skies' },
      { m:'Feb', temp:29, rain:8,  sun:8, tag:'peak',  desc:'Calm waters, great for houseboats' },
      { m:'Mar', temp:31, rain:20, sun:7, tag:'good',  desc:'Getting warm, fewer tourists' },
      { m:'Apr', temp:32, rain:50, sun:6, tag:'good',  desc:'Pre-monsoon, Vishu festival' },
      { m:'May', temp:31, rain:110,sun:4, tag:'avoid', desc:'Monsoon approaching, waters choppy' },
      { m:'Jun', temp:28, rain:490,sun:2, tag:'avoid', desc:'Heavy monsoon, no houseboats' },
      { m:'Jul', temp:27, rain:530,sun:1, tag:'avoid', desc:'Peak rain, backwaters flood' },
      { m:'Aug', temp:27, rain:390,sun:2, tag:'avoid', desc:'Monsoon, Nehru Trophy Boat Race!' },
      { m:'Sep', temp:28, rain:200,sun:4, tag:'good',  desc:'Onam festival, rain easing' },
      { m:'Oct', temp:29, rain:170,sun:5, tag:'good',  desc:'NE monsoon, still beautiful' },
      { m:'Nov', temp:28, rain:90, sun:6, tag:'peak',  desc:'Season opens, lovely weather' },
      { m:'Dec', temp:27, rain:15, sun:8, tag:'peak',  desc:'Best time, Christmas on the backwaters' },
    ],
    tips: ['Book houseboat 2–3 months ahead for Dec–Jan', 'Overnight cruises are far better than day trips', 'Negotiate houseboat prices — they are flexible', 'Try Kerala prawn curry and karimeen fish'],
    events: [{ month: 'Aug', name: 'Nehru Trophy Boat Race', desc: 'Famous snake boat race on Punnamada Lake' }, { month: 'Aug-Sep', name: 'Onam', desc: 'Harvest festival, flower rangoli, grand feast' }],
  },
  manali: {
    name: 'Manali', region: 'Himachal Pradesh, India', emoji: '🏔️', climate: 'Alpine',
    image: 'https://images.pexels.com/photos/36564269/pexels-photo-36564269.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Snow peaks & mountain adventures',
    bestTime: { label: 'March–June & October–November', reason: 'Pleasant weather for trekking, adventure sports, sightseeing' },
    avoidTime: { label: 'January – February', reason: 'Extreme cold below -10°C, roads blocked by snow, very limited access' },
    months: [
      { m:'Jan', temp:-4, rain:65, sun:4, tag:'avoid', desc:'Extreme cold, heavy snow, road blocks' },
      { m:'Feb', temp:0,  rain:58, sun:5, tag:'avoid', desc:'Snow season, only for snow lovers' },
      { m:'Mar', temp:7,  rain:48, sun:6, tag:'good',  desc:'Snow melting, passes slowly opening' },
      { m:'Apr', temp:14, rain:36, sun:7, tag:'peak',  desc:'Pleasant, apple orchards bloom' },
      { m:'May', temp:19, rain:32, sun:8, tag:'peak',  desc:'Best for trekking & adventure sports' },
      { m:'Jun', temp:23, rain:42, sun:7, tag:'peak',  desc:'Rohtang Pass open, Spiti accessible' },
      { m:'Jul', temp:21, rain:125,sun:4, tag:'avoid', desc:'Monsoon, landslide risk on highways' },
      { m:'Aug', temp:20, rain:135,sun:3, tag:'avoid', desc:'Heavy rain, road closures frequent' },
      { m:'Sep', temp:18, rain:72, sun:6, tag:'good',  desc:'Monsoon ends, trails clearing' },
      { m:'Oct', temp:12, rain:28, sun:8, tag:'peak',  desc:'Clear skies, stunning views, fewer crowds' },
      { m:'Nov', temp:4,  rain:32, sun:7, tag:'good',  desc:'First snowfall, magical scenery' },
      { m:'Dec', temp:-2, rain:52, sun:5, tag:'avoid', desc:'Cold & snowy, limited access' },
    ],
    tips: ['Carry warm layers even in summer', 'Acclimatize before high-altitude treks', 'Book Rohtang Pass permits online in advance', 'Try local Sidu bread and Chha Gosht mutton'],
    events: [{ month: 'May', name: 'Hadimba Devi Festival', desc: 'Traditional Himalayan temple fair at Dungsho' }, { month: 'Oct', name: 'Kullu Dussehra', desc: 'International festival, 7 days of celebration' }],
  },
  wayanad: {
    name: 'Wayanad', region: 'Kerala, India', emoji: '🌳', climate: 'Tropical Wet',
    image: 'https://images.pexels.com/photos/16166116/pexels-photo-16166116.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Wild jungle & coffee-scented hills',
    bestTime: { label: 'October – May', reason: 'Dry and pleasant, great for wildlife spotting and jungle walks' },
    avoidTime: { label: 'June – September', reason: 'Very heavy rainfall, leeches everywhere, jungle trails closed' },
    months: [
      { m:'Jan', temp:20, rain:10, sun:8, tag:'peak',  desc:'Perfect, cool jungle mornings' },
      { m:'Feb', temp:22, rain:12, sun:8, tag:'peak',  desc:'Dry & clear, wildlife active' },
      { m:'Mar', temp:26, rain:30, sun:7, tag:'good',  desc:'Warming, good for trekking' },
      { m:'Apr', temp:28, rain:80, sun:6, tag:'good',  desc:'Pre-monsoon showers, lush' },
      { m:'May', temp:27, rain:150,sun:4, tag:'avoid', desc:'Monsoon arriving, trails wet' },
      { m:'Jun', temp:24, rain:500,sun:2, tag:'avoid', desc:'Very heavy rain, closed trails' },
      { m:'Jul', temp:23, rain:560,sun:1, tag:'avoid', desc:'Peak monsoon, no wildlife walks' },
      { m:'Aug', temp:23, rain:450,sun:2, tag:'avoid', desc:'Still heavy, leeches on trails' },
      { m:'Sep', temp:24, rain:250,sun:3, tag:'avoid', desc:'Tapering, muddy conditions' },
      { m:'Oct', temp:23, rain:150,sun:5, tag:'peak',  desc:'Post-monsoon, waterfalls beautiful' },
      { m:'Nov', temp:21, rain:50, sun:7, tag:'peak',  desc:'Great wildlife season begins' },
      { m:'Dec', temp:19, rain:15, sun:8, tag:'peak',  desc:'Best month, cool jungle walks' },
    ],
    tips: ['Carry leech socks May–September', 'Book wildlife safaris at Nagarhole well ahead', 'Night safaris offer leopard sightings', 'Try bamboo chicken (curry cooked in bamboo)'],
    events: [{ month: 'Apr', name: 'Edakkal Caves Festival', desc: 'Cultural heritage exploration event' }, { month: 'Nov', name: 'Wayanad Tourism Festival', desc: 'Tribal arts, jungle food, cultural shows' }],
  },
  rishikesh: {
    name: 'Rishikesh', region: 'Uttarakhand, India', emoji: '🙏', climate: 'Subtropical',
    image: 'https://images.pexels.com/photos/35185649/pexels-photo-35185649.png?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Yoga capital of the world on the Ganges',
    bestTime: { label: 'September – April', reason: 'Pleasant weather, Ganges is clear, perfect for yoga retreats and river rafting' },
    avoidTime: { label: 'July – August', reason: 'Monsoon flooding, Ganges becomes dangerous brown, rafting suspended' },
    months: [
      { m:'Jan', temp:10, rain:35, sun:6, tag:'good',  desc:'Cold but clear, yoga retreats popular' },
      { m:'Feb', temp:14, rain:30, sun:7, tag:'good',  desc:'Warming, International Yoga Festival' },
      { m:'Mar', temp:20, rain:22, sun:8, tag:'peak',  desc:'Perfect weather, rafting season opens' },
      { m:'Apr', temp:26, rain:15, sun:9, tag:'peak',  desc:'Warm & sunny, best rafting month' },
      { m:'May', temp:32, rain:25, sun:8, tag:'good',  desc:'Hot but manageable, quieter' },
      { m:'Jun', temp:30, rain:110,sun:5, tag:'avoid', desc:'Monsoon arrives, river unsafe' },
      { m:'Jul', temp:27, rain:250,sun:3, tag:'avoid', desc:'Heavy rain, Ganges floods, no rafting' },
      { m:'Aug', temp:27, rain:270,sun:3, tag:'avoid', desc:'Peak monsoon, avoid rafting' },
      { m:'Sep', temp:25, rain:120,sun:5, tag:'peak',  desc:'Monsoon easing, river calming' },
      { m:'Oct', temp:21, rain:20, sun:8, tag:'peak',  desc:'Excellent weather, Navratri festivals' },
      { m:'Nov', temp:15, rain:8,  sun:8, tag:'peak',  desc:'Cool, clear Ganges, peaceful' },
      { m:'Dec', temp:10, rain:20, sun:7, tag:'good',  desc:'Cold mornings, spiritual atmosphere' },
    ],
    tips: ['Book yoga retreats 1–2 months ahead', 'Rafting grades vary — Grade 4 is for experienced only', 'Laxman Jhula is best explored at sunrise', 'Try the sattvic thali at ashram restaurants'],
    events: [{ month: 'Feb-Mar', name: 'International Yoga Festival', desc: '7-day world yoga gathering on Ganges banks' }, { month: 'Mar', name: 'Holi at Rishikesh', desc: 'Colorful festival with Ganga aarti' }],
  },
  darjeeling: {
    name: 'Darjeeling', region: 'West Bengal, India', emoji: '🍵', climate: 'Subtropical Highland',
    image: 'https://images.pexels.com/photos/103875/pexels-photo-103875.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Tea gardens with Himalayan views',
    bestTime: { label: 'March–May & October–December', reason: 'Clear skies, Kanchenjunga visible, tea gardens lush and fragrant' },
    avoidTime: { label: 'June – September', reason: 'Heavy monsoon, Kanchenjunga hidden in clouds, landslide risk' },
    months: [
      { m:'Jan', temp:5,  rain:18, sun:5, tag:'good',  desc:'Cold, snow possible, quiet & peaceful' },
      { m:'Feb', temp:7,  rain:25, sun:5, tag:'good',  desc:'Cold, first-flush tea harvesting begins' },
      { m:'Mar', temp:12, rain:40, sun:6, tag:'peak',  desc:'First flush tea, clear Kanchenjunga views' },
      { m:'Apr', temp:15, rain:65, sun:7, tag:'peak',  desc:'Best month, tea & flowers in bloom' },
      { m:'May', temp:17, rain:90, sun:6, tag:'peak',  desc:'Warm, second flush begins, clear mornings' },
      { m:'Jun', temp:17, rain:290,sun:3, tag:'avoid', desc:'Monsoon, clouds cover everything' },
      { m:'Jul', temp:17, rain:380,sun:2, tag:'avoid', desc:'Peak monsoon, landslide risk' },
      { m:'Aug', temp:17, rain:340,sun:2, tag:'avoid', desc:'Heavy rain, limited visibility' },
      { m:'Sep', temp:16, rain:190,sun:3, tag:'avoid', desc:'Rain tapering, still misty' },
      { m:'Oct', temp:13, rain:50, sun:7, tag:'peak',  desc:'Autumn flush tea, stunning views' },
      { m:'Nov', temp:9,  rain:20, sun:7, tag:'peak',  desc:'Clear skies, Kanchenjunga crystal clear' },
      { m:'Dec', temp:5,  rain:12, sun:6, tag:'good',  desc:'Cold, quiet, beautiful winter light' },
    ],
    tips: ['Book the Darjeeling Himalayan Railway (Toy Train) weeks ahead', 'Tiger Hill sunrise: arrive by 4am for Kanchenjunga views', 'First flush Darjeeling (March-April) is the most prized', 'Carry heavy woolens — evenings drop to near-zero in winter'],
    events: [{ month: 'Apr', name: 'Darjeeling Carnival', desc: 'Tea festival, cultural programs, food fair' }, { month: 'Oct', name: 'Autumn Tea Festival', desc: 'Estate tours, tasting sessions, tea auctions' }],
  },
  andaman: {
    name: 'Andaman Islands', region: 'India', emoji: '🏝️', climate: 'Tropical Island',
    image: 'https://images.pexels.com/photos/29175703/pexels-photo-29175703.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Pristine coral reefs & crystal waters',
    bestTime: { label: 'October – May', reason: 'Calm seas, clear water visibility for diving, beaches accessible' },
    avoidTime: { label: 'May – September', reason: 'Rough seas, most resorts and dive centers close, ferry services suspended' },
    months: [
      { m:'Jan', temp:26, rain:20, sun:8, tag:'peak',  desc:'Perfect diving, white sand beaches' },
      { m:'Feb', temp:27, rain:15, sun:9, tag:'peak',  desc:'Best visibility for snorkelling' },
      { m:'Mar', temp:29, rain:8,  sun:9, tag:'peak',  desc:'Excellent weather, fewer tourists' },
      { m:'Apr', temp:30, rain:25, sun:8, tag:'good',  desc:'Warm, still great for diving' },
      { m:'May', temp:30, rain:110,sun:5, tag:'avoid', desc:'Pre-monsoon, seas getting rough' },
      { m:'Jun', temp:28, rain:360,sun:2, tag:'avoid', desc:'Heavy monsoon, ferries suspended' },
      { m:'Jul', temp:27, rain:420,sun:1, tag:'avoid', desc:'Peak rain, most places closed' },
      { m:'Aug', temp:27, rain:390,sun:2, tag:'avoid', desc:'Rough seas, limited access' },
      { m:'Sep', temp:27, rain:270,sun:3, tag:'avoid', desc:'Monsoon tapering' },
      { m:'Oct', temp:27, rain:180,sun:5, tag:'good',  desc:'Season returning, NE monsoon' },
      { m:'Nov', temp:26, rain:120,sun:6, tag:'peak',  desc:'Good diving, fewer crowds' },
      { m:'Dec', temp:25, rain:40, sun:8, tag:'peak',  desc:'Best month, Christmas on the beach' },
    ],
    tips: ['Radhanagar Beach is one of Asia\'s best — go at sunset', 'Book scuba certification courses ahead', 'Carry cash — ATMs are limited on smaller islands', 'Try fresh lobster at Neil Island shacks'],
    events: [{ month: 'Nov', name: 'Andaman Beach Festival', desc: 'Water sports, cultural programs, beach activities' }, { month: 'Jan', name: 'Subhash Mela', desc: 'Heritage fair at Ross Island' }],
  },
  bali: {
    name: 'Bali', region: 'Indonesia', emoji: '🌺', climate: 'Tropical Island',
    image: 'https://images.pexels.com/photos/2474689/pexels-photo-2474689.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Island of the Gods — rice terraces & temples',
    bestTime: { label: 'April–October', reason: 'Dry season, low humidity, perfect for beaches, temples and trekking' },
    avoidTime: { label: 'December – February', reason: 'Wet season, heavy afternoon showers, some beaches rough' },
    months: [
      { m:'Jan', temp:28, rain:230,sun:5, tag:'avoid', desc:'Wet season, afternoon downpours' },
      { m:'Feb', temp:28, rain:190,sun:5, tag:'avoid', desc:'Still rainy but warming' },
      { m:'Mar', temp:29, rain:120,sun:6, tag:'good',  desc:'Rain decreasing, still green' },
      { m:'Apr', temp:30, rain:60, sun:8, tag:'peak',  desc:'Dry season begins, excellent' },
      { m:'May', temp:29, rain:30, sun:9, tag:'peak',  desc:'Best weather, Nyepi season' },
      { m:'Jun', temp:27, rain:20, sun:9, tag:'peak',  desc:'Cool, dry, perfect for all activities' },
      { m:'Jul', temp:27, rain:15, sun:9, tag:'peak',  desc:'Peak season, busiest month' },
      { m:'Aug', temp:27, rain:18, sun:9, tag:'peak',  desc:'Excellent, slightly crowded' },
      { m:'Sep', temp:28, rain:20, sun:8, tag:'peak',  desc:'Still dry, crowds thinning' },
      { m:'Oct', temp:29, rain:55, sun:7, tag:'good',  desc:'Some showers, still pleasant' },
      { m:'Nov', temp:29, rain:110,sun:6, tag:'good',  desc:'Wet season returning, lush' },
      { m:'Dec', temp:28, rain:200,sun:5, tag:'avoid', desc:'Heavy rain possible' },
    ],
    tips: ['Rent a scooter for flexibility — roads are scooter-friendly', 'Avoid Kuta — head to Canggu or Uluwatu for better vibes', 'Respect temple dress codes (sarong required)', 'Try babi guling (suckling pig) at Ibu Oka'],
    events: [{ month: 'Mar', name: 'Nyepi (Day of Silence)', desc: 'Balinese New Year — entire island goes silent' }, { month: 'Jun-Jul', name: 'Bali Arts Festival', desc: 'Month-long cultural showcase at Denpasar' }],
  },
  santorini: {
    name: 'Santorini', region: 'Greece', emoji: '🏛️', climate: 'Mediterranean',
    image: 'https://images.pexels.com/photos/1010657/pexels-photo-1010657.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Blue domes & caldera sunsets',
    bestTime: { label: 'April–June & September–October', reason: 'Perfect temperatures, fewer crowds than peak July-August, excellent for caldera walks' },
    avoidTime: { label: 'November – March', reason: 'Many businesses close, cooler and windy, ferries less frequent' },
    months: [
      { m:'Jan', temp:14, rain:62, sun:4, tag:'avoid', desc:'Off season, many places closed' },
      { m:'Feb', temp:14, rain:52, sun:5, tag:'avoid', desc:'Cold & windy, ghost town feel' },
      { m:'Mar', temp:16, rain:42, sun:6, tag:'good',  desc:'Things reopening, fewer crowds' },
      { m:'Apr', temp:19, rain:20, sun:8, tag:'peak',  desc:'Excellent, flowers in bloom' },
      { m:'May', temp:23, rain:8,  sun:9, tag:'peak',  desc:'Best weather, before crowds arrive' },
      { m:'Jun', temp:27, rain:4,  sun:10,tag:'peak',  desc:'Hot, sunny, long days' },
      { m:'Jul', temp:29, rain:1,  sun:11,tag:'good',  desc:'Peak season, very busy & expensive' },
      { m:'Aug', temp:29, rain:2,  sun:11,tag:'good',  desc:'Busiest month, book far ahead' },
      { m:'Sep', temp:26, rain:8,  sun:9, tag:'peak',  desc:'Excellent, crowds reducing' },
      { m:'Oct', temp:22, rain:28, sun:7, tag:'peak',  desc:'Great weather, much quieter' },
      { m:'Nov', temp:18, rain:55, sun:5, tag:'good',  desc:'Cooling, some closures beginning' },
      { m:'Dec', temp:14, rain:70, sun:4, tag:'avoid', desc:'Winter, most tourist areas closed' },
    ],
    tips: ['Oia sunset gets extremely crowded — arrive 2 hours early', 'Walk the caldera from Fira to Oia (8km, 3 hours)', 'Book cave suites 6+ months ahead for summer', 'Try Assyrtiko wine and fava from Santorini'],
    events: [{ month: 'Sep', name: 'Ifestia Festival', desc: 'Volcanic eruption re-enactment with fireworks' }, { month: 'Jul', name: 'Santorini Jazz Festival', desc: 'Open-air jazz concerts with caldera views' }],
  },
  maldives: {
    name: 'Maldives', region: 'South Asia', emoji: '🐠', climate: 'Tropical Ocean',
    image: 'https://images.pexels.com/photos/9149367/pexels-photo-9149367.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Overwater paradise — world\'s best reefs',
    bestTime: { label: 'November – April', reason: 'Dry northeast monsoon, flat calm seas, excellent diving visibility 30m+' },
    avoidTime: { label: 'May – October', reason: 'Southwest monsoon, rougher seas, reduced visibility, cheaper but stormier' },
    months: [
      { m:'Jan', temp:29, rain:20, sun:9, tag:'peak',  desc:'Perfect — dry, calm, excellent diving' },
      { m:'Feb', temp:29, rain:18, sun:9, tag:'peak',  desc:'Best visibility, manta ray season' },
      { m:'Mar', temp:30, rain:40, sun:8, tag:'peak',  desc:'Whale shark season begins' },
      { m:'Apr', temp:30, rain:80, sun:7, tag:'good',  desc:'Some showers, still excellent' },
      { m:'May', temp:29, rain:170,sun:6, tag:'avoid', desc:'Monsoon arriving, seas roughening' },
      { m:'Jun', temp:28, rain:190,sun:5, tag:'avoid', desc:'SW monsoon, heavy swells' },
      { m:'Jul', temp:28, rain:155,sun:5, tag:'avoid', desc:'Choppy seas, reduced visibility' },
      { m:'Aug', temp:28, rain:140,sun:5, tag:'avoid', desc:'Still monsoon season' },
      { m:'Sep', temp:28, rain:150,sun:5, tag:'avoid', desc:'Monsoon tapering slowly' },
      { m:'Oct', temp:28, rain:180,sun:6, tag:'good',  desc:'Mixed weather, good value' },
      { m:'Nov', temp:29, rain:70, sun:7, tag:'peak',  desc:'Dry season returning' },
      { m:'Dec', temp:29, rain:30, sun:8, tag:'peak',  desc:'Excellent, Christmas season' },
    ],
    tips: ['Book seaplane transfers ahead — limited seats daily', 'All-inclusive resorts are worth it here', 'Night diving reveals bioluminescent plankton', 'Manta point near Hanifaru Bay is world-class'],
    events: [{ month: 'Nov', name: 'Maldives Music Festival', desc: 'International artists on beach stages' }, { month: 'Feb', name: 'Whale Shark Festival', desc: 'Marine conservation and diving events' }],
  },
  kyoto: {
    name: 'Kyoto', region: 'Japan', emoji: '⛩️', climate: 'Humid Subtropical',
    image: 'https://images.pexels.com/photos/7526816/pexels-photo-7526816.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Ancient temples, geisha & sakura',
    bestTime: { label: 'March–May & October–November', reason: 'Cherry blossom season and autumn foliage — Japan\'s two most magical periods' },
    avoidTime: { label: 'July – August', reason: 'Extremely hot and humid, crowded with domestic tourists, uncomfortable for temple walking' },
    months: [
      { m:'Jan', temp:5,  rain:42, sun:5, tag:'good',  desc:'Cold, quiet, temples in snow' },
      { m:'Feb', temp:6,  rain:55, sun:5, tag:'good',  desc:'Still cold, plum blossoms begin' },
      { m:'Mar', temp:11, rain:65, sun:6, tag:'peak',  desc:'Early sakura, magical atmosphere' },
      { m:'Apr', temp:17, rain:72, sun:7, tag:'peak',  desc:'Peak cherry blossom, most beautiful' },
      { m:'May', temp:21, rain:70, sun:7, tag:'peak',  desc:'Green, pleasant, festivals' },
      { m:'Jun', temp:25, rain:140,sun:5, tag:'good',  desc:'Rainy season, hydrangeas bloom' },
      { m:'Jul', temp:29, rain:180,sun:6, tag:'avoid', desc:'Very hot & humid, busy' },
      { m:'Aug', temp:31, rain:110,sun:7, tag:'avoid', desc:'Hottest month, Obon festival' },
      { m:'Sep', temp:27, rain:150,sun:6, tag:'good',  desc:'Warm, typhoon risk' },
      { m:'Oct', temp:20, rain:90, sun:6, tag:'peak',  desc:'Autumn foliage begins, beautiful' },
      { m:'Nov', temp:13, rain:60, sun:5, tag:'peak',  desc:'Peak autumn colours, magnificent' },
      { m:'Dec', temp:7,  rain:40, sun:5, tag:'good',  desc:'Cold, illumination events, quiet' },
    ],
    tips: ['Book accommodation 6 months ahead for sakura and autumn', 'Fushimi Inari at dawn — no crowds', 'IC card (Suica/ICOCA) for all transport', 'Try kaiseki (multi-course traditional meal)'],
    events: [{ month: 'Apr', name: 'Gion Matsuri', desc: 'Japan\'s grandest festival — July parade through city' }, { month: 'Mar', name: 'Higashiyama Hanatouro', desc: 'Lantern pathway through historic district' }],
  },
  tuscany: {
    name: 'Tuscany', region: 'Italy', emoji: '🍷', climate: 'Mediterranean',
    image: 'https://images.pexels.com/photos/20821732/pexels-photo-20821732.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Rolling hills, vineyards & Renaissance art',
    bestTime: { label: 'April–June & September–October', reason: 'Perfect temperatures, grape harvest in September, fewer tourists than July-August' },
    avoidTime: { label: 'July – August', reason: 'Extremely crowded, expensive, very hot for walking between hill towns' },
    months: [
      { m:'Jan', temp:7,  rain:62, sun:4, tag:'avoid', desc:'Cold, many agriturismos closed' },
      { m:'Feb', temp:8,  rain:54, sun:4, tag:'avoid', desc:'Cold, quiet, some hill towns shut' },
      { m:'Mar', temp:12, rain:62, sun:5, tag:'good',  desc:'Warming, flowers appearing' },
      { m:'Apr', temp:15, rain:68, sun:6, tag:'peak',  desc:'Poppies in bloom, excellent cycling' },
      { m:'May', temp:19, rain:58, sun:8, tag:'peak',  desc:'Best month, wildflowers, warm' },
      { m:'Jun', temp:24, rain:40, sun:9, tag:'peak',  desc:'Warm, long days, pre-crowd' },
      { m:'Jul', temp:28, rain:20, sun:10,tag:'avoid', desc:'Very hot & crowded, expensive' },
      { m:'Aug', temp:28, rain:28, sun:9, tag:'avoid', desc:'Peak crowds, Ferragosto closures' },
      { m:'Sep', temp:23, rain:65, sun:7, tag:'peak',  desc:'Grape harvest, best food season' },
      { m:'Oct', temp:17, rain:95, sun:5, tag:'peak',  desc:'Truffle season, beautiful light' },
      { m:'Nov', temp:12, rain:105,sun:4, tag:'good',  desc:'Quiet, olive harvest, authentic' },
      { m:'Dec', temp:7,  rain:72, sun:4, tag:'avoid', desc:'Cold, festive markets in cities' },
    ],
    tips: ['Rent a car — Tuscany is best explored by driving', 'Vernaccia di San Gimignano is a must-try white wine', 'Pecorino cheese tasting in Pienza', 'Book agriturismo farms for authentic experience'],
    events: [{ month: 'Sep', name: 'Grape Harvest (Vendemmia)', desc: 'Vineyard harvest festivals across Val d\'Orcia' }, { month: 'Oct', name: 'White Truffle Fair', desc: 'San Miniato truffle festival, world famous' }],
  },
  'chiang-mai': {
    name: 'Chiang Mai', region: 'Thailand', emoji: '🐘', climate: 'Tropical Savanna',
    image: 'https://images.pexels.com/photos/16986827/pexels-photo-16986827.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Temples, elephants & mountain jungles',
    bestTime: { label: 'November – February', reason: 'Cool and dry season, perfect for jungle treks, elephant sanctuaries and temple visits' },
    avoidTime: { label: 'April', reason: 'Worst air quality from burning season, haze covers mountains, and extreme heat' },
    months: [
      { m:'Jan', temp:20, rain:8,  sun:9, tag:'peak',  desc:'Perfect weather, cool & clear' },
      { m:'Feb', temp:23, rain:6,  sun:9, tag:'peak',  desc:'Flower Festival, beautiful' },
      { m:'Mar', temp:29, rain:14, sun:8, tag:'good',  desc:'Warming, some haze begins' },
      { m:'Apr', temp:33, rain:38, sun:7, tag:'avoid', desc:'Very hot, worst haze season' },
      { m:'May', temp:30, rain:160,sun:5, tag:'good',  desc:'Monsoon arrives, green & lush' },
      { m:'Jun', temp:28, rain:120,sun:5, tag:'good',  desc:'Warm rain, jungle at its best' },
      { m:'Jul', temp:27, rain:130,sun:4, tag:'avoid', desc:'Heavy rain, some flooding' },
      { m:'Aug', temp:27, rain:175,sun:4, tag:'avoid', desc:'Wettest month' },
      { m:'Sep', temp:27, rain:165,sun:4, tag:'avoid', desc:'Still heavy rain' },
      { m:'Oct', temp:26, rain:90, sun:5, tag:'good',  desc:'Rain easing, Yi Peng prep' },
      { m:'Nov', temp:24, rain:30, sun:7, tag:'peak',  desc:'Yi Peng Lantern Festival, magical' },
      { m:'Dec', temp:20, rain:10, sun:8, tag:'peak',  desc:'Cool & dry, best month' },
    ],
    tips: ['Visit elephant sanctuaries only — avoid riding shows', 'Nimman Road for cafes, Old City for temples', 'Sunday Walking Street is worth it for street food', 'Try khao soi — northern Thai coconut curry noodles'],
    events: [{ month: 'Feb', name: 'Chiang Mai Flower Festival', desc: 'Flower floats, parades along Ping River' }, { month: 'Nov', name: 'Yi Peng Lantern Festival', desc: 'Thousands of sky lanterns released over the city' }],
  },
  zermatt: {
    name: 'Zermatt', region: 'Switzerland', emoji: '⛷️', climate: 'Alpine',
    image: 'https://images.pexels.com/photos/1571442/pexels-photo-1571442.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Matterhorn views & world-class skiing',
    bestTime: { label: 'December–April (skiing) & July–September (hiking)', reason: 'Winter for ski season, summer for stunning high-altitude hikes with Matterhorn views' },
    avoidTime: { label: 'May & November', reason: 'Shoulder seasons with many lifts closed and limited activities' },
    months: [
      { m:'Jan', temp:-5, rain:40, sun:5, tag:'peak',  desc:'Peak ski season, powder snow' },
      { m:'Feb', temp:-4, rain:38, sun:6, tag:'peak',  desc:'Best skiing conditions' },
      { m:'Mar', temp:-1, rain:45, sun:7, tag:'peak',  desc:'Long ski days, spring light' },
      { m:'Apr', temp:5,  rain:50, sun:7, tag:'good',  desc:'Skiing continues, quieter' },
      { m:'May', temp:9,  rain:65, sun:6, tag:'avoid', desc:'Transitional, many lifts closed' },
      { m:'Jun', temp:13, rain:80, sun:7, tag:'good',  desc:'Summer hiking opens, quiet' },
      { m:'Jul', temp:15, rain:85, sun:7, tag:'peak',  desc:'Best hiking, Matterhorn clear' },
      { m:'Aug', temp:15, rain:90, sun:7, tag:'peak',  desc:'Peak summer, all hikes open' },
      { m:'Sep', temp:11, rain:70, sun:7, tag:'peak',  desc:'Autumn colours, quieter' },
      { m:'Oct', temp:5,  rain:60, sun:6, tag:'good',  desc:'Cooling, early snow possible' },
      { m:'Nov', temp:0,  rain:55, sun:4, tag:'avoid', desc:'Pre-season, limited options' },
      { m:'Dec', temp:-3, rain:42, sun:4, tag:'peak',  desc:'Ski season opens, festive' },
    ],
    tips: ['Zermatt is car-free — take the cogwheel train from Täsch', 'Gornergrat railway for the best Matterhorn panorama', 'Book ski lessons ahead in peak season', 'Try cheese fondue and raclette in cozy mountain huts'],
    events: [{ month: 'Jan', name: 'Zermatt Unplugged', desc: 'Acoustic music festival in alpine settings' }, { month: 'Aug', name: 'Matterhorn Ultraks', desc: 'High-altitude trail running race' }],
  },
  varanasi: {
    name: 'Varanasi', region: 'Uttar Pradesh, India', emoji: '🪔', climate: 'Tropical Wet & Dry',
    image: 'https://images.pexels.com/photos/17869847/pexels-photo-17869847.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'World\'s oldest living city on the Ganges',
    bestTime: { label: 'October – March', reason: 'Pleasant temperatures, Ganga clear, ghats accessible, Ganga Aarti most atmospheric' },
    avoidTime: { label: 'April – June', reason: 'Extreme heat up to 45°C, harsh sun on exposed ghats makes sightseeing difficult' },
    months: [
      { m:'Jan', temp:14, rain:18, sun:7, tag:'peak',  desc:'Cool & foggy, atmospheric ghats' },
      { m:'Feb', temp:18, rain:15, sun:8, tag:'peak',  desc:'Pleasant, Maha Shivratri' },
      { m:'Mar', temp:25, rain:8,  sun:9, tag:'peak',  desc:'Warm days, Holi festival' },
      { m:'Apr', temp:33, rain:5,  sun:9, tag:'good',  desc:'Getting hot, quieter' },
      { m:'May', temp:39, rain:10, sun:9, tag:'avoid', desc:'Very hot, exhausting' },
      { m:'Jun', temp:35, rain:90, sun:6, tag:'avoid', desc:'Monsoon begins, humid' },
      { m:'Jul', temp:31, rain:240,sun:4, tag:'avoid', desc:'Heavy rain, ghats flood' },
      { m:'Aug', temp:30, rain:270,sun:4, tag:'avoid', desc:'Peak monsoon, Ganga brown' },
      { m:'Sep', temp:30, rain:165,sun:5, tag:'avoid', desc:'Rain tapering' },
      { m:'Oct', temp:26, rain:30, sun:8, tag:'peak',  desc:'Dev Deepawali preparations begin' },
      { m:'Nov', temp:20, rain:10, sun:8, tag:'peak',  desc:'Dev Deepawali — ghats lit by lamps' },
      { m:'Dec', temp:14, rain:12, sun:7, tag:'peak',  desc:'Cool, Ganga Mahotsav festival' },
    ],
    tips: ['Pre-dawn boat ride for Ganga Aarti is unmissable', 'Hire a local priest guide for authentic ghat experience', 'The narrow lanes (galis) are best explored on foot', 'Try kachori sabzi and lassi from Kashi Chat Bhandar'],
    events: [{ month: 'Nov', name: 'Dev Deepawali', desc: 'Millions of lamps lit on every ghat — ethereal beauty' }, { month: 'Mar', name: 'Holi at Varanasi', desc: 'Most intense Holi celebration in India' }],
  },
  spiti: {
    name: 'Spiti Valley', region: 'Himachal Pradesh, India', emoji: '🏔️', climate: 'Cold Desert',
    image: 'https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Cold desert monasteries at the roof of the world',
    bestTime: { label: 'June – September', reason: 'Only time roads are fully open, monasteries accessible, mild enough for high-altitude trekking' },
    avoidTime: { label: 'November – April', reason: 'Roads completely cut off by snow, temperatures drop to -30°C, almost no facilities open' },
    months: [
      { m:'Jan', temp:-18,rain:20, sun:4, tag:'avoid', desc:'Extreme cold, road closed' },
      { m:'Feb', temp:-14,rain:25, sun:5, tag:'avoid', desc:'Sub-zero, only locals remain' },
      { m:'Mar', temp:-7, rain:25, sun:6, tag:'avoid', desc:'Still very cold, roads opening slowly' },
      { m:'Apr', temp:2,  rain:18, sun:7, tag:'avoid', desc:'Warming but road not fully open' },
      { m:'May', temp:8,  rain:12, sun:8, tag:'good',  desc:'Road opening, still cold nights' },
      { m:'Jun', temp:13, rain:8,  sun:9, tag:'peak',  desc:'All roads open, best trekking' },
      { m:'Jul', temp:17, rain:25, sun:8, tag:'peak',  desc:'Warmest month, vivid landscapes' },
      { m:'Aug', temp:16, rain:30, sun:7, tag:'peak',  desc:'Good weather, spiti river full' },
      { m:'Sep', temp:10, rain:15, sun:8, tag:'peak',  desc:'Clear skies, harvest season' },
      { m:'Oct', temp:3,  rain:8,  sun:7, tag:'good',  desc:'Cold arriving, last chance' },
      { m:'Nov', temp:-7, rain:15, sun:5, tag:'avoid', desc:'Snow closing roads' },
      { m:'Dec', temp:-15,rain:18, sun:4, tag:'avoid', desc:'Completely inaccessible' },
    ],
    tips: ['Carry altitude medicine — Kaza is at 3,800m', 'Cash only — no ATMs in most villages', 'Homestays are best — village guesthouses are authentic', 'Try thukpa (noodle soup) and butter tea'],
    events: [{ month: 'Jul', name: 'Ladarcha Fair', desc: 'Traditional trade fair with Ladakhi and Tibetan goods' }, { month: 'Aug', name: 'Spiti Festival', desc: 'Monastery masked dances and cultural events' }],
  },
  kochi: {
    name: 'Kochi', region: 'Kerala, India', emoji: '⛵', climate: 'Tropical Wet',
    image: 'https://images.pexels.com/photos/36778897/pexels-photo-36778897.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Colonial spice port with Chinese fishing nets',
    bestTime: { label: 'October – March', reason: 'Post-monsoon dry weather, calm seas, Chinese fishing nets at dawn are magical' },
    avoidTime: { label: 'June – August', reason: 'Heavy SW monsoon, high humidity, flooding possible in low-lying areas' },
    months: [
      { m:'Jan', temp:27, rain:10, sun:8, tag:'peak',  desc:'Perfect weather, Fort Kochi beautiful' },
      { m:'Feb', temp:28, rain:8,  sun:8, tag:'peak',  desc:'Warm & sunny, Cochin Carnival' },
      { m:'Mar', temp:30, rain:20, sun:7, tag:'good',  desc:'Getting warm, fewer tourists' },
      { m:'Apr', temp:31, rain:60, sun:6, tag:'good',  desc:'Pre-monsoon, Vishu festival' },
      { m:'May', temp:30, rain:140,sun:4, tag:'avoid', desc:'Pre-monsoon heavy showers' },
      { m:'Jun', temp:28, rain:490,sun:2, tag:'avoid', desc:'Very heavy monsoon' },
      { m:'Jul', temp:27, rain:550,sun:1, tag:'avoid', desc:'Peak monsoon, flooding' },
      { m:'Aug', temp:27, rain:400,sun:2, tag:'avoid', desc:'Still very wet' },
      { m:'Sep', temp:28, rain:210,sun:4, tag:'good',  desc:'Onam festival, rain easing' },
      { m:'Oct', temp:28, rain:180,sun:5, tag:'good',  desc:'NE monsoon, still pleasant' },
      { m:'Nov', temp:27, rain:80, sun:7, tag:'peak',  desc:'Season opening, great weather' },
      { m:'Dec', temp:26, rain:20, sun:8, tag:'peak',  desc:'Best month, Christmas in Kochi' },
    ],
    tips: ['Take the free people\'s ferry across the harbour', 'Fort Kochi art district has India\'s best street art', 'Kathakali performance at Kerala Kathakali Centre', 'Try Kerala prawn moilee and appam'],
    events: [{ month: 'Dec-Jan', name: 'Kochi-Muziris Biennale', desc: 'Asia\'s largest contemporary art festival' }, { month: 'Feb', name: 'Cochin Carnival', desc: 'Portuguese-heritage festival with parades' }],
  },
  munnar: {
    name: 'Munnar', region: 'Kerala, India', emoji: '🍃', climate: 'Subtropical Highland',
    image: 'https://images.pexels.com/photos/13045091/pexels-photo-13045091.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Endless tea gardens in misty hills',
    bestTime: { label: 'September – May', reason: 'Post-monsoon clarity, Neelakurinji flowers (every 12 years), cool tea garden walks' },
    avoidTime: { label: 'June – August', reason: 'Heavy monsoon, all viewpoints foggy, landslides on mountain roads' },
    months: [
      { m:'Jan', temp:15, rain:10, sun:7, tag:'peak',  desc:'Perfect, crisp tea garden mornings' },
      { m:'Feb', temp:17, rain:15, sun:7, tag:'peak',  desc:'Clear views, top hill stations' },
      { m:'Mar', temp:20, rain:35, sun:6, tag:'good',  desc:'Warming, still pleasant' },
      { m:'Apr', temp:21, rain:80, sun:5, tag:'good',  desc:'Pre-monsoon, Vishu festival' },
      { m:'May', temp:20, rain:150,sun:4, tag:'avoid', desc:'Monsoon approaching' },
      { m:'Jun', temp:18, rain:490,sun:1, tag:'avoid', desc:'Peak monsoon, closed viewpoints' },
      { m:'Jul', temp:18, rain:520,sun:1, tag:'avoid', desc:'Heaviest rain, dangerous roads' },
      { m:'Aug', temp:18, rain:400,sun:2, tag:'avoid', desc:'Still very heavy' },
      { m:'Sep', temp:18, rain:200,sun:3, tag:'peak',  desc:'Post-monsoon, lush green' },
      { m:'Oct', temp:17, rain:100,sun:5, tag:'peak',  desc:'Clearning skies, great views' },
      { m:'Nov', temp:16, rain:30, sun:7, tag:'peak',  desc:'Excellent, tea tasting season' },
      { m:'Dec', temp:14, rain:12, sun:8, tag:'peak',  desc:'Best month, clear cold mornings' },
    ],
    tips: ['Wake up at 5am for the best misty tea garden views', 'Eravikulam National Park has Nilgiri tahr sightings', 'Top Station viewpoint needs early morning for clarity', 'Try kada (farm) fresh tea and vellayappam'],
    events: [{ month: 'Sep-Oct', name: 'Neelakurinji Bloom', desc: 'Rare hillside flower blooms every 12 years (next: 2030)' }, { month: 'Dec', name: 'Munnar Tea Festival', desc: 'Estate tours, fresh plucking, tasting events' }],
  },
  leh: {
    name: 'Leh', region: 'Ladakh, India', emoji: '🏔️', climate: 'Cold Desert',
    image: 'https://images.pexels.com/photos/12064459/pexels-photo-12064459.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Land of high passes — Himalayan frontier',
    bestTime: { label: 'June – September', reason: 'Roads open, all passes accessible, Pangong Lake accessible, mild temperatures' },
    avoidTime: { label: 'December – March', reason: 'Sub-zero temperatures, most roads closed, very limited facilities' },
    months: [
      { m:'Jan', temp:-9, rain:10, sun:5, tag:'avoid', desc:'Extreme cold, frozen landscape' },
      { m:'Feb', temp:-6, rain:12, sun:6, tag:'avoid', desc:'Chadar Trek on frozen Zanskar' },
      { m:'Mar', temp:1,  rain:18, sun:7, tag:'avoid', desc:'Slowly warming, roads closed' },
      { m:'Apr', temp:8,  rain:14, sun:8, tag:'good',  desc:'Manali-Leh highway opening' },
      { m:'May', temp:13, rain:10, sun:8, tag:'good',  desc:'All passes opening, mild days' },
      { m:'Jun', temp:18, rain:8,  sun:9, tag:'peak',  desc:'Perfect, Pangong fully accessible' },
      { m:'Jul', temp:21, rain:20, sun:8, tag:'peak',  desc:'Warmest month, all regions open' },
      { m:'Aug', temp:20, rain:25, sun:8, tag:'peak',  desc:'Excellent, festivals happening' },
      { m:'Sep', temp:14, rain:15, sun:8, tag:'peak',  desc:'Clear skies, less crowded' },
      { m:'Oct', temp:6,  rain:8,  sun:7, tag:'good',  desc:'Last month before closure' },
      { m:'Nov', temp:-2, rain:8,  sun:5, tag:'avoid', desc:'Roads closing, cold setting in' },
      { m:'Dec', temp:-8, rain:8,  sun:4, tag:'avoid', desc:'Isolated, only locals' },
    ],
    tips: ['Spend 2 days acclimatizing before any activity', 'Inner Line Permits needed for Pangong, Nubra Valley', 'Carry cash — no ATMs beyond Leh', 'Try thukpa, momos and apricot jam'],
    events: [{ month: 'Sep', name: 'Ladakh Festival', desc: 'Monastery dances, archery, polo at Leh Palace' }, { month: 'Feb', name: 'Chadar Trek Season', desc: 'Walking on frozen Zanskar River' }],
  },
  goa: {
    name: 'Goa', region: 'India', emoji: '🏖️', climate: 'Tropical',
    image: 'https://images.pexels.com/photos/1450361/pexels-photo-1450361.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Sun, sand & vibrant coastal culture',
    bestTime: { label: 'October – March', reason: 'Cool dry weather, perfect beach days, festive Christmas & New Year season' },
    avoidTime: { label: 'June – September', reason: 'Heavy monsoon, rough seas, most beach shacks and resorts closed' },
    months: [
      { m:'Jan', temp:27, rain:2,  sun:9, tag:'peak',  desc:'Perfect, busy & festive' },
      { m:'Feb', temp:28, rain:1,  sun:9, tag:'peak',  desc:'Warm & sunny, Carnival time' },
      { m:'Mar', temp:31, rain:3,  sun:8, tag:'good',  desc:'Getting hotter, great deals' },
      { m:'Apr', temp:33, rain:8,  sun:8, tag:'good',  desc:'Hot & humid, fewer tourists' },
      { m:'May', temp:34, rain:45, sun:6, tag:'avoid', desc:'Pre-monsoon heat' },
      { m:'Jun', temp:30, rain:580,sun:2, tag:'avoid', desc:'Heavy monsoon, beaches close' },
      { m:'Jul', temp:29, rain:640,sun:1, tag:'avoid', desc:'Peak monsoon, very heavy rain' },
      { m:'Aug', temp:29, rain:430,sun:2, tag:'avoid', desc:'Monsoon, lush greenery' },
      { m:'Sep', temp:29, rain:220,sun:4, tag:'avoid', desc:'Tapering, not recommended' },
      { m:'Oct', temp:30, rain:50, sun:7, tag:'good',  desc:'Post-monsoon, fresh & less crowded' },
      { m:'Nov', temp:29, rain:20, sun:8, tag:'peak',  desc:'Season begins, great weather' },
      { m:'Dec', temp:28, rain:5,  sun:9, tag:'peak',  desc:'Christmas season, very popular' },
    ],
    tips: ['North Goa for nightlife, South Goa for peace', 'Book hotels 2–3 months ahead for Dec-Jan', 'Avoid renting scooters in monsoon season', 'Try local Goan fish curry & cashew feni'],
    events: [{ month: 'Dec-Jan', name: 'Sunburn Festival', desc: 'Asia\'s biggest EDM festival at Vagator' }, { month: 'Feb', name: 'Goa Carnival', desc: 'Colorful Portuguese heritage parade' }],
  },
  tokyo: {
    name: 'Tokyo', region: 'Japan', emoji: '🗼', climate: 'Humid Subtropical',
    image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Neon megacity meets ancient tradition',
    bestTime: { label: 'March–May & September–November', reason: 'Cherry blossoms in spring and autumn foliage — Tokyo\'s two most beautiful seasons' },
    avoidTime: { label: 'July – August', reason: 'Extremely hot and humid 35°C+, uncomfortable for walking, crowded with domestic tourists' },
    months: [
      { m:'Jan', temp:6,  rain:52, sun:6, tag:'good',  desc:'Cold, clear, Mt Fuji visible' },
      { m:'Feb', temp:8,  rain:56, sun:6, tag:'good',  desc:'Cold, plum blossoms begin' },
      { m:'Mar', temp:11, rain:118,sun:6, tag:'peak',  desc:'Cherry blossom season begins' },
      { m:'Apr', temp:17, rain:125,sun:6, tag:'peak',  desc:'Peak sakura, most beautiful' },
      { m:'May', temp:21, rain:138,sun:7, tag:'peak',  desc:'Pleasant, Golden Week' },
      { m:'Jun', temp:25, rain:168,sun:5, tag:'good',  desc:'Rainy season, hydrangeas' },
      { m:'Jul', temp:29, rain:154,sun:6, tag:'avoid', desc:'Very hot & humid, fireworks' },
      { m:'Aug', temp:31, rain:168,sun:6, tag:'avoid', desc:'Hottest month, Obon festival' },
      { m:'Sep', temp:27, rain:210,sun:5, tag:'good',  desc:'Typhoon season, cooling' },
      { m:'Oct', temp:20, rain:198,sun:5, tag:'peak',  desc:'Autumn begins, festivals' },
      { m:'Nov', temp:14, rain:93, sun:5, tag:'peak',  desc:'Peak autumn foliage, stunning' },
      { m:'Dec', temp:8,  rain:51, sun:5, tag:'good',  desc:'Cold, illumination events' },
    ],
    tips: ['Get a JR Pass for unlimited Shinkansen travel', 'Suica/Pasmo IC card for all Tokyo transit', 'Teamlab Planets: book online weeks ahead', 'Try authentic ramen at local shops, not chains'],
    events: [{ month: 'Mar-Apr', name: 'Hanami (Cherry Blossom)', desc: 'Picnics under sakura at Shinjuku Gyoen' }, { month: 'Jul', name: 'Sumida River Fireworks', desc: 'Tokyo\'s biggest fireworks festival' }],
  },
  serengeti: {
    name: 'Serengeti', region: 'Tanzania', emoji: '🦁', climate: 'Tropical Savanna',
    image: 'https://images.pexels.com/photos/28652229/pexels-photo-28652229.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Greatest wildlife migration on Earth',
    bestTime: { label: 'June – October', reason: 'Dry season, wildebeest calving in Feb, river crossings Jul-Sep — most dramatic wildlife viewing' },
    avoidTime: { label: 'April – May', reason: 'Heavy rains, muddy tracks impassable, many camps close' },
    months: [
      { m:'Jan', temp:28, rain:55, sun:7, tag:'good',  desc:'Calving season — newborn wildebeest' },
      { m:'Feb', temp:27, rain:40, sun:8, tag:'peak',  desc:'Calving peak, great predator action' },
      { m:'Mar', temp:27, rain:85, sun:6, tag:'good',  desc:'Long rains beginning' },
      { m:'Apr', temp:26, rain:170,sun:4, tag:'avoid', desc:'Heavy rains, camps close' },
      { m:'May', temp:25, rain:135,sun:4, tag:'avoid', desc:'Muddy, many areas inaccessible' },
      { m:'Jun', temp:24, rain:30, sun:7, tag:'peak',  desc:'Dry season, migration heading north' },
      { m:'Jul', temp:23, rain:14, sun:8, tag:'peak',  desc:'River crossings peak, dramatic!' },
      { m:'Aug', temp:24, rain:18, sun:8, tag:'peak',  desc:'Best wildlife concentration' },
      { m:'Sep', temp:25, rain:28, sun:8, tag:'peak',  desc:'Migration in northern Serengeti' },
      { m:'Oct', temp:26, rain:55, sun:7, tag:'good',  desc:'Migration heading south' },
      { m:'Nov', temp:26, rain:95, sun:6, tag:'good',  desc:'Short rains, green, photogenic' },
      { m:'Dec', temp:27, rain:80, sun:6, tag:'good',  desc:'Calving season approaches' },
    ],
    tips: ['Hire a private guide for best big cat sightings', 'Pack neutral-colored safari clothing only', 'Pre-book balloon safari — limited slots per day', 'Combine with Ngorongoro Crater for 2-week safari'],
    events: [{ month: 'Jul-Sep', name: 'Great Migration River Crossings', desc: 'Wildebeest crossing the Mara River — unmissable' }, { month: 'Feb', name: 'Calving Season', desc: 'Thousands of wildebeest born daily in Ndutu' }],
  },
  amalfi: {
    name: 'Amalfi Coast', region: 'Italy', emoji: '⛵', climate: 'Mediterranean',
    image: 'https://images.pexels.com/photos/358223/pexels-photo-358223.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Clifftop villages above turquoise waters',
    bestTime: { label: 'May–June & September–October', reason: 'Warm Mediterranean weather, fewer crowds than July-August, best for coastal hikes' },
    avoidTime: { label: 'November – March', reason: 'Many hotels and restaurants close, coastal roads can be stormy, limited ferries' },
    months: [
      { m:'Jan', temp:10, rain:100,sun:4, tag:'avoid', desc:'Off season, much closed' },
      { m:'Feb', temp:11, rain:90, sun:4, tag:'avoid', desc:'Quiet, some hiking' },
      { m:'Mar', temp:13, rain:80, sun:5, tag:'good',  desc:'Things reopening, wildflowers' },
      { m:'Apr', temp:16, rain:65, sun:7, tag:'good',  desc:'Warm, lemon trees in bloom' },
      { m:'May', temp:20, rain:40, sun:8, tag:'peak',  desc:'Perfect hiking weather' },
      { m:'Jun', temp:24, rain:22, sun:9, tag:'peak',  desc:'Warm, beaches opening' },
      { m:'Jul', temp:27, rain:15, sun:10,tag:'good',  desc:'Hot, very crowded, expensive' },
      { m:'Aug', temp:28, rain:18, sun:9, tag:'avoid', desc:'Busiest month, traffic chaos' },
      { m:'Sep', temp:25, rain:40, sun:8, tag:'peak',  desc:'Excellent, crowds reducing' },
      { m:'Oct', temp:20, rain:80, sun:6, tag:'peak',  desc:'Beautiful, quiet, great hiking' },
      { m:'Nov', temp:14, rain:105,sun:5, tag:'good',  desc:'Off-season, authentic feeling' },
      { m:'Dec', temp:11, rain:98, sun:4, tag:'avoid', desc:'Quiet, many closures' },
    ],
    tips: ['Drive the coastal road at dawn to avoid traffic', 'Hike the Path of the Gods (Sentiero degli Dei)', 'Ferries between towns are faster than driving', 'Try sfogliatella pastry and limoncello'],
    events: [{ month: 'Jun', name: 'Amalfi Historic Regatta', desc: 'Medieval boat race between maritime republics' }, { month: 'Aug', name: 'Ferragosto', desc: 'Italian national holiday, beaches packed' }],
  },
  reykjavik: {
    name: 'Reykjavik', region: 'Iceland', emoji: '🌌', climate: 'Subarctic',
    image: 'https://images.pexels.com/photos/1933316/pexels-photo-1933316.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Northern lights, geysers & midnight sun',
    bestTime: { label: 'June–August (midnight sun) & September–March (Northern Lights)', reason: 'Summer for 24h daylight and hiking, winter for aurora borealis hunting' },
    avoidTime: { label: 'No bad time!', reason: 'Iceland has something magical every month — it\'s a year-round destination' },
    months: [
      { m:'Jan', temp:2,  rain:76, sun:1, tag:'peak',  desc:'Best Northern Lights, dark nights' },
      { m:'Feb', temp:2,  rain:72, sun:2, tag:'peak',  desc:'Great aurora, fewer tourists' },
      { m:'Mar', temp:3,  rain:82, sun:4, tag:'good',  desc:'Shoulder season, decent lights' },
      { m:'Apr', temp:5,  rain:58, sun:7, tag:'good',  desc:'Puffins arriving, longer days' },
      { m:'May', temp:9,  rain:44, sun:10,tag:'good',  desc:'Flowers blooming, ring road' },
      { m:'Jun', temp:12, rain:50, sun:21,tag:'peak',  desc:'Midnight sun, never gets dark!' },
      { m:'Jul', temp:13, rain:52, sun:20,tag:'peak',  desc:'Warmest month, puffins, hiking' },
      { m:'Aug', temp:13, rain:62, sun:16,tag:'peak',  desc:'Last of summer, great hiking' },
      { m:'Sep', temp:10, rain:67, sun:10,tag:'peak',  desc:'Aurora returning, fewer crowds' },
      { m:'Oct', temp:6,  rain:86, sun:6, tag:'good',  desc:'Good aurora chance, colorful' },
      { m:'Nov', temp:3,  rain:78, sun:3, tag:'peak',  desc:'Aurora season peak, quiet' },
      { m:'Dec', temp:1,  rain:79, sun:1, tag:'peak',  desc:'Christmas, best aurora viewing' },
    ],
    tips: ['Aurora visibility needs clear skies & darkness — check forecasts', 'Blue Lagoon requires advance booking always', 'Rent a campervan to circle the Ring Road', 'Try skyr yogurt, lamb soup and fermented shark (if brave)'],
    events: [{ month: 'Jun', name: 'Secret Solstice Festival', desc: 'Music festival under the midnight sun' }, { month: 'Nov', name: 'Iceland Airwaves', desc: 'Reykjavik\'s acclaimed music festival' }],
  },
  amazon: {
    name: 'Amazon', region: 'Ecuador', emoji: '🌿', climate: 'Tropical Rainforest',
    image: 'https://images.pexels.com/photos/17025853/pexels-photo-17025853.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Earth\'s greatest biodiversity hotspot',
    bestTime: { label: 'June – November', reason: 'Low water season, better jungle trekking, easier wildlife spotting near riverbanks' },
    avoidTime: { label: 'March – May', reason: 'Heavy flooding, many jungle trails underwater, limited accessibility to remote areas' },
    months: [
      { m:'Jan', temp:27, rain:260,sun:4, tag:'good',  desc:'High water, canoe everywhere' },
      { m:'Feb', temp:27, rain:270,sun:4, tag:'good',  desc:'Very wet, best piranha fishing' },
      { m:'Mar', temp:26, rain:310,sun:3, tag:'avoid', desc:'Peak flooding, trails under water' },
      { m:'Apr', temp:26, rain:290,sun:3, tag:'avoid', desc:'Still flooded, limited access' },
      { m:'May', temp:26, rain:240,sun:4, tag:'avoid', desc:'Flooding tapering slowly' },
      { m:'Jun', temp:26, rain:180,sun:5, tag:'peak',  desc:'Waters receding, wildlife on banks' },
      { m:'Jul', temp:26, rain:150,sun:6, tag:'peak',  desc:'Dry season, best trekking' },
      { m:'Aug', temp:27, rain:140,sun:6, tag:'peak',  desc:'Good visibility, river lowest' },
      { m:'Sep', temp:27, rain:170,sun:5, tag:'peak',  desc:'Excellent wildlife, fewer tourists' },
      { m:'Oct', temp:27, rain:190,sun:5, tag:'good',  desc:'Rain increasing slightly' },
      { m:'Nov', temp:27, rain:210,sun:4, tag:'good',  desc:'Wet season beginning' },
      { m:'Dec', temp:27, rain:245,sun:4, tag:'good',  desc:'Heavy rain, canoe season' },
    ],
    tips: ['Yellow fever vaccination required', 'Rubber boots essential for jungle treks', 'Only visit with indigenous community consent', 'Night walks reveal completely different jungle ecosystem'],
    events: [{ month: 'Aug', name: 'Amazon Indigenous Games', desc: 'Traditional sports and cultural exchange' }, { month: 'Jun', name: 'Inti Raymi', desc: 'Amazonian sun festival celebrations' }],
  },
  delhi: {
    name: 'Delhi', region: 'India', emoji: '🕌', climate: 'Hot Semi-arid',
    image: 'https://images.pexels.com/photos/14496993/pexels-photo-14496993.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Capital of empires — history at every corner',
    bestTime: { label: 'October – March', reason: 'Pleasant temperatures for sightseeing, Diwali festivities, golden light on monuments' },
    avoidTime: { label: 'May – June', reason: 'Extreme heat up to 46°C, dust storms, air quality poor, uncomfortable for outdoor exploration' },
    months: [
      { m:'Jan', temp:14, rain:20, sun:7, tag:'peak',  desc:'Cool & foggy, Republic Day' },
      { m:'Feb', temp:18, rain:18, sun:8, tag:'peak',  desc:'Pleasant, Holi preparations' },
      { m:'Mar', temp:25, rain:12, sun:9, tag:'good',  desc:'Warming, Holi festival' },
      { m:'Apr', temp:33, rain:8,  sun:9, tag:'good',  desc:'Getting hot, early mornings good' },
      { m:'May', temp:39, rain:15, sun:9, tag:'avoid', desc:'Extreme heat, dust storms' },
      { m:'Jun', temp:40, rain:55, sun:7, tag:'avoid', desc:'Pre-monsoon heat & humidity' },
      { m:'Jul', temp:34, rain:200,sun:5, tag:'avoid', desc:'Monsoon, flooding possible' },
      { m:'Aug', temp:33, rain:230,sun:5, tag:'avoid', desc:'Heavy rain, Independence Day' },
      { m:'Sep', temp:32, rain:130,sun:6, tag:'good',  desc:'Monsoon ending, Navratri' },
      { m:'Oct', temp:27, rain:18, sun:8, tag:'peak',  desc:'Perfect, Diwali season' },
      { m:'Nov', temp:20, rain:6,  sun:7, tag:'peak',  desc:'Great weather, but smog risks' },
      { m:'Dec', temp:14, rain:10, sun:7, tag:'peak',  desc:'Cool, Christmas & New Year' },
    ],
    tips: ['Use Delhi Metro — avoids traffic completely', 'Smog can be bad Nov-Dec, carry N95 masks', 'Old Delhi food walk: Paranthe Wali Gali & Jama Masjid', 'Try chole bhature, butter chicken and pav bhaji'],
    events: [{ month: 'Oct-Nov', name: 'Diwali', desc: 'Festival of lights — Connaught Place illuminated' }, { month: 'Jan', name: 'Republic Day Parade', desc: 'Grand military parade on Kartavya Path' }],
  },
  thrissur: {
    name: 'Thrissur', region: 'Kerala, India', emoji: '🐘', climate: 'Tropical Wet',
    image: 'https://images.pexels.com/photos/32316805/pexels-photo-32316805.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Cultural capital of Kerala — elephants & festivals',
    bestTime: { label: 'November – April', reason: 'Dry season, Thrissur Pooram festival in April-May, pleasant for sightseeing' },
    avoidTime: { label: 'June – September', reason: 'Very heavy monsoon, some temple festivals postponed' },
    months: [
      { m:'Jan', temp:27, rain:12, sun:8, tag:'peak',  desc:'Perfect weather, festivals' },
      { m:'Feb', temp:29, rain:10, sun:8, tag:'peak',  desc:'Warm & clear, Shivarathri' },
      { m:'Mar', temp:31, rain:22, sun:7, tag:'good',  desc:'Pre-festival season, warm' },
      { m:'Apr', temp:32, rain:65, sun:6, tag:'peak',  desc:'Thrissur Pooram festival!' },
      { m:'May', temp:31, rain:130,sun:4, tag:'avoid', desc:'Pre-monsoon showers' },
      { m:'Jun', temp:28, rain:500,sun:2, tag:'avoid', desc:'Heavy monsoon' },
      { m:'Jul', temp:27, rain:560,sun:1, tag:'avoid', desc:'Peak rain' },
      { m:'Aug', temp:27, rain:420,sun:2, tag:'avoid', desc:'Still very wet' },
      { m:'Sep', temp:28, rain:220,sun:4, tag:'avoid', desc:'Onam, some rain' },
      { m:'Oct', temp:29, rain:190,sun:5, tag:'good',  desc:'NE monsoon, Onam festivities' },
      { m:'Nov', temp:28, rain:80, sun:7, tag:'peak',  desc:'Season begins' },
      { m:'Dec', temp:27, rain:18, sun:8, tag:'peak',  desc:'Excellent weather' },
    ],
    tips: ['Thrissur Pooram in April-May is a must-see', 'Kerala Kalamandalam is the top institute for classical arts', 'Try Kerala sadya (full banana leaf meal)', 'Attend a Kathakali performance in the evening'],
    events: [{ month: 'Apr-May', name: 'Thrissur Pooram', desc: 'World\'s biggest elephant pageant with fireworks' }, { month: 'Aug-Sep', name: 'Onam', desc: 'Harvest festival, snake boat races, feast' }],
  },
  shimla: {
    name: 'Shimla', region: 'Himachal Pradesh, India', emoji: '❄️', climate: 'Subtropical Highland',
    image: 'https://images.pexels.com/photos/30550230/pexels-photo-30550230.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Colonial hill station with snowy winters',
    bestTime: { label: 'March–June & October–November', reason: 'Pleasant weather for sightseeing; winter brings magical snow' },
    avoidTime: { label: 'July – September', reason: 'Heavy monsoon, landslide risk on mountain roads, frequent road closures' },
    months: [
      { m:'Jan', temp:2,  rain:65, sun:4, tag:'good',  desc:'Snow, Christmas magic' },
      { m:'Feb', temp:4,  rain:60, sun:5, tag:'good',  desc:'Heavy snow, skiing peak' },
      { m:'Mar', temp:10, rain:50, sun:6, tag:'peak',  desc:'Snow melting, flowers blooming' },
      { m:'Apr', temp:16, rain:38, sun:7, tag:'peak',  desc:'Pleasant, great sightseeing' },
      { m:'May', temp:20, rain:40, sun:7, tag:'peak',  desc:'Best weather, most popular' },
      { m:'Jun', temp:22, rain:60, sun:6, tag:'good',  desc:'Pre-monsoon, beautiful' },
      { m:'Jul', temp:19, rain:180,sun:3, tag:'avoid', desc:'Heavy rain, landslide risk' },
      { m:'Aug', temp:18, rain:200,sun:2, tag:'avoid', desc:'Wettest month, road closures' },
      { m:'Sep', temp:18, rain:100,sun:4, tag:'avoid', desc:'Monsoon tapering, misty' },
      { m:'Oct', temp:13, rain:20, sun:8, tag:'peak',  desc:'Clear skies, stunning views' },
      { m:'Nov', temp:7,  rain:25, sun:7, tag:'good',  desc:'First snowfall, quiet' },
      { m:'Dec', temp:3,  rain:55, sun:5, tag:'good',  desc:'Snowy, festive atmosphere' },
    ],
    tips: ['The Mall Road is best explored on foot', 'Book Kalka-Shimla toy train tickets in advance', 'Carry heavy woolens even in summer evenings', 'Try Siddu, Babru and local trout dishes'],
    events: [{ month: 'May', name: 'Summer Festival', desc: 'Cultural programs, folk dances on Ridge' }, { month: 'Jan', name: 'Ice Skating Carnival', desc: 'Asia\'s oldest natural ice skating rink' }],
  },
  jaipur: {
    name: 'Jaipur', region: 'Rajasthan, India', emoji: '🌸', climate: 'Hot Semi-arid',
    image: 'https://images.pexels.com/photos/29002477/pexels-photo-29002477.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'The Pink City — forts, palaces & bazaars',
    bestTime: { label: 'October – March', reason: 'Cool comfortable weather ideal for fort exploration, camel rides and street food walks' },
    avoidTime: { label: 'April – June', reason: 'Scorching heat 40-45°C, dust storms, outdoor exploration very uncomfortable' },
    months: [
      { m:'Jan', temp:15, rain:8,  sun:8, tag:'peak',  desc:'Cool, Literature Festival' },
      { m:'Feb', temp:20, rain:6,  sun:8, tag:'peak',  desc:'Warm, Jaipur Heritage Week' },
      { m:'Mar', temp:27, rain:4,  sun:9, tag:'good',  desc:'Warming, Holi festival' },
      { m:'Apr', temp:35, rain:3,  sun:9, tag:'good',  desc:'Hot, early morning only' },
      { m:'May', temp:41, rain:5,  sun:10,tag:'avoid', desc:'Extreme heat' },
      { m:'Jun', temp:40, rain:20, sun:8, tag:'avoid', desc:'Pre-monsoon heat & dust' },
      { m:'Jul', temp:33, rain:80, sun:5, tag:'avoid', desc:'Monsoon, rains' },
      { m:'Aug', temp:31, rain:90, sun:5, tag:'avoid', desc:'Rainy season' },
      { m:'Sep', temp:32, rain:40, sun:7, tag:'good',  desc:'Cooling, rain ending' },
      { m:'Oct', temp:28, rain:10, sun:9, tag:'peak',  desc:'Ideal, season begins' },
      { m:'Nov', temp:22, rain:3,  sun:9, tag:'peak',  desc:'Perfect, less crowded' },
      { m:'Dec', temp:15, rain:4,  sun:8, tag:'peak',  desc:'Cool & clear, NYE celebrations' },
    ],
    tips: ['Amber Fort elephant rides are controversial — take jeep instead', 'Johri Bazaar for gems, Bapu Bazaar for textiles', 'Book palace hotel (like Samode) for authentic experience', 'Try dal baati churma and laal maas'],
    events: [{ month: 'Jan', name: 'Jaipur Literature Festival', desc: 'World\'s largest free literary festival' }, { month: 'Jan', name: 'Jaipur Heritage Festival', desc: 'Polo, folk art, heritage walks' }],
  },
  kerala: {
    name: 'Kerala', region: 'India', emoji: '🌴', climate: 'Tropical Wet',
    image: 'https://images.pexels.com/photos/6544756/pexels-photo-6544756.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'God\'s Own Country — backwaters & spices',
    bestTime: { label: 'October – February', reason: 'Post-monsoon greenery, perfect weather for backwaters and beaches' },
    avoidTime: { label: 'June – August', reason: 'Heavy Southwest monsoon, flooding in low-lying areas' },
    months: [
      { m:'Jan', temp:28, rain:15, sun:8, tag:'peak',  desc:'Perfect weather' },
      { m:'Feb', temp:30, rain:12, sun:8, tag:'peak',  desc:'Warm & sunny' },
      { m:'Mar', temp:32, rain:25, sun:7, tag:'good',  desc:'Getting warm' },
      { m:'Apr', temp:33, rain:55, sun:6, tag:'good',  desc:'Pre-monsoon, Vishu' },
      { m:'May', temp:32, rain:120,sun:5, tag:'avoid', desc:'Heavy showers' },
      { m:'Jun', temp:28, rain:480,sun:2, tag:'avoid', desc:'Monsoon arrives' },
      { m:'Jul', temp:27, rain:520,sun:1, tag:'avoid', desc:'Peak monsoon' },
      { m:'Aug', temp:27, rain:380,sun:2, tag:'avoid', desc:'Onam preparations' },
      { m:'Sep', temp:28, rain:200,sun:4, tag:'good',  desc:'Onam festival' },
      { m:'Oct', temp:29, rain:180,sun:5, tag:'good',  desc:'NE monsoon, lush' },
      { m:'Nov', temp:28, rain:90, sun:6, tag:'peak',  desc:'Season begins' },
      { m:'Dec', temp:27, rain:20, sun:8, tag:'peak',  desc:'Christmas in Kerala' },
    ],
    tips: ['Book houseboat stays months in advance', 'Ayurvedic treatments in Kovalam or Varkala', 'Carry mosquito repellent for backwater trips', 'Try sadya on banana leaf'],
    events: [{ month: 'Aug-Sep', name: 'Onam', desc: 'Kerala harvest festival, snake boat races' }, { month: 'Jan', name: 'Thrissur Pooram', desc: 'Elephant procession & fireworks' }],
  },
  rajasthan: {
    name: 'Rajasthan', region: 'India', emoji: '🏰', climate: 'Arid',
    image: 'https://images.pexels.com/photos/36020918/pexels-photo-36020918.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Royal palaces, golden deserts & forts',
    bestTime: { label: 'October – March', reason: 'Cool and comfortable, perfect for desert safaris and fort exploration' },
    avoidTime: { label: 'May – July', reason: 'Scorching heat up to 48°C' },
    months: [
      { m:'Jan', temp:16, rain:8,  sun:8, tag:'peak',  desc:'Cool & pleasant' },
      { m:'Feb', temp:20, rain:6,  sun:8, tag:'peak',  desc:'Warm days, cool nights' },
      { m:'Mar', temp:27, rain:4,  sun:9, tag:'good',  desc:'Warming up' },
      { m:'Apr', temp:35, rain:3,  sun:9, tag:'good',  desc:'Hot, early mornings only' },
      { m:'May', temp:42, rain:5,  sun:10,tag:'avoid', desc:'Extreme heat' },
      { m:'Jun', temp:40, rain:20, sun:8, tag:'avoid', desc:'Heat & dust storms' },
      { m:'Jul', temp:33, rain:80, sun:5, tag:'avoid', desc:'Monsoon' },
      { m:'Aug', temp:31, rain:90, sun:5, tag:'avoid', desc:'Rainy season' },
      { m:'Sep', temp:32, rain:40, sun:7, tag:'good',  desc:'Rain ending' },
      { m:'Oct', temp:28, rain:10, sun:9, tag:'peak',  desc:'Ideal weather begins' },
      { m:'Nov', temp:22, rain:3,  sun:9, tag:'peak',  desc:'Pushkar Fair!' },
      { m:'Dec', temp:16, rain:4,  sun:8, tag:'peak',  desc:'Cool & clear' },
    ],
    tips: ['Carry a scarf for desert wind & sun', 'Book heritage haveli hotels', 'Bargain hard in bazaars', 'Try dal baati churma and laal maas'],
    events: [{ month: 'Nov', name: 'Pushkar Camel Fair', desc: 'World famous livestock & cultural festival' }, { month: 'Feb', name: 'Desert Festival Jaisalmer', desc: 'Folk music, camel polo' }],
  },
  nagaland: {
    name: 'Nagaland', region: 'Northeast India', emoji: '🎭', climate: 'Subtropical Highland',
    image: 'https://images.pexels.com/photos/34330917/pexels-photo-34330917.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Land of festivals & Naga warrior culture',
    bestTime: { label: 'October – April', reason: 'Hornbill Festival in December, pleasant trekking weather, tribal festivals' },
    avoidTime: { label: 'June – September', reason: 'Heavy monsoon, jungle trails impassable, many village roads cut off' },
    months: [
      { m:'Jan', temp:10, rain:18, sun:6, tag:'good',  desc:'Cold, clear, post-festival' },
      { m:'Feb', temp:13, rain:22, sun:7, tag:'good',  desc:'Warming, spring flowers' },
      { m:'Mar', temp:18, rain:42, sun:7, tag:'peak',  desc:'Cherry blossoms, trekking' },
      { m:'Apr', temp:22, rain:65, sun:6, tag:'peak',  desc:'Beautiful, Sekrenyi festival' },
      { m:'May', temp:24, rain:110,sun:5, tag:'good',  desc:'Pre-monsoon showers' },
      { m:'Jun', temp:24, rain:260,sun:3, tag:'avoid', desc:'Heavy monsoon' },
      { m:'Jul', temp:24, rain:290,sun:2, tag:'avoid', desc:'Peak rain' },
      { m:'Aug', temp:24, rain:270,sun:2, tag:'avoid', desc:'Still very wet' },
      { m:'Sep', temp:22, rain:180,sun:4, tag:'avoid', desc:'Rain tapering' },
      { m:'Oct', temp:19, rain:80, sun:6, tag:'peak',  desc:'Festival preparations' },
      { m:'Nov', temp:14, rain:25, sun:7, tag:'peak',  desc:'Pre-Hornbill, clear' },
      { m:'Dec', temp:10, rain:10, sun:7, tag:'peak',  desc:'Hornbill Festival!' },
    ],
    tips: ['Permits required for foreigners — apply 2 weeks ahead', 'Hornbill Festival first week of December is essential', 'Stay in tribal homestays for authentic experience', 'Try smoked pork with axone (fermented soybean)'],
    events: [{ month: 'Dec', name: 'Hornbill Festival', desc: 'All 16 Naga tribes perform together — incredible' }, { month: 'Feb', name: 'Sekrenyi Festival', desc: 'Angami Naga purification and thanksgiving' }],
  },
  mumbai: {
    name: 'Mumbai', region: 'Maharashtra, India', emoji: '🌊', climate: 'Tropical',
    image: 'https://images.pexels.com/photos/35709783/pexels-photo-35709783.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'City of dreams on the Arabian Sea',
    bestTime: { label: 'November – February', reason: 'Cool dry weather, excellent for the Gateway of India, Bollywood tours and coastal drives' },
    avoidTime: { label: 'June – September', reason: 'Extremely heavy monsoon, flooding in low areas, waterlogged streets' },
    months: [
      { m:'Jan', temp:25, rain:0,  sun:9, tag:'peak',  desc:'Perfect, cool & breezy' },
      { m:'Feb', temp:27, rain:1,  sun:9, tag:'peak',  desc:'Warm, Kala Ghoda Festival' },
      { m:'Mar', temp:30, rain:1,  sun:9, tag:'good',  desc:'Warming, pleasant evenings' },
      { m:'Apr', temp:33, rain:2,  sun:8, tag:'good',  desc:'Hot & humid starting' },
      { m:'May', temp:33, rain:18, sun:7, tag:'avoid', desc:'Very humid, pre-monsoon' },
      { m:'Jun', temp:30, rain:480,sun:2, tag:'avoid', desc:'Monsoon arrives, flooding' },
      { m:'Jul', temp:28, rain:660,sun:1, tag:'avoid', desc:'Heaviest rain, waterlogging' },
      { m:'Aug', temp:28, rain:420,sun:2, tag:'avoid', desc:'Still very heavy' },
      { m:'Sep', temp:28, rain:270,sun:3, tag:'avoid', desc:'Tapering, Ganesh Chaturthi!' },
      { m:'Oct', temp:30, rain:64, sun:6, tag:'good',  desc:'Post-monsoon, Diwali' },
      { m:'Nov', temp:29, rain:12, sun:8, tag:'peak',  desc:'Season begins, great weather' },
      { m:'Dec', temp:26, rain:2,  sun:9, tag:'peak',  desc:'Best month, NYE on Marine Drive' },
    ],
    tips: ['Use local trains (Central/Western line) for fastest transit', 'Marine Drive at sunset is a must', 'Chhatrapati Shivaji Terminus: stunning architecture', 'Try vada pav, pav bhaji and bombay sandwich'],
    events: [{ month: 'Sep', name: 'Ganesh Chaturthi', desc: 'Biggest festival — 11 days of processions and immersions' }, { month: 'Feb', name: 'Kala Ghoda Arts Festival', desc: 'Mumbai\'s premier arts & culture festival' }],
  },
  paris: {
    name: 'Paris', region: 'France', emoji: '🗼', climate: 'Oceanic',
    image: 'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'City of Light — art, romance & cuisine',
    bestTime: { label: 'April–June & September–October', reason: 'Mild temperatures, blooming gardens in spring, fewer crowds in autumn' },
    avoidTime: { label: 'July – August', reason: 'Most crowded and expensive, many Parisians leave, some restaurants closed in August' },
    months: [
      { m:'Jan', temp:6,  rain:50, sun:3, tag:'good',  desc:'Cold, quiet, museums uncrowded' },
      { m:'Feb', temp:7,  rain:44, sun:4, tag:'good',  desc:'Still cold, Valentine\'s in Paris' },
      { m:'Mar', temp:10, rain:48, sun:5, tag:'good',  desc:'Warming, fashion week' },
      { m:'Apr', temp:14, rain:52, sun:6, tag:'peak',  desc:'Blooming gardens, beautiful' },
      { m:'May', temp:17, rain:65, sun:7, tag:'peak',  desc:'Perfect weather, French Open' },
      { m:'Jun', temp:21, rain:54, sun:7, tag:'peak',  desc:'Long days, terraces full' },
      { m:'Jul', temp:24, rain:63, sun:7, tag:'avoid', desc:'Very crowded, Bastille Day' },
      { m:'Aug', temp:24, rain:43, sun:7, tag:'avoid', desc:'Tourists everywhere, locals gone' },
      { m:'Sep', temp:20, rain:54, sun:6, tag:'peak',  desc:'Excellent, Fashion Week' },
      { m:'Oct', temp:15, rain:60, sun:5, tag:'peak',  desc:'Autumn colours, quieter' },
      { m:'Nov', temp:9,  rain:51, sun:3, tag:'good',  desc:'Quiet, Christmas markets start' },
      { m:'Dec', temp:6,  rain:50, sun:2, tag:'good',  desc:'Illuminations, festive magic' },
    ],
    tips: ['Buy Paris Museum Pass to skip queues', 'Visit Louvre on Friday evenings (open late, less crowded)', 'Arrondissements 1-4 for culture, 9-11 for nightlife', 'Try steak frites, croissants and escargot'],
    events: [{ month: 'Jul', name: 'Bastille Day', desc: 'Fireworks at Eiffel Tower, military parade' }, { month: 'May-Jun', name: 'French Open (Roland Garros)', desc: 'World\'s most prestigious clay tennis slam' }],
  },
  ubud: {
    name: 'Ubud', region: 'Bali, Indonesia', emoji: '🌾', climate: 'Tropical Rainforest',
    image: 'https://images.pexels.com/photos/18772367/pexels-photo-18772367.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Rice terraces, temples & Balinese arts',
    bestTime: { label: 'April–October', reason: 'Dry season, rice terraces lush, clear skies for Tegallalang walks and jungle treks' },
    avoidTime: { label: 'January – February', reason: 'Heavy afternoon rains, Monkey Forest trails slippery, some outdoor activities limited' },
    months: [
      { m:'Jan', temp:27, rain:210,sun:5, tag:'avoid', desc:'Wet season, afternoon downpours' },
      { m:'Feb', temp:27, rain:185,sun:5, tag:'avoid', desc:'Still rainy' },
      { m:'Mar', temp:28, rain:115,sun:6, tag:'good',  desc:'Rain decreasing' },
      { m:'Apr', temp:29, rain:55, sun:8, tag:'peak',  desc:'Dry season, rice terraces green' },
      { m:'May', temp:28, rain:25, sun:9, tag:'peak',  desc:'Best weather, vibrant' },
      { m:'Jun', temp:26, rain:15, sun:9, tag:'peak',  desc:'Cool & dry, perfect' },
      { m:'Jul', temp:26, rain:10, sun:9, tag:'peak',  desc:'Peak season, best weather' },
      { m:'Aug', temp:26, rain:12, sun:9, tag:'peak',  desc:'Excellent, Galungan festival' },
      { m:'Sep', temp:27, rain:18, sun:8, tag:'peak',  desc:'Still dry, fewer tourists' },
      { m:'Oct', temp:28, rain:50, sun:7, tag:'good',  desc:'Some showers returning' },
      { m:'Nov', temp:28, rain:100,sun:6, tag:'good',  desc:'Lush, wet season approaching' },
      { m:'Dec', temp:27, rain:185,sun:5, tag:'avoid', desc:'Wet season, rainy afternoons' },
    ],
    tips: ['Tegallalang Rice Terraces: visit at 7am before crowds', 'Hire a driver for temple hopping (safer than scooter)', 'Balinese cooking class is worth doing', 'Try babi guling and nasi campur'],
    events: [{ month: 'Aug', name: 'Galungan Festival', desc: 'Ancestors visit earth — decorated streets, temple offerings' }, { month: 'Mar', name: 'Nyepi', desc: 'Day of Silence — entire island goes dark and quiet' }],
  },
  marrakech: {
    name: 'Marrakech', region: 'Morocco', emoji: '🕌', climate: 'Hot Semi-arid',
    image: 'https://images.pexels.com/photos/22711558/pexels-photo-22711558.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Red city — souks, riads & Saharan gateway',
    bestTime: { label: 'March–May & September–November', reason: 'Moderate temperatures, perfect for medina walks and desert excursions' },
    avoidTime: { label: 'July – August', reason: 'Extreme heat 40°C+, many locals leave the city, uncomfortable for medina exploration' },
    months: [
      { m:'Jan', temp:13, rain:28, sun:7, tag:'good',  desc:'Cool, quiet, cheap' },
      { m:'Feb', temp:15, rain:30, sun:7, tag:'good',  desc:'Warming, almond blossoms' },
      { m:'Mar', temp:19, rain:32, sun:8, tag:'peak',  desc:'Perfect, rose valley blooms' },
      { m:'Apr', temp:22, rain:28, sun:8, tag:'peak',  desc:'Excellent, rose harvest' },
      { m:'May', temp:27, rain:18, sun:9, tag:'peak',  desc:'Warm, pre-crowd' },
      { m:'Jun', temp:32, rain:8,  sun:10,tag:'good',  desc:'Hot, dry, atmospheric nights' },
      { m:'Jul', temp:37, rain:2,  sun:11,tag:'avoid', desc:'Very hot, exhausting' },
      { m:'Aug', temp:37, rain:2,  sun:11,tag:'avoid', desc:'Hottest, locals leave' },
      { m:'Sep', temp:32, rain:8,  sun:9, tag:'peak',  desc:'Cooling, dates harvesting' },
      { m:'Oct', temp:25, rain:22, sun:8, tag:'peak',  desc:'Perfect, Gnaoua vibes' },
      { m:'Nov', temp:19, rain:32, sun:7, tag:'good',  desc:'Cool, quiet, authentic' },
      { m:'Dec', temp:14, rain:32, sun:6, tag:'good',  desc:'Cold nights, cheap, peaceful' },
    ],
    tips: ['Hire a licensed guide for first medina visit', 'Djemaa el-Fna: best after sunset with food stalls', 'Bargain expected at souks — start at 30% of asking price', 'Try pastilla (pigeon pie) and harira soup'],
    events: [{ month: 'Jun', name: 'Gnaoua World Music Festival', desc: 'Essaouira — spiritual blues music festival' }, { month: 'Apr-May', name: 'Rose Festival, Kelaa M\'gouna', desc: 'Rose valley harvest festival near Atlas' }],
  },
  patagonia: {
    name: 'Patagonia', region: 'Chile', emoji: '🏔️', climate: 'Subpolar Oceanic',
    image: 'https://images.pexels.com/photos/27377084/pexels-photo-27377084.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Torres del Paine — end of the world trekking',
    bestTime: { label: 'November – March', reason: 'Southern hemisphere summer, all trails open, 18+ hours daylight, condors active' },
    avoidTime: { label: 'May – August', reason: 'Southern hemisphere winter, trails icy, many refugios closed, very limited access' },
    months: [
      { m:'Jan', temp:14, rain:55, sun:8, tag:'peak',  desc:'Peak summer, all trails open' },
      { m:'Feb', temp:13, rain:48, sun:8, tag:'peak',  desc:'Excellent, wind calming' },
      { m:'Mar', temp:10, rain:58, sun:7, tag:'peak',  desc:'Autumn colours beginning' },
      { m:'Apr', temp:7,  rain:65, sun:5, tag:'good',  desc:'Colourful but cooling' },
      { m:'May', temp:4,  rain:72, sun:4, tag:'avoid', desc:'Winter approaching, cold' },
      { m:'Jun', temp:2,  rain:65, sun:3, tag:'avoid', desc:'Winter, trails icy' },
      { m:'Jul', temp:1,  rain:68, sun:3, tag:'avoid', desc:'Deep winter, closed' },
      { m:'Aug', temp:2,  rain:58, sun:4, tag:'avoid', desc:'Still cold & windy' },
      { m:'Sep', temp:5,  rain:52, sun:5, tag:'good',  desc:'Spring arriving, reopening' },
      { m:'Oct', temp:8,  rain:58, sun:6, tag:'good',  desc:'Things opening, windy' },
      { m:'Nov', temp:11, rain:52, sun:7, tag:'peak',  desc:'Season opens, beautiful' },
      { m:'Dec', temp:13, rain:54, sun:8, tag:'peak',  desc:'Long days, full season' },
    ],
    tips: ['Wind is extreme — wear windproof layers at all times', 'Book EcoCamp or MiradoresLodge months ahead', 'W Circuit takes 4–5 days, O Circuit takes 8–10', 'Carry cash — limited ATMs in Puerto Natales'],
    events: [{ month: 'Nov-Mar', name: 'Trekking Season', desc: 'W and O Circuit fully open, refugios staffed' }, { month: 'Feb', name: 'Punta Arenas Carnival', desc: 'Southern-most carnival in the world' }],
  },
  cairo: {
    name: 'Cairo', region: 'Egypt', emoji: '🏺', climate: 'Hot Desert',
    image: 'https://images.pexels.com/photos/18934672/pexels-photo-18934672.jpeg?auto=compress&cs=tinysrgb&w=1200',
    tagline: 'Pyramids, pharaohs & 5,000 years of history',
    bestTime: { label: 'October – April', reason: 'Comfortable temperatures for pyramids and outdoor sites, Luxor best Dec-Feb' },
    avoidTime: { label: 'June – August', reason: 'Scorching 40°C+ heat, outdoor sites exhausting, sandstorms possible' },
    months: [
      { m:'Jan', temp:14, rain:5,  sun:8, tag:'peak',  desc:'Cool, perfect pyramids' },
      { m:'Feb', temp:16, rain:3,  sun:8, tag:'peak',  desc:'Pleasant, Luxor ideal' },
      { m:'Mar', temp:20, rain:3,  sun:8, tag:'good',  desc:'Warming, Khamaseen winds' },
      { m:'Apr', temp:25, rain:2,  sun:9, tag:'good',  desc:'Warm, Ramadan possible' },
      { m:'May', temp:31, rain:1,  sun:10,tag:'avoid', desc:'Getting very hot' },
      { m:'Jun', temp:34, rain:0,  sun:11,tag:'avoid', desc:'Very hot, sunrise sites only' },
      { m:'Jul', temp:36, rain:0,  sun:11,tag:'avoid', desc:'Hottest, avoid outdoor' },
      { m:'Aug', temp:35, rain:0,  sun:11,tag:'avoid', desc:'Extreme heat' },
      { m:'Sep', temp:32, rain:0,  sun:10,tag:'avoid', desc:'Cooling slowly' },
      { m:'Oct', temp:26, rain:1,  sun:9, tag:'peak',  desc:'Comfortable, ideal' },
      { m:'Nov', temp:20, rain:2,  sun:8, tag:'peak',  desc:'Excellent, Nile cruise' },
      { m:'Dec', temp:15, rain:4,  sun:8, tag:'peak',  desc:'Best month, cool & clear' },
    ],
    tips: ['Pyramids at 6am — beat the crowds and heat', 'Hire a licensed guide inside Valley of the Kings', 'Felucca sunset cruise from Luxor is magical', 'Try koshari, ful medames and om ali dessert'],
    events: [{ month: 'Oct', name: 'Abu Simbel Sun Festival', desc: 'Sun illuminates inner sanctum twice yearly' }, { month: 'Apr', name: 'Sham el-Nessim', desc: 'Ancient spring festival, picnics by the Nile' }],
  },
};

const TAG_META = {
  peak:  { label: 'Best Time', color: '#4A8A4A', bg: '#EDF4ED' },
  good:  { label: 'Good',      color: '#C9A96E', bg: '#FDF6EC' },
  avoid: { label: 'Avoid',     color: '#AA6A6A', bg: '#F8EDEC' },
};

// ── Helper: normalize city name to key ────────────────────────
function cityToKey(city) {
  if (!city) return null;
  const normalized = city.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z-]/g, '');
  // Direct match
  if (DESTINATIONS[normalized]) return normalized;
  // Partial match
  const keys = Object.keys(DESTINATIONS);
  return keys.find(k => normalized.includes(k) || k.includes(normalized)) || null;
}

export default function WeatherGuide() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selected, setSelected] = useState(null);
  const [activeMonth, setActiveMonth] = useState(null);
  const [metric, setMetric] = useState('temp');

  // Auto-select from URL param (passed from ListingDetail)
  useEffect(() => {
    const cityParam = searchParams.get('city');
    if (cityParam) {
      const key = cityToKey(cityParam);
      if (key) setSelected(key);
    }
  }, [searchParams]);

  const dest = selected ? DESTINATIONS[selected] : null;
  const currentMonth = new Date().getMonth();

  // Group destinations for display
  const indiaDestinations = Object.entries(DESTINATIONS).filter(([, d]) =>
    d.region.includes('India') || d.region === 'South Asia'
  );
  const intlDestinations = Object.entries(DESTINATIONS).filter(([, d]) =>
    !d.region.includes('India') && d.region !== 'South Asia'
  );
// Keep EVERYTHING above the return() unchanged
// Only replace return ( ... ) with this:

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', paddingTop: '64px' }}>

      {/* ── GLASS PAGE HEADER ── */}
      <div style={{ background: 'rgba(0,0,0,0)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '4rem 4rem 3rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,169,110,0.08) 0%, transparent 70%)' }} />
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '12px' }}>Smart Tool</p>
            <h1 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: 'clamp(2rem, 4vw, 3.5rem)', color: '#FFFFFF', marginBottom: '12px', lineHeight: 1.1 }}>
              Weather & Best<br /><em style={{ fontStyle: 'italic', color: '#E8D5B0' }}>Time to Visit</em>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '15px', maxWidth: '480px', margin: 0 }}>
              Month-by-month weather guide for all Odyssey destinations. Know before you go.
            </p>
          </motion.div>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem' }}>

        {/* ── DESTINATION PICKER ── */}
        <div style={{ marginBottom: '2.5rem' }}>
          <p style={{ fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '12px' }}>
            🇮🇳 India
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
            {indiaDestinations.map(([key, d], i) => (
              <motion.button key={key}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}
                whileTap={{ scale: 0.96 }}
                onClick={() => { setSelected(key); setActiveMonth(null); }}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '14px', background: selected === key ? 'rgba(201,169,110,0.2)' : 'rgba(255,255,255,0.07)', border: `1.5px solid ${selected === key ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.12)'}`, backdropFilter: 'blur(12px)', cursor: 'pointer', transition: 'all 0.2s' }}>
                <span style={{ fontSize: '1.1rem' }}>{d.emoji}</span>
                <span style={{ fontSize: '13px', fontWeight: '600', color: selected === key ? '#C9A96E' : 'rgba(255,255,255,0.75)', fontFamily: 'DM Sans, sans-serif' }}>{d.name}</span>
              </motion.button>
            ))}
          </div>

          <p style={{ fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '12px' }}>
            🌍 International
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {intlDestinations.map(([key, d], i) => (
              <motion.button key={key}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}
                whileTap={{ scale: 0.96 }}
                onClick={() => { setSelected(key); setActiveMonth(null); }}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '14px', background: selected === key ? 'rgba(201,169,110,0.2)' : 'rgba(255,255,255,0.07)', border: `1.5px solid ${selected === key ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.12)'}`, backdropFilter: 'blur(12px)', cursor: 'pointer', transition: 'all 0.2s' }}>
                <span style={{ fontSize: '1.1rem' }}>{d.emoji}</span>
                <span style={{ fontSize: '13px', fontWeight: '600', color: selected === key ? '#C9A96E' : 'rgba(255,255,255,0.75)', fontFamily: 'DM Sans, sans-serif' }}>{d.name}</span>
              </motion.button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!dest ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ textAlign: 'center', padding: '4rem', background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.10)', borderRadius: '24px' }}>
              <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🌍</div>
              <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '1.5rem', color: '#FFFFFF', marginBottom: '8px' }}>Select a destination above</h3>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px' }}>Get month-by-month weather, best time to visit, & insider tips</p>
            </motion.div>
          ) : (
            <motion.div key={selected}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>

              {/* Hero Banner — unchanged, already has dark overlay */}
              <div style={{ height: '280px', borderRadius: '24px', overflow: 'hidden', position: 'relative', marginBottom: '2rem', boxShadow: '0 8px 40px rgba(0,0,0,0.5)' }}>
                <img src={dest.image} alt={dest.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.75), rgba(0,0,0,0.2))' }} />
                <div style={{ position: 'absolute', bottom: '28px', left: '28px' }}>
                  <h2 style={{ fontFamily: 'Syne, serif', fontWeight: '400', fontSize: '2.5rem', color: '#FFFFFF', marginBottom: '6px' }}>{dest.emoji} {dest.name}</h2>
                  <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '14px', marginBottom: '8px' }}>{dest.region} · {dest.climate} Climate</p>
                  <p style={{ color: '#E8D5B0', fontSize: '15px', fontStyle: 'italic' }}>{dest.tagline}</p>
                </div>
                <div style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '14px', padding: '10px 16px', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: '10px', color: 'rgba(255,255,255,0.6)', letterSpacing: '1px', textTransform: 'uppercase' }}>This month</p>
                  <p style={{ margin: '4px 0 0', fontSize: '16px', fontWeight: '700', color: '#FFFFFF' }}>{dest.months[currentMonth].m}</p>
                  <span style={{ display: 'inline-block', fontSize: '10px', fontWeight: '600', padding: '2px 8px', borderRadius: '100px', marginTop: '4px', background: TAG_META[dest.months[currentMonth].tag].bg, color: TAG_META[dest.months[currentMonth].tag].color }}>
                    {TAG_META[dest.months[currentMonth].tag].label}
                  </span>
                </div>
              </div>

              {/* Best / Avoid — glass versions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '2rem' }}>
                <motion.div whileHover={{ y: -2 }} style={{ background: 'rgba(106,154,106,0.12)', border: '1px solid rgba(106,154,106,0.25)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderRadius: '20px', padding: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <span style={{ fontSize: '1.5rem' }}></span>
                    <span style={{ fontSize: '11px', fontWeight: '700', color: '#8BCF8B', textTransform: 'uppercase', letterSpacing: '1px' }}>Best Time to Visit</span>
                  </div>
                  <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.2rem', color: '#FFFFFF', marginBottom: '8px' }}>{dest.bestTime.label}</h3>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{dest.bestTime.reason}</p>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} style={{ background: 'rgba(170,106,106,0.12)', border: '1px solid rgba(170,106,106,0.25)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderRadius: '20px', padding: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <span style={{ fontSize: '1.5rem' }}>⚠️</span>
                    <span style={{ fontSize: '11px', fontWeight: '700', color: '#D09090', textTransform: 'uppercase', letterSpacing: '1px' }}>Try to Avoid</span>
                  </div>
                  <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.2rem', color: '#FFFFFF', marginBottom: '8px' }}>{dest.avoidTime.label}</h3>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{dest.avoidTime.reason}</p>
                </motion.div>
              </div>

              {/* Month Chart — glass */}
              <div style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.10)', borderRadius: '24px', padding: '28px', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '10px' }}>
                  <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.2rem', color: '#FFFFFF', margin: 0 }}>Month-by-Month Guide</h3>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {[{ key: 'temp', label: '🌡️ Temp' }, { key: 'rain', label: '🌧️ Rain' }, { key: 'sun', label: '☀️ Sun' }].map(m => (
                      <motion.button key={m.key} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                        onClick={() => setMetric(m.key)}
                        style={{ padding: '6px 14px', borderRadius: '100px', border: 'none', background: metric === m.key ? '#C9A96E' : 'rgba(255,255,255,0.08)', color: metric === m.key ? '#2C2C2C' : 'rgba(255,255,255,0.55)', cursor: 'pointer', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', fontWeight: metric === m.key ? '700' : '400', transition: 'all 0.2s' }}>
                        {m.label}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Bar chart */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '6px', alignItems: 'end', height: '140px', marginBottom: '12px' }}>
                  {dest.months.map((m, i) => {
                    const maxVal = metric === 'temp' ? 45 : metric === 'rain' ? 700 : 24;
                    const val = Math.abs(m[metric]);
                    const pct = Math.max(8, (val / maxVal) * 100);
                    const tag = TAG_META[m.tag];
                    const isActive = activeMonth === i;
                    const isCurrent = currentMonth === i;
                    return (
                      <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', cursor: 'pointer' }}
                        onClick={() => setActiveMonth(isActive ? null : i)}>
                        <motion.div
                          initial={{ height: 0 }} animate={{ height: `${pct}%` }}
                          transition={{ delay: i * 0.04, duration: 0.5 }}
                          whileHover={{ scale: 1.05 }}
                          style={{ width: '100%', borderRadius: '6px 6px 0 0', background: isActive ? tag.color : isCurrent ? '#C9A96E' : `${tag.color}40`, border: `1.5px solid ${isActive || isCurrent ? tag.color : 'transparent'}`, position: 'relative' }}>
                          {isCurrent && !isActive && (
                            <div style={{ position: 'absolute', top: '-8px', left: '50%', transform: 'translateX(-50%)', width: '6px', height: '6px', borderRadius: '50%', background: '#C9A96E' }} />
                          )}
                        </motion.div>
                      </div>
                    );
                  })}
                </div>

                {/* Month labels */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '6px' }}>
                  {dest.months.map((m, i) => (
                    <div key={i} style={{ textAlign: 'center' }}>
                      <p style={{ margin: 0, fontSize: '11px', color: currentMonth === i ? '#C9A96E' : 'rgba(255,255,255,0.4)', fontWeight: currentMonth === i ? '700' : '400' }}>{m.m}</p>
                      <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'rgba(255,255,255,0.7)', fontWeight: '600' }}>
                        {metric === 'temp' ? `${m.temp}°` : metric === 'rain' ? `${m.rain}mm` : `${m.sun}h`}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Active month detail */}
                <AnimatePresence>
                  {activeMonth !== null && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ marginTop: '16px', overflow: 'hidden' }}>
                      <div style={{ background: `${TAG_META[dest.months[activeMonth].tag].color}18`, border: `1px solid ${TAG_META[dest.months[activeMonth].tag].color}40`, backdropFilter: 'blur(12px)', borderRadius: '14px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ fontSize: '2rem' }}>
                          {dest.months[activeMonth].tag === 'peak' ? '🌟' : dest.months[activeMonth].tag === 'good' ? '👍' : '⚠️'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                            <h4 style={{ margin: 0, fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF' }}>{dest.months[activeMonth].m}</h4>
                            <span style={{ fontSize: '11px', fontWeight: '600', padding: '2px 10px', borderRadius: '100px', background: 'rgba(255,255,255,0.1)', color: TAG_META[dest.months[activeMonth].tag].color }}>
                              {TAG_META[dest.months[activeMonth].tag].label}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.65)' }}>{dest.months[activeMonth].desc}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '16px', flexShrink: 0 }}>
                          {[{ label: 'Temp', val: `${dest.months[activeMonth].temp}°C` }, { label: 'Rain', val: `${dest.months[activeMonth].rain}mm` }, { label: 'Sun', val: `${dest.months[activeMonth].sun}h/day` }].map((s, i) => (
                            <div key={i} style={{ textAlign: 'center' }}>
                              <p style={{ margin: 0, fontSize: '10px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>{s.label}</p>
                              <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#FFFFFF', fontFamily: 'Syne, sans-serif' }}>{s.val}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Legend */}
                <div style={{ display: 'flex', gap: '16px', marginTop: '16px', flexWrap: 'wrap' }}>
                  {Object.entries(TAG_META).map(([key, meta]) => (
                    <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: meta.color }} />
                      <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>{meta.label}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#C9A96E' }} />
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>Current month</span>
                  </div>
                </div>
              </div>

              {/* Events + Tips — glass */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
             
               
                <div style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '28px' }}>
                  <h3 style={{ fontFamily: 'Syne, serif', fontWeight: '500', fontSize: '1.1rem', color: '#FFFFFF', marginBottom: '20px' }}>💡 Insider Tips</h3>
                  {dest.tips.map((tip, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                      style={{ display: 'flex', gap: '12px', marginBottom: i < dest.tips.length - 1 ? '14px' : 0 }}>
                      <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#C9A96E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', color: '#2C2C2C', flexShrink: 0, marginTop: '1px' }}>
                        {i + 1}
                      </div>
                      <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.7)', lineHeight: '1.6' }}>{tip}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}