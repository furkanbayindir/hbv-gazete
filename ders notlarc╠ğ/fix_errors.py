#!/usr/bin/env python3
"""
Hatalı dosyaları tek tek işler ve hataları gösterir
"""

from pptx import Presentation
from docx import Document
from pathlib import Path

error_files = [
    "2. Hafta.pptx",
    "6. hafta.ppt",
    "a.Evrenden Çekilecek Örnek sayısını Belirleme.doc",
    "todd gitlin.pptx"
]

base_path = Path("/Users/mac/Documents/hbv-gaz/hbvu-journalism-platform/ders notları")

for file_name in error_files:
    file_path = base_path / file_name
    print(f"\n{'='*80}")
    print(f"Dosya: {file_name}")
    print(f"{'='*80}")

    try:
        if file_name.endswith(('.pptx', '.ppt')):
            prs = Presentation(file_path)
            slide_count = len(prs.slides)
            print(f"✅ Dosya açıldı!")
            print(f"📊 Slayt sayısı: {slide_count}")

            # Her slaytı kontrol et
            for i, slide in enumerate(prs.slides, 1):
                shape_count = len(slide.shapes)
                text_shapes = []

                for shape in slide.shapes:
                    if hasattr(shape, "text"):
                        try:
                            if shape.text.strip():
                                text_shapes.append(shape.text[:50])
                        except Exception as e:
                            print(f"   ⚠️  Slayt {i}, shape hatası: {str(e)}")

                if text_shapes:
                    print(f"   Slayt {i}: {len(text_shapes)} text shape")
                else:
                    print(f"   Slayt {i}: Boş (toplam {shape_count} shape)")

        elif file_name.endswith(('.docx', '.doc')):
            doc = Document(file_path)
            para_count = len(doc.paragraphs)
            table_count = len(doc.tables)
            print(f"✅ Dosya açıldı!")
            print(f"📊 Paragraf sayısı: {para_count}")
            print(f"📊 Tablo sayısı: {table_count}")

            # İçeriği kontrol et
            text_paras = [p for p in doc.paragraphs if p.text.strip()]
            print(f"📝 İçerikli paragraf: {len(text_paras)}")

    except Exception as e:
        print(f"❌ HATA: {str(e)}")
        print(f"   Hata tipi: {type(e).__name__}")
