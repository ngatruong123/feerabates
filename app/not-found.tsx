import Link from 'next/link';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'vietnamese'] });

export default function NotFound() {
    return (
        <html lang="vi" className={inter.className}>
            <body className="bg-black text-white antialiased font-sans">
                <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-black via-zinc-900 to-black relative">
                    {/* Background decoration */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-lime-400/10 rounded-full blur-2xl" />
                        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-400/10 rounded-full blur-2xl" />
                    </div>

                    <div className="relative text-center space-y-6 max-w-md mx-auto z-10">
                        {/* 404 Number */}
                        <div className="relative">
                            <h1 className="text-[120px] sm:text-[180px] font-black leading-none bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-lime-400 to-cyan-400">
                                404
                            </h1>
                            <div className="absolute inset-0 text-[120px] sm:text-[180px] font-black leading-none text-lime-400/20 blur-xl -z-10">
                                404
                            </div>
                        </div>

                        {/* Message */}
                        <div className="space-y-3">
                            <h2 className="text-2xl sm:text-3xl font-bold text-white">
                                Trang không tìm thấy
                            </h2>
                            <p className="text-white/60 text-lg">
                                Xin lỗi, trang bạn đang tìm không tồn tại hoặc đã bị di chuyển.
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                            <Link
                                href="/"
                                className="px-8 py-3.5 bg-gradient-to-r from-cyan-400 to-lime-400 text-black font-semibold rounded-xl hover:shadow-lg hover:shadow-lime-400/25 transition-all duration-300 hover:scale-105"
                            >
                                Về Trang Chủ
                            </Link>
                            <Link
                                href="/exchanges"
                                className="px-8 py-3.5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/5 hover:border-lime-400/50 transition-all duration-300"
                            >
                                Xem Sàn Giao Dịch
                            </Link>
                        </div>

                        {/* Additional Help */}
                        <p className="text-white/40 text-sm pt-6">
                            Cần trợ giúp?{' '}
                            <a href="mailto:support@tradingheist.io" className="text-lime-400 hover:underline">
                                Liên hệ hỗ trợ
                            </a>
                        </p>
                    </div>
                </div>
            </body>
        </html>
    );
}
