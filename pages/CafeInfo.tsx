import React from 'react';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Phone, 
  Clock, 
  Instagram, 
  Navigation,
  Wifi,
  Compass,
  Laptop,
  Share2,
  ArrowUpLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PageTransition from '@/components/PageTransition';
import AppBar from '@/components/AppBar';
import SEO from '@/components/SEO';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useCafeStatus } from '@/hooks/api/useCafeApi';
import { useTranslation } from '@/store/useLanguageStore';

const CafeInfo: React.FC = () => {
  const navigate = useNavigate();
  const { success } = useNotificationStore();
  const { t, dir } = useTranslation();
  
  const { data: cafeStatus } = useCafeStatus();
  const isClosed = cafeStatus?.isClosed || false;

  const cafeStructuredData = React.useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': ['CafeOrCoffeeShop', 'Restaurant'],
    '@id': 'https://arsiacoffee.ir/#cafe',
    name: 'آرسیا کافه',
    alternateName: ['کافه آرسیا', 'Café Arsia', 'کافه آرسیا جهانشهر کرج'],
    image: ['https://arsiacoffee.ir/cafe-hero.png', 'https://arsiacoffee.ir/icon-512.png'],
    telephone: '+98-26-34475533',
    url: 'https://arsiacoffee.ir/cafe-info',
    priceRange: '$$',
    servesCuisine: [
      'قهوه تخصصی',
      'اسپرسو بار',
      'صبحانه',
      'املت',
      'صبحانه انگلیسی',
      'کیک و دسر',
      'نوشیدنی گرم و سرد',
      'Specialty Coffee',
      'Breakfast',
      'Omelette',
    ],
    description: t('about_cafe_desc'),
    address: {
      '@type': 'PostalAddress',
      streetAddress: t('location_desc'),
      addressLocality: 'جهانشهر، کرج',
      addressRegion: 'البرز',
      postalCode: '31498',
      addressCountry: 'IR',
    },
    areaServed: ['جهانشهر کرج', 'کرج', 'البرز'],
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 35.8272254,
      longitude: 50.9758073,
    },
    hasMap: 'https://maps.google.com/?q=35.8272254,50.9758073',
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '10:00',
        closes: '22:00',
      },
    ],
    sameAs: ['https://instagram.com/arsia.coffee'],
  }), [t]);

  const getCurrentDayOfWeek = (): number => {
    try {
      const weekday = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Tehran',
        weekday: 'short',
      }).format(new Date());
      const weekdayMap: Record<string, number> = {
        Sun: 0,
        Mon: 1,
        Tue: 2,
        Wed: 3,
        Thu: 4,
        Fri: 5,
        Sat: 6,
      };
      if (weekday in weekdayMap) {
        return weekdayMap[weekday];
      }
    } catch {
      // Fallback to UTC+3:30 offset if Intl timeZone is unavailable
    }
    const tehranTime = new Date(Date.now() + 3.5 * 60 * 60 * 1000);
    return tehranTime.getUTCDay();
  };

  const currentDay = getCurrentDayOfWeek();

  const openingHours = [
    { day: t('saturday'), hours: t('hours_weekday'), isToday: currentDay === 6 },
    { day: t('sunday'), hours: t('hours_weekday'), isToday: currentDay === 0 },
    { day: t('monday'), hours: t('hours_weekday'), isToday: currentDay === 1 },
    { day: t('tuesday'), hours: t('hours_weekday'), isToday: currentDay === 2 },
    { day: t('wednesday'), hours: t('hours_weekday'), isToday: currentDay === 3 },
    { day: t('thursday'), hours: t('hours_weekday'), isToday: currentDay === 4 },
    { day: t('friday'), hours: t('hours_weekday'), isToday: currentDay === 5 },
  ];

  const amenities = [
    { icon: <Wifi size={14} />, name: t('amenity_wifi') },
    { icon: <Laptop size={14} />, name: t('amenity_power') },
    { icon: <Compass size={14} />, name: t('amenity_space') },
  ];

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: t('app_name'),
        text: `${t('app_name')} - ${t('app_tagline')}`,
        url: window.location.origin
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.origin);
      success(t('share_copied_msg'));
    }
  };

  return (
    <PageTransition>
      <SEO 
        title={`${t('cafe_info_title')} | آرسیا کافه جهانشهر کرج`}
        description="آدرس، شماره تماس، ساعات کاری و لوکیشن آرسیا کافه در جهانشهر کرج (میدان سپاه، خیابان بوستان)؛ سرو انواع قهوه تخصصی، صبحانه و املت."
        keywords="آرسیا کافه, کافه آرسیا, کافه جهانشهر کرج, کافه کرج, صبحانه جهانشهر, املت کرج, میدان سپاه, خیابان بوستان, شماره تماس کافه آرسیا"
        ogType="restaurant"
        ogImage="/cafe-hero.png"
        canonicalUrl={typeof window !== 'undefined' ? `${window.location.origin}/cafe-info` : 'https://arsiacoffee.ir/cafe-info'}
        schemaJson={cafeStructuredData}
      />
      <div className="px-6 pb-6 min-h-screen bg-light-gray dark:bg-dark text-start transition-colors" dir={dir}>
        {/* Unified App Bar */}
        <div className="pt-12 pb-4">
          <AppBar 
            title={t('cafe_info_title')} 
            onBack={() => navigate(-1)}
            subtitle={t('about_cafe_title')}
            rightAction={
              <button 
                onClick={handleShare}
                className="w-10 h-10 bg-white dark:bg-white/10 rounded-xl shadow-sm border border-gray-50 dark:border-white/5 flex items-center justify-center text-dark dark:text-white active:scale-90 transition-transform cursor-pointer"
                title={t('btn_share_info')}
              >
                <Share2 size={18} />
              </button>
            }
          />
        </div>

        <div className="flex flex-col gap-6 mt-2">
          {/* Main Visual Cover Banner */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative w-full h-56 rounded-[32px] overflow-hidden shadow-sm dark:shadow-none border border-gray-100 dark:border-white/5 group"
          >
            <img 
              src="/cafe-hero.png" 
              alt={t('app_name')} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            {/* Dark cozy Vignette Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
            
            {/* Cafe Open / Close Dynamic Badge */}
            {isClosed ? (
              <div className="absolute top-4 end-4 bg-amber-500/15 backdrop-blur-md border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[10px] font-black px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></span>
                <span>{t('closed_now')}</span>
              </div>
            ) : (
              <div className="absolute top-4 end-4 bg-green-500/15 backdrop-blur-md border border-green-500/30 text-green-600 dark:text-green-400 text-[10px] font-black px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                <span>{t('open_now')}</span>
              </div>
            )}

            {/* Cafe Brand Details Overlay */}
            <div className="absolute bottom-5 start-6 text-start">
              <span className="text-[8px] bg-primary/20 backdrop-blur-sm border border-primary/30 text-primary font-black px-2 pb-0.5 rounded-md uppercase tracking-widest inline-block mb-1">
                {t('app_name')}
              </span>
              <h2 className="text-xl font-black text-white leading-tight">{t('app_name')}</h2>
              <p className="text-[10px] text-white/70 font-bold mt-1">{t('app_tagline')}</p>
            </div>
          </motion.div>

          {/* Amenities Horizontal Section */}
          <div className="flex gap-2 pb-1 overflow-x-auto no-scrollbar scroll-smooth">
            {amenities.map((item, index) => (
              <div 
                key={index}
                className="flex items-center gap-1.5 shrink-0 px-3.5 py-2 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-full text-dark dark:text-white"
              >
                <div className="text-primary">{item.icon}</div>
                <span className="text-[10px] font-black">{item.name}</span>
              </div>
            ))}
          </div>

          {/* Social Links & Call Direct Access Buttons (2 Column Grid) */}
          <div className="grid grid-cols-2 gap-3">
            {/* Direct Call Button */}
            <motion.a 
              href="tel:02634475533"
              whileTap={{ scale: 0.97 }}
              className="bg-white dark:bg-white/5 p-4 rounded-2xl border border-gray-100 dark:border-white/5 flex items-center gap-3 transition-all duration-300 text-start shadow-sm hover:border-primary/30"
            >
              <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                <Phone size={16} strokeWidth={2.5} />
              </div>
              <div className="min-w-0">
                <span className="text-[9px] text-muted dark:text-white/40 font-bold block mb-0.5">{t('btn_call_cafe')}</span>
                <p className="text-xs font-black text-dark dark:text-white font-mono leading-none" dir="ltr">026-34475533</p>
              </div>
            </motion.a>

            {/* Official Instagram Button */}
            <motion.a 
              href="https://instagram.com/arsia.coffee"
              target="_blank"
              rel="noreferrer"
              whileTap={{ scale: 0.97 }}
              className="bg-white dark:bg-white/5 p-4 rounded-2xl border border-gray-100 dark:border-white/5 flex items-center gap-3 transition-all duration-300 text-start shadow-sm hover:border-pink-500/30"
            >
              <div className="w-9 h-9 bg-pink-500/10 dark:bg-pink-500/20 rounded-xl flex items-center justify-center text-pink-600 dark:text-pink-400 shrink-0">
                <Instagram size={16} strokeWidth={2.5} />
              </div>
              <div className="min-w-0">
                <span className="text-[9px] text-muted dark:text-white/40 font-bold block mb-0.5">Instagram</span>
                <p className="text-xs font-black text-dark dark:text-white leading-none font-mono" dir="ltr">@arsia.coffee</p>
              </div>
            </motion.a>
          </div>

          {/* Location details, Address, Map Frame */}
          <div className="bg-white dark:bg-white/5 rounded-[32px] border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm flex flex-col gap-4 p-5">
            <div className="flex items-start gap-3.5 text-start">
              <div className="w-11 h-11 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shrink-0 mt-0.5">
                <MapPin size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-black text-muted dark:text-white/30 uppercase tracking-widest">{t('location_title')}</h3>
                <h4 className="text-sm font-black text-dark dark:text-white mt-1 leading-normal">{t('app_name')}</h4>
                <p className="text-[11px] leading-relaxed text-muted dark:text-white/50 font-bold mt-1.5">{t('location_desc')}</p>
              </div>
            </div>

            {/* Embedded maps iframe inside frame */}
            <div className="h-44 relative rounded-[24px] overflow-hidden group border border-gray-50 dark:border-white/5">
              <iframe 
                src="https://maps.google.com/maps?q=35.8272254,50.9758073&hl=fa&z=16&output=embed" 
                className="w-full h-full grayscale opacity-80 dark:opacity-60 dark:invert contrast-[1.1] transition-all duration-500 group-hover:grayscale-0 group-hover:opacity-100 group-hover:dark:opacity-90"
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/25 to-transparent" />
              
              {/* Maps navigation triggers */}
              <a 
                href="https://maps.google.com/?q=35.8272254,50.9758073"
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-3 start-3 px-4 py-2 bg-white dark:bg-dark border border-gray-100 dark:border-white/10 rounded-2xl flex items-center gap-1.5 text-xs font-black text-primary shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                <Navigation size={14} />
                <span>{t('btn_directions')}</span>
              </a>
            </div>
          </div>

          {/* Weekly timetable card */}
          <div className="bg-white dark:bg-white/5 p-6 rounded-[32px] border border-gray-100 dark:border-white/5 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <Clock size={18} />
              </div>
              <h3 className="font-black text-sm text-dark dark:text-white">{t('working_hours_title')}</h3>
            </div>
            <div className="space-y-3.5 mt-1">
              {openingHours.map((item, idx) => (
                <div 
                  key={idx}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all ${
                    item.isToday 
                      ? 'bg-primary/10 dark:bg-primary/20 border-s-4 border-primary shadow-sm' 
                      : 'hover:bg-gray-50/50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${
                      item.isToday ? 'text-primary font-black' : 'text-muted dark:text-white/50'
                    }`}>
                      {item.day}
                    </span>
                    {item.isToday && (
                      <span className="text-[8px] bg-primary text-white font-black px-1.5 py-0.5 rounded-md">{t('today_badge')}</span>
                    )}
                  </div>
                  <div className="flex-1 mx-4 border-b border-dashed border-gray-100 dark:border-white/10" />
                  <span className={`text-[11px] font-black ${
                    item.isToday ? 'text-primary font-black' : 'text-dark dark:text-white/80'
                  }`}>
                    {item.hours}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* App Version Subtle Indicator */}
          <div className="text-center mt-1 pb-1 flex flex-col items-center gap-1 select-none">
            <span className="text-[10px] text-muted/40 dark:text-white/10 font-mono tracking-wider">
              {t('app_name')} v1.0.1
            </span>
            <a 
              href="https://abrkaffee.ir" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-[11px] font-extrabold text-primary hover:text-primary/80 transition-all flex items-center gap-0.5"
            >
              <span>Powered by abrkaffee.ir</span>
              <ArrowUpLeft size={10} className="stroke-[2.5]" />
            </a>
          </div>

        </div>
      </div>
    </PageTransition>
  );
};

export default CafeInfo;
