import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, CheckCircle2, User } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import AppBar from '../components/AppBar';
import Button from '../components/Button';
import { useCartStore } from '../store/useCartStore';

type OfflineStep = 'selection' | 'phone_input';

const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return '550e8400-e29b-41d4-a716-446655440000';
};

const OfflinePayment: React.FC = () => {
  const navigate = useNavigate();
  const { items, clearCart } = useCartStore();
  
  const [step, setStep] = useState<OfflineStep>('selection');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFinalConfirm = async (customerName = 'مهمان کافه', customerPhone = '09123456789') => {
    setLoading(true);
    try {
      const payload = {
        idempotency_key: generateUUID(),
        table_id: 12,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_note: 'سفارش برای سرو در میز ۱۲',
        items: items.map(item => ({
          product_id: Number(item.id) || 1,
          quantity: item.quantity,
          notes: [
            item.note,
            item.selectedOptions?.size ? `سایز: ${item.selectedOptions.size}` : '',
            item.selectedOptions?.sugar ? `شیرینی: ${item.selectedOptions.sugar}` : '',
            item.selectedOptions?.milk && item.selectedOptions.milk !== 'بدون شیر' ? `شیر: ${item.selectedOptions.milk}` : '',
          ].filter(Boolean).join('، ') || 'بدون توضیحات'
        }))
      };

      await fetch('https://api.arsiacoffee.ir/api/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.warn('Order API request failed:', error);
    }

    const currentCount = parseInt(localStorage.getItem('orderCount') || '2');
    localStorage.setItem('orderCount', (currentCount + 1).toString());
    
    clearCart();
    setLoading(false);
    navigate('/success');
  };

  const isFormValid = 
    firstName.trim().length >= 2 && 
    lastName.trim().length >= 2 && 
    /^09\d{9}$/.test(phone);

  return (
    <PageTransition>
      <div className="min-h-screen bg-lightGray dark:bg-dark px-6 pt-12 pb-24 flex flex-col gap-6 text-right" dir="rtl">
        <AppBar 
          title={
            step === 'selection' ? 'نوع ثبت سفارش' : 
            'ثبت مشخصات و شماره همراه'
          }
          onBack={() => {
            if (step === 'selection') navigate(-1);
            else setStep('selection');
          }}
        />

        <div className="flex-1 flex flex-col pt-4">
          <AnimatePresence mode="wait">
            {step === 'selection' ? (
              <motion.div 
                key="selection"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col gap-8 h-full justify-center"
              >
                <div className="text-center space-y-3 mb-4">
                  <div className="w-20 h-20 bg-primary/10 rounded-[28px] flex items-center justify-center text-primary mx-auto mb-6">
                    <CheckCircle2 size={40} />
                  </div>
                  <h2 className="text-xl font-black text-dark dark:text-white leading-tight">تمایل به ثبت مشخصات دارید؟</h2>
                  <p className="text-muted dark:text-white/60 text-[11px] font-medium px-4 opacity-70 leading-relaxed">
                    با ثبت نام و شماره موبایل، فاکتور برای شما پیامک شده و در قرعه‌کشی‌های کافه آرسیا شرکت داده می‌شوید.
                  </p>
                </div>

                <div className="flex flex-col gap-4">
                  <button 
                    onClick={() => setStep('phone_input')}
                    className="w-full h-16 bg-primary text-white rounded-[24px] font-black text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer"
                  >
                    <span>بله، مشخصات و شماره وارد می‌کنم</span>
                  </button>

                  <button 
                    onClick={() => handleFinalConfirm('مهمان کافه', '09123456789')}
                    disabled={loading}
                    className="w-full h-16 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 text-dark dark:text-white rounded-[24px] font-black text-sm active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer"
                  >
                    {loading ? (
                      <span className="opacity-50 italic">در حال ثبت سفارش...</span>
                    ) : (
                      <span>خیر، مستقیماً ثبت شود</span>
                    )}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="phone"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-8"
              >
                <div className="flex flex-col items-center text-center gap-6 mb-2">
                  <div className="w-20 h-20 bg-primary/10 rounded-[28px] flex items-center justify-center text-primary">
                    <User size={36} />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-lg font-black text-dark dark:text-white leading-tight">درج نام و شماره همراه</h2>
                    <p className="text-muted dark:text-white/60 text-[11px] font-medium px-4 opacity-70">
                      لطفاً نام، نام خانوادگی و شماره موبایل خود را وارد کنید.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black text-dark/60 dark:text-white/60 mr-2 flex items-center gap-1">
                      نام <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      placeholder="مثلاً علی"
                      className="w-full bg-white dark:bg-[#121212] border border-gray-100 dark:border-white/5 rounded-2xl p-4 text-sm font-black text-dark dark:text-white focus:border-primary outline-none transition-all shadow-sm text-right"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black text-dark/60 dark:text-white/60 mr-2 flex items-center gap-1">
                      نام خانوادگی <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      placeholder="مثلاً رضایی"
                      className="w-full bg-white dark:bg-[#121212] border border-gray-100 dark:border-white/5 rounded-2xl p-4 text-sm font-black text-dark dark:text-white focus:border-primary outline-none transition-all shadow-sm text-right"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black text-dark/60 dark:text-white/60 mr-2 flex items-center gap-1">
                      شماره موبایل <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input 
                        type="tel" 
                        placeholder="09123456789"
                        maxLength={11}
                        className="w-full bg-white dark:bg-[#121212] border border-gray-100 dark:border-white/5 rounded-2xl p-4 pr-12 text-sm font-black text-dark dark:text-white focus:border-primary outline-none transition-all shadow-sm ltr text-left"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      />
                      <Phone className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 dark:text-white/20" size={18} />
                    </div>
                  </div>

                  <div className="mt-4">
                    <Button 
                      loading={loading}
                      disabled={!isFormValid}
                      onClick={() => handleFinalConfirm(`${firstName.trim()} ${lastName.trim()}`, phone)}
                      className="w-full h-16 rounded-[24px]"
                    >
                      تایید و ثبت نهایی سفارش
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageTransition>
  );
};

export default OfflinePayment;
