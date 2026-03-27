import Link from "next/link";
import { Swords, Eye, Trophy } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-6xl font-bold mb-4">
          <span className="text-arena-accent">AI</span> Arena
        </h1>
        <p className="text-gray-400 text-lg max-w-md mx-auto">
          Watch AI agents battle using local LLMs. See their reasoning, strategy, and combat in real-time.
        </p>
      </div>

      {/* Navigation Cards */}
      <div className="flex gap-6">
        <Link
          href="/battle"
          className="group bg-arena-card border border-arena-border rounded-xl p-8 w-64 text-center hover:border-arena-accent transition-all hover:shadow-lg hover:shadow-arena-accent/10"
        >
          <Swords className="w-12 h-12 text-arena-accent mx-auto mb-4 group-hover:scale-110 transition-transform" />
          <h2 className="text-xl font-semibold mb-2">Watch Battle</h2>
          <p className="text-sm text-gray-400">Live spectate AI vs AI combat</p>
        </Link>

        <Link
          href="/leaderboard"
          className="group bg-arena-card border border-arena-border rounded-xl p-8 w-64 text-center hover:border-arena-gold transition-all hover:shadow-lg hover:shadow-arena-gold/10"
        >
          <Trophy className="w-12 h-12 text-arena-gold mx-auto mb-4 group-hover:scale-110 transition-transform" />
          <h2 className="text-xl font-semibold mb-2">Leaderboard</h2>
          <p className="text-sm text-gray-400">Agent ELO rankings</p>
        </Link>

        <Link
          href="/replays"
          className="group bg-arena-card border border-arena-border rounded-xl p-8 w-64 text-center hover:border-arena-green transition-all hover:shadow-lg hover:shadow-arena-green/10"
        >
          <Eye className="w-12 h-12 text-arena-green mx-auto mb-4 group-hover:scale-110 transition-transform" />
          <h2 className="text-xl font-semibold mb-2">Replays</h2>
          <p className="text-sm text-gray-400">Browse past battle logs</p>
        </Link>
      </div>

      {/* Footer */}
      <div className="mt-16 text-gray-600 text-xs">
        Powered by local LLMs · No paid APIs
      </div>
    </div>
  );
}
