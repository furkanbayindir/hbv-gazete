#!/usr/bin/env python3
"""
Tüm ders notlarını tek bir text dosyasında birleştirir
PPTX, PPT, DOCX, DOC, PDF formatlarını destekler
"""

from pptx import Presentation
from docx import Document
import pdfplumber
import os
from pathlib import Path
import sys

def extract_text_from_pptx(file_path):
    """PPTX/PPT dosyasından text çıkarır"""
    try:
        prs = Presentation(file_path)
        text_content = []

        for i, slide in enumerate(prs.slides, 1):
            slide_text = []
            for shape in slide.shapes:
                if hasattr(shape, "text") and shape.text.strip():
                    slide_text.append(shape.text.strip())

            if slide_text:  # Sadece içerik varsa ekle
                text_content.append(f"\n{'─'*80}")
                text_content.append(f"SLAYT {i}")
                text_content.append(f"{'─'*80}")
                text_content.extend(slide_text)

        return "\n".join(text_content) if text_content else "[Boş sunum]"
    except Exception as e:
        return f"[HATA: Dosya okunamadı - {str(e)}]"

def extract_text_from_docx(file_path):
    """DOCX/DOC dosyasından text çıkarır"""
    try:
        doc = Document(file_path)
        text_content = []

        # Paragrafları ekle
        for para in doc.paragraphs:
            if para.text.strip():
                text_content.append(para.text.strip())

        # Tabloları ekle
        for table in doc.tables:
            text_content.append("\n[TABLO]")
            for row in table.rows:
                row_text = " | ".join([cell.text.strip() for cell in row.cells])
                if row_text.strip():
                    text_content.append(row_text)
            text_content.append("[TABLO SONU]\n")

        return "\n".join(text_content) if text_content else "[Boş döküman]"
    except Exception as e:
        return f"[HATA: Dosya okunamadı - {str(e)}]"

def extract_text_from_pdf(file_path):
    """PDF dosyasından text çıkarır"""
    try:
        text_content = []
        with pdfplumber.open(file_path) as pdf:
            for i, page in enumerate(pdf.pages, 1):
                text = page.extract_text()
                if text and text.strip():
                    text_content.append(f"\n{'─'*80}")
                    text_content.append(f"SAYFA {i}")
                    text_content.append(f"{'─'*80}")
                    text_content.append(text.strip())

        return "\n".join(text_content) if text_content else "[PDF boş veya okunamadı]"
    except Exception as e:
        return f"[HATA: PDF okunamadı - {str(e)}]"

def main():
    base_path = Path("/Users/mac/Documents/hbv-gaz/hbvu-journalism-platform/ders notları")
    output_file = base_path / "TUM_DERS_NOTLARI.txt"

    # Tüm dosyaları bul ve sırala
    files = sorted([
        f for f in base_path.glob("*")
        if f.is_file() and f.suffix.lower() in ['.pptx', '.ppt', '.docx', '.doc', '.pdf']
        and not f.name.startswith('~')
        and f.name != 'ders_notlari_tamamı.txt'
        and f.name != 'TUM_DERS_NOTLARI.txt'
    ], key=lambda x: x.name.lower())

    all_text = []
    all_text.append("=" * 100)
    all_text.append("TÜM DERS NOTLARI - GAZETECILIK DERSLERI")
    all_text.append("=" * 100)
    all_text.append(f"\nToplam Dosya Sayısı: {len(files)}\n")

    success_count = 0
    error_count = 0
    error_files = []

    for idx, file_path in enumerate(files, 1):
        print(f"[{idx}/{len(files)}] İşleniyor: {file_path.name}")

        all_text.append("\n\n")
        all_text.append("█" * 100)
        all_text.append(f"DOSYA {idx}: {file_path.name}")
        all_text.append("█" * 100)
        all_text.append("")

        try:
            ext = file_path.suffix.lower()

            if ext in ['.pptx', '.ppt']:
                content = extract_text_from_pptx(file_path)
            elif ext in ['.docx', '.doc']:
                content = extract_text_from_docx(file_path)
            elif ext == '.pdf':
                content = extract_text_from_pdf(file_path)
            else:
                content = f"[Desteklenmeyen format: {ext}]"

            all_text.append(content)

            if "[HATA:" not in content and "[PDF boş" not in content:
                success_count += 1
            else:
                error_count += 1
                error_files.append(file_path.name)

        except Exception as e:
            error_msg = f"[BEKLENMEYEN HATA: {str(e)}]"
            all_text.append(error_msg)
            error_count += 1
            error_files.append(file_path.name)
            print(f"   ⚠️  Hata: {str(e)}")

    # Dosyaya yaz
    output_content = "\n".join(all_text)
    output_file.write_text(output_content, encoding='utf-8')

    print(f"\n{'='*80}")
    print(f"✅ İşlem Tamamlandı!")
    print(f"{'='*80}")
    print(f"📄 Çıktı dosyası: {output_file.name}")
    print(f"📊 Toplam karakter: {len(output_content):,}")
    print(f"📚 Toplam dosya: {len(files)}")
    print(f"✅ Başarılı: {success_count}")
    print(f"❌ Hatalı: {error_count}")

    if error_files:
        print(f"\n⚠️  Hatalı Dosyalar:")
        for err_file in error_files:
            print(f"   - {err_file}")

    print(f"\n📍 Dosya yolu:\n   {output_file}")

if __name__ == "__main__":
    main()
