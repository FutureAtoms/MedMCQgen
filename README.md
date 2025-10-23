# MCQ Generator - AI-Powered Medical MCQ Generation Platform

An AI-powered MCQ generation platform for Indian medical entrance examinations (NEET-PG, INICET, INI-SS, NEET-SS) with support for multiple specialties and AI providers.

## 🚀 Features

- **Multiple AI Providers**: Support for Claude, GPT-4, Grok, and GLM-4.6
- **Multi-Specialty Support**: Community Medicine, Internal Medicine, ENT, and more
- **Customizable Generation**: 50+ parameters for question customization
- **Bulk Generation**: Generate 100+ questions automatically
- **Multi-Question Mode**: Configure 5 questions individually
- **Local Storage**: IndexedDB for persistent storage
- **Export Options**: CSV, Excel, PDF, and Text formats
- **Progress Tracking**: Real-time generation progress
- **Question Bank Management**: Save, search, and filter questions

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- API keys for at least one AI provider:
  - **Claude (Anthropic)**: https://console.anthropic.com/
  - **OpenAI (ChatGPT)**: https://platform.openai.com/api-keys
  - **Grok (xAI)**: https://console.x.ai/
  - **GLM-4.6 (Zhipu AI)**: https://open.bigmodel.cn/

## 🛠️ Installation

1. **Clone or navigate to the project directory:**

```bash
cd mcq-gen
```

2. **Install dependencies:**

```bash
npm install
```

3. **Configure environment variables:**

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your API keys:

```env
# Required: Add at least one API key
ANTHROPIC_API_KEY=your_anthropic_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
GROK_API_KEY=your_grok_api_key_here
GLM_API_KEY=your_glm_api_key_here

# Optional: Default provider
DEFAULT_AI_PROVIDER=claude

# Optional: Enable/Disable specific providers
ENABLE_CLAUDE=true
ENABLE_OPENAI=true
ENABLE_GROK=true
ENABLE_GLM=true
```

4. **Run the development server:**

```bash
npm run dev
```

5. **Open your browser:**

Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
mcq-gen/
├── app/                      # Next.js app directory
│   ├── api/                 # API routes
│   │   └── generate/        # MCQ generation endpoint
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Home page
├── components/              # React components
│   ├── forms/              # Form components
│   ├── mcq/                # MCQ-related components
│   └── ui/                 # shadcn/ui components
├── lib/                     # Library code
│   ├── ai/                 # AI provider integration
│   │   ├── providers.ts    # AI provider implementations
│   │   ├── prompt-builder.ts  # Prompt construction
│   │   └── parser.ts       # Response parsing
│   ├── constants/          # Constants and configurations
│   │   └── mcq-constants.ts  # MCQ options and chapters
│   ├── export/             # Export utilities
│   │   └── exporters.ts    # CSV, Excel, PDF exporters
│   ├── storage/            # Storage layer
│   │   └── db.ts           # IndexedDB operations
│   ├── store/              # State management
│   │   └── mcq-store.ts    # Zustand store
│   ├── types/              # TypeScript types
│   │   └── mcq.types.ts    # MCQ-related types
│   └── utils.ts            # Utility functions
└── public/                  # Static assets
```

## 📚 Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI Library**: shadcn/ui, Radix UI, Tailwind CSS
- **State Management**: Zustand
- **Storage**: Dexie.js (IndexedDB)
- **AI Integration**:
  - Anthropic SDK (Claude)
  - OpenAI SDK (GPT-4)
  - Grok API (xAI)
  - GLM-4.6 API (Zhipu AI)
- **Export**:
  - papaparse (CSV)
  - xlsx (Excel)
  - jsPDF (PDF)
- **Icons**: Lucide React
- **Date Handling**: date-fns

## 🔑 API Keys Setup

### Claude (Anthropic)

1. Go to https://console.anthropic.com/
2. Create an account or sign in
3. Navigate to API Keys section
4. Create a new API key
5. Add to `.env.local` as `ANTHROPIC_API_KEY`

### OpenAI (ChatGPT)

1. Go to https://platform.openai.com/api-keys
2. Sign in to your account
3. Click "Create new secret key"
4. Copy the key and add to `.env.local` as `OPENAI_API_KEY`

### Grok (xAI)

1. Go to https://console.x.ai/
2. Sign up or log in
3. Generate an API key
4. Add to `.env.local` as `GROK_API_KEY`

### GLM-4.6 (Zhipu AI)

1. Go to https://open.bigmodel.cn/
2. Create an account (may require Chinese phone number)
3. Generate API credentials
4. Add to `.env.local` as `GLM_API_KEY`

## 🚀 Usage

### Basic MCQ Generation

1. Enter a topic (e.g., "Epidemiology")
2. Select difficulty level
3. Choose question parameters
4. Click "Generate MCQ"

### Batch Generation

1. Configure your parameters
2. Enter number of questions (1-20)
3. Click "Generate Multiple Questions"
4. Navigate using Previous/Next buttons

### Multi-Question Mode

1. Click "Multi-Question Mode"
2. Configure 5 different questions individually
3. Select chapter and subtopic for each
4. Click "Generate All 5 Questions"

### Auto-Generate Mode

1. Click "Auto-Generate All Topics"
2. System will generate ~100 MCQs (one per topic)
3. Progress bar shows current status
4. Export results when complete

### Saving and Exporting

- **Save Individual**: Click "Save This" for current question
- **Export All**:
  - CSV: Opens in Excel/Google Sheets
  - Excel: Native Excel format with formatting
  - PDF: Printable format with/without answers
  - Text: Plain text format
- **Copy to Clipboard**: Quick copy for sharing

## 📦 Building for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 🖥️ Desktop App (Electron)

To package as a desktop application:

```bash
# Install Electron builder
npm install --save-dev electron electron-builder

# Add Electron configuration
# (Instructions to be added)
```

## 🧪 Development

```bash
# Run development server
npm run dev

# Type checking
npm run type-check

# Linting
npm run lint

# Format code
npm run format
```

## 📊 Database

The application uses IndexedDB for local storage:

- **savedMCQs**: User-saved questions
- **generatedMCQs**: Temporary storage during sessions

To clear database:
```javascript
// Open browser console
indexedDB.deleteDatabase('MCQGeneratorDB');
```

## 🔒 Security

- API keys are stored in `.env.local` (not committed to git)
- All AI requests go through Next.js API routes
- No client-side exposure of API keys
- CORS protection enabled

## 🐛 Troubleshooting

### "API key not configured" error

- Check that `.env.local` exists
- Verify API key is correct format
- Restart development server after changing env vars

### "Invalid response format" error

- AI provider might be having issues
- Try a different provider
- Check API key validity

### Generation is slow

- Normal for first request (cold start)
- Different providers have different speeds:
  - Claude: 2-5 seconds
  - GPT-4: 3-7 seconds
  - Grok: 2-4 seconds
  - GLM-4.6: 3-6 seconds

### Export not working

- Check browser allows downloads
- Ensure sufficient storage space
- Try different export format

## 📝 Roadmap

- [ ] Image-based question generation
- [ ] Cloud sync (Supabase integration)
- [ ] Multi-user collaboration
- [ ] Analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Question marketplace
- [ ] API for third-party integration

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - feel free to use for personal or commercial projects.

## 💡 Support

For issues and questions:
- Create an issue on GitHub
- Email: support@example.com

## 🙏 Acknowledgments

- Built with Next.js and React
- UI components from shadcn/ui
- AI providers: Anthropic, OpenAI, xAI, Zhipu AI
- Medical content guidance from NEET-PG experts

---

**Happy Question Generation! 🎓📚**
