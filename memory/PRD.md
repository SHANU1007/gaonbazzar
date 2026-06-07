# Gaon Bazzar AI — Product Requirements Document

## Vision
A smart, multilingual marketplace assistant for rural India that lets small shopkeepers ("dukaandaars") run their daily business from a phone — products, bills, udhar (credit), transactions, mandi prices, and an AI helper they can talk to in their own language.

## Supported Languages (5)
Hindi (default), English, Assamese, Tamil, Telugu.

## Stack
- **Frontend**: Expo (React Native + Expo Router), TypeScript, react-native-reanimated, expo-audio, expo-clipboard, expo-haptics, expo-linear-gradient, expo-sharing, expo-secure-store.
- **Backend**: FastAPI, Motor (MongoDB), openpyxl (xlsx), PyJWT, emergentintegrations (Claude Sonnet 4.5), OpenAI SDK (Whisper-1 via Emergent base URL).
- **Auth**: Phone + OTP (demo OTP `123456` universal fallback; JWT 60-day).
- **AI**: Claude Sonnet 4.5 via Emergent LLM key. Voice → Whisper-1 → text → chat.

## Features Implemented
1. **Saman (Products)** — CRUD, categories, units, low-stock thresholds, low-stock banner.
2. **Raseed (Billing)** — bill creation with auto-GST, multi-item, payment modes (cash/UPI/udhar/partial/barter), stock auto-decrement, customer udhar auto-update, WhatsApp share via native intent, sequential bill numbers (GB-00001…).
3. **Udhar (Customer Ledger)** — customer master, udhar balance per customer, repayment recording (logs an "in" transaction automatically), WhatsApp reminder link.
4. **Len-Den (Transactions)** — cash/UPI/udhar/barter entries, in/out filter, running balance, manual entry, daily summary.
5. **Mandi Bhav** — 10 crops, mock prices with daily seeded jitter, trend chips (up/down/stable). (Mocked per user direction; can switch to live API later.)
6. **AI Assistant** — Claude Sonnet 4.5 chat with session memory; voice input via Whisper; 4 quick-prompt cards, animated typing/waveform, clear-chat, copy-on-long-press.
7. **Excel Export** — single .xlsx workbook with 5 styled sheets (Products, Sales, Customers, Transactions, Summary), shared via expo-sharing on mobile / blob download on web.
8. **Dashboard** — time-aware multilingual greeting, daily summary card (cash in/out/closing/bills/low_stock/total_udhar), 6 quick-action tiles.

## Test Credentials
See `/app/memory/test_credentials.md`. Phone `9999999999`, OTP `123456`.

## Status
- Backend: 19/19 tests passed (iteration_1).
- Frontend: 10/10 flows passed via Playwright (iteration_2).
- Mocked: Mandi prices.

## Future
- Offline mode + sync.
- Live Mandi API.
- Server.py modular refactor into `/app/backend/routes/`.
- Tab testID forwarding on web.
