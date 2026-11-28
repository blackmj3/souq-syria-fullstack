/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Tajawal', 'system-ui', 'sans-serif'] },
      colors: {
        // أخضر زمردي: الهوية والثقة
        brand: { 50:'#effaf5',100:'#d7f3e5',200:'#b1e6cd',300:'#7dd2ae',400:'#46b78c',500:'#229c73',600:'#137e5c',700:'#106449',800:'#0f503b',900:'#0d4231' },
        // زعفراني: أزرار العمل الرئيسية
        accent: { 50:'#fff8eb',100:'#ffecc6',200:'#ffd688',300:'#ffbb4a',400:'#ffa01f',500:'#f58307',600:'#d96302',700:'#b44606',800:'#92370b',900:'#782f0c' },
        // رمادي بارد: النصوص والخلفيات
        ink: { 50:'#f5f7f8',100:'#eceff2',200:'#dde2e8',300:'#c3cbd5',400:'#8f9bac',500:'#67758a',600:'#4d5a6e',700:'#3b4657',800:'#262f3d',900:'#141a24' }
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20,26,36,.05), 0 2px 10px rgba(20,26,36,.05)',
        lift: '0 18px 44px -14px rgba(20,26,36,.28)',
        'glow-brand': '0 8px 22px -8px rgba(19,126,92,.55), inset 0 1px 0 rgba(255,255,255,.18)',
        'glow-warm': '0 8px 22px -8px rgba(245,131,7,.6), inset 0 1px 0 rgba(255,255,255,.22)',
        'glow-danger': '0 8px 22px -8px rgba(220,38,38,.5), inset 0 1px 0 rgba(255,255,255,.15)'
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { transform: 'translateY(18px)', opacity: 0 }, '100%': { transform: 'translateY(0)', opacity: 1 } },
        float: { '0%,100%': { transform: 'translateY(0) rotate(var(--r,0deg))' }, '50%': { transform: 'translateY(-10px) rotate(var(--r,0deg))' } },
        shimmer: { '0%': { backgroundPosition: '200% 0' }, '100%': { backgroundPosition: '-200% 0' } },
        pop: {
          '0%': { transform: 'scale(.85)', opacity: 0 },
          '60%': { transform: 'scale(1.04)', opacity: 1 },
          '100%': { transform: 'scale(1)' }
        }
      },
      animation: {
        'fade-in': 'fadeIn .35s ease-out both',
        'slide-up': 'slideUp .4s ease-out both',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
        pop: 'pop .35s ease-out both'
      }
    }
  },
  plugins: []
};