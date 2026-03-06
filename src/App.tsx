import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clock, 
  Zap, 
  Users, 
  BookOpen, 
  GraduationCap, 
  Send, 
  Sparkles, 
  ChevronLeft, 
  RefreshCw,
  CheckCircle2,
  Info
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getTeachingMethods, TeacherPreferences } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CATEGORIES = [
  {
    id: 'time',
    title: 'الوقت المتاح',
    icon: Clock,
    options: [
      { id: 'short', label: 'قصير (أقل من 30 دقيقة)', value: 'وقت قصير جداً' },
      { id: 'medium', label: 'متوسط (حصة كاملة)', value: 'وقت متوسط (حصة واحدة)' },
      { id: 'long', label: 'طويل (عدة حصص/مشروع)', value: 'وقت طويل أو ممتد' },
    ]
  },
  {
    id: 'effort',
    title: 'المجهود المطلوب',
    icon: Zap,
    options: [
      { id: 'low', label: 'بسيط (تحضير سريع)', value: 'مجهود بسيط' },
      { id: 'moderate', label: 'متوسط (تحضير معتدل)', value: 'مجهود متوسط' },
      { id: 'high', label: 'عالٍ (تحضير عميق)', value: 'مجهود عالٍ وتخطيط مسبق' },
    ]
  },
  {
    id: 'studentLevel',
    title: 'مستوى الطلاب',
    icon: GraduationCap,
    options: [
      { id: 'primary', label: 'ابتدائي', value: 'المرحلة الابتدائية' },
      { id: 'preparatory', label: 'إعدادي/متوسط', value: 'المرحلة الإعدادية/المتوسطة' },
      { id: 'secondary', label: 'ثانوي', value: 'المرحلة الثانوية' },
      { id: 'university', label: 'جامعي', value: 'المرحلة الجامعية' },
    ]
  },
  {
    id: 'subjectNature',
    title: 'طبيعة المادة',
    icon: BookOpen,
    options: [
      { id: 'theoretical', label: 'نظرية (أدبية)', value: 'مادة نظرية' },
      { id: 'scientific', label: 'علمية (تطبيقية)', value: 'مادة علمية' },
      { id: 'creative', label: 'إبداعية (فنون/مهارات)', value: 'مادة إبداعية' },
      { id: 'language', label: 'لغات', value: 'تعليم لغات' },
    ]
  },
  {
    id: 'classSize',
    title: 'حجم الفصل',
    icon: Users,
    options: [
      { id: 'small', label: 'صغير (أقل من 15)', value: 'فصل صغير' },
      { id: 'medium', label: 'متوسط (15-30)', value: 'فصل متوسط' },
      { id: 'large', label: 'كبير (أكثر من 30)', value: 'فصل كبير' },
    ]
  }
];

