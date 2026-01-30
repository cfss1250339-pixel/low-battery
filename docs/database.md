# ER Diagram / Database Design（Low Battery）

本アプリではログイン機能を設けず、データはブラウザの LocalStorage に保存する。
そのため、以下は「論理的なデータ構造」を示す。

---

## BatteryStatus（バッテリー状態）

| 物理名 | 論理名 | 型 | キー | NULL | 備考 |
|------|------|----|----|----|----|
| battery_id | バッテリーID | string | PK | NG | 固定値（"main"） |
| current_level | 現在バッテリー | number |  | NG | 0〜100 |
| last_updated | 最終更新日時 | string |  | NG | ISO形式 |

---

## ConsumptionSetting（消耗率設定）

| 物理名 | 論理名 | 型 | キー | NULL | 備考 |
|------|------|----|----|----|----|
| setting_id | 設定ID | string | PK | NG | UUID |
| name | 項目名 | string |  | NG | 授業・バイト等 |
| rate | 消耗率 | number |  | NG | % / 時間 |
| is_active | 有効フラグ | boolean |  | NG | 使用中かどうか |

---

## BatteryHistory（バッテリー履歴）

| 物理名 | 論理名 | 型 | キー | NULL | 備考 |
|------|------|----|----|----|----|
| history_id | 履歴ID | string | PK | NG | UUID |
| level | バッテリー残量 | number |  | NG | 記録時の残量 |
| recorded_at | 記録日時 | string |  | NG | ISO形式 |

---

## テーブル関係（論理）

- BatteryStatus は常に1件のみ存在する
- ConsumptionSetting は最大5件まで登録可能
- BatteryHistory は日単位で履歴を保存する
