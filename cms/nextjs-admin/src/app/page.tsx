import { Swords, Users, Activity } from "lucide-react";

export default function HomePage() {
  const cards = [
    { title: "Agents", desc: "Create and manage AI battle agents", icon: Users, href: "/agents" },
    { title: "Battles", desc: "View battle history and logs", icon: Swords, href: "/battles" },
    { title: "Live", desc: "Watch battles in real-time", icon: Activity, href: "/live" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">AI Arena — Admin Dashboard</h1>
      <p className="text-gray-400 mb-8">Manage agents, battles, and moves</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <a
            key={card.title}
            href={card.href}
            className="bg-arena-card border border-arena-border rounded-lg p-6 hover:border-arena-accent transition-colors"
          >
            <card.icon className="w-8 h-8 text-arena-accent mb-3" />
            <h2 className="text-lg font-semibold mb-1">{card.title}</h2>
            <p className="text-sm text-gray-400">{card.desc}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