export default function App() {
  const [prefs, setPrefs] = useState<TeacherPreferences>({
    time: '',
    effort: '',
    studentLevel: '',
    subjectNature: '',
    classSize: '',
    additionalNotes: ''
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = (categoryId: keyof TeacherPreferences, value: string) => {
    setPrefs(prev => ({ ...prev, [categoryId]: value }));
  };

  const handleSubmit = async () => {
    if (!prefs.time || !prefs.effort || !prefs.studentLevel || !prefs.subjectNature || !prefs.classSize) {
      setError('يرجى اختيار جميع البدائل الأساسية أولاً.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const suggestions = await getTeachingMethods(prefs);
      setResult(suggestions || null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPrefs({
      time: '',
      effort: '',
      studentLevel: '',
      subjectNature: '',
      classSize: '',
      additionalNotes: ''
    });
    setResult(null);
    setError(null);
  };

  const isFormComplete = prefs.time && prefs.effort && prefs.studentLevel && prefs.subjectNature && prefs.classSize;

  return (
    <div className="min-h-screen bg-brand-50 font-sans selection:bg-brand-200 selection:text-brand-900">
      {/* Header */}
      <header className="border-b border-brand-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-700 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-200">
              <Sparkles size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-brand-900 leading-none">مساعد طرق التدريس</h1>
              <p className="text-xs text-brand-500 mt-1">رفيقك الذكي في رحلة التعليم</p>
            </div>
          </div>
          {result && (
            <button 
              onClick={reset}
              className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-800 transition-colors"
            >
              <RefreshCw size={16} />
              <span>بدء جديد</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Hero Section */}
              <div className="text-center space-y-4 max-w-2xl mx-auto">
                <h2 className="text-4xl font-bold text-brand-950 tracking-tight leading-tight">
                  كيف نخطط لدرسك القادم اليوم؟
                </h2>
                <p className="text-brand-600 text-lg">
                  اختر المعطيات التي تناسب ظروفك الحالية، وسنقترح عليك أفضل استراتيجيات التدريس المناسبة لك ولطلابك.
                </p>
              </div>

              {/* Selection Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {CATEGORIES.map((category) => (
                  <div key={category.id} className="space-y-4">
                    <div className="flex items-center gap-2 text-brand-800 font-semibold">
                      <category.icon size={20} className="text-brand-600" />
                      <h3>{category.title}</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      {category.options.map((option) => (
                        <button
                          key={option.id}
                          onClick={() => handleSelect(category.id as keyof TeacherPreferences, option.value)}
                          className={cn(
                            "flex items-center justify-between p-4 rounded-2xl border-2 transition-all duration-200 text-right group",
                            prefs[category.id as keyof TeacherPreferences] === option.value
                              ? "bg-brand-100 border-brand-600 text-brand-900 shadow-sm"
                              : "bg-white border-brand-200 text-brand-600 hover:border-brand-400 hover:bg-brand-50"
                          )}
                        >
                          <span className="font-medium">{option.label}</span>
                          <div className={cn(
                            "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                            prefs[category.id as keyof TeacherPreferences] === option.value
                              ? "border-brand-600 bg-brand-600"
                              : "border-brand-200 group-hover:border-brand-400"
                          )}>
                            {prefs[category.id as keyof TeacherPreferences] === option.value && (
                              <div className="w-2 h-2 bg-white rounded-full" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Additional Notes */}
                <div className="md:col-span-2 space-y-4">
                  <div className="flex items-center gap-2 text-brand-800 font-semibold">
                    <Info size={20} className="text-brand-600" />
                    <h3>ملاحظات إضافية (اختياري)</h3>
                  </div>
                  <textarea
                    placeholder="مثلاً: الطلاب لديهم صعوبات تعلم، أو الدرس يحتاج إلى معامل خاصة..."
                    className="w-full p-4 rounded-2xl border-2 border-brand-200 bg-white focus:border-brand-600 focus:ring-0 transition-all min-h-[120px] text-right"
                    value={prefs.additionalNotes}
                    onChange={(e) => setPrefs(prev => ({ ...prev, additionalNotes: e.target.value }))}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex flex-col items-center gap-4 pt-8">
                {error && (
                  <motion.p 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    className="text-red-600 text-sm font-medium"
                  >
                    {error}
                  </motion.p>
                )}
                <button
                  onClick={handleSubmit}
                  disabled={loading || !isFormComplete}
                  className={cn(
                    "relative overflow-hidden group px-12 py-5 rounded-full font-bold text-lg transition-all flex items-center gap-3 shadow-xl",
                    isFormComplete 
                      ? "bg-brand-800 text-white hover:bg-brand-900 hover:-translate-y-1 active:translate-y-0 shadow-brand-200"
                      : "bg-brand-200 text-brand-400 cursor-not-allowed"
                  )}
                >
                  {loading ? (
                    <>
                      <RefreshCw className="animate-spin" size={24} />
                      <span>جاري تحليل المعطيات...</span>
                    </>
                  ) : (
                    <>
                      <span>احصل على الاقتراحات</span>
                      <Send size={20} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
                <p className="text-brand-400 text-sm">سيقوم الذكاء الاصطناعي باقتراح أفضل الطرق بناءً على اختياراتك</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-3xl font-bold text-brand-950">الاقتراحات المناسبة لك</h2>
                  <p className="text-brand-600">إليك أفضل استراتيجيات التدريس التي تناسب معطياتك</p>
                </div>
                <button 
                  onClick={reset}
                  className="p-3 rounded-full bg-brand-100 text-brand-700 hover:bg-brand-200 transition-colors"
                  title="تعديل الخيارات"
                >
                  <ChevronLeft size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Summary Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-white p-6 rounded-3xl border border-brand-200 shadow-sm space-y-6">
                    <h3 className="font-bold text-brand-900 border-b border-brand-100 pb-3">خياراتك المختارة</h3>
                    <div className="space-y-4">
                      {CATEGORIES.map(cat => (
                        <div key={cat.id} className="flex items-start gap-3">
                          <cat.icon size={18} className="text-brand-400 mt-1 shrink-0" />
                          <div>
                            <p className="text-xs text-brand-400 font-medium">{cat.title}</p>
                            <p className="text-sm text-brand-700">{prefs[cat.id as keyof TeacherPreferences]}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-brand-800 p-6 rounded-3xl text-white space-y-4 shadow-lg shadow-brand-200">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                      <Sparkles size={20} />
                    </div>
                    <h4 className="font-bold">نصيحة المعلم الخبير</h4>
                    <p className="text-brand-100 text-sm leading-relaxed">
                      تذكر أن أفضل طريقة تدريس هي التي تدمج بين عدة استراتيجيات وتراعي الفروق الفردية بين طلابك. لا تتردد في تطويع هذه المقترحات بما يناسب شخصيتك التعليمية.
                    </p>
                  </div>
                </div>

                {/* Results Content */}
                <div className="lg:col-span-2 bg-white p-8 md:p-12 rounded-[2rem] border border-brand-200 shadow-sm">
                  <div className="markdown-body prose prose-brand max-w-none">
                    <ReactMarkdown>{result}</ReactMarkdown>
                  </div>
                  
                  <div className="mt-12 pt-8 border-t border-brand-100 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-3 text-brand-600">
                      <CheckCircle2 className="text-green-600" />
                      <span className="text-sm font-medium">تم توليد هذه الاقتراحات بواسطة الذكاء الاصطناعي</span>
                    </div>
                    <button 
                      onClick={() => window.print()}
                      className="px-6 py-3 rounded-xl bg-brand-100 text-brand-800 font-bold hover:bg-brand-200 transition-colors flex items-center gap-2"
                    >
                      <span>طباعة المقترحات</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-4 py-12 border-t border-brand-200 text-center space-y-4">
        <p className="text-brand-400 text-sm">
          &copy; {new Date().getFullYear()} مساعد طرق التدريس الذكي. صُنع بكل حب لخدمة المعلمين.
        </p>
      </footer>
    </div>
  );
}
