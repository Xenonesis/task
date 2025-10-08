# 🤖 AI Providers Integration Guide

The AI Agent System now supports **multiple AI providers** giving you flexibility, redundancy, and access to different AI models based on your needs and budget.

## 🎯 Supported Providers

### 1. **OpenAI GPT-4** 
- **Best for**: Complex code generation, creative solutions, reliable performance
- **Models**: `gpt-4`, `gpt-3.5-turbo`
- **Cost**: Higher cost, best quality
- **Setup**: Requires OpenAI API key from [platform.openai.com](https://platform.openai.com)

### 2. **Google Gemini**
- **Best for**: Fast responses, cost-effective solutions, Google ecosystem integration
- **Models**: `gemini-pro`, `gemini-pro-vision`
- **Cost**: Lower cost, good performance
- **Setup**: Requires Gemini API key from [AI Studio](https://makersuite.google.com/app/apikey)

### 3. **OpenRouter**
- **Best for**: Access to multiple models (Claude, Llama, Mixtral), model experimentation
- **Models**: `anthropic/claude-3-sonnet`, `meta-llama/llama-2-70b-chat`, `mistralai/mixtral-8x7b-instruct`
- **Cost**: Variable pricing, access to premium models
- **Setup**: Requires OpenRouter API key from [openrouter.ai](https://openrouter.ai)

## ⚡ Quick Setup

### 1. Choose Your Provider

Edit your `.env.local` file:

```bash
# Set your preferred provider
AI_PROVIDER=openai  # or gemini, or openrouter

# Add the corresponding API key
OPENAI_API_KEY=sk-your-openai-key
GEMINI_API_KEY=your-gemini-key  
OPENROUTER_API_KEY=sk-or-your-openrouter-key
```

### 2. Install Dependencies

The system automatically includes all required dependencies:

```bash
npm install
# Includes: openai, @google/generative-ai packages
```

### 3. Test Your Setup

Use the built-in health check:

1. Start the application: `npm run dev`
2. Go to the **AI Settings** tab in the dashboard
3. Click **Check Health** to verify all providers
4. Switch between providers in real-time

## 🎛️ Provider Configuration

### Environment Variables

```bash
# Required: Choose your default provider
AI_PROVIDER=openai

# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-api-key

# Google Gemini Configuration  
GEMINI_API_KEY=your-gemini-api-key

# OpenRouter Configuration
OPENROUTER_API_KEY=sk-or-your-openrouter-api-key

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Model Selection

Each provider has default models, but you can customize them in `src/lib/ai-providers.ts`:

```typescript
const DEFAULT_CONFIGS: Record<AIProvider, AIConfig> = {
  openai: {
    provider: 'openai',
    model: 'gpt-4', // Change to 'gpt-3.5-turbo' for faster/cheaper
    temperature: 0.7,
    maxTokens: 2000
  },
  gemini: {
    model: 'gemini-pro', // or 'gemini-pro-vision'
  },
  openrouter: {
    model: 'anthropic/claude-3-sonnet', // or other OpenRouter models
  }
}
```

## 🔧 Advanced Usage

### Dynamic Provider Switching

Switch providers at runtime through the UI or programmatically:

```typescript
// Through the API
await fetch('/api/ai/switch-provider', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ provider: 'gemini' })
})

// Direct function call
import { generateWithAI } from '@/lib/ai-providers'

const response = await generateWithAI(prompt, { 
  provider: 'gemini',
  temperature: 0.5 
})
```

### Provider Health Monitoring

Check which providers are available:

```typescript
import { checkProviderHealth } from '@/lib/ai-providers'

const health = await checkProviderHealth()
// Returns: { openai: true, gemini: false, openrouter: true }
```

### Fallback Strategy

The system automatically falls back to template generation if AI providers fail:

1. **Primary**: Uses selected AI provider
2. **Fallback**: Built-in code templates
3. **Error Handling**: Graceful degradation with user feedback

## 💰 Cost Optimization

### Budget-Friendly Setup

```bash
# Use Gemini as primary (lower cost)
AI_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-key

# Keep OpenAI as backup for complex tasks
OPENAI_API_KEY=your-openai-key
```

### Performance Setup

```bash
# Use GPT-4 for best quality
AI_PROVIDER=openai
OPENAI_API_KEY=your-openai-key
```

### Experimental Setup

```bash
# Access to multiple cutting-edge models
AI_PROVIDER=openrouter
OPENROUTER_API_KEY=your-openrouter-key
```

## 🎨 UI Features

### AI Provider Settings Tab

The dashboard now includes an **AI Settings** tab with:

- ✅ **Real-time provider switching**
- ✅ **Health status monitoring** 
- ✅ **Model information display**
- ✅ **Usage recommendations**
- ✅ **Visual provider status**

### Smart Recommendations

The system provides context-aware suggestions:

- **Complex Projects**: Recommends OpenAI GPT-4
- **Simple Tasks**: Suggests Gemini for speed
- **Experimentation**: Points to OpenRouter for model variety

## 🔍 Troubleshooting

### Provider Not Working

1. **Check API Keys**: Verify keys are correctly set in `.env.local`
2. **Check Quotas**: Ensure you have remaining API credits
3. **Check Health**: Use the health check in AI Settings tab
4. **Check Logs**: Monitor browser console for detailed errors

### Switching Issues

1. **Restart Server**: After changing `.env.local` files
2. **Clear Cache**: Clear browser cache and localStorage
3. **Check Network**: Ensure API endpoints are accessible

### Model Errors

1. **Invalid Model**: Check model names in provider documentation
2. **Token Limits**: Reduce `maxTokens` in configuration
3. **Rate Limits**: Add delays between requests

## 📊 Monitoring & Analytics

### Built-in Metrics

The system tracks:

- ✅ **Response Times** per provider
- ✅ **Success/Failure Rates**
- ✅ **Token Usage** (where available)
- ✅ **Provider Health Status**

### Performance Comparison

Each AI response includes provider information:

```typescript
{
  success: true,
  data: { /* generated content */ },
  message: "Generated successfully with Gemini",
  provider: "gemini"
}
```

## 🚀 Best Practices

### 1. **Provider Selection Strategy**

- **Development**: Use Gemini for fast iteration
- **Production**: Use OpenAI for reliability
- **Experimentation**: Use OpenRouter for cutting-edge models

### 2. **Error Handling**

- Always check response.success before using data
- Implement graceful fallbacks in your code
- Monitor provider health regularly

### 3. **Cost Management**

- Start with lower-cost providers (Gemini)
- Use higher-cost providers (GPT-4) for complex tasks only
- Monitor usage through provider dashboards

### 4. **Security**

- Never commit API keys to version control
- Use environment variables for all sensitive data
- Rotate API keys regularly

## 🎉 What's Next?

The multi-provider system is now fully functional and production-ready! You can:

1. **Start with any provider** - The system works out of the box
2. **Switch providers anytime** - No code changes required
3. **Monitor performance** - Built-in health checks and metrics
4. **Scale as needed** - Add more providers or models easily

**Ready to generate code with multiple AI providers!** 🚀