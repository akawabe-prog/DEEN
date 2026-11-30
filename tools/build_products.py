#!/usr/bin/env python3
"""
商品マスターの CSV から assets/data/products.js を作る。

使い方（リポジトリの一番上で）:
    python3 tools/build_products.py 商品マスター_DEEN.csv

- CSV は社内データなので、リポジトリには入れないこと（.gitignore で除外済み）。
- 出力する項目: 品番・商品名・ブランド・種類・差込角・公開通常価格（税込）・在庫品フラグ・画像
- 仕入値など、公開できない列は読み込まない。
- 画像は assets/img/products/<品番の英数字とハイフン>.jpg があれば使う。
"""
EXCLUDE_DEENJ = set(["DNJPW4TH/SH", "DNBRS31J", "DNRJ-BSB", "DNRJ-BSS", "DNJ-40808FMJ", "DNJ-40810FMJ", "DNJ-40811FMJ", "DNJ-40812FMJ", "DNJ-40813FMJ", "DNJ-40814FMJ", "DNM-0810FGWJ", "DNM-1012FGWJ", "DNM-1113FGWJ", "DNM-1214FGWJ", "DNM-1417FGWJ", "DNM-1618FGWJ", "DNM-1719FGWJ", "DNSM-0810J", "DNSM-0911J", "DNSM-1012J", "DNSS-0810", "DNSS-1012", "DNSS-1113", "DNSS-1214", "DNSS-1315", "DNSS-1417", "DNSS-1719", "DNJLED-6633", "DNJB2BH", "DNJB3BH", "DNJBE3MG", "DNJBE2MG"])
import csv, json, os, re, sys

GROUPS = {
    'ラチェット': ['ギアレンチ・ラチェットレンチ', 'ラチェットハンドル・ヘッド'],
    'ソケット・ビット': ['ハンドツール用ソケット・ビット'],
    'レンチ・スパナ': ['スパナ・メガネ・アジャスタブルレンチ', 'トルクスレンチ・ヘックスローブ', 'プラグレンチ', '車載工具'],
    'アダプター': ['ハンドツール用アダプター'],
    'ドライバー': ['ドライバー', 'ラチェットドライバー', 'インパクトドライバー'],
    'プライヤー': ['プライヤー', 'ニッパー', 'ペンチ', 'ピンセット', 'ホースクランププライヤー', 'ホースリムーバー', 'クリップリムーバー・内張り剥がし'],
    '収納': ['コンテナ・収納用品', 'ワゴン・チェスト・キャビネット', 'パーツトレイ・ツールトレイ', '工具バッグ・ツールバッグ', 'マグネット・サクション'],
    'セット': ['ハンドツール工具セット', 'ソケットレンチ・ラチェット工具セット'],
}
INV = {c: g for g, cs in GROUPS.items() for c in cs}
FIX = {'DNR-60TWS': ('ラチェット', '3/8')}  # マスターのカテゴリ誤りの補正


def slug(code):
    return re.sub(r'[^A-Za-z0-9-]', '-', code)


def clean(name):
    name = re.sub(r'^\d{6}\s*', '', name or '')
    name = re.sub(r'^(DEEN\.?J?|ディーン)\s*', '', name)
    return re.sub(r'^J\s+', '', name).strip()


def read(path):
    for enc in ('cp932', 'utf-8-sig'):
        try:
            with open(path, encoding=enc, newline='') as f:
                return list(csv.DictReader(f))
        except UnicodeDecodeError:
            continue
    raise SystemExit('読めません: ' + path)


def main(paths):
    out, seen = [], {}
    for path in paths:
        for r in read(path):
            if r.get('CJ廃番') == '1' or r.get('Web非表示') == '1':
                continue
            code = (r.get('メーカー品番元') or '').strip()
            if not code:
                continue
            brand = 'DEEN.J' if 'DEEN.J' in (r.get('メーカー名メイン') or '') else 'DEEN'
            if brand == 'DEEN.J':
                continue  # 2026/11/26 から DEEN だけのサイト
            if code in EXCLUDE_DEENJ:
                continue  # 2026/11/30 マスターでは DEEN だがメーカーでは DEEN.J の商品
            name = clean(r.get('商品名') or r.get('商品名元'))
            group = INV.get(r.get('カテゴリ名') or '', 'その他')
            if group == 'その他':
                if 'ライト' in name or '作業灯' in name:
                    group = 'ライト'
                elif any(k in name for k in ('インパクト', 'コンプレッサー', 'エア')):
                    group = 'エア・電動'
            m = re.search(r'(1/4|3/8|1/2)\s*(sq|SQ)', name + ' ' + (r.get('商品名元') or ''))
            sq = m.group(1) if m else ''
            if code in FIX:
                group, sq = FIX[code]
            try:
                price = int(float(r.get('公開通常価格(税込)') or 0))
            except ValueError:
                price = 0
            stock = r.get('在庫品') == '1'
            img = 'assets/img/products/' + slug(code) + '.jpg'
            item = {'code': code, 'name': name, 'brand': brand, 'group': group, 'sq': sq,
                    'price': price or None, 'stock': stock, 'img': img if os.path.exists(img) else ''}
            if code in seen:
                if stock:
                    out[seen[code]] = item
                continue
            seen[code] = len(out)
            out.append(item)
    with open('assets/data/products.js', 'w', encoding='utf-8') as f:
        f.write('/* tools/build_products.py で作成 */\nwindow.DEEN_PRODUCTS = ')
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')
    print(len(out), '件を書き出しました')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    main(sys.argv[1:])
