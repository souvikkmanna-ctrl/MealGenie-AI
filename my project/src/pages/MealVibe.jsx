import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  ShoppingBag,
  Heart,
  Search,
  ExternalLink,
  Play,
  Flame,
  Music2,
  Disc3,
  Radio
} from 'lucide-react';

const INDIAN_VIBES = [
  {
    id: 'arijit-romantic',
    name: 'Arijit Singh Romantic Hits',
    singer: 'Arijit Singh',
    emoji: '🌹',
    color: '#ec4899',
    gradient: 'linear-gradient(135deg, #4a0020 0%, #1a000a 60%, #0a0004 100%)',
    mood: 'Heartfelt acoustic romantic melodies for candlelight dinners',
    spotifyPlaylistId: '37i9dQZF1DX4WYpdgoIcn6', // This Is Arijit Singh
    songs: [
      {
        id: 'as1',
        title: 'Kesariya',
        movie: 'Brahmastra',
        artist: 'Arijit Singh, Pritam',
        duration: '4:28',
        emoji: '🧡',
        spotifyUrl: 'https://open.spotify.com/search/Kesariya%20Arijit%20Singh',
        tag: 'Trending Romantic'
      },
      {
        id: 'as2',
        title: 'Tum Hi Ho',
        movie: 'Aashiqui 2',
        artist: 'Arijit Singh, Mithoon',
        duration: '4:22',
        emoji: '🌧️',
        spotifyUrl: 'https://open.spotify.com/search/Tum%20Hi%20Ho%20Arijit%20Singh',
        tag: 'All Time Classic'
      },
      {
        id: 'as3',
        title: 'Channa Mereya',
        movie: 'Ae Dil Hai Mushkil',
        artist: 'Arijit Singh, Pritam',
        duration: '4:49',
        emoji: '🥀',
        spotifyUrl: 'https://open.spotify.com/search/Channa%20Mereya%20Arijit%20Singh',
        tag: 'Soulful Sad'
      },
      {
        id: 'as4',
        title: 'Apna Bana Le',
        movie: 'Bhediya',
        artist: 'Arijit Singh, Sachin-Jigar',
        duration: '3:50',
        emoji: '💫',
        spotifyUrl: 'https://open.spotify.com/search/Apna%20Bana%20Le%20Arijit%20Singh',
        tag: 'Love Anthem'
      }
    ],
    foods: [
      { name: 'Shahi Butter Chicken & Garlic Naan', emoji: '🍛', price: 299, desc: 'Rich velvety tomato cashew gravy with piping hot butter naan' },
      { name: 'Mutton Dum Biryani + Burani Raita', emoji: '🍚', price: 349, desc: 'Slow cooked aromatic basmati rice infused with saffron & tender meat' },
      { name: 'Sizzling Chocolate Brownie', emoji: '🍫', price: 149, desc: 'Warm fudgy walnut brownie topped with Belgian vanilla bean ice cream' }
    ]
  },
  {
    id: 'punjabi-party',
    name: 'Diljit & AP Dhillon Party Beats',
    singer: 'Diljit Dosanjh & AP Dhillon',
    emoji: '🔥',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #2a1500 0%, #1a1000 60%, #0d0800 100%)',
    mood: 'High bass Punjabi bangers, party hype & midnight drives',
    spotifyPlaylistId: '37i9dQZF1DX4eRPb1rWw48', // Punjabi 101
    songs: [
      {
        id: 'pb1',
        title: 'Lover',
        movie: 'MoonChild Era',
        artist: 'Diljit Dosanjh, Intense',
        duration: '3:20',
        emoji: '🕶️',
        spotifyUrl: 'https://open.spotify.com/search/Lover%20Diljit%20Dosanjh',
        tag: 'Chartbuster'
      },
      {
        id: 'pb2',
        title: 'Born to Shine',
        movie: 'G.O.A.T.',
        artist: 'Diljit Dosanjh',
        duration: '3:32',
        emoji: '👑',
        spotifyUrl: 'https://open.spotify.com/search/Born%20To%20Shine%20Diljit%20Dosanjh',
        tag: 'Hype Banger'
      },
      {
        id: 'pb3',
        title: 'Brown Munde',
        movie: 'Single',
        artist: 'AP Dhillon, Gurinder Gill, Shinda Kahlon',
        duration: '4:02',
        emoji: '🏎️',
        spotifyUrl: 'https://open.spotify.com/search/Brown%20Munde%20AP%20Dhillon',
        tag: 'Global Punjabi'
      },
      {
        id: 'pb4',
        title: 'Excuses (Kehndi Hundi Si)',
        movie: 'Hidden Gems',
        artist: 'AP Dhillon, Intense',
        duration: '3:45',
        emoji: '🌙',
        spotifyUrl: 'https://open.spotify.com/search/Excuses%20AP%20Dhillon',
        tag: 'Viral Reel Hit'
      }
    ],
    foods: [
      { name: 'Tandoori Chicken Wings (12 Pcs)', emoji: '🍗', price: 349, desc: 'Smoky charred spiced chicken wings fresh out of tandoor with mint chutney' },
      { name: 'Amritsari Paneer Tikka Platter', emoji: '🧀', price: 279, desc: 'Charred paneer cubes marinated in carom seeds, curd & royal spices' },
      { name: 'Loaded Cheesy Masala Fries', emoji: '🍟', price: 149, desc: 'Crispy peri-peri seasoned fries smothered in melted liquid cheese' }
    ]
  },
  {
    id: 'shreya-melodies',
    name: 'Shreya Ghoshal Pure Melodies',
    singer: 'Shreya Ghoshal',
    emoji: '🌸',
    color: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #1e003a 0%, #0f0020 60%, #06000f 100%)',
    mood: 'Sweet classical Bollywood melodies, soothing vocals & cozy vibes',
    spotifyPlaylistId: '37i9dQZF1DX0XUfTFmNBRM', // Best of Shreya Ghoshal
    songs: [
      {
        id: 'sg1',
        title: 'Sunn Raha Hai Na Tu (Female)',
        movie: 'Aashiqui 2',
        artist: 'Shreya Ghoshal, Ankit Tiwari',
        duration: '5:14',
        emoji: '🎙️',
        spotifyUrl: 'https://open.spotify.com/search/Sunn%20Raha%20Hai%20Female%20Shreya',
        tag: 'Melodious'
      },
      {
        id: 'sg2',
        title: 'Deewani Mastani',
        movie: 'Bajirao Mastani',
        artist: 'Shreya Ghoshal, Sanjay Leela Bhansali',
        duration: '5:40',
        emoji: '🪕',
        spotifyUrl: 'https://open.spotify.com/search/Deewani%20Mastani%20Shreya%20Ghoshal',
        tag: 'Grand Classic'
      },
      {
        id: 'sg3',
        title: 'Tujh Mein Rab Dikhta Hai',
        movie: 'Rab Ne Bana Di Jodi',
        artist: 'Shreya Ghoshal, Salim-Sulaiman',
        duration: '4:41',
        emoji: '✨',
        spotifyUrl: 'https://open.spotify.com/search/Tujh%20Mein%20Rab%20Dikhta%20Hai%20Female',
        tag: 'Pure Devotion'
      },
      {
        id: 'sg4',
        title: 'Param Sundari',
        movie: 'Mimi',
        artist: 'Shreya Ghoshal, A.R. Rahman',
        duration: '3:20',
        emoji: '💃',
        spotifyUrl: 'https://open.spotify.com/search/Param%20Sundari%20Shreya%20Ghoshal',
        tag: 'Dance Folk'
      }
    ],
    foods: [
      { name: 'Creamy Malai Kofta & Garlic Rice', emoji: '🍛', price: 239, desc: 'Melt-in-mouth cottage cheese dumplings in rich creamy white cashew gravy' },
      { name: 'Kolkata Style Vegetable Dum Biryani', emoji: '🍚', price: 219, desc: 'Fragrant saffron rice with golden spiced potatoes & aromatic herbs' },
      { name: 'Matka Kesar Kulfi Falooda', emoji: '🍨', price: 129, desc: 'Authentic royal kulfi infused with pure Kashmiri saffron & rose syrup' }
    ]
  },
  {
    id: 'sidhu-karan-gangster',
    name: 'Sidhu Moosewala & Karan Aujla',
    singer: 'Sidhu Moosewala & Karan Aujla',
    emoji: '👑',
    color: '#ef4444',
    gradient: 'linear-gradient(135deg, #300000 0%, #150000 60%, #080000 100%)',
    mood: 'Hard-hitting Punjabi hip-hop, heavy bass 808s & raw energy',
    spotifyPlaylistId: '37i9dQZF1DZ06evO1VqX4b', // This Is Sidhu Moose Wala
    songs: [
      {
        id: 'sm1',
        title: '295',
        movie: 'Moosetape',
        artist: 'Sidhu Moosewala, The Kidd',
        duration: '4:30',
        emoji: '🔥',
        spotifyUrl: 'https://open.spotify.com/search/295%20Sidhu%20Moose%20Wala',
        tag: 'Legendary'
      },
      {
        id: 'sm2',
        title: 'Softly',
        movie: 'Four Me',
        artist: 'Karan Aujla, Ikky',
        duration: '2:35',
        emoji: '🏎️',
        spotifyUrl: 'https://open.spotify.com/search/Softly%20Karan%20Aujla',
        tag: 'Top Global'
      },
      {
        id: 'sm3',
        title: 'So High',
        movie: 'Single',
        artist: 'Sidhu Moosewala, Byg Byrd',
        duration: '3:47',
        emoji: '🚀',
        spotifyUrl: 'https://open.spotify.com/search/So%20High%20Sidhu%20Moose%20Wala',
        tag: 'All Time Hit'
      },
      {
        id: 'sm4',
        title: 'White Brown Black',
        movie: 'Single',
        artist: 'Karan Aujla, Avvy Sra, Jaani',
        duration: '3:05',
        emoji: '🕶️',
        spotifyUrl: 'https://open.spotify.com/search/White%20Brown%20Black%20Karan%20Aujla',
        tag: 'Bass Monster'
      }
    ],
    foods: [
      { name: 'Monster Tandoori Burger & Fries', emoji: '🍔', price: 219, desc: 'Juicy tandoori double patty with crunchy pickled onions & chipotle' },
      { name: 'Butter Chicken Kathi Roll (Jumbo)', emoji: '🌯', price: 169, desc: 'Flaky lachha paratha stuffed with smoky shredded tandoori chicken' },
      { name: 'Belgian Chocolate Monster Shake', emoji: '🥛', price: 159, desc: 'Ultra-thick chocolate shake topped with brownie crumble & choco chips' }
    ]
  },
  {
    id: 'retro-bollywood',
    name: 'Kishore Kumar & RD Burman Classics',
    singer: 'Kishore Kumar & RD Burman',
    emoji: '📻',
    color: '#3b82f6',
    gradient: 'linear-gradient(135deg, #001235 0%, #000818 60%, #00040c 100%)',
    mood: 'Golden vintage Bollywood nostalgia, soothing chai & eternal classics',
    spotifyPlaylistId: '37i9dQZF1DWVkzAAj92Z7Q', // Kishore Kumar Classics
    songs: [
      {
        id: 'kk1',
        title: 'O Mere Dil Ke Chain',
        movie: 'Mere Jeevan Saathi',
        artist: 'Kishore Kumar, R.D. Burman',
        duration: '4:35',
        emoji: '🕊️',
        spotifyUrl: 'https://open.spotify.com/search/O%20Mere%20Dil%20Ke%20Chain%20Kishore%20Kumar',
        tag: 'Golden Era'
      },
      {
        id: 'kk2',
        title: 'Yeh Shaam Mastani',
        movie: 'Kati Patang',
        artist: 'Kishore Kumar, R.D. Burman',
        duration: '4:38',
        emoji: '🌅',
        spotifyUrl: 'https://open.spotify.com/search/Yeh%20Shaam%20Mastani%20Kishore%20Kumar',
        tag: 'Sunset Classic'
      },
      {
        id: 'kk3',
        title: 'Pal Pal Dil Ke Paas',
        movie: 'Blackmail',
        artist: 'Kishore Kumar, Kalyanji-Anandji',
        duration: '5:28',
        emoji: '💌',
        spotifyUrl: 'https://open.spotify.com/search/Pal%20Pal%20Dil%20Ke%20Paas%20Kishore%20Kumar',
        tag: 'Evergreen'
      },
      {
        id: 'kk4',
        title: 'Chura Liya Hai Tumne Jo Dil Ko',
        movie: 'Yaadon Ki Baaraat',
        artist: 'Asha Bhosle, Mohammed Rafi, R.D. Burman',
        duration: '4:48',
        emoji: '☕',
        spotifyUrl: 'https://open.spotify.com/search/Chura%20Liya%20Hai%20Tumne%20Jo%20Dil%20Ko',
        tag: 'Romantic Magic'
      }
    ],
    foods: [
      { name: 'Adrak Elaichi Chai with Samosa (2 Pcs)', emoji: '☕', price: 89, desc: 'Hot aromatic kadak cutting chai paired with crispy potato pea samosas' },
      { name: 'Royal Rajwada Dal Baati Churma', emoji: '🍲', price: 299, desc: 'Pure desi ghee soaked baatis with spicy panchmel dal & sweet churma' },
      { name: 'Hot Matka Gulab Jamun (4 Pcs)', emoji: '🍮', price: 99, desc: 'Soft melt-in-mouth khoya gulab jamuns soaked in cardamom saffron syrup' }
    ]
  },
  {
    id: 'kk-atif-nostalgia',
    name: 'KK & Atif Aslam 2000s Hits',
    singer: 'KK & Atif Aslam',
    emoji: '🎸',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #002214 0%, #00120a 60%, #000804 100%)',
    mood: 'Soulful Bollywood rock anthems, college nostalgia & 2000s golden days',
    spotifyPlaylistId: '37i9dQZF1DX5q67ZpWyRrZ', // Best of KK
    songs: [
      {
        id: 'kk_atif1',
        title: 'Pehli Nazar Mein',
        movie: 'Race',
        artist: 'Atif Aslam, Pritam',
        duration: '5:14',
        emoji: '💫',
        spotifyUrl: 'https://open.spotify.com/search/Pehli%20Nazar%20Mein%20Atif%20Aslam',
        tag: 'Love Anthem'
      },
      {
        id: 'kk_atif2',
        title: 'Yaaron Dosti Badi Hi Haseen Hai',
        movie: 'Pal',
        artist: 'KK, Leslie Lewis',
        duration: '4:40',
        emoji: '🤝',
        spotifyUrl: 'https://open.spotify.com/search/Yaaron%20KK',
        tag: 'Friendship Forever'
      },
      {
        id: 'kk_atif3',
        title: 'Tu Jaane Na',
        movie: 'Ajab Prem Ki Ghazab Kahani',
        artist: 'Atif Aslam, Pritam',
        duration: '5:38',
        emoji: '💔',
        spotifyUrl: 'https://open.spotify.com/search/Tu%20Jaane%20Na%20Atif%20Aslam',
        tag: 'Emotional Rock'
      },
      {
        id: 'kk_atif4',
        title: 'Beete Lamhein',
        movie: 'The Train',
        artist: 'KK, Mithoon',
        duration: '4:52',
        emoji: '🌧️',
        spotifyUrl: 'https://open.spotify.com/search/Beete%20Lamhein%20KK',
        tag: 'Deep Nostalgia'
      }
    ],
    foods: [
      { name: 'Midnight College Double Cheese Maggi', emoji: '🍜', price: 99, desc: 'Classic piping hot double masala Maggi loaded with amul butter, cheese & herbs' },
      { name: 'Crispy Spring Rolls with Sweet Chilli', emoji: '🥢', price: 139, desc: 'Golden crunchy spring rolls stuffed with seasoned julienned farm veggies' },
      { name: 'Thick Cold Coffee with Vanilla Scoop', emoji: '🥤', price: 119, desc: 'Creamy frothy cold coffee with a rich scoop of gourmet vanilla ice cream' }
    ]
  }
];

