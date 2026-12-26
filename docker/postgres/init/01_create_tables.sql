-- usersテーブル
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT,
  name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  role VARCHAR(20) NOT NULL DEFAULT 'user',
  daily_summary_notification BOOLEAN NOT NULL DEFAULT FALSE,
  price_flunctuation_alert BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 認証コードテーブル
CREATE TABLE IF NOT EXISTS password_reset_code (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 銘柄テーブル
CREATE TABLE IF NOT EXISTS brand_names (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stock_name TEXT NOT NULL, -- 株名
  stock_code TEXT UNIQUE, -- 証券コード
  asset_type TEXT NOT NULL, -- 投資信託か個別株か
  standard_price NUMERIC NOT NULL,
  previous_price NUMERIC NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO brand_names (
  stock_name,
  stock_code,
  asset_type,
  standard_price,
  previous_price,
  category,
  description
)
VALUES
  -- 投資信託（架空の投信コード・ティッカーを付与）
  ('eMAXIS Core 全世界株式（オール・グローバル）', 'MF_ACWI', 'mutual_fund', 26850, 26620, '全世界株式・投資信託', '日本を含む先進国・新興国の株式に広く分散投資'),
  ('eMAXIS Core 米国大型株500インデックス', 'MF_SP500', 'mutual_fund', 32400, 32150, '米国株式・投資信託', '米国の代表的な大型株500社の値動きに連動'),
  ('さくら・全米トータル株式インデックス', 'MF_VTI', 'mutual_fund', 29800, 29940, '米国株式・投資信託', '大型株から小型株まで米国株式市場のほぼ100%をカバー'),
  ('NextGen 米国メガテック10インデックス', 'MF_FANG', 'mutual_fund', 58200, 57400, '米国株式・投資信託', '次世代テクノロジーを牽引する米国主要10社に集中投資'),
  ('ミナト・米国半導体トップ30インデックス', 'MF_SOX30', 'mutual_fund', 21400, 21750, '米国株式・投資信託', 'AIやデジタル社会を支える米国主要半導体30社に連動'),
  ('ミナト・日経225インデックスファンド', 'MF_N225', 'mutual_fund', 41200, 40890, '国内株式・投資信託', '東証プライム市場を代表する225銘柄に連動'),
  ('eMAXIS Core 国内株式（TOPIX）', 'MF_TOPIX', 'mutual_fund', 27900, 27780, '国内株式・投資信託', '日本の株式市場全体の動きを示す東証株価指数に連動'),
  ('NextGen インド成長株50インデックス', 'MF_IND50', 'mutual_fund', 18600, 18720, '新興国株式・投資信託', '高い経済成長が続くインドの代表50社に投資'),
  ('Aoba・V・米国高配当株式ファンド', 'MF_VYM', 'mutual_fund', 16950, 16880, '米国株式・投資信託', '配当利回りの高い米国優良企業約400社に分散投資'),
  ('eMAXIS Core バランス（8資産均等型）', 'MF_BAL8', 'mutual_fund', 16400, 16350, 'バランス・投資信託', '国内外の株式・債券・REITの8資産に12.5%ずつ均等投資'),

  -- 日本株（4桁の証券コード）
  ('ミライ自動車', '7201', 'jp_stock', 2850, 2810, '日本株', '自動車'),
  ('サクラ電機', '6758', 'jp_stock', 13400, 13520, '日本株', '電機・精密'),
  ('ヤマト通信', '9432', 'jp_stock', 165, 163.5, '日本株', '通信'),
  ('青空銀行', '8306', 'jp_stock', 1520, 1498, '日本株', '銀行・金融'),
  ('東海総合商事', '8058', 'jp_stock', 3180, 3210, '日本株', '総合商社・高配当'),
  ('日本半導体装置', '8035', 'jp_stock', 24600, 24150, '日本株', '半導体製造装置'),
  ('ハヤブサ製薬', '4502', 'jp_stock', 4210, 4235, '日本株', '医薬品・ヘルスケア'),

  -- 米国株（ティッカーシンボル）
  ('Apex Cloud Inc.', 'APXC', 'us_stock', 420.50, 415.20, '米国株式', 'クラウド'),
  ('Nova AI Corp.', 'NVAI', 'us_stock', 185.00, 181.40, '米国株式', 'AI・半導体'),
  ('Evergreen Consumer', 'EVGC', 'us_stock', 68.40, 69.10, '米国株式', '生活必需品'),
  ('Solaris Energy', 'SLRE', 'us_stock', 112.80, 111.50, '米国株式', 'クリーンエネルギー'),
  ('Vanguardia FinTech', 'VGFT', 'us_stock', 245.10, 248.00, '米国株式', '決済・フィンテック'),

  -- ETF・レバレッジ・インバース
  ('ブル2倍・ハイテク指数ファンド', '2865', 'etf', 4500, 4360, 'レバレッジ', 'ハイリスク・ハイテク'),
  ('日経平均レバレッジ（2倍）ETF', '1570', 'etf', 26400, 25950, 'レバレッジ', '日経平均の2倍の値動き'),
  ('米国半導体ブル3倍ファンド', 'SOXL_SIM', 'etf', 5800, 6050, 'レバレッジ', '超ハイリスク・3倍連動'),
  ('日経ダブルインバース（-2倍）ETF', '1357', 'etf', 320, 328, 'インバース', '相場下落時に利益が出る逆連動');

-- お気に入りテーブル
CREATE TABLE IF NOT EXISTS favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  brand_id UUID NOT NULL REFERENCES brand_names(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, brand_id)
);

-- 保有銘柄テーブル
CREATE TABLE IF NOT EXISTS stock_held (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  brand_id UUID NOT NULL REFERENCES brand_names(id) ON DELETE CASCADE,
  quantity NUMERIC NOT NULL DEFAULT 0, -- 保有数量（株数・口数）
  average_price NUMERIC NOT NULL DEFAULT 0, -- 平均取得単価(購入時点)
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, brand_id)
);

-- 注文履歴テーブル
CREATE TABLE IF NOT EXISTS order_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  brand_id UUID NOT NULL REFERENCES brand_names(id) ON DELETE CASCADE,
  side VARCHAR(10) NOT NULL, -- 「売り」か「買い」か
  quantity NUMERIC NOT NULL, -- 保有数量（株数・口数）
  unit_price NUMERIC NOT NULL, -- 購入時の単価
  total_amount NUMERIC NOT NULL, -- 購入した合計金額
  idempotency_key UUID NOT NULL UNIQUE, -- 冪等性キー（二重処理禁止）
  created_at TIMESTAMPTZ NOT null DEFAULT CURRENT_TIMESTAMP
);

