"use client";

import { useState } from "react";

export default function Home() {
  const [battery, setBattery] = useState(50);

  let batteryColor = "bg-green-400";

  if (battery <= 20) {
    batteryColor = "bg-red-500";
  } else if (battery <= 50) {
    batteryColor = "bg-yellow-400";
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <h1 className="text-2xl font-bold mb-4">
        Low Battery
      </h1>

      <div className="w-64 h-24 border-2 border-black rounded">
        <div
          className={`h-full ${batteryColor}`} 
          style={{ width: `${battery}%` }}
        />
      </div>

      <p className="mt-2">
        残量：{battery}%
      </p>
    </main>
  );
}
