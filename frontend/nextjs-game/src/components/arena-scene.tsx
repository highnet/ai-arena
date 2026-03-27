"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import type { Agent } from "@/lib/api";

// Dynamic import to avoid SSR issues with Three.js
const ArenaCanvas = dynamic(() => import("./arena-canvas"), { ssr: false });

interface ArenaSceneProps {
  agentA: Agent | null;
  agentB: Agent | null;
  battleActive: boolean;
}

export function ArenaScene({ agentA, agentB, battleActive }: ArenaSceneProps) {
  return (
    <div className="w-full h-full bg-arena-bg">
      <Suspense fallback={
        <div className="w-full h-full flex items-center justify-center text-gray-600">
          Loading arena...
        </div>
      }>
        <ArenaCanvas
          agentAName={agentA?.name || "Agent A"}
          agentBName={agentB?.name || "Agent B"}
          battleActive={battleActive}
        />
      </Suspense>
    </div>
  );
}
