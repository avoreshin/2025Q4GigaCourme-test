# Telegram AI Bot

Production-ready Telegram bot with AI integration, built with TypeScript.

## 🚀 Features

- ✅ **TypeScript** - Full type safety and modern JavaScript features
- ✅ **Universal AI Provider** - Easy switching between OpenAI and GigaChat
- ✅ **AI-Moderation** - Automatic content moderation and message rephrasing
- ✅ **Streaming Output** - Text appears gradually for better UX
- ✅ **Context Management** - Maintains conversation history
- ✅ **Profanity Filter** - Local and AI-powered content filtering
- ✅ **Rate Limiting** - Protection against spam
- ✅ **Middleware Architecture** - Clean separation of concerns
- ✅ **Winston Logging** - Professional logging with file rotation
- ✅ **Jest Testing** - Comprehensive test coverage
- ✅ **Docker Support** - Easy deployment with containers
- ✅ **PM2 Ready** - Process management for production

## 📋 Prerequisites

- Node.js 20+ 
- npm or yarn
- Telegram Bot Token (from [@BotFather](https://t.me/botfather))
- OpenAI API Key or GigaChat API Key

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd telegram-ai-bot
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Copy `env.example.txt` to `.env` and fill in your credentials:

```bash
cp env.example.txt .env
```

Required variables:
```env
TELEGRAM_BOT_TOKEN=your_bot_token_from_botfather
AI_PROVIDER=openai  # or gigachat
OPENAI_API_KEY=your_openai_api_key
```

### 4. Build the project

```bash
npm run build
```

## 🎮 Usage

### Development Mode

Run with hot reload:

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

### With PM2

```bash
npm run build
pm2 start ecosystem.config.js
```

### With Docker

```bash
# Build image
docker build -t telegram-ai-bot .

# Run container
docker run -d --env-file .env -p 3000:3000 telegram-ai-bot

# Or use Docker Compose
docker-compose up -d
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## 📁 Project Structure

```
telegram-ai-bot/
├── src/
│   ├── types/                  # TypeScript interfaces
│   ├── utils/                  # Utilities (config, logger, filters)
│   ├── services/               # Business logic (storage, context)
│   ├── ai/                     # AI integration
│   │   ├── providers/          # OpenAI, GigaChat providers
│   │   ├── agent.ts            # Main AI agent
│   │   ├── moderation.ts       # AI-powered moderation
│   │   └── prompts.ts          # System prompts
│   ├── middleware/             # Bot middleware
│   │   ├── logger.ts           # Request logging
│   │   ├── filter.ts           # Content filtering
│   │   ├── session.ts          # Session management
│   │   └── rateLimit.ts        # Rate limiting
│   ├── bot/
│   │   ├── commands/           # Bot commands
│   │   ├── handlers/           # Message handlers
│   │   ├── utils/              # Bot utilities (streaming)
│   │   └── bot.ts              # Bot initialization
│   └── index.ts                # Entry point
├── tests/                      # Jest tests
├── logs/                       # Log files
├── package.json
├── tsconfig.json
├── jest.config.js
├── Dockerfile
├── docker-compose.yml
├── ecosystem.config.js         # PM2 configuration
└── README.md
```

## 🤖 Bot Commands

- `/start` - Start the bot and get a greeting
- `/help` - Show help message with all features
- `/about` - Information about the bot and technologies
- `/reset` - Clear conversation history

## 🔧 Configuration

All configuration is done via environment variables in `.env`:

### AI Provider

```env
AI_PROVIDER=openai  # Options: openai, gigachat
```

### OpenAI Configuration

```env
OPENAI_API_KEY=your_key
OPENAI_MODEL=gpt-4-turbo-preview
```

### GigaChat Configuration

```env
GIGACHAT_API_KEY=your_key
GIGACHAT_SCOPE=GIGACHAT_API_PERS
GIGACHAT_MODEL=GigaChat
```

### Features Toggle

```env
ENABLE_PROFANITY_FILTER=true
ENABLE_AI_MODERATION=true
STREAMING_ENABLED=true
STREAMING_DELAY_MS=70
STREAMING_WORDS_PER_UPDATE=4
```

### Rate Limiting

```env
MAX_REQUESTS_PER_MINUTE=10
MAX_CONTEXT_LENGTH=10
```

## 🎯 Key Features Explained

### AI-Moderation

The bot uses AI to automatically check messages for profanity and inappropriate content. If detected:
1. Message is rephrased to be more polite
2. User receives a warning
3. Original meaning is preserved
4. Conversation continues normally

### Streaming Output

Responses appear gradually (word by word) creating a more natural chat experience:
- Configurable speed and update frequency
- Automatic fallback for short messages
- Can be disabled via configuration

### Universal AI Provider

Switch between OpenAI and GigaChat easily:
```env
AI_PROVIDER=openai  # or gigachat
```

The code automatically selects the right provider based on configuration.

## 📊 Monitoring

### Logs

Logs are stored in `logs/` directory:
- `combined.log` - All logs
- `error.log` - Error logs only

### PM2 Monitoring

```bash
pm2 monit
pm2 logs telegram-ai-bot
pm2 status
```

### Docker Logs

```bash
docker-compose logs -f bot
```

## 🔒 Security

- Environment variables for sensitive data
- Rate limiting to prevent abuse
- Content filtering and moderation
- Graceful error handling
- Input validation

## 🐛 Troubleshooting

### Bot doesn't start

1. Check `.env` file has all required variables
2. Verify bot token with BotFather
3. Check logs in `logs/` directory

### AI responses fail

1. Verify API keys are valid
2. Check API provider is selected correctly
3. Review rate limits on your API account

### Streaming doesn't work

Set in `.env`:
```env
STREAMING_ENABLED=true
```

## 📝 License

MIT

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues and questions, please create an issue in the repository.

## 🎓 Learn More

- [Telegram Bot API](https://core.telegram.org/bots/api)
- [Telegraf Documentation](https://telegraf.js.org/)
- [OpenAI API](https://platform.openai.com/docs)
- [GigaChat Documentation](https://developers.sber.ru/docs/ru/gigachat/overview)

---

Made with ❤️ and TypeScript

