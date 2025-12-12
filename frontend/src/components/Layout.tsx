import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
// import Background from './Background';
// import ScrollToTop from './ScrollToTop';

const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="min-h-screen bg-black text-white relative overflow-hidden font-sans flex flex-col">
            {/* Background Grid */}
            <div className="absolute inset-0 grid-bg z-0 pointer-events-none" />

            {/* Ambient Glows */}
            <div className="fixed top-0 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px] pointer-events-none z-0" />
            <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[128px] pointer-events-none z-0" />

            <Navbar />

            <main className="relative z-10 pt-24 px-4 sm:px-6 lg:px-8 pb-20 flex-grow">
                {children}
            </main>

            {/* <ScrollToTop /> */}
            <Footer />
        </div>
    );
};

export default Layout;
