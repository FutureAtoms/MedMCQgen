# Quick Setup Guide

## Step 1: Install Dependencies

Dependencies are already installed! If you need to reinstall:

```bash
npm install
```

## Step 2: Configure API Keys

1. **Edit `.env.local` file** (already created for you)

2. **Add at least ONE API key**:

```env
# Choose ONE or more:

# Option 1: Claude (Recommended)
ANTHROPIC_API_KEY=sk-ant-xxxxx

# Option 2: OpenAI
OPENAI_API_KEY=sk-xxxxx

# Option 3: Grok (xAI)
GROK_API_KEY=xai-xxxxx

# Option 4: GLM-4.6
GLM_API_KEY=xxxxx
```

### Where to Get API Keys:

- **Claude**: https://console.anthropic.com/settings/keys
- **OpenAI**: https://platform.openai.com/api-keys
- **Grok**: https://console.x.ai/
- **GLM-4.6**: https://open.bigmodel.cn/

## Step 3: Run the Application

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Step 4: Generate Your First MCQ

1. Enter a topic (e.g., "Epidemiology")
2. Select AI provider
3. Choose difficulty and other parameters
4. Click "Generate MCQ"

## Troubleshooting

### "API key not configured" error

- Make sure you added the API key to `.env.local`
- Restart the dev server: `Ctrl+C` then `npm run dev`
- Check that the key starts with the correct prefix (sk-ant-, sk-, etc.)

### "Module not found" error

```bash
npm install
```

### Port 3000 already in use

```bash
# Use a different port
PORT=3001 npm run dev
```

## What's Next?

- **Add more features**: Build the multi-question mode
- **Add export**: Implement CSV/Excel/PDF export
- **Add storage**: Save questions to IndexedDB
- **Build UI**: Create the full form with all 50+ parameters

## Project Structure

```
mcq-gen/
├── app/
│   ├── api/generate/route.ts  # API endpoint for generation
│   └── page.tsx               # Home page with form
├── lib/
│   ├── ai/                    # AI provider integration
│   ├── constants/             # Configuration
│   ├── export/                # Export utilities
│   ├── storage/               # IndexedDB
│   ├── store/                 # State management
│   └── types/                 # TypeScript types
└── components/ui/             # UI components
```

## Need Help?

- Check the full README.md for detailed documentation
- Review the requirements document for all features
- The code is fully commented and TypeScript typed

## Cost Estimates (per 1000 MCQs)

- Claude Sonnet: ~$3-5
- GPT-4: ~$10-15
- Grok: ~$2-4 (competitive pricing)
- GLM-4.6: ~$1-3 (lowest cost)

**Tip**: Start with Claude for best quality, then optimize costs later!
