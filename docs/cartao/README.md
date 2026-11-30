# Cartão de visita — Sensor TattooFix (gráfica)

## Arquivo para enviar à gráfica

**`Cartao_Sensor_TattooFix_GRAFICA_PDFX1a.pdf`**

| Spec | Valor |
|---|---|
| Formato | PDF/X-1a:2001 |
| Perfil | FOGRA39 (ISO Coated v2) |
| Páginas | 1 = frente · 2 = verso |
| Corte (TrimBox) | 88,9 × 50,8 mm (3,5" × 2") |
| Sangria (BleedBox) | **3 mm** em todos os lados → página 94,9 × 56,8 mm |
| Resolução efetiva | ~366 dpi na área de corte (pixels nativos da arte) |
| Cor | CMYK (conversão via FOGRA39; arte original RGB preservada em conteúdo) |

A arte **não foi redesenhada**: frente e verso vieram do mockup enviado; a sangria foi feita estendendo os pixels da borda (fundo preto / brilhos) para fora da linha de corte.

## Arquivos auxiliares

| Arquivo | Uso |
|---|---|
| `frente-print-master.png` / `verso-print-master.png` | Arte na área de corte (RGB, 1280×732) |
| `frente-sangria-cmyk.tif` / `verso-sangria-cmyk.tif` | Mesma arte + sangria 3 mm, CMYK FOGRA39 (se a gráfica preferir TIFF) |

## Observações para a gráfica

- Manter **TrimBox** / **BleedBox** do PDF.
- Não adicionar margem branca; o preto e os brilhos dourados já avançam 3 mm além do corte.
- Se pedirem sangria de 5 mm em vez de 3 mm, avisar para regenerar o PDF.
