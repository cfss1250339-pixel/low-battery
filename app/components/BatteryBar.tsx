"use client";

type Props = {
  battery: number;
};

export default function BatteryBar({ battery }: Props) {
  let batteryColor = "bg-green-400";

  if (battery <= 20) {
    batteryColor = "bg-red-500";
  } else if (battery <= 50) {
    batteryColor = "bg-yellow-400";
  }

  return (
    <div className="w-64">
      <div className="h-24 border-2 border-black rounded">
        <div
          className={`h-full ${batteryColor}`}
          style={{ width: `${battery}%` }}
        />
      </div>
      <p className="mt-2 text-center">残量：{battery}%</p>
    </div>
  );
}