export const MealVibe = () => {
  const { addToCart, showToast } = useApp();
  const [activeVibeIndex, setActiveVibeIndex] = useState(0);
  const [searchFilter, setSearchFilter] = useState('');
  const [likedSongs, setLikedSongs] = useState({});

  const currentVibe = INDIAN_VIBES[activeVibeIndex] || INDIAN_VIBES[0];

  const handleSelectSinger = (idx) => {
    setActiveVibeIndex(idx);
    showToast(`🟢 Loaded ${INDIAN_VIBES[idx].singer} Spotify Playlist!`, 'info');
  };

  const toggleLike = (songId) => {
    setLikedSongs((prev) => ({ ...prev, [songId]: !prev[songId] }));
    showToast('❤️ Added to Favorites!', 'success');
  };

  const handleAddFood = (food) => {
    addToCart({ id: food.name, name: food.name, price: food.price, emoji: food.emoji, quantity: 1 });
    showToast(`${food.emoji} ${food.name} added to cart!`, 'success');
  };

  const filteredVibes = searchFilter.trim()
    ? INDIAN_VIBES.filter(
        (v) =>
          v.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          v.singer.toLowerCase().includes(searchFilter.toLowerCase()) ||
          v.songs.some((s) => s.title.toLowerCase().includes(searchFilter.toLowerCase()))
      )
    : INDIAN_VIBES;

  return (
    <div style={{ minHeight: '100vh', background: '#0a0c10', paddingTop: '80px', color: '#fff' }}>
      {/* Header with Spotify green accent */}
      <div
        style={{
          background: 'linear-gradient(180deg, rgba(29, 185, 84, 0.22) 0%, rgba(10, 12, 16, 0.98) 100%)',
          padding: '36px 20px 24px',
          borderBottom: '1px solid rgba(29, 185, 84, 0.25)',
        }}
      >
        <div style={{ maxWidth: 1240, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(29, 185, 84, 0.15)', border: '1px solid #1DB954', borderRadius: 9999, padding: '5px 16px', marginBottom: 12 }}>
              <span style={{ fontSize: 16 }}>🟢</span>
              <span style={{ fontSize: 12, color: '#1DB954', fontWeight: 900, letterSpacing: 1 }}>
                REAL SPOTIFY INDIAN MUSIC & FOOD PAIRINGS
              </span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px, 5vw, 46px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 8 }}>
              MealGenie <span style={{ color: '#1DB954' }}>Spotify Player</span>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15, maxWidth: 580 }}>
              Original Indian Bollywood & Punjabi hits with real vocals (Arijit Singh, Diljit, Shreya, Sidhu, KK & Kishore Kumar) + chef special food combos!
            </p>
          </div>

          {/* Search bar */}
          <div style={{ width: '100%', maxWidth: 360 }}>
            <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 16, padding: '10px 16px', gap: 10 }}>
              <Search size={18} color="#1DB954" />
              <input
                type="text"
                placeholder="Search singer or song (Arijit, Diljit, KK...)"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: 13, width: '100%', outline: 'none' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Singer Selection Tabs */}
      <div style={{ maxWidth: 1240, margin: '24px auto 0', padding: '0 20px' }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
          Select Indian Singer / Artist ({filteredVibes.length})
        </div>
        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 10, scrollbarWidth: 'none' }}>
          {filteredVibes.map((v) => {
            const actualIdx = INDIAN_VIBES.findIndex((item) => item.id === v.id);
            const isSelected = activeVibeIndex === actualIdx;
            return (
              <button
                key={v.id}
                onClick={() => handleSelectSinger(actualIdx)}
                style={{
                  flexShrink: 0,
                  padding: '14px 20px',
                  background: isSelected ? `${v.color}25` : 'rgba(255,255,255,0.04)',
                  border: isSelected ? `2px solid ${v.color}` : '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 18,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.25s',
                  transform: isSelected ? 'translateY(-3px)' : 'none',
                  boxShadow: isSelected ? `0 10px 30px ${v.color}35` : 'none',
                  minWidth: 200,
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 6 }}>{v.emoji}</div>
                <div style={{ fontSize: 14, fontWeight: 900, color: isSelected ? v.color : '#fff', marginBottom: 2 }}>
                  {v.singer}
                </div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{v.songs.length} Hit Songs</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Spotify Interactive Player & Food Match */}
      <div style={{ maxWidth: 1240, margin: '24px auto 80px', padding: '0 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 0.75fr)', gap: 28, alignItems: 'start' }}>

          {/* Left: Real Spotify Interactive Player Deck */}
          <div
            style={{
              background: currentVibe.gradient,
              border: `1px solid ${currentVibe.color}45`,
              borderRadius: 24,
              overflow: 'hidden',
              boxShadow: `0 20px 60px ${currentVibe.color}30`,
              padding: '24px'
            }}
          >
            {/* Header info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: currentVibe.color, fontWeight: 900, letterSpacing: 1.5, textTransform: 'uppercase' }}>
                    NOW PLAYING ON SPOTIFY
                  </span>
                  <span style={{ background: '#1DB954', color: '#000', fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 99 }}>
                    Official Audio
                  </span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, fontWeight: 900, color: '#fff', marginTop: 4 }}>
                  {currentVibe.name}
                </h2>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>
                  {currentVibe.mood}
                </p>
              </div>
            </div>

            {/* REAL SPOTIFY IFRAME PLAYER EMBED - Plays actual original Bollywood songs */}
            <div
              style={{
                borderRadius: 18,
                overflow: 'hidden',
                background: '#121212',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 12px 36px rgba(0,0,0,0.8)',
                marginBottom: 20
              }}
            >
              <iframe
                style={{ borderRadius: 18, border: 'none', display: 'block' }}
                src={`https://open.spotify.com/embed/playlist/${currentVibe.spotifyPlaylistId}?utm_source=generator&theme=0`}
                width="100%"
                height="352"
                frameBorder="0"
                allowFullScreen=""
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                title={`${currentVibe.singer} Spotify Playlist`}
              />
            </div>

            {/* Song Track Selection List */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingLeft: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 1 }}>
                  Featured Tracks by {currentVibe.singer}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {currentVibe.songs.map((song) => {
                  return (
                    <div
                      key={song.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        padding: '12px 16px',
                        borderRadius: 16,
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.05)',
                        transition: 'all 0.2s',
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 12,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: `${currentVibe.color}25`,
                          flexShrink: 0,
                          fontSize: 20,
                        }}
                      >
                        {song.emoji}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontWeight: 800, fontSize: 14, color: '#fff' }}>
                            {song.title}
                          </span>
                          <span style={{ fontSize: 10, background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', padding: '2px 6px', borderRadius: 6, fontWeight: 700 }}>
                            {song.tag}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>
                          {song.movie} · {song.artist}
                        </div>
                      </div>

                      <button
                        onClick={() => toggleLike(song.id)}
                        style={{ background: 'none', border: 'none', color: likedSongs[song.id] ? '#ec4899' : 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: 4 }}
                      >
                        <Heart size={18} fill={likedSongs[song.id] ? '#ec4899' : 'none'} />
                      </button>

                      <a
                        href={song.spotifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          fontSize: 11,
                          color: '#1DB954',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          textDecoration: 'none',
                          padding: '6px 12px',
                          background: 'rgba(29, 185, 84, 0.12)',
                          border: '1px solid rgba(29, 185, 84, 0.3)',
                          borderRadius: 8
                        }}
                        title="Listen on Spotify"
                      >
                        <span>Listen</span> <ExternalLink size={11} />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Curated Food Pairings for Current Singer */}
          <div>
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 11, color: currentVibe.color, fontWeight: 900, letterSpacing: 1, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={14} /> CHEF SPECIAL FOOD PAIRING
              </div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 900, color: '#fff' }}>
                Food for {currentVibe.singer}
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                Aromatic delicacies specially designed to match this music vibe!
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {currentVibe.foods.map((food, i) => (
                <div
                  key={i}
                  style={{
                    background: 'var(--bg-secondary)',
                    border: `1px solid ${currentVibe.color}30`,
                    borderRadius: 20,
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    transition: 'all 0.25s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = `${currentVibe.color}70`;
                    e.currentTarget.style.boxShadow = `0 8px 24px ${currentVibe.color}20`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = `${currentVibe.color}30`;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 16,
                      fontSize: 38,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: `${currentVibe.color}18`,
                      border: `1px solid ${currentVibe.color}35`,
                      flexShrink: 0,
                    }}
                  >
                    {food.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 15, color: '#fff', marginBottom: 4 }}>{food.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{food.desc}</div>
                    <div style={{ fontSize: 19, fontWeight: 900, color: currentVibe.color }}>₹{food.price}</div>
                  </div>
                  <button
                    onClick={() => handleAddFood(food)}
                    style={{
                      background: `linear-gradient(135deg, ${currentVibe.color}, #ff4d2e)`,
                      border: 'none',
                      borderRadius: 12,
                      padding: '10px 14px',
                      color: '#fff',
                      fontSize: 13,
                      fontWeight: 800,
                      cursor: 'pointer',
                      boxShadow: `0 4px 14px ${currentVibe.color}40`,
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      transition: 'transform 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  >
                    <ShoppingBag size={14} /> Add
                  </button>
                </div>
              ))}
            </div>

            {/* Order Full Combo */}
            <button
              onClick={() => {
                currentVibe.foods.forEach((f) => handleAddFood(f));
              }}
              style={{
                width: '100%',
                marginTop: 18,
                padding: '16px',
                background: `linear-gradient(135deg, ${currentVibe.color}30, #1DB95420)`,
                border: `1px solid ${currentVibe.color}60`,
                borderRadius: 18,
                cursor: 'pointer',
                color: '#fff',
                fontSize: 14,
                fontWeight: 900,
                letterSpacing: 0.5,
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = `linear-gradient(135deg, ${currentVibe.color}50, #1DB95440)`)}
              onMouseLeave={(e) => (e.currentTarget.style.background = `linear-gradient(135deg, ${currentVibe.color}30, #1DB95420)`)}
            >
              <Sparkles size={16} style={{ color: currentVibe.color }} /> Order Full {currentVibe.singer} Combo — ₹
              {currentVibe.foods.reduce((s, f) => s + f.price, 0)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
