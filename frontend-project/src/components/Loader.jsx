/**
 * Loader Component — animated spinner with optional text
 */

const Loader = ({ size = 'md', text = '' }) => {
  const ring = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-[3px]',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`${ring[size]} border-blue-200 border-t-blue-600 rounded-full animate-spin`} />
      {text && <p className="text-slate-500 text-sm font-medium">{text}</p>}
    </div>
  );
};

export default Loader;
