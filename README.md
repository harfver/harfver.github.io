# Harf Ver

5×5 kutucuğa harf yerleştirip satır ve sütunlarda kelime kurduğun kelime oyunu. Tek başına (harfleri bilgisayar verir) ya da arkadaşlarınla internet üzerinden, oda koduyla oynanır.

## Nasıl oynanır?
- Sırası gelen oyuncu bir harf seçer, herkes o harfi kendi tablosunda boş bir kutuya koyar.
- İlk harfi kimin vereceği rastgele seçilir; sıra listedeki sırayla döner. Her yeni oyunda bir sonraki kişi başlar.
- Bağlantısı kopan oyuncu beklenmez; harfi oyun seçer ve harfleri ilk boş kutuya konur. Oyuncu aynı kodla ya da ana ekrandaki **Oyuna dön** ile kaldığı yerden devam eder. Oyun bitince oda sahibi **Tekrar oyna** ile aynı odada yeni oyun başlatır.
- 25 harf yerleşince tablolar puanlanır: her satır ve sütunda yalnızca en uzun kelime sayılır. 2 harf 2, 3 harf 3, 4 harf 6, 5 harf 10 puan.
- Tek kişilik oyunda iki zorluk var: **Kolay** (her turda 3 harften birini seçersin, zor harfler gelmez) ve **Klasik** (tek harf gelir).
- Kelimeler satırlarda soldan sağa, sütunlarda yukarıdan aşağıya okunur.

## Teknik
- Tek dosyalık web uygulaması (`index.html`), derleme gerekmez. Telefona uygulama olarak kurulabilir.
- Çevrim içi oyun PeerJS ile oyuncuları doğrudan birbirine bağlar; oda sahibinin telefonu oyunu yönetir.
- Sözlük: `words.txt` (2–5 harfli kelimeler, Türk Dil Kurumu Güncel Türkçe Sözlüğü'nden türetilmiş KeNet listesi).

## Lisanslar
- Oyun kodu: MIT (`LICENSE`).
- Kelime listesi StarlangSoftware'in Türkçe sözlüğünden türetildi (ISC), PeerJS: MIT. Ayrıntılar `NOTICE.md` dosyasında.
