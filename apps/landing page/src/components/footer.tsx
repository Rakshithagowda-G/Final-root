const links = [
    {
        title: 'Home',
        href: '#home',
    },
    {
        title: 'Courses',
        href: '#courses',
    },
    {
        title: 'How It Works',
        href: '#how-it-works',
    },
    {
        title: 'About Us',
        href: '#about',
    },
    {
        title: 'Pricing',
        href: '#pricing',
    },
]

export default function FooterSection() {
    return (
        <footer className="relative py-12 sm:py-14 md:py-16 lg:py-20 bg-black border-t border-zinc-800/80">
            {/* Background Effect */}
            <div className="absolute inset-0 bg-linear-to-t from-zinc-900/50 to-transparent pointer-events-none"></div>
            
            <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* Logo Section */}
                <div 
                    data-aos="fade-up"
                    data-aos-duration="800"
                    data-aos-offset="30"
                    data-aos-once="true"
                    className="mb-8 sm:mb-10 md:mb-12 -mt-6 sm:-mt-8 md:-mt-10"
                >
                    <a
                        href="/"
                        aria-label="Go home"
                        className="mx-auto flex items-center justify-center gap-2 sm:gap-3 w-fit hover:opacity-80 transition-opacity group"
                    >
                        <img 
                            src="/logo.png" 
                            alt="Eduverse Logo" 
                            className="h-8 sm:h-10 w-auto group-hover:scale-110 transition-transform"
                        />
                        <div className="h-6 sm:h-8 w-px bg-zinc-700"></div>
                        <span className="text-white text-xl sm:text-2xl font-bold tracking-tight">Eduverse</span>
                    </a>
                </div>

                {/* Navigation Links */}
                <nav 
                    data-aos="fade-up"
                    data-aos-duration="800"
                    data-aos-delay="100"
                    data-aos-offset="30"
                    className="mb-8 sm:mb-10 md:mb-12"
                >
                    <ul className="flex flex-wrap justify-center gap-x-4 sm:gap-x-6 md:gap-x-8 gap-y-3 sm:gap-y-4">
                        {links.map((link, index) => (
                            <li key={index}>
                                <a
                                    href={link.href}
                                    className="text-sm sm:text-base font-medium text-gray-400 hover:text-white transition-colors duration-200 whitespace-nowrap"
                                >
                                    {link.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Start Learning Section */}
                <section className='bg-black pt-0 pb-0'>
                    <div 
                        data-aos="fade-up"
                        data-aos-duration="1200"
                        data-aos-delay="200"
                        data-aos-offset="30" 
                        className='max-w-7xl mx-auto px-4 sm:px-6'
                    >
                        <div className='text-center mb-0'>
                            <h2 className='text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold uppercase tracking-tight mb-3 sm:mb-4 bg-linear-to-b from-white to-gray-800 bg-clip-text text-transparent leading-tight'>
                                Start Learning
                            </h2>
                            <p className='text-gray-500 text-sm sm:text-base md:text-lg'>
                                Join thousands of students advancing their careers
                            </p>
                        </div>
                    </div>
                </section>

                {/* Divider */}
                <div 
                    data-aos="fade"
                    data-aos-duration="800"
                    data-aos-delay="300"
                    data-aos-offset="30"
                    className="my-8 sm:my-10 md:my-12 h-px bg-linear-to-r from-transparent via-zinc-800 to-transparent"
                />

                {/* Social Media Links */}
                <div 
                    className="mb-6 sm:mb-8"
                >
                    <div className="flex flex-wrap justify-center gap-3 sm:gap-4 md:gap-6">
                        <a
                            href="#"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="X/Twitter"
                            className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-zinc-900 border border-zinc-800 text-gray-400 hover:text-white hover:border-zinc-700 hover:scale-110 active:scale-95 transition-all duration-200"
                        >
                            <svg className="w-4 h-4 sm:w-5 sm:h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M10.488 14.651L15.25 21h7l-7.858-10.478L20.93 3h-2.65l-5.117 5.886L8.75 3h-7l7.51 10.015L2.32 21h2.65zM16.25 19L5.75 5h2l10.5 14z"></path>
                            </svg>
                        </a>
                        <a
                            href="#"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="LinkedIn"
                            className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-zinc-900 border border-zinc-800 text-gray-400 hover:text-white hover:border-zinc-700 hover:scale-110 active:scale-95 transition-all duration-200"
                        >
                            <svg className="w-4 h-4 sm:w-5 sm:h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z"></path>
                            </svg>
                        </a>
                        <a
                            href="#"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Facebook"
                            className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-zinc-900 border border-zinc-800 text-gray-400 hover:text-white hover:border-zinc-700 hover:scale-110 active:scale-95 transition-all duration-200"
                        >
                            <svg className="w-4 h-4 sm:w-5 sm:h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95"></path>
                            </svg>
                        </a>
                        <a
                            href="#"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Threads"
                            className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-zinc-900 border border-zinc-800 text-gray-400 hover:text-white hover:border-zinc-700 hover:scale-110 active:scale-95 transition-all duration-200"
                        >
                            <svg className="w-4 h-4 sm:w-5 sm:h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.25 8.505c-1.577-5.867-7-5.5-7-5.5s-7.5-.5-7.5 8.995s7.5 8.996 7.5 8.996s4.458.296 6.5-3.918c.667-1.858.5-5.573-6-5.573c0 0-3 0-3 2.5c0 .976 1 2 2.5 2s3.171-1.027 3.5-3c1-6-4.5-6.5-6-4" color="currentColor"></path>
                            </svg>
                        </a>
                        <a
                            href="#"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Instagram"
                            className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-zinc-900 border border-zinc-800 text-gray-400 hover:text-white hover:border-zinc-700 hover:scale-110 active:scale-95 transition-all duration-200"
                        >
                            <svg className="w-4 h-4 sm:w-5 sm:h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4zm9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8A1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5a5 5 0 0 1-5 5a5 5 0 0 1-5-5a5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3a3 3 0 0 0 3 3a3 3 0 0 0 3-3a3 3 0 0 0-3-3"></path>
                            </svg>
                        </a>
                        <a
                            href="#"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="TikTok"
                            className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-zinc-900 border border-zinc-800 text-gray-400 hover:text-white hover:border-zinc-700 hover:scale-110 active:scale-95 transition-all duration-200"
                        >
                            <svg className="w-4 h-4 sm:w-5 sm:h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6c0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64c0 3.33 2.76 5.7 5.69 5.7c3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48"></path>
                            </svg>
                        </a>
                    </div>
                </div>

                {/* Copyright */}
                <div 
                    data-aos="fade-up"
                    data-aos-duration="800"
                    data-aos-delay="400"
                    data-aos-offset="30"
                    className="text-center"
                >
                    <p className="text-xs sm:text-sm text-gray-500">
                        © {new Date().getFullYear()} <span className="font-semibold text-gray-400">Eduverse</span>. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    )
}
