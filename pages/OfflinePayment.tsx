import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Phone, User } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import AppBar from '../components/AppBar';
import Button from '../components/Button';
import { useCartStore } from '../store/useCartStore';

const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return '550e8400-e29b-41d4-a716-446655440000';
};

const getTableId = (): number => {
  if (typeof window !== 'undefined') {
    const match = window.location.pathname.match(/^\/(\d+)(?:\/tables)?\/?$/);
    if (match) {
      return Number(match[1]);
    }
    const stored = sessionStorage.getItem('arsia_table_number');
    if (stored && /^\d+$/.test(stored)) {
      return Number(stored);
    }
  }
  return 12;
};

const OfflinePayment: React.FC = () => {
  const navigate = useNavigate();
  const { items, clearCart } = useCartStore();
  
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFinalConfirm = async (customerName: string, customerPhone: string) => {
    setLoading(true);
    try {
      const tableId = getTableId();
      const payload = {
        idempotency_key: generateUUID(),
        table_id: tableId,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_note: `سفارش برای سرو در میز ${tableId}`,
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
    fullName.trim().length >= 3 && 
    /^09\d{9}$/.test(phone);

  return (
    <PageTransition>
      <div className="min-h-screen bg-lightGray dark:bg-dark px-6 pt-12 pb-24 flex flex-col gap-6 text-right" dir="rtl">
        <AppBar 
          title="ثبت مشخصات و ثبت نهایی سفارش"
          onBack={() => navigate(-1)}
        />

        <div className="flex-1 flex flex-col pt-4">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-8"
          >
            <div className="flex flex-col items-center text-center gap-4 mb-2">
              <div className="w-20 h-20 bg-primary/10 rounded-[28px] flex items-center justify-center text-primary">
                <User size={36} />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-black text-dark dark:text-white leading-tight">اطلاعات مشتری</h2>
                <p className="text-muted dark:text-white/60 text-[11px] font-medium px-4 opacity-70">
                  لطفاً نام و نام خانوادگی و شماره موبایل خود را جهت ثبت سفارش وارد کنید.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-dark/60 dark:text-white/60 mr-2 flex items-center gap-1">
                  نام و نام خانوادگی <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="مثلاً علی رضایی"
                    className="w-full bg-white dark:bg-[#121212] border border-gray-100 dark:border-white/5 rounded-2xl p-4 pr-12 text-sm font-black text-dark dark:text-white focus:border-primary outline-none transition-all shadow-sm text-right"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                  <User className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 dark:text-white/20" size={18} />
                </div>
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

              <div className="mt-6">
                <Button 
                  loading={loading}
                  disabled={!isFormValid}
                  onClick={() => handleFinalConfirm(fullName.trim(), phone)}
                  className="w-full h-16 rounded-[24px]"
                >
                  تایید و ثبت نهایی سفارش
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default OfflinePayment;
