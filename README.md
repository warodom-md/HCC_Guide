# HCC BCLC 2025/2026 Staging & Treatment Guide
### Interactive Hepatocellular Carcinoma staging, individualized patient characterization, treatment stage migration, and CUSE framework

A bedside and teaching tool by Warodom Phaenthong, M.D. One self-contained offline HTML page
(`hcc-guide.html`, opened by `index.html`) that runs directly in the browser with no installation
and no data sent anywhere. English and Thai, light and dark themes.

Decision support for healthcare professionals. Does not replace primary guidelines, multidisciplinary
tumor board (MDT) review, local transplant criteria, or clinical judgement.

**Open it:** https://warodom-md.github.io/HCC_Guide/

## What it does

- **Patient & Tumor Inputs:** Nodule count (`1`, `2–3`, `> 3`), largest nodule size (cm), macrovascular
  invasion (MVI/PVTT), extrahepatic spread (EHS), liver function (`Preserved*` vs `End-stage`),
  ECOG PS (`0`, `1–2`, `3–4`), 7 quick clinical presets, and collapsible Prognosis Refiners (AFP with
  automatic `≥ 400 ng/mL` Ramucirumab/LT flag, live ALBI score & grade, Child-Pugh, MELD).
- **Patient Characterization & LT Contraindications Checklist:** Context-sensitive branching for
  BCLC 0, A, B, and footnote `*` LT exceptions, plus a foldable bilingual checklist of 7 absolute
  (auto-sets Contraindication to LT → Yes) and 3 relative LT contraindications.
- **Interactive Figure 4 Algorithm Map:** Highlights the active BCLC stage (`0` / `A` / `B` / `C` / `D`),
  1st treatment option, expected survival, and includes Treatment Stage Migration simulators
  (*Not feasible / failure* and *Successful Downstaging / Bridging*).
- **Systemic Sequencing & CUSE Framework:** Full 1st / 2nd / 3rd-line systemic regimens, clinical
  trial routes, CUSE framework banner (`www.bclccuse.ai`), and all Figure 4 footnotes (`*`, `^`, `&`, `#`).

Tap the version pill next to the title for the changelog.

## Main sources

- Reig M, Sanduzzi-Zamparelli M, Forner A, et al. *BCLC strategy for prognosis prediction and
  treatment recommendations: The 2025 update.* Journal of Hepatology. 2026;84(3):631–654
  (Epub Oct 2025; DOI: `10.1016/j.jhep.2025.10.020`) & CUSE framework (`www.bclccuse.ai`).
- AASLD & EASL Liver Transplantation Evaluation Guidelines (LT contraindications checklist).

## Testing

```bash
node test-hcc-guide.js
```

## Licence

Code, layout and staging logic: Creative Commons Attribution-NonCommercial-ShareAlike 4.0
International (CC BY-NC-SA 4.0) — see `LICENSE` and `NOTICE`. Guideline content belongs to its
publishers.
