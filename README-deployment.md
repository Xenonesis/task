# AI Agent System - Deployment Guide

This guide covers the deployment of the AI Agent System using Vercel (Frontend) and Supabase (Backend).

## Prerequisites

- Node.js 18+ installed
- Git repository
- Vercel account
- Supabase account
- OpenAI API key

## Supabase Setup

### 1. Create Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Choose organization and fill project details
4. Wait for project to be ready

### 2. Database Setup

1. Go to SQL Editor in your Supabase dashboard
2. Copy and paste the content from `supabase/schema.sql`
3. Run the SQL to create tables and policies

### 3. Environment Variables

Copy your Supabase credentials:
- Project URL: `https://yourproject.supabase.co`
- Anon Key: Found in Settings > API
- Service Role Key: Found in Settings > API (keep this secret)

## Vercel Deployment

### 1. Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyourusername%2Fai-agent-system)

Or manually:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow the prompts
```

### 2. Environment Variables in Vercel

Go to your Vercel project settings and add these environment variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
OPENAI_API_KEY=your-openai-api-key
LANGCHAIN_API_KEY=your-langchain-api-key (optional)
LANGCHAIN_TRACING_V2=true (optional)
LANGCHAIN_PROJECT=ai-agent-system (optional)
```

### 3. Domain Configuration

1. In Vercel, go to your project settings
2. Add your custom domain if needed
3. Update Supabase Auth settings with your domain

## Local Development Setup

### 1. Clone Repository

```bash
git clone <your-repo-url>
cd ai-agent-system
npm install
```

### 2. Environment Setup

```bash
# Copy example env file
cp .env.local.example .env.local

# Edit .env.local with your actual values
```

### 3. Supabase Local Development (Optional)

```bash
# Install Supabase CLI
npm install -g supabase

# Initialize Supabase
supabase init

# Start local Supabase
supabase start

# Apply migrations
supabase db reset
```

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see your application.

## Architecture Overview

```
User Request
     ↓
Next.js Frontend (Vercel)
     ↓
API Routes (/api/*)
     ↓
AI Agents (Coordinator, Frontend, Backend)
     ↓
Supabase (Database + Auth)
```

## Key Features Deployed

- ✅ **Coordinator AI Agent**: Orchestrates the entire process
- ✅ **Frontend Agent**: Generates React/Next.js components with Shadcn/UI
- ✅ **Backend Agent**: Creates Supabase schemas and API functions
- ✅ **Real-time UI**: Live task monitoring and code preview
- ✅ **Database**: PostgreSQL with RLS policies
- ✅ **Authentication**: Supabase Auth (ready for user management)
- ✅ **API Endpoints**: RESTful APIs for all operations

## Monitoring & Debugging

### Vercel Logs
```bash
vercel logs
```

### Supabase Logs
- Go to Supabase Dashboard > Logs
- Monitor database queries and API calls

### Error Tracking
- Check Vercel Functions tab for API errors
- Monitor browser console for frontend issues

## Scaling Considerations

- **API Rate Limits**: Monitor OpenAI API usage
- **Database**: Supabase auto-scales PostgreSQL
- **Functions**: Vercel handles auto-scaling
- **Storage**: Consider Supabase Storage for generated files

## Security Checklist

- ✅ Environment variables properly set
- ✅ RLS policies enabled on all tables
- ✅ API keys not exposed in frontend
- ✅ CORS properly configured
- ✅ Authentication ready for user sessions

## Troubleshooting

### Common Issues

1. **Supabase Connection Error**
   - Check environment variables
   - Verify project URL and keys

2. **API Route Timeouts**
   - OpenAI API calls can be slow
   - Consider implementing queue system for large projects

3. **Build Failures**
   - Check TypeScript errors
   - Verify all dependencies are installed

4. **CORS Issues**
   - Ensure Supabase CORS settings include your domain
   - Check API route configurations

## Support

For issues and feature requests, please check:
- Project documentation
- Supabase documentation
- Vercel documentation
- OpenAI API documentation