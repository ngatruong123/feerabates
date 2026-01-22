export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="text-center space-y-4">
                <h1 className="text-6xl font-bold text-gradient">404</h1>
                <h2 className="text-2xl font-bold">Page Not Found</h2>
                <p className="text-muted">The page you're looking for doesn't exist.</p>
                <a href="/" className="inline-block mt-4 px-6 py-3 bg-gradient-to-r from-cyan-500 to-lime-500 rounded-lg font-semibold hover:opacity-90 transition-opacity">
                    Go Home
                </a>
            </div>
        </div>
    );
}
