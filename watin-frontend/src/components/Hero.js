'use client';
import { useApp } from './Providers';

export default function Hero() {
  const { t } = useApp();

  return (
    <section className="relative overflow-hidden bg-[#F8F6FC] py-16 lg:py-24">
      <div className="container-page relative grid lg:grid-cols-2 gap-12 items-center">
        
        {/* النصوص */}
        <div className="text-center lg:text-start order-2 lg:order-1 motion-safe:animate-fade-in-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-medium text-brand-700">
            ✨ {t('hero.badge')}
          </span>
          
          <h1 className="mt-6 text-5xl font-bold leading-tight text-brand-900 sm:text-6xl lg:text-7xl">
            {t('hero.title.line1')} <br />
            {/* <span className="text-brand-500">{t('hero.title.line2')}</span> */}
          </h1>
          <h1 className="mt-6 text-5xl font-bold leading-tight text-brand-900 sm:text-6xl lg:text-7xl"><span className="text-brand-500">{t('hero.title.line2')}</span></h1>
          
          <p className="mt-6 max-w-md mx-auto lg:mx-0 text-lg text-muted leading-relaxed">
            {t('hero.desc')}
          </p>
          
          <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
            <a href="#catalog" className="btn btn-primary px-8 py-3.5 text-base rounded-full">
              {t('hero.shopNow')} ←
            </a>
          </div>
        </div>

        {/* الصورة */}
        <div className="relative order-1 lg:order-2 flex justify-center lg:justify-end motion-safe:animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-brand-100/50 rounded-full blur-3xl" />
          
          <div className="relative w-full max-w-md aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white">
            <img 
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1000&auto=format&fit=crop" 
              alt="Fashion Model"
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="absolute top-10 right-10 text-brand-500 animate-pulse">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
            </svg>
          </div>
        </div>

      </div>
    </section>
  );
}