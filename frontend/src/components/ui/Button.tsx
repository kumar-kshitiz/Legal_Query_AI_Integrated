import React from 'react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?:| 'solid'| 'outline'| 'secondary'| 'third'| 'Post_query'| 'Explore'| 'LearnMore'| 'Sec_LearnMore'| 'Blue'; 
};

export function Button({ children, className = '', variant = 'solid', ...props}: ButtonProps) {
  const base = 'rounded-lg px-4 py-2 font-bold transition';
  const styles = {
    solid:'bg-gradient-to-r from-[#FFBA49] to-[#99702C] text-white hover:brightness-120 hover:text-black',
    outline:'border-3 border-[#EDAD44] text-[#242F46] hover:bg-white hover:text-black hover:border-white',
    secondary:'transition-all duration-300 ease-in-out bg-white/50 text-black hover:bg-white hover:text-black',
    third:'transition-all duration-300 ease-in-out bg-[#D9D9D9] text-black hover:bg-white',
    LearnMore:'bg-[#657780] text-white rounded-full font-semibold hover:bg-gray-700',
    Explore:'border border-[#657780] border-3 rounded-full font-semibold hover:bg-gray-700 hover:border-gray-700 text-white',
    Sec_LearnMore:'bg-[#A4A9AD] text-white rounded-full font-semibold hover:bg-gray-700',
    Post_query:'rounded-xl bg-gradient-to-r from-[#EDAD44] to-[#805D22] text-white font-semibold shadow-[0_0_18.2px_0_rgba(234,171,67,1)] hover:brightness-130',
    Blue:'mt-6 px-4 py-2 bg-[#57C7FF] text-black font-bold rounded-md hover:opacity-90',
  };

  return (
    <button {...props} className={`${base} ${styles[variant]} ${className}`}>
      {children}
    </button>
  );
}
