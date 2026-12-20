export default function RootLayout({ children }) {
return (
        <div className="font-sans antialiased min-h-screen ">
                <nav className="fixed top-0 pt-1 md:px-4  px-2 py-3 flex md:justify-start justify-center items-center md:bg-transparent bg-white   min-w-full">
                                <div className=" flex w-fit  items-center justify-between px-5 sm:px-8">
                                <a href="/" className="flex items-center w-fit" aria-label="FreelanceHub home">
                                <img
                                src="/Hemma.svg"
                                alt="FreelanceHub Logo"
                                className="size-15 scale-125"
                                />
                                </a>
                                </div>
                </nav>
                {children}
        </div>
)
}