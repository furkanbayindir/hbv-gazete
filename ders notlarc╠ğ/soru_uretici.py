#!/usr/bin/env python3
"""
Ders notlarından soru üretici
En az 250 soru üretir: çoktan seçmeli, açık uçlu, doğru-yanlış
"""

import os
import json
from openai import OpenAI

# OpenAI client
client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

def ders_notlarini_oku(dosya_yolu):
    """Ders notlarını oku ve bölümlere ayır"""
    with open(dosya_yolu, 'r', encoding='utf-8') as f:
        icerik = f.read()

    # Her 5000 karakterde bir böl (çok uzun olmasın)
    bolum_uzunlugu = 5000
    bolumler = []

    for i in range(0, len(icerik), bolum_uzunlugu):
        bolumler.append(icerik[i:i+bolum_uzunlugu])

    return bolumler

def soru_uret(metin, soru_sayisi=30):
    """Verilen metinden sorular üret"""

    prompt = f"""Sen bir eğitim uzmanısın. Aşağıdaki gazetecilik ve basın tarihi ders notlarından {soru_sayisi} adet soru üret.

SORU TÜRLERİ (eşit dağılımlı):
1. Çoktan Seçmeli (4 şık: A, B, C, D)
2. Doğru-Yanlış
3. Açık Uçlu (kısa cevaplı)

DERS NOTLARI:
{metin[:3000]}

ÖNEMLİ KURALLAR:
- Sorular ders notlarındaki gerçek bilgilere dayanmalı
- Çoktan seçmelide yalnızca 1 doğru cevap olmalı
- Açık uçlu sorular 2-3 cümlelik cevap gerektirecek şekilde olmalı
- Sorular farklı zorluk seviyelerinde olmalı (kolay, orta, zor)
- Kronolojik olaylar, kişiler, kavramlar, tarihler hakkında sorular sor

JSON formatında döndür:
{{
  "sorular": [
    {{
      "tip": "coktan_secmeli" | "dogru_yanlis" | "acik_uclu",
      "soru": "Soru metni",
      "secenekler": ["A) ...", "B) ...", "C) ...", "D) ..."],  // sadece çoktan seçmeli için
      "dogru_cevap": "A" | "Doğru" | "Yanlış" | "açıklama metni",
      "zorluk": "kolay" | "orta" | "zor",
      "konu": "Konu başlığı"
    }}
  ]
}}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "Sen bir eğitim uzmanısın. Verilen ders notlarından kaliteli sorular üretiyorsun."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.8,
            max_tokens=4000,
            response_format={"type": "json_object"}
        )

        return json.loads(response.choices[0].message.content)
    except Exception as e:
        print(f"Hata: {e}")
        return {"sorular": []}

def main():
    print("🎓 Ders Notlarından Soru Üretici")
    print("=" * 50)

    # Ders notlarını oku
    dosya = "TUM_DERS_NOTLARI.txt"
    print(f"\n📖 {dosya} okunuyor...")

    bolumler = ders_notlarini_oku(dosya)
    print(f"✓ {len(bolumler)} bölüme ayrıldı")

    # Her bölümden sorular üret
    tum_sorular = []
    hedef_soru = 250
    bolum_basina_soru = max(30, hedef_soru // len(bolumler) + 10)

    print(f"\n🔄 Her bölümden ~{bolum_basina_soru} soru üretiliyor...")

    for idx, bolum in enumerate(bolumler, 1):
        if len(tum_sorular) >= hedef_soru:
            break

        print(f"\n  Bölüm {idx}/{len(bolumler)} işleniyor...")

        sonuc = soru_uret(bolum, bolum_basina_soru)
        if sonuc and "sorular" in sonuc:
            tum_sorular.extend(sonuc["sorular"])
            print(f"    ✓ {len(sonuc['sorular'])} soru üretildi (Toplam: {len(tum_sorular)})")
        else:
            print(f"    ✗ Soru üretilemedi")

    # Sonuçları kaydet
    print(f"\n💾 Sonuçlar kaydediliyor...")

    # JSON formatında kaydet
    with open("SORULAR.json", 'w', encoding='utf-8') as f:
        json.dump({
            "toplam_soru": len(tum_sorular),
            "sorular": tum_sorular
        }, f, ensure_ascii=False, indent=2)

    # İstatistikler
    tip_dagilimi = {}
    zorluk_dagilimi = {}

    for soru in tum_sorular:
        tip = soru.get("tip", "bilinmiyor")
        zorluk = soru.get("zorluk", "bilinmiyor")

        tip_dagilimi[tip] = tip_dagilimi.get(tip, 0) + 1
        zorluk_dagilimi[zorluk] = zorluk_dagilimi.get(zorluk, 0) + 1

    print("\n" + "=" * 50)
    print("✅ TAMAMLANDI!")
    print("=" * 50)
    print(f"\n📊 Toplam Soru: {len(tum_sorular)}")
    print("\n📋 Soru Türleri:")
    for tip, sayi in tip_dagilimi.items():
        print(f"   • {tip}: {sayi} adet")

    print("\n🎯 Zorluk Seviyeleri:")
    for zorluk, sayi in zorluk_dagilimi.items():
        print(f"   • {zorluk}: {sayi} adet")

    print(f"\n💾 Dosya: SORULAR.json")
    print("\n" + "=" * 50)

if __name__ == "__main__":
    main()
