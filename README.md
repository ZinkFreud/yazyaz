# YAZYAZ

Üç boyutlu, Türkçe bir hızlı yazma oyunu.

Kelimeler uzaktan sana doğru gelir. Yazdığın her harf çatlar, kelime bitince duvar gibi yıkılır. Hata yapmadan yazdıkça kombo büyür ve sahnenin rengi değişir. Kalkanın biterse oyun biter.

**Oyna:** https://yazyaz.cihang.dev

## Modlar

- **LEVEL:** bölüm bölüm ilerle. Zorluk 12. levelde tavan yapar.
- **SONSUZ:** level arası yok, kelimeler durmadan gelir ve giderek hızlanır.
- **GÜNLÜK:** 60 saniye, günde tek hak. Aynı gün herkes aynı kelimeleri görür, her gece 00:00'da (Türkiye saati) yenilenir. Sonucu kopyalayıp paylaşabilirsin.

## Özellikler

- Türkçe kelimeler ve Türkçe Q klavye (Ğ, Ü, Ş, İ, Ö, Ç)
- Kombo ile değişen sahne renkleri
- Anlık doğruluk göstergesi
- Herkesin gördüğü ortak ilk 10 skor tabloları: LEVEL, SONSUZ ve GÜNLÜK (Supabase). İnternet yoksa skorlar cihazda tutulur.
- Açılıp kapatılabilen ses efektleri

## Kontroller

- **Yazmak:** kelimeyi yaz, ilk harf hedefi seçer
- **Esc:** oyunu durdur / devam et
- **Backspace:** hedeflenen kelimeyi bırak
- **Enter:** LEVEL modunu başlat
- **Telefonda:** BAŞLA'ya basınca telefonun klavyesi açılır, kelimeleri onunla yazarsın. Klavyeyi kapatınca ya da Durdur'a basınca oyun durur.

## Teknik

Sade HTML, CSS ve JavaScript. 3D için [Three.js](https://threejs.org) (r147) kullanılıyor. Ses efektleri tarayıcıda Web Audio ile üretiliyor, ses dosyası yok. Skorlar [Supabase](https://supabase.com) üzerinde tutuluyor. Kodda sadece herkese açık (publishable) anahtar var; tabloda Row Level Security açık, sadece okuma ve ekleme izni verildi. Kurulum gerekmez: `index.html` dosyasını açmak yeterli.

- `index.html`: sayfa, menüler ve arayüz
- `js/game.js`: oyunun tamamı
- `js/words.js`: kelime listesi (yaklaşık 1000 Türkçe kelime)
- `js/glyphs.js`: 3D harflerin şekilleri (Bungee fontundan)
- `css/font.css`: Bungee fontu

Font: [Bungee](https://fonts.google.com/specimen/Bungee), SIL Open Font License.
