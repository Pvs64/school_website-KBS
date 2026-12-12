const PageHero = ({
  eyebrow,
  title,
  highlight,
  description,
  children,
  align = 'center',
  gradient = 'from-blue-900 via-indigo-900 to-purple-900',
}) => {
  const isCenter = align === 'center';

  return (
    <section className={`relative overflow-hidden bg-gradient-to-r ${gradient} text-white pt-14 pb-20 md:pt-20 md:pb-24`}>
      <div className="container relative mx-auto px-4 max-w-6xl">
        <div className={isCenter ? 'text-center max-w-3xl mx-auto' : 'max-w-3xl'}>
          {eyebrow && (
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-blue-200 mb-2.5">
              {eyebrow}
            </p>
          )}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
            {title}{' '}
            {highlight && (
              <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
                {highlight}
              </span>
            )}
          </h1>
          {description && (
            <p className={`text-sm md:text-base text-blue-100 ${isCenter ? 'mx-auto max-w-2xl' : 'max-w-2xl'}`}>
              {description}
            </p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
};

export default PageHero;
