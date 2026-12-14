# Harf Ver

5×5 kutucuğa harf yerleştirip satır ve sütunlarda kelime kurduğun kelime oyunu. Tek başına (harfleri bilgisayar verir) ya da arkadaşlarınla internet üzerinden, oda koduyla oynanır.

## Nasıl oynanır?
- Sırası gelen oyuncu bir harf seçer, herkes o harfi kendi tablosunda boş bir kutuya koyar.
- İlk harfi kimin vereceği rastgele seçilir; sıra listedeki sırayla döner. Her yeni oyunda bir sonraki kişi başlar.
- 25 harf yerleşince tablolar puanlanır: 2 harf 2, 3 harf 3, 4 harf 6, 5 harf 10 puan.
- Kelimeler satırlarda soldan sağa, sütunlarda yukarıdan aşağıya okunur.

## Teknik
- Tek dosyalık web uygulaması (`index.html`), derleme gerekmez. Telefona uygulama olarak kurulabilir.
- Çevrim içi oyun PeerJS ile oyuncuları doğrudan birbirine bağlar; oda sahibinin telefonu oyunu yönetir.
- Sözlük: `words.txt` (2–5 harfli Türkçe kelimeler).

## Lisanslar
- Oyun kodu: MIT (`LICENSE`).
- Kelime listesi StarlangSoftware'in Türkçe sözlüğünden türetildi (ISC), PeerJS: MIT. Ayrıntılar `NOTICE.md` dosyasında.
