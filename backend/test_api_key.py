import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv('GEMINI_API_KEY')

print(f'API Key Found: {bool(api_key)}')
print(f'Key: {api_key[:20]}...' if api_key else 'No key')
print(f'Key length: {len(api_key) if api_key else 0}')

if api_key:
    try:
        genai.configure(api_key=api_key)
        print('Configured genai...')
        
        # Try to create a model instance
        model = genai.GenerativeModel('gemini-2.5-flash')
        print('✓ Model created successfully')
        
        # Try to generate content
        response = model.generate_content("What is 2+2?")
        print(f'✓ API working! Response: {response.text[:50]}...')
        
    except Exception as e:
        print(f'✗ Error: {type(e).__name__}: {str(e)[:200]}')
        import traceback
        traceback.print_exc()
