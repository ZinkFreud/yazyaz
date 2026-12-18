# YAZYAZ

Üç boyutlu, Türkçe bir hızlı yazma oyunu.

Kelimeler uzaktan sana doğru gelir. Yazdığın her harf parçalanır, kelime bitince patlar. Hata yapmadan yazdıkça kombo büyür, sahnenin rengi ve müzik değişir. Kalkanın biterse oyun biter.

**Oyna:** https://yazyaz.cihang.dev

## Özellikler

- Türkçe kelimeler ve Türkçe Q klavye (Ğ, Ü, Ş, İ, Ö, Ç)
- Sonsuz dalga sistemi (DALGA 001, 002, ...)
- Kombo ile değişen sahne renkleri ve müzik
- Anlık doğruluk göstergesi
- İlk 10 skor tablosu (şimdilik tarayıcıda tutuluyor)
- Ayrı açılıp kapatılabilen efekt ve müzik

## Kontroller

- **Yazmak:** kelimeyi yaz, ilk harf hedefi seçer
- **Esc:** oyunu durdur / devam et
- **Backspace:** hedeflenen kelimeyi bırak
- **Enter:** oyunu başlat

## Teknik

Sade HTML, CSS ve JavaScript. 3D için [Three.js](https://threejs.org) (r147) kullanılıyor. Ses ve müzik tarayıcıda Web Audio ile üretiliyor, dosya yok. Kurulum gerekmez: `index.html` dosyasını açmak yeterli.

- `index.html`: sayfa, menüler ve arayüz
- `js/game.js`: oyunun tamamı
- `js/words.js`: kelime listesi
- `js/glyphs.js`: 3D harflerin şekilleri (Bungee fontundan)
- `css/font.css`: Bungee fontu

Font: [Bungee](https://fonts.google.com/specimen/Bungee), SIL Open Font License.
