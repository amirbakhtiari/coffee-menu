import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarX2, X } from 'lucide-react';
import { useTranslation } from '../store/useLanguageStore';

interface TableUnavailableModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TableUnavailableModal: React.FC<TableUnavailableModalProps> = ({ isOpen, onClose }) => {
  const { t, dir } = useTranslation();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-md cursor-pointer"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="bg-white dark:bg-[#1C1C1E] border border-gray-100 dark:border-white/5 rounded-[36px] w-full max-w-sm p-6 relative overflow-hidden shadow-2xl z-10"
            dir={dir}
          >
            {/* Close X Button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-5 end-5 w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-500 dark:text-white/60 hover:bg-gray-200 dark:hover:bg-white/15 transition-colors cursor-pointer"
              aria-label={t('close')}
            >
              <X size={16} />
            </button>

            {/* Ambient Glow */}
            <div className="absolute top-0 start-0 w-32 h-32 bg-primary/10 rounded-full translate-x-8 -translate-y-8 blur-2xl pointer-events-none" />

            <div className="flex flex-col items-center text-center mt-2">
              <div className="w-16 h-16 bg-amber-500/10 dark:bg-amber-500/15 rounded-3xl flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
                <CalendarX2 size={30} strokeWidth={2} />
              </div>

              <h3 className="text-lg font-black text-dark dark:text-white mb-2">
                {t('table_reserve_unavailable_title')}
              </h3>

              <p className="text-gray-500 dark:text-white/60 text-xs leading-relaxed max-w-[280px] mb-6">
                {t('table_reserve_unavailable_desc')}
              </p>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 bg-primary text-white font-black text-xs rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all cursor-pointer"
              >
                {t('understood_btn')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
