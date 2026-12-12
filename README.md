# FLYZONE Ürün Kataloğu

Telefon öncelikli, statik ürün kataloğu sitesi. GitHub Pages üzerinde çalışır; kurulum veya derleme gerektirmez.

| Dosya | Ne işe yarar |
|---|---|
| `data/catalog.json` | **Tüm içerik burada:** ürünler, kategoriler, teknolojiler, firma ve iletişim bilgileri |
| `assets/images/` | Ürün fotoğrafları, ikonlar, logo |
| `assets/katalog.pdf` | "Download PDF catalog" düğmesinin indirdiği dosya |
| `index.html`, `css/style.css`, `js/app.js` | Sayfa yapısı, görünüm, davranış |
| `qr/` | QR kodu (`qr.png`, `qr.svg`) |
| `tools/make_qr.py` | QR kodunu üreten betik |

## Ürünleri düzenleme

`data/catalog.json` dosyasını açın. GitHub'da dosyayı açıp kalem simgesine tıklayarak tarayıcıdan da düzenleyebilirsiniz.

Yeni ürün eklemek için `products` listesine bir blok ekleyin:

```json
{
  "id": "yeni-urun",
  "name": "YENİ ÜRÜN",
  "category": "uav-platforms",
  "summary": "Kartta görünen kısa açıklama.",
  "description": "Detay penceresinde görünen uzun açıklama.",
  "images": [
    { "src": "assets/images/yeni-urun.webp", "alt": "Fotoğrafın kısa tarifi", "focus": "50% 50%" }
  ],
  "specs": [
    { "label": "Flight time", "value": "Up to 17 min", "highlight": true },
    { "label": "Net weight", "value": "3 kg" }
  ],
  "applications": ["Search & Rescue"],
  "advantages": ["Easy integration"],
  "features": ["lidar", "dual-imu"]
}
```

- `id` benzersiz olmalı; küçük harf, rakam ve tire kullanın. Ürünün doğrudan bağlantısı `.../#product-yeni-urun` olur.
- `category`, `categories` listesindeki bir `id` ile aynı olmalı. Yeni kategori için önce o listeye satır ekleyin.
- `"highlight": true` olan özellikler ürün kartında da görünür. Dört tane idealdir.
- `features`, aynı dosyadaki `features` listesinde bulunan teknolojilerin `id` değerleridir. Bir teknoloji birden fazla üründe kullanılabilir.
- Sayfanın üstündeki başlık ve fotoğraf `hero` bölümünden gelir.

Sık yapılan hata: bloklar arasında virgül unutmak veya son bloktan sonra fazladan virgül bırakmak. Kontrol için:

```bash
python3 -m json.tool data/catalog.json
```

Hata yoksa dosyanın içeriğini yazdırır, hata varsa satır numarasını söyler.

## Görsel ekleme veya değiştirme

1. Görseli en fazla 1200 px genişliğe küçültüp WebP ya da JPEG (kalite ~80) olarak kaydedin. Örneğin [squoosh.app](https://squoosh.app) ile yapılabilir.
2. `assets/images/` klasörüne koyun. Dosya adında Türkçe karakter ve boşluk kullanmayın.
3. `catalog.json` içindeki `src` değerini güncelleyin. Yolun başına `/` koymayın.

- `thumb` isteğe bağlıdır: detay penceresindeki küçük resimler için hafif bir kopya.
- `focus`, fotoğraf kırpılırken hangi noktanın görünür kalacağını belirler (`yatay% dikey%`).
- Büyük orijinal dosyaları bu depoya eklemeyin.

## PDF'i değiştirme

Yeni PDF'i aynı adla `assets/katalog.pdf` olarak kaydedin. Büyükse Ghostscript ile küçültebilirsiniz:

```bash
gs -dNOPAUSE -dBATCH -sDEVICE=pdfwrite -dPDFSETTINGS=/printer -sOutputFile=assets/katalog.pdf orijinal.pdf
```

PDF'i değiştirmek sitedeki metinleri değiştirmez; onları `catalog.json` içinde ayrıca güncelleyin.

## Bilgisayarda önizleme

```bash
python3 -m http.server
```

Ardından <http://localhost:8000> adresini açın. `index.html` dosyasına çift tıklamak işe yaramaz, çünkü tarayıcı bu durumda JSON dosyasını okuyamaz.

## Yayınlama

Değişiklikleri `main` dalına gönderin; site birkaç dakika içinde güncellenir. İlk kurulumda: **Settings → Pages → Deploy from a branch → `main` / root**. Ücretsiz planda deponun **public** olması gerekir.

## QR kodu

QR kodu yalnızca site adresini içerir: `https://KULLANICI.github.io/REPO/`. **GitHub kullanıcı adı ve depo adı değişmediği sürece basılmış QR kodları geçerli kalır**; içeriği istediğiniz kadar güncelleyebilirsiniz. İkisinden biri değişirse QR kodunu yeniden üretip basmanız gerekir:

```bash
pip install "qrcode[pil]"
python3 tools/make_qr.py https://KULLANICI.github.io/REPO/
```

Baskı için `qr.svg` dosyasını kullanın ve kodun çevresindeki beyaz boşluğu kesmeyin.
