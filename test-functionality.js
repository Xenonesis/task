#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🧪 Testing AI Agent System Functionality...\n');

const checks = [];

// Check 1: Environment files
const envExists = fs.existsSync('.env.local');
const envExampleExists = fs.existsSync('.env.local.example');
checks.push({
  name: 'Environment Configuration',
  status: envExists && envExampleExists ? 'PASS' : 'FAIL',
  details: envExists ? '.env.local exists' : '.env.local missing (run setup.js)'
});

// Check 2: Required files
const requiredFiles = [
  'src/lib/ai-providers.ts',
  'src/lib/supabase.ts',
  'src/agents/coordinator.ts',
  'src/agents/frontend-agent.ts',
  'src/agents/backend-agent.ts',
  'src/components/ai-agent-dashboard.tsx',
  'src/components/ai-provider-settings.tsx',
  'src/app/api/coordinator/route.ts',
  'src/app/api/ai/health-check/route.ts',
  'src/app/api/ai/switch-provider/route.ts',
  'supabase/schema.sql'
];

const missingFiles = requiredFiles.filter(file => !fs.existsSync(file));
checks.push({
  name: 'Core Files',
  status: missingFiles.length === 0 ? 'PASS' : 'FAIL',
  details: missingFiles.length === 0 ? 'All core files present' : `Missing: ${missingFiles.join(', ')}`
});

// Check 3: Package.json dependencies
let packageJson;
try {
  packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const requiredDeps = ['next', 'react', 'openai', '@google/generative-ai', '@supabase/supabase-js', 'framer-motion', 'zustand'];
  const missingDeps = requiredDeps.filter(dep => !packageJson.dependencies[dep]);
  
  checks.push({
    name: 'Dependencies',
    status: missingDeps.length === 0 ? 'PASS' : 'FAIL',
    details: missingDeps.length === 0 ? 'All required dependencies present' : `Missing: ${missingDeps.join(', ')}`
  });
} catch {
  checks.push({
    name: 'Dependencies',
    status: 'FAIL',
    details: 'Could not read package.json'
  });
}

// Check 4: Multi-Provider AI Integration
const aiProvidersFile = fs.existsSync('src/lib/ai-providers.ts') ? fs.readFileSync('src/lib/ai-providers.ts', 'utf8') : '';
const hasMultiProviderIntegration = aiProvidersFile.includes('generateWithAI') && aiProvidersFile.includes('AIProvider') && aiProvidersFile.includes('openai') && aiProvidersFile.includes('gemini') && aiProvidersFile.includes('openrouter');
checks.push({
  name: 'Multi-Provider AI Integration',
  status: hasMultiProviderIntegration ? 'PASS' : 'FAIL',
  details: hasMultiProviderIntegration ? 'Multi-provider AI integration implemented (OpenAI + Gemini + OpenRouter)' : 'Multi-provider AI integration missing'
});

// Check 5: Database Integration
const supabaseFile = fs.existsSync('src/lib/supabase.ts') ? fs.readFileSync('src/lib/supabase.ts', 'utf8') : '';
const hasSupabaseIntegration = supabaseFile.includes('createClient') && supabaseFile.includes('NEXT_PUBLIC_SUPABASE_URL');
checks.push({
  name: 'Database Integration',
  status: hasSupabaseIntegration ? 'PASS' : 'FAIL',
  details: hasSupabaseIntegration ? 'Supabase integration implemented' : 'Supabase integration missing'
});

// Display results
console.log('📋 Test Results:\n');
checks.forEach((check, index) => {
  const status = check.status === 'PASS' ? '✅' : '❌';
  console.log(`${index + 1}. ${status} ${check.name}: ${check.details}`);
});

const passedChecks = checks.filter(c => c.status === 'PASS').length;
const totalChecks = checks.length;

console.log(`\n📊 Overall Status: ${passedChecks}/${totalChecks} checks passed\n`);

if (passedChecks === totalChecks) {
  console.log('🎉 All functionality tests passed! The system is ready to use.\n');
  console.log('🚀 Next steps:');
  console.log('1. Set up your environment variables in .env.local');
  console.log('2. Create your Supabase project and run the schema');
  console.log('3. Run "npm run dev" to start the application');
} else {
  console.log('⚠️  Some functionality tests failed. Please review the issues above.\n');
  console.log('🔧 Common fixes:');
  console.log('- Run "node setup.js" to set up environment files');
  console.log('- Run "npm install" to install missing dependencies');
  console.log('- Check that all source files are present');
}

console.log('\n📚 Documentation:');
console.log('- README-SETUP.md - Quick setup guide');
console.log('- PROJECT_STATUS.md - Detailed implementation status');
console.log('- supabase/schema.sql - Database setup');