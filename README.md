# deen.customjapan.net（試作）

DEEN 正規代理店（カスタムジャパン）の売場サイトの試作です。HTML・CSS・JavaScript だけで動きます（外部ライブラリなし。フォントのみ Google Fonts）。

## このリポジトリに入れていないもの

公開できないデータは入れていません。

| 入れていないもの | 理由 | 代わりに入っているもの |
|---|---|---|
| 素材の原本 | サイト表示用に選んだ素材を使用するため | DEEN のロゴ、ブランド画像、商品写真 |
| 社内の商品マスター（CSV）と、そこから作った全商品のデータ | 社内データのため | サンプル14件（品番・商品名・種類・差込角だけ。価格と在庫は入れていない） |
| 先方確認用の表示、確認用の1ファイル版、作業用のファイル | 確認のためだけのもの | — |

`.gitignore` で、CSV・素材の原本・取得した商品画像・作業用ファイルを入れないようにしています。

## ファイル

| パス | 中身 |
|---|---|
| `index.html` | トップ（2026/11/26 から DEEN だけのサイト。入口と DEEN.J は外した） |
| `deen.html`・`gate.html` | 古いリンク用。トップへ移すだけ |
| `products.html` | 商品一覧（ブランド切り替え・種類・差込角・在庫・品番や商品名で絞り込み） |
| `product.html` | 商品ページ（`product.html#品番`。品番の / などは - に置き換え） |
| `about.html` | ブランドストーリー（DEEN・歩み・正規代理店として） |
| `news.html` | お知らせ（ブランドで絞り込み） |
| `dealers.html` | 販売店さまへ（BIZ 会員・お取引の流れ・業販のご相談フォーム・よくある質問） |
| `guide.html` | ご利用ガイド（注文・支払い・送料・返品・特定商取引法・プライバシー・問い合わせ） |
| `assets/css/style.css` | 見た目 |
| `assets/js/common.js` | 全ページ共通（ヘッダー、カート、検索、ページ移動のアニメーション、オープニング） |
| `assets/js/main.js` | ブランドのトップ（スライダー、定番アイテム、動画） |
| `assets/js/list.js` | 商品一覧ページ |
| `assets/js/product.js` | 商品ページ |
| `assets/js/page.js` | 共通ページ（お知らせの絞り込み、ガイドの目次、フォーム） |
| `assets/data/products.js` | 商品データ（今はサンプル） |
| `assets/data/details.js` | 商品ページの詳しい内容。`story`（商品説明：見出し h・写真 img・写真2枚 imgs・文章 p・動画 video を順に並べる）を書くと、商品ページに読み物として出る。商品写真は `products.js` の `img` と `gal` で指定する |
| `assets/img/` | サイト表示用のロゴ・ブランド画像・商品写真 |
| `tools/build_products.py` | 商品マスターの CSV から `products.js` を作るスクリプト |

## 動かし方

`index.html` をブラウザで開けば動きます。GitHub Pages などで配信する場合も、このまま置けば動きます。

## 本番の素材とデータに差し替える

1. **画像**：公開用に選んだ画像を `assets/img/` に置く。商品ギャラリーの追加画像は `assets/img/catalog/` に置き、`assets/data/products.js` から参照する。
2. **商品データ**：社内で `python3 tools/build_products.py <DEEN の CSV>` を実行すると、`assets/data/products.js` ができる。価格・在庫を含む本番データを公開してよいかは、事前に確認すること。
3. **ロゴ**：ヘッダーとフッターは `assets/img/logo_deen_k.svg` と `assets/img/logo_deen_w.svg` を使う。
4. **動画**：メーカーの原本、または YouTube の公式埋め込みに差し替える。

取得した画像の保管用フォルダ `assets/img/products/` と CSV は `.gitignore` で除外しています。

## 公開前に

- `about.html` `news.html` `dealers.html` `guide.html` の「※ 仮」の箇所（送料・返品・特定商取引法・プライバシーポリシー・業販の条件・年表・コピー）は、法務・担当部署・メーカーに確認して差し替える。
- `dealers.html` のフォームは送信しない試作。本番は CJ の問い合わせの仕組みにつなぐ。

- 各ページに `noindex` を入れています。本番で検索に出すときに外す。
- 表記「正規代理店」、文章の一部（クイックツイストの特長、商品説明）は、メーカーの確認を取ること。
- カートはブラウザの中だけで動く仮のものです。購入手続きは `https://www.customjapan.net/cart?site=deen`（`site=deen` は仮）へ。本番は CJ のカート・会員・業販価格の仕組みにつなぐ。
- 写真・ロゴ・映像の権利は各メーカーにあります。
