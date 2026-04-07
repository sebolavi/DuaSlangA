# DuoSlangO V3 bundle

This bundle ships a complete static PWA with:
- onboarding language picker
- elegant dark UI
- phrase playlists
- conversation mode with role swap
- vocabulary cards / quiz / audio exam
- offline support via service worker
- support for 3 speaker folders in phrases: `male`, `female`, `user`
- support for 2 speaker folders in vocabulary audio: `male`, `female`

## Important note about translations
The **UI** is localized in:
French, English, Spanish, German, Russian, Italian, Dutch, Japanese.

The **learning content** currently ships with **full French translations** and automatically falls back to French for the other interface languages.
The JSON structure is already ready for future packs in other languages.

## Folder structure

- `index.html`
- `style.css`
- `app.js`
- `manifest.json`
- `service-worker.js`
- `assets/`
- `audio/phrases/male/`
- `audio/phrases/female/`
- `audio/phrases/user/`
- `audio/vocab/male/`
- `audio/vocab/female/`
- `data/phrases.json`
- `data/playlists.json`
- `data/conversations.json`
- `data/dictionary.json`
- `data/i18n.json`
- `content/elevenlabs_phrases_blocks.txt`
- `content/elevenlabs_vocab_blocks.txt`
- `content/voice_clone_scripts.txt`
- `scripts/split_audio.py`

## Current content
- 69 advanced slang-oriented phrases
- 9 playlists
- 8 fake conversations
- 300 dictionary entries
- 80 priority vocabulary words marked for audio quiz/exam

## Audio workflow

### Phrase audio
Record / generate:
- `phrases_male_block1.mp3` ... `phrases_male_block6.mp3`
- `phrases_female_block1.mp3` ... `phrases_female_block6.mp3`
- optionally `phrases_user_block1.mp3` ... `phrases_user_block6.mp3`

Put them in:
`scripts/input_audio/`

### Vocabulary audio
Record / generate:
- `vocab_male_block1.mp3` ... `vocab_male_block4.mp3`
- `vocab_female_block1.mp3` ... `vocab_female_block4.mp3`

Then run:

```bash
cd scripts
python split_audio.py
```

## Hosting
Fastest route:
- upload the whole folder to a GitHub repository
- enable GitHub Pages
- open the Pages URL on phone
- install to home screen

## Product estimate for later advanced version
You asked for future expansions such as:
- beginner / new arrival mode
- expat Bali life modules
- renovation / tukang / property
- nightlife / cocktail / beach clubs
- surf / rice field / ceremony / Galungan / Nyepi / ogoh-ogoh
- housekeeping / garden / digital nomad life
- regional listening packs (Bukit, Sidemen, Lovina, Lombok, Sumbawa, Java / Jogja)

A realistic build plan for that later version:
- +150 to +250 beginner phrases
- +200 to +300 Bali-specific phrases
- +100 to +200 renovation / contractor / villa phrases
- +100 to +150 nightlife / social / bar phrases
- +80 to +120 culture / ceremony phrases
- +80 to +120 regional listening notes and explanation cards
- dictionary grows from 300 to 800+ entries

That advanced version would be a **content expansion**, not a rewrite.

## Design system
Current palette:
- deep night blue background
- slate grey cards
- moon yellow accents

Logo can be swapped later by replacing:
- `assets/icon-192.png`
- `assets/icon-512.png`
