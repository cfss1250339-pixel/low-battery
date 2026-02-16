"use client";

import { useEffect, useState } from "react";

type Activity = {
  name: string;
  rate: number;
};

type HistoryItem =
  | {
      type: "recover";
      date: string;
      beforeBattery: number;
      sleepHours: number;
      recoveryRate: number;
      amount: number;
    }
  | {
      type: "consume";
      date: string;
      beforeBattery: number;
      activityName: string;
      amount: number;
    };

const todayString = () =>
  new Date().toISOString().slice(0, 10);

export default function Home() {
  const [battery, setBattery] = useState(80);
  const [sleepHours, setSleepHours] = useState(8);
  const [recoveryRate, setRecoveryRate] = useState(10);
  const [activities, setActivities] = useState<Activity[]>([
    { name: "授業", rate: 5 },
    { name: "バイト", rate: 10 },
  ]);
  const [selectedActivity, setSelectedActivity] =
    useState<Activity>(activities[0]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [openMenu, setOpenMenu] = useState(false);
  const [menuTab, setMenuTab] =
    useState<"recover" | "consume" | "history">("recover");

  const [showMessage, setShowMessage] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("low-battery-v2");
    if (!saved) return;
    const data = JSON.parse(saved);
    setBattery(data.battery ?? 80);
    setRecoveryRate(data.recoveryRate ?? 10);
    setActivities(data.activities ?? []);
    setHistory(data.history ?? []);
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "low-battery-v2",
      JSON.stringify({
        battery,
        recoveryRate,
        activities,
        history,
      })
    );
  }, [battery, recoveryRate, activities, history]);

  const clampBattery = (v: number) =>
    Math.max(0, Math.min(v, 100));

  const today = todayString();
  const todayHistory = history.filter((h) => h.date === today);
  const pastHistory = history.filter((h) => h.date !== today);

  const recoverBattery = () => {
    const amount = sleepHours * recoveryRate;
    setHistory((h) => [
      ...h,
      {
        type: "recover",
        date: today,
        beforeBattery: battery,
        sleepHours,
        recoveryRate,
        amount,
      },
    ]);
    setBattery(clampBattery(battery + amount));
  };

  const consumeBattery = () => {
    const amount = selectedActivity.rate;
    setHistory((h) => [
      ...h,
      {
        type: "consume",
        date: today,
        beforeBattery: battery,
        activityName: selectedActivity.name,
        amount,
      },
    ]);
    setBattery(clampBattery(battery - amount));
  };

  // ★ 修正箇所：履歴削除時は80%から再計算
  const deleteTodayHistory = (index: number) => {
    const target = todayHistory[index];
    if (!target) return;

    const nextTodayHistory = todayHistory.filter(
      (_, i) => i !== index
    );

    let recalculatedBattery = 80;

    for (const h of nextTodayHistory) {
      if (h.type === "recover") {
        recalculatedBattery += h.amount;
      } else {
        recalculatedBattery -= h.amount;
      }
      recalculatedBattery = clampBattery(recalculatedBattery);
    }

    setBattery(recalculatedBattery);
    setHistory((prev) =>
      prev.filter((h) => h !== target)
    );
  };

  let batteryColor = "bg-green-400";
  if (battery <= 20) batteryColor = "bg-red-500";
  else if (battery <= 50) batteryColor = "bg-yellow-400";

  let message = "少し散歩でもどう？";
  if (battery <= 20) message = "今日はもう休もう";
  else if (battery <= 50) message = "無理をしないことが大事";

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Low Battery</h1>
        <button
          onClick={() => setOpenMenu(!openMenu)}
          className="text-2xl"
        >
          ☰
        </button>
      </div>

      {openMenu && (
        <div className="mb-6 p-4 bg-white border rounded">
          <div className="flex flex-col gap-2 mb-4">
            <button onClick={() => setMenuTab("recover")} className="text-left underline">
              回復力設定
            </button>
            <button onClick={() => setMenuTab("consume")} className="text-left underline">
              消耗率設定
            </button>
            <button onClick={() => setMenuTab("history")} className="text-left underline">
              履歴閲覧
            </button>
          </div>

          {menuTab === "recover" && (
            <div>
              <label className="block mb-1">回復力</label>
              <input
                type="number"
                min={0}
                value={recoveryRate}
                onChange={(e) => setRecoveryRate(Number(e.target.value))}
                className="border px-2 py-1 w-24"
              />
            </div>
          )}

          {menuTab === "consume" && (
            <div>
              {activities.map((a, i) => (
                <div key={a.name} className="flex justify-between mb-2">
                  <span>{a.name}</span>
                  <input
                    type="number"
                    min={0}
                    value={a.rate}
                    onChange={(e) => {
                      const next = [...activities];
                      next[i] = { ...a, rate: Number(e.target.value) };
                      setActivities(next);
                    }}
                    className="border px-2 py-1 w-20"
                  />
                </div>
              ))}
            </div>
          )}

          {menuTab === "history" && (
            <ul className="text-sm space-y-1">
              {pastHistory.length === 0 ? (
                <p className="text-gray-500">過去の履歴はない</p>
              ) : (
                pastHistory.map((h, i) => (
                  <li key={i} className="border px-2 py-1 rounded">
                    {h.date}：
                    {h.type === "recover"
                      ? `回復 +${h.amount}`
                      : `消耗 -${h.amount}`}
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}

      <div className="w-64 h-24 border-2 border-black rounded mx-auto">
        <div
          className={`h-full ${batteryColor}`}
          style={{ width: `${battery}%` }}
        />
      </div>
      <p className="text-center mt-2">残量：{battery}%</p>

      <div className="mt-8 max-w-md mx-auto grid grid-cols-2 gap-x-4 gap-y-3 items-end translate-x-15">
        <div>
          <label className="block mb-1 font-bold">睡眠時間</label>
          <div className="flex items-center gap-1">
            <input
              type="number"
              min={0}
              value={sleepHours}
              onChange={(e) => setSleepHours(Number(e.target.value))}
              className="border px-2 py-1 w-24"
            />
            <span>時間</span>
          </div>
        </div>

        <button onClick={recoverBattery} className="h-10 w-20 bg-blue-500 text-white rounded">
          回復
        </button>

        <div>
          <label className="block mb-1 font-bold">活動</label>
          <select
            value={selectedActivity.name}
            onChange={(e) =>
              setSelectedActivity(
                activities.find((a) => a.name === e.target.value) as Activity
              )
            }
            className="border px-2 py-1 w-24"
          >
            {activities.map((a) => (
              <option key={a.name} value={a.name}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <button onClick={consumeBattery} className="h-10 w-20 bg-gray-500 text-white rounded">
          消耗
        </button>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          className="px-6 py-2 bg-gray-300 rounded"
          onClick={() => setShowMessage(true)}
        >
          活動終了
        </button>
      </div>

      {showMessage && (
        <div className="mt-4 text-center text-2xl font-bold">
          {message}
        </div>
      )}

      <div className="mt-8 max-w-md mx-auto">
        <h2 className="font-bold mb-2">今日の履歴</h2>
        {todayHistory.length === 0 ? (
          <p className="text-sm text-gray-500">まだ操作していない</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {todayHistory.map((h, i) => (
              <li key={i} className="border px-2 py-1 rounded flex justify-between">
                <span>
                  {h.type === "recover"
                    ? `回復 +${h.amount}`
                    : `消耗 -${h.amount}`}
                </span>
                <button
                  onClick={() => deleteTodayHistory(i)}
                  className="text-xs text-red-500"
                >
                  削除
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}