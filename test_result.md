#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: |
  Build "GAON BAZZAR AI" — a smart, multilingual marketplace assistant for rural India.
  Features: 5-language support (Hindi/English/Assamese/Tamil/Telugu), Product Mgmt (Saman),
  Billing+Invoice (Raseed) with auto GST + WhatsApp share, Excel export, Customer Ledger (Udhar)
  with reminders + repayments, Transactions (Len-Den) cash/UPI/udhar/barter + running balance,
  Mandi Bhav mock prices, AI chat (Claude Sonnet 4.5), voice input (OpenAI Whisper),
  Phone+OTP auth (demo OTP 123456). Theme: earthy/organic (Haldi yellow, Mitti brown).

backend:
  - task: "Auth — Phone + OTP (request-otp, verify-otp, /me)"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Demo mode: /auth/request-otp returns demo_otp; /auth/verify-otp accepts random OTP OR fallback '123456'. JWT 60-day token returned."

  - task: "Products CRUD with low-stock detection"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "GET/POST/PUT/DELETE /api/products with stock_qty and low_stock_threshold; list endpoint returns low_stock array."

  - task: "Customers + Udhar (ledger) + Repayments"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Customer CRUD; POST /customers/{id}/repayment decrements udhar_balance and logs an 'in' transaction."

  - task: "Bills creation with GST + Stock decrement + udhar tracking"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "POST /api/bills: subtotal, GST, total, payment_mode handling (cash/upi/udhar/partial/barter); decrements product stock; updates customer udhar; logs txn for cash-in portion."

  - task: "Transactions list + Daily Summary"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "GET /api/transactions with running_balance; POST add txn; GET /api/transactions/daily-summary returns cash_in/out/closing/bills_today/week_sales/top_product/low_stock_items/total_customers/total_udhar."

  - task: "Mandi Bhav (mock with small daily jitter)"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "GET /api/mandi returns 10 mock crops with seeded daily price variance."

  - task: "AI Chat (Claude Sonnet 4.5 via emergentintegrations)"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "POST /api/ai/chat uses LlmChat(anthropic, claude-sonnet-4-5-20250929) with session-based history. EMERGENT_LLM_KEY configured. Replies in user language."

  - task: "Voice Transcribe (Whisper-1)"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "POST /api/voice/transcribe (multipart audio) uses OpenAI SDK with Emergent base_url; language hi/en/ta/te/as."

  - task: "Excel Export (.xlsx) — Products, Sales, Customers, Transactions, Summary"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "GET /api/export/excel streams styled openpyxl workbook with 5 sheets."

frontend:
  - task: "Login (Phone + OTP) with language selector"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/login.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Two-step phone -> OTP flow. Demo OTP banner shows after request. Use OTP 123456 to verify."

  - task: "Tabs Layout — Dashboard / Products / Billing / Ledger / Transactions"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/(tabs)/_layout.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Tabs gated by auth (redirect to /login if no user). All five tabs registered."

  - task: "Dashboard with daily summary + quick tiles + Excel button"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/(tabs)/index.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Greeting based on time; daily summary card; 6 quick tiles (Products/New Bill/Ledger/Txn/Mandi/AI Assistant); ExcelButton."

  - task: "Products screen — list + add/edit/delete (bottom sheet) + low-stock banner"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/(tabs)/products.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Category chips, low-stock banner, FlatList rows with edit/delete, FAB to add product. Fixed: useState→useEffect for product change reset."

  - task: "Billing screen — new bill sheet + payment modes + WhatsApp share"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/(tabs)/billing.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Customer chips, product picker modal, items qty edit, pay modes chips, GST, totals, WhatsApp share via Linking.openURL(whatsapp://send?text=...)."

  - task: "Ledger (Udhar) screen — list customers + add + repayments + WhatsApp reminders"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/(tabs)/ledger.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Lists customers with udhar_balance, add customer sheet, repayment sheet, WhatsApp reminder link."

  - task: "Transactions screen — list + add + filters + running balance"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/(tabs)/transactions.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Filters by in/out, add txn sheet (cash/upi/udhar/barter), running balance shown."

  - task: "Mandi screen — mock prices with trend chips"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/mandi.tsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Loads from /api/mandi; renders price cards with trend up/down/stable."

  - task: "AI Assistant chat with voice input"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/assistant.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Chat bubbles, mic record via expo-audio, sends audio to /voice/transcribe and then /ai/chat. Web shows toast (mic mobile-only)."

  - task: "Excel export button (download + share)"
    implemented: true
    working: "NA"
    file: "/app/frontend/src/components/ExcelButton.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Web: blob download. Mobile: FileSystem.downloadAsync + Sharing.shareAsync."

  - task: "Splash gate fix for web — avoid stuck splash"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/_layout.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Added 1.5s force-show fallback + Platform.OS==='web' bypass so the static index.html splash is replaced reliably."

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 0
  run_ui: true

test_plan:
  current_focus:
    - "Auth — Phone + OTP (request-otp, verify-otp, /me)"
    - "Products CRUD with low-stock detection"
    - "Bills creation with GST + Stock decrement + udhar tracking"
    - "Transactions list + Daily Summary"
    - "AI Chat (Claude Sonnet 4.5 via emergentintegrations)"
    - "Voice Transcribe (Whisper-1)"
    - "Excel Export (.xlsx)"
    - "Mandi Bhav (mock)"
    - "Customers + Udhar + Repayments"
    - "Login (Phone + OTP) with language selector"
    - "Dashboard with daily summary + quick tiles"
    - "AI Assistant chat with voice input"
  stuck_tasks: []
  test_all: true
  test_priority: "high_first"

agent_communication:
  - agent: "main"
    message: |
      Initial E2E baseline for Gaon Bazzar AI. Backend (FastAPI + Mongo + Emergent LLM key for Sonnet/Whisper)
      and Expo frontend (5 tabs + login + AI assistant + Mandi) are complete and rendering on web (verified
      via screenshot of the Hindi login screen). Auth uses demo OTP `123456` (universal fallback).
      Test credentials documented at /app/memory/test_credentials.md.
      Please test backend first (high-priority endpoints), then run the frontend E2E for the same flows.
      Voice input requires a real audio file; please skip if no sample is available and mark as NA-with-note.
  - agent: "testing"
    message: |
      iteration_1 (backend): 19/19 PASS. Fixed one tz-aware datetime bug in /api/export/excel summary sheet.
      iteration_2 (frontend): all 10 functional flows passed end-to-end (login → dashboard → products
      CRUD → bill creation → ledger → transactions → mandi → AI assistant with Claude Sonnet reply →
      language switch → logout). Voice (mic) confirmed shows web-mock toast as expected.
      Non-blocking findings: 17 testID naming mismatches between spec and code (functional but spec drift);
      RN-web shadow* deprecation warnings; greeting strings not localised on dashboard.
  - agent: "main"
    message: |
      Applied polish round #1:
      1) AI Assistant fully redesigned — gradient header with bot avatar, hero welcome card with 🤖,
         4 quick-prompt chips (Today / Low Stock / Top Seller / GST) in 2x2 grid, animated 3-dot typing
         indicator, animated recording overlay with waveform + mm:ss timer + cancel button,
         pulsing mic ring, long-press-to-copy bubbles, clear-chat icon, haptic feedback on mobile.
      2) Dashboard greeting now localised (greet_morning/afternoon/evening across all 5 languages).
      3) Added expo-clipboard + 14 new i18n keys for AI screen.
      Both flows re-validated via Playwright screenshot: AI reply to "GST कैसे जोड़ें?" came back in
      well-formatted Hindi with emojis from Claude Sonnet 4.5.
      All non-blocking testID rename / shadow deprecation findings deferred to a future cleanup pass.
