#!/usr/bin/env python3
"""
Hızlı soru üretici - 250+ soru
"""

import os
import json
from openai import OpenAI

client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

def main():
    print("🎓 Hızlı Soru Üretici")
    print("=" * 60)

    # Ders notlarını oku
    with open("TUM_DERS_NOTLARI.txt", 'r', encoding='utf-8') as f:
        icerik = f.read()

    print(f"✓ Ders notları okundu ({len(icerik)} karakter)")

    # Metni 5 parçaya böl
    parcalar = []
    parca_uzunlugu = len(icerik) // 5

    for i in range(5):
        baslangic = i * parca_uzunlugu
        bitis = baslangic + parca_uzunlugu if i < 4 else len(icerik)
        parcalar.append(icerik[baslangic:bitis])

    print(f"✓ {len(parcalar)} parçaya bölündü\n")

    tum_sorular = []

    for idx, parca in enumerate(parcalar, 1):
        print(f"Parça {idx}/5 işleniyor...")

        prompt = f"""Aşağıdaki gazetecilik ders notlarından 50 adet soru üret.

SORU TÜRLERİ (eşit dağılımlı):
- Çoktan Seçmeli (4 şık)
- Doğru-Yanlış
- Açık Uçlu

DERS NOTLARI:
{parca[:4000]}

JSON formatı:
{{
  "sorular": [
    {{
      "tip": "coktan_secmeli|dogru_yanlis|acik_uclu",
      "soru": "Soru metni",
      "secenekler": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "dogru_cevap": "A|Doğru|Yanlış|açıklama",
      "zorluk": "kolay|orta|zor"
    }}
  ]
}}"""

        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "Sen eğitim uzmanısın. Verilen notlardan kaliteli sorular üretiyorsun."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=4000,
                response_format={"type": "json_object"}
            )

            sonuc = json.loads(response.choices[0].message.content)
            if "sorular" in sonuc:
                tum_sorular.extend(sonuc["sorular"])
                print(f"  ✓ {len(sonuc['sorular'])} soru üretildi (Toplam: {len(tum_sorular)})")
            else:
                print(f"  ✗ Hata: JSON'da 'sorular' key'i yok")

        except Exception as e:
            print(f"  ✗ Hata: {e}")

    # Kaydet
    with open("SORULAR.json", 'w', encoding='utf-8') as f:
        json.dump({
            "toplam_soru": len(tum_sorular),
            "sorular": tum_sorular
        }, f, ensure_ascii=False, indent=2)

    # İstatistikler
    tip_dagilimi = {}
    for soru in tum_sorular:
        tip = soru.get("tip", "bilinmiyor")
        tip_dagilimi[tip] = tip_dagilimi.get(tip, 0) + 1

    print("\n" + "=" * 60)
    print(f"✅ TAMAMLANDI! Toplam {len(tum_sorular)} soru üretildi")
    print("\n📋 Dağılım:")
    for tip, sayi in tip_dagilimi.items():
        print(f"   • {tip}: {sayi} adet")
    print(f"\n💾 Dosya: SORULAR.json")
    print("=" * 60)

if __name__ == "__main__":
    main()
