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
  stock_name TEXT NOT NULL,                        -- 銘柄名
  stock_code TEXT UNIQUE,                          -- 証券コード・ティッカー・投信コード
  asset_type TEXT NOT NULL,                        -- 'mutual_fund' | 'jp_stock' | 'us_stock' | 'etf'
  standard_price NUMERIC NOT NULL,                 -- 現在値（基準価額・株価）
  previous_price NUMERIC NOT NULL DEFAULT 0,       -- 前日比計算用の前日終値
  category TEXT NOT NULL,                          -- カテゴリ・セクター
  description TEXT,                                -- 一覧画面用の短い概要
  detail_summary TEXT,                             -- 詳細画面用の解説（特徴・リスク・配当方針など）
  dividend_yield NUMERIC(5, 2) NOT NULL DEFAULT 0, -- 配当・分配金利回り（%）
  expense_ratio NUMERIC(5, 3) NOT NULL DEFAULT 0,  -- 信託報酬（%：投信・ETF用）
  trading_unit INT NOT NULL DEFAULT 1,             -- 最低売買単位（日本株:100, 米国株:1, 投信:1）
  risk_level INT NOT NULL DEFAULT 3,               -- リスクレベル（1:低 〜 5:超高）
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
  description,
  detail_summary,
  dividend_yield,
  expense_ratio,
  trading_unit,
  risk_level
)
VALUES
  -- ==========================================
  -- 1. 投資信託・インデックス（分配金再投資型を想定し利回りは0、低コスト）
  -- ==========================================
  (
    'eMAXIS Core 全世界株式（オール・グローバル）', 'MF_ACWI', 'mutual_fund', 26850, 26620,
    '全世界株式・投資信託',
    '日本を含む先進国・新興国の株式に広く分散投資',
    'これ1本で世界中の約3,000銘柄に分散投資できる王道インデックスファンドです。特定の国や企業の不振による影響を抑えつつ、世界経済全体の成長を取り込むことを目指します。分配金は出さずに自動で再投資されるため、長期の資産形成（複利効果）に適しています。',
    0.00, 0.058, 1, 3
  ),
  (
    'eMAXIS Core 米国大型株500インデックス', 'MF_SP500', 'mutual_fund', 32400, 32150,
    '米国株式・投資信託',
    '米国の代表的な大型株500社の値動きに連動',
    '米国の主要産業を代表する大型優良企業500社で構成される指数（S&P500）への連動を目指します。世界的なIT企業からヘルスケア、金融まで幅広く網羅しており、高い成長性と実績を兼ね備えた人気ファンドです。',
    0.00, 0.093, 1, 3
  ),
  (
    'さくら・全米トータル株式インデックス', 'MF_VTI', 'mutual_fund', 29800, 29940,
    '米国株式・投資信託',
    '大型株から小型株まで米国株式市場のほぼ100%をカバー',
    'AppleやMicrosoftなどの超大型株だけでなく、将来成長が期待される中小型株も含めた約4,000社に丸ごと投資します。米国市場全体の成長を余すことなく享受したい投資家に選ばれています。',
    0.00, 0.094, 1, 3
  ),
  (
    'NextGen 米国メガテック10インデックス', 'MF_FANG', 'mutual_fund', 58200, 57400,
    '米国株式・投資信託',
    '次世代テクノロジーを牽引する米国主要10社に集中投資',
    'AI・クラウド・SNS・EVなど、現代のテクノロジーを支配する米国巨大テック企業10社に均等投資します。銘柄数が絞られているため通常のインデックスよりも値動き（ボラティリティ）が大きく、ハイリターンを狙う層に人気です。',
    0.00, 0.775, 1, 4
  ),
  (
    'ミナト・米国半導体トップ30インデックス', 'MF_SOX30', 'mutual_fund', 21400, 21750,
    '米国株式・投資信託',
    'AIやデジタル社会を支える米国主要半導体30社に連動',
    '生成AI、データセンター、自動運転に不可欠な半導体関連企業30社（SOX指数）に連動します。シリコンサイクルと呼ばれる好不況の波が激しく、短期間で大きく上昇・下落する傾向があります。',
    0.00, 0.495, 1, 4
  ),
  (
    'ミナト・日経225インデックスファンド', 'MF_N225', 'mutual_fund', 41200, 40890,
    '国内株式・投資信託',
    '東証プライム市場を代表する225銘柄に連動',
    '日本を代表する輸出企業やハイテク株など225社の株価平均（日経平均株価）に連動します。ニュースで毎日報道される指数のため値動きが把握しやすく、為替リスク（円高による目減り）がないのが特徴です。',
    0.00, 0.143, 1, 3
  ),
  (
    'eMAXIS Core 国内株式（TOPIX）', 'MF_TOPIX', 'mutual_fund', 27900, 27780,
    '国内株式・投資信託',
    '日本の株式市場全体の動きを示す東証株価指数に連動',
    '東証プライム市場のほぼ全銘柄（約1,600社以上）を対象とするTOPIXに連動します。日経225に比べて銀行・商社・内需関連株の比率が高く、日本経済全体の底上げを捉えるのに適しています。',
    0.00, 0.143, 1, 3
  ),
  (
    'NextGen インド成長株50インデックス', 'MF_IND50', 'mutual_fund', 18600, 18720,
    '新興国株式・投資信託',
    '高い経済成長が続くインドの代表50社に投資',
    '人口増加と中間層の拡大を背景に、高いGDP成長率を誇るインド市場の主要50社（Nifty50）に投資します。インフラ投資や金融のデジタル化が急加速していますが、新興国特有の通貨変動リスクも伴います。',
    0.00, 0.385, 1, 4
  ),
  (
    'Aoba・V・米国高配当株式ファンド', 'MF_VYM', 'mutual_fund', 16950, 16880,
    '米国株式・投資信託',
    '配当利回りの高い米国優良企業約400社に分散投資',
    '財務健全性が高く、市場平均以上の配当金を出し続けている米国企業約400社に投資します。値上がり益だけでなく安定したインカムゲイン（配当収益）を重視する投資家に向いています。',
    2.85, 0.132, 1, 3
  ),
  (
    'eMAXIS Core バランス（8資産均等型）', 'MF_BAL8', 'mutual_fund', 16400, 16350,
    'バランス・投資信託',
    '国内外の株式・債券・REITの8資産に12.5%ずつ均等投資',
    '国内・先進国・新興国の株式と債券、さらに国内外の不動産（REIT）の計8資産に12.5%ずつ均等に分散投資します。株式100%のファンドに比べて暴落時の下落幅がマイルドで、安定した運用を目指す初心者向けです。',
    0.00, 0.143, 1, 2
  ),

  -- ==========================================
  -- 2. 日本株（個別株：100株単位・配当利回りあり）
  -- ==========================================
  (
    'ミライ自動車', '7201', 'jp_stock', 2850, 2810,
    '日本株',
    '自動車',
    '世界トップクラスの販売台数を誇る大手自動車メーカー。ハイブリッド車と次世代EVの両輪でグローバル展開を進めています。海外売上比率が高いため、為替が円安に振れると業績・株価ともに上昇しやすい傾向があります。配当利回りも安定しています。',
    3.15, 0.000, 100, 4
  ),
  (
    'サクラ電機', '6758', 'jp_stock', 13400, 13520,
    '日本株',
    '電機・精密',
    'ゲーム・音楽・映画などのエンターテインメント事業と、スマートフォン向けイメージセンサー（半導体）を柱とするグローバル企業。景気敏感株の一面を持ちつつ、コンテンツIPの継続課金モデルで収益基盤を強化しています。',
    0.85, 0.000, 100, 4
  ),
  (
    'ヤマト通信', '9432', 'jp_stock', 165, 163.5,
    '日本株',
    '通信',
    '国内最大の通信インフラ企業。携帯電話や光回線による安定したストック収入を誇り、景気の悪化に強い「ディフェンシブ銘柄」の代表格です。100株あたり約1万6,500円から購入できるため、少額から始めたい個人投資家に人気です。',
    3.40, 0.000, 100, 3
  ),
  (
    '青空銀行', '8306', 'jp_stock', 1520, 1498,
    '日本株',
    '銀行・金融',
    '国内最大手のメガバンクグループ。日本銀行の金利引き上げ（利上げ）局面では、貸出金利の上昇による利ざや改善が期待され、株価が強く反応します。株主還元に積極的で、連続増配や自社株買いを積極的に行っています。',
    3.65, 0.000, 100, 4
  ),
  (
    '東海総合商事', '8058', 'jp_stock', 3180, 3210,
    '日本株',
    '総合商社・高配当',
    'エネルギー・金属資源から食品・コンビニ・インフラまで幅広く手掛ける総合商社。「累進配当政策（減配せず配当を維持または増配する方針）」を掲げており、長期保有目的の高配当株投資家に絶大な人気を誇ります。',
    3.80, 0.000, 100, 4
  ),
  (
    '日本半導体装置', '8035', 'jp_stock', 24600, 24150,
    '日本株',
    '半導体製造装置',
    '半導体を作るための精密製造装置で世界トップシェアを握る技術企業。1単元（100株）あたりの最低投資金額が約246万円と高額な「値がさ株」であり、日経平均株価への影響度が非常に大きい銘柄です。',
    2.10, 0.000, 100, 5
  ),
  (
    'ハヤブサ製薬', '4502', 'jp_stock', 4210, 4235,
    '日本株',
    '医薬品・ヘルスケア',
    'がん領域や希少疾患の治療薬に強みを持つ大手製薬会社。新薬開発の成否によって株価が動くことがありますが、景気に左右されにくい業種であり、4%を超える高い配当利回りが魅力のインカム銘柄です。',
    4.45, 0.000, 100, 3
  ),

  -- ==========================================
  -- 3. 米国株（個別株：1株単位・通貨はUSD想定）
  -- ==========================================
  (
    'Apex Cloud Inc.', 'APXC', 'us_stock', 420.50, 415.20,
    '米国株式',
    'クラウド',
    '法人向けクラウド基盤とビジネスソフトウェアで圧倒的シェアを持つテック大手。企業のDX需要と生成AIサービスの導入拡大により、高い利益率と安定したキャッシュフローを生み出しています。四半期ごとに連続増配を続けています。',
    0.72, 0.000, 1, 4
  ),
  (
    'Nova AI Corp.', 'NVAI', 'us_stock', 185.00, 181.40,
    '米国株式',
    'AI・半導体',
    'AI学習・データセンター向けGPU（画像処理半導体）で独占的な地位を築く急成長企業。配当よりも研究開発への再投資を優先する「グロース株（成長株）」の典型であり、決算発表のたびに株価が大きく変動します。',
    0.03, 0.000, 1, 5
  ),
  (
    'Evergreen Consumer', 'EVGC', 'us_stock', 68.40, 69.10,
    '米国株式',
    '生活必需品',
    '世界中のスーパーやドラッグストアに並ぶ飲料・日用品を展開するグローバル企業。不況時でも消費が落ちにくいため株価の下値抵抗力が強く、50年以上連続で増配を続ける「配当王」として知られています。',
    3.10, 0.000, 1, 2
  ),
  (
    'Solaris Energy', 'SLRE', 'us_stock', 112.80, 111.50,
    '米国株式',
    'クリーンエネルギー',
    '太陽光・風力発電などの再生可能エネルギー開発と電力供給を行う公益企業。データセンターの電力需要増という追い風がある一方、設備投資に多額の借り入れを行うため、米国の金利動向に株価が敏感に反応します。',
    2.95, 0.000, 1, 3
  ),
  (
    'Vanguardia FinTech', 'VGFT', 'us_stock', 245.10, 248.00,
    '米国株式',
    '決済・フィンテック',
    '世界200以上の国と地域で利用されるデジタル決済ネットワークを運営。世界中のキャッシュレス化に伴い、決済手数料収入が自動的に積み上がる高収益ビジネスモデルを持ちます。個人消費の動向と連動しやすい銘柄です。',
    0.80, 0.000, 1, 3
  ),

  -- ==========================================
  -- 4. ETF・レバレッジ・インバース型（注意喚起を詳述）
  -- ==========================================
  (
    'ブル2倍・ハイテク指数ファンド', '2865', 'etf', 4500, 4360,
    'レバレッジ',
    'ハイリスク・ハイテク',
    'ハイテク株指数の「日々の値動きの2倍」の投資成果を目指すレバレッジ型ETFです。上昇トレンドでは通常の2倍の速度で資産が増えますが、相場が上下に揉み合う（レンジ相場）と基準価額が徐々に目減りする「減価リスク」があります。',
    0.00, 0.880, 1, 5
  ),
  (
    '日経平均レバレッジ（2倍）ETF', '1570', 'etf', 26400, 25950,
    'レバレッジ',
    '日経平均の2倍の値動き',
    '日経平均株価の前日比変動率の「2倍」動くように設計された上場投資信託です。東証で最も売買代金が大きい人気銘柄の一つですが、長期保有には向かず、数日〜数週間の短期的な上昇局面を狙うトレードに適しています。',
    0.00, 0.880, 1, 5
  ),
  (
    '米国半導体ブル3倍ファンド', 'SOXL_SIM', 'etf', 5800, 6050,
    'レバレッジ',
    '超ハイリスク・3倍連動',
    '米国半導体指数の日々の値動きに対して「3倍」の連動を目指す超ハイリスク・ハイリターン商品。1日で10%〜20%以上価格が動くことも珍しくなく、暴落時には資産が短期間で半分以下になるリスクを十分に理解した上で扱う必要があります。',
    0.45, 0.760, 1, 5
  ),
  (
    '日経ダブルインバース（-2倍）ETF', '1357', 'etf', 320, 328,
    'インバース',
    '相場下落時に利益が出る逆連動',
    '日経平均株価が下がると逆に価格が上がる（日々の変動率のマイナス2倍）特殊なETFです。株価暴落時のリスクヘッジ（つなぎ売り）や下落トレンドでの利益獲得に使われますが、相場が右肩上がりの局面では大きく損失が膨らみます。',
    0.00, 0.880, 1, 5
  );

-- 株価履歴テーブル
CREATE TABLE IF NOT EXISTS price_histories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES brand_names(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL, -- 日足なら日付
  price NUMERIC NOT NULL, -- その時点での株価・基準価額
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- 同じ銘柄、同じ日時の重複防止
  UNIQUE (brand_id, recorded_at)
);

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
CREATE TABLE IF NOT EXISTS order_histories (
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

