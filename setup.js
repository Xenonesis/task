#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up AI Agent System...\n');

// Check if .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
const envExamplePath = path.join(process.cwd(), '.env.local.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    console.log('📄 Creating .env.local from example...');
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env.local created! Please edit it with your API keys.\n');
  } else {
    console.log('⚠️  .env.local.example not found. Creating basic .env.local...');
    const envContent = `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# AI Provider Configuration
# Choose your preferred AI provider: openai, gemini, or openrouter
AI_PROVIDER=openai

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key

# Google Gemini Configuration  
GEMINI_API_KEY=your-gemini-api-key

# OpenRouter Configuration
OPENROUTER_API_KEY=your-openrouter-api-key

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
`;
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Basic .env.local created! Please edit it with your API keys.\n');
  }
} else {
  console.log('✅ .env.local already exists.\n');
}

// Install dependencies if node_modules doesn't exist
if (!fs.existsSync(path.join(process.cwd(), 'node_modules'))) {
  console.log('📦 Installing dependencies...');
  try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed!\n');
  } catch (error) {
    console.log('❌ Failed to install dependencies. Please run "npm install" manually.\n');
  }
} else {
  console.log('✅ Dependencies already installed.\n');
}

console.log('🎉 Setup complete!\n');
console.log('Next steps:');
console.log('1. Edit .env.local with your Supabase and AI provider API keys');
console.log('   • Choose from: OpenAI, Google Gemini, or OpenRouter');
console.log('   • Set AI_PROVIDER to your preferred provider');
console.log('2. Create a Supabase project and run the SQL from supabase/schema.sql');
console.log('3. Run "npm run dev" to start the development server');
console.log('4. Open http://localhost:3000 and start creating projects!\n');

console.log('📚 Need help?');
console.log('- Check README.md for detailed setup instructions');
console.log('- Review PROJECT_STATUS.md for implementation details');
console.log('- Look at .env.local.example for required environment variables');